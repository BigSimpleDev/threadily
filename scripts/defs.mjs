// Tile definitions: the parser and checks for content/defs/packNN.txt, shared
// by build-puzzles.mjs (merges them into the pack JSON) and validate-puzzles.mjs
// (re-checks the sources and that the JSON is up to date).
//
// Source format — one block per puzzle, in content/packNN.txt order:
//
//   # Pack 1 definitions. Blocks follow content/pack01.txt order; the @ line repeats id + title as a check.
//   @ 1 | Breakfast or Dessert
//   Pancake: A flat, round cake of batter cooked on a griddle.
//   Shindig: [Shin]dig | A lively party. Hides SHIN.
//
// `@ <id> | <title>` starts a block (global puzzle id, the puzzle's title).
// `Tile: text` is a plain entry. `Tile: <marked> | text` is a marked entry:
// <marked> is the tile with [ ] around each highlighted part, and with the
// brackets removed it must equal the tile exactly. Lines starting with # are
// comments.

// Flip to true once every pack has its defs file (agenda #17, merge step):
// missing files, puzzle blocks and tile entries then fail validation instead
// of warning. Every other defs check is already an error.
export const DEFS_REQUIRED = false;

export const DEF_MAX_CHARS = 110;

// Wordplay categories, matched against the category name in order (first hit
// wins). Content and the validator both go through wordplayKind(), so they can
// never disagree about which tiles need what.
//   mark: true  → every tile in the category needs [ ] marks (error without)
//   caps        → the note must name a CAPS word that passes this check:
//                 'anagram'      a true anagram of the tile
//                 'reversed'     the tile spelled backward
//                 'reversed-mark' the marked part spelled backward
// Kinds without `mark` should still mark a substring answer where there is
// one (Starts with / Ends with) — reviewers check that, the validator doesn't.
export const WORDPLAY_PATTERNS = [
    // "Hides a body part": Shindig → [Shin]dig.
    { kind: 'hides', test: /^hides\b/i, mark: true },
    // "Hidden in a state": the tile *is* the hidden part (Mass in Massachusetts).
    { kind: 'hidden-in', test: /^hidden in\b/i },
    // "Reversed, an animal" / "Backward, a food": the whole tile reversed.
    { kind: 'reversed', test: /^(reversed|backward),/i, caps: 'reversed' },
    // "Backward body part" / "Backward number inside": a reversed word hidden
    // in the tile (Pilot → [Pil]ot, LIP).
    { kind: 'backward-inside', test: /^backward\b/i, mark: true, caps: 'reversed-mark' },
    // "Anagram of a body part" / "Anagrams of STOP".
    { kind: 'anagram', test: /^anagrams?\b/i, caps: 'anagram' },
    // "Body part + a letter", "Animal + animal", "Be + word", "Con + word".
    { kind: 'plus', test: /\s\+\s|\+\s*word$/i, mark: true },
    { kind: 'sounds', test: /\bsounds like\b/i },
    { kind: 'letters', test: /^letters in\b/i },
    { kind: 'edge', test: /^(starts|begins|ends) (with|in)\b|^ends how\b/i },
    { kind: 'add', test: /^(add|drop the|end letter)\b/i },
    // "___ball", "Sun___": the tile fills the blank.
    { kind: 'blank', test: /___/ }
];

export function wordplayPattern(categoryName) {
    return WORDPLAY_PATTERNS.find(p => p.test.test(categoryName)) ?? null;
}

export function wordplayKind(categoryName) {
    return wordplayPattern(categoryName)?.kind ?? null;
}

