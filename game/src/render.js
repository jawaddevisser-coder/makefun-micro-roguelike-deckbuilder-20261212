// render.js — every screen of SALTBOUND as HTML strings.
// main.js owns state and input; this file only draws. Clicks travel back
// through data-action / data-arg attributes, handled in one place.

import { cardDef, cardName, describeCard } from './cards.js';
import { intentLabel } from './enemies.js';
import { RELIC_DEFS } from './relics.js';
import { NODE_INFO, availableNodes } from './map.js';
import { cavernBackdrop, enemyFigure, glyph, keeperFigure } from './art.js';
import { isMuted } from './audio.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

const RARITY_LABEL = { starter: 'Starter', common: 'Common', uncommon: 'Uncommon', rare: 'Rare' };
const TYPE_GLYPH_COLOR = { attack: '#d94f3d', skill: '#2e7f7a', power: '#c9a24b' };

// One card face, used in hand, draft, shop and the deck overlay.
// opts: {action, arg, selected, affordable, size: 'hand'|'big'|'small'}
export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const size = opts.size || 'hand';
  const classes = ['card', `rarity-${def.rarity}`, `size-${size}`];
  if (opts.selected) classes.push('selected');
  if (opts.affordable === false) classes.push('unaffordable');
  const attrs = opts.action
    ? `data-action="${opts.action}" data-arg="${opts.arg ?? ''}" role="button" tabindex="0"`
    : '';
  const style = opts.style ? ` style="${opts.style}"` : '';
  return `<div class="${classes.join(' ')}" ${attrs}${style} title="${esc(def.flavor)}">
    <div class="card-cost ${opts.affordable === false ? 'cost-short' : ''}">${def.cost}</div>
    <div class="card-name">${esc(cardName(card))}</div>
    <div class="card-art">${glyph(def.art, size === 'big' ? 62 : 44, TYPE_GLYPH_COLOR[def.type])}</div>
    <div class="card-type">${RARITY_LABEL[def.rarity]} · ${def.type}${def.target === 'all' ? ' · ALL' : ''}</div>
    <div class="card-text">${describeCard(card)}</div>
    ${size === 'big' ? `<div class="card-flavor">${esc(def.flavor)}</div>` : ''}
  </div>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${hp} / ${maxHp}</span></div>`;
}

