// main.js — SALTBOUND's conductor: run state, screen flow, input.
// render.js draws, combat.js fights, this file decides what happens next:
// entering rooms, rewards, the shop, rests, events, and the end of a run.

import { makeRng, seedFromClock } from './rng.js';
import { CARD_DEFS, STARTER_DECK, makeCard, poolByRarity, rollDraft, rollRarity } from './cards.js';
import { encounterFor } from './enemies.js';
import { gainRelic, hasRelic, rollRelic } from './relics.js';
import { availableNodes, generateMap } from './map.js';
import {
  advanceTurn, endPlayerTurn, enemyAct, playCard, startCombat,
} from './combat.js';
import { renderApp, fxHtml } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------- run setup
function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(rng),
    posKey: null,
    visited: new Set(),
    stats: { battles: 0, elites: 0, kills: 0, maxRow: 0 },
  };
}

const app = {
  screen: 'title',
  seed: Number(params.get('seed')) || seedFromClock(),
  run: null,
  combat: null,
  combatKind: 'battle',
  selected: null,
  busy: false,
  draft: null,
  shop: null,
  event: null,
  overlay: null,
  overlayMode: 'view',
  end: null,
};
app.run = newRun(app.seed);
window.__saltbound = app;

// ---------------------------------------------------------------- rendering
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// Floating numbers are positioned over whoever they belong to, after the
// DOM exists; the stage scale is divided back out of the coordinates.
function placeFx() {
  if (!app.combat) return;
  const scale = Math.min(innerWidth / 1280, innerHeight / 720) || 1;
  const stageRect = stage.getBoundingClientRect();
  for (const el of stage.querySelectorAll('.fx')) {
    const target = el.dataset.target;
    const anchor = target === 'player'
      ? stage.querySelector('.player-fighter .figure-wrap')
      : stage.querySelector(`[data-action="target"][data-arg="${target}"] .figure-wrap`);
    if (!anchor) { el.remove(); continue; }
    const rect = anchor.getBoundingClientRect();
    const jitter = ((Number(el.dataset.fx) * 37) % 61) - 30;
    el.style.left = `${(rect.left - stageRect.left) / scale + rect.width / scale / 2 + jitter}px`;
    el.style.top = `${(rect.top - stageRect.top) / scale + 30}px`;
  }
}

function render() {
  stage.innerHTML = renderApp(app);
  placeFx();
}

// Prune expired floating numbers without a full re-render, so card hover
// states and animations are never disturbed by the cleanup.
setInterval(() => {
  if (!app.combat || !app.combat.fx.length) return;
  const now = Date.now();
  const before = app.combat.fx.length;
  app.combat.fx = app.combat.fx.filter((fx) => now - fx.born < 1200);
  if (app.combat.fx.length !== before) {
    const layer = stage.querySelector('.fx-layer');
    if (layer) { layer.innerHTML = fxHtml(app.combat); placeFx(); }
  }
}, 300);

// ---------------------------------------------------------------- flow
function startRun() {
  app.seed = params.get('seed') ? app.seed : seedFromClock();
  app.run = newRun(app.seed);
  app.combat = null;
  app.selected = null;
  app.overlay = null;
  app.screen = 'map';
  sfx.click();
  render();
}

function enterNode(key) {
  const run = app.run;
  const node = run.map.byKey[key];
  if (!node || !availableNodes(run.map, run.posKey).some((n) => n.key === key)) return;
  run.posKey = key;
  run.visited.add(key);
  run.stats.maxRow = Math.max(run.stats.maxRow, node.row);
  app.selected = null;
  sfx.click();

  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    app.combatKind = node.kind;
    app.combat = startCombat(run, encounterFor(run.rng, node.row, node.kind));
    app.screen = 'combat';
  } else if (node.kind === 'shop') {
    app.shop = makeShop(run);
    app.screen = 'shop';
  } else if (node.kind === 'rest') {
    app.screen = 'rest';
  } else if (node.kind === 'event') {
    app.event = { def: run.rng.pick(EVENTS), result: null };
    app.screen = 'event';
  }
  render();
}

