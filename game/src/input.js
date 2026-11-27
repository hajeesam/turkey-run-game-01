// Keyboard + mouse input. One file, one job: turn presses and clicks into
// the few actions the game understands. Jump, slide/hide, pause, mute,
// confirm (menus), and the click position for on-canvas buttons.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  let queued = 0;
  let slideHeld = false;
  let click = null;

  function press(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        press(ACTION_JUMP | ACTION_CONFIRM);
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        slideHeld = true;
        press(ACTION_SLIDE);
        break;
      case 'Enter':
        press(ACTION_CONFIRM);
        break;
      case 'KeyP':
      case 'Escape':
        press(ACTION_PAUSE);
        break;
      case 'KeyM':
        press(ACTION_MUTE);
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') slideHeld = false;
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    click = { x, y };
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // Actions pressed since the last read, then cleared.
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    // True while the slide key is held down.
    slideHeld() {
      return slideHeld;
    },
    // The last click position (canvas pixels), then cleared.
    takeClick() {
      const point = click;
      click = null;
      return point;
    },
    // The autopilot and tests drive the game without a real keyboard.
    inject(action) {
      press(action);
    },
  };
}
