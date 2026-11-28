// The world the turkey runs through: a sky, a sun, far hills, a middle
// row of farm props and the ground itself, each scrolling at its own speed
// so the run feels deep. The palette and the props change with the stage —
// open fields, then the dark barn, then the warm kitchen with its window.

import { GROUND_Y, VIEW } from './config.js';

export class World {
  constructor(random) {
    this.random = random;
    this.scroll = 0;
    // Decorations laid out once per stage, recycled as they scroll off.
    this.clouds = [];
    this.props = [];
    for (let i = 0; i < 6; i += 1) {
      this.clouds.push({ x: random() * VIEW.width, y: 30 + random() * 90, s: 0.6 + random() * 0.9 });
    }
    for (let i = 0; i < 8; i += 1) {
      this.props.push({ x: random() * VIEW.width, kind: i % 3 });
    }
  }

  update(dt, speed) {
    this.scroll += speed * dt;
    for (const cloud of this.clouds) {
      cloud.x -= speed * dt * 0.08;
      if (cloud.x < -90) {
        cloud.x = VIEW.width + 40;
        cloud.y = 30 + this.random() * 90;
      }
    }
    for (const prop of this.props) {
      prop.x -= speed * dt * 0.55;
      if (prop.x < -80) {
        prop.x = VIEW.width + 60;
        prop.kind = Math.floor(this.random() * 3);
      }
    }
  }

  drawSky(ctx, stage) {
    const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    gradient.addColorStop(0, stage.skyTop);
    gradient.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    // Low autumn sun.
    ctx.fillStyle = stage.sun;
    ctx.beginPath();
    ctx.arc(830, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(830, 74, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Clouds drifting by.
    ctx.fillStyle = 'rgba(255, 248, 230, 0.85)';
    for (const cloud of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 34 * cloud.s, 13 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + 22 * cloud.s, cloud.y + 4, 24 * cloud.s, 10 * cloud.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFarHills(ctx, stage, stageIndex) {
    ctx.fillStyle = stageIndex === 2 ? '#a35a2e' : '#6d8a3a';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 60) {
      const hill = Math.sin((x + this.scroll * 0.12) * 0.008) * 26;
      ctx.lineTo(x, GROUND_Y - 66 + hill);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    if (stageIndex === 0) {
      // The red barn on the horizon, far behind the turkey.
      const barnX = 690 - ((this.scroll * 0.12) % 1100);
      ctx.fillStyle = '#a03a24';
      ctx.fillRect(barnX, GROUND_Y - 118, 110, 58);
      ctx.fillStyle = '#7a2a18';
      ctx.beginPath();
      ctx.moveTo(barnX - 8, GROUND_Y - 118);
      ctx.lineTo(barnX + 55, GROUND_Y - 152);
      ctx.lineTo(barnX + 118, GROUND_Y - 118);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(barnX + 44, GROUND_Y - 96, 22, 22);
    }
  }

  drawMidground(ctx, stage, stageIndex) {
    for (const prop of this.props) {
      const x = prop.x;
      const y = GROUND_Y - 8;
      if (stageIndex === 2) {
        // Kitchen: hanging pots and a window with evening light.
        if (prop.kind === 0) {
          ctx.strokeStyle = '#5a3a1a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, y - 120);
          ctx.lineTo(x, y - 84);
          ctx.stroke();
          ctx.fillStyle = '#3a3a42';
          ctx.beginPath();
          ctx.arc(x, y - 72, 14, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#fff6d8';
          ctx.fillRect(x, y - 150, 54, 66);
          ctx.strokeStyle = '#8a5a35';
          ctx.lineWidth = 4;
          ctx.strokeRect(x, y - 150, 54, 66);
          ctx.beginPath();
          ctx.moveTo(x + 27, y - 150);
          ctx.lineTo(x + 27, y - 84);
          ctx.moveTo(x, y - 117);
          ctx.lineTo(x + 54, y - 117);
          ctx.stroke();
        }
        continue;
      }
      if (prop.kind === 0) {
        // Fence posts marching past.
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(x, y - 44, 6, 44);
        ctx.fillRect(x + 44, y - 44, 6, 44);
        ctx.fillStyle = '#a06a35';
        ctx.fillRect(x - 4, y - 36, 58, 6);
      } else if (prop.kind === 1) {
        // A haystack.
        ctx.fillStyle = '#d8a93c';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 24, y - 52, x + 48, y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#a67c1e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 12, y - 18);
        ctx.quadraticCurveTo(x + 24, y - 34, x + 36, y - 18);
        ctx.stroke();
      } else {
        // A pumpkin patch pumpkin, squashed and still.
        ctx.fillStyle = '#e07b1f';
        ctx.beginPath();
        ctx.ellipse(x + 20, y - 12, 20, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4e7a2e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 20, y - 24);
        ctx.quadraticCurveTo(x + 24, y - 32, x + 30, y - 30);
        ctx.stroke();
      }
    }
  }

  drawGround(ctx, stage) {
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y + 10, VIEW.width, VIEW.height - GROUND_Y - 10);
    // Furrows scrolling under the turkey's feet.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.lineWidth = 2;
    const offset = this.scroll % 46;
    for (let x = -offset; x < VIEW.width; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 16);
      ctx.lineTo(x + 18, GROUND_Y + 58);
      ctx.stroke();
    }
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, GROUND_Y - 4, VIEW.width, 6);
  }

  draw(ctx, stage, stageIndex) {
    this.drawSky(ctx, stage);
    this.drawFarHills(ctx, stage, stageIndex);
    this.drawMidground(ctx, stage, stageIndex);
    this.drawGround(ctx, stage);
  }
}
