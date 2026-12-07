// Warung Mie Tengah Malam — boot and the game loop: one painted scene, one
// keeper, one lost spirit, and a story that remembers what the player did.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { advanceDialogue, freshState, say } from './state.js';
import { actOnHotspot, openingLines } from './story.js';
import { attachInput, handleClick } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import {
  playChime, playCoin, playHomecoming, playLanternLit, playSlurp, playTick, unlockAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

/** The running game: state, hover, and the handlers input calls. */
const game = {
  state: freshState(),
  hover: null,

  /** A hotspot was clicked (or its key pressed). */
  onHotspot(id) {
    if (this.state.dialogue) return;
    const before = snapshotProgress(this.state);
    actOnHotspot(this.state, id);
    this.state.selectedItem = null;
    soundForStep(this.state, before);
  },

  /** A click landed somewhere on the canvas. */
  onPointerDown(x, y) {
    unlockAudio();
    handleClick(this, x, y);
  },

  /** Space/Enter: step the dialogue, or nudge the keeper when idle. */
  onAdvanceKey() {
    unlockAudio();
    if (this.state.dialogue) {
      const closed = advanceDialogue(this.state);
      if (closed) this.onDialogueClosed();
      else playTick();
      return;
    }
    if (!this.state.finished) actOnHotspot(this.state, 'darno');
  },

  /** A number key: jump straight to its hotspot. */
  onHotkey(id) {
    if (this.state.dialogue) {
      const closed = advanceDialogue(this.state);
      if (closed) this.onDialogueClosed();
      return;
    }
    this.onHotspot(id);
  },

  /** The final farewell just closed: the spirit walks home. */
  onDialogueClosed() {
    if (this.state.finished && this.state.showEnding) playHomecoming();
  },

  /** Start over from a fresh midnight. */
  restart() {
    this.state = freshState();
    say(this.state, 'Pak Darno', openingLines());
  },
};

game.hover = attachInput(canvas, game);

// Debug handle for play-testing (harmless in the shipped game).
window.__warung = game;

/** Which story step the state sits on, for picking the right sound. */
function snapshotProgress(state) {
  return {
    cooked: state.cookedNoodles,
    given: state.noodlesGiven,
    lit: state.lanternLit,
    finished: state.finished,
  };
}

/** Play the effect that fits the step the player just took. */
function soundForStep(state, before) {
  if (state.muted) return;
  if (state.finished && !before.finished) {
    playHomecoming();
    return;
  }
  if (state.lanternLit && !before.lit) {
    playCoin();
    playLanternLit();
    return;
  }
  if (state.noodlesGiven && !before.given) {
    playChime();
    return;
  }
  if (state.cookedNoodles && !before.cooked) {
    playSlurp();
  }
}

// Shot mode: ?shot=cover|mie|lampion|pulang stages a real game state for a
// screenshot, instead of starting a fresh game.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  game.state = stageShot(shot);
} else {
  say(game.state, 'Pak Darno', openingLines());
}

// The loop: fixed wall-clock time, so steam and fireflies drift gently.
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  game.state.time += dt;
  render(ctx, game.state, game.hover, game.state.time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screen-reader status line, kept in step with the dialogue.
const statusEl = document.getElementById('status');
if (statusEl) {
  setInterval(() => {
    const line = game.state.dialogue
      ? `${game.state.dialogue.speaker}: ${game.state.dialogue.lines[game.state.dialogue.index]}`
      : '';
    if (statusEl.textContent !== line) statusEl.textContent = line;
  }, 300);
}
