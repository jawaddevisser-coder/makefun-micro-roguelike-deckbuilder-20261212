// map.js — the branching shaft map that structures a run.
// Seven rows of three rooms, then the Salt King's chamber alone at the
// top. Every room links upward to its neighbours, so each row is a real
// choice between fighting, gambling on an event, or spending gold.

export const MAP_ROWS = 7;
export const MAP_COLS = 3;

export const NODE_INFO = {
  battle: { label: 'Battle', hint: 'Fight for gold and a card draft' },
  elite: { label: 'Elite', hint: 'A harder fight — win a relic' },
  event: { label: 'Event', hint: 'Something glitters in the dark' },
  shop: { label: 'Shop', hint: 'Spend gold on cards and relics' },
  rest: { label: 'Rest', hint: 'Heal, or upgrade a card' },
  boss: { label: 'THE SALT KING', hint: 'End the descent, one way or another' },
};

function nodeKindFor(rng, row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return rng.chance(0.6) ? 'rest' : 'shop';
  const roll = rng.next();
  if (row >= 2 && roll < 0.16) return 'elite';
  if (roll < 0.34) return 'event';
  if (roll < 0.46) return 'shop';
  if (roll < 0.58) return 'rest';
  return 'battle';
}

// Nodes carry jittered x/y in a 1000x560 field for the map screen;
// edges list [fromKey, toKey] pairs render.js draws as shaft tunnels.
export function generateMap(rng) {
  const nodes = [];
  const byKey = {};
  for (let row = 0; row < MAP_ROWS; row++) {
    for (let col = 0; col < MAP_COLS; col++) {
      const node = {
        key: `${row}-${col}`,
        row,
        col,
        kind: nodeKindFor(rng, row),
        x: 270 + col * 230 + rng.int(-36, 36),
        y: 524 - row * 66 + rng.int(-7, 7),
        next: [],
      };
      nodes.push(node);
      byKey[node.key] = node;
    }
  }
  const boss = {
    key: 'boss', row: MAP_ROWS, col: 1, kind: 'boss',
    x: 500, y: 46, next: [],
  };
  nodes.push(boss);
  byKey[boss.key] = boss;

  for (const node of nodes) {
    if (node.kind === 'boss') continue;
    if (node.row === MAP_ROWS - 1) {
      node.next = ['boss'];
      continue;
    }
    const targets = [];
    for (let dc = -1; dc <= 1; dc++) {
      const col = node.col + dc;
      if (col < 0 || col >= MAP_COLS) continue;
      // Straight-up always links; diagonals link most of the time, which
      // keeps the shaft readable while still forcing route choices.
      if (dc === 0 || rng.chance(0.72)) targets.push(`${node.row + 1}-${col}`);
    }
    node.next = targets;
  }
  // Guarantee every room above row 0 can be reached from somewhere below.
  for (const node of nodes) {
    if (node.row === 0 || node.kind === 'boss') continue;
    const reachable = nodes.some((n) => n.next.includes(node.key));
    if (!reachable) {
      const below = byKey[`${node.row - 1}-${node.col}`];
      if (below && !below.next.includes(node.key)) below.next.push(node.key);
    }
  }
  return { nodes, byKey };
}

// Rooms the keeper may step into next: the whole first row at the start,
// then whatever the current room tunnels to.
export function availableNodes(map, posKey) {
  if (!posKey) return map.nodes.filter((n) => n.row === 0);
  const here = map.byKey[posKey];
  return here ? here.next.map((key) => map.byKey[key]) : [];
}