function statusChips(list) {
  const chips = list.filter(Boolean).map((c) =>
    `<span class="chip chip-${c.kind}">${glyph(c.icon, 14)} ${esc(c.text)}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function enemyChips(enemy) {
  return statusChips([
    enemy.block > 0 && { kind: 'block', icon: 'shield', text: `Block ${enemy.block}` },
    enemy.poison > 0 && { kind: 'poison', icon: 'drop', text: `Poison ${enemy.poison}` },
    enemy.vuln > 0 && { kind: 'vuln', icon: 'crack', text: `Vulnerable ${enemy.vuln}` },
    enemy.weak > 0 && { kind: 'weak', icon: 'eye', text: `Weak ${enemy.weak}` },
    enemy.strength > 0 && { kind: 'buff', icon: 'up', text: `Strength +${enemy.strength}` },
  ]);
}

function playerChips(combat) {
  return statusChips([
    combat.playerBlock > 0 && { kind: 'block', icon: 'shield', text: `Block ${combat.playerBlock}` },
    combat.playerPoison > 0 && { kind: 'poison', icon: 'drop', text: `Poison ${combat.playerPoison}` },
    combat.playerVuln > 0 && { kind: 'vuln', icon: 'crack', text: `Vulnerable ${combat.playerVuln}` },
    combat.playerWeak > 0 && { kind: 'weak', icon: 'eye', text: `Weak ${combat.playerWeak}` },
    combat.powers.venomEdge > 0 && { kind: 'poison', icon: 'drop', text: 'Poisoned Edge' },
    combat.powers.lanternHeart > 0 && { kind: 'buff', icon: 'heart', text: 'Lantern Heart' },
    combat.powers.prism > 0 && { kind: 'block', icon: 'crystal', text: 'Crystal Prism' },
  ]);
}

const INTENT_WORD = { attack: 'ATTACK', defend: 'BLOCK', buff: 'BUFF', debuff: 'HEX' };

function intentBadge(enemy) {
  const intent = intentLabel(enemy);
  return `<div class="intent intent-${intent.kind}" title="This enemy will ${INTENT_WORD[intent.kind].toLowerCase()} next">
    ${glyph(intent.icon, 22)}<span class="intent-word">${INTENT_WORD[intent.kind]}</span>
    <span class="intent-num">${esc(intent.text)}</span></div>`;
}

// Top bar on every in-run screen: HP, gold, deck, floor, relics, buttons.
export function hudHtml(app) {
  const run = app.run;
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELIC_DEFS[id].name)} — ${esc(RELIC_DEFS[id].text)}">${glyph(RELIC_DEFS[id].art, 20, '#ffd98a')}</span>`
  ).join('');
  const floor = run.posKey === 'boss' ? 'THE SALT KING'
    : run.posKey ? `Depth ${run.map.byKey[run.posKey].row + 1} / 8` : 'The shaft mouth';
  return `<header class="hud">
    <div class="hud-brand">${glyph('lamp', 22, '#ff9a3c')} SALTBOUND</div>
    <div class="hud-stat" title="Health">${glyph('heart', 18, '#d94f3d')} ${run.hp} / ${run.maxHp}</div>
    <div class="hud-stat" title="Gold">${glyph('coin', 18, '#c9a24b')} ${run.gold}</div>
    <button class="hud-stat hud-btn" data-action="open-deck" title="View your deck (D)">${glyph('deck', 18, '#a8e6dd')} Deck ${run.deck.length}</button>
    <div class="hud-stat">${esc(floor)}</div>
    <div class="hud-relics">${relics || '<span class="hud-norelic">no relics yet</span>'}</div>
    <button class="hud-btn" data-action="open-map" title="View the shaft map (M)">${glyph('map', 18, '#a8e6dd')} Map</button>
    <button class="hud-btn" data-action="toggle-mute" title="Sound on/off">${isMuted() ? 'Sound off' : 'Sound on'}</button>
  </header>`;
}

