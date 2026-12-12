// relics.js — passive treasures from elites, events and the shop.
// combat.js and main.js check `hasRelic(run, id)` at the moment each
// effect should fire; this file only names and describes them.

export const RELIC_DEFS = {
  'ember-charm': {
    name: 'Ember Charm', art: 'ember',
    text: 'Start each fight with +1 Energy on the first turn.',
  },
  'iron-lantern': {
    name: 'Iron Lantern', art: 'lamp',
    text: 'Start each fight with 6 Block.',
  },
  'venom-vial': {
    name: 'Venom Vial', art: 'drop',
    text: 'Enemies start each fight with 3 Poison.',
  },
  'moth-wing': {
    name: 'Moth Wing', art: 'wing',
    text: 'Draw 1 extra card on the first turn of each fight.',
  },
  'whetstone': {
    name: 'Whetstone', art: 'pick',
    text: 'Your attacks deal +1 damage.',
  },
  'blood-ruby': {
    name: 'Blood Ruby', art: 'heart',
    text: 'Heal 3 HP after each won fight.',
  },
  'brass-compass': {
    name: 'Brass Compass', art: 'compass',
    text: 'Gain 9 extra gold after each won fight.',
  },
  'salt-heart': {
    name: 'Salt Heart', art: 'crystal',
    text: '+12 Max HP, and heal 12, when found.',
  },
};

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

// A relic the keeper does not own yet, or null when the set is complete.
export function rollRelic(rng, run) {
  const left = Object.keys(RELIC_DEFS).filter((id) => !run.relics.includes(id));
  return left.length ? rng.pick(left) : null;
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return false;
  run.relics.push(id);
  if (id === 'salt-heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  return true;
}
