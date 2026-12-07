// Warung Mie Tengah Malam — the painted scene: every backdrop, character and
// prop is drawn here in code, one function per thing you can see.

import { HOTSPOTS, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

/** Deterministic pseudo-random from a seed, so a frame can be replayed. */
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** The whole scene, in back-to-front order. `time` drives steam and fireflies. */
export function drawScene(ctx, state, time) {
  drawSky(ctx, time);
  drawStreet(ctx);
  drawStall(ctx, state, time);
  drawNara(ctx, state, time);
  drawFireflies(ctx, time);
}

/** Night sky: gradient, moon with halo, and a few steady stars. */
function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.6, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, 460);

  // Stars, twinkling gently.
  const rand = seededRandom(7);
  for (let i = 0; i < 70; i += 1) {
    const x = rand() * VIEW_WIDTH;
    const y = rand() * 300;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.7 + i));
    ctx.fillStyle = `rgba(255, 255, 240, ${0.25 * twinkle})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Moon, upper right, with a soft halo.
  ctx.save();
  ctx.shadowColor = PALETTE.moonGlow;
  ctx.shadowBlur = 60;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(210, 190, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(1062, 96, 9, 0, Math.PI * 2);
  ctx.arc(1096, 128, 6, 0, Math.PI * 2);
  ctx.fill();

  // Rooftops: two rows of dark silhouettes with lit windows.
  drawRooftops(ctx, 300, PALETTE.roofFar, 0.5);
  drawRooftops(ctx, 360, PALETTE.roofNear, 1);
}

/** A row of house silhouettes with a few warm windows. */
function drawRooftops(ctx, baseY, colour, litChance) {
  const rand = seededRandom(baseY);
  ctx.fillStyle = colour;
  let x = -20;
  while (x < VIEW_WIDTH + 40) {
    const w = 90 + rand() * 130;
    const h = 40 + rand() * 70;
    ctx.fillRect(x, baseY - h, w, h + 4);
    // Pitched roof.
    ctx.beginPath();
    ctx.moveTo(x - 8, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 26 - rand() * 18);
    ctx.lineTo(x + w + 8, baseY - h);
    ctx.closePath();
    ctx.fill();
    if (rand() < litChance) {
      ctx.fillStyle = 'rgba(255, 196, 110, 0.85)';
      ctx.fillRect(x + 18 + rand() * (w - 40), baseY - h + 14, 12, 16);
      ctx.fillStyle = colour;
    }
    x += w + 8 + rand() * 30;
  }
}

/** Wet street with puddle reflections of the stall light. */
function drawStreet(ctx) {
  const street = ctx.createLinearGradient(0, 420, 0, VIEW_HEIGHT);
  street.addColorStop(0, PALETTE.streetWet);
  street.addColorStop(1, PALETTE.street);
  ctx.fillStyle = street;
  ctx.fillRect(0, 420, VIEW_WIDTH, VIEW_HEIGHT - 420);

  // Cobble hints.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let y = 450; y < VIEW_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  // Warm puddle glow under the stall.
  const glow = ctx.createRadialGradient(360, 520, 10, 360, 520, 260);
  glow.addColorStop(0, 'rgba(255, 180, 90, 0.28)');
  glow.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(80, 420, 560, 180);
  // Cool puddle glow under Nara.
  const cool = ctx.createRadialGradient(1000, 560, 10, 1000, 560, 180);
  cool.addColorStop(0, 'rgba(150, 210, 255, 0.22)');
  cool.addColorStop(1, 'rgba(150, 210, 255, 0)');
  ctx.fillStyle = cool;
  ctx.fillRect(820, 440, 360, 160);
}

/** The stall: awning, hanging lantern, cart, pot, bowls and menu board. */
function drawStall(ctx, state, time) {
  // Awning poles.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(110, 210);
  ctx.lineTo(110, 470);
  ctx.moveTo(560, 210);
  ctx.lineTo(560, 470);
  ctx.stroke();

  // Striped awning.
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    const x = 84 + i * 54;
    ctx.beginPath();
    ctx.moveTo(x, 150);
    ctx.lineTo(x + 54, 150);
    ctx.lineTo(x + 48, 212);
    ctx.lineTo(x + 6, 212);
    ctx.closePath();
    ctx.fill();
  }
  // Awning scallops.
  ctx.fillStyle = PALETTE.awningRed;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.arc(111 + i * 54, 212, 13, 0, Math.PI);
    ctx.fill();
  }

  // String lights under the awning.
  drawStringLights(ctx, time);

  // The hanging lantern, glowing warm.
  drawHangingLantern(ctx, state, time);

  // Cart body and counter.
  ctx.fillStyle = PALETTE.cartRed;
  ctx.fillRect(96, 452, 480, 108);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(84, 436, 504, 22);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(84, 436, 504, 6);
  // Cart planks.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 150; x < 570; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 458);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  // Cart wheels.
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath();
  ctx.arc(150, 566, 26, 0, Math.PI * 2);
  ctx.arc(520, 566, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath();
  ctx.arc(150, 566, 9, 0, Math.PI * 2);
  ctx.arc(520, 566, 9, 0, Math.PI * 2);
  ctx.fill();

  // Menu board nailed to the cart's side.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(420, 470, 140, 76);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(420, 470, 140, 76);
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MIE AYAM', 432, 494);
  ctx.fillText('MIE TEK-TEK', 432, 516);
  ctx.fillText('ES TEH · KOPI', 432, 538);

  // The noodle pot on its little stove, broth bubbling, steam rising.
  drawPot(ctx, state, time);

  // Stack of bowls and a ladle rest on the counter.
  ctx.fillStyle = '#e8ddc4';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(620 - i * 2, 428 - i * 9, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(648, 430);
  ctx.lineTo(668, 402);
  ctx.stroke();
}

/** Little warm bulbs strung under the awning. */
function drawStringLights(ctx, time) {
  ctx.strokeStyle = 'rgba(20, 16, 10, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 214);
  ctx.quadraticCurveTo(335, 246, 560, 214);
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const t = (i + 0.5) / 7;
    const x = 110 + t * 450;
    const y = 214 + Math.sin(t * Math.PI) * 26 + 8;
    const glow = 0.6 + 0.4 * Math.sin(time * 2 + i * 1.7);
    ctx.save();
    ctx.shadowColor = 'rgba(255, 200, 120, 0.9)';
    ctx.shadowBlur = 14 * glow;
    ctx.fillStyle = `rgba(255, 214, 140, ${0.75 + 0.25 * glow})`;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** The paper lantern hanging from the awning's right end. */
function drawHangingLantern(ctx, state, time) {
  const sway = Math.sin(time * 0.8) * 4;
  const x = 558 + sway;
  const y = 208;
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(556, 196);
  ctx.lineTo(x, y);
  ctx.stroke();

  ctx.save();
  const flicker = 0.9 + 0.1 * Math.sin(time * 5.3);
  ctx.shadowColor = PALETTE.lanternGlow;
  ctx.shadowBlur = 46 * flicker;
  ctx.fillStyle = PALETTE.lanternPaper;
  ctx.beginPath();
  ctx.ellipse(x, y + 58, 40, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Lantern ribs and caps.
  ctx.strokeStyle = 'rgba(160, 60, 40, 0.7)';
  ctx.lineWidth = 2;
  for (let dy = -30; dy <= 30; dy += 15) {
    ctx.beginPath();
    ctx.ellipse(x, y + 58 + dy, 38 - Math.abs(dy) * 0.35, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#a33327';
  ctx.fillRect(x - 14, y + 2, 28, 10);
  ctx.fillRect(x - 14, y + 104, 28, 10);
  // Tassel.
  ctx.strokeStyle = '#c8442f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 114);
  ctx.lineTo(x + Math.sin(time * 1.3) * 5, y + 136);
  ctx.stroke();
  ctx.fillStyle = '#c8442f';
  ctx.beginPath();
  ctx.arc(x + Math.sin(time * 1.3) * 5, y + 140, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** The steaming noodle pot on its stove. */
function drawPot(ctx, state, time) {
  const pot = HOTSPOTS.pot;
  const cx = pot.x + pot.width / 2;
  const cy = pot.y + pot.height - 26;

  // Stove.
  ctx.fillStyle = '#26262e';
  ctx.fillRect(cx - 62, cy + 8, 124, 22);
  // Fire glow under the pot.
  const fire = 0.7 + 0.3 * Math.sin(time * 9);
  ctx.save();
  ctx.shadowColor = 'rgba(255, 140, 40, 0.9)';
  ctx.shadowBlur = 26 * fire;
  ctx.fillStyle = `rgba(255, ${140 + Math.floor(40 * fire)}, 60, 0.85)`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 14, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pot body and rim.
  ctx.fillStyle = PALETTE.potMetal;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 78, 30, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(cx - 78, cy - 26, 156, 28);
  ctx.fillStyle = '#565e6c';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 26, 78, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Broth, bubbling.
  ctx.fillStyle = PALETTE.broth;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 26, 66, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  const rand = seededRandom(Math.floor(time * 3) + 11);
  ctx.fillStyle = 'rgba(255, 220, 130, 0.8)';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(cx - 44 + rand() * 88, cy - 28 + rand() * 5, 2.5 + rand() * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Noodle strands on the broth.
  ctx.strokeStyle = '#f7d774';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(cx - 30 + i * 20, cy - 26, 9, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  // Steam curls, always rising — the pot is the warm heart of the scene.
  drawSteam(ctx, cx - 30, cy - 34, time, 3);
  drawSteam(ctx, cx + 24, cy - 34, time + 2, 3);
}

/** Soft rising steam wisps above a point. */
function drawSteam(ctx, x, y, time, count) {
  ctx.save();
  ctx.strokeStyle = PALETTE.steam;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const phase = (time * 0.35 + i / count) % 1;
    const sy = y - phase * 64;
    const sx = x + Math.sin((time + i * 2) * 1.4) * 8 * phase;
    ctx.globalAlpha = 0.5 * (1 - phase);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 10, sy - 12, sx - 4, sy - 24);
    ctx.stroke();
  }
  ctx.restore();
}

/** Pak Darno, the keeper, behind his cart: headband, apron, ladle in hand. */
export function drawDarno(ctx, state, time) {
  const bob = Math.sin(time * 1.1) * 2;
  const x = 430;
  const y = 258 + bob;

  // Body and apron.
  ctx.fillStyle = '#3f6b4f';
  ctx.beginPath();
  ctx.moveTo(x - 52, 452);
  ctx.quadraticCurveTo(x - 56, 330, x - 34, 318);
  ctx.lineTo(x + 34, 318);
  ctx.quadraticCurveTo(x + 56, 330, x + 52, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.moveTo(x - 30, 330);
  ctx.lineTo(x + 30, 330);
  ctx.lineTo(x + 24, 452);
  ctx.lineTo(x - 24, 452);
  ctx.closePath();
  ctx.fill();
  // Apron pocket and a chilli stain of honour.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 16, 392, 32, 26);
  ctx.fillStyle = '#b3352f';
  ctx.beginPath();
  ctx.ellipse(x + 8, 360, 5, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Arms: one resting on the counter, one holding the ladle.
  ctx.strokeStyle = '#3f6b4f';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 40, 340);
  ctx.lineTo(x - 62, 420);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 40, 340);
  ctx.lineTo(x + 66, 396);
  ctx.stroke();
  // Ladle.
  ctx.strokeStyle = '#9aa2ae';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 66, 396);
  ctx.lineTo(x + 92, 360);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.arc(x + 96, 354, 10, 0, Math.PI * 2);
  ctx.fill();

  // Head, ears, smile and moustache.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(x, y + 12, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 34, y + 12, 7, 0, Math.PI * 2);
  ctx.arc(x + 34, y + 12, 7, 0, Math.PI * 2);
  ctx.fill();
  // Headband, red with a knot.
  ctx.fillStyle = '#b3352f';
  ctx.fillRect(x - 34, y - 16, 68, 12);
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 12);
  ctx.lineTo(x + 52, y - 22);
  ctx.lineTo(x + 48, y - 4);
  ctx.closePath();
  ctx.fill();
  // Eyes, smiling.
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x - 13, y + 8, 6, Math.PI * 1.15, Math.PI * 1.85);
  ctx.arc(x + 13, y + 8, 6, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // Moustache and smile.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.ellipse(x - 10, y + 24, 12, 4, -0.15, 0, Math.PI * 2);
  ctx.ellipse(x + 10, y + 24, 12, 4, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a3a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y + 26, 12, 0.25, Math.PI - 0.25);
  ctx.stroke();
}

/** Nara, the lost little spirit: pale, floating, softly glowing. */
function drawNara(ctx, state, time) {
  const float = Math.sin(time * 1.4) * 7;
  const x = 1006;
  const y = 348 + float;
  const gone = state.finished;

  ctx.save();
  if (gone) ctx.globalAlpha = 0.55;
  // Glow.
  ctx.shadowColor = PALETTE.spiritGlow;
  ctx.shadowBlur = 40;
  ctx.fillStyle = PALETTE.spiritBody;

  // Wisp tail fading into the night.
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 96);
  ctx.quadraticCurveTo(x - 52, y + 150, x - 20, y + 196);
  ctx.quadraticCurveTo(x, y + 172, x + 16, y + 196);
  ctx.quadraticCurveTo(x + 48, y + 150, x + 34, y + 96);
  ctx.closePath();
  ctx.fill();

  // Dress-body.
  ctx.beginPath();
  ctx.moveTo(x - 36, y + 96);
  ctx.quadraticCurveTo(x - 40, y + 20, x, y + 8);
  ctx.quadraticCurveTo(x + 40, y + 20, x + 36, y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head.
  ctx.save();
  if (gone) ctx.globalAlpha = 0.55;
  ctx.fillStyle = PALETTE.spiritBody;
  ctx.beginPath();
  ctx.arc(x, y - 18, 30, 0, Math.PI * 2);
  ctx.fill();
  // Hair wisps.
  ctx.fillStyle = 'rgba(180, 205, 240, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y - 30, 30, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - 30, y - 6, 7, 20, 0.3, 0, Math.PI * 2);
  ctx.ellipse(x + 30, y - 6, 7, 20, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Big worried eyes, small mouth.
  ctx.fillStyle = '#22304a';
  ctx.beginPath();
  ctx.arc(x - 11, y - 16, 5, 0, Math.PI * 2);
  ctx.arc(x + 11, y - 16, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(x - 9, y - 18, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 13, y - 18, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22304a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 2, 5, Math.PI * 1.2, Math.PI * 1.8);
  ctx.stroke();
  // Blush of cold.
  ctx.fillStyle = 'rgba(140, 190, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x - 20, y - 6, 6, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 20, y - 6, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Her unlit paper lantern, carried when the story says so.
  if (state.hasPaperLantern && !state.lanternLit) {
    ctx.fillStyle = 'rgba(220, 220, 220, 0.75)';
    ctx.beginPath();
    ctx.ellipse(x + 52, y + 70, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 120, 140, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 38, y + 62);
    ctx.lineTo(x + 52, y + 54);
    ctx.stroke();
  }
  // The lit lantern, warm in her hands, once the story resolves.
  if (state.lanternLit) {
    ctx.save();
    ctx.shadowColor = 'rgba(255, 200, 110, 0.95)';
    ctx.shadowBlur = 34;
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.ellipse(x + 52, y + 70, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Fireflies drifting over the street, warm and cool mixed. */
function drawFireflies(ctx, time) {
  const rand = seededRandom(99);
  for (let i = 0; i < 22; i += 1) {
    const baseX = rand() * VIEW_WIDTH;
    const baseY = 430 + rand() * 220;
    const x = baseX + Math.sin(time * 0.5 + i * 2.4) * 26;
    const y = baseY + Math.cos(time * 0.7 + i * 1.3) * 14;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + i));
    ctx.fillStyle = i % 3 === 0
      ? `rgba(150, 210, 255, ${0.7 * glow})`
      : `rgba(255, 214, 130, ${0.7 * glow})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
