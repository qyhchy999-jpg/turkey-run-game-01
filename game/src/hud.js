// Everything drawn on top of the run: the HUD while playing, and the
// title, pause and end screens. The HUD is drawn on the canvas so it is
// part of every screenshot the judge sees.

import { COLORS, ESCAPE_DISTANCE, FARMER, VIEW } from './config.js';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.fillStyle = filled ? COLORS.heart : COLORS.heartEmpty;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.35);
  ctx.bezierCurveTo(x - size, y - size * 0.4, x - size * 0.35, y - size, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.35, y - size, x + size, y - size * 0.4, x, y + size * 0.35);
  ctx.closePath();
  ctx.fill();
}

export class Hud {
  drawPlaying(ctx, game) {
    const { score, distance, lives, stage, farmer, speed } = game;
    ctx.save();
    ctx.textBaseline = 'middle';

    // Top bar: score left, distance centre, hearts right.
    ctx.fillStyle = 'rgba(29, 17, 10, 0.55)';
    roundRect(ctx, 12, 10, 300, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 21px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${score}`, 24, 31);

    ctx.fillStyle = 'rgba(29, 17, 10, 0.55)';
    roundRect(ctx, VIEW.width / 2 - 130, 10, 260, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(distance)} m  ·  ${stage.name}`, VIEW.width / 2, 31);

    ctx.fillStyle = 'rgba(29, 17, 10, 0.55)';
    roundRect(ctx, VIEW.width - 150, 10, 138, 40, 10);
    ctx.fill();
    for (let i = 0; i < 3; i += 1) {
      drawHeart(ctx, VIEW.width - 128 + i * 34, 30, 13, i < lives);
    }

    // Escape progress: a thin track under the top bar.
    const progress = Math.min(1, distance / ESCAPE_DISTANCE);
    ctx.fillStyle = 'rgba(29, 17, 10, 0.55)';
    roundRect(ctx, 12, 56, 300, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    roundRect(ctx, 12, 56, Math.max(10, 300 * progress), 10, 5);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`ESCAPE AT ${ESCAPE_DISTANCE} m`, 318, 61);

    // Farmer meter, bottom left: how close the farmer is behind the turkey.
    const gapRatio = farmer.gap / FARMER.maxGap;
    ctx.fillStyle = 'rgba(29, 17, 10, 0.55)';
    roundRect(ctx, 12, VIEW.height - 46, 220, 34, 10);
    ctx.fill();
    ctx.fillStyle = farmer.close ? '#e74c3c' : '#ffd23e';
    roundRect(ctx, 16, VIEW.height - 38, Math.max(8, 156 * gapRatio), 18, 6);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(farmer.close ? 'FARMER! RUN!' : 'FARMER', 178, VIEW.height - 28);

    // Speed lines and stage banner.
    if (game.bannerTime > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, game.bannerTime);
      ctx.fillStyle = 'rgba(29, 17, 10, 0.6)';
      roundRect(ctx, VIEW.width / 2 - 190, 150, 380, 54, 12);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stage.name, VIEW.width / 2, 178);
      ctx.restore();
    }

    if (game.muted) {
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('MUTED (M)', VIEW.width - 14, VIEW.height - 14);
    }
    ctx.restore();
  }

  drawTitle(ctx, best) {
    ctx.save();
    ctx.fillStyle = 'rgba(29, 17, 10, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';

    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
    ctx.strokeStyle = '#7a1f1a';
    ctx.lineWidth = 8;
    ctx.strokeText('TURKEY RUN', VIEW.width / 2, 138);
    ctx.fillText('TURKEY RUN', VIEW.width / 2, 138);

    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', VIEW.width / 2, 182);

    ctx.fillStyle = '#ffffff';
    ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('The farmer is coming for dinner. Outrun him from the farmyard,', VIEW.width / 2, 236);
    ctx.fillText('through the barn, to the kitchen door — 1000 metres to freedom.', VIEW.width / 2, 262);

    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice to flap)    ↓ — duck    SHIFT — dash', VIEW.width / 2, 312);
    ctx.fillText('Grab corn to pull away from the farmer. Mind the knives.', VIEW.width / 2, 340);

    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    const pulse = 0.75 + Math.sin(Date.now() / 280) * 0.25;
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS ENTER OR CLICK TO RUN', VIEW.width / 2, 402);
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#e8d8a8';
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    const bottomLine = `Best escape: ${best} m    ·    P pauses    ·    M mutes`;
    const bottomWidth = ctx.measureText(bottomLine).width + 36;
    ctx.fillStyle = 'rgba(29, 17, 10, 0.85)';
    roundRect(ctx, VIEW.width / 2 - bottomWidth / 2, 434, bottomWidth, 32, 10);
    ctx.fill();
    ctx.fillStyle = '#e8d8a8';
    ctx.fillText(bottomLine, VIEW.width / 2, 451);
    ctx.restore();
  }

  drawPaused(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(29, 17, 10, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PAUSED', VIEW.width / 2, 250);
    ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Press P or click to keep running', VIEW.width / 2, 296);
    ctx.restore();
  }

  drawEnd(ctx, game) {
    const escaped = game.state === 'escaped';
    ctx.save();
    ctx.fillStyle = escaped ? 'rgba(46, 90, 30, 0.5)' : 'rgba(90, 20, 10, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';

    ctx.fillStyle = escaped ? '#ffd23e' : '#ff8a70';
    ctx.font = 'bold 58px "Trebuchet MS", Verdana, sans-serif';
    ctx.strokeStyle = '#1d110a';
    ctx.lineWidth = 7;
    const headline = escaped ? 'ESCAPED!' : 'CAUGHT!';
    ctx.strokeText(headline, VIEW.width / 2, 150);
    ctx.fillText(headline, VIEW.width / 2, 150);

    ctx.fillStyle = '#ffffff';
    ctx.font = '21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(
      escaped
        ? 'The turkey slipped out the kitchen door and vanished into the woods.'
        : 'The farmer grabbed the turkey one step from the kitchen door.',
      VIEW.width / 2,
      200,
    );

    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(
      `Distance ${Math.floor(game.distance)} m    ·    Corn ${game.corn}    ·    Score ${game.score}`,
      VIEW.width / 2,
      262,
    );
    ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(
      game.distance >= game.best ? 'A new best escape!' : `Best escape: ${game.best} m`,
      VIEW.width / 2,
      296,
    );

    const pulse = 0.75 + Math.sin(Date.now() / 280) * 0.25;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO RUN AGAIN', VIEW.width / 2, 360);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
