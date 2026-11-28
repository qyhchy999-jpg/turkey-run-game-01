// Corn and golden feathers: the turkey's fuel. Corn is laid out in little
// arcs — often just above a hazard, so grabbing it is a small risk. A golden
// feather is rare and gives a life back, or points when the turkey is already
// at full hearts. Eating pushes the farmer further behind.

import { GROUND_Y } from './config.js';

export class Pickup {
  constructor(kind, x, y) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.taken = false;
    this.phase = Math.random() * Math.PI * 2;
  }

  get box() {
    return { x: this.x - 14, y: this.y - 14, width: 28, height: 28 };
  }

  draw(ctx, time) {
    const bob = Math.sin(time * 3 + this.phase) * 3;
    if (this.kind === 'feather') {
      ctx.save();
      ctx.translate(this.x, this.y + bob);
      ctx.rotate(Math.sin(time * 2 + this.phase) * 0.25);
      ctx.fillStyle = '#f5d76e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a13b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(0, 13);
      ctx.stroke();
      ctx.restore();
      return;
    }
    // A corn cob: golden kernels in a green husk.
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a91c';
    for (let row = -1; row <= 1; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        ctx.beginPath();
        ctx.arc(col * 5, row * 7, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#5e9e34';
    ctx.beginPath();
    ctx.moveTo(-9, 6);
    ctx.quadraticCurveTo(-14, 16, -6, 18);
    ctx.lineTo(-2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(9, 6);
    ctx.quadraticCurveTo(14, 16, 6, 18);
    ctx.lineTo(2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export class PickupSpawner {
  constructor(random) {
    this.random = random;
    this.nextAt = 0;
    this.featherAt = 0;
  }

  reset() {
    this.nextAt = 0;
    this.featherAt = 0;
  }

  update(dt, distance, speed, pickups, spawnX) {
    this.nextAt -= speed * dt * 0.055;
    if (this.nextAt <= 0) {
      this.nextAt = 34 + this.random() * 22;
      // An arc of five corn cobs, high enough to ask for a jump.
      const baseY = GROUND_Y - 70 - this.random() * 70;
      for (let i = 0; i < 5; i += 1) {
        const lift = Math.sin((i / 4) * Math.PI) * 46;
        pickups.push(new Pickup('corn', spawnX + i * 34, baseY - lift));
      }
    }
    this.featherAt -= speed * dt * 0.055;
    if (this.featherAt <= 0) {
      this.featherAt = 260 + this.random() * 160;
      pickups.push(new Pickup('feather', spawnX + 60, GROUND_Y - 150));
    }
  }
}
