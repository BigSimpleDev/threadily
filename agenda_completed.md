# Agenda — completed

Finished items moved from `agenda.md`, with their original prompts.

---

## #1 — Scaffold from Trivily

- [x] Copy `../trivily` into this repo. Exclude:
  - `node_modules`, `www`, `.git`, `android`, `ios`
  - Trivily theme JSON
  - Trivily trinket art + catalog, event art, `trinketart/`, `*art/` drop folders
- [x] `capacitor.config.ts`: `appId: 'com.bigsimple.threadily'`, `appName: 'Threadily'`.
- [x] `package.json`: `name: "threadily"`. Update Angular to the latest stable (`ng update @angular/core @angular/cli`) and confirm Ionic 8 / Capacitor 8 compatibility.
- [x] Swap every `LOCAL_STORAGE_KEYS` value to `bsd.thr.*`.
- [x] Strip trivia-only code:
  - question shuffle in `GameService.buildPlayable()`
  - the "remove 2 answers" hint
  - `ANSWERS_PER_QUESTION`, `QUESTIONS_PER_THEME`
  - the trivia `GameComponent` template
  - energy-continue constants
- [x] Remove the unused `folder/` scaffolding.
- [x] Keep these: `bump-version-android.sh`, `bump-version-ios.sh`, `debug_android_wireless.*`, `patches/`, the eslint config, and the Playwright devDependency.
- [x] Add `.gitignore` (node_modules, www, .angular, platform build outputs).
- [x] Write `CLAUDE.md` for Threadily, modeled on Trivily's (what the app is, commands, architecture, vocabulary, tuning, trinkets, conventions). Copy the **Session rules** above into it.
- [x] Create an empty `agenda_completed.md`.
- [x] Verify build / test / lint pass on the empty shell. Commit.

