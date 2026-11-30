// Demo AI for Lantern Brawl.
// A simple ringside brain: walk into range, throw a jab or a heavy kick,
// block when the other fighter winds up, jump now and then. It plays both
// sides in demo mode and drives the screenshot states.

import { MOVES } from './config.js';

export class DemoBrain {
  constructor(which) {
    this.which = which;
    this.nextDecisionAt = 0;
    this.plan = { left: false, right: false, jump: false, block: false, jab: false, kick: false };
  }

  decide(me, opponent, now) {
    if (now < this.nextDecisionAt) return this.plan;
    this.nextDecisionAt = now + 140 + Math.random() * 260;

    const dist = Math.abs(opponent.x - me.x);
    const toward = opponent.x > me.x ? 'right' : 'left';
    const away = toward === 'right' ? 'left' : 'right';
    const plan = { left: false, right: false, jump: false, block: false, jab: false, kick: false };

    // A wind-up in front of us: sometimes hold a block.
    const oppAttacking = opponent.state === 'attack' && opponent.attack && opponent.attack.frame < opponent.attack.move.startup;
    if (oppAttacking && dist < 200 && Math.random() < 0.45) {
      plan.block = true;
      this.plan = plan;
      return plan;
    }

    if (dist > MOVES.kick.range) {
      plan[toward] = true;
      if (Math.random() < 0.12) plan.jump = true;
    } else if (dist > MOVES.jab.range) {
      const roll = Math.random();
      if (roll < 0.4) plan.kick = true;
      else if (roll < 0.55) plan.jab = true;
      else if (roll < 0.7) plan[toward] = true;
      else plan.block = true;
    } else {
      const roll = Math.random();
      if (roll < 0.5) plan.jab = true;
      else if (roll < 0.72) plan.kick = true;
      else if (roll < 0.82) plan[away] = true;
      else if (roll < 0.9) plan.jump = true;
      else plan.block = true;
    }

    this.plan = plan;
    return plan;
  }
}
