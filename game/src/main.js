// Lantern Brawl — match loop, rounds, and screens.
// Modes: title → intro → fight → round end → intro … → match end.
// The loop owns the timer, hit-stop, screen shake, and the screenshot
// states (?shot=title|fight|hit|ko) that stage the game for its pictures.

import { ARENA, FIGHTERS, MATCH } from './config.js';
import { Fighter } from './fighter.js';
import { Effects, resolveAttacks } from './combat.js';
import { drawStage } from './stage.js';
import { drawFighter, drawHUD, drawBanner, drawHint, drawTitle } from './render.js';
import { installInput, fighterInput, wasPressed, endFrame, scriptedInput } from './input.js';
import { installAudio, sfx, toggleMute } from './audio.js';
import { DemoBrain } from './demo.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const demoMode = params.get('demo') === '1' || shot === 'fight' || shot === 'hit' || shot === 'ko';

const p1 = new Fighter(0, FIGHTERS[0]);
const p2 = new Fighter(1, FIGHTERS[1]);
const fx = new Effects();
const brains = [new DemoBrain(0), new DemoBrain(1)];

let mode = 'title';
let round = 1;
let timerFrames = MATCH.roundTimeSeconds * 60;
let modeFrame = 0;
let hitstop = 0;
let shake = 0;
let banner = null;
let demo = demoMode;
let koShown = false;

function startRound() {
  p1.reset(430, 1);
  p2.reset(850, -1);
  timerFrames = MATCH.roundTimeSeconds * 60;
  mode = 'intro';
  modeFrame = 0;
  hitstop = 0;
  shake = 0;
  koShown = false;
  banner = { big: `ROUND ${round}`, small: `${p1.name}  vs  ${p2.name}` };
}

function startMatch() {
  p1.wins = 0;
  p2.wins = 0;
  round = 1;
  startRound();
}

function endRound(winner, loser) {
  winner.wins++;
  mode = 'roundEnd';
  modeFrame = 0;
  banner = { big: 'K.O.!', small: `${winner.name} takes round ${round}` };
  if (winner.wins >= MATCH.roundsToWin) {
    banner = { big: `${winner.name} WINS!`, small: `${winner.wins} rounds to ${loser.wins} — press R for a rematch` };
  }
}

function timeoutWinner() {
  if (p1.hp === p2.hp) return null;
  return p1.hp > p2.hp ? p1 : p2;
}