export function combatHtml(app) {
  const { run, combat } = app;
  const selectedCard = app.selected !== null ? combat.hand[app.selected] : null;
  const needsTarget = selectedCard && cardDef(selectedCard).target === 'enemy';

  const enemies = combat.enemies.map((enemy) => {
    const dead = enemy.hp <= 0;
    const classes = ['fighter', 'enemy'];
    if (dead) classes.push('dead');
    if (needsTarget && !dead) classes.push('targetable');
    if (enemy.boss) classes.push('boss-fighter');
    return `<div class="${classes.join(' ')}" data-action="target" data-arg="${enemy.uid}"
        style="--fig:${enemy.size}px" title="${esc(enemy.name)}">
      ${dead ? '' : intentBadge(enemy)}
      <div class="figure-wrap">${enemyFigure(enemy.defId)}</div>
      <div class="nameplate">${esc(enemy.name)}${enemy.elite ? ' · ELITE' : ''}</div>
      ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
      ${enemyChips(enemy)}
    </div>`;
  }).join('');

  const hand = combat.hand.map((card, i) => {
    const def = cardDef(card);
    const mid = (combat.hand.length - 1) / 2;
    const tilt = (i - mid) * 4;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(card, {
      action: 'card', arg: i,
      selected: app.selected === i,
      affordable: def.cost <= combat.energy && !app.busy,
      style: `--tilt:${tilt}deg;--lift:${lift}px;z-index:${i + 1}`,
    });
  }).join('');

  const pile = (label, count, action) =>
    `<button class="pile" data-action="${action}" title="View ${label} pile">
       <span class="pile-count">${count}</span><span class="pile-label">${label}</span></button>`;

  const log = combat.log.slice(-3).map((line) => `<div>${esc(line)}</div>`).join('');

  return `<section class="screen combat-screen">
    <div class="arena">
      <div class="fighter player-fighter" style="--fig:218px">
        <div class="figure-wrap">${keeperFigure()}</div>
        <div class="nameplate">The Lantern Keeper</div>
        ${hpBar(run.hp, run.maxHp, 'player-hp')}
        ${playerChips(combat)}
      </div>
      <div class="enemies">${enemies}</div>
      <div class="combat-log">${log}</div>
      <div class="turn-chip">Turn ${combat.turn}</div>
    </div>
    <div class="combat-bottom">
      <div class="energy-orb" title="Energy: spend it on cards, refills each turn">
        <span class="energy-num">${combat.energy}<small>/${combat.maxEnergy + combat.powers.lanternHeart}</small></span>
        <span class="energy-label">ENERGY</span>
      </div>
      <div class="hand ${needsTarget ? 'aiming' : ''}">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="combat-side">
        <div class="piles">
          ${pile('Draw', combat.draw.length, 'open-draw')}
          ${pile('Discard', combat.discard.length, 'open-discard')}
          ${pile('Exhaust', combat.exhaust.length, 'open-exhaust')}
        </div>
        <button class="end-turn" data-action="end-turn" ${app.busy ? 'disabled' : ''}>
          ${app.busy ? 'Enemy turn…' : 'End Turn ▸'}</button>
      </div>
    </div>
    <div class="help-line">${needsTarget
      ? 'Choose a target — click an enemy (Esc to cancel)'
      : 'Click a card to play it · keys 1–9 select · E end turn · M map · D deck'}</div>
    <div class="fx-layer">${fxHtml(combat)}</div>
  </section>`;
}

// Floating combat numbers; main.js prunes them after their animation.
export function fxHtml(combat) {
  const now = Date.now();
  return combat.fx.map((fx) =>
    `<div class="fx fx-${fx.cls}" data-fx="${fx.id}" data-target="${fx.target}"
      style="animation-delay:-${Math.max(0, now - fx.born)}ms">${esc(fx.text)}</div>`
  ).join('');
}

const NODE_GLYPH = {
  battle: 'sword', elite: 'skull', event: 'question',
  shop: 'coin', rest: 'campfire', boss: 'crown',
};
const NODE_COLOR = {
  battle: '#e8e2cc', elite: '#d94f3d', event: '#a8e6dd',
  shop: '#c9a24b', rest: '#ff9a3c', boss: '#ffd98a',
};

export function mapHtml(app, readonly = false) {
  const { run } = app;
  const available = new Set(availableNodes(run.map, run.posKey).map((n) => n.key));
  const edges = [];
  for (const node of run.map.nodes) {
    for (const nextKey of node.next) {
      const next = run.map.byKey[nextKey];
      const walked = run.visited.has(node.key) && run.visited.has(nextKey);
      const open = node.key === run.posKey && available.has(nextKey);
      edges.push(`<line x1="${node.x}" y1="${node.y}" x2="${next.x}" y2="${next.y}"
        class="edge ${walked ? 'edge-walked' : ''} ${open ? 'edge-open' : ''}"/>`);
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const state = node.key === run.posKey ? 'current'
      : run.visited.has(node.key) ? 'visited'
      : available.has(node.key) ? 'available' : 'locked';
    const action = !readonly && state === 'available'
      ? `data-action="enter-node" data-arg="${node.key}" role="button" tabindex="0"` : '';
    return `<div class="map-node node-${node.kind} state-${state}" ${action}
        style="left:${node.x / 10}%;top:${(node.y / 560) * 100}%"
        title="${esc(NODE_INFO[node.kind].label)} — ${esc(NODE_INFO[node.kind].hint)}">
      <div class="node-disc">${glyph(NODE_GLYPH[node.kind], node.kind === 'boss' ? 34 : 24, NODE_COLOR[node.kind])}</div>
      <div class="node-label">${esc(NODE_INFO[node.kind].label)}</div>
    </div>`;
  }).join('');
  const legend = Object.keys(NODE_INFO).map((kind) =>
    `<span class="legend-item">${glyph(NODE_GLYPH[kind], 16, NODE_COLOR[kind])} ${esc(NODE_INFO[kind].label)}</span>`
  ).join('');
  return `<section class="screen map-screen">
    <h2 class="screen-title">The Shaft Down</h2>
    <p class="screen-sub">${readonly
      ? 'Your route so far — the lantern marks where you stand.'
      : 'Choose the next room. Every tunnel leads down to the Salt King.'}</p>
    <div class="map-field">
      <svg class="map-edges" viewBox="0 0 1000 560" preserveAspectRatio="none">${edges.join('')}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${legend}</div>
  </section>`;
}

