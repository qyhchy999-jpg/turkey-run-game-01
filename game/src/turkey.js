// The turkey itself: a brown bird with a fanned tail, running, jumping,
// ducking under low hazards and dashing in a burst. Its box is what the
// obstacles collide with — ducking makes the box shorter, dashing makes it
// briefly untouchable.

import { GROUND_Y, PLAYER } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER.x;
    this.y = GROUND_Y - PLAYER.height;
    this.width = PLAYER.width;
    this.height = PLAYER.height;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.flapped = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invincibleTime = 0;
    this.runCycle = 0;
    this.hurtFlash = 0;
  }

  get box() {
    const height = this.ducking && this.onGround ? PLAYER.duckHeight : PLAYER.height;
    return { x: this.x + 6, y: this.y + (PLAYER.height - height), width: this.width - 12, height };
  }

  get dashing() {
    return this.dashTime > 0;
  }

  get invincible() {
    return this.invincibleTime > 0 || this.dashing;
  }

  jump(sounds) {
    if (this.onGround) {
      this.vy = -PLAYER.jumpSpeed;
      this.onGround = false;
      this.flapped = false;
      this.ducking = false;
      sounds.jump();
      return true;
    }
    if (!this.flapped && this.vy > -200) {
      this.vy = -PLAYER.flapSpeed;
      this.flapped = true;
      sounds.flap();
      return true;
    }
    return false;
  }

  dash(sounds) {
    if (this.dashCooldown > 0 || this.dashing) return false;
    this.dashTime = PLAYER.dashSeconds;
    this.dashCooldown = PLAYER.dashCooldown;
    sounds.dash();
    return true;
  }

  hurt() {
    this.invincibleTime = PLAYER.invincibleSeconds;
    this.hurtFlash = 0.25;
  }

  update(dt, speed, duckHeld) {
    this.ducking = duckHeld && this.onGround;
    if (this.dashTime > 0) this.dashTime -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invincibleTime > 0) this.invincibleTime -= dt;
    if (this.hurtFlash > 0) this.hurtFlash -= dt;

    this.runCycle += dt * (this.onGround ? speed / 28 : 4);

    if (!this.onGround) {
      this.vy += PLAYER.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y - PLAYER.height) {
        this.y = GROUND_Y - PLAYER.height;
        this.vy = 0;
        this.onGround = true;
      }
    }
  }

  draw(ctx, time) {
    const { x, y } = this;
    const bob = this.onGround ? Math.sin(this.runCycle) * 2 : 0;
    const legSwing = Math.sin(this.runCycle) * 9;
    const blink = this.invincible && Math.floor(time * 14) % 2 === 0;

    ctx.save();
    if (blink) ctx.globalAlpha = 0.45;
    ctx.translate(x, y + bob);

    // Fanned tail feathers behind the body.
    for (let i = -2; i <= 2; i += 1) {
      const angle = (i * Math.PI) / 9 - Math.PI / 2;
      const length = 30 - Math.abs(i) * 3;
      ctx.save();
      ctx.translate(10, 18);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = i % 2 === 0 ? '#b5762e' : '#7a4a1d';
      ctx.beginPath();
      ctx.ellipse(0, -length / 2, 6.5, length / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8912d';
      ctx.beginPath();
      ctx.arc(0, -length + 5, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Legs, scissoring while the turkey runs.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    const footY = PLAYER.height - 2 - bob;
    ctx.beginPath();
    ctx.moveTo(24, PLAYER.height - 14);
    ctx.lineTo(24 + legSwing * 0.5, footY);
    ctx.moveTo(36, PLAYER.height - 14);
    ctx.lineTo(36 - legSwing * 0.5, footY);
    ctx.stroke();

    // Body: a plump brown oval, slightly tilted forward when dashing.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(30, 30, 26, 21, this.dashing ? -0.18 : -0.06, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.ellipse(26, 32, 15, 10, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, 28);
    ctx.quadraticCurveTo(26, 34, 36, 28);
    ctx.stroke();

    // Head and neck, up front and alert.
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.ellipse(52, 12, 9, 12, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(59, 9);
    ctx.lineTo(70, 13);
    ctx.lineTo(59, 17);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(60, 20, 3.5, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye, always watching the farmer behind.
    ctx.fillStyle = '#1d110a';
    ctx.beginPath();
    ctx.arc(54, 9, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(55, 8, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // A white flash ring the instant the turkey is hurt.
    if (this.hurtFlash > 0) {
      ctx.save();
      ctx.globalAlpha = this.hurtFlash / 0.25;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 30, y + 26, 40 + (0.25 - this.hurtFlash) * 120, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
