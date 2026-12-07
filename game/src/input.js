// Warung Mie Tengah Malam — input: mouse hover and clicks, keyboard shortcuts,
// and the hit-testing that turns a screen point into a hotspot or a slot.

import { DIALOGUE_BOX, HOTKEYS, HOTSPOTS, INVENTORY_BAR, INVENTORY_SLOT, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { advanceDialogue } from './state.js';

/** Wire the canvas: returns the live hover state the renderer reads. */
export function attachInput(canvas, game) {
  const hover = { hotspot: null, slot: -1, x: 0, y: 0 };

  /** Map a pointer event to logical 1280x720 coordinates. */
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW_WIDTH / rect.width),
      y: (event.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
    };
  }

  /** Which hotspot, if any, holds this logical point. */
  function hotspotAt(x, y) {
    for (const id of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[id];
      if (x >= h.x && x <= h.x + h.width && y >= h.y && y <= h.y + h.height) return id;
    }
    return null;
  }

  /** Which inventory slot, if any, holds this logical point. */
  function slotAt(x, y, state) {
    const bar = INVENTORY_BAR;
    if (y < bar.y || y > bar.y + bar.height) return -1;
    const slot = INVENTORY_SLOT;
    for (let i = 0; i < state.inventory.length; i += 1) {
      const sx = bar.x + 86 + i * (slot.width + slot.gap);
      if (x >= sx && x <= sx + slot.width) return i;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    hover.x = p.x;
    hover.y = p.y;
    hover.hotspot = hotspotAt(p.x, p.y);
    hover.slot = slotAt(p.x, p.y, game.state);
    canvas.style.cursor = hover.hotspot || hover.slot >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    hover.hotspot = null;
    hover.slot = -1;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    game.onPointerDown(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === 'm' || event.key === 'M') {
      game.state.muted = !game.state.muted;
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      game.onAdvanceKey();
      return;
    }
    const hotspot = HOTKEYS[event.code];
    if (hotspot) game.onHotkey(hotspot);
  });

  return hover;
}

/** The ending overlay's "Main lagi" button, in logical coordinates. */
export function endingButtonRect() {
  return { x: VIEW_WIDTH / 2 - 110, y: 560, width: 220, height: 52 };
}

/** True when a logical point falls inside a rectangle. */
export function insideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** Advance dialogue on a click anywhere, or hand the click to the game. */
export function handleClick(game, x, y) {
  const state = game.state;
  // The ending overlay eats clicks: only its button answers.
  if (state.showEnding && state.dialogue === null) {
    if (insideRect(x, y, endingButtonRect())) game.restart();
    return;
  }
  // A click anywhere steps the open dialogue forward first.
  if (state.dialogue) {
    const closed = advanceDialogue(state);
    if (closed && state.showEnding) game.onDialogueClosed();
    return;
  }
  // Inventory slots select an item.
  const bar = INVENTORY_BAR;
  if (y >= bar.y && y <= bar.y + bar.height) {
    const slot = INVENTORY_SLOT;
    for (let i = 0; i < state.inventory.length; i += 1) {
      const sx = bar.x + 86 + i * (slot.width + slot.gap);
      if (x >= sx && x <= sx + slot.width) {
        const id = state.inventory[i];
        state.selectedItem = state.selectedItem === id ? null : id;
        return;
      }
    }
    return;
  }
  // Hotspots run the story.
  for (const id of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[id];
    if (insideRect(x, y, h)) {
      game.onHotspot(id);
      return;
    }
  }
}

export { DIALOGUE_BOX };