// Parse a marked spelling like "[Pig][tail]" into the plain tile and its
// [start, end) ranges. Returns { error } on bad brackets.
export function parseMarked(marked) {
    let plain = '';
    let open = -1;
    const mark = [];
    for (const ch of marked) {
        if (ch === '[') {
            if (open >= 0) return { error: 'nested "["' };
            open = plain.length;
        } else if (ch === ']') {
            if (open < 0) return { error: 'stray "]"' };
            if (plain.length === open) return { error: 'empty "[]"' };
            mark.push([open, plain.length]);
            open = -1;
        } else {
            plain += ch;
        }
    }
    if (open >= 0) return { error: 'unclosed "["' };
    if (!mark.length) return { error: 'no [ ] marks' };
    return { plain, mark };
}

const letters = s => s.toLowerCase().replace(/[^a-z]/g, '');
const reverse = s => [...s].reverse().join('');
const sorted = s => [...s].sort().join('');

// CAPS words in a note, single and as runs ("DIRTY ROOM"), letters only.
export function capsWords(text) {
    const out = [];
    const tokens = text.match(/\b[A-Z]{2,}\b|[^A-Z\s]+/g) ?? [];
    let run = [];
    const flush = () => {
        if (run.length > 1) out.push(letters(run.join('')));
        run = [];
    };
    for (const t of tokens) {
        if (/^[A-Z]{2,}$/.test(t)) {
            out.push(letters(t));
            run.push(t);
        } else flush();
    }
    flush();
    return out;
}

export function isAnagram(a, b) {
    const x = letters(a);
    const y = letters(b);
    return x.length > 0 && x !== y && sorted(x) === sorted(y);
}

export function isReversed(word, of) {
    return letters(word).length > 0 && letters(word) === reverse(letters(of));
}

export function markedText(tile, mark) {
    return (mark ?? []).map(([s, e]) => tile.slice(s, e)).join('');
}

// ── Parsing ─────────────────────────────────────────────────────────────
// Returns { blocks: [{ id, title, line, entries: [{ tile, text, mark?, line }] }], errors }.
export function parseDefs(src, file = 'defs') {
    const blocks = [];
    const errors = [];
    let cur = null;
    src.split(/\r?\n/).forEach((raw, ln) => {
        const line = raw.trim();
        const where = `${file}:${ln + 1}`;
        if (!line || line.startsWith('#')) return;
        if (line.startsWith('@')) {
            const [head, ...rest] = line.slice(1).split('|').map(s => s.trim());
            if (!/^\d+$/.test(head)) {
                errors.push(`${where}: "@" needs a puzzle id, e.g. "@ 1 | Title"`);
                cur = null;
                return;
            }
            cur = { id: +head, title: rest.join('|').trim(), line: ln + 1, entries: [] };
            blocks.push(cur);
            return;
        }
        if (!cur) { errors.push(`${where}: entry outside a valid "@ id | title" block`); return; }
        // Split on the first ": " so tiles that contain a bare colon ("11:11") still parse.
        const spaced = line.indexOf(': ');
        const colon = spaced >= 0 ? spaced : line.indexOf(':');
        if (colon <= 0) { errors.push(`${where}: expected "Tile: text"`); return; }
        const tile = line.slice(0, colon).trim();
        let text = line.slice(colon + 1).trim();
        const entry = { tile, text, line: ln + 1 };
        const bar = text.indexOf('|');
        if (bar >= 0) {
            const marked = text.slice(0, bar).trim();
            text = text.slice(bar + 1).trim();
            if (!marked.includes('[')) {
                errors.push(`${where}: "|" is only for marked entries ("${tile}: [Ma]rked | text")`);
                return;
            }
            const m = parseMarked(marked);
            if (m.error) { errors.push(`${where}: "${marked}" — ${m.error}`); return; }
            if (m.plain !== tile) {
                errors.push(`${where}: marked spelling "${marked}" reads "${m.plain}", not the tile "${tile}"`);
                return;
            }
            entry.mark = m.mark;
        } else if (/[[\]]/.test(text)) {
            errors.push(`${where}: [ ] marks go in a marked spelling before " | " ("${tile}: [Ma]rked | text")`);
            return;
        }
        entry.text = text;
        if (!text) { errors.push(`${where}: "${tile}" has an empty definition`); return; }
        if (text.length > DEF_MAX_CHARS) {
            errors.push(`${where}: "${tile}" definition is ${text.length} chars; max ${DEF_MAX_CHARS}`);
            return;
        }
        if (cur.entries.some(e => e.tile === tile)) {
            errors.push(`${where}: duplicate entry for "${tile}" in @ ${cur.id}`);
            return;
        }
        cur.entries.push(entry);
    });
    return { blocks, errors };
}

