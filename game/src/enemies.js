// enemies.js — the salt mine's inhabitants and what they intend to do.
// Each enemy cycles a readable move pattern; the intent shown above its
// head is always the move it will actually take, so a fight is a puzzle
// of spending 3 energy against known threats, never a guess.
//
// Move kinds: attack (dmg, optional hits), block, buff (gain Strength),
// debuff (apply weak/vuln/poison to the keeper), attackDebuff (both).

export const ENEMY_DEFS = {
  'salt-mite': {
    name: 'Salt Mite', hp: [20, 25], size: 150,
    moves: [
      { kind: 'attack', dmg: 5 },
      { kind: 'attack', dmg: 6 },
      { kind: 'block', amt: 7 },
    ],
  },
  'brine-bat': {
    name: 'Brine Bat', hp: [16, 20], size: 150,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2 },
      { kind: 'debuff', weak: 1 },
      { kind: 'attack', dmg: 7 },
    ],
  },
  'lamp-eater': {
    name: 'Lamp Eater', hp: [26, 32], size: 175,
    moves: [
      { kind: 'attack', dmg: 7 },
      { kind: 'buff', str: 2 },
      { kind: 'attackDebuff', dmg: 6, vuln: 1 },
    ],
  },
  'crystal-golem': {
    name: 'Crystal Golem', hp: [40, 47], size: 195,
    moves: [
      { kind: 'attack', dmg: 10 },
      { kind: 'block', amt: 11 },
      { kind: 'attack', dmg: 12 },
    ],
  },
  'shaft-wraith': {
    name: 'Shaft Wraith', hp: [31, 37], size: 180,
    moves: [
      { kind: 'debuff', vuln: 2 },
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 5, hits: 2 },
    ],
  },
  'pick-revenant': {
    name: 'Pick Revenant', hp: [36, 43], size: 185,
    moves: [
      { kind: 'attack', dmg: 10 },
      { kind: 'blockBuff', amt: 8, str: 1 },
      { kind: 'attack', dmg: 8, hits: 2 },
    ],
  },

  // ---- elites -------------------------------------------------------------
  'brine-matriarch': {
    name: 'The Brine Matriarch', hp: [66, 72], size: 235, elite: true,
    moves: [
      { kind: 'attackDebuff', dmg: 9, poison: 2 },
      { kind: 'attack', dmg: 6, hits: 3 },
      { kind: 'buff', str: 2 },
      { kind: 'attack', dmg: 12 },
    ],
  },
  'furnace-knight': {
    name: 'Old Furnace Knight', hp: [74, 82], size: 235, elite: true,
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'block', amt: 15 },
      { kind: 'attackDebuff', dmg: 10, weak: 1 },
      { kind: 'buff', str: 2 },
    ],
  },

  // ---- boss ---------------------------------------------------------------
  'salt-king': {
    name: 'THE SALT KING', hp: [128, 128], size: 272, boss: true,
    moves: [
      { kind: 'attack', dmg: 14 },
      { kind: 'blockBuff', amt: 12, str: 2 },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'debuff', weak: 1, vuln: 1 },
      { kind: 'attack', dmg: 19 },
    ],
  },
};

// Encounter tables by depth: shallow shafts are mites and bats, the deep
// rows mix wraiths and revenants, so the map's risk reads at a glance.
const SHALLOW = [
  ['salt-mite'],
  ['salt-mite', 'brine-bat'],
  ['brine-bat', 'brine-bat'],
  ['lamp-eater'],
];
const MIDDLE = [
  ['crystal-golem'],
  ['shaft-wraith', 'salt-mite'],
  ['pick-revenant'],
  ['lamp-eater', 'brine-bat'],
  ['crystal-golem', 'salt-mite'],
];
const DEEP = [
  ['pick-revenant', 'shaft-wraith'],
  ['crystal-golem', 'lamp-eater'],
  ['shaft-wraith', 'shaft-wraith'],
  ['pick-revenant', 'brine-bat', 'brine-bat'],
  ['crystal-golem', 'shaft-wraith'],
];

export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['salt-king'];
  if (kind === 'elite') {
    return rng.chance(0.5) ? ['brine-matriarch'] : ['furnace-knight', 'salt-mite'];
  }
  if (row <= 1) return rng.pick(SHALLOW).slice();
  if (row <= 3) return rng.pick(MIDDLE).slice();
  return rng.pick(DEEP).slice();
}

let enemyUid = 1;
export function makeEnemy(rng, defId) {
  const def = ENEMY_DEFS[defId];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return {
    uid: enemyUid++,
    defId,
    name: def.name,
    hp,
    maxHp: hp,
    block: 0,
    strength: 0,
    poison: 0,
    vuln: 0,
    weak: 0,
    moveIdx: rng.int(0, def.moves.length - 1),
    elite: !!def.elite,
    boss: !!def.boss,
    size: def.size,
    enraged: false,
  };
}

export function currentIntent(enemy) {
  return ENEMY_DEFS[enemy.defId].moves[enemy.moveIdx % ENEMY_DEFS[enemy.defId].moves.length];
}

// The numbers an intent badge prints: attack damage already includes the
// enemy's Strength, so the badge never understates the coming hit.
export function intentLabel(enemy) {
  const move = currentIntent(enemy);
  switch (move.kind) {
    case 'attack':
      return { icon: 'sword', text: `${move.dmg + enemy.strength}${move.hits > 1 ? '×' + move.hits : ''}`, kind: 'attack' };
    case 'attackDebuff':
      return { icon: 'sword', text: `${move.dmg + enemy.strength} +`, kind: 'attack' };
    case 'block':
      return { icon: 'shield', text: `${move.amt}`, kind: 'defend' };
    case 'blockBuff':
      return { icon: 'shield', text: `${move.amt} ↑`, kind: 'defend' };
    case 'buff':
      return { icon: 'up', text: `+${move.str} STR`, kind: 'buff' };
    case 'debuff': {
      const parts = [];
      if (move.weak) parts.push('Weak');
      if (move.vuln) parts.push('Vuln');
      if (move.poison) parts.push('Poison');
      return { icon: 'hex', text: parts.join(' + '), kind: 'debuff' };
    }
    default:
      return { icon: 'hex', text: '?', kind: 'debuff' };
  }
}