**Session notes (#1):**
- Angular 22.2.3 / CLI 22.2.2 (latest stable), Ionic 8.8.19 (Ionic 9 exists; stayed on 8 per spec), Capacitor 8.5.3. Lockfile regenerated.
- App is now **zoneless** (`provideZonelessChangeDetection()`); unit tests still load zone.js for `fakeAsync`.
- `npm test` now runs single-pass headless (`--watch=false --browsers=ChromeHeadless`).
- Removed trivia `group/`, `completed/`, `level/game`, unused `extensions.ts`, `common.service.ts`, `shapes.svg`.
- Event service/component removed for now; they get re-ported in #14 (gacha's event lock is a stub until then).
- `generate-event-trinkets.mjs` not copied; #4 adapts it from `../trivily` into `generate-trinkets.mjs`.
- Line endings normalized to LF.

---

## #2 — Board layout prototype (5×4 phone test) — do early

Find out what fits on a phone before writing 1,000 puzzles around a grid size.

- [x] Build a throwaway-quality but real `GameComponent` board with hardcoded sample puzzles at **2×4, 3×4, 4×4, and 5×4** (categories × tiles). Include at least two real 5×4 designs with long-ish tiles ("San Antonio", "Yellowstone").
- [x] Layout:
  - category rows (name + 4 slots) on top
  - shuffled tile pool below
  - hearts
  - Lock In
- [x] Interaction: tap-to-place (more reliable than drag on small phones).
- [x] Test at 360×640, 390×844, and 430×932 in the browser. Then install on Brian's phone via `debug_android_wireless` and have him try the 5×4.
- [x] Decide with Brian (record the answer here):
  - Does 5×4 fit without scrolling?
  - Max tile text length?
  - Font size?
  - Does the tile pool shrink as categories lock?
- [x] Set `MAX_CATEGORIES` and `TILE_MAX_CHARS` in `constants.ts` from the result.

**Session notes (#2) — provisional answers, pending Brian's phone check (see "#2b" in agenda.md):**
- **Does 5×4 fit without scrolling?** Yes in the browser at 360×640, 390×844, and 430×932 (measured: content scrollHeight == clientHeight at all three). Tile height scales `clamp(31px, 5.1vh, 46px)`.
- **Max tile text length:** 12 characters (`TILE_MAX_CHARS = 12`). "Jacksonville", "Downward Dog", "Grand Canyon" fit at 360px wide; "Downward Dog" wraps to two lines.
- **Font size:** tiles 14px / 800 weight; tiles over 9 characters drop to 11.5px.
- **Does the pool shrink?** Yes: the pool only shows unplaced tiles, so it shrinks as tiles are placed; locked rows stay in place (they fill with their yarn tone and a stitched border) rather than collapsing, so the board never jumps.
- `MAX_CATEGORIES = 5`, `TILES_PER_CATEGORY = 4`, `TILE_MAX_CHARS = 12` in `constants.ts`.
- Interaction shipped: tap tile → tap row, **or** tap a row to make it active → tap tiles to drop them straight in. Tap a placed tile to send it back. Lock In is a pill on the row header that appears only when the row is full.
- Board rules live in `src/app/game/board.ts` as pure functions (place / unplace / lockIn / hint / addHearts / isWon) with `board.spec.ts`.
- Layout-test boards: `src/app/game/samples.ts`, reachable from home → "Layout test (#2)" (route `play/0/<n>`).
- Bug fixed along the way: Ionic 8.8's `core.css` redefines `--ion-color-primary` on `:root`, and `global.scss` (which imports it) loaded *after* `variables.scss`, so the app rendered Ionic blue instead of indigo. `angular.json` now loads `variables.scss` last. **Trivily has the same style order and likely shows Ionic blue too.**
- Android platform added early (needed for the phone test): Gradle 9.5 / AGP 9.3.1 copied from Trivily, AdMob sample app id in the manifest, `AD_ID` permission. `assembleDebug` succeeds. AdService now uses Google's test ad units and PurchaseService stays unconfigured until real RevenueCat keys exist (#9).

---

## #3 — Logo & app icon

Brand family: **indigo rounded-square base, white heavy rounded sans glyph, gold / orange four-point sparkles.**
- Trivily = indigo gradient square + white "?" + gold and orange sparkles + faint hexagons.
- Decryptly = dark navy ground + two stacked indigo tiles + white "D" + "17".
- Threadily should read as the third sibling.

- [x] Brian generates the icon in ChatGPT with this prompt. Attach `../trivily/resources/icon.png` and `../decodergame/decryptly/resources/icon.png` as style references.

  > Create a 1024×1024 mobile app icon for a word-grouping puzzle game called "Threadily". It must match the attached two icons from the same app family exactly in style: flat vector, crisp geometric shapes, no 3D, no photo texture, no drop shadows except very subtle ones, bold and readable at small sizes.
  >
  > Background: full-bleed square in vibrant indigo with a very subtle diagonal gradient (#5B45F7 top-left to #4F3AF4 bottom-right). Do not draw rounded corners or a border; the OS applies the mask.
  >
  > Subject: a 2×2 grid of four rounded-square tiles, centered, filling about 60% of the canvas, with small even gaps. The top-left tile is solid white with a bold, heavy, rounded sans-serif capital "T" in indigo (#4F3AF4), in the same font weight as the white "?" and "D" in the references. The other three tiles are lighter translucent indigo (#7B6BFF at ~60% opacity).
  >
  > A single golden-yellow thread (#F5BE2E) weaves through all four tiles in a running stitch: it dips under and over each tile, so dashed stitch segments show on the tiles. It ends in a small silver sewing needle poking out at the upper right.
  >
  > Accents: one gold four-point sparkle (#F5BE2E) at the upper right and one smaller orange four-point sparkle (#F25C2E) at the lower left, the same shapes as in the Trivily reference. Optionally add two faint, low-opacity rounded tiles in the background, like Trivily's faint hexagons.
  >
  > No other text, no letters besides the single "T", no watermark.

- [x] A second ChatGPT prompt (same style) for the **Play feature graphic**, 1024×500:
  - the same tile + thread motif on the left
  - the wordmark "Threadily" in white heavy rounded sans on the right
  - a small subtitle "Word Groups"
  - indigo background
- [x] Session: trace or hand-build `src/assets/threadily-logo.svg` in the same SVG style as `trivily-logo.svg` / `decryptly-logo.svg` (256×256 viewBox, `#4F3AF4`, Nunito/Archivo 800–900, `#F5BE2E` sparkle) for the splash and header.
- [x] Drop `resources/icon.png` + `resources/feature-graphic.png`, then run `npx @capacitor/assets generate`.
- [x] Swap Trivily branding on the splash and home header. Commit.

**Session notes (#3):**
- `src/assets/threadily-logo.svg`: 256×256, indigo `#4F3AF4` rounded square, 2×2 tiles (white "T" tile + three translucent), gold running-stitch thread to a silver needle, gold + orange sparkles. The "T" is drawn as shapes, not text, so it renders identically inside `<img>` without web fonts.
- `resources/icon.png` resized 1254 → 1024. `npx @capacitor/assets generate --android --pwa` ran (74 Android + 7 PWA assets; indigo adaptive background, dark splash `#141320`). **iOS assets run in #13** after `npx cap add ios`. Favicon regenerated from the icon. `sharp` install script approved in `package.json` `allowScripts` so asset generation works.
- ⚠️ **Brian's ChatGPT feature graphic says "Find the connections."** That breaks the naming rule (no "Connections" in store copy), and it is 1794×876, not 1024×500. Kept as `resources/feature-graphic-chatgpt-original.png` for reference only. `resources/feature-graphic.png` is now a compliant 1024×500 render of `resources/src/feature-graphic.svg` (logo left; "Threadily" / "Word Groups" / "Find the thread. Sort every word." right, in Nunito). Brian can regenerate a ChatGPT version without the word "connections" if he prefers that style.
- Splash: keeps the bigSIMPLE Games studio wordmark; the Trivily hexagon background is now a grid of rounded word tiles. Home header uses the Threadily logo + "Thread**ily**" wordmark. `trivily-logo.svg` deleted.
- Added `.gitattributes` (`eol=lf`) so the repo stays LF.

---

## #4 — Trinkets: 12 sets × 12 in Threadily (yarn) style, emoji placeholders first

**144 trinkets.** Each set holds 12 with a fixed spread: 6 common / 3 rare / 2 epic / 1 legendary, and position 12 is the chase piece. The session writes all names, rarities, and placeholder emoji now. Brian generates the art later.

- [x] Write `TRINKETS.md` with every set's 12 entries in the same table format Trivily uses: `file | name | rarity | placeholder`. Starting set list (the session may refine names):

  | # | Set id | Theme | Placeholder emoji for set |
  |---|---|---|---|
  | 1 | `cozy_critters` | Pets & backyard animals | 🐱 |
  | 2 | `woodland_wanderers` | Forest animals | 🦊 |
  | 3 | `ocean_knits` | Sea creatures | 🐙 |
  | 4 | `dino_stitch` | Dinosaurs & prehistoric | 🦕 |
  | 5 | `sweet_skeins` | Desserts & sweets | 🧁 |
  | 6 | `garden_patch` | Fruits, veggies, flowers | 🌻 |
  | 7 | `cosmic_crochet` | Space, planets, astronauts | 🚀 |
  | 8 | `fable_folk` | Fairy-tale characters (originals, no Disney echoes) | 🧚 |
  | 9 | `myth_menagerie` | Mythical creatures | 🐉 |
  | 10 | `things_that_go` | Vehicles | 🚂 |
  | 11 | `world_wonders` | Landmarks around the world | 🗼 |
  | 12 | `music_makers` | Instruments & musicians | 🎸 |

- [x] Each trinket gets its own emoji placeholder (not just the set emoji).
- [x] Generator script (adapt Trivily's `generate-event-trinkets.mjs` / `slice_trinkets.py`):
  - emits placeholder SVG cards for every slot
  - writes `src/assets/trinkets/catalog.json` (`{ id, name, rarity, set, img }`)
  - swaps in the PNG when Brian drops art into `trinketart/<set>/`
  - safe to re-run on partial drops
- [x] Write `trinketart/ART_PROMPT.md` with the shared ChatGPT style template plus one subject line per trinket. Template:

  > A handmade crochet amigurumi plush in the style of the attached reference image, photographed as a cozy craft diorama. Everything is made of yarn and felt: visible crochet stitches and knit texture, soft fuzzy fibers, tiny embroidered details, safety-bead or stitched eyes, felt accents, a little stuffing roundness. Square 1:1, ~1200×1200, full-bleed scene: the plush sits on a small round crocheted coaster base with a soft knitted or felt backdrop behind it, warm studio lighting, soft shadows, gentle background blur. Cute rounded proportions, oversized head. **{SET THEME}** theme. Palette: {PALETTE}. No border, no text, no watermark, no name plate.
  >
  > Subject: **{ONE-LINE SUBJECT}**

- [x] Prompt rules:
  - one subject per image
  - keep the subject inside the middle ~80% (cards crop toward a circle)
  - original characters only
- [x] After the first art piece exists, use it as the attached style reference for every later piece (same as Trivily's `epic_figure_king_arthur.png` role).
- [x] Ship with placeholders. Art is not a release blocker. Commit.

**Session notes (#4):**
- Single source of truth: `trinketart/sets.json` (12 sets × 12, each item `[name, emoji, art subject]`, plus per-set theme, palette, and placeholder ground color).
- `node generate-trinkets.mjs [set…]` writes placeholder SVG cards (emoji on the set's soft ground inside a dashed "stitch" ring in the rarity color), swaps in PNGs dropped at `trinketart/<set>/<set>_NN.png`, keeps already-copied art when the drop folder is emptied, upserts `src/assets/trinkets/catalog.json` (144 items: 72 common / 36 rare / 24 epic / 12 legendary), and regenerates `TRINKETS.md` + `trinketart/ART_PROMPT.md`. Partial-drop behavior verified (new → kept → placeholder).
- Set names kept from the agenda list; Fable Folk is all originals / public-domain tale types (no Disney echoes).
- `slice_trinkets.py` (Trivily's 4×3 grid slicer) removed — Threadily art is one PNG per trinket.
- Collection screen renders the placeholders (checked in the browser).

---

## #5 — Puzzle data format + validator

- [x] Packs of 100 puzzles per file at `src/assets/puzzles/<n>.json`:
  ```jsonc
  {
    "pack": 1,
    "puzzles": [
      {
        "id": 1,
        "rating": 2,                           // 1–5 stars, authored (see #6)
        "title": "Lone Star & Friends",        // optional
        "categories": [
          { "name": "Texas", "tiles": ["Austin", "Alamo", "Big Bend", "Rangers"] },
          { "name": "Ohio",  "tiles": ["Columbus", "Cedar Point", "Cuyahoga", "Browns"] }
        ],
        "herrings": ["Austin"],                // optional: deliberate dual-meaning tiles
        "note": "Austin is also a first name", // optional: author note, never shown
        "warning": "MLB"                       // optional: rights-holder disclaimer
      }
    ]
  }
  ```
- [x] Authored order is the answer key. Tiles shuffle at runtime.
- [x] `validate-puzzles.mjs`:
  - schema check
  - unique tiles within a puzzle
  - unique puzzle ids
  - tiles-per-category consistent
  - no duplicate puzzles across packs
  - tile length ≤ `TILE_MAX_CHARS` (from #2)
  - categories ≤ `MAX_CATEGORIES`
  - `rating` present
- [x] Re-run after every content edit.

**Session notes (#5):**
- Format exactly as specified above; types in `src/app/entities/entities.ts` (`puzzle`, `category`, `pack_data`).
- Authoring is in `content/packNN.txt` (compact text DSL) and `node build-puzzles.mjs` compiles it to `src/assets/puzzles/<n>.json`, assigning ids from pack + position. `npm run puzzles` = build + validate.
- `validate-puzzles.mjs` reads `MAX_CATEGORIES`, `TILES_PER_CATEGORY`, `TILE_MAX_CHARS`, `PUZZLES_PER_PACK`, `MAX_PACK` straight from `constants.ts`. Checks: schema + unknown fields, rating 1–5, id range/order per pack, unique ids, 2–`MAX_CATEGORIES` categories, exactly `TILES_PER_CATEGORY` tiles each, tile length, stray whitespace, duplicate tiles and category names (case-insensitive), herrings must be real tiles, duplicate boards across packs, missing pack files. Prints rating mix, grid sizes, and the small-but-hard count against the #6 targets. Negative-tested (11 seeded errors all caught, exit 1).
- Pack 1 seeded with 12 puzzles; filled to 100 in #12.
- Fixed a real ambiguity in the #2 sample board: "Cobra" was in Yoga poses alongside a Snakes category → now "Lotus".

---

## #6 — Difficulty rating

All puzzles are open, so the rating tells players what they're getting into.

- [x] **Rating = authored 1–5 stars**, not derived purely from grid size. Rough guide:
  - **Size sets the floor:** 2×4 ≈ 1★, 3×4 ≈ 2★, 4×4 ≈ 3★, 5×4 ≈ 4★.
  - **Wordplay raises it:** each strong red herring or tight overlap adds stars.
  - **Small grids can be hard:** a 3×4 built on pure wordplay (homophones, hidden words, words with 3 meanings) can be 4–5★. Brian wants a real share of these.
- [x] Target mix across the 1,000: ~15% 1★, 25% 2★, 30% 3★, 20% 4★, 10% 5★. At least 100 puzzles must be "small grid, hard wordplay" (≤ 3×4 at ≥ 4★).
- [x] Ordering: pack 1 starts easy and ratings trend upward, but every pack mixes ratings so players always have choices.
- [x] UI:
  - stars on each puzzle in the pack select
  - a star filter / sort on pack select
  - "Continue" = next unsolved puzzle in order

**Session notes (#6):**
- Rating rubric, ambiguity rule, target mix, and ordering written up in `PUZZLES.md` (the #12 seed bank goes in the same file). The mix and the small-but-hard count are tracked by `validate-puzzles.mjs`; actually hitting the targets is #12's content work.
- Pack select (`pack/:pack`, `src/app/pack/`): numbered grid with stars, grid size, and solved state (sage fill + stitched ring + check badge); star filter chips (All / 1★–5★, remembered under `bsd.thr.pack_star_filter`); sort chip cycles In order → Easiest first → Hardest first.
- "Continue" = `GameService.nextUnsolved()`: first unsolved puzzle in authored order across packs, loading packs lazily and stopping at the first hit. `nextAfter()` powers "Next puzzle" (#7). Both unit-tested.
- Home hero now shows "Continue · #N" + a Pack button (full home layout in #11).

---

## #8 — Energy (port from Trivily, retune)

- [x] Port `EnergyService` + spec. Constants:
  - `ENERGY_MAX = 120`
  - `ENERGY_PER_GAME = 10`
  - `ENERGY_REFILL_INTERVAL_MS = 6 min`
  - `AD_ENERGY_GRANT = 5`
- [x] Replace the rolling-hour cap with **`AD_ENERGY_MAX_PER_DAY = 5`**. Reset at local midnight; store `{date, count}` under `bsd.thr.energy_ad_*`.
- [x] Remove the energy-continue path.
- [x] Header meter. Out-of-energy modal shows a countdown plus "Watch ad +5 (N/5 left today)".
- [x] Tests: the daily cap, the midnight reset, and offline refill. Commit.

**Session notes (#8):**
- `EnergyService` (ported from Trivily): `ENERGY_MAX = 120`, `ENERGY_PER_GAME = 10`, 1 point / 6 min, `AD_ENERGY_GRANT = 5`.
- Rolling-hour cap replaced by `AD_ENERGY_MAX_PER_DAY = 5`, stored as `{date, count}` under `bsd.thr.energy_ad_daily` with a **local** `YYYY-MM-DD` date. `adsWatchedToday` is computed off the 1-second ticker, so the cap lifts at local midnight even while the app stays open.
- Energy-continue path and its constants removed (#1).
- New `adsLeftToday()` and `timeToAfford(cost)`. Home header meter shows energy + countdown + an ad button with "N/5" left today. The out-of-energy alert (when starting a puzzle) shows "Enough refills in M:SS" and "Watch ad +5 (N/5 left today)", hidden once today's ads are used.
- Tests: daily cap, ads-left countdown, persistence shape, reset after a stored "yesterday", rollover while open across midnight, override bypass, time-to-afford, plus the ported offline-refill / clamp / countdown tests.

---

## #7 — Game loop (full build on top of the #2 prototype)

- [x] Tap tile → tap category to place. Tap a placed tile to return it.
- [x] Lock In is enabled only when the category is full.
- [x] Correct: color-fill lock + small celebration.
- [x] Wrong: −1 heart + shake; tiles return to the pool.
- [x] **One away:** when exactly 1 tile is wrong, show a "One away…" toast (still costs the heart).
- [x] Remember wrong combinations already tried, so locking in the same set again shows "Already guessed" and costs no heart (NYT behavior).
- [x] All locked → win screen (coins, "Next puzzle") → interstitial check.
- [x] 0 hearts → modal:
  - **Watch ad: +3 hearts** (board kept, no cap)
  - **Give up** (energy already spent)
- [x] Hint button (coins): auto-place one correct tile.
- [x] Unit tests:
  - lock-in correctness
  - one-away detection
  - duplicate-guess detection
  - heart decrement
  - ad refill
  - hint placement
  - win detection
  - shuffle
- [x] Play it end to end in the browser. Commit.

**Session notes (#7):**
- Built on the #2 board. Start: `paramMap` subscription (so "Next puzzle" works whether Ionic reuses the page or makes a new one — the first version double-charged energy; caught in the browser playthrough and fixed), charge `ENERGY_PER_GAME`, set the Continue pointer, interstitial check, deal a shuffled board.
- Correct lock: row fills with its yarn tone + stitched border, pop animation, three sparkles; the active row hops to the next open category. Wrong: −1 heart + shake, tiles back to the pool. One away toast; "Already guessed" for a repeated wrong set (keyed by category + sorted tiles) costs nothing.
- Win: 🧶 card with mistakes count, coins (+25 first clear / +1 replay), "Next puzzle" (crosses into the next pack) and "Pack N". The interstitial check runs as the next puzzle starts, never over the win card.
- 0 hearts: "Out of hearts" card — **Watch ad · +3 hearts** (board kept, no cap; an unfinished ad grants nothing) or **Give up** (back to the pack; energy already spent). Input is frozen while the card is up.
- Hint (💡 25¢ in the header): confirm alert, then auto-places one correct tile and pins it (double border, can't be removed). Not enough coins → a toast with the cost and balance.
- Trademark ⓘ disclaimer in the header when a puzzle has `warning`.
- Pack 0 (layout-test boards) is free practice: no energy, coins, or progress.
- Unit tests: board rules (lock-in, one-away, duplicate guess, heart decrement, ad refill, hint placement + bounce, win, shuffle) in `board.spec.ts`; component flows in `game.component.spec.ts` (energy charge/block, place/unplace, win coins, replay coins, out-of-hearts → ad, failed ad, already-guessed, hint spend/cancel/insufficient, next puzzle, practice).
- Browser playthrough at 360×640 (Playwright): solved #1 (+25, solved [1]); #2 wrong → one-away (toast) → repeat (no heart) → 3rd miss → out-of-hearts → ad (+3) → hint (−25, 1 pinned) → solved; replay #1 (+1); reload → coins 26, energy 90, Continue · #3. No console errors.

---

## #9 — Ads, Remove Ads, and marketing site

The code is identical to Trivily (AdMob + RevenueCat, `ad_free` entitlement, interstitial caps), so port `AdService` + `PurchaseService`. Wire two rewarded flows: **+3 hearts** and **+5 energy**. Ad-free behaves exactly as it does in Trivily.

- [x] Write **`MONETIZATION_INSTRUCTIONS.md`** for Threadily: a fresh step-by-step copy of Trivily's, with every id swapped to `com.bigsimple.threadily`.
  1. **AdMob:**
     - register the Threadily app on iOS + Android
     - create the ad units (interstitial, rewarded-hearts, rewarded-energy, or one shared rewarded unit as Trivily does)
     - say exactly where to paste each id in `constants.ts`
  2. **Store IAP:** the "Remove Ads" non-consumable in App Store Connect and Play Console (product id, price tier, review screenshot).
  3. **RevenueCat:**
     - new project + both apps
     - API keys
     - `ad_free` entitlement
     - attach products
     - offering / package
     - where to paste the keys
  4. **Small Business Program** for both stores (check whether existing enrollment already covers the new app).
  5. **app-ads.txt:** `bigsimple.dev/app-ads.txt` already has `google.com, pub-5241648641136523, DIRECT, f08c47fec0942fa0`. Same AdMob account, so no new line is needed. Steps: verify it in AdMob for the new app, and set the store listing "Website" to `bigsimple.dev`.
  6. **Final release checklist:** live ids in, test ids out, test devices removed.
- [x] Add a **Marketing site updates** section to the same doc. Repo: `apex_apps/bigsimplesite/bigsimpledev`.
  - `games/threadily/privacy.html`: copy `games/trivily/privacy.html` and swap name / app id / data practices.
  - `images/games/threadily/threadily-icon.png`: drop the app icon.
  - `index.html` games section:
    - add a Threadily game card (copy the Trivily card around line 964)
    - add a `.logo-threadily` style (around line 928)
    - App Store link (fill in once the Apple id exists)
    - Google Play link `https://play.google.com/store/apps/details?id=com.bigsimple.threadily`
    - Privacy link
  - `index.html` footer link list (around line 1049): add "Threadily · Privacy".
  - `legal.html`:
    - add Threadily to the meta description and the intro paragraph (lines 6 and 116)
    - add the privacy link (around line 140)
  - `sitemap.xml`: add `https://bigsimple.dev/games/threadily/privacy`.
  - Deploy with the site's `deploy.sh` / Vercel, then check that the URLs resolve.
  - Store listings: set the privacy policy URL to `https://bigsimple.dev/games/threadily/privacy` in both consoles.
- [x] The session may make the site edits itself in that repo and commit there, but only once Brian confirms. Store links stay `TODO` until the apps exist.

**Session notes (#9):**
- `AdService` + `PurchaseService` ported unchanged in behavior (ad-free skips interstitials only; rewarded stays for everyone). Rewarded flows wired: **+3 hearts** (game, no cap) and **+5 energy** (home button + out-of-energy prompt, 5/day).
- Pre-setup safety: Google **test** ad units in `ad.service.ts`, Google **sample** AdMob app id in the Android manifest, and `TODO_…` RevenueCat keys that keep RevenueCat unconfigured, so nothing hits Trivily's AdMob units or RevenueCat project.
- `MONETIZATION_INSTRUCTIONS.md` written: AdMob (2 apps, 1 interstitial + 1 shared rewarded unit each), the `threadily_remove_ads` IAP on both stores, RevenueCat (`ad_free` / `remove_ads`), Small Business Program (account-level, so likely already covered), app-ads.txt (no new line), the marketing-site steps, a release checklist, and a value-location table.
- **Site edits not made** (needs Brian's go-ahead — see "#9b" in agenda.md). A ready privacy page is drafted at `site-drafts/games/threadily/privacy.html`.

---

## #10 — Coins, gacha, collection (port)

- [x] Port `GachaService`, the collection screen, and the featured trinket on home.
- [x] Economy:
  - first clear 25
  - replay 5%
  - roll 50 + multi-roll
  - dupe refund 5
  - dupe chance 35%
  - rarity 78 / 14 / 6 / 2
- [x] Hint cost **25 coins** (`HINT_COST`). Retune after playtest. Commit.

**Session notes (#10):**
- `GachaService` ported (weighted rarity, 35% intentional-dupe chance, otherwise prefers unowned, multi-roll stops when coins run out). Its event-legendary lock is a stub until #14.
- Economy constants all in `constants.ts` and matching the spec: `COINS_FIRST_CLEAR = 25`, `REPLAY_COIN_MULTIPLIER = 0.05` (→ 1 coin), `ROLL_COST = 50`, `ROLL_MULTIPLIERS = [1,2,3,5,10]`, `DUPLICATE_REFUND = 5`, `DUPLICATE_ROLL_CHANCE = 0.35`, rarity 78/14/6/2, `HINT_COST = 25`.
- Collection screen: cells are now square (Threadily art is 1:1), and the Roll button is explicitly primary (inside an `ion-toolbar` it was inheriting the toolbar's dark color).
- Featured trinket: set from the collection's inspect card; home shows it in a dashed gold "stitch" ring (#11).
- Browser check: 5× roll from 260¢ → 5 reveals, dupes redeemed, featured trinket persisted and shown on home.

---

## #11 — Screens

- [x] **Home:**
  - "Continue" hero (next unsolved puzzle)
  - pack cards with progress
  - energy, coins, featured trinket
  - event row (empty until #14)
- [x] **Pack select:** a numbered grid with star rating and cleared state, plus a star filter.
- [x] **Game** (#7) and **Win** screens.
- [x] **Collection:** port from Trivily.
- [x] **Settings:**
  - dark mode
  - restore purchases
  - remove ads
  - how to play
  - privacy link
- [x] **First-launch tutorial** on puzzle 1: place → lock in → one away → hearts.
- [x] Palette: keep the family indigo `#4F3AF4` as primary. Category-lock fill colors (yarn tones) are the session's call: coral, mustard, sage, sky, and plum, one per category slot up to 5.
- [x] 360px width check: no horizontal scroll. Commit.

**Session notes (#11):**
- **Home:** logo + wordmark; coins chip (→ trinkets) and settings gear; energy row with value/120, "+1 in M:SS", a gold meter, and "▶ +5 · N/5" ad button; featured trinket; Continue hero (pack · #, title, stars, grid size, Play ⚡10, Pack N); all-solved card; Trinkets row (owned / 144); pack cards with progress bar and per-rating counts. Event row comes with #14.
- **Pack select** (#6), **Game + Win** (#7), **Collection** (#10).
- **Settings** (`/settings`): dark mode switch, How to play (modal; shares copy with the tutorial via `entities/how-to.ts`, plus "Replay the tutorial"), Remove ads (price from RevenueCat; shows "Ads removed" when ad-free), Restore purchases, Privacy policy (`bigsimple.dev/games/threadily/privacy`), and **Board size test** (the #2 practice boards, for Brian's #2b phone check).
- **First-launch tutorial** on pack 1 #1: a card under the pool. Steps 1 (place) and 2 (lock in) advance on the real action; 3 (one away) and 4 (hearts, ads, hint) on Next / Got it. Skip anytime; winning also marks it seen (`bsd.thr.tutorial_seen`). Unit-tested and played in the browser.
- **Palette:** family indigo `#4F3AF4` primary. Category yarn tones in slot order: coral `#E9765B`, mustard `#D9A21F`, sage `#6FA07B`, sky `#4F9BD1`, plum `#9A62B3`. Solved-puzzle sage fill reuses the stitched ring.
- **Fix:** component-level `html.dark …` selectors never matched under view encapsulation; now `:host-context(.dark)`.
- **360px check:** home, settings, pack, collection, tutorial board, and 4×4 board, in light and dark — no horizontal overflow, no console errors.

---

## #12 — Content: 1,000 puzzles

- [x] Write `PUZZLES.md` seed bank: categories by domain (geography, sports, food, music, movies, science, nature, words-that-are-also-X, homophones, hidden words…), with dual-meaning tile candidates noted.
- [x] Author 10 packs of 100 following #6 (rating mix, 100+ small-but-hard puzzles). Run the validator after every pack. Commit per pack.
- [x] Content rules:
  - no full copyrighted lyrics
  - every tile has exactly **one** correct category (herrings plausible, never truly ambiguous)
  - facts current (team relocations, renamed places)
  - `warning` on brand-heavy puzzles
- [x] Ambiguity review pass on every herring.
- [x] Play 10 puzzles per star level in the browser to check the rating feel.

**Session notes (#12):**
- 10 packs × 100 = 1,000 puzzles in `content/pack01–10.txt`. Final mix exactly on target: 1★ 150 · 2★ 250 · 3★ 300 · 4★ 200 · 5★ 100. Small-but-hard (≤3 categories at ≥4★): 119. Grids: 2×4 215 · 3×4 421 · 4×4 294 · 5×4 70.
- Duplicate sweep: packs 9–10 had repeated many category sets from earlier packs (written after a context reset). A tile-overlap check across all 12,876 tiles found them; 97 puzzles were rewritten with new themes at the same rating and size. About 35 overlaps remain where one category shares 3 tiles with an older puzzle (for example, two different "Farm animals" lists). These are left as acceptable.
- Herring review: every herring (~500) was checked against its puzzle's other categories. Fixed real ambiguities, for example Hardy (also a poet), Arc light, Compass (also a drawing tool), Gondola (also a ski lift), Ciao (hello and bye), Radio (fire and police), and Pumpkin (a fruit).
- Brand-heavy puzzles carry `warning=` (car makers, consoles, toy makers, verbs from brands).
- Playtest: `rateplay.mjs` (Playwright, 390px mobile) played 10 puzzles per star level. Each run did one deliberate wrong lock-in using a herring where one exists: the heart dropped and the tiles went back to the pool. Then it did a full solve: 50/50 won, no console errors. Dense 5×4 boards with 12-character tiles were checked at 360px and fit; long tiles shrink their font.
- Fixed the sloppy "Sounds like a number" seed line in PUZZLES.md.

---

## #13 — Release config

- [x] Run `npx cap add android` and `npx cap add ios`. Verify `com.bigsimple.threadily` in Gradle and in Xcode. Display name `Threadily`.
- [x] Store listing title **`Threadily: Word Groups`**.
- [x] Store assets: screenshots (phone + tablet), feature graphic, short and full description (keywords: word groups, word puzzle, categories, sort, brain teaser — no "Connections").
- [x] Data safety / App Privacy forms (AdMob device identifiers). Privacy URL from #9.
- [x] Portrait lock + status bar (Trivily bootstrap). Release checklist from `MONETIZATION_INSTRUCTIONS.md`. Commit and tag.

**Session notes (#13):**
- `npx cap add ios` ran on Windows. Capacitor 8 uses Swift Package Manager, so there's no CocoaPods and no `pod install` on the Mac. The bundle id is `com.bigsimple.threadily` in both Gradle and `project.pbxproj`, and the display name is `Threadily` on both platforms.
- iOS `Info.plist`: iPhone is portrait only (iPad keeps all four orientations, which iPad multitasking needs). Added `NSUserTrackingUsageDescription`, `SKAdNetworkItems`, and `GADApplicationIdentifier`. That last one is **Google's sample id with a TODO** until Brian creates the iOS AdMob app.
- ATT: Capacitor 8's template is scene-based, so `applicationDidBecomeActive` never fires. Trivily's native ATT request was ported into `SceneDelegate.sceneDidBecomeActive` instead. **Not compiled yet (no Mac here). Brian: build once in Xcode.**
- iOS icon and light/dark splash generated with `@capacitor/assets`.
- Portrait lock and status bar were already in `app.component.ts` from the Trivily bootstrap.
- `STORE_LISTING.md`: title, subtitle, short and full description, keywords (length-checked, no "Connections"), content-rating answers, Play data safety and App Store App Privacy tables, export compliance, and release steps.
- Screenshots: `store-screenshots.mjs` → `resources/store/{play-phone,play-tablet,ios-6.9,ios-ipad-13}/` with 7 shots each. They use the brand-free "Find the Thread" puzzle; the first pick showed MLB/NBA team names. **No trinket-album shot yet:** the art is still placeholder SVGs. Reshoot after the ChatGPT art lands.
- Tablet fix found while shooting: on iPad the phone-sized board left about 60% of the screen empty. A `(min-width: 700px) and (min-height: 900px)` breakpoint now scales tiles (6.4vh), type, and the header. Checked: a 5×4 board fits at 800×1280 and 1032×1376. Phones are unchanged.
- Release checklist in `MONETIZATION_INSTRUCTIONS.md` updated (SPM, STORE_LISTING step). Tagged **`v1.0.0-rc1`**. The final `v1.0.0` tag should go on the commit that swaps in the real AdMob and RevenueCat ids.

---

## #14 — Seasonal events (post-launch)

- [x] Port `EVENTS` / `EventService` / `EventComponent` from Trivily:
  - month/day window, no app update to remove
  - legendary withheld from the gacha while live
  - `ENERGY_PER_EVENT_GAME`
- [x] Event puzzles live in pack files numbered above the main range.
- [x] Each event gets a 12-trinket yarn-style set.
- [x] Candidates: Halloween, Thanksgiving, and Christmas.

**Session notes (#14):** built pre-launch, since everything else is waiting on Brian.
- `EVENTS` in `constants.ts`, all on a month/day window off the device clock, so no app update is needed to take them down. **Halloween** runs Oct 1 – Oct 31 (pack 101), **Thanksgiving** Nov 1 – Nov 30 (102), **Christmas** Dec 1 – Dec 31 (103, window wraps the new year).
- `EventService` (ported from Trivily, now keyed on packs instead of groups):
  - `isLive`, with new-year wrap.
  - `isPackBlocked`: `pack/:n` and `play/:n/:i` redirect home outside the window.
  - `progress`, `lockedTrinketIds`, and `claimIfComplete`. The claim persists in `bsd.thr.event_legendary_awarded`, so a later gacha duplicate can't re-trigger it.
  - Unit tested in `event.service.spec.ts` (97 tests total).
- Gacha: `rollableCatalog()` drops each live event's legendary.
- UI:
  - Home shows an event card (palette per event, X/Y progress bar) only while the event is live.
  - The pack screen gets an emoji title and a banner showing the legendary prize, the ⚡8 cost, and the last open day.
  - Event puzzles cost `ENERGY_PER_EVENT_GAME` (8) and never become the remembered "current" puzzle.
  - The win card shows the legendary on the solve that completes the event. "Next puzzle" after the last event puzzle goes back to the event pack.
- Content: 20 puzzles per event (3/5/6/4/2 by star), validated and checked for duplicates against all 1,000 main puzzles (only 3-tile single-category overlaps remain).
- Trinkets: 3 yarn event sets (`spooky_stitches`, `harvest_knits`, `winter_woolens`; legendaries Pumpkin King, Golden Gobbler, Star Topper) added to `trinketart/sets.json`. The catalog is now 180 items, using placeholder cards. **Brian: generate their art in ChatGPT with the updated `trinketart/ART_PROMPT.md`.**
- Played in Chrome: the home card showed 19/20, the pack banner and energy went 120 → 112, and solving the 20th puzzle awarded Pumpkin King on the win card. `/pack/102`, `/play/102/0`, and `/pack/103` all redirect home today (Oct 15). No console errors.
- **Heads-up:** Halloween is live *now*, so a launch this month opens with the event.

---

## #2b — Brian: phone check of the 5×4 board

The browser test passed (notes in `agenda_completed.md` #2); this needs Brian's hands.

- [x] Brian: on the phone, turn on Wireless debugging → **Pair device with pairing code**, then on the PC run `adb pair <ip>:<pairPort> <code>`.
- [x] Brian: run `DEVICE_IP=<ip> PORT=<connectPort> ./debug_android_wireless.sh` (or the `.ps1`) from the repo root. It builds, installs, and launches Threadily.
- [x] Brian: open **Settings → Board size test** (starts on the first 5×4; "Next puzzle" goes to the second) and play both 5×4 boards (Road Trip, Double Duty). Check: no scrolling, tiles readable, Lock In easy to hit, one-away toast visible.
- [x] Confirm or change the provisional answers (5×4 max, 12-char tiles, 14px / 11.5px font, pool shrinks, rows don't collapse).

**Notes (#2b):** Brian checked the 5×4 boards on his Android phone on 2026-10-15 and said they look good. The provisional answers stand: 5×4 max, 12-character tiles, 14px / 11.5px tile font. He also tried the new drag-and-drop on the phone: he lowered the touch hold to 25 ms, and a preview that flew to the top-left corner after each drop is now fixed. **Still to do:** check different screen sizes in the iOS simulator once he's on the Mac.

---

## #17 — Deeper dive: tile definitions, wordplay highlights, review board

**Status:** **Done 2026-11-29.** All 23 packs have complete defs (27,908 tiles); `DEFS_REQUIRED = true` (55bfc85).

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

- [x] `content/defs/` covers all 23 packs; every tile has an entry; `npm run puzzles` clean with missing defs as an error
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

**Status:** **Done 2026-11-29.** Verified in #18 shards; findings fixed in #19.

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

**Status:** **Done 2026-11-29.** 3 fix shards (fixes-packs01-07, 08-14, 15-20-events) plus orchestrator touch-ups; npm run puzzles 0 errors / 0 warnings with defs required; browser check of 9 changed puzzles (368, 480, 558, 1057, 1100, 1288, 1508, 1714, 10216) clean at 375px; build, 150+18 tests, lint clean.

Brian reviewed `content-review/puzzle-issues.md`, approved the proposed swaps, and approved fixing everything else (2026-11-29). The family-friendly items must be fixed.

- **Broken wordplay tiles:** swap the 8 tiles as proposed, with marked defs.
- **Everything else:** swap tiles, or rename categories, for the uncaught errors, double fits, weak homophones and obscure tiles.
  - Each new tile fits only its own category, is well known, and is 12 characters or fewer.
  - Each new tile gets a def; reuse the existing text when the same tile already sits under the same category name.
- **Verify on the web:** confirm any fact a fix relies on, with the URL logged.
- **Shards:** 3 (packs 1–7, 8–14, 15–20 + events); each logs to `content-review/fixes-<shard>.md`.
- **Then:** set `DEFS_REQUIRED = true` in `scripts/defs.mjs`, and close #17.

### Done when

- [x] Every entry fixed; `fixes-*.md` committed
- [x] `npm run puzzles` clean with `DEFS_REQUIRED = true`: 0 errors, 0 consistency warnings
- [x] Browser spot-check of new wordplay marks and replaced tiles
- [x] `npm run build`, `npm test`, `npm run lint` clean

---

## #9b — Brian: store/console setup + OK the site edits

**Status:** **Done 2026-11-29.** Complete (confirmed by Brian).

- [x] Brian: follow `MONETIZATION_INSTRUCTIONS.md` Parts 1–4 (AdMob, IAP, RevenueCat, Small Business check) and paste the ids where it says.
- [x] Brian: say "go" on the bigsimple.dev edits (Part 5). A session then copies `site-drafts/games/threadily/privacy.html`, adds the game card, footer, legal, and sitemap entries, and commits in the site repo. Brian deploys.

---

## #16 — Demo mode for marketing videos

**Status:** **Done 2026-11-29.** Complete (confirmed by Brian).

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