// ── Checks against the puzzles ──────────────────────────────────────────
// Matches parsed blocks to `puzzles` (one pack, authored order). Returns
// errors, warnings, the matched blocks keyed by puzzle id, and coverage stats.
export function checkDefs(puzzles, parsed, { file = 'defs', required = DEFS_REQUIRED } = {}) {
    const errors = [...parsed.errors];
    const warnings = [];
    const missing = (msg) => (required ? errors : warnings).push(msg);
    const byId = new Map(puzzles.map(p => [p.id, p]));
    const matched = new Map();
    const stats = { puzzles: puzzles.length, puzzlesWithDefs: 0, tiles: 0, tilesWithDefs: 0 };
    let prev = -Infinity;

    for (const b of parsed.blocks) {
        const where = `${file}:${b.line} (@ ${b.id})`;
        const p = byId.get(b.id);
        if (!p) {
            const ids = puzzles.length ? ` (ids ${puzzles[0].id}–${puzzles[puzzles.length - 1].id})` : '';
            errors.push(`${where}: no puzzle with id ${b.id} in this pack${ids}`);
            continue;
        }
        if (matched.has(b.id)) { errors.push(`${where}: duplicate block for puzzle ${b.id}`); continue; }
        if (b.id < prev) errors.push(`${where}: blocks must follow the puzzle file order (${b.id} after ${prev})`);
        prev = b.id;
        if (b.title !== (p.title ?? '')) {
            errors.push(`${where}: title "${b.title}" doesn't match the puzzle title "${p.title ?? ''}"`);
        }
        matched.set(b.id, b);

        for (const e of b.entries) {
            const ew = `${file}:${e.line} (@ ${b.id} ${e.tile})`;
            const ci = p.categories.findIndex(c => c.tiles.includes(e.tile));
            if (ci < 0) {
                const near = p.categories.flatMap(c => c.tiles).find(t => t.toLowerCase() === e.tile.toLowerCase());
                errors.push(`${ew}: puzzle ${b.id} has no tile "${e.tile}"${near ? ` (did you mean "${near}"?)` : ''}`);
                continue;
            }
            const cat = p.categories[ci].name;
            for (const msg of entryProblems(e.tile, e.text, e.mark, cat)) errors.push(`${ew}: ${msg}`);
            for (const msg of entryWarnings(e.tile, e.text)) warnings.push(`${ew}: ${msg}`);
        }
        const have = new Set(b.entries.map(e => e.tile));
        const absent = p.categories.flatMap(c => c.tiles).filter(t => !have.has(t));
        if (absent.length) missing(`${where}: no def for ${absent.map(t => `"${t}"`).join(', ')}`);
    }

    for (const p of puzzles) {
        const n = p.categories.reduce((k, c) => k + c.tiles.length, 0);
        stats.tiles += n;
        const b = matched.get(p.id);
        if (!b) {
            if (required) errors.push(`${file}: no block for puzzle ${p.id}${p.title ? ` (${p.title})` : ''}`);
            continue;
        }
        stats.puzzlesWithDefs++;
        const tiles = new Set(p.categories.flatMap(c => c.tiles));
        stats.tilesWithDefs += b.entries.filter(e => tiles.has(e.tile)).length;
    }
    if (!required && stats.puzzlesWithDefs < stats.puzzles) {
        warnings.push(`${file}: defs for ${stats.puzzlesWithDefs}/${stats.puzzles} puzzles (missing defs warn until DEFS_REQUIRED)`);
    }
    return { errors, warnings, matched, stats };
}

