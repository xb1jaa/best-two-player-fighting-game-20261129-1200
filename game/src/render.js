// Drawing for Lantern Brawl: the fighters, the HUD, and the banners.
// Fighters are vector figures — distinct silhouettes and colours, posed
// from their state — so the game needs no image assets at all.

import { ARENA, FIGHTER } from './config.js';

// Health bars ease toward the real value, leaving a pale "ghost" of
// damage just taken. Kept here so the HUD owns its own animation.
const shownHp = [FIGHTER.maxHealth, FIGHTER.maxHealth];

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function crest(ctx, def, palette, headX, headY) {
  if (def.crest === 'flame') {
    ctx.fillStyle = palette.glow;
    ctx.beginPath();
    ctx.moveTo(headX - 12, headY - 12);
    ctx.quadraticCurveTo(headX - 16, headY - 30, headX - 4, headY - 34);
    ctx.quadraticCurveTo(headX - 2, headY - 22, headX + 2, headY - 30);
    ctx.quadraticCurveTo(headX + 6, headY - 40, headX + 10, headY - 28);
    ctx.quadraticCurveTo(headX + 16, headY - 16, headX + 12, headY - 12);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = palette.trim;
    ctx.beginPath();
    ctx.moveTo(headX - 14, headY - 10);
    ctx.quadraticCurveTo(headX - 6, headY - 34, headX + 12, headY - 30);
    ctx.quadraticCurveTo(headX + 2, headY - 20, headX + 14, headY - 12);
    ctx.closePath();
    ctx.fill();
  }
}

