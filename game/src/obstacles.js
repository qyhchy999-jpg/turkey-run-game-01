// Every hazard the turkey can run into, and the spawner that lays them out
// along the road. Each kind has its own shape, its own way past it, and its
// own drawing — a fence is jumped, a lantern is ducked under, a falling
// knife must be waited out.

import { GROUND_Y } from './config.js';
import { pick } from './random.js';

// kind: { width, height, duckable, draw(ctx, obstacle, time) }
const KINDS = {
  fence: {
    width: 46,
    height: 54,
    duckable: false,
    draw(ctx, o) {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(o.x, o.y + 8, 6, 46);
      ctx.fillRect(o.x + 40, o.y + 8, 6, 46);
      ctx.fillStyle = '#a06a35';
      ctx.fillRect(o.x - 4, o.y + 14, 54, 7);
      ctx.fillRect(o.x - 4, o.y + 34, 54, 7);
      ctx.fillStyle = '#c9a13b';
      ctx.beginPath();
      ctx.arc(o.x + 23, o.y + 4, 5, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  haybale: {
    width: 52,
    height: 44,
    duckable: false,
    draw(ctx, o) {
      ctx.fillStyle = '#d8a93c';
      ctx.beginPath();
      ctx.arc(o.x + 26, o.y + 22, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a67c1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(o.x + 26, o.y + 22, 17, 0, Math.PI * 2);
      ctx.arc(o.x + 26, o.y + 22, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x + 4, o.y + 12);
      ctx.lineTo(o.x + 48, o.y + 32);
      ctx.moveTo(o.x + 48, o.y + 12);
      ctx.lineTo(o.x + 4, o.y + 32);
      ctx.stroke();
    },
  },
  puddle: {
    width: 64,
    height: 12,
    duckable: false,
    draw(ctx, o, time) {
      ctx.fillStyle = '#4f7ea8';
      ctx.beginPath();
      ctx.ellipse(o.x + 32, o.y + 6, 32, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#bfe0f2';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(o.x + 20 + Math.sin(time * 2 + o.x) * 4, o.y + 5, 12, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7a4a1d';
      ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MUD!', o.x + 32, o.y - 6);
    },
  },
  pumpkin: {
    width: 40,
    height: 36,
    duckable: false,
    draw(ctx, o, time) {
      const roll = (time * 2 + o.x * 0.05) % (Math.PI * 2);
      ctx.save();
      ctx.translate(o.x + 20, o.y + 18);
      ctx.rotate(roll * 0.15);
      ctx.fillStyle = '#e07b1f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b35c10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
      ctx.moveTo(-20, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();
      ctx.strokeStyle = '#4e7a2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(4, -24, 10, -22);
      ctx.stroke();
      ctx.restore();
    },
  },
  crate: {
    width: 48,
    height: 48,
    duckable: false,
    draw(ctx, o) {
      ctx.fillStyle = '#a97a3f';
      ctx.fillRect(o.x, o.y, 48, 48);
      ctx.strokeStyle = '#7a5220';
      ctx.lineWidth = 3;
      ctx.strokeRect(o.x + 2, o.y + 2, 44, 44);
      ctx.beginPath();
      ctx.moveTo(o.x + 2, o.y + 2);
      ctx.lineTo(o.x + 46, o.y + 46);
      ctx.moveTo(o.x + 46, o.y + 2);
      ctx.lineTo(o.x + 2, o.y + 46);
      ctx.stroke();
      ctx.fillStyle = '#e8d8a8';
      ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CORN', o.x + 24, o.y + 28);
    },
  },
  pitchfork: {
    width: 34,
    height: 58,
    duckable: false,
    draw(ctx, o) {
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(o.x + 17, o.y + 58);
      ctx.lineTo(o.x + 17, o.y + 14);
      ctx.stroke();
      ctx.strokeStyle = '#c8c8d0';
      ctx.lineWidth = 3;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.moveTo(o.x + 17 + dx, o.y + 16);
        ctx.lineTo(o.x + 17 + dx, o.y);
        ctx.stroke();
      }
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.moveTo(o.x + 17, o.y + 58);
      ctx.lineTo(o.x + 27, o.y + 58);
      ctx.lineTo(o.x + 17, o.y + 48);
      ctx.closePath();
      ctx.fill();
    },
  },
  lantern: {
    width: 30,
    height: 44,
    duckable: true,
    draw(ctx, o, time) {
      // A lantern hanging low from a beam: the turkey ducks under its glow.
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(o.x + 15, o.y - 26);
      ctx.lineTo(o.x + 15, o.y);
      ctx.stroke();
      const flicker = 0.75 + Math.sin(time * 7 + o.x) * 0.15;
      ctx.save();
      ctx.globalAlpha = 0.25 * flicker;
      ctx.fillStyle = '#ffcf5e';
      ctx.beginPath();
      ctx.arc(o.x + 15, o.y + 22, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(o.x + 4, o.y, 22, 6);
      ctx.fillStyle = '#ffcf5e';
      ctx.fillRect(o.x + 7, o.y + 6, 16, 30);
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(o.x + 4, o.y + 36, 22, 6);
    },
  },
  oven: {
    width: 62,
    height: 62,
    duckable: false,
    draw(ctx, o, time) {
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(o.x, o.y, 62, 62);
      ctx.fillStyle = '#2e2e34';
      ctx.fillRect(o.x + 8, o.y + 10, 46, 30);
      const glow = 0.6 + Math.sin(time * 5 + o.x) * 0.3;
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ff7b1f';
      ctx.fillRect(o.x + 12, o.y + 14, 38, 22);
      ctx.restore();
      ctx.fillStyle = '#c8c8d0';
      ctx.fillRect(o.x + 8, o.y + 46, 46, 5);
      ctx.fillStyle = '#ffdf5e';
      ctx.beginPath();
      ctx.arc(o.x + 20, o.y + 48, 3, 0, Math.PI * 2);
      ctx.arc(o.x + 42, o.y + 48, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', o.x + 31, o.y - 6);
    },
  },
  pot: {
    width: 50,
    height: 40,
    duckable: false,
    draw(ctx, o, time) {
      ctx.fillStyle = '#3a3a42';
      ctx.beginPath();
      ctx.ellipse(o.x + 25, o.y + 22, 25, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7fb069';
      ctx.beginPath();
      ctx.ellipse(o.x + 25, o.y + 10, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      const bubble = (Math.sin(time * 3 + o.x) + 1) / 2;
      ctx.fillStyle = '#a8d88a';
      ctx.beginPath();
      ctx.arc(o.x + 15 + bubble * 18, o.y + 6, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a3a42';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(o.x + 2, o.y + 16);
      ctx.lineTo(o.x - 6, o.y + 8);
      ctx.moveTo(o.x + 48, o.y + 16);
      ctx.lineTo(o.x + 56, o.y + 8);
      ctx.stroke();
    },
  },
};

export class Obstacle {
  constructor(kind, x) {
    this.kind = kind;
    this.x = x;
    this.passed = false;
    if (kind === 'knife') {
      // Knives are not in KINDS: they fall from above, stick in the ground,
      // and are drawn by their own branch below.
      this.width = 34;
      this.height = 74;
      this.duckable = false;
      this.y = -90;
      this.falling = true;
      this.vy = 640;
      this.stuckTime = 0;
      return;
    }
    const def = KINDS[kind];
    this.width = def.width;
    this.height = def.height;
    this.duckable = def.duckable;
    this.y = GROUND_Y - def.height;
    this.falling = false;
    this.vy = 0;
    this.stuckTime = 0;
  }

  get box() {
    return { x: this.x + 4, y: this.y + 2, width: this.width - 8, height: this.height - 4 };
  }

  update(dt) {
    if (this.falling) {
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y - this.height) {
        this.y = GROUND_Y - this.height;
        this.falling = false;
        this.stuckTime = 1.4;
      }
    } else if (this.stuckTime > 0) {
      this.stuckTime -= dt;
    }
  }

  get gone() {
    return this.stuckTime <= -0.6;
  }

  draw(ctx, time) {
    if (this.kind === 'knife') {
      ctx.save();
      ctx.translate(this.x + 17, this.y + 37);
      ctx.rotate(this.falling ? 0.5 : 0.12);
      ctx.fillStyle = '#dfe3e8';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(8, -8);
      ctx.lineTo(8, 20);
      ctx.lineTo(-8, 20);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(-6, 20, 12, 14);
      ctx.restore();
      if (!this.falling) {
        ctx.fillStyle = '#7a1f1a';
        ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KNIFE!', this.x + 17, this.y - 8);
      }
      return;
    }
    KINDS[this.kind].draw(ctx, this, time);
  }
}

export class Spawner {
  constructor(random) {
    this.random = random;
    this.nextAt = 0;
    this.pendingKnives = 0;
  }

  reset() {
    this.nextAt = 0;
    this.pendingKnives = 0;
  }

  update(dt, distance, speed, stage, obstacles, spawnX) {
    this.nextAt -= speed * dt * 0.055;
    if (this.nextAt > 0) return;
    const gap = 30 - Math.min(17, distance * 0.014);
    this.nextAt = gap + this.random() * 8;
    const kind = pick(this.random, stage.hazards);
    if (kind === 'knife') {
      // Knives fall from the kitchen ceiling in a little shower.
      const count = 1 + (this.random() < 0.4 ? 1 : 0);
      for (let i = 0; i < count; i += 1) {
        obstacles.push(new Obstacle('knife', spawnX + i * 90 + this.random() * 40));
      }
      return;
    }
    obstacles.push(new Obstacle(kind, spawnX + this.random() * 60));
    // Sometimes a second hazard close behind, for a double jump.
    if (this.random() < 0.25 && distance > 120) {
      const second = pick(this.random, stage.hazards.filter((h) => h !== 'knife' && h !== 'lantern'));
      obstacles.push(new Obstacle(second, spawnX + 130 + this.random() * 50));
    }
  }
}
