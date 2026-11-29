# Agenda

Open work items for **Threadily**. When an item ships, move it to `agenda_completed.md` with its original prompt.
Work top to bottom — items are ordered by dependency.

---

## Session rules

Sessions working from this agenda are allowed to:

- **Commit, or commit and push**, to this repo without asking each time.
  - Use one commit per finished agenda item, or per logical sub-step.
  - Never force-push.
  - Never skip hooks.
- **Run the app and play it to test.** Drive the web build in a browser (`npm start`, then Playwright or Claude in Chrome) and actually play puzzles:
  - place tiles
  - lock in right and wrong guesses
  - lose hearts
  - win
  - check that coins and progress persist
- For on-phone checks, build and install with `debug_android_wireless.ps1` / `.sh` (ported from Trivily), then ask Brian to look at it on his phone.
- **Before marking an item done:** run `npm run build`, `npm test`, and `npm run lint`, and play through the affected flow.

Brian runs these outside the session; the session gives him step-by-step instructions instead:
- store-console setup (Play Console, App Store Connect, AdMob, RevenueCat)
- account / credential work
- art generation in ChatGPT

---

## App identity

| Field | Value |
|---|---|
| App name (home screen / `appName`) | `Threadily` |
| Store listing name | `Threadily: Word Groups` (App Store + Google Play) |
| Package / bundle id (`appId`) | `com.bigsimple.threadily` |
| localStorage key prefix | `bsd.thr.*` (Trivily uses `bsd.trv.*`, Decryptly `bsd.dcy.*`) |
| CSS prefix for new classes | `thr-` (keep inherited `dly-` / `trv-` classes where they already exist) |
| Marketing / privacy | `bigsimple.dev/games/threadily/privacy`, plus a game card on `bigsimple.dev` (see #9) |
| Stack | Ionic 8 + latest Angular (Trivily is on 22), standalone components, Signals, zoneless, `@if/@for/@switch`, Capacitor 8 for iOS/Android. Fully client-side, no backend. |
| Source to port from | `../trivily` (closest sibling: energy, events, trinkets). `../decodergame/decryptly` for anything Trivily dropped. |
| Marketing site repo | `C:\Users\bhine\source\repos\apex_apps\bigsimplesite\bigsimpledev` |

**Naming rule:** never use the word "Connections" in the store title, subtitle, or in-app copy (NYT trademark). "Word Groups", "group puzzle", and "find the thread" are fine.

---

## Game spec (locked)

- **Puzzle:** the player gets **X tiles** and **Y named categories** and sorts every tile into its category.
  Example: 4 categories (Texas, Ohio, Florida, Arizona), 16 tiles (cities, landmarks, parks, teams…).
- **Categories are shown up front.** The challenge is **wordplay**: tiles with a dual meaning that look like they fit more than one category.
- **Lock in:** the player fills a category's slots and taps **Lock In**.
  - **Correct:** the category locks and its tiles freeze.
  - **Wrong:** −1 heart and the tiles return to the pool.
  - **"One away" feedback** (like NYT): when exactly one tile is wrong, show a "One away…" toast. It still costs the heart.
- **Hearts:** 3 per attempt. At 0 the puzzle fails.
  - **Refill only by rewarded ad:** 1 ad = **+3 hearts**, board state kept.
  - **No energy-for-hearts continue** (differs from Trivily).
  - No cap on heart ads per attempt.
- **Energy:**
  - `ENERGY_MAX = 120`
  - `ENERGY_PER_GAME = 10` (12 puzzles banked)
  - Passive refill **1 energy / 6 min** (10/hour, Trivily rate)
  - Rewarded ad = **+5 energy**, capped at **5 ads per day** (resets at local midnight)
- **Hint (coin sink):** auto-places one correct tile into its category.
- **All puzzles unlocked from the start.** Every puzzle shows a **difficulty rating** (see #6).
- **1,000+ puzzles.**
- **Coins, gacha, and trinkets** carry over from Trivily.
- **Trinket art style: Threadily style.** Crochet / amigurumi / felt plush with visible stitches and yarn texture. Decryptly = emoji, Trivily = claymation, Threadily = yarn.

---

## #9b — Brian: store/console setup + OK the site edits

- [x] Brian: follow `MONETIZATION_INSTRUCTIONS.md` Parts 1–4 (AdMob, IAP, RevenueCat, Small Business check) and paste the ids where it says.
- [x] Brian: say "go" on the bigsimple.dev edits (Part 5). A session then copies `site-drafts/games/threadily/privacy.html`, adds the game card, footer, legal, and sitemap entries, and commits in the site repo. Brian deploys.

---

## #15 — Daily puzzle + share results

**Goal:** organic growth. Everyone gets the same puzzle each day; a one-tap spoiler-free result card gets shared to group chats and socials. Same design in Trivily (#8) and Decryptly (#8): keep the share format and streak rules consistent across the three.

### Daily puzzle

- [x] **`DailyService`** (`src/app/services/daily.service.ts`).
  - `dayNumber()` = whole days since `DAILY_EPOCH` (new const in `constants.ts`, set to the day this ships = Daily #1).
  - Compute from the **local** calendar date: build `Date.UTC(y, m, d)` from local Y/M/D, so DST never skips or repeats a day. New puzzle at local midnight, like Wordle.
- [x] **Schedule file** `src/assets/daily/schedule.json`: an array of puzzle ids; index `dayNumber - 1` is that day's puzzle.
  - Generated by a new `scripts/build-daily.mjs` (add an `npm run daily` script). Fixed-seed shuffle of main-pack ids only. **Never event packs** (> `MAX_PACK`).
  - **Append-only:** the script keeps existing entries and only appends, so past dailies never change. Cover at least 3 years (1,095 days).
  - Difficulty ramp by weekday: Mon/Tue 1–2★, Wed/Thu 3★, Fri–Sun 4–5★. Fall back to any rating when a bucket runs dry.
  - Past the end of the file: wrap with modulo and `console.warn`.
- [x] **Rules.**
  - Daily is **free**: no energy cost.
  - Normal hearts. Hints are allowed. A rewarded-ad heart refill is allowed, but it is recorded and shows in the share.
  - Solving the daily also marks that puzzle id solved and pays normal coins plus `DAILY_BONUS_COINS`.
- [x] **Persisted state** (`LOCAL_STORAGE_KEYS`, `bsd.thr.daily*`):
  - Per-day result `{ day, status: 'won' | 'lost', attempts: ('hit' | 'oneAway' | 'miss')[], heartsLeft, hints, adContinues }`. Keep the last 60 days.
  - `streakCurrent`, `streakBest`, `lastDailyWon`.
- [x] **Streak.**
  - Win today when `lastDailyWon` is yesterday → +1. Otherwise it resets to 1.
  - A loss, or a missed day, resets it to 0. Missing a day is computed lazily on boot.
  - Milestone coins at 3 / 7 / 30 / 100 days (`DAILY_STREAK_REWARDS` in constants).
- [x] **Home: Daily card** at the top of home, above Continue. It shows:
  - `Daily #N`
  - 🔥 streak
  - the state: **Play**, or ✓ with a **Share** button plus a countdown to the next puzzle
- [x] **Route `daily`**: reuses `GameComponent` in daily mode, with no new board code. After the daily is finished, opening it again shows the result screen, not a replay.

### Share

- [x] Add `@capacitor/share` (`npm i @capacitor/share && npx cap sync`).
- [x] **`ShareService.shareText(text)`**:
  - **Native:** `Share.share({ text })`.
  - **Web:** `navigator.share` if present. Otherwise copy to the clipboard and show a "Copied!" toast.
- [x] **Format.** No tile words or category names: zero spoilers. One square per Lock In attempt: 🟩 correct, 🟨 one away, 🟥 wrong. Free "Already guessed" resubmits are not recorded.
  ```
  Threadily Daily #42 🧵
  🟩🟨🟩🟥🟩
  ❤️❤️🖤 · 💡1
  bigsimple.dev/games/threadily
  ```
  - Lost → the hearts line reads `✖ 3 misses`.
  - An ad continue appends ` · +❤️`.
  - Text only. Image share cards are a later item.
- [x] The win screen of **normal** puzzles also gets a Share button. Same format, header `Threadily #<id> ★★★` (the authored rating).
- [x] Link target: `bigsimple.dev/games/threadily`. Landing page live on the site (2026-11-14).

### Daily reminder (optional sub-step)

- [ ] `@capacitor/local-notifications`, **opt-in**.
  - Ask permission only after the player's **first daily win**: "Remind me tomorrow?"
  - Settings toggle and reminder time (default 9:00 local). One repeating notification: "Today's Threadily is ready 🧵". Cancel it when toggled off.
  - iOS: no extra entitlement. Android 13+: `POST_NOTIFICATIONS` runtime permission.

### Status (2026-11-07)

- Shipped in code: daily, schedule (1,095 days from `DAILY_EPOCH` 2026-11-07), share, home card. **Before release:** set `DAILY_EPOCH` to launch day, delete `src/assets/daily/schedule.json`, run `npm run daily`.
- Open: daily reminder (optional). Site landing page is live (2026-11-14).

### Done when

- [x] Unit tests:
  - `dayNumber()` across a DST boundary and at midnight
  - streak transitions (win/win, win/skip/win, loss)
  - share text for won, lost, hint and ad-continue cases
  - the schedule script stays append-only (re-running it does not change existing indexes)
- [x] Play it in the browser:
  - Play the daily. Fake the clock forward a day (override `Date` in devtools) and check that the streak increments, then skip a day and check that it resets.
  - Share copies the right text.
  - The Home card states are all correct.
- [x] `npm run build`, `npm test`, `npm run lint` pass. One commit per sub-section.

---

## Decisions log

| Topic | Decision |
|---|---|
| Trinket style | Threadily yarn style: crochet / amigurumi / felt |
| Trinket count | 12 sets × 12 = 144, emoji placeholders first |
| One-away feedback | Yes, NYT-style |
| Passive energy refill | 1 / 6 min |
| Hint | Auto-place one correct tile, 25 coins |
| Unlocks | All puzzles open from the start |
| Difficulty | Authored 1–5★: size sets the floor, wordplay raises it; 100+ small-but-hard puzzles |
| Heart ads | +3 hearts per ad, no cap |
| Grid max | **5×4**, confirmed on Brian's phone (#2b). Tiles ≤ 12 chars |
| Logo | Brian generates in ChatGPT with the #3 prompt; session builds the SVG |
| Ads / IAP | Same as Trivily / Decryptly. Step-by-step + site marketing doc in #9 |
| Session permissions | Commit, or commit + push; run and play the app |


---

## #16 — Demo mode for marketing videos

For the automated video generator in the bigsimplesite repo
(`marketing/automation`, marketing agenda D.9.1). The runner writes
`src/assets/demo/scenario.json`, runs `npm run build:demo`, and records the
iOS Simulator while `DemoService` plays by itself. The contract (scenario
format and the `DEMO_*` console lines) is in that folder's README. Ported from
Decryptly's agenda #9.

### Done (2026-11-18)

- [x] `src/environments/environment.demo.ts` (`demo: true`); `demo: false` in the
      prod and dev files. `demo` configuration in `angular.json` and
      `npm run build:demo`. Production builds ignore `src/assets/demo/**`; the
      folder is gitignored.
- [x] `DemoService` (`src/app/services/demo.service.ts`): seeds ad-free, tutorial
      seen, coins and theme; opens `/play/:pack/:index`; solves by tapping a row,
      its tiles, then Lock In (`tapCategory` / `tapPoolTile` / `lock`). Optional
      scripted mistake (e.g. a herring → "One away…"). Touch dots;
      `DEMO_PUZZLE` / `DEMO_START` / `DEMO_DONE` / `DEMO_ERROR`. Random mode: an
      unplayed 12- or 16-tile board without a `warning`, no planned mistake.
- [x] Demo build: no splash, no `AdService.init()`, no RevenueCat.
- [x] `SceneDelegate.swift` skips the ATT prompt on `-bsdDemoSkipATT`, inside
      `#if targetEnvironment(simulator)` only.
- [x] Checked: `ng lint` clean, full Karma suite 136/136 (incl.
      `demo.service.spec.ts`), demo + production builds; played in headless
      Chrome at 440×956 (random solve 9.8 s; pack 1 #24 with the Chain
      herring as a planned "One away…" 15.6 s).

### Still to do

- [x] First real Simulator run from the runner; tune `cropY` in its config.

---

## #17 — Deeper dive: tile definitions, wordplay highlights, review board

**Status:** All done except one box (2026-11-29). Every tile in all 23 packs has a def; build, 150 tests and lint clean; review board, def cards and highlights browser-checked when built and again on 11 puzzles (158 cards, 148 highlights) at 375px. **Blocked:** `DEFS_REQUIRED` stays `false` until Brian swaps the 8 broken wordplay tiles listed at the top of `content-review/puzzle-issues.md`, which are its only errors. Then flip it and move this item.

Covers **every** puzzle: packs 1–20 (2,000 puzzles) **and** event packs 101 Halloween, 102 Thanksgiving, 103 Christmas (20 each). That's ~27,900 tiles, about 13,500 distinct words. Future event packs ship with their defs file.

### A. Content: one entry per tile, in context

Every tile gets a short explanation **in the sense its category uses**. For example, "Rangers" under *Texas* is the MLB team, not park rangers.

- **Normal tile:** a plain definition or identification, ≤ 110 characters.
  - *"Pancake: A flat, round cake of batter cooked on a griddle."*
  - *"Rangers: Texas's MLB team, based in Arlington."*
- **Wordplay tile:** names, matched case-insensitive, that start with `Hides`, `Reversed`, `Anagram`, `Sounds like`, or `Letters in`, contain ` + `, or end in `+ word`, and similar riddle categories.
  - The entry explains the trick.
  - Wherever the answer is a substring, it **marks** that part so the board can highlight it.

**Source files.** Entries live in new source files `content/defs/packNN.txt`. One block per puzzle, in the same order as `content/packNN.txt`. The puzzle files themselves are **not touched**.

```text
# Pack 1 definitions. Blocks follow content/pack01.txt order; the @ line repeats id + title as a check.
@ 1 | Breakfast or Dessert
Pancake: A flat, round cake of batter cooked on a griddle.
Waffle: A crisp batter cake baked in a grid-patterned iron.
...

@ 214 | Hidden in Plain Sight
Shindig: [Shin]dig | A lively party. Hides SHIN.
Shine: [Shin]e | SHIN + E.
Pigtail: [Pig][tail] | PIG + TAIL. A braid of hair.
Earth: Anagram of HEART. Also our home planet.
Knows: Sounds like NOSE.
```

**Syntax:**
- `Tile: text` is a plain entry.
- `Tile: <marked> | text` is a marked entry. `<marked>` is the tile spelled out with `[ ]` around each highlighted part. With the brackets removed, it must equal the tile exactly. More than one `[ ]` is allowed, e.g. `[Pig][tail]`.

**Writing rules:**
- Plain, family-friendly language, no emoji.
- Proper nouns are identified neutrally. For `warning=` puzzles, stick to public facts.
- Never start an entry with the tile word itself.
- Anagram notes name the source word in CAPS. Reversed notes name the reversed word in CAPS. Hidden and `+` categories mark the hidden part.

### B. Build + validate

`build-puzzles.mjs` reads `content/defs/packNN.txt` when it's present. It merges each block into the matching puzzle as:

```jsonc
"defs": { "Shindig": { "text": "A lively party. Hides SHIN.", "mark": [[0, 4]] }, "Pancake": { "text": "..." } }
```

`mark` holds `[start, end)` index pairs into the tile string.

Extend `validate-puzzles.mjs`. A missing defs file is a warning, so packs can land one at a time; it becomes an error in the merge step below.

Errors:
- the `@` id or title doesn't match the puzzle
- a def names a tile the puzzle doesn't have, or a tile is missing a def
- a duplicate tile entry
- the `[ ]`-stripped spelling ≠ the tile
- an empty or over-length `text`
- a wordplay-pattern category tile with no `mark` where the pattern demands one (`Hides` / ` + ` / `+ word`)
- an `Anagram` note whose CAPS word isn't a true anagram of the tile
- a `Reversed` note whose CAPS word isn't the tile reversed

Warnings:
- the same word with different text under the same category name across puzzles (check for consistency)

### C. UI: tap a tile for its meaning

**When a tile is tappable.** Only these tiles respond, and nothing else changes:
1. tiles in a **locked** (correctly solved) category
2. tiles **pinned by a hint** (`category.pinned`)

They respond only when that tile has a `defs` entry. They get a subtle affordance, a dotted underline or small ⓘ dot, so players learn they can tap.

A tap shows a **def card** using the `thr-modal` style:
- the tile word in large type, with marked ranges highlighted in that category's tone color (`thr-tone-{ci}`)
- the category name
- the `text`
- an OK button

It must call `stopPropagation`, so locked-category tap handling and the pinned-tile no-op don't fire.

**Every other tile behaves exactly as today.** That covers pool tiles, unlocked placed tiles, and the wrong-flash. Tapping still places or returns them, and no def opens. This keeps defs from leaking answers.

### D. UI: review the board after winning

The **win** modal (non-daily) gets a **Review board** button.

- It closes the modal and leaves the fully locked board on screen. Every tile is now tappable for its def.
- A bottom action bar (`thr-review-bar`) holds **Next puzzle / Share / Pack**. These are the same handlers and labels as the modal: practice → Home and no Share; event → the event name.
- The bar sits above the safe area and doesn't cover the last category row. Add bottom padding to the content while reviewing.

The **daily won** result gets the same Review board button. Its bar shows **Share / Home**.
- Reopening a solved daily shows the result modal first, as today, then Review board.
- A **lost** daily gets no review, so the answers aren't revealed.

Header buttons (hint, back) stay disabled during review, as after a win today. Back leaves without the confirm.

### E. Tests

- `board.spec.ts` / `game.component.spec.ts`:
  - tap eligibility (locked yes, pinned yes, pool no, unlocked placed no, no-def no)
  - the def card shows the marks
  - Review board hides the modal and shows the bar
  - the bar's buttons call `nextPuzzle` / `share` / `backToPack` (daily: `share` / `goHome`)
  - lost daily has no Review button
- `scripts/*.test.mjs`:
  - move the defs parser + mark checks into a small `scripts/defs.mjs` that `build-puzzles.mjs` imports
  - test parsing, bracket stripping, mark offsets, the anagram check, and the reversed check
- Update `CLAUDE.md` ("Game data" + "Authoring") and `PUZZLES.md` (defs format and rules).

### Parallel plan (orchestrated, one approach)

1. **Code (one agent, serial):** B + C + D + E. Build `content/defs/pack01.txt` puzzles 1–10 by hand as the fixture.
   - Commit, so every content shard copies one finished example.
2. **Content shards** (parallel, Sonnet or better, not Haiku):
   - one per pack: `pack01`…`pack20`, plus one shard for `101`–`103`. 21 shards, run in waves of ~7.
   - Each shard writes **only** its own `content/defs/packNN.txt`, so there are no shared files.
   - It runs `node build-puzzles.mjs NN && node validate-puzzles.mjs`.
   - It reports counts and any puzzle that looks ambiguous, i.e. a tile that genuinely fits two categories. That goes in `content-review/puzzle-issues.md`. The puzzle file is not edited.
3. **Merge:**
   - Raise missing-defs to an error.
   - Run `npm run puzzles`.
   - Confirm `git diff --stat content/pack*.txt` is empty.

### Done when

- [ ] `content/defs/` covers all 23 packs; every tile has an entry; `npm run puzzles` clean with missing defs as an error
- [x] No changes to `content/packNN.txt` or puzzle ids/order
- [x] Only locked or hint-pinned tiles open a def card; marks highlight correctly; pool/unlocked tiles behave as before
- [x] Review board works from the win modal (normal, practice, event) and the daily-won result; the bar's buttons work; lost daily has no review
- [x] `npm run build`, `npm test`, `npm run lint` clean
- [x] **Browser checks** (`npm start` + Claude in Chrome, ~440×956):
  - [x] **Plain puzzle** (pack 1 #1): lock a category, tap its tiles, confirm pool tiles don't open defs.
  - [x] **Wordplay puzzle**, both kinds:
    - one with a `Body part + a letter` / `Hides a body part` category: the highlight shows SHIN in "Shine"
    - one `Anagram` category
  - [x] **Hint:** buy a hint, tap the pinned tile before its category is locked.
  - [x] **Win, then Review board:** tap tiles, then Next / Share / Pack from the bar.
  - [x] **Event puzzle** (pack 103, window widened temporarily then restored).
  - [x] **Daily:** won → Review board; lost → no review.
- [x] `CLAUDE.md` + `PUZZLES.md` updated

---

## #18 — Verify the #17 content

**Status:** Verify done (2026-11-29): 27,908 tiles checked, 178 defs changed, 2,531 aligned across packs (`defs-alignment.tsv`, consistency warnings 2,221 → 0); `content-review/puzzle-issues.md` has 96 entries with "Fix first" tables. Waiting on Brian's review.

Second pass over every entry in `content/defs/`, packs 1–20 and event packs 101–103. Runs after #17 is merged.

- **Cross-review:** each shard is checked by a different agent than wrote it. Same 21 shards as #17. Sonnet or better.
- **Check each entry for:**
  1. **Right sense.** The def matches the meaning the category uses, not the herring's meaning ("Bass" under *Fish* is the fish, not the instrument).
  2. **Accuracy.** Proper nouns (teams, cities, people, brands) are correctly identified, and facts are current.
  3. **Wordplay is right:**
     - marks sit on the exact hidden or added part (SHIN in "Shindig", not "Shind")
     - anagram and reversed words are real
     - sounds-like pairs are genuine homophones in common US speech
  4. **Rules:** ≤ 110 characters, plain, family-friendly, doesn't start with the tile word, neutral on `warning=` puzzles.
  5. **Consistency.** Act on the validator's "same word, same category name, different text" warnings: align them unless the difference is deliberate.
- **Fix in place:** only `content/defs/packNN.txt`. Then run `node build-puzzles.mjs NN && node validate-puzzles.mjs`.
- **Log every change** in `content-review/defs-<shard>.md`: puzzle id / tile, old, new, one-line reason.
  - Puzzles where a tile truly fits two categories go to `content-review/puzzle-issues.md` with a proposed fix. Don't edit the puzzle.
- **Browser spot-check:** per shard, open 2 changed puzzles, solve them, use Review board, and confirm the def cards and highlights render.

### Done when

- [x] All 21 shards reviewed; `content-review/defs-*.md` committed with a summary at the top (tiles checked / changed / flagged)
- [x] `content-review/puzzle-issues.md` lists any ambiguous-puzzle findings for Brian
- [x] `npm run puzzles` clean, no consistency warnings left unexplained; `npm run build`, `npm test` clean
- [x] Brian reviews the summary and `puzzle-issues.md`

---

## #19 — Fix the #18 puzzle findings, then require defs

Brian reviewed `content-review/puzzle-issues.md`, approved the proposed swaps, and approved fixing everything else (2026-11-29). The family-friendly items must be fixed.

- **Broken wordplay tiles:** swap the 8 tiles as proposed, with marked defs.
- **Everything else:** swap tiles, or rename categories, for the uncaught errors, double fits, weak homophones and obscure tiles.
  - Each new tile fits only its own category, is well known, and is 12 characters or fewer.
  - Each new tile gets a def; reuse the existing text when the same tile already sits under the same category name.
- **Verify on the web:** confirm any fact a fix relies on, with the URL logged.
- **Shards:** 3 (packs 1–7, 8–14, 15–20 + events); each logs to `content-review/fixes-<shard>.md`.
- **Then:** set `DEFS_REQUIRED = true` in `scripts/defs.mjs`, and close #17.

### Done when

- [ ] Every entry fixed; `fixes-*.md` committed
- [ ] `npm run puzzles` clean with `DEFS_REQUIRED = true`: 0 errors, 0 consistency warnings
- [ ] Browser spot-check of new wordplay marks and replaced tiles
- [ ] `npm run build`, `npm test`, `npm run lint` clean
