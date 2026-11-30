// Keyboard input for Lantern Brawl.
// Tracks which physical keys are held and turns them into per-fighter
// intents (left / right / jump / block / jab / kick), with edge detection
// for jumps and attacks so holding a key does not repeat the move.

import { CONTROLS } from './config.js';

const held = new Set();
const pressed = new Set();

export function installInput() {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    held.add(event.code);
    pressed.add(event.code);
    // Keep the page from scrolling on arrows and space during a fight.
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' ||
        event.code === 'ArrowUp' || event.code === 'ArrowDown' ||
        event.code === 'Space') {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
  });
}

// Read the current intent for one fighter. `edge` is true only on the
// frame the key went down, so attacks and jumps fire once per press.
export function fighterInput(which) {
  const map = which === 0 ? CONTROLS.p1 : CONTROLS.p2;
  return {
    left: held.has(map.left),
    right: held.has(map.right),
    block: held.has(map.block),
    jump: pressed.has(map.jump),
    jab: pressed.has(map.jab),
    kick: pressed.has(map.kick),
  };
}

// One-shot keys the match loop reads (start, restart, demo, mute).
export function wasPressed(code) {
  return pressed.has(code);
}

// Call at the end of every frame: edges live for exactly one frame.
export function endFrame() {
  pressed.clear();
}

// Drive a fighter from a scripted intent instead of the keyboard.
// Used by the demo AI and by the screenshot states.
export function scriptedInput(intent) {
  return {
    left: !!intent.left,
    right: !!intent.right,
    block: !!intent.block,
    jump: !!intent.jump,
    jab: !!intent.jab,
    kick: !!intent.kick,
  };
}