function makeShop(run) {
  const price = { common: 45, uncommon: 70, rare: 115 };
  const cards = [];
  let guard = 0;
  while (cards.length < 3 && guard++ < 60) {
    const rarity = rollRarity(run.rng, 6);
    const id = run.rng.pick(poolByRarity(rarity));
    if (cards.some((slot) => slot.card.id === id)) continue;
    cards.push({ card: makeCard(id), price: price[rarity] + run.rng.int(-6, 8), sold: false });
  }
  return {
    cards,
    relicId: rollRelic(run.rng, run),
    relicPrice: 145,
    relicSold: false,
    removed: false,
  };
}

function scoreRun(won) {
  const run = app.run;
  const rows = [
    ['Depths reached', (run.stats.maxRow + 1) * 120],
    ['Fights won', run.stats.battles * 40],
    ['Elites felled', run.stats.elites * 100],
    ['Gold in pocket', run.gold],
    ['Deck built', run.deck.length * 15],
    ['Relics carried', run.relics.length * 80],
  ];
  if (won) rows.push(['The King shattered', 500], ['Health remaining', run.hp * 5]);
  return { rows, score: rows.reduce((sum, [, v]) => sum + v, 0) };
}

function endRun(won) {
  app.end = {
    won,
    depth: app.run.stats.maxRow + 1,
    ...scoreRun(won),
  };
  app.screen = 'end';
  if (won) sfx.win(); else sfx.lose();
  render();
}

// After a fight resolves: gold, relic (elites), card draft — or the end.
function resolveCombatEnd() {
  const run = app.run;
  const combat = app.combat;
  if (!combat.won) return endRun(false);
  run.stats.battles += 1;
  run.stats.kills += combat.enemies.length;
  if (app.combatKind === 'elite') run.stats.elites += 1;
  if (app.combatKind === 'boss') return endRun(true);

  let gold = app.combatKind === 'elite' ? run.rng.int(36, 52) : run.rng.int(18, 31);
  if (hasRelic(run, 'brass-compass')) gold += 9;
  run.gold += gold;
  let healed = 0;
  if (hasRelic(run, 'blood-ruby') && run.hp < run.maxHp) {
    healed = Math.min(3, run.maxHp - run.hp);
    run.hp += healed;
  }
  let relicId = null;
  if (app.combatKind === 'elite') {
    relicId = rollRelic(run.rng, run);
    if (relicId) gainRelic(run, relicId);
  }
  app.draft = {
    cards: rollDraft(run.rng, app.combatKind === 'elite' ? 14 : 0),
    gold,
    healed,
    relicId,
    boss: false,
  };
  app.screen = 'draft';
  sfx.gold();
  render();
}

async function afterPlay() {
  render();
  if (app.combat && app.combat.over) {
    app.busy = true;
    await sleep(950);
    app.busy = false;
    resolveCombatEnd();
  }
}

async function runEnemyPhase() {
  const combat = app.combat;
  app.busy = true;
  app.selected = null;
  endPlayerTurn(app.run, combat);
  render();
  for (const enemy of combat.enemies) {
    if (combat.over) break;
    if (enemy.hp <= 0) continue;
    await sleep(560);
    const hpBefore = app.run.hp;
    enemyAct(app.run, combat, enemy);
    if (app.run.hp < hpBefore) sfx.hurt(); else sfx.block();
    render();
  }
  await sleep(420);
  app.busy = false;
  if (!combat.over) {
    advanceTurn(app.run, combat);
    sfx.turn();
    render();
    if (combat.over) { app.busy = true; await sleep(800); app.busy = false; resolveCombatEnd(); }
  } else {
    resolveCombatEnd();
  }
}

