// Warung Mie Tengah Malam — screenshot scenes behind ?shot=cover|mie|
// lampion|pulang. Each one plays the real story forward from a fresh world
// through the same functions a player drives, so every frame is a state the
// game genuinely reaches — never a faked picture.

import { actOnHotspot, openingLines } from './story.js';
import { freshState, say } from './state.js';

/**
 * Stage the named scene on a fresh state and return it.
 * Unknown names fall back to the cover scene.
 */
export function stageShot(name) {
  const state = freshState();
  if (name === 'mie') {
    actOnHotspot(state, 'pot');
    return state;
  }
  if (name === 'lampion') {
    // Cook, feed Nara, then borrow the lantern's flame.
    actOnHotspot(state, 'pot');
    actOnHotspot(state, 'nara');
    actOnHotspot(state, 'lantern');
    return state;
  }
  if (name === 'pulang') {
    actOnHotspot(state, 'pot');
    actOnHotspot(state, 'nara');
    actOnHotspot(state, 'lantern');
    actOnHotspot(state, 'nara');
    // Leave the last farewell line on screen, then close it so the ending
    // overlay shows: the frame is the resolved story, not a dialogue box.
    state.dialogue = null;
    return state;
  }
  // Cover: the opening moment — greeting, two objects in the strip.
  say(state, 'Pak Darno', openingLines());
  return state;
}

/** The four shots and the scene each one stages. */
export const SHOT_SCENES = {
  '1-cover.jpg': 'cover',
  '2-mie.jpg': 'mie',
  '3-lampion.jpg': 'lampion',
  '4-pulang.jpg': 'pulang',
};
