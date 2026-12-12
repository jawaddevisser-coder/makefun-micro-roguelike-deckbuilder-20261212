// cards.js — every card the lantern keeper can hold, draft, buy or upgrade.
// A card definition is pure data: combat.js reads the numeric fields and
// applies them, render.js reads the same fields to print the card face, so
// the text a player reads is always the effect that actually happens.
//
// Fields: dmg/hits (attack), block, poison, draw, energy, heal, vuln, weak,
// all (hits every enemy), exhaust, power (a lasting combat effect),
// scaleExhaust / scalePoison / doublePoison (the synergy scalers),
// up (what the "+" upgrade adds to each numeric field).

export const CARD_DEFS = {
  // ---- starter deck -------------------------------------------------------
  'lantern-jab': {
    name: 'Lantern Jab', cost: 1, rarity: 'starter', type: 'attack', target: 'enemy',
    art: 'flame', dmg: 6, up: { dmg: 3 },
    flavor: 'The light bites first.',
  },
  'salt-ward': {
    name: 'Salt Ward', cost: 1, rarity: 'starter', type: 'skill', target: 'none',
    art: 'shield', block: 5, up: { block: 4 },
    flavor: 'A crust of old sea.',
  },
  'ember-toss': {
    name: 'Ember Toss', cost: 1, rarity: 'starter', type: 'attack', target: 'enemy',
    art: 'ember', dmg: 4, poison: 2, up: { dmg: 2, poison: 2 },
    flavor: 'It keeps burning after.',
  },

  // ---- common -------------------------------------------------------------
  'pick-swing': {
    name: 'Pick Swing', cost: 1, rarity: 'common', type: 'attack', target: 'enemy',
    art: 'pick', dmg: 8, up: { dmg: 3 },
    flavor: 'Honest work, honestly swung.',
  },
  'brine-splash': {
    name: 'Brine Splash', cost: 1, rarity: 'common', type: 'attack', target: 'enemy',
    art: 'drop', dmg: 5, poison: 3, up: { dmg: 2, poison: 2 },
    flavor: 'Stings in every crack.',
  },
  'brace': {
    name: 'Brace', cost: 1, rarity: 'common', type: 'skill', target: 'none',
    art: 'shield', block: 8, up: { block: 4 },
    flavor: 'Feet wide. Lantern high.',
  },
  'quick-hands': {
    name: 'Quick Hands', cost: 0, rarity: 'common', type: 'skill', target: 'none',
    art: 'hand', draw: 2, exhaust: true, up: { draw: 1 },
    flavor: 'Faster than the dark.',
  },
  'salt-shard': {
    name: 'Salt Shard', cost: 0, rarity: 'common', type: 'attack', target: 'enemy',
    art: 'crystal', dmg: 3, up: { dmg: 3 },
    flavor: 'Pocketful of knives.',
  },
  'ward-wall': {
    name: 'Ward Wall', cost: 2, rarity: 'common', type: 'skill', target: 'none',
    art: 'wall', block: 14, up: { block: 6 },
    flavor: 'The shaft holds its breath.',
  },
  'cinder-step': {
    name: 'Cinder Step', cost: 1, rarity: 'common', type: 'attack', target: 'enemy',
    art: 'boot', dmg: 4, draw: 1, up: { dmg: 3 },
    flavor: 'Strike, step, see further.',
  },

  // ---- uncommon -----------------------------------------------------------
  'venom-lamp': {
    name: 'Venom Lamp', cost: 1, rarity: 'uncommon', type: 'skill', target: 'enemy',
    art: 'lamp', poison: 6, up: { poison: 3 },
    flavor: 'It burns green tonight.',
  },
  'twin-flames': {
    name: 'Twin Flames', cost: 1, rarity: 'uncommon', type: 'attack', target: 'enemy',
    art: 'flame', dmg: 4, hits: 2, up: { dmg: 2 },
    flavor: 'One for each eye.',
  },
  'kindle': {
    name: 'Kindle', cost: 0, rarity: 'uncommon', type: 'skill', target: 'none',
    art: 'ember', energy: 1, exhaust: true, up: { energy: 1 },
    flavor: 'Feed it your spare breath.',
  },
  'crack-shell': {
    name: 'Crack the Shell', cost: 1, rarity: 'uncommon', type: 'attack', target: 'enemy',
    art: 'crack', dmg: 7, vuln: 2, up: { dmg: 3, vuln: 1 },
    flavor: 'Everything down here is hollow.',
  },
  'dimming': {
    name: 'Dimming', cost: 1, rarity: 'uncommon', type: 'skill', target: 'enemy',
    art: 'eye', weak: 2, block: 4, up: { weak: 1, block: 3 },
    flavor: 'Let them swing at shadows.',
  },
  'heavy-maul': {
    name: 'Heavy Maul', cost: 2, rarity: 'uncommon', type: 'attack', target: 'enemy',
    art: 'maul', dmg: 16, up: { dmg: 6 },
    flavor: 'The mountain answers.',
  },
  'ash-veil': {
    name: 'Ash Veil', cost: 1, rarity: 'uncommon', type: 'skill', target: 'none',
    art: 'veil', block: 6, draw: 1, up: { block: 4 },
    flavor: 'Soft as first snow, grey as last.',
  },
  'poisoned-edge': {
    name: 'Poisoned Edge', cost: 1, rarity: 'uncommon', type: 'power', target: 'none',
    art: 'drop', power: 'venomEdge', up: {},
    flavor: 'Every cut leaves a little brine.',
  },

  // ---- rare ---------------------------------------------------------------
  'lantern-heart': {
    name: 'Lantern Heart', cost: 2, rarity: 'rare', type: 'power', target: 'none',
    art: 'heart', power: 'lanternHeart', up: {},
    flavor: 'It beats in time with yours.',
  },
  'salt-storm': {
    name: 'Salt Storm', cost: 2, rarity: 'rare', type: 'attack', target: 'all',
    art: 'storm', dmg: 9, vuln: 1, all: true, up: { dmg: 4 },
    flavor: 'The whole sea, remembered at once.',
  },
  'grave-salt': {
    name: 'Grave Salt', cost: 1, rarity: 'rare', type: 'attack', target: 'enemy',
    art: 'grave', dmg: 4, scalePoison: 2, up: { dmg: 3 },
    flavor: 'It feeds on what already festers.',
  },
  'furnace-breath': {
    name: 'Furnace Breath', cost: 3, rarity: 'rare', type: 'attack', target: 'enemy',
    art: 'flame', dmg: 24, exhaust: true, up: { dmg: 8 },
    flavor: 'Open the door. Stand back.',
  },
  'second-dawn': {
    name: 'Second Dawn', cost: 1, rarity: 'rare', type: 'skill', target: 'none',
    art: 'sun', heal: 6, draw: 2, exhaust: true, up: { heal: 4 },
    flavor: 'Morning, borrowed early.',
  },
  'ash-requiem': {
    name: 'Ash Requiem', cost: 1, rarity: 'rare', type: 'attack', target: 'enemy',
    art: 'bell', dmg: 5, scaleExhaust: 3, up: { dmg: 3 },
    flavor: 'Sung for everything you burned.',
  },
  'crystal-prism': {
    name: 'Crystal Prism', cost: 1, rarity: 'rare', type: 'power', target: 'none',
    art: 'crystal', power: 'prism', up: {},
    flavor: 'One light, many walls.',
  },
  'brine-crown': {
    name: 'Brine Crown', cost: 2, rarity: 'rare', type: 'skill', target: 'enemy',
    art: 'crown', doublePoison: true, poison: 2, up: { poison: 2 },
    flavor: 'Wear what is killing you.',
  },
};

