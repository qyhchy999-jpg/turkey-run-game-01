// Screenshot scenes: the game reads ?shot=title|play|caught|escaped (and an
// optional &seed=) and poses itself, so the screenshots are real renders of
// the game's own code in a fixed, readable state. A normal play session
// ignores these entirely.

import { GROUND_Y, STAGES } from './config.js';
import { Obstacle } from './obstacles.js';
import { Pickup } from './pickups.js';
import { makeRandom } from './random.js';

export function applyShot(game, query) {
  const shot = query.get('shot') || 'title';
  const seed = Number(query.get('seed') || '7');
  const random = makeRandom(seed);

  if (shot === 'title') {
    game.state = 'title';
    return;
  }

  if (shot === 'play') {
    // Mid-run in the kitchen: the turkey mid-jump toward a hot oven, a
    // carving knife stuck in the floor ahead, a boiling pot behind it, corn
    // arcing overhead, the farmer close behind.
    game.state = 'playing';
    game.distance = 760;
    game.score = 5210;
    game.corn = 58;
    game.lives = 3;
    game.stageIndex = 2;
    game.bannerTime = 0;
    game.turkey.y = GROUND_Y - 150;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.farmer.gap = 46;
    game.obstacles.length = 0;
    game.obstacles.push(new Obstacle('oven', 700));
    game.obstacles.push(new Obstacle('knife', 830));
    game.obstacles.push(new Obstacle('pot', 930));
    game.pickups.length = 0;
    for (let i = 0; i < 5; i += 1) {
      const lift = Math.sin((i / 4) * Math.PI) * 46;
      game.pickups.push(new Pickup('corn', 400 + i * 34, GROUND_Y - 130 - lift));
    }
    game.pickups.push(new Pickup('feather', 860, GROUND_Y - 170));
    game.world.scroll = 7600 + random() * 10;
    return;
  }

  if (shot === 'caught') {
    game.state = 'caught';
    game.distance = 683;
    game.score = 4310;
    game.corn = 41;
    game.lives = 0;
    game.stageIndex = 1;
    game.bannerTime = 0;
    game.farmer.gap = 0;
    game.obstacles.length = 0;
    game.obstacles.push(new Obstacle('pitchfork', 520));
    game.pickups.length = 0;
    game.turkey.y = GROUND_Y - 52;
    game.turkey.onGround = true;
    return;
  }

  if (shot === 'escaped') {
    game.state = 'escaped';
    game.distance = 1000;
    game.score = 9120;
    game.corn = 88;
    game.lives = 2;
    game.stageIndex = 2;
    game.bannerTime = 0;
    game.farmer.gap = 150;
    game.obstacles.length = 0;
    game.pickups.length = 0;
    game.turkey.y = GROUND_Y - 52;
    game.turkey.onGround = true;
    return;
  }

  game.state = 'title';
}

export function stageFor(distance) {
  let index = 0;
  STAGES.forEach((stage, i) => {
    if (distance >= stage.from) index = i;
  });
  return index;
}
