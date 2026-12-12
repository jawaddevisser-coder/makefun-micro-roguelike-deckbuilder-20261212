# SALTBOUND — a roguelike deckbuilder in a salt mine

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jawaddevisser-coder/makefun-micro-roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jawaddevisser-coder/makefun-micro-roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

You are the lantern keeper. Eight depths of salt, brine and old kings stand
between your light and the bottom of the world. Build a deck, read every
enemy intent, and come back up — or don't.

Entered in the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## How to play

- **Descend the shaft map**: seven rows of branching rooms — battles, elites,
  events, a salt trader, quiet landings — then **THE SALT KING** at the bottom.
- **Fight with cards**: 3 energy a turn, a hand of five. Click a card to play
  it; single-target cards then ask you to click an enemy. Every enemy shows
  its **intent** (ATTACK 11, BLOCK, BUFF, HEX) before it acts, so each turn
  is a puzzle, not a guess.
- **Build synergies**: 25 card types across common / uncommon / rare.
  Poison ticks through Block; *Grave Salt* scales with the poison already on
  a target, *Ash Requiem* with every card you exhausted, *Brine Crown*
  doubles a poison stack. Draft 1 of 3 cards after every won fight.
- **Collect relics**: 8 passive treasures from elites, events and the shop —
  extra energy, opening Block, poisoned enemies, a sixth card, and more.
- **Survive**: HP, gold and deck persist between rooms. Rest to heal or
  upgrade a card (+), spend gold at the trader, gamble on events.
  Kill the King to win; hit 0 HP and the lantern goes out. Either way you
  get a score and a fresh descent with a new seed.

Keyboard: `1`–`9` select/play a card, `E` or `Enter` end turn, `M` map,
`D` deck, `Esc` cancel/close. Mouse and touch work throughout.

## How to run

No build step, no dependencies, no network requests — plain HTML/CSS/ES
modules under `game/`, all art inline SVG, all sound synthesized WebAudio.

```sh
node serve.ts          # then open http://localhost:8077
```

Any static file server pointed at `game/` works just as well.
Screenshot scenes: `?shot=cover|map|draft|boss&seed=4` renders a
representative mid-run state; `?seed=N` fixes a run's seed.

## Layout

| File | One job |
|---|---|
| `game/index.html` | The page shell |
| `game/style.css` | The ink-teal / salt / ember palette, cards, arena, map |
| `game/src/cards.js` | All 25 card definitions, rarity rolls, card-face text |
| `game/src/enemies.js` | Enemy roster, move patterns, intent badges, encounters |
| `game/src/relics.js` | The 8 passive relics |
| `game/src/map.js` | The branching shaft map generator |
| `game/src/combat.js` | Piles, energy, card effects, statuses, enemy turns |
| `game/src/art.js` | Every figure, glyph and the cavern backdrop (inline SVG) |
| `game/src/render.js` | Every screen as HTML: combat, map, draft, shop, rest, event |
| `game/src/audio.js` | Synthesized WebAudio blips, mutable |
| `game/src/rng.js` | Seeded RNG — a whole run is reproducible from its seed |
| `game/src/main.js` | Run state, screen flow, input, screenshot scenes |
| `main.ts` | Hands the entry in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Tiny static server for local play |

## License

MIT — see [LICENSE](LICENSE).
