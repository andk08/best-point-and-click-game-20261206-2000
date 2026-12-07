// Warung Mie Tengah Malam — game state: inventory, story flags, dialogue queue.
// Everything the story remembers about what the player did lives here.

import { STARTING_ITEMS } from './config.js';

/** A fresh game: two objects in the strip, no flags set, Darno's greeting up. */
export function freshState() {
  return {
    // Inventory holds item ids in strip order; the strip shows them all.
    inventory: [...STARTING_ITEMS],
    selectedItem: null,
    // Story flags — the NPCs remember each of these.
    cookedNoodles: false,
    noodlesGiven: false,
    hasPaperLantern: false,
    lanternLit: false,
    finished: false,
    // Dialogue currently on screen: { speaker, lines, index } or null.
    dialogue: null,
    // How many times the player has talked to each hotspot (for varied lines).
    visits: { pot: 0, lantern: 0, nara: 0, darno: 0 },
    // Ending overlay (TAMAT) once the story resolves.
    showEnding: false,
    // Animation clock, seconds since boot.
    time: 0,
    muted: false,
  };
}

/** True when the strip holds this item. */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Swap one item for another, keeping its strip position. */
export function replaceItem(state, oldId, newId) {
  const at = state.inventory.indexOf(oldId);
  if (at === -1) {
    state.inventory.push(newId);
    return;
  }
  state.inventory[at] = newId;
}

/** Take an item out of the strip entirely. */
export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Put a new item on the strip (no duplicates). */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Show a dialogue: speaker name plus the lines to step through. */
export function say(state, speaker, lines) {
  state.dialogue = { speaker, lines: [...lines], index: 0 };
}

/** The line currently on screen, or null when no dialogue is open. */
export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index];
}

/** Advance the dialogue; returns true when it just closed. */
export function advanceDialogue(state) {
  if (!state.dialogue) return true;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return true;
  }
  return false;
}
