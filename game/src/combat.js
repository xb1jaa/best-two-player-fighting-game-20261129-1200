// Hit resolution and impact effects for Lantern Brawl.
// Each frame, an attack in its active window tests its reach against the
// opponent's body. A hit lands once per swing, sparks fly, the action
// freezes for a few frames (hit-stop), and the loser takes knockback.

import { MOVES } from './config.js';

export class Effects {
  constructor() {
    this.sparks = [];
    this.rings = [];
    this.lastHitAt = 0;
    this.hitCount = 0;
  }

  get sparkCount() {
    return this.sparks.length;
  }

  burst(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (1 + Math.random() * 2.4) * power;
      this.sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 10 + Math.random() * 14,
        maxLife: 24,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
    this.rings.push({ x, y, radius: 6, life: 12, maxLife: 12, color });
    this.lastHitAt = performance.now();
    this.hitCount++;
  }

  dust(x, y, count) {
    for (let i = 0; i < count; i++) {
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y - Math.random() * 6,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 1.4,
        life: 12 + Math.random() * 10,
        maxLife: 22,
        size: 2 + Math.random() * 3,
        color: '#c9a06a',
      });
    }
  }

  update() {
    for (const s of this.sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.22;
      s.vx *= 0.96;
      s.life--;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const r of this.rings) {
      r.radius += 4;
      r.life--;
    }
    this.rings = this.rings.filter((r) => r.life > 0);
  }

  draw(ctx) {
    for (const r of this.rings) {
      ctx.globalAlpha = (r.life / r.maxLife) * 0.8;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// Test both fighters' active attacks against each other.
// Returns 'hit' | 'blocked' | 'ko' | null, and the winning side's move.
export function resolveAttacks(a, b, fx, sfx) {
  for (const [attacker, defender] of [[a, b], [b, a]]) {
    const box = attacker.attackBox();
    if (!box || attacker.attackHasHit) continue;
    const overlaps =
      box.right >= defender.hurtLeft &&
      box.left <= defender.hurtRight &&
      box.bottom >= defender.hurtTop &&
      box.top <= defender.y;
    if (!overlaps) continue;
    attacker.attackHasHit = true;
    const move = attacker.attack.move;
    const hitX = defender.x - defender.facing * 20;
    const hitY = defender.y - 95;
    const result = defender.takeHit(move, attacker.x, sfx);
    defender.lastHitstun = move.hitstun;
    if (result === 'blocked') {
      fx.burst(hitX, hitY, '#90e0ef', 8, 1);
      return { result: 'blocked', move, hitstop: 3 };
    }
    fx.burst(hitX, hitY, move.spark, move === MOVES.kick ? 22 : 12, move === MOVES.kick ? 2.2 : 1.4);
    if (result === 'ko') {
      if (sfx) sfx.ko();
      return { result: 'ko', move, hitstop: 14 };
    }
    return { result: 'hit', move, hitstop: move.hitstop };
  }
  return null;
}