// Draw one fighter at its feet position, facing the way it faces.
// `t` is the running clock in ms; poses read the fighter's state.
export function drawFighter(ctx, f, t) {
  const def = f.def;
  const palette = f.flash > 0
    ? { body: '#ffffff', bodyDark: '#ffe9c9', trim: '#ffffff', glow: '#ffffff', skin: '#ffffff' }
    : def;
  const bob = f.state === 'idle' ? Math.sin(t * 0.006 + f.which * 2) * 2 : 0;
  const swing = Math.sin(f.walkCycle);

  ctx.save();
  ctx.translate(f.x, f.y);
  // Soft ground shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(f.facing, 1);

  if (f.state === 'down') {
    // Lying flat on the pier, crest tipped to the boards.
    ctx.rotate(-Math.PI / 2 * 0.94);
    ctx.translate(0, 6);
    limb(ctx, -30, -8, 30, -8, 26, palette.bodyDark);
    limb(ctx, 30, -8, 52, -14, 20, palette.body);
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(64, -12, 15, 0, Math.PI * 2);
    ctx.fill();
    crest(ctx, def, palette, 64, -12);
    limb(ctx, -30, -8, -52, -2, 14, palette.bodyDark);
    limb(ctx, -30, -8, -48, -18, 14, palette.bodyDark);
    ctx.restore();
    return;
  }

  let hipY = -78 + bob;
  let lean = 0;
  let frontHand = [26, -104 + bob];
  let backHand = [-16, -98 + bob];
  let frontFoot = [14, 0];
  let backFoot = [-16, 0];
  let frontKnee = [16, -42];
  let backKnee = [-14, -42];

  if (f.state === 'walk') {
    frontFoot = [14 + swing * 20, -Math.max(0, Math.cos(f.walkCycle)) * 8];
    backFoot = [-16 - swing * 20, -Math.max(0, -Math.cos(f.walkCycle)) * 8];
    frontKnee = [18 + swing * 8, -42];
    backKnee = [-16 - swing * 8, -42];
    lean = 4;
    frontHand = [24, -102 + bob];
    backHand = [-14, -96 + bob];
  } else if (f.state === 'jump') {
    hipY = -70;
    frontFoot = [22, -34];
    backFoot = [-12, -26];
    frontKnee = [26, -58];
    backKnee = [-6, -52];
    frontHand = [30, -128];
    backHand = [-22, -124];
  } else if (f.state === 'block') {
    hipY = -64;
    frontHand = [34, -96];
    backHand = [28, -84];
    frontFoot = [18, 0];
    backFoot = [-20, 0];
    lean = -4;
  } else if (f.state === 'attack' && f.attack) {
    if (f.attack.kind === 'jab') {
      const extend = f.attack.frame >= f.attack.move.startup ? 1 : 0.25;
      frontHand = [26 + 44 * extend, -106];
      backHand = [-18, -96];
      lean = 8;
    } else {
      // Heavy kick: front leg straight out, body arched back.
      frontFoot = [102, -72];
      frontKnee = [52, -76];
      backFoot = [-18, 0];
      backKnee = [-20, -40];
      frontHand = [-24, -108];
      backHand = [-30, -92];
      lean = -10;
      hipY = -76;
    }
  } else if (f.state === 'hit') {
    lean = -14;
    frontHand = [18, -128];
    backHand = [-26, -122];
    frontFoot = [8, 0];
    backFoot = [-24, -4];
  } else if (f.state === 'blockstun') {
    hipY = -66;
    frontHand = [32, -98];
    backHand = [26, -86];
    lean = -8;
  }

  // Legs (back first, then front).
  limb(ctx, 0, hipY, backKnee[0], backKnee[1], 15, palette.bodyDark);
  limb(ctx, backKnee[0], backKnee[1], backFoot[0], backFoot[1], 13, palette.bodyDark);
  limb(ctx, 0, hipY, frontKnee[0], frontKnee[1], 15, palette.body);
  limb(ctx, frontKnee[0], frontKnee[1], frontFoot[0], frontFoot[1], 13, palette.body);
  // Feet.
  ctx.fillStyle = palette.bodyDark;
  ctx.beginPath();
  ctx.ellipse(frontFoot[0] + 4, frontFoot[1] - 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(backFoot[0] - 4, backFoot[1] - 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trailing sash, animated by the walk cycle.
  const sashWave = Math.sin(t * 0.008 + f.which * 3) * 5 + swing * 6;
  ctx.strokeStyle = palette.trim;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, hipY + 8);
  ctx.quadraticCurveTo(-26, hipY + 18 + sashWave, -44, hipY + 30 + sashWave);
  ctx.stroke();

  // Torso: a tapered gi, leaning with the pose.
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate((lean * Math.PI) / 180);
  ctx.fillStyle = palette.body;
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.lineTo(17, 0);
  ctx.lineTo(13, -44);
  ctx.lineTo(-13, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.trim;
  ctx.fillRect(-18, -8, 36, 6);
  // Belt knot.
  ctx.fillStyle = palette.glow;
  ctx.fillRect(4, -8, 8, 6);
  // Chest emblem: a small lantern.
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.arc(0, -30, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Arms (back first, then front).
  limb(ctx, -2, hipY - 38, -10, -92, 12, palette.bodyDark);
  limb(ctx, -10, -92, backHand[0], backHand[1], 11, palette.bodyDark);
  limb(ctx, 2, hipY - 38, 12, -92, 12, palette.body);
  limb(ctx, 12, -92, frontHand[0], frontHand[1], 11, palette.body);
  // Gloves.
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.arc(frontHand[0], frontHand[1], 10, 0, Math.PI * 2);
  ctx.arc(backHand[0], backHand[1], 9, 0, Math.PI * 2);
  ctx.fill();

  // Head and crest.
  const headY = hipY - 58 + bob * 0.5;
  const headX = lean * 0.4;
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.arc(headX, headY, 17, 0, Math.PI * 2);
  ctx.fill();
  // Headband.
  ctx.fillStyle = palette.trim;
  ctx.fillRect(headX - 17, headY - 8, 34, 5);
  crest(ctx, def, palette, headX, headY - 4);
  // Eye: a determined slit looking forward.
  ctx.fillStyle = '#1b1035';
  ctx.fillRect(headX + 6, headY - 2, 5, 3);

  ctx.restore();
}

function healthBar(ctx, x, y, width, hp, shown, color, flip) {
  ctx.fillStyle = 'rgba(10, 6, 18, 0.85)';
  ctx.fillRect(x - 3, y - 3, width + 6, 26);
  ctx.strokeStyle = '#f5e9d0';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, width + 6, 26);
  // Ghost of damage just taken.
  const shownW = (shown / FIGHTER.maxHealth) * width;
  const hpW = (hp / FIGHTER.maxHealth) * width;
  ctx.fillStyle = '#e8e0c8';
  if (flip) ctx.fillRect(x + width - shownW, y, shownW, 20);
  else ctx.fillRect(x, y, shownW, 20);
  // Live health.
  const grad = ctx.createLinearGradient(x, y, x + width, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffd166');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + width - hpW, y, hpW, 20);
  else ctx.fillRect(x, y, hpW, 20);
  // Low-health pulse.
  if (hp <= 25 && hp > 0) {
    ctx.fillStyle = `rgba(255, 60, 40, ${0.25 + 0.2 * Math.sin(Date.now() * 0.012)})`;
    if (flip) ctx.fillRect(x + width - hpW, y, hpW, 20);
    else ctx.fillRect(x, y, hpW, 20);
  }
}

export function drawHUD(ctx, p1, p2, secondsLeft, round) {
  // Ease the ghost bars toward the real health.
  shownHp[0] += (p1.hp - shownHp[0]) * 0.06;
  shownHp[1] += (p2.hp - shownHp[1]) * 0.06;
  if (Math.abs(shownHp[0] - p1.hp) < 0.3) shownHp[0] = p1.hp;
  if (Math.abs(shownHp[1] - p2.hp) < 0.3) shownHp[1] = p2.hp;

  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#f5e9d0';
  ctx.textAlign = 'left';
  ctx.fillText(p1.name, 44, 34);
  ctx.textAlign = 'right';
  ctx.fillText(p2.name, 1236, 34);
  // Health bars.
  healthBar(ctx, 40, 44, 500, p1.hp, shownHp[0], p1.def.glow, false);
  healthBar(ctx, 740, 44, 500, p2.hp, shownHp[1], p2.def.glow, true);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.wins ? p1.def.trim : 'rgba(245, 233, 208, 0.25)';
    ctx.beginPath();
    ctx.arc(56 + i * 26, 88, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.wins ? p2.def.trim : 'rgba(245, 233, 208, 0.25)';
    ctx.beginPath();
    ctx.arc(1224 - i * 26, 88, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(10, 6, 18, 0.85)';
  ctx.beginPath();
  ctx.arc(640, 58, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5e9d0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = secondsLeft <= 10 ? '#ff5a3c' : '#f5e9d0';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, secondsLeft)), 640, 70);
  // Round label.
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = 'rgba(245, 233, 208, 0.8)';
  ctx.fillText(`ROUND ${round}`, 640, 112);
}

export function drawBanner(ctx, big, small) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#f5e9d0';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText(big, 640, 330);
  if (small) {
    ctx.shadowBlur = 8;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(small, 640, 380);
  }
  ctx.restore();
}

export function drawHint(ctx, text) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(245, 233, 208, 0.85)';
  ctx.fillText(text, 640, 692);
  ctx.restore();
}

export function drawTitle(ctx, p1, p2, t) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(255, 109, 0, 0.55)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.fillText('LANTERN', 640, 190);
  ctx.fillText('BRAWL', 640, 288);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Two keepers. One pier. First to two rounds.', 640, 330);
  ctx.restore();

  // The fighters, facing each other under the title. They already stand
  // at their reset spots (430 and 850 on the pier), so scale about each
  // one's feet instead of translating them again.
  ctx.save();
  ctx.translate(430, 600);
  ctx.scale(1.15, 1.15);
  ctx.translate(-430, -600);
  drawFighter(ctx, p1, t);
  ctx.restore();
  ctx.save();
  ctx.translate(850, 600);
  ctx.scale(1.15, 1.15);
  ctx.translate(-850, -600);
  drawFighter(ctx, p2, t);
  ctx.restore();

  // Versus mark.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillStyle = '#ff5a3c';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.fillText('VS', 640, 560);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = 'rgba(245, 233, 208, 0.9)';
  ctx.fillText('P1  Ember — A / D move · W jump · S block · F jab · G heavy kick', 640, 648);
  ctx.fillText('P2  Tide — ← / → move · ↑ jump · ↓ block · , jab · . heavy kick', 640, 676);
  ctx.restore();

  const pulse = 0.6 + 0.4 * Math.sin(t * 0.005);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  // Below the fighters' feet, clear of the VS mark and the controls.
  ctx.fillText('PRESS ENTER TO FIGHT', 640, 622);
  ctx.restore();
}