// Errors for one entry, given the category it sits in.
export function entryProblems(tile, text, mark, categoryName) {
    const out = [];
    const pat = wordplayPattern(categoryName);
    if (!pat) return out;
    if (pat.mark && !mark) out.push(`"${categoryName}" needs the hidden part marked, e.g. "${tile}: [${tile.slice(0, 2)}]${tile.slice(2)} | …"`);
    // "Hides BAT": the mark must be that word.
    // Only "Hides BAT"-style names name the hidden word; "Hides a NATO letter" describes a class.
    const target = pat.kind === 'hides' ? categoryName.match(/^Hides\s+([A-Z]{2,})\b/)?.[1] : null;
    if (target && mark && letters(markedText(tile, mark)) !== letters(target)) {
        out.push(`marked "${markedText(tile, mark)}" isn't ${target}`);
    }
    const caps = capsWords(text);
    if (pat.caps === 'anagram' && !caps.some(w => isAnagram(w, tile))) {
        out.push(caps.length
            ? `no CAPS word in the note is an anagram of "${tile}"`
            : `anagram note must name the source word in CAPS`);
    }
    if (pat.caps === 'reversed' && !caps.some(w => isReversed(w, tile))) {
        out.push(caps.length
            ? `no CAPS word in the note is "${tile}" reversed (${reverse(letters(tile)).toUpperCase()})`
            : `reversed note must name the reversed word in CAPS`);
    }
    if (pat.caps === 'reversed-mark' && mark) {
        const part = markedText(tile, mark);
        if (!caps.some(w => isReversed(w, part))) {
            out.push(`note must name the marked "${part}" reversed in CAPS (${reverse(letters(part)).toUpperCase()})`);
        }
    }
    return out;
}

// Writing-rule nudges: warnings, not errors.
export function entryWarnings(tile, text) {
    const out = [];
    const t = tile.toLowerCase();
    const lead = text.toLowerCase();
    if (lead.startsWith(t) && !/[a-z]/.test(lead.charAt(t.length))) out.push('starts with the tile word itself');
    if (/\p{Extended_Pictographic}/u.test(text)) out.push('contains an emoji');
    return out;
}

// ── Merge ───────────────────────────────────────────────────────────────
// The `defs` object for one puzzle, keyed by tile in authored order:
// { "Shindig": { "text": "…", "mark": [[0, 4]] }, "Pancake": { "text": "…" } }.
// Entries naming tiles the puzzle doesn't have are dropped (checkDefs reports
// them). Returns undefined when nothing applies.
export function defsFor(p, block) {
    if (!block) return undefined;
    const byTile = new Map(block.entries.map(e => [e.tile, e]));
    const out = {};
    for (const t of p.categories.flatMap(c => c.tiles)) {
        const e = byTile.get(t);
        if (!e) continue;
        out[t] = e.mark ? { text: e.text, mark: e.mark } : { text: e.text };
    }
    return Object.keys(out).length ? out : undefined;
}

// ── Cross-puzzle consistency ────────────────────────────────────────────
// `items`: { tile, category, text, where }. Warns when the same word under the
// same category name reads differently across puzzles.
export function consistencyWarnings(items) {
    const groups = new Map();
    for (const it of items) {
        const key = `${it.category.trim().toLowerCase()}|${it.tile.trim().toLowerCase()}`;
        if (!groups.has(key)) groups.set(key, new Map());
        const texts = groups.get(key);
        if (!texts.has(it.text)) texts.set(it.text, []);
        texts.get(it.text).push(it.where);
    }
    const out = [];
    for (const [key, texts] of groups) {
        if (texts.size < 2) continue;
        const [category, tile] = key.split('|');
        const variants = [...texts].map(([text, wheres]) => `${wheres.join(', ')}: "${text}"`).join(' / ');
        out.push(`"${tile}" under "${category}" reads differently — ${variants}`);
    }
    return out;
}