export function draftHtml(app) {
  const draft = app.draft;
  const cards = draft.cards.map((card, i) =>
    cardHtml(card, { action: 'draft-pick', arg: i, size: 'big' })).join('');
  const relicBanner = draft.relicId
    ? `<div class="relic-banner">${glyph(RELIC_DEFS[draft.relicId].art, 30, '#ffd98a')}
         <div><b>Relic found: ${esc(RELIC_DEFS[draft.relicId].name)}</b>
         <span>${esc(RELIC_DEFS[draft.relicId].text)}</span></div></div>`
    : '';
  return `<section class="screen reward-screen">
    <h2 class="screen-title">${draft.boss ? 'The Salt King Shatters' : 'Victory'}</h2>
    <p class="screen-sub">You gather <b class="gold-text">${draft.gold} gold</b> from the salt.
      ${draft.healed ? `The Blood Ruby mends <b>${draft.healed} HP</b>.` : ''}
      Choose one card for your deck:</p>
    ${relicBanner}
    <div class="draft-row">${cards}</div>
    <button class="btn btn-ghost" data-action="draft-skip">Skip — take 8 gold instead</button>
  </section>`;
}

export function shopHtml(app) {
  const { run, shop } = app;
  const cards = shop.cards.map((slot, i) => `
    <div class="shop-slot ${slot.sold ? 'sold' : ''}">
      ${cardHtml(slot.card, { size: 'big' })}
      <button class="btn btn-buy" data-action="shop-card" data-arg="${i}"
        ${slot.sold || run.gold < slot.price ? 'disabled' : ''}>
        ${slot.sold ? 'Sold' : `${glyph('coin', 16, '#c9a24b')} ${slot.price} gold`}</button>
    </div>`).join('');
  const relicSlot = shop.relicId ? `
    <div class="shop-slot ${shop.relicSold ? 'sold' : ''}">
      <div class="relic-card">${glyph(RELIC_DEFS[shop.relicId].art, 54, '#ffd98a')}
        <div class="relic-card-name">${esc(RELIC_DEFS[shop.relicId].name)}</div>
        <div class="relic-card-text">${esc(RELIC_DEFS[shop.relicId].text)}</div></div>
      <button class="btn btn-buy" data-action="shop-relic"
        ${shop.relicSold || run.gold < shop.relicPrice ? 'disabled' : ''}>
        ${shop.relicSold ? 'Sold' : `${glyph('coin', 16, '#c9a24b')} ${shop.relicPrice} gold`}</button>
    </div>` : '';
  return `<section class="screen shop-screen">
    <h2 class="screen-title">The Salt Trader</h2>
    <p class="screen-sub">“Gold for goods, keeper. The King keeps the rest.”
      You carry <b class="gold-text">${run.gold} gold</b>.</p>
    <div class="shop-row">${cards}${relicSlot}</div>
    <div class="shop-services">
      <button class="btn" data-action="shop-heal" ${run.gold < 50 || run.hp >= run.maxHp ? 'disabled' : ''}>
        ${glyph('heart', 16, '#d94f3d')} Heal 25 HP — 50 gold</button>
      <button class="btn" data-action="shop-remove" ${run.gold < 75 || shop.removed ? 'disabled' : ''}>
        ${glyph('crack', 16, '#a8e6dd')} Remove a card — 75 gold</button>
      <button class="btn btn-primary" data-action="leave-room">Leave the shop ▸</button>
    </div>
  </section>`;
}

