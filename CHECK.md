# CHECK — local verification of SALTBOUND

All checks run locally on 12 Dec 2026 before hand-in. Numbers are exact
outputs, not estimates.

## 1. Hand-in program (grader style)

- `MAKEFUN_OUTPUT_DIR=<empty dir> node main.ts` →
  `game/` (index.html, style.css, 9 modules under `src/`), `screenshots/`
  (4 JPGs), `dossier.json` (**733,795 bytes**, under the 1.5 MiB gate cap).
- Entry copied to a **read-only** folder, run as user **nobody** with
  **cwd=/** twice into two fresh output dirs:
  - `diff -r` between the two outputs: **identical** (byte for byte).
  - `dossier.json` sha256 both runs:
    `18a9c37b0877b13c89e370f9d0b5c2d753045e28f8cd8caa19dfede5c6a63c8b`
  - Output modes: every file **0644**, every directory **0755**
    (pinned with chmod; umask initially produced 0640/0750, fixed).
- `vendor/makefun-game.ts` diffed against the kit starter copy:
  **identical, unchanged**.
- `.makefun/freshness.json`: **287 bytes**, committed alone as the root
  commit `beacon-root: drand quicknet round 34762739`.
- `LICENSE` first line: `SPDX-License-Identifier: MIT`.
- README carries the 3 live badges with the competition slug segment.

## 2. Screenshots (real renders, headless Chrome, `?shot=…&seed=4`)

| File | Scene | Size | Dimensions |
|---|---|---|---|
| `1-cover.jpg` | Mid-fight: 5-card hand, 2/3 energy, 2 enemies, ATTACK 12 vs BUFF +2 STR intents, poison/vulnerable/block chips, piles 8/5/1 | 138,952 B | 1280×720 |
| `2-map.jpg` | Branching shaft map, visited path, 3 highlighted choices (Elite/Event/Battle), boss node | 94,577 B | 1280×720 |
| `3-draft.jpg` | Victory draft 1-of-3 (rare/uncommon/common) + relic banner | 96,136 B | 1280×720 |
| `4-boss.jpg` | Salt King at 96/128 HP, ATTACK 9×3 intent, full hand | 129,935 B | 1280×720 |

All four ≤ 256 KiB, long side 1280, short side 720. Each was viewed and
re-shot after fixes (card text overflow, boss intent clipped by the HUD,
map nodes overlapping vertically).

## 3. Playability

- **Logic simulation** (pure modules in Node, greedy bot, 300 full runs):
  first tuning won 19/300 — too hard. After softening enemy damage and
  boss HP 138→128: **won 38, died at boss 168, died earlier 94**.
  The bot drafts randomly, never shops and never uses events, so a human
  choosing synergies should do materially better; no run looped or hung.
- **Browser end-to-end** (headless Chrome via CDP, DOM clicks only,
  seed 4): title → map → battles/elite → drafts → rest → event → end
  screen in 133 driver steps; deck grew 10→14, 2 relics, **0 console
  errors**. The greedy click-bot died with 163 unspent gold, as expected.
- No network requests: all art is inline SVG, all sound is synthesized
  WebAudio, fonts are system stacks.

## Known limits

- Balance is bot-tuned, not human-playtested; boss may still be hard for
  a first-time player.
- Audio is code-verified only (headless run cannot listen); it starts on
  first click and has a mute toggle.
- Touch works through click targets, but the layout is a fixed 1280×720
  stage scaled to fit — small phones will see small text.