export const STARTER_DECK = [
  'lantern-jab', 'lantern-jab', 'lantern-jab', 'lantern-jab', 'lantern-jab',
  'salt-ward', 'salt-ward', 'salt-ward', 'salt-ward',
  'ember-toss',
];

const RARITY_WEIGHTS = [
  ['common', 60],
  ['uncommon', 30],
  ['rare', 10],
];

export function poolByRarity(rarity) {
  return Object.keys(CARD_DEFS).filter((id) => CARD_DEFS[id].rarity === rarity);
}

export function rollRarity(rng, rareBonus = 0) {
  const roll = rng.next() * 100;
  if (roll < RARITY_WEIGHTS[2][1] + rareBonus) return 'rare';
  if (roll < RARITY_WEIGHTS[2][1] + RARITY_WEIGHTS[1][1] + rareBonus) return 'uncommon';
  return 'common';
}

let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, up: upgraded };
}

export function cardDef(card) {
  return CARD_DEFS[card.id];
}

// The numbers a card actually uses: base definition plus upgrade bonus.
export function cardNumbers(card) {
  const def = CARD_DEFS[card.id];
  const nums = {};
  for (const key of ['dmg', 'hits', 'block', 'poison', 'draw', 'energy', 'heal', 'vuln', 'weak']) {
    nums[key] = (def[key] || 0) + (card.up && def.up ? def.up[key] || 0 : 0);
  }
  if (!nums.hits) nums.hits = 1;
  return nums;
}

