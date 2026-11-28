// The farmer: the reason the turkey runs. He trails behind at a gap that
// shrinks every time the turkey stumbles and grows when the turkey eats corn
// or dashes. When the gap closes to nothing, the run is over. He is drawn
// only when he is close enough to see — most of the run he is a shout and a
// pair of boots just off the left edge.

import { FARMER, GROUND_Y } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap;
    this.runCycle = 0;
    this.shoutTime = 0;
  }

  get caught() {
    return this.gap <= 0;
  }

  get close() {
    return this.gap < FARMER.warnGap;
  }

  stumble() {
    this.gap = Math.max(0, this.gap - FARMER.hitLoss);
    this.shoutTime = 1.2;
  }

  eatCorn() {
    this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.cornGain);
  }

  eatFeather() {
    this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.featherGain);
  }

  dashAway() {
    this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.dashGain);
  }

  update(dt, speed) {
    this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.recoverPerSecond * dt);
    this.runCycle += dt * (speed / 24);
    if (this.shoutTime > 0) this.shoutTime -= dt;
  }

  // The farmer's screen position: he stands gap pixels behind the turkey.
  xFor(turkeyX) {
    return turkeyX - this.gap - 46;
  }

  draw(ctx, turkeyX, time) {
    const x = this.xFor(turkeyX);
    // Off the left edge he is only a shout; draw him once he is on screen.
    if (x < -70) return;
    const y = GROUND_Y - 78;
    const legSwing = Math.sin(this.runCycle) * 10;

    ctx.save();
    ctx.translate(x, y);

    // Legs, pumping hard.
    ctx.strokeStyle = '#33506e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(16, 52);
    ctx.lineTo(16 + legSwing * 0.5, 76);
    ctx.moveTo(30, 52);
    ctx.lineTo(30 - legSwing * 0.5, 76);
    ctx.stroke();

    // Overalls and shirt.
    ctx.fillStyle = '#33506e';
    ctx.fillRect(10, 38, 28, 18);
    ctx.fillStyle = '#3e6b8e';
    ctx.fillRect(8, 20, 32, 22);
    ctx.fillStyle = '#d8c08a';
    ctx.fillRect(10, 38, 28, 4);

    // Arms reaching forward, grabbing at the turkey.
    ctx.strokeStyle = '#e8b98a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(36, 26);
    ctx.lineTo(52 + Math.sin(this.runCycle) * 3, 30);
    ctx.moveTo(36, 34);
    ctx.lineTo(50, 44);
    ctx.stroke();

    // Head, red with effort, under a straw hat.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(24, 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5a2e';
    ctx.beginPath();
    ctx.ellipse(24, 4, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(17, -6, 14, 9);
    // Angry eyes and a shouting mouth.
    ctx.fillStyle = '#1d110a';
    ctx.fillRect(27, 9, 3, 3);
    ctx.fillStyle = '#7a1f1a';
    ctx.beginPath();
    ctx.arc(33, 17, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // A pitchfork slung over his shoulder.
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, 8);
    ctx.lineTo(-6, 44);
    ctx.stroke();

    ctx.restore();

    if (this.shoutTime > 0) {
      ctx.save();
      ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3c4';
      ctx.strokeStyle = '#7a1f1a';
      ctx.lineWidth = 4;
      const shout = 'GET BACK HERE!';
      ctx.strokeText(shout, x + 24, y - 14);
      ctx.fillText(shout, x + 24, y - 14);
      ctx.restore();
    }
  }
}
