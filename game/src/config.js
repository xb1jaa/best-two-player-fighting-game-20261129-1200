// Lantern Brawl — tuning for the whole game, in one place.
// Every number that shapes how the fight feels lives here so a balance
// change is one edit, never a hunt through the fighter code.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 600,
  leftWall: 70,
  rightWall: 1210,
};

export const FIGHTER = {
  width: 64,
  height: 148,
  walkSpeed: 4.4,
  jumpVelocity: -15.5,
  gravity: 0.85,
  maxHealth: 100,
};

// One entry per move. startup/active/recover are frames at 60fps.
// range is how far in front of the fighter the hit reaches, in pixels.
export const MOVES = {
  jab: {
    startup: 4,
    active: 4,
    recover: 9,
    range: 82,
    damage: 5,
    knockback: 3.5,
    hitstun: 13,
    hitstop: 4,
    spark: '#ffd166',
  },
  kick: {
    startup: 11,
    active: 5,
    recover: 17,
    range: 122,
    damage: 11,
    knockback: 8.5,
    hitstun: 21,
    hitstop: 8,
    spark: '#ff9f1c',
  },
};

export const BLOCK = {
  chipDamage: 1,
  blockstun: 9,
  pushback: 2.5,
};

export const MATCH = {
  roundTimeSeconds: 60,
  roundsToWin: 2,
  introFrames: 110,
  roundEndFrames: 150,
  koSlowFrames: 26,
};

export const FIGHTERS = [
  {
    name: 'EMBER',
    fullName: 'Ember, the Lantern Keeper',
    body: '#c1440e',
    bodyDark: '#7e2a08',
    trim: '#ffb703',
    glow: '#ff6d00',
    skin: '#f4a261',
    crest: 'flame',
    tagline: 'A keeper of the pier lanterns, fists lit like wicks.',
  },
  {
    name: 'TIDE',
    fullName: 'Tide, the Wave Duelist',
    body: '#0e7c7b',
    bodyDark: '#084b4a',
    trim: '#90e0ef',
    glow: '#00b4d8',
    skin: '#8ecae6',
    crest: 'wave',
    tagline: 'A duelist who learned to fight from the turning sea.',
  },
];

export const CONTROLS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', kick: 'Period' },
};