// ---------------------------------------------------------------- events
const EVENTS = [
  {
    title: 'The Drowned Shrine',
    story: 'A shrine to some older sea stands knee-deep in brine. Coins glint under the '
      + 'surface, and something small and brass sits on the altar, waiting to be claimed '
      + 'or paid for.',
    choices: [
      {
        label: 'Offer your blood to the shrine',
        hint: 'Lose 12 HP. Gain a relic.',
        apply(run) {
          run.hp = Math.max(1, run.hp - 12);
          const relic = rollRelic(run.rng, run);
          if (relic) { gainRelic(run, relic); return 'The brine drinks, and the altar gives up its treasure. A fair trade, the shrine seems to think.'; }
          run.gold += 80;
          return 'The altar is bare, so the shrine pays you in old coins instead.';
        },
      },
      {
        label: 'Scoop up the coins',
        hint: 'Gain 65 gold. The brine bites: lose 6 HP.',
        apply(run) {
          run.gold += 65;
          run.hp = Math.max(1, run.hp - 6);
          return 'Cold coins, colder water. Your fingers sting for an hour, but your purse is heavier.';
        },
      },
      {
        label: 'Leave it drowned',
        hint: 'Nothing happens.',
        apply() { return 'Some altars are happier underwater. You walk on.'; },
      },
    ],
  },
  {
    title: "A Miner's Cache",
    story: 'Behind a fallen beam: a locked strongbox, a pick with a snapped handle, and '
      + 'initials scratched into the lid. Whoever hid this never came back for it.',
    choices: [
      {
        label: 'Pry it open',
        hint: 'A gamble — treasure, or a trap of falling salt.',
        apply(run) {
          if (run.rng.chance(0.55)) {
            const relic = rollRelic(run.rng, run);
            if (relic) { gainRelic(run, relic); return 'The lid gives with a sigh. Inside, wrapped in oilcloth: a relic, still warm.'; }
            run.gold += 95;
            return 'The lid gives with a sigh. Inside: a miner\'s whole savings, in gold.';
          }
          run.hp = Math.max(1, run.hp - 10);
          run.gold += 40;
          return 'The beam shifts and salt crashes down. You crawl out bruised, clutching what coins you could grab.';
        },
      },
      {
        label: 'Take only the loose coins',
        hint: 'Gain 30 gold, safely.',
        apply(run) {
          run.gold += 30;
          return 'A few coins had spilled from the seam. Enough. You leave the rest to its owner.';
        },
      },
    ],
  },
  {
    title: 'The Brine Oracle',
    story: 'An old woman sits in a pool that should not be warm, eyes white with salt. '
      + '“Keeper,” she says, before you speak. “Your light is almost enough. Almost.”',
    choices: [
      {
        label: 'Pay 40 gold for her sharpening',
        hint: 'Upgrade a random card in your deck.',
        disabled: (run) => run.gold < 40,
        apply(run) {
          run.gold -= 40;
          const plain = run.deck.filter((c) => !c.up);
          if (plain.length) {
            const card = run.rng.pick(plain);
            card.up = true;
            return `She breathes on your ${CARD_DEFS[card.id].name} and it comes back keener than before.`;
          }
          run.gold += 40;
          return '“Already sharp, keeper.” She returns your gold.';
        },
      },
      {
        label: 'Drink from her pool',
        hint: 'Heal 20 HP, but lose 5 Max HP.',
        apply(run) {
          run.maxHp -= 5;
          run.hp = Math.min(run.maxHp, run.hp + 20);
          return 'It tastes of the first sea. Wounds close; something small and permanent is taken in exchange.';
        },
      },
      {
        label: 'Ask about the King',
        hint: 'Learn, and walk on.',
        apply() {
          return '“He was a keeper once, who decided the light was his.” She smiles with salt teeth. “Mind you don\'t.”';
        },
      },
    ],
  },
  {
    title: 'The Fallen Keeper',
    story: 'A lantern, long cold, beside a cloak arranged too neatly. Someone sat down '
      + 'here to rest and the mine simply kept them. Their pack is still buckled.',
    choices: [
      {
        label: 'Take their best card',
        hint: 'Gain a random rare card.',
        apply(run) {
          const id = run.rng.pick(poolByRarity('rare'));
          run.deck.push(makeCard(id));
          return `In the pack, a card wrapped like a letter home: ${CARD_DEFS[id].name}. You will carry it down for them.`;
        },
      },
      {
        label: 'Bury them in salt',
        hint: 'Heal 14 HP.',
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 14);
          return 'It takes an hour and steadies your hands. The lantern burns a little cleaner after.';
        },
      },
    ],
  },
];

