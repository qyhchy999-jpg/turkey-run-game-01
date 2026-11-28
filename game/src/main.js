// Turkey Run — bootstrap. The canvas keeps its own 960x540 field and is
// scaled to the window, the game is built, and the loop starts. A ?shot=
// query in the address bar poses a screenshot scene; without one the game
// opens on its title screen.

import { VIEW } from './config.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height) * 0.96;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

const game = new Game(canvas, statusLine);
game.start(new URLSearchParams(window.location.search));

// Let a play-test or a screenshot script ask the game how it is doing.
window.turkeyRun = game;
