// Warung Mie Tengah Malam — the inventory strip: two (or more) objects the
// player carries, each with its own little drawn icon, drawn at the bottom.

import { INVENTORY_BAR, INVENTORY_SLOT, ITEMS, PALETTE } from './config.js';

/** Draw the strip: slots for every carried item, plus a hint at the right. */
export function drawInventory(ctx, state) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
  ctx.strokeStyle = 'rgba(138, 109, 59, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(bar.x + 0.5, bar.y + 0.5, bar.width - 1, bar.height - 1);

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('BAWAAN', bar.x + 12, bar.y + 27);

  const slot = INVENTORY_SLOT;
  state.inventory.forEach((id, index) => {
    const x = bar.x + 86 + index * (slot.width + slot.gap);
    drawSlot(ctx, x, bar.y + 4, slot.width, slot.height, id, state.selectedItem === id);
  });

  // The strip's hint line, right-aligned.
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Klik barang untuk memilih · klik benda berpendar untuk memakai', bar.x + bar.width - 12, bar.y + 27);
  ctx.textAlign = 'left';
}

/** One slot: icon on the left, name beside it, gold frame when selected. */
function drawSlot(ctx, x, y, width, height, id, selected) {
  const item = ITEMS[id];
  ctx.fillStyle = selected ? 'rgba(255, 183, 71, 0.22)' : 'rgba(255, 255, 255, 0.06)';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = selected ? PALETTE.accent : 'rgba(245, 234, 208, 0.35)';
  ctx.lineWidth = selected ? 2 : 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

  drawItemIcon(ctx, id, x + 18, y + height / 2);
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(item.name, x + 34, y + 23);
}

/** The little drawn icon for each item. */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'mie-kering') drawDryNoodles(ctx);
  else if (id === 'koin-tua') drawOldCoin(ctx);
  else if (id === 'mie-panas') drawHotBowl(ctx);
  else if (id === 'lampion-kertas') drawPaperLantern(ctx, false);
  else if (id === 'lampion-menyala') drawPaperLantern(ctx, true);
  ctx.restore();
}

function drawDryNoodles(ctx) {
  ctx.strokeStyle = '#f7d774';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-10, i * 4);
    ctx.quadraticCurveTo(0, i * 4 - 4, 10, i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c89a4a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-12, -11, 24, 22);
}

function drawOldCoin(ctx) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(-3.5, -3.5, 7, 7);
  ctx.strokeStyle = '#f5d78a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHotBowl(ctx) {
  ctx.fillStyle = '#b3352f';
  ctx.beginPath();
  ctx.moveTo(-11, -2);
  ctx.quadraticCurveTo(0, 12, 11, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.ellipse(0, -2, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 240, 255, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.quadraticCurveTo(-2, -11, -5, -14);
  ctx.moveTo(4, -6);
  ctx.quadraticCurveTo(6, -11, 3, -14);
  ctx.stroke();
}

function drawPaperLantern(ctx, lit) {
  if (lit) {
    ctx.shadowColor = 'rgba(255, 200, 110, 0.95)';
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = lit ? '#ffd9a0' : '#cfd4de';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = lit ? 'rgba(160, 60, 40, 0.8)' : 'rgba(120, 120, 140, 0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-4, -14, 8, 3);
}
