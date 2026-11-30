// One fighter in Lantern Brawl: physics, state, and moves.
// A fighter is a small state machine — idle, walk, jump, block, attack,
// hit, or down — driven each frame by an intent (keyboard or demo AI)
// and resolved against the opponent by combat.js.

import { ARENA, FIGHTER, MOVES, BLOCK } from './config.js';

export class Fighter {
  constructor(which, def) {
    this.which = which;
    this.def = def;
    this.name = def.name;
    this.x = 0;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = which === 0 ? 1 : -1;
    this.hp = FIGHTER.maxHealth;
    this.wins = 0;
    this.state = 'idle';
    this.stateFrame = 0;
    this.attack = null;
    this.attackHasHit = false;
    this.onGround = true;
    this.walkCycle = 0;
    this.flash = 0;
  }

  reset(x, facing) {
    this.x = x;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = FIGHTER.maxHealth;
    this.state = 'idle';
    this.stateFrame = 0;
    this.attack = null;
    this.attackHasHit = false;
    this.onGround = true;
    this.flash = 0;
  }

  get blocking() {
    return this.state === 'block';
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'blockstun' || this.state === 'down';
  }

  get hurtTop() { return this.y - FIGHTER.height; }
  get hurtLeft() { return this.x - FIGHTER.width / 2; }
  get hurtRight() { return this.x + FIGHTER.width / 2; }

  startAttack(kind) {
    const move = MOVES[kind];
    this.attack = { kind, move, frame: 0 };
    this.state = 'attack';
    this.stateFrame = 0;
    this.attackHasHit = false;
    this.vx = 0;
  }

  // The attack's reach this frame, or null while it cannot hit.
  attackBox() {
    if (!this.attack) return null;
    const { move, frame } = this.attack;
    if (frame < move.startup || frame >= move.startup + move.active) return null;
    const reach = this.facing * move.range;
    return {
      left: Math.min(this.x, this.x + reach),
      right: Math.max(this.x, this.x + reach),
      top: this.y - 128,
      bottom: this.y - 28,
    };
  }

  takeHit(move, fromX, sfx) {
    if (this.state === 'down') return false;
    // A block only stops an attack that comes from the front — the side
    // the defender is facing. An attack from behind always lands.
    const blocked = this.blocking && Math.sign(fromX - this.x) === this.facing;
    if (blocked) {
      this.hp = Math.max(0, this.hp - BLOCK.chipDamage);
      this.state = 'blockstun';
      this.stateFrame = 0;
      this.vx = (this.x < fromX ? -1 : 1) * BLOCK.pushback;
      if (sfx) sfx.block();
      return 'blocked';
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.flash = 6;
    this.vx = (this.x < fromX ? -1 : 1) * move.knockback;
    if (this.hp <= 0) {
      this.state = 'down';
      this.stateFrame = 0;
      this.attack = null;
      return 'ko';
    }
    this.state = 'hit';
    this.stateFrame = 0;
    this.attack = null;
    if (sfx) {
      if (move === MOVES.kick) sfx.kick();
      else sfx.jab();
    }
    return 'hit';
  }

  update(intent, sfx) {
    this.stateFrame++;
    if (this.flash > 0) this.flash--;

    if (this.state === 'down') {
      this.vx *= 0.8;
      this.x += this.vx;
      this.clampToArena();
      return;
    }

    if (this.state === 'hit' || this.state === 'blockstun') {
      const stun = this.state === 'hit'
        ? (this.lastHitstun ?? 13)
        : BLOCK.blockstun;
      this.vx *= 0.82;
      this.x += this.vx;
      if (this.stateFrame >= stun) {
        this.state = 'idle';
        this.stateFrame = 0;
        this.vx = 0;
      }
      this.clampToArena();
      return;
    }

    if (this.state === 'attack') {
      const total = this.attack.move.startup + this.attack.move.active + this.attack.move.recover;
      this.attack.frame++;
      if (this.attack.frame >= total) {
        this.attack = null;
        this.state = 'idle';
        this.stateFrame = 0;
      }
      this.applyGravity(sfx);
      this.clampToArena();
      return;
    }

    // Free state: walk, jump, block, or start an attack.
    if (intent.block && this.onGround) {
      this.state = 'block';
      this.stateFrame = 0;
      this.vx = 0;
    } else if (this.state === 'block' && !intent.block) {
      this.state = 'idle';
      this.stateFrame = 0;
    }

    if (this.state === 'block') {
      this.applyGravity(sfx);
      this.clampToArena();
      return;
    }

    if (intent.jab) { this.startAttack('jab'); return; }
    if (intent.kick) { this.startAttack('kick'); return; }

    if (intent.jump && this.onGround) {
      this.vy = FIGHTER.jumpVelocity;
      this.onGround = false;
      this.state = 'jump';
      this.stateFrame = 0;
      if (sfx) sfx.jump();
    }

    const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
    if (dir !== 0) {
      this.vx = dir * FIGHTER.walkSpeed;
      if (this.onGround) {
        this.state = 'walk';
        this.walkCycle += 0.28;
      }
    } else {
      this.vx = 0;
      if (this.onGround) this.state = 'idle';
    }

    this.applyGravity(sfx);
    this.clampToArena();
  }

  applyGravity(sfx) {
    if (!this.onGround) {
      this.vy += FIGHTER.gravity;
      this.y += this.vy;
      if (this.y >= ARENA.groundY) {
        this.y = ARENA.groundY;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateFrame = 0;
          if (sfx) sfx.land();
        }
      }
    }
    this.x += this.vx;
  }

  clampToArena() {
    this.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, this.x));
  }

  // Keep the fighters facing each other whenever both are free — even
  // mid-walk, so crossing past the opponent turns them around instead
  // of leaving them punching at empty air behind them.
  faceOpponent(opponent) {
    if (this.busy) return;
    this.facing = opponent.x >= this.x ? 1 : -1;
  }
}
