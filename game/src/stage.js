// The stage for Lantern Brawl: a floating lantern pier at dusk.
// Drawn fresh every frame with canvas gradients and shapes — no images.
// Lanterns sway, embers drift, and the moon hangs over a dark sea.

import { ARENA } from './config.js';

const embers = [];
for (let i = 0; i < 42; i++) {
  embers.push({
    x: Math.random() * ARENA.width,
    y: 80 + Math.random() * 480,
    size: 1 + Math.random() * 2.6,
    speed: 0.25 + Math.random() * 0.7,
    sway: Math.random() * Math.PI * 2,
    hue: Math.random() < 0.7 ? '255, 170, 60' : '255, 220, 130',
  });
}

function lantern(ctx, x, y, sway, t) {
  const swing = Math.sin(t * 0.0011 + sway) * 5;
  const topX = x;
  const topY = y;
  const bodyX = x + swing;
  const bodyY = y + 34;
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(bodyX, bodyY - 14);
  ctx.stroke();
  // Glow behind the lantern.
  const glow = ctx.createRadialGradient(bodyX, bodyY, 4, bodyX, bodyY, 46);
  glow.addColorStop(0, 'rgba(255, 170, 60, 0.5)');
  glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bodyX, bodyY, 46, 0, Math.PI * 2);
  ctx.fill();
  // Paper lantern body.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.ellipse(bodyX, bodyY, 15, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7b32b';
  ctx.fillRect(bodyX - 15, bodyY - 6, 30, 5);
  ctx.fillRect(bodyX - 15, bodyY + 2, 30, 5);
  ctx.fillStyle = '#7e2a08';
  ctx.fillRect(bodyX - 8, bodyY - 23, 16, 5);
  ctx.fillRect(bodyX - 8, bodyY + 18, 16, 5);
}

export function drawStage(ctx, t, shakeX, shakeY) {
  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, '#1b1035');
  sky.addColorStop(0.45, '#4a235a');
  sky.addColorStop(0.72, '#a03d55');
  sky.addColorStop(0.88, '#e07a4e');
  sky.addColorStop(1, '#2a1a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, ARENA.width + 40, ARENA.height + 40);

  // Stars fading in at the top.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173) % ARENA.width;
    const sy = (i * 97) % 200;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.001 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon.
  const moon = ctx.createRadialGradient(1010, 130, 10, 1010, 130, 90);
  moon.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
  moon.addColorStop(0.35, 'rgba(255, 230, 170, 0.35)');
  moon.addColorStop(1, 'rgba(255, 230, 170, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(1010, 130, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(1010, 130, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 180, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(995, 118, 8, 0, Math.PI * 2);
  ctx.arc(1022, 142, 6, 0, Math.PI * 2);
  ctx.fill();

  // Distant rooftops and a pagoda silhouette.
  ctx.fillStyle = '#241633';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 470);
  ctx.lineTo(90, 470);
  ctx.lineTo(120, 440);
  ctx.lineTo(150, 470);
  ctx.lineTo(260, 470);
  ctx.lineTo(300, 500);
  ctx.lineTo(420, 500);
  ctx.lineTo(420, 452);
  ctx.lineTo(470, 452);
  ctx.lineTo(500, 420);
  ctx.lineTo(530, 452);
  ctx.lineTo(580, 452);
  ctx.lineTo(580, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1229';
  ctx.beginPath();
  ctx.moveTo(1120, 520);
  ctx.lineTo(1120, 470);
  ctx.lineTo(1180, 470);
  ctx.lineTo(1210, 440);
  ctx.lineTo(1240, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();

  // Sea below the horizon.
  const sea = ctx.createLinearGradient(0, 520, 0, ARENA.height);
  sea.addColorStop(0, '#3a2b4d');
  sea.addColorStop(1, '#160f22');
  ctx.fillStyle = sea;
  ctx.fillRect(-20, 520, ARENA.width + 40, ARENA.height - 520);
  ctx.strokeStyle = 'rgba(255, 170, 90, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = 545 + i * 26;
    const off = Math.sin(t * 0.0006 + i * 2) * 14;
    ctx.beginPath();
    ctx.moveTo(120 + off, wy);
    ctx.lineTo(420 + off, wy);
    ctx.moveTo(760 - off, wy + 8);
    ctx.lineTo(1160 - off, wy + 8);
    ctx.stroke();
  }

  // The pier: planks, posts, ropes.
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(-20, ARENA.groundY, ARENA.width + 40, 26);
  ctx.fillStyle = '#5d3a20';
  for (let x = 0; x < ARENA.width; x += 64) {
    ctx.fillRect(x, ARENA.groundY, 60, 26);
    ctx.fillStyle = '#3a2210';
    ctx.fillRect(x + 60, ARENA.groundY, 4, 26);
    ctx.fillStyle = '#5d3a20';
  }
  ctx.fillStyle = '#3a2210';
  ctx.fillRect(-20, ARENA.groundY + 26, ARENA.width + 40, 6);
  // Support posts vanishing into the sea.
  ctx.fillStyle = '#2e1a0c';
  for (const px of [120, 420, 760, 1080]) {
    ctx.fillRect(px, ARENA.groundY + 32, 22, 88);
  }

  // Hanging lanterns on poles at the pier ends.
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(60, ARENA.groundY);
  ctx.lineTo(60, 470);
  ctx.lineTo(150, 470);
  ctx.moveTo(1220, ARENA.groundY);
  ctx.lineTo(1220, 470);
  ctx.lineTo(1130, 470);
  ctx.stroke();
  lantern(ctx, 150, 470, 0.4, t);
  lantern(ctx, 1130, 470, 2.1, t);
  lantern(ctx, 240, 500, 1.2, t);
  lantern(ctx, 1040, 500, 3.3, t);

  // Drifting embers.
  for (const e of embers) {
    const ey = e.y - ((t * 0.02 * e.speed) % 560);
    const ex = e.x + Math.sin(t * 0.001 + e.sway) * 12;
    ctx.fillStyle = `rgba(${e.hue}, ${0.35 + 0.4 * Math.abs(Math.sin(t * 0.002 + e.sway))})`;
    ctx.beginPath();
    ctx.arc(ex, ey < 60 ? ey + 560 : ey, e.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
