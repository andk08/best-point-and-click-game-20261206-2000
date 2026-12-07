// Warung Mie Tengah Malam — shared constants: canvas size, palette, layout and hotspots.
// One painted scene, 1280x720 logical pixels, scaled by CSS to the window.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// Palette: a wet Jakarta alley at midnight — indigo sky, warm stall light.
export const PALETTE = {
  skyTop: '#0d1030',
  skyMid: '#1c2350',
  skyLow: '#3a2b63',
  moon: '#ffe9b0',
  moonGlow: 'rgba(255, 233, 176, 0.35)',
  roofFar: '#171a38',
  roofNear: '#10122b',
  street: '#23233a',
  streetWet: '#2e2e4d',
  awningRed: '#b3352f',
  awningCream: '#f2e3c2',
  woodDark: '#5a3a22',
  woodMid: '#7a5230',
  woodLight: '#a4713f',
  cartRed: '#8e2f28',
  lanternPaper: '#ffd9a0',
  lanternGlow: 'rgba(255, 190, 90, 0.55)',
  potMetal: '#3d4450',
  broth: '#e8a13c',
  steam: 'rgba(240, 240, 255, 0.5)',
  spiritGlow: 'rgba(150, 210, 255, 0.5)',
  spiritBody: 'rgba(205, 230, 255, 0.92)',
  hotspotRing: '#ffd76a',
  dialogueBg: 'rgba(12, 12, 28, 0.88)',
  dialogueBorder: '#8a6d3b',
  inventoryBg: 'rgba(10, 10, 24, 0.82)',
  textCream: '#f5ead0',
  textMuted: '#b9b09a',
  accent: '#ffb347',
};

// Hotspot rectangles in logical pixels. Three glowing hotspots: the noodle
// pot, the hanging lantern, and Nara the lost spirit. Pak Darno (the keeper)
// is a fourth clickable character, drawn without a glow ring.
export const HOTSPOTS = {
  pot: { id: 'pot', label: 'Kuali Mie', x: 180, y: 348, width: 180, height: 118 },
  lantern: { id: 'lantern', label: 'Lampion Gantung', x: 500, y: 192, width: 116, height: 138 },
  nara: { id: 'nara', label: 'Nara, arwah kecil', x: 918, y: 296, width: 176, height: 292 },
  darno: { id: 'darno', label: 'Pak Darno', x: 372, y: 238, width: 116, height: 206 },
};

// Dialogue panel and inventory strip geometry.
export const DIALOGUE_BOX = { x: 40, y: 556, width: 1200, height: 104 };
export const INVENTORY_BAR = { x: 40, y: 668, width: 1200, height: 44 };
export const INVENTORY_SLOT = { width: 190, height: 36, gap: 12 };

// The two objects the player starts with.
export const STARTING_ITEMS = ['mie-kering', 'koin-tua'];

// Item catalogue: id, display name and a short flavour line.
export const ITEMS = {
  'mie-kering': { name: 'Mie Kering', blurb: 'Sebungkus mie kering, bekal perjalanan.' },
  'koin-tua': { name: 'Koin Tua', blurb: 'Koin berlubang segi empat, sudah lama disimpan.' },
  'mie-panas': { name: 'Mie Panas', blurb: 'Semangkuk mie beruap, hangat di tangan.' },
  'lampion-kertas': { name: 'Lampion Kertas', blurb: 'Lampion kertas Nara — padam dan dingin.' },
  'lampion-menyala': { name: 'Lampion Menyala', blurb: 'Api lampion menari di dalam kertasnya.' },
};

// Keys 1-4 activate the hotspots; Space/Enter/click advances dialogue.
export const HOTKEYS = { Digit1: 'pot', Digit2: 'lantern', Digit3: 'nara', Digit4: 'darno' };