function stepFight(now) {
  // Intents: demo brains drive both sides in demo mode, else keyboards.
  const i1 = demo ? scriptedInput(brains[0].decide(p1, p2, now)) : fighterInput(0);
  const i2 = demo ? scriptedInput(brains[1].decide(p2, p1, now)) : fighterInput(1);

  p1.faceOpponent(p2);
  p2.faceOpponent(p1);
  p1.update(i1, sfx);
  p2.update(i2, sfx);

  const outcome = resolveAttacks(p1, p2, fx, sfx);
  if (outcome) {
    hitstop = Math.max(hitstop, outcome.hitstop);
    if (outcome.move === 'kick') shake = 7;
    else if (outcome.result === 'hit') shake = 3;
    if (outcome.result === 'ko') {
      const winner = p1.hp > 0 ? p1 : p2;
      const loser = winner === p1 ? p2 : p1;
      endRound(winner, loser);
      return;
    }
  }

  if (timerFrames > 0) {
    timerFrames--;
    if (timerFrames === 0) {
      const winner = timeoutWinner();
      if (winner) {
        const loser = winner === p1 ? p2 : p1;
        mode = 'roundEnd';
        modeFrame = 0;
        banner = { big: 'TIME!', small: `${winner.name} takes round ${round} on health` };
        winner.wins++;
        if (winner.wins >= MATCH.roundsToWin) {
          banner = { big: `${winner.name} WINS!`, small: `${winner.wins} rounds to ${loser.wins} — press R for a rematch` };
        }
      } else {
        // A drawn round replays itself.
        startRound();
      }
    }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const t = now;

  if (hitstop > 0) {
    hitstop--;
    render(t);
    endFrame();
    return;
  }

  modeFrame++;

  if (mode === 'title') {
    if (wasPressed('Enter') || wasPressed('NumpadEnter')) {
      sfx.round();
      startMatch();
    } else if (wasPressed('KeyD')) {
      demo = !demo;
    }
  } else if (mode === 'intro') {
    if (modeFrame === 1) sfx.round();
    if (modeFrame >= MATCH.introFrames) {
      mode = 'fight';
      modeFrame = 0;
      banner = { big: 'FIGHT!', small: null };
    }
  } else if (mode === 'fight') {
    if (modeFrame <= 40) banner = { big: 'FIGHT!', small: null };
    else banner = null;
    stepFight(now);
  } else if (mode === 'roundEnd') {
    fx.update();
    if (modeFrame === MATCH.roundEndFrames) {
      const winner = p1.wins >= MATCH.roundsToWin ? p1 : p2.wins >= MATCH.roundsToWin ? p2 : null;
      if (winner) {
        mode = 'matchEnd';
        modeFrame = 0;
        sfx.win();
      } else {
        round++;
        startRound();
      }
    }
  } else if (mode === 'matchEnd') {
    if (wasPressed('KeyR')) startMatch();
  }

  if (wasPressed('KeyM')) toggleMute();
  if (wasPressed('KeyR') && (mode === 'fight' || mode === 'intro')) startMatch();

  if (shake > 0) shake *= 0.86;
  if (shake < 0.4) shake = 0;

  fx.update();
  render(t);
  endFrame();
}

function render(t) {
  const shakeX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const shakeY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  ctx.clearRect(0, 0, ARENA.width, ARENA.height);
  drawStage(ctx, t, shakeX, shakeY);

  if (mode === 'title') {
    drawTitle(ctx, p1, p2, t);
    return;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);
  // Draw the farther fighter first so the nearer one overlaps.
  const order = p1.y === p2.y ? (p1.x < p2.x ? [p1, p2] : [p2, p1]) : (p1.y < p2.y ? [p1, p2] : [p2, p1]);
  for (const f of order) drawFighter(ctx, f, t);
  fx.draw(ctx);
  ctx.restore();

  drawHUD(ctx, p1, p2, Math.ceil(timerFrames / 60), round);
  if (banner) drawBanner(ctx, banner.big, banner.small);
  if (mode === 'fight' && !demo) {
    drawHint(ctx, 'P1: A/D move · W jump · S block · F jab · G kick      P2: ←/→ · ↑ · ↓ · , jab · . kick      M mute · R restart');
  } else if (mode === 'fight' && demo) {
    drawHint(ctx, 'Demo bout — press D to take over, R to restart');
  } else if (mode === 'matchEnd') {
    drawHint(ctx, 'Press R for a rematch');
  }
}

// What the screenshot driver reads: live state, never a cheat.
window.__lanternBrawl = {
  get mode() { return mode; },
  get round() { return round; },
  get p1hp() { return p1.hp; },
  get p2hp() { return p2.hp; },
  get p1wins() { return p1.wins; },
  get p2wins() { return p2.wins; },
  get sparks() { return fx.sparkCount; },
  get lastHitAt() { return fx.lastHitAt; },
  get hits() { return fx.hitCount; },
  get banner() { return banner ? banner.big : null; },
};

// Screenshot states: stage the game, then let it run for real.
if (shot === 'title') {
  p1.reset(430, 1);
  p2.reset(850, -1);
  mode = 'title';
} else if (shot === 'fight' || shot === 'hit') {
  startMatch();
} else if (shot === 'ko') {
  startMatch();
  p2.hp = 6;
} else {
  p1.reset(430, 1);
  p2.reset(850, -1);
  mode = 'title';
}

installInput();
installAudio();
requestAnimationFrame(frame);