export function restHtml(app) {
  const { run } = app;
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<section class="screen rest-screen">
    <h2 class="screen-title">A Quiet Landing</h2>
    <p class="screen-sub">Your lantern steadies. The salt here is soft enough to sit on.
      HP <b>${run.hp} / ${run.maxHp}</b> — choose one:</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        ${glyph('campfire', 56, '#ff9a3c')}
        <span class="choice-name">Rest</span>
        <span class="choice-text">Heal ${healAmt} HP (30% of max).</span>
      </button>
      <button class="choice-card" data-action="rest-upgrade">
        ${glyph('pick', 56, '#a8e6dd')}
        <span class="choice-name">Sharpen</span>
        <span class="choice-text">Upgrade one card in your deck (+).</span>
      </button>
    </div>
  </section>`;
}

export function eventHtml(app) {
  const { event } = app;
  if (event.result) {
    return `<section class="screen event-screen">
      <h2 class="screen-title">${esc(event.def.title)}</h2>
      <p class="event-story">${esc(event.result)}</p>
      <button class="btn btn-primary" data-action="leave-room">Press on ▸</button>
    </section>`;
  }
  const choices = event.def.choices.map((choice, i) => `
    <button class="choice-card wide" data-action="event-choice" data-arg="${i}"
      ${choice.disabled && choice.disabled(app.run) ? 'disabled' : ''}>
      <span class="choice-name">${esc(choice.label)}</span>
      <span class="choice-text">${esc(choice.hint)}</span>
    </button>`).join('');
  return `<section class="screen event-screen">
    <h2 class="screen-title">${esc(event.def.title)}</h2>
    <p class="event-story">${esc(event.def.story)}</p>
    <div class="choice-row column">${choices}</div>
  </section>`;
}

export function titleHtml(app) {
  return `<section class="screen title-screen">
    <div class="title-figures">
      <div class="title-keeper">${keeperFigure()}</div>
      <div class="title-center">
        <div class="title-kicker">A ROGUELIKE DECKBUILDER IN A SALT MINE</div>
        <h1 class="game-title">SALTBOUND</h1>
        <p class="title-sub">You are the lantern keeper. Eight depths of salt, brine and
          old kings stand between your light and the bottom of the world.
          Build a deck. Read every intent. Come back up — or don't.</p>
        <button class="btn btn-primary btn-big" data-action="start-run">Begin the Descent ▸</button>
        <div class="title-seed">Run seed ${app.seed} · every descent is different</div>
      </div>
      <div class="title-king">${enemyFigure('salt-king')}</div>
    </div>
    <div class="howto">
      <div class="howto-col"><h3>${glyph('deck', 18, '#a8e6dd')} Build</h3>
        <p>Win fights, draft 1 of 3 cards. Poison, Exhaust and Block synergies
        compound — Grave Salt feeds on poison, Ash Requiem on what you burned.</p></div>
      <div class="howto-col"><h3>${glyph('sword', 18, '#d94f3d')} Read intents</h3>
        <p>Every enemy telegraphs its next move. Spend 3 energy a turn on
        damage, Block and hexes — Block fades when your next turn begins.</p></div>
      <div class="howto-col"><h3>${glyph('map', 18, '#c9a24b')} Choose the shaft</h3>
        <p>Branching rooms: battles, elites with relics, events, a trader,
        quiet landings — and the Salt King waiting at the bottom.</p></div>
    </div>
  </section>`;
}

export function endHtml(app) {
  const { run, end } = app;
  const rows = end.rows.map(([label, value]) =>
    `<div class="score-row"><span>${esc(label)}</span><b>${value}</b></div>`).join('');
  return `<section class="screen end-screen">
    <div class="end-figure">${end.won ? keeperFigure() : enemyFigure('salt-king')}</div>
    <h2 class="screen-title ${end.won ? 'win-title' : 'lose-title'}">
      ${end.won ? 'The Light Comes Back Up' : 'The Lantern Goes Out'}</h2>
    <p class="screen-sub">${end.won
      ? 'The Salt King is gravel and memory. You climb toward a sky you almost forgot.'
      : `The mine keeps another keeper, ${end.depth} depths down. The salt is patient.`}</p>
    <div class="score-box">${rows}
      <div class="score-row score-total"><span>Final score</span><b>${end.score}</b></div>
    </div>
    <p class="screen-sub">Deck of ${run.deck.length} cards · ${run.relics.length} relics · seed ${run.seed}</p>
    <button class="btn btn-primary btn-big" data-action="start-run">New Descent ▸</button>
  </section>`;
}

// Deck / pile overlay. mode: 'view' | 'upgrade' | 'remove'.
export function overlayHtml(app) {
  if (!app.overlay) return '';
  if (app.overlay === 'map') {
    return `<div class="overlay"><div class="overlay-panel overlay-map">
      ${mapHtml(app, true)}
      <button class="btn btn-primary" data-action="close-overlay">Close (Esc)</button>
    </div></div>`;
  }
  const mode = app.overlayMode || 'view';
  let cards = app.run.deck;
  let title = `Your Deck — ${cards.length} cards`;
  if (app.overlay === 'draw') { cards = app.combat.draw; title = `Draw Pile — ${cards.length} cards`; }
  if (app.overlay === 'discard') { cards = app.combat.discard; title = `Discard Pile — ${cards.length} cards`; }
  if (app.overlay === 'exhaust') { cards = app.combat.exhaust; title = `Exhausted — ${cards.length} cards`; }
  if (mode === 'upgrade') title = 'Choose a card to upgrade (+)';
  if (mode === 'remove') title = 'Choose a card to remove forever';
  const sorted = cards.slice().sort((a, b) => cardName(a).localeCompare(cardName(b)));
  const grid = sorted.map((card) => {
    const deckIndex = app.run.deck.indexOf(card);
    const actionable = (mode === 'upgrade' && !card.up) || mode === 'remove';
    return cardHtml(card, {
      size: 'small',
      action: actionable ? `overlay-${mode}` : null,
      arg: deckIndex,
      affordable: mode === 'upgrade' && card.up ? false : true,
    });
  }).join('');
  return `<div class="overlay"><div class="overlay-panel">
    <h3 class="overlay-title">${esc(title)}</h3>
    <div class="deck-grid">${grid || '<p class="screen-sub">Nothing here.</p>'}</div>
    <button class="btn btn-primary" data-action="close-overlay">${mode === 'view' ? 'Close (Esc)' : 'Cancel'}</button>
  </div></div>`;
}

export function renderApp(app) {
  let screen = '';
  switch (app.screen) {
    case 'title': screen = titleHtml(app); break;
    case 'map': screen = mapHtml(app); break;
    case 'combat': screen = combatHtml(app); break;
    case 'draft': screen = draftHtml(app); break;
    case 'shop': screen = shopHtml(app); break;
    case 'rest': screen = restHtml(app); break;
    case 'event': screen = eventHtml(app); break;
    case 'end': screen = endHtml(app); break;
    default: screen = titleHtml(app);
  }
  const hud = app.screen === 'title' || app.screen === 'end' ? '' : hudHtml(app);
  return `${cavernBackdrop()}${hud}<main class="stage-main">${screen}</main>${overlayHtml(app)}`;
}
