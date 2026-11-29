# Puzzle issues for Brian (from #17 / #18)

Found while writing (#17) and verifying (#18) the tile definitions. **No `content/packNN.txt` was edited.** Every entry has a proposed fix for you to accept, change or reject. References are puzzle ids.

27,908 tiles checked in #18 · 178 defs changed by verifiers · 2,531 more aligned so that a word under the same category name reads the same everywhere (`defs-alignment.tsv`) · 96 puzzle entries below (some are "not an issue" notes).

## Fix first: broken wordplay tiles (validator errors)

These tiles don't contain what their category says. Each keeps an honest plain def, so it shows **no highlight**, and it is the only thing stopping `DEFS_REQUIRED = true`. After a swap, give the new tile a marked def (`Tile: [Ma]rked | text`) and run `npm run puzzles`.

| Id · tile | Category | Problem | Proposed swap |
|---|---|---|---|
| 480 · Javelin | Hides an island | no island inside | Scuba (CUBA) |
| 558 · Deltoid | Hides a NATO letter | DELT, not DELTA | Climate (LIMA) |
| 1196 · Hebrides | Hides a cheese | BRID, not BRIE | Debrief (BRIE) |
| 1213 · Exclaim | Hides sea life | CLAIM, not CLAM | Proclamation (CLAM) |
| 1288 · Deltoid | Hides a Greek letter | DELT, not DELTA | Alphabet (ALPHA) |
| 1508 · Actress | Hides a vegetable | TRESS, not CRESS | Scornful (CORN) or Peasant (PEA) |
| 10216 · Retreat, Treaty | Hides TREE | TREA, not TREE | Streetcar (TREE) plus one more TREE word |

## Fix first: wrong but not caught by the validator

| Id · tile | Problem | Proposed fix |
|---|---|---|
| 1121 · Realm | "Ends with a tree" but ends in ALM, not ELM | Overwhelm (ELM) |
| 584 · Bull, Gull, Doll | "Add LY" but they only take +Y (BULLY, GULLY, DOLLY) | Hard, Fair, Sad (HARDLY, FAIRLY, SADLY) |
| 1993 · Bookkeeper, Committee | "Two double letters" but each has three | Cassette, Balloon or Coffee |
| 1722 · There, Ether | both anagram THREE | swap one |
| 196 · Bone/Gone, Weight/Height | pairs give the same hidden word (ONE, EIGHT) | swap one of each |
| 329 · Tenor | "Letter + number, said" but it is TEN + R, a number then a letter | swap |
| 1736 · Pluto | "Named a planet": Pluto is a dwarf planet | swap |
| 368, 1061, 1109, 1136 · Tick, Mite | under insect categories; ticks and mites are arachnids | swap tiles or reword the category ("creepy-crawly") |
| 1497 · Regal | reverses to LAGER, a drink, under a food category | rename to "food or drink" or swap |
| 1890 · Frog | Cockney "frog and toad" = road, under an at-home category | swap or rename |
| 239 · Ware | "Earthware" is not a standard word | swap |

## Family-friendly review

The defs are already neutral. These are the tiles or themes themselves:

860 Dime bag / Dime piece · 920 Crackhead · 1384 drunk slang (Pickled, Stewed, Plastered, Hammered) · 1278 Bottoms Up (all cocktails) · 1662 Wind ("break wind") · 1953 Hell (+S = SHELL) · 1248 Crisis (hides ISIS) · 1514 / 1059 Neck (REDNECK) · 170 French Kiss · 1029, 1100 mild alcohol themes.

## Everything else

The per-pack lists below include tiles that fit two categories, weak homophones, loose fits and obscure entries, each with a suggestion. Low-priority entries say so.

# All entries by pack

## Pack 1

None. Writer notes had nothing for pack 1. No fake marks found; all Hides/Reversed/Anagram entries verified (puzzles 62, 72, 88, 93).

## Pack 2

- 196 Off With Its Head: Bone/Gone both -> ONE, Weight/Height both -> EIGHT (confirmed; two tiles share an answer within a category, valid but redundant). Behead categories match no wordplay pattern so are unchecked. Consider swapping one of each pair.
- 170 Say It With Idioms: "French Kiss" borderline for family audience; consider swapping for Fries-like alternative (French Door / French Braid).
- 178 Cut, Cast, Draw, Strike: Net and Deck plausibly fit two verbs (confirmed, loose). Propose swapping Net for Dice (cast).
- 194 Run, Throw, Catch: Bath could also be "draw a bath" (puzzle 178 uses draw); within this puzzle fits only "run" - minor. Drift/Wave tight.
- 199 High and Low: Dead Sea technically a salt lake (def says so) - not an issue.
- 145 Money Talks: loose categories; defs state category sense first - not an issue.

## Pack 3

- 239 Earth___ · Ware: "Earthware" is rare; the real word is Earthenware. Proposed: swap tile (e.g. Bound, Shine) or accept as variant.
- 299 Rice row · Wild: wild rice is a grass seed, not true rice (writer note confirmed). Proposed: swap for Sticky/Brown.
- 281 Crabs · Snow: weak (writer note confirmed, valid crab though). Proposed: Blue.
- 264 Global Grains: loose (Tortilla/Arepa flatbread, Congee/Momo) - writer note confirmed, minor.
- 222 Hometowns: Naples/Toledo/Buffalo/Syracuse herrings are fine; not an issue.
- Not an issue: 211 Shawl, 229 Elbow hides BOW, 233 Bowling, 235 Moth/Bat, 219 11:11 (parser fixed).

## Pack 4

- 329 · Tenor: category "Letter + number, said" but Tenor is TEN + R (number then letter), and "or" is not the letter R's sound. Writer's issue confirmed. Fix: swap Tenor for a true letter+number word, or rename the row "Letters and numbers, said" and keep Tenor.
- 368 · Tick under "Also an insect": tick is an arachnid. Writer's issue confirmed. Fix: swap for Ant or Bee.
- 373 · Himalayan vs Pink under Salts: both are the same pink salt. Fix: swap Pink for Sea or Table salt ("Flaky"/"Celtic").
- 390 · Hearing/HERRING, Minor/MYNA, Tuner/TUNA: not exact homophones in common US speech (Hock/HAWK needs cot-caught merger). Fix: swap the weakest pairs (Hearing, Minor, Tuner) for clean homophones.
- 381 · Play under ___bill also fits ___ball ("play ball"). Minor. Fix: swap Play for a word that only fits bill (e.g. Hand for handbill).
- Not an issue: 336 Slough (puzzle itself says "rhymes with COW here"; def states it). 358 Taxi hides XI (TAU not present in TAXI); Leopard/Napoleon both hide LEO intentionally, under the same category it is fine.

## Pack 5

- 480 Javelin under "Hides an island": hides no island (JAVA needs a-v-a). Writer's flag confirmed. Fix: swap tile for a word hiding an island (e.g. BALI, MALTA, FIJI, GUAM). Brian to decide. Validator error stays until then.
- 412 Hawk + Sphinx under "___ moth": same moth family (Sphingidae); "hawk moth" = "sphinx moth". Confirmed. Fix: swap Hawk for Tiger or Gypsy.
- 436 Milk under "Spill the ___": only "spilled milk" exists, not "spill the milk". Confirmed. Fix: swap for a real phrase, e.g. "Spill the Secret" / "Spill the Details", or move to a "Cry over ___" frame.
- 448 Dom under "Free ___": "Free Dom" is a stretched split of "freedom". Confirmed. Fix: swap for e.g. "Free Pass" / "Free Kick".
- 448 Fair/Open/Free overlaps: "Fair Game" and "Open Game" arguably both work, but Fair Game is the stronger phrase; low risk.
- 426 "Dull Jazz" (writer's flag): not an issue. Jazz belongs to Smooth ___; "Dull Jazz" is not a real phrase so nothing competes.
- 479 Glacier under US national parks: also a Canadian national park (Glacier NP, British Columbia), so it fits "Canadian parks". Fix: swap for a US-only park (e.g. Yosemite, Olympic).
- 487 Wilde (and Brontë, Orwell): also poets/novelists (Wilde wrote Dorian Gray and poems; Emily Brontë wrote poems). Plausible overlap with Poets/Novelists. Fix: use a playwright with no novels/poems (e.g. Shaw is also essayist; Williams, Albee).
- 499 Pink Gin (writer's flag): thin entry (a drink, less known than the other Pink ___ items). Low severity; consider Pink Lady or Pink Eye.
- 500 Spin Wheel / Thread Worm (writer's flag): "Spin wheel" is really "spinning wheel"/"spin the wheel"; "threadworm" is a real but obscure word. Low severity; consider swapping Wheel for "Top" or "Yarn" and Worm for "Bare" alternatives like "Thread Mill".
- 499 and others: no family-friendly problems found. 429 (hand-written example) reviewed: all marks correct, no change.

## Pack 6

- 558 · Deltoid: contains DELT, not DELTA, so it does not hide a NATO letter. Confirmed. Fix: swap tile (e.g. Climate hides LIMA, Echoes hides ECHO). Remains a validator error.
- 584 · Bull, Gull, Doll: "Add LY" makes BULLLY/GULLLY/DOLLLY; they only work with +Y. Confirmed. Fix: replace with true +LY words (Hard, Fair, Sad) or rename category "Add LY / Y".
- 583 Pentagon (school-zone sign shape): not an issue, true in the US.
- 520 Kiwi (fruit, also a bird): not an issue. 546 Dry/Crushed ice: not an issue.

## Pack 7

- 632 · Thai: Thai (/tai/) is not a true homophone of THIGH (/thai/). Writer note "ok" not confirmed. Fix: swap for a true homophone body part (e.g. Heel/Heal, Knows/Nose, Hair/Hare is wrong category) such as "Heal" for HEEL.
- 658 · Tang: TAN+G is a weak color and duplicates Tank (both TAN). Confirmed. Fix: swap Tang for another color-plus-letter (e.g. Greens, Pinky, Bluet).
- 670 · Liar: reverses to RAIL (a marsh bird), obscure animal. Confirmed. Fix: swap for Tar -> RAT.
- 690 · category names: "Starts with a number" uses sound puns (Wonder/Fortune/Wonton), "Ends with a letter" uses letter sounds (Navy/Pretty/Busy/Daisy). Confirmed. Fix: rename to "Starts with a number sound" / "Ends with a letter sound".
- 636 · Aged to Perfection: loose fit (Eggs, Diamonds, Steak, Salmon, Cheese across graded/aged/cured). Confirmed as loose; Steak/Cheese could be "graded" too (USDA beef grades, cheese grades). Fix: swap Steak or Cheese for a cleaner "aged" item.
- 624 · Vanilla under "Comes in a pod": odd fit (it is a pod, flavor comes from it). Confirmed weak. Fix: swap for Okra or Lentils.
- 657 · Forum: under "Roman army" but a forum is a public square, not army. Fix: swap for Phalanx-style army word (e.g. Cohort, Gladius).
- 700 · Sleeve: fits both "Suit parts" and "Measurements". Fix: swap one (e.g. Sleeve -> Cuff in Suit parts, or Chest in Measurements).
- 658/others: none else. Writer notes for 690 and 632 covered above.

## Pack 8

None. No writer notes existed for pack 8. Wordplay: 760 (Hides) marks all correct; 758 keyboard-row words verified; 770 plus-marks correct.

## Pack 9

- 860 · Bag, Piece (Dime ___): "dime bag" is drug slang and "dime piece" is suggestive slang; defs now neutral but the tiles still evoke those senses. Proposed fix: swap for family-friendly "Dime ___" words (e.g. Dime store/novel already present; replace Bag/Piece with another phrase or change the category).
- Writer's other notes: 866 Woolly bear / Civet: not an issue (fit their categories). 840 Kaka: not an issue (weak but valid one-name athlete). 849 Edit/Donate: not an issue (valid back-formations).
- No wrong-sense, wordplay or fact errors found in the other tiles. No marked/wordplay-mark entries in this pack.

## Pack 10

- 920 Pop Quiz · Head (under Crack___): CRACKHEAD is a drug-slang insult, not family-friendly. Def is already neutral ("A rude slang term.") but the tile should go. Proposed fix: swap Head for a family-friendly Crack___ word, e.g. Shot (crackshot) or Jack (crackerjack-style) -- Brian to pick.
- 979 Key Signature: loose fits only. Prison also "has keys" (jail keys) alongside bars; Bathroom/Dragon/Justice scales are fine but loose; Bank/notes OK. Not a hard conflict. Optional: swap Prison for a bars-only tile (e.g. Sand, Candy).
- 980 Royal Court · Mary (Queens): ambiguous between Mary I Tudor and Mary Queen of Scots, and 981 uses Tudor under Famous Marys; defs hedge both. Not a real conflict within one puzzle. Harry is a living person but facts are public; fine. Bee (queen bee) fine.
- 981 Berry under Famous Marys: Mary Berry is correct; no clash in-puzzle. Not an issue.
- 983 Rocket under Famous trains: Stephenson's Rocket is a real, correct locomotive; rough fit with Shinkansen/Eurostar/Acela but acceptable. Not an issue.
- 978 Shark Week: real annual TV event; not an issue.

## Pack 11

- 1061 Lipstick (Hides an insect): TICK is an arachnid, not an insect. Fix: swap tile (e.g. a word hiding ANT/BEE/FLY). Def left honest.
- 1061 Coder (Hides a river): ODER is obscure. Optional swap.
- 1096 Concrete (Con + word): CRETE is an island, not a common standalone word; swap for Consul/Contest if desired.
- 1057 Maze (Sounds like a veggie): MAIZE is a grain/corn; weak fit. Optional swap.
- 1069 Prints (Sounds like royalty): PRINCE is only a near-homophone of "prints". Suggest replacing.
- 1034 Scream (Leaves a color): CREAM is a weak color. Optional swap. (1087 Malt vs Grains overlap: not an issue, Malt is in the country category and isn't a standard grain.)
- Mild: alcohol themes in 1029 Last Call and 1100 Backward drink (lager, rum, ale, port); likely fine but note for family-friendly review.

## Pack 12

- 1196 Hebrides ("Hides a cheese"): hides no cheese (HEBRIDES has BRID, not BRIE). Honest plain def kept; validator error expected. Fix: swap tile, e.g. "Bribery" (BRIE).
- 1121 Realm ("Ends with a tree"): ends ALM, not ELM. Honest plain def kept (no validator error because "Ends with" has no mark rule, but the tile is wrong). Fix: swap e.g. "Overwhelm".
- 1109 Might ~ MITE, Tic ~ TICK: mites and ticks are arachnids, not insects. Defs say "related to spiders" honestly. Fix: reword category ("Sounds like a bug" / "critter") or swap tiles. Same for 1136 First Impressions, Ticket (TICK) under "Starts with an insect".
- 1148 Snag (S+NAG) and Slime (S+LIME): NAG is an old horse, LIME is a fruit/tree; loose fits for "S + an animal" / "S + a tree". Confirmed minor; consider swapping if a clean option exists.
- 1128 Coup ~ COUPE: US "coupe" is often said "koop"; weak homophone. Optional swap.
- Writer's other notes: none unconfirmed.

## Pack 13

- 1213 / 1288: broken Hides tiles, see above.
- 1217 Mince ~ MINTS: only a homophone in casual US speech. Confirmed loose; propose swapping for a cleaner homophone of a sweet.
- 1231 Peeking ~ PEKING: Peking is an old name for Beijing; "Sounds like a city" still valid but dated. Low priority; optional swap.
- 1248 Crisis (hides ISIS): ISIS is also an extremist group name; uncomfortable in a family game. Propose swapping to another god tile, e.g. Adhering (HERA).
- 1278 Bottoms Up: all-cocktail category (alcohol theme) in a family game. Propose reframing as mocktails/drinks or flag as adult content.
- 1253 Bead ~ LEAD: not an issue: BEAD is one letter off LEAD (B for L), valid.

## Pack 14

- 1384 Slang Thesaurus, Drunk row (Pickled, Stewed, Plastered, Hammered): defs are neutral ("Slang for intoxicated"), but the group is alcohol slang, so family-friendliness is questionable. Proposed fix: swap the row for a neutral slang group (e.g. "Silly" or "Excited").
- 1382 Produce Varieties, Satsuma under Plums: real Japanese plum variety but far better known as a mandarin; obscure and ambiguous. Proposed fix: swap for Victoria or Santa Rosa. Writer's issue confirmed.
- 1399 Animal Instincts, Beetle as a verb: valid ("to scurry") but weak. Proposed fix: swap for a stronger verb, e.g. Hound in the Mammal row or Parrot in the Bird row. Writer's issue confirmed as weak, not wrong.
- 1315 Herb Garden Tools, Roux ~ RUE: not an issue, roux and rue are genuine US homophones ("roo").
- 1384 Spent (Tired row) could also mean out of money (Broke row): minor overlap; proposed fix: swap Spent for Wiped.

## Pack 15

- 1497 Regal: reversed is LAGER (a drink), not a food. Rename category to "Backward, a food or drink" or swap tile. (Confirms writer note.) Def left honest.
- 1419 Earn/ERNE: obscure homophone for a bird category. Swap for an easier one (e.g. "Hoot" no; try "Hen" style tile like "Seagull" pair). Confirms writer note.
- 1455 Florida under "Things with keys": stretch (Florida Keys). Swap to Piano/Map. Confirms writer note.
- 1442 Camera (ERA) and Peony (EON) under "Hides a time unit": ERA/EON are loose as units of time, though accurate. Minor; confirms writer note, not an error.
- 1460 Corbel under "Arch styles": a corbel is a bracket, not an arch style (corbel arch exists but obscure). Consider swapping for Round or Tudor.
- 1469 Slam under "Grand ___": fine, but "Little ___" tile Italy relies on "Little Italy" neighborhood; acceptable. Not an issue.
- 1470 Rye is also a bread (1427 Sandwich Shop breads) in a different puzzle only; not an issue within pack.

## Pack 16

- 1508 · Actress: "Hides a vegetable" but ACTRESS has no CRESS. Honest plain def kept; expected validator error. Swap tile (e.g. Crescent). Confirmed.
- 1514 · Neck (Red ___): "redneck" is mildly pejorative; def says so neutrally. Proposed swap to Cross or Wine. Confirmed (minor).
- 1561 · Job, Degas, Rainier, Polish ("Sounds new capitalized"): category is vague; defs identify the capitalized meaning only. Proposed rename e.g. "Capitalized, said differently". Confirmed.
- 1555 · Condor (golf) is obscure; Hold (tennis/law) weak. Confirmed.
- 1575 · Hive vs Swarm (both bees) and Cloud/Swarm overlap; Smack/Bloom both jellyfish by design. Minor overlap, proposed fix: swap Hive for another insect group (e.g. Colony, ants).
- 1535 · Peabody: a real ballroom dance, but obscure under "Standard ballroom". Writer's concern (1636 Named for Places, 1628, 1668 etc. in thr-issues) belong to other packs: not checked here.
- Writer notes for 1559/1568/1581 etc.: not an issue, no fake marks found; Front Runners marks (1568) and Letter Perfect marks (1595) verified correct.

## Pack 17

- 1662 Verb Agreement · Wind ("break wind"): crude. Confirmed. Def is already mild; proposed fix: swap tile to Ground/Bread.
- 1636 Named for Places · Peabody: dance is named for its creator, not a place (def notes the Massachusetts city only). Confirmed; swap tile. Balboa is weak (Balboa Peninsula/pavilion, CA); Worsted and Madras obscure but accurate.
- 1668 Fill the Pantry · Capri/Uni/Mag/Cutie: Capri+corn works (CAPRICORN) but not pantry items; title loose for Unicorn, Magpie, Cutie pie. Proposed: retitle the puzzle or swap to food compounds.
- 1628 Lost in Translation · Once marked as the whole word (honest, valid); Science/Smile/Shelf/Yacht/Lotto fragments (CIEN, MIL, ELF, ACHT, OTTO) are obscure. Low priority.
- 1659 Crowned Heads first names ambiguous (Louis/Henri/Philippe, Ivan/Boris share names across lists): not a real fit problem, only loose. 1675 Tough Crowd Chough pronunciation-dependent: confirmed minor (CHUFF is standard). 1676 Unicorn/Whale: not an issue, defs are accurate market slang. 1685 Send/Flash close: not an issue, defs distinguish them.

## Pack 18

- 1722 "Anagram of a number": There and Ether both anagram THREE (two tiles, same answer). Fix: swap one tile. Confirmed.
- 1736 "Named a planet": Pluto is a dwarf planet, not a planet. Fix: swap (e.g. Saturn, Mercury, Mars, Venus). Woden is obscure but valid. Confirmed.
- 1710 "Dam types": Arch also fits Bridge types (arch bridge) and is a vault shape. Fix: swap for Rockfill or similar. Confirmed.
- 1750 "Fragrance strengths": Attar is a perfume oil type, not a concentration level. Fix: swap for Toilette/Eau de parfum. Confirmed.
- 1714 "Sounds like card stuff": Auntie/ANTE is accent-dependent (many US speakers say AWN-tee). Fix: swap, e.g. Bored/BOARD? or Hart is fine; use another card word. Hays/HAZE, Hart/HEART, Nave/KNAVE are fine. Tun/TON and Not/KNOT are real homophones but obscure/loose. Partly confirmed.
- 1767 "Plural ends in -i / -ae": Cactus, Fungus, Antenna also take regular plurals (cactuses, funguses, antennas). Defs say "can be". Loose but acceptable. Low priority.
- 1785 Ramble (RAM) etc.: not an issue, all hides verified (Ramble, Appeal, Webster, Bugle, Unclear, Pumpkin all contain their words).

## Pack 19

- 1890 · Frog: "Cockney around home" but Frog = road (frog and toad), which is outside the home. Fix: rename category (e.g. "Cockney around town") or swap tile. Confirmed.
- 1822 · Gnats: ANGST is a borderline "emotion" (anxiety/dread). Minor; acceptable, optional swap.
- 1858 · Pink: verb sense (cut a zigzag edge) is obscure but accurate. Minor.
- 1865 · Ruler: "things with feet" is weak (ruler measures feet rather than having them). Proposed swap, e.g. Hill/Table/Bed.
- 1814 · Ant/AUNT: accent-dependent homophone (US-regional); minor.

## Pack 20

- 1993 "Two double letters": Bookkeeper (OO,KK,EE) and Committee (MM,TT,EE) have three double letters; confirmed. Swap for words with exactly two pairs, e.g. Cassette (SS,TT) and Giggle-style picks; Brian to choose.
- 1953 "Add S, get a weapon": bare tile Hell is borderline for family-friendly; confirmed. Swap, e.g. Tab (STAB).
- 1905 "Under Wraps": Charming also hides CHAR (a fish), so it fits both Body part and Fish; writer already herring-marked (~). Not an issue beyond herring.
- 1912 "Say It Again": Hoarse/horse merge only in some US accents (horse-hoarse merger is common but not universal). Minor; keep.
- 1960 "Common Ground": not an issue: mild overlap only, each tile has a clear verb.
- 1975 "Wild Verbs": not an issue.

## Event packs 101–103

| Puzzle id · tile | Issue | Proposed fix |
|---|---|---|
| 10216 Hidden Christmas · Retreat | Hides no TREE (r-e-t-r-e-a-t has "tre" only). Honest def kept; validator error remains. | Swap tile for a word that truly hides TREE (e.g. "Streets"). |
| 10216 Hidden Christmas · Treaty | Hides no TREE ("trea"). Honest def kept; validator error remains. | Swap tile, Brian to choose a real TREE-hider (e.g. "Streets", "Oftree"-style words; "Entrees" works). |

Notes: no fake marks found; all hidden-word marks in 10015 and 10216 sit on the exact letters. Not an issue: 10115 Jack ("applejack", strong apple drink) judged acceptable; 10206 Hot toddy/Mulled wine neutral wording.