// ---------------------------------------------------------------- actions
const actions = {
  'start-run': () => startRun(),
  'enter-node': (arg) => enterNode(arg),
  'leave-room': () => { app.screen = 'map'; sfx.click(); render(); },
  'toggle-mute': () => { setMuted(!isMuted()); render(); },
  'open-deck': () => { app.overlay = 'deck'; app.overlayMode = 'view'; render(); },
  'open-map': () => { if (app.screen !== 'map') { app.overlay = 'map'; render(); } },
  'open-draw': () => { app.overlay = 'draw'; app.overlayMode = 'view'; render(); },
  'open-discard': () => { app.overlay = 'discard'; app.overlayMode = 'view'; render(); },
  'open-exhaust': () => { app.overlay = 'exhaust'; app.overlayMode = 'view'; render(); },
  'close-overlay': () => { app.overlay = null; app.overlayMode = 'view'; render(); },

  card(arg) {
    if (app.busy || app.overlay || app.screen !== 'combat') return;
    const index = Number(arg);
    const card = app.combat.hand[index];
    if (!card) return;
    const def = CARD_DEFS[card.id];
    if (def.cost > app.combat.energy) { sfx.click(); return; }
    if (def.target === 'enemy') {
      app.selected = app.selected === index ? null : index;
      sfx.card();
      render();
    } else {
      app.selected = null;
      if (playCard(app.run, app.combat, index, null)) {
        sfx.card();
        if (def.type === 'attack') sfx.hit();
        afterPlay();
      }
    }
  },

  target(arg) {
    if (app.busy || app.overlay || app.screen !== 'combat' || app.selected === null) return;
    const index = app.selected;
    app.selected = null;
    if (playCard(app.run, app.combat, index, Number(arg))) {
      sfx.hit();
      afterPlay();
    } else {
      render();
    }
  },

  'end-turn': () => {
    if (app.busy || app.overlay || app.screen !== 'combat' || app.combat.over) return;
    runEnemyPhase();
  },

  'draft-pick'(arg) {
    const card = app.draft.cards[Number(arg)];
    if (card) app.run.deck.push(card);
    app.draft = null;
    app.screen = 'map';
    sfx.card();
    render();
  },
  'draft-skip': () => {
    app.run.gold += 8;
    app.draft = null;
    app.screen = 'map';
    sfx.gold();
    render();
  },

  'shop-card'(arg) {
    const slot = app.shop.cards[Number(arg)];
    if (!slot || slot.sold || app.run.gold < slot.price) return;
    app.run.gold -= slot.price;
    slot.sold = true;
    app.run.deck.push(slot.card);
    sfx.gold();
    render();
  },
  'shop-relic': () => {
    if (!app.shop.relicId || app.shop.relicSold || app.run.gold < app.shop.relicPrice) return;
    app.run.gold -= app.shop.relicPrice;
    app.shop.relicSold = true;
    gainRelic(app.run, app.shop.relicId);
    sfx.gold();
    render();
  },
  'shop-heal': () => {
    if (app.run.gold < 50 || app.run.hp >= app.run.maxHp) return;
    app.run.gold -= 50;
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + 25);
    sfx.heal();
    render();
  },
  'shop-remove': () => {
    if (app.run.gold < 75 || app.shop.removed) return;
    app.overlay = 'deck';
    app.overlayMode = 'remove';
    render();
  },

  'rest-heal': () => {
    const amt = Math.floor(app.run.maxHp * 0.3);
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + amt);
    app.screen = 'map';
    sfx.heal();
    render();
  },
  'rest-upgrade': () => {
    app.overlay = 'deck';
    app.overlayMode = 'upgrade';
    render();
  },

  'event-choice'(arg) {
    const choice = app.event.def.choices[Number(arg)];
    if (!choice || (choice.disabled && choice.disabled(app.run))) return;
    app.event.result = choice.apply(app.run);
    sfx.click();
    render();
  },

  'overlay-upgrade'(arg) {
    const card = app.run.deck[Number(arg)];
    if (!card || card.up) return;
    card.up = true;
    app.overlay = null;
    app.overlayMode = 'view';
    app.screen = 'map';
    sfx.heal();
    render();
  },
  'overlay-remove'(arg) {
    const index = Number(arg);
    if (!app.run.deck[index]) return;
    app.run.deck.splice(index, 1);
    app.run.gold -= 75;
    app.shop.removed = true;
    app.overlay = null;
    app.overlayMode = 'view';
    sfx.gold();
    render();
  },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el.dataset.arg);
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (app.overlay) actions['close-overlay']();
    else if (app.selected !== null) { app.selected = null; render(); }
    return;
  }
  if (app.overlay) return;
  if (key === 'm') actions['open-map']();
  else if (key === 'd') actions['open-deck']();
  else if (app.screen === 'combat' && !app.busy) {
    if (key === 'e' || key === 'enter') actions['end-turn']();
    else if (/^[1-9]$/.test(key)) actions.card(String(Number(key) - 1));
  } else if (app.screen === 'title' && key === 'enter') {
    startRun();
  }
});

