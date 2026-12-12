# STRATEGY — best-roguelike-deckbuilder-game-20261212-1600

## Competitor analysis (the gate before building)

- The competition runs **blind rounds**: no live rank or score is shown
  until results publish. At build time the leaderboard was empty and
  **4 submissions** were in, with **no readable interim leader** — there
  is no visible entry to out-build point by point.
- With a blind field, the only honest lever is the kit's own judging
  criteria. The judge compares entries pairwise from a contact sheet
  (one large cover screenshot, three small ones) plus a source outline.
  So the entry is built **screenshot-first**: every required element must
  be legible at thumbnail size, and the source tree must read as clearly
  named, single-purpose files.
- Conclusion of the gate: build, and build to the five criteria below
  rather than to a guessed competitor.

## How SALTBOUND answers the five criteria

1. **Completeness visible at a glance** — the cover screenshot is a real
   mid-fight state showing all five required elements at once: the deck
   (HUD count + draw/discard/exhaust piles), a five-card hand of mixed
   rarity, a large 2/3 energy orb, two enemies with different readable
   intents (ATTACK 12 vs BUFF +2 STR), poison/vulnerable/block chips —
   and the second screenshot is the branching room map ending in the
   boss node. HP, gold and three relics sit in the HUD of every shot.
2. **Fun / synergy depth** — 25 card types with real compounding lines:
   poison that ticks through Block, Grave Salt scaling per poison stack,
   Brine Crown doubling poison, Ash Requiem scaling per exhausted card,
   Kindle/Quick Hands exhaust engines, three build-around powers
   (Poisoned Edge, Lantern Heart, Crystal Prism), vulnerable/weak
   multipliers, multi-hit, and 8 passive relics. Draft 1-of-3 after
   every fight, elites pay relics, shop/rest/event rooms bend the run.
3. **Feel / polish** — cards fan, lift and glow on hover/selection;
   floating damage/poison/block numbers; breathing figures; pulsing
   available map nodes; screen transitions; synthesized WebAudio for
   plays, hits, blocks, heals and gold, with a mute toggle. Enemy turns
   are paced so intents visibly resolve.
4. **Look / originality** — one strong palette (ink-teal depths, salt
   cream, ember orange, brass), an original setting (a lantern keeper
   descending a salt mine to face the Salt King), hand-drawn inline-SVG
   figures for keeper, nine enemies and the boss, and original names
   throughout. No purple-gradient AI-slop, no emoji UI, no borrowed IP.
5. **File structure** — one named job per file: `cards.js`,
   `enemies.js`, `relics.js`, `map.js`, `combat.js`, `art.js`,
   `render.js`, `audio.js`, `rng.js`, `main.js`, each with a header
   comment stating its job. Card-face text is generated from the same
   numbers combat applies, so face and effect cannot disagree.

## Risks accepted

- Blind field: if a competitor ships a far deeper card pool, criterion 2
  could still lose; the counter is synergy density per card, not count.
- The game is DOM/SVG, not canvas — chosen so text (intents, card rules,
  status chips) stays crisp and readable in screenshots.
