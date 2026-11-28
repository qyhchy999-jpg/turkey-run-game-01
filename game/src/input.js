// Keyboard and mouse, read as one input. Keys are tracked by name so the
// game can ask "is jump held?" every frame and "was jump just pressed?"
// once, and a click on the canvas counts as a jump — or as "start" and
// "restart" on the screens that show those.

const JUMP_KEYS = new Set([' ', 'ArrowUp', 'w', 'W']);
const DUCK_KEYS = new Set(['ArrowDown', 's', 'S']);
const DASH_KEYS = new Set(['Shift', 'd', 'D']);

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressedKeys = new Set();
    this.clicked = false;
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.keys.add(event.key);
      this.pressedKeys.add(event.key);
      if (JUMP_KEYS.has(event.key) || event.key === 'Enter') event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key);
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.clicked = true;
      this.pressedKeys.add('__click__');
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  jumpHeld() {
    return [...JUMP_KEYS].some((key) => this.keys.has(key));
  }

  duckHeld() {
    return [...DUCK_KEYS].some((key) => this.keys.has(key));
  }

  jumpPressed() {
    return [...JUMP_KEYS].some((key) => this.pressedKeys.has(key)) || this.pressedKeys.has('__click__');
  }

  dashPressed() {
    return [...DASH_KEYS].some((key) => this.pressedKeys.has(key));
  }

  confirmPressed() {
    return this.pressedKeys.has('Enter') || this.pressedKeys.has('__click__') || this.jumpPressed();
  }

  mutePressed() {
    return this.pressedKeys.has('m') || this.pressedKeys.has('M');
  }

  pausePressed() {
    return this.pressedKeys.has('p') || this.pressedKeys.has('P') || this.pressedKeys.has('Escape');
  }

  anyKeyPressed() {
    return this.pressedKeys.size > 0;
  }

  endFrame() {
    this.pressedKeys.clear();
    this.clicked = false;
  }
}
