// Warung Mie Tengah Malam — the story: one puzzle told through dialogue.
// Each hotspot answers from what the player has already done, so the keeper
// and the little spirit remember every step. Nothing here combines items
// blindly: each step follows from a line somebody just said.

import { addItem, hasItem, removeItem, replaceItem, say } from './state.js';

const DARNO = 'Pak Darno';
const NARA = 'Nara';
const NARRATOR = 'Warung Mie Tengah Malam';

/**
 * The keeper's greeting, shown when the game opens. It sets the whole story:
 * a stall that never closes, and a small spirit who cannot find her way home.
 */
export function openingLines() {
  return [
    'Selamat datang, nak. Warung Mie Tengah Malam — buka sampai arwah terakhir pulang.',
    'Lihat ujung sana: ada arwah kecil kedinginan. Ia lupa jalan pulang. Mungkin kau bisa menolongnya.',
  ];
}

/**
 * Answer a click on a hotspot. `id` is pot, lantern, nara or darno.
 * Applies the story step, then queues the dialogue the player reads.
 */
export function actOnHotspot(state, id) {
  state.visits[id] += 1;
  if (id === 'pot') return actOnPot(state);
  if (id === 'lantern') return actOnLantern(state);
  if (id === 'nara') return actOnNara(state);
  return actOnDarno(state);
}

function actOnPot(state) {
  if (state.finished) {
    say(state, DARNO, ['Warung sudah sepi... tapi kuali ini tetap panas. Untukmu, selalu ada semangkuk lagi.']);
    return;
  }
  if (!state.cookedNoodles) {
    state.cookedNoodles = true;
    replaceItem(state, 'mie-kering', 'mie-panas');
    say(state, DARNO, [
      'Mie keringmu kumasak di kuali ini. Gratis — untuk yang tersesat, warung ini tak pernah menagih.',
      'Mie panas! Makan selagi beruap. Hati yang hangat mengingat jalan pulang.',
    ]);
    return;
  }
  if (!state.noodlesGiven) {
    say(state, DARNO, ['Mie panasnya sudah siap — berikan pada Nara, nak. Ia menggigil di ujung sana.']);
    return;
  }
  if (!state.lanternLit) {
    say(state, DARNO, ['Kuali ini sudah bekerja. Sekarang lampion kertas itu yang butuh api — lihat lampion gantungku.']);
    return;
  }
  say(state, DARNO, ['Kuali ini saksi malam ini: mie panas, arwah kecil, dan sebuah jalan pulang.']);
}

function actOnLantern(state) {
  if (state.finished) {
    say(state, DARNO, ['Api lampion ini menyala untuk semua yang tersesat. Malam ini, satu sudah pulang.']);
    return;
  }
  if (!state.hasPaperLantern) {
    say(state, DARNO, [
      'Itu lampion gantungku — api warisan kakekku, tak pernah padam sejak 1968.',
      'Apinya hanya boleh pindah ke lampion kertas. Nara punya satu... kalau ia sudah percaya padamu.',
    ]);
    return;
  }
  if (!state.lanternLit) {
    if (!hasItem(state, 'koin-tua')) {
      say(state, DARNO, ['Lampion kertasmu sudah di tangan. Tapi aturannya: satu koin tua untuk satu nyala.']);
      return;
    }
    state.lanternLit = true;
    removeItem(state, 'koin-tua');
    replaceItem(state, 'lampion-kertas', 'lampion-menyala');
    say(state, DARNO, [
      'Koin tuamu kuterima. Nah — lihat! Api pindah ke lampion kertasmu, menari seperti kunang-kunang.',
      'Lampionmu menyala! Bawa cahaya ini pada Nara. Api yang dibagi tidak pernah berkurang.',
    ]);
    return;
  }
  say(state, DARNO, ['Lampionmu sudah menyala. Jangan biarkan angin malam memadamkannya — cepat ke Nara.']);
}

function actOnNara(state) {
  if (state.finished) {
    say(state, NARA, ['Terima kasih, penjaga warung. Jalan pulangku terang sekarang. Sampai jumpa di mimpi yang hangat.']);
    return;
  }
  if (!state.noodlesGiven) {
    if (hasItem(state, 'mie-panas')) {
      state.noodlesGiven = true;
      state.hasPaperLantern = true;
      removeItem(state, 'mie-panas');
      addItem(state, 'lampion-kertas');
      say(state, NARA, [
        'Hangat... hangat sekali. Aku ingat sekarang!',
        'Lampion kertasku — padam di perempatan, malam aku tersesat. Kalau ada api, aku bisa pulang.',
        'Ini, ambillah lampionku. Tolong nyalakan di lampion gantung Pak Darno.',
      ]);
      return;
    }
    if (state.cookedNoodles) {
      say(state, NARA, ['Mie panas itu... aromanya sampai ke sini. Boleh aku mencicipi? Aku sudah dingin berabad-abad.']);
      return;
    }
    say(state, NARA, [
      'Aku... aku lupa jalan pulang. Dingin sekali di sini, dan semua lampu jalan sudah padam.',
      'Kalau saja ada yang hangat... Pak Darno bilang kuali di warungnya tak pernah dingin.',
    ]);
    return;
  }
  if (!state.lanternLit) {
    say(state, NARA, ['Lampionku masih padam. Api lampion gantung itu... bisakah kau meminjamnya untukku?']);
    return;
  }
  // The lit lantern comes home: the story resolves.
  state.finished = true;
  state.showEnding = true;
  say(state, NARA, [
    'Cahayanya... aku ingat jalannya sekarang! Gang kecil, belok kiri di pohon beringin, lalu rumahku.',
    'Terima kasih, penjaga warung. Malam ini, satu arwah pulang dengan perut hangat.',
  ]);
}

function actOnDarno(state) {
  if (state.finished) {
    say(state, DARNO, ['Nara pulang, nak. Warung ini buka untuk yang tersesat — dan malam ini, kita berdua menolong satu.']);
    return;
  }
  if (!state.noodlesGiven) {
    if (state.cookedNoodles) {
      say(state, DARNO, ['Mie panas itu untuk Nara, bukan untukmu. Hati yang hangat mengingat jalan — beri dia makan.']);
    } else {
      say(state, DARNO, ['Aku Darno. Tiga puluh tahun menjaga warung ini, dari tengah malam sampai fajar. Kuali itu? Klik saja.']);
    }
    return;
  }
  if (!state.lanternLit) {
    say(state, DARNO, ['Nara memberimu lampion kertasnya — itu tanda ia percaya. Sekarang api lampion gantungku yang kau butuhkan.']);
    return;
  }
  say(state, DARNO, ['Lampionmu menyala, nak. Antar Nara pulang — cahaya itu miliknya sekarang.']);
}

/** The title line shown over the ending overlay. */
export function endingTitle() {
  return 'TAMAT — Nara pulang dengan selamat';
}

/** The small caption under the ending title. */
export function endingCaption() {
  return 'Warung Mie Tengah Malam tetap buka — untuk semua yang tersesat, sampai arwah terakhir pulang.';
}