// ---------------------------------------------------------------- screenshots
// ?shot=cover|map|draft|boss&seed=4 renders a real mid-run state — the
// same state objects gameplay uses, arranged at a representative moment.
function padDeck(run, count) {
  const fillers = ['pick-swing', 'brine-splash', 'brace', 'cinder-step', 'salt-shard'];
  let i = 0;
  while (run.deck.length < count) run.deck.push(makeCard(fillers[i++ % fillers.length]));
}

function shotRun(seed) {
  const run = newRun(seed);
  run.deck.push(
    makeCard('venom-lamp'), makeCard('twin-flames', true), makeCard('salt-storm'),
    makeCard('ash-veil'), makeCard('crack-shell'), makeCard('kindle'),
    makeCard('grave-salt'), makeCard('pick-swing'), makeCard('brine-splash'),
  );
  run.relics = ['ember-charm', 'venom-vial', 'whetstone'];
  run.gold = 137;
  run.hp = 54;
  for (const key of ['0-1', '1-1', '2-1', '3-1']) run.visited.add(key);
  run.posKey = '3-1';
  run.stats = { battles: 4, elites: 0, kills: 7, maxRow: 3 };
  return run;
}

function arrangeCombat(run, enemyIds, handIds, piles) {
  const combat = startCombat(run, enemyIds);
  combat.hand = handIds.map(([id, up]) => makeCard(id, up));
  combat.draw = Array.from({ length: piles.draw }, (_, i) =>
    makeCard(['lantern-jab', 'salt-ward', 'pick-swing', 'brace'][i % 4]));
  combat.discard = Array.from({ length: piles.discard }, (_, i) =>
    makeCard(['salt-ward', 'lantern-jab', 'ember-toss'][i % 3]));
  combat.exhaust = Array.from({ length: piles.exhaust }, () => makeCard('kindle'));
  combat.fx = [];
  return combat;
}

function setupShot(kind, seed) {
  const run = shotRun(seed);
  app.run = run;
  app.selected = null;
  app.busy = false;

  if (kind === 'map') {
    app.screen = 'map';
  } else if (kind === 'draft') {
    run.relics = ['venom-vial', 'whetstone'];
    app.draft = {
      cards: [makeCard('lantern-heart'), makeCard('crack-shell'), makeCard('pick-swing')],
      gold: 42,
      healed: 0,
      relicId: 'ember-charm',
      boss: false,
    };
    app.screen = 'draft';
  } else if (kind === 'boss') {
    padDeck(run, 20);
    run.hp = 38;
    run.posKey = 'boss';
    run.visited.add('boss');
    run.stats.maxRow = 7;
    const combat = arrangeCombat(run, ['salt-king'],
      [['furnace-breath'], ['twin-flames', true], ['venom-lamp'], ['ash-veil'], ['salt-ward', true]],
      { draw: 9, discard: 4, exhaust: 2 });
    const king = combat.enemies[0];
    king.hp = 96;
    king.poison = 4;
    king.strength = 2;
    king.moveIdx = 2; // ATTACK 9x3
    combat.turn = 5;
    combat.energy = 3;
    combat.playerBlock = 11;
    combat.powers.venomEdge = 1;
    combat.log = ['The Salt King cracks — and rages.', '— Turn 5 —'];
    app.combat = combat;
    app.combatKind = 'boss';
    app.screen = 'combat';
  } else {
    // cover: a mid-fight against a golem and a lamp eater
    const combat = arrangeCombat(run, ['crystal-golem', 'lamp-eater'],
      [['salt-storm'], ['twin-flames', true], ['venom-lamp'], ['brace'], ['grave-salt']],
      { draw: 8, discard: 5, exhaust: 1 });
    const [golem, eater] = combat.enemies;
    golem.hp = 31;
    golem.poison = 5;
    golem.vuln = 1;
    golem.moveIdx = 2; // ATTACK 12
    eater.hp = 22;
    eater.strength = 2;
    eater.moveIdx = 1; // BUFF +2 STR
    combat.turn = 3;
    combat.energy = 2;
    combat.playerBlock = 8;
    combat.log = ['Played Crack the Shell.', 'Crystal Golem strikes.', '— Turn 3 —'];
    app.combat = combat;
    app.combatKind = 'battle';
    app.screen = 'combat';
  }
  render();
}

const shot = params.get('shot');
if (shot) setupShot(shot, Number(params.get('seed')) || 7);
else render();