export function cardName(card) {
  return CARD_DEFS[card.id].name + (card.up ? '+' : '');
}

// Rules text printed on the card face, generated from the same numbers
// combat.js applies, so face and effect can never disagree.
export function describeCard(card) {
  const def = CARD_DEFS[card.id];
  const n = cardNumbers(card);
  const lines = [];
  if (def.power === 'venomEdge') lines.push('Your attacks apply <b>1 Poison</b>.');
  if (def.power === 'lanternHeart') lines.push('Gain <b>1 Energy</b> at the start of each turn.');
  if (def.power === 'prism') lines.push('Cards that give Block give <b>+3</b> more.');
  if (n.dmg) {
    let line = `Deal <b>${n.dmg}</b> damage`;
    if (n.hits > 1) line += ` <b>${n.hits}</b> times`;
    if (def.all) line += ' to <b>ALL</b> enemies';
    if (def.scalePoison) line += `, +<b>${def.scalePoison}</b> per Poison on the target`;
    if (def.scaleExhaust) line += `, +<b>${def.scaleExhaust}</b> per card Exhausted this fight`;
    lines.push(line + '.');
  }
  if (def.doublePoison) lines.push('<b>Double</b> the target\'s Poison.');
  if (n.poison) lines.push(`Apply <b>${n.poison} Poison</b>${def.all ? ' to ALL' : ''}.`);
  if (n.vuln) lines.push(`Apply <b>${n.vuln} Vulnerable</b>${def.all ? ' to ALL' : ''}.`);
  if (n.weak) lines.push(`Apply <b>${n.weak} Weak</b>.`);
  if (n.block) lines.push(`Gain <b>${n.block} Block</b>.`);
  if (n.energy) lines.push(`Gain <b>${n.energy} Energy</b>.`);
  if (n.draw) lines.push(`Draw <b>${n.draw}</b> card${n.draw > 1 ? 's' : ''}.`);
  if (n.heal) lines.push(`Heal <b>${n.heal} HP</b>.`);
  if (def.exhaust) lines.push('<i>Exhaust.</i>');
  return lines.join(' ');
}

// Three distinct draft choices, rarity-rolled; elites lean rarer.
export function rollDraft(rng, rareBonus = 0) {
  const chosen = [];
  let guard = 0;
  while (chosen.length < 3 && guard++ < 60) {
    const id = rng.pick(poolByRarity(rollRarity(rng, rareBonus)));
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen.map((id) => makeCard(id));
}
