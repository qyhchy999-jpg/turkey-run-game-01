// Turkey Run — the game itself: a state machine (title, playing, paused,
// caught, escaped) around the turkey, the farmer, the hazards and the food.
// One frame: read input, move everything, resolve collisions, score, draw.

import { DIFFICULTY, ESCAPE_DISTANCE, GROUND_Y, METERS_PER_PIXEL, SCORE, STAGES, VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Obstacle, Spawner } from './obstacles.js';
import { PickupSpawner } from './pickups.js';
import { World } from './world.js';
import { Hud } from './hud.js';
import { applyShot, stageFor } from './shots.js';
import { makeRandom } from './random.js';

function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export class Game {
  constructor(canvas, statusLine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.statusLine = statusLine;
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.world = new World(makeRandom(20261128));
    this.hud = new Hud();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.spawner = new Spawner(makeRandom(99));
    this.pickupSpawner = new PickupSpawner(makeRandom(7));
    this.obstacles = [];
    this.pickups = [];
    this.state = 'title';
    this.best = 0;
    this.resetRun();
    this.bannerTime = 0;
    this.muted = false;
    this.time = 0;
    this.lastTick = 0;
    this.announced = '';
  }

  resetRun() {
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.lives = 3;
    this.stageIndex = 0;
    this.speed = DIFFICULTY.baseSpeed;
    this.obstacles.length = 0;
    this.pickups.length = 0;
    this.turkey.reset();
    this.farmer.reset();
    this.spawner.reset();
    this.pickupSpawner.reset();
    this.bannerTime = 0;
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  get spawnX() {
    return VIEW.width + 40;
  }

  startRun() {
    this.resetRun();
    this.state = 'playing';
    this.bannerTime = 2.2;
    this.sounds.unlock();
    this.sounds.gobble();
    this.announce('The run begins. Outrun the farmer!');
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.best = Math.max(this.best, Math.floor(this.distance));
    if (escaped) {
      this.sounds.win();
      this.announce(`Escaped! ${Math.floor(this.distance)} metres, score ${this.score}.`);
    } else {
      this.sounds.lose();
      this.announce(`Caught after ${Math.floor(this.distance)} metres, score ${this.score}.`);
    }
  }

  announce(text) {
    if (this.announced === text) return;
    this.announced = text;
    if (this.statusLine) this.statusLine.textContent = text;
  }

  updatePlaying(dt) {
    const input = this.input;
    if (input.jumpPressed()) this.turkey.jump(this.sounds);
    if (input.dashPressed() && this.turkey.dash(this.sounds)) {
      this.farmer.dashAway();
    }
    if (input.pausePressed()) {
      this.state = 'paused';
      return;
    }

    this.speed = Math.min(
      DIFFICULTY.maxSpeed,
      DIFFICULTY.baseSpeed + this.distance * DIFFICULTY.speedPerMetre + (this.turkey.dashing ? 260 : 0),
    );
    const metres = this.speed * dt * METERS_PER_PIXEL;
    this.distance += metres;
    this.score += Math.floor(metres * 10);

    const nextStage = stageFor(this.distance);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      this.bannerTime = 2.4;
      this.score += SCORE.stageBonus;
      this.sounds.stage();
      this.announce(`${this.stage.name} — it gets harder here.`);
    }
    if (this.bannerTime > 0) this.bannerTime -= dt;

    this.turkey.update(dt, this.speed, input.duckHeld());
    this.farmer.update(dt, this.speed);
    this.world.update(dt, this.speed);
    this.spawner.update(dt, this.distance, this.speed, this.stage, this.obstacles, this.spawnX);
    this.pickupSpawner.update(dt, this.distance, this.speed, this.pickups, this.spawnX);

    // Move hazards and food left with the world, and drop them off screen.
    for (const obstacle of this.obstacles) {
      obstacle.x -= this.speed * dt;
      obstacle.update(dt);
      if (!obstacle.passed && obstacle.x + obstacle.width < this.turkey.x) {
        obstacle.passed = true;
        if (!obstacle.duckable) this.score += SCORE.nearMiss;
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -140 && !o.gone);
    for (const pickup of this.pickups) {
      pickup.x -= this.speed * dt;
    }
    this.pickups = this.pickups.filter((p) => p.x > -40 && !p.taken);

    // Corn and feathers.
    const turkeyBox = this.turkey.box;
    for (const pickup of this.pickups) {
      if (pickup.taken) continue;
      if (!boxesOverlap(turkeyBox, pickup.box)) continue;
      pickup.taken = true;
      if (pickup.kind === 'corn') {
        this.corn += 1;
        this.score += SCORE.corn;
        this.farmer.eatCorn();
        this.sounds.corn();
      } else {
        this.score += SCORE.feather;
        if (this.lives < 3) this.lives += 1;
        this.farmer.eatFeather();
        this.sounds.feather();
      }
    }

    // Hazards: a duckable one only hits a turkey standing tall.
    if (!this.turkey.invincible) {
      for (const obstacle of this.obstacles) {
        if (obstacle.falling) continue;
        if (obstacle.duckable && this.turkey.ducking) continue;
        if (!boxesOverlap(turkeyBox, obstacle.box)) continue;
        this.lives -= 1;
        this.turkey.hurt();
        this.farmer.stumble();
        this.sounds.hit();
        this.announce(`Ouch! ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left — the farmer is closer!`);
        break;
      }
    }

    if (this.lives <= 0) {
      this.endRun(false);
      return;
    }
    if (this.farmer.caught) {
      this.endRun(false);
      return;
    }
    if (this.distance >= ESCAPE_DISTANCE) {
      this.endRun(true);
    }
  }

  update(dt) {
    this.time += dt;
    const input = this.input;
    if (input.mutePressed()) {
      this.muted = this.sounds.toggleMute();
    }
    switch (this.state) {
      case 'title':
        if (input.confirmPressed()) {
          this.sounds.unlock();
          this.startRun();
        }
        this.world.update(dt, 60);
        break;
      case 'playing':
        this.updatePlaying(dt);
        break;
      case 'paused':
        if (input.pausePressed() || input.confirmPressed()) {
          this.state = 'playing';
        }
        break;
      case 'caught':
      case 'escaped':
        if (input.confirmPressed()) {
          this.startRun();
        }
        break;
      default:
        break;
    }
    input.endFrame();
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    this.world.draw(ctx, this.stage, this.stageIndex);

    for (const pickup of this.pickups) pickup.draw(ctx, this.time);
    for (const obstacle of this.obstacles) obstacle.draw(ctx, this.time);
    this.farmer.draw(ctx, this.turkey.x, this.time);
    this.turkey.draw(ctx, this.time);

    if (this.state === 'playing' || this.state === 'paused') {
      this.hud.drawPlaying(ctx, this);
    }
    if (this.state === 'paused') this.hud.drawPaused(ctx);
    if (this.state === 'title') {
      // A turkey idling on the title screen, in front of the farmyard.
      this.hud.drawTitle(ctx, this.best);
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      this.hud.drawEnd(ctx, this);
    }
  }

  tick(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTick) / 1000 || 0.016);
    this.lastTick = timestamp;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.tick(t));
  }

  start(query) {
    if (query && query.has('shot')) {
      applyShot(this, query);
    } else {
      // The title screen's turkey stands on the ground, ready to run.
      this.turkey.y = GROUND_Y - 52;
    }
    requestAnimationFrame((t) => this.tick(t));
  }
}
