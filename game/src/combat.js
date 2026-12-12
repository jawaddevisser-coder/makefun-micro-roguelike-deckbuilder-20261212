// combat.js — the fight itself: piles, energy, card effects, statuses,
// enemy turns. Pure state transitions on (run, combat); render.js draws
// the result and main.js paces the enemy phase. Every number that flies
// off a body is recorded in combat.fx for the renderer to animate.

import { cardDef, cardNumbers } from './cards.js';
import { currentIntent, makeEnemy } from './enemies.js';
import { hasRelic } from './relics.js';

let fxId = 1;
export function pushFx(combat, target, text, cls) {
  combat.fx.push({ id: fxId++, target, text, cls, born: Date.now() });
}

export function startCombat(run, enemyIds) {
  const combat = {
    enemies: enemyIds.map((id) => makeEnemy(run.rng, id)),
    draw: run.rng.shuffle(run.deck.slice()),
    hand: [],
    discard: [],
    exhaust: [],
    energy: 3,
    maxEnergy: 3,
    turn: 1,
    playerBlock: 0,
    playerPoison: 0,
    playerWeak: 0,
    playerVuln: 0,
    powers: { venomEdge: 0, lanternHeart: 0, prism: 0 },
    exhaustedCount: 0,
    over: false,
    won: false,
    fx: [],
    log: [],
  };
  if (hasRelic(run, 'iron-lantern')) combat.playerBlock += 6;
  if (hasRelic(run, 'venom-vial')) {
    for (const enemy of combat.enemies) enemy.poison += 3;
  }
  beginPlayerTurn(run, combat, true);
  return combat;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.draw.length) {
      if (!combat.discard.length) return;
      combat.draw = run.rng.shuffle(combat.discard);
      combat.discard = [];
    }
    combat.hand.push(combat.draw.pop());
  }
}

// Start of the keeper's turn: block fades, poison ticks, energy refills,
// a fresh hand of five (six with the Moth Wing on turn one).
export function beginPlayerTurn(run, combat, first = false) {
  if (!first) combat.playerBlock = 0;
  if (combat.playerPoison > 0) {
    hurtPlayer(run, combat, combat.playerPoison, true);
    pushFx(combat, 'player', `☠ ${combat.playerPoison}`, 'poison');
    combat.playerPoison = Math.max(0, combat.playerPoison - 1);
    if (run.hp <= 0) return finishCombat(combat, false);
  }
  combat.energy = combat.maxEnergy + combat.powers.lanternHeart;
  if (first && hasRelic(run, 'ember-charm')) combat.energy += 1;
  const handSize = 5 + (first && hasRelic(run, 'moth-wing') ? 1 : 0);
  drawCards(run, combat, handSize);
  combat.log.push(`— Turn ${combat.turn} —`);
}

// Damage to the keeper, through Block, scaled by Vulnerable unless the
// source is poison (poison ignores both Block and Vulnerable).
export function hurtPlayer(run, combat, amount, isPoison = false) {
  let dmg = amount;
  if (!isPoison) {
    if (combat.playerVuln > 0) dmg = Math.floor(dmg * 1.5);
    const absorbed = Math.min(combat.playerBlock, dmg);
    combat.playerBlock -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0 && dmg === 0) pushFx(combat, 'player', 'Blocked', 'block');
  }
  run.hp = Math.max(0, run.hp - dmg);
  if (dmg > 0 && !isPoison) pushFx(combat, 'player', `-${dmg}`, 'hurt');
  return dmg;
}

// Damage to one enemy, through its Block, scaled by its Vulnerable.
export function hurtEnemy(combat, enemy, amount, isPoison = false) {
  let dmg = amount;
  if (!isPoison) {
    if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0 && dmg === 0) pushFx(combat, enemy.uid, 'Blocked', 'block');
  }
  enemy.hp = Math.max(0, enemy.hp - dmg);
  if (dmg > 0) pushFx(combat, enemy.uid, isPoison ? `☠ ${dmg}` : `-${dmg}`, isPoison ? 'poison' : 'hit');
  if (enemy.boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.strength += 2;
    pushFx(combat, enemy.uid, 'ENRAGED +2 STR', 'buff');
    combat.log.push('The Salt King cracks — and rages.');
  }
  return dmg;
}

function finishCombat(combat, won) {
  combat.over = true;
  combat.won = won;
}

function checkCombatEnd(run, combat) {
  if (run.hp <= 0) finishCombat(combat, false);
  else if (!livingEnemies(combat).length) finishCombat(combat, true);
}

