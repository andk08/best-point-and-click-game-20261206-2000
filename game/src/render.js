// Warung Mie Tengah Malam — rendering: the scene, the keeper, the glowing
// hotspots, the dialogue box, the inventory strip and the ending overlay.

import { DIALOGUE_BOX, HOTSPOTS, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { drawDarno, drawScene } from './art.js';
import { drawInventory } from './inventory.js';
import { currentLine } from './state.js';
import { endingButtonRect } from './input.js';
import { endingCaption, endingTitle } from './story.js';

/** One frame: scene, characters, hotspots, dialogue, inventory, overlays. */
export function render(ctx, state, hover, time) {
  drawScene(ctx, state, time);
  drawDarno(ctx, state, time);
  drawHotspotRings(ctx, state, hover, time);
  drawTitle(ctx, state);
  if (state.dialogue) drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (hover.hotspot && !state.dialogue) drawHoverLabel(ctx, hover);
  if (state.showEnding && !state.dialogue) drawEnding(ctx, state, hover, time);
}

/** The three usable hotspots pulse gold; Darno gets a quieter hint ring. */
function drawHotspotRings(ctx, state, hover, time) {
  const pulse = 0.55 + 0.45 * Math.sin(time * 2.2);
  for (const id of ['pot', 'lantern', 'nara']) {
    const h = HOTSPOTS[id];
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.4 * pulse;
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = hover.hotspot === id ? 4 : 2.5;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -time * 14;
    roundRect(ctx, h.x, h.y, h.width, h.height, 18);
    ctx.stroke();
    ctx.restore();
    // A small star marker above each hotspot, bobbing gently.
    const sx = h.x + h.width / 2;
    const sy = h.y - 14 + Math.sin(time * 2.2 + h.x) * 3;
    drawStar(ctx, sx, sy, 9, `rgba(255, 215, 106, ${0.6 + 0.4 * pulse})`);
  }
  // Darno answers when hovered, with a soft ring only.
  if (hover.hotspot === 'darno') {
    const h = HOTSPOTS.darno;
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 234, 208, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    roundRect(ctx, h.x, h.y, h.width, h.height, 18);
    ctx.stroke();
    ctx.restore();
  }
}

/** A four-point star, used as the hotspot marker. */
function drawStar(ctx, x, y, r, colour) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

/** Rounded-rectangle path helper. */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/** Title and the one-line hint, top-left and top-right. */
function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10, 10, 24, 0.55)';
  ctx.fillRect(24, 18, 430, 54);
  ctx.strokeStyle = 'rgba(138, 109, 59, 0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24.5, 18.5, 430, 54);
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Warung Mie Tengah Malam', 40, 44);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Klik benda yang berpendar · 1–4 jalan pintas · M bisu', 40, 63);

  if (state.muted) {
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('SUARA MATI (M)', VIEW_WIDTH - 28, 40);
    ctx.textAlign = 'left';
  }
}

/** The dialogue box: speaker name, the line, and a "next" hint. */
function drawDialogue(ctx, state) {
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(box.x, box.y, box.width, box.height);
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x + 1, box.y + 1, box.width - 2, box.height - 2);

  const line = currentLine(state);
  if (!line) return;
  const speaker = state.dialogue.speaker;
  ctx.fillStyle = speaker === 'Nara' ? '#9fd0ff' : PALETTE.accent;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker, box.x + 22, box.y + 28);

  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line, box.x + 22, box.y + 58, box.width - 44, 26);

  const last = state.dialogue.index === state.dialogue.lines.length - 1;
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(last ? 'klik untuk menutup ▼' : 'klik untuk lanjut ▼', box.x + box.width - 18, box.y + box.height - 12);
  ctx.textAlign = 'left';
}

/** Word-wrap a line inside the dialogue box. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row += 1;
    } else {
      line = trial;
    }
  }
  ctx.fillText(line, x, y + row * lineHeight);
}

/** The hover label floating near the cursor. */
function drawHoverLabel(ctx, hover) {
  const h = HOTSPOTS[hover.hotspot];
  if (!h) return;
  const label = h.label;
  ctx.font = 'bold 14px Georgia, serif';
  const width = ctx.measureText(label).width + 24;
  let x = Math.min(hover.x + 16, VIEW_WIDTH - width - 8);
  let y = Math.max(hover.y - 34, 8);
  ctx.fillStyle = 'rgba(12, 12, 28, 0.9)';
  ctx.fillRect(x, y, width, 26);
  ctx.strokeStyle = PALETTE.hotspotRing;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 25);
  ctx.fillStyle = PALETTE.textCream;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 12, y + 18);
}

/** The ending overlay: the story resolves, Nara goes home. */
function drawEnding(ctx, state, hover, time) {
  ctx.fillStyle = 'rgba(8, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // A warm path of light where Nara walks home.
  const glow = 0.5 + 0.3 * Math.sin(time * 1.5);
  ctx.save();
  ctx.shadowColor = 'rgba(255, 200, 110, 0.9)';
  ctx.shadowBlur = 40 * glow;
  ctx.fillStyle = `rgba(255, 214, 140, ${0.5 + 0.3 * glow})`;
  ctx.beginPath();
  ctx.arc(1006, 420, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(endingTitle(), VIEW_WIDTH / 2, 300);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(endingCaption(), VIEW_WIDTH / 2, 340);

  const button = endingButtonRect();
  const hovering = hover.x >= button.x && hover.x <= button.x + button.width
    && hover.y >= button.y && hover.y <= button.y + button.height;
  ctx.fillStyle = hovering ? '#c98a2e' : PALETTE.accent;
  roundRect(ctx, button.x, button.y, button.width, button.height, 10);
  ctx.fill();
  ctx.fillStyle = '#241a08';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Main lagi', VIEW_WIDTH / 2, button.y + 34);
  ctx.textAlign = 'left';
}