// Play the hand card at handIndex. targetUid is required for single-target
// cards. Returns false (and changes nothing) when the play is illegal.
export function playCard(run, combat, handIndex, targetUid) {
  const card = combat.hand[handIndex];
  if (!card || combat.over) return false;
  const def = cardDef(card);
  const n = cardNumbers(card);
  if (def.cost > combat.energy) return false;

  let targets = [];
  if (def.target === 'enemy') {
    const target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0);
    if (!target) return false;
    targets = [target];
  } else if (def.target === 'all') {
    targets = livingEnemies(combat);
  }

  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);

  if (def.power) combat.powers[def.power] += 1;

  for (const enemy of targets) {
    if (def.doublePoison && enemy.poison > 0) {
      enemy.poison *= 2;
      pushFx(combat, enemy.uid, `☠ ×2 → ${enemy.poison}`, 'poison');
    }
    if (n.dmg) {
      let perHit = n.dmg + (hasRelic(run, 'whetstone') ? 1 : 0);
      if (def.scalePoison) perHit += def.scalePoison * enemy.poison;
      if (def.scaleExhaust) perHit += def.scaleExhaust * combat.exhaustedCount;
      if (combat.playerWeak > 0) perHit = Math.floor(perHit * 0.75);
      for (let hit = 0; hit < n.hits && enemy.hp > 0; hit++) {
        hurtEnemy(combat, enemy, perHit);
        if (combat.powers.venomEdge > 0 && enemy.hp > 0) {
          enemy.poison += combat.powers.venomEdge;
          pushFx(combat, enemy.uid, `☠ +${combat.powers.venomEdge}`, 'poison');
        }
      }
    }
    if (enemy.hp > 0) {
      if (n.poison) {
        enemy.poison += n.poison;
        pushFx(combat, enemy.uid, `☠ +${n.poison}`, 'poison');
      }
      if (n.vuln) {
        enemy.vuln += n.vuln;
        pushFx(combat, enemy.uid, `Vulnerable ${enemy.vuln}`, 'debuff');
      }
      if (n.weak) {
        enemy.weak += n.weak;
        pushFx(combat, enemy.uid, `Weak ${enemy.weak}`, 'debuff');
      }
    }
  }

  if (n.block) {
    const gained = n.block + (combat.powers.prism > 0 ? 3 * combat.powers.prism : 0);
    combat.playerBlock += gained;
    pushFx(combat, 'player', `+${gained} Block`, 'block');
  }
  if (n.energy) {
    combat.energy += n.energy;
    pushFx(combat, 'player', `+${n.energy} Energy`, 'buff');
  }
  if (n.heal) {
    run.hp = Math.min(run.maxHp, run.hp + n.heal);
    pushFx(combat, 'player', `+${n.heal} HP`, 'heal');
  }
  if (n.draw) drawCards(run, combat, n.draw);

  if (def.exhaust || def.type === 'power') {
    combat.exhaust.push(card);
    combat.exhaustedCount += 1;
  } else {
    combat.discard.push(card);
  }
  combat.log.push(`Played ${def.name}${card.up ? '+' : ''}.`);
  checkCombatEnd(run, combat);
  return true;
}

// End of the keeper's turn: the hand is discarded, keeper statuses tick
// down, then each living enemy acts in turn (paced by main.js).
export function endPlayerTurn(run, combat) {
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.playerWeak > 0) combat.playerWeak -= 1;
  if (combat.playerVuln > 0) combat.playerVuln -= 1;
}

// One enemy's whole turn: poison ticks first, its Block fades, then it
// performs the move its intent badge promised all along.
export function enemyAct(run, combat, enemy) {
  if (enemy.hp <= 0 || combat.over) return;
  if (enemy.poison > 0) {
    hurtEnemy(combat, enemy, enemy.poison, true);
    enemy.poison = Math.max(0, enemy.poison - 1);
    if (enemy.hp <= 0) {
      combat.log.push(`${enemy.name} dissolves in brine.`);
      checkCombatEnd(run, combat);
      return;
    }
  }
  enemy.block = 0;
  const move = currentIntent(enemy);
  enemy.moveIdx += 1;

  const strike = (dmg) => {
    let perHit = dmg + enemy.strength;
    if (enemy.weak > 0) perHit = Math.floor(perHit * 0.75);
    hurtPlayer(run, combat, perHit);
  };
  const hexKeeper = (m) => {
    if (m.weak) {
      combat.playerWeak += m.weak;
      pushFx(combat, 'player', `Weak ${combat.playerWeak}`, 'debuff');
    }
    if (m.vuln) {
      combat.playerVuln += m.vuln;
      pushFx(combat, 'player', `Vulnerable ${combat.playerVuln}`, 'debuff');
    }
    if (m.poison) {
      combat.playerPoison += m.poison;
      pushFx(combat, 'player', `☠ +${m.poison}`, 'poison');
    }
  };

  switch (move.kind) {
    case 'attack':
      for (let hit = 0; hit < (move.hits || 1); hit++) strike(move.dmg);
      combat.log.push(`${enemy.name} strikes.`);
      break;
    case 'attackDebuff':
      strike(move.dmg);
      hexKeeper(move);
      combat.log.push(`${enemy.name} strikes and hexes.`);
      break;
    case 'block':
      enemy.block += move.amt;
      pushFx(combat, enemy.uid, `+${move.amt} Block`, 'block');
      break;
    case 'blockBuff':
      enemy.block += move.amt;
      enemy.strength += move.str;
      pushFx(combat, enemy.uid, `+${move.amt} Block, +${move.str} STR`, 'buff');
      break;
    case 'buff':
      enemy.strength += move.str;
      pushFx(combat, enemy.uid, `+${move.str} STR`, 'buff');
      combat.log.push(`${enemy.name} swells with brine.`);
      break;
    case 'debuff':
      hexKeeper(move);
      combat.log.push(`${enemy.name} breathes a hex.`);
      break;
  }
  if (enemy.vuln > 0) enemy.vuln -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  checkCombatEnd(run, combat);
}

export function advanceTurn(run, combat) {
  combat.turn += 1;
  beginPlayerTurn(run, combat);
}
