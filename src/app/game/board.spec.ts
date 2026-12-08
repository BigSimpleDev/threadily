import { puzzle } from '../entities/entities';
import {
    addHearts, board_state, boardFits, canShowDef, categoryOf, hint, isWon, lockIn, markSegments, newBoard, place, shuffle,
    solvedBoard, unplace
} from './board';

const P: puzzle = {
    id: 7, rating: 3,
    categories: [
        { name: 'Card games', tiles: ['Hearts', 'Spades', 'Rummy', 'Solitaire'] },
        { name: 'Tree parts', tiles: ['Trunk', 'Bark', 'Branch', 'Root'] },
        { name: 'Yoga poses', tiles: ['Cobra', 'Warrior', 'Tree', 'Crow'] }
    ]
};

function fill(s: board_state, ci: number, tiles: string[]): board_state {
    return tiles.reduce((acc, t) => place(acc, t, ci), s);
}

describe('board rules', () => {
    let s: board_state;

    beforeEach(() => {
        s = newBoard(P, 3);
    });

    describe('newBoard + shuffle', () => {
        it('puts every tile in the pool once, with empty categories', () => {
            expect(s.pool.length).toBe(12);
            expect(new Set(s.pool).size).toBe(12);
            expect(s.categories.every(c => c.slots.length === 0 && !c.locked)).toBeTrue();
            expect(s.hearts).toBe(3);
        });

        it('shuffle is a permutation and leaves the input untouched', () => {
            const src = [1, 2, 3, 4, 5, 6];
            const out = shuffle(src, () => 0);
            expect(out.sort()).toEqual([1, 2, 3, 4, 5, 6]);
            expect(src).toEqual([1, 2, 3, 4, 5, 6]);
        });

        it('shuffle actually reorders with a non-trivial rng', () => {
            const out = shuffle([1, 2, 3, 4], () => 0);
            expect(out).not.toEqual([1, 2, 3, 4]);
        });
    });

    describe('place / unplace', () => {
        it('moves a tile from the pool into a category', () => {
            s = place(s, 'Hearts', 0);
            expect(s.categories[0].slots).toEqual(['Hearts']);
            expect(s.pool).not.toContain('Hearts');
        });

        it('moves a tile between open categories', () => {
            s = place(s, 'Tree', 1);
            s = place(s, 'Tree', 2);
            expect(categoryOf(s, 'Tree')).toBe(2);
            expect(s.categories[1].slots).toEqual([]);
        });

        it('refuses a full category', () => {
            s = fill(s, 0, ['Hearts', 'Spades', 'Rummy', 'Solitaire']);
            const before = s;
            s = place(s, 'Trunk', 0);
            expect(s).toBe(before);
        });

        it('unplace returns the tile to the end of the pool', () => {
            s = place(s, 'Hearts', 0);
            s = unplace(s, 'Hearts');
            expect(s.categories[0].slots).toEqual([]);
            expect(s.pool[s.pool.length - 1]).toBe('Hearts');
        });
    });

    describe('lockIn', () => {
        it('refuses a category that is not full', () => {
            s = place(s, 'Hearts', 0);
            expect(lockIn(s, 0).result).toBe('not-full');
        });

        it('locks a correct category and freezes its tiles', () => {
            s = fill(s, 0, ['Hearts', 'Spades', 'Rummy', 'Solitaire']);
            const r = lockIn(s, 0);
            expect(r.result).toBe('correct');
            expect(r.state.categories[0].locked).toBeTrue();
            expect(r.state.hearts).toBe(3);
            // Frozen: can't pull a tile back out or drop one in.
            expect(unplace(r.state, 'Hearts')).toBe(r.state);
            expect(place(r.state, 'Hearts', 1)).toBe(r.state);
        });

        it('a wrong set costs a heart and returns the tiles to the pool', () => {
            s = fill(s, 1, ['Trunk', 'Hearts', 'Cobra', 'Tree']);
            const r = lockIn(s, 1);
            expect(r.result).toBe('wrong');
            expect(r.state.hearts).toBe(2);
            expect(r.state.categories[1].slots).toEqual([]);
            expect(r.state.pool.length).toBe(12);
        });

        it('reports one-away when exactly one tile is wrong (still costs the heart)', () => {
            s = fill(s, 1, ['Trunk', 'Bark', 'Branch', 'Tree']);
            const r = lockIn(s, 1);
            expect(r.result).toBe('one-away');
            expect(r.state.hearts).toBe(2);
        });

        it('a repeated wrong set says already-guessed and costs nothing', () => {
            s = fill(s, 1, ['Trunk', 'Bark', 'Branch', 'Tree']);
            s = lockIn(s, 1).state;
            // Same four, different placement order.
            s = fill(s, 1, ['Tree', 'Branch', 'Bark', 'Trunk']);
            const r = lockIn(s, 1);
            expect(r.result).toBe('already');
            expect(r.state.hearts).toBe(2);
            expect(r.state.categories[1].slots.length).toBe(4);
        });

        it('the same tiles in a different category are a fresh guess', () => {
            s = fill(s, 1, ['Trunk', 'Bark', 'Branch', 'Tree']);
            s = lockIn(s, 1).state;
            s = fill(s, 2, ['Trunk', 'Bark', 'Branch', 'Tree']);
            expect(lockIn(s, 2).result).toBe('wrong');
        });

        it('hearts never go below zero', () => {
            s = { ...s, hearts: 0 };
            s = fill(s, 1, ['Trunk', 'Bark', 'Branch', 'Tree']);
            expect(lockIn(s, 1).state.hearts).toBe(0);
        });
    });

    describe('addHearts (ad refill)', () => {
        it('adds hearts and keeps the board', () => {
            s = place({ ...s, hearts: 0 }, 'Hearts', 0);
            const r = addHearts(s, 3);
            expect(r.hearts).toBe(3);
            expect(r.categories[0].slots).toEqual(['Hearts']);
        });
    });

    describe('hint', () => {
        it('places and pins one correct tile', () => {
            const r = hint(s)!;
            expect(r).not.toBeNull();
            const c = r.state.categories[r.category];
            expect(c.answer).toContain(r.tile);
            expect(c.slots).toContain(r.tile);
            expect(c.pinned).toEqual([r.tile]);
            expect(r.state.pool).not.toContain(r.tile);
            // Pinned tiles can't be removed.
            expect(unplace(r.state, r.tile)).toBe(r.state);
        });

        it('pulls the tile out of a wrong category', () => {
            // Every Tree-parts tile is placed elsewhere except Root.
            s = fill(s, 2, ['Trunk', 'Bark', 'Branch']);
            s = fill(s, 0, ['Hearts', 'Spades', 'Rummy', 'Solitaire']);
            s = lockIn(s, 0).state;
            const r = hint(s)!;
            // Tree parts has 4 missing, the most → hint targets it.
            expect(r.category).toBe(1);
            expect(categoryOf(r.state, r.tile)).toBe(1);
        });

        it('fixes a full wrong row by bouncing its wrong tile', () => {
            // Make tree parts the only open category with missing tiles.
            s = fill(s, 0, ['Hearts', 'Spades', 'Rummy', 'Solitaire']);
            s = lockIn(s, 0).state;
            s = fill(s, 2, ['Cobra', 'Warrior', 'Crow', 'Root']);
            s = fill(s, 1, ['Trunk', 'Bark', 'Branch', 'Tree']);
            // Yoga misses Tree (1), Tree parts misses Root (1); tie → lower index (1).
            const r = hint(s)!;
            expect(r.category).toBe(1);
            expect(r.tile).toBe('Root');
            const tp = r.state.categories[1];
            expect(tp.slots).toContain('Root');
            expect(tp.slots.length).toBe(4);
            expect(tp.slots).not.toContain('Tree');
            expect(r.state.pool).toContain('Tree');
        });

        it('returns null once everything is locked', () => {
            for (let ci = 0; ci < 3; ci++) {
                s = fill(s, ci, P.categories[ci].tiles);
                s = lockIn(s, ci).state;
            }
            expect(hint(s)).toBeNull();
        });
    });

    describe('isWon', () => {
        it('is true only when every category is locked', () => {
            expect(isWon(s)).toBeFalse();
            for (let ci = 0; ci < 3; ci++) {
                s = fill(s, ci, P.categories[ci].tiles);
                s = lockIn(s, ci).state;
            }
            expect(isWon(s)).toBeTrue();
        });
    });

    describe('tile definitions', () => {
        const defs = { Hearts: { text: 'A card game.' }, Trunk: { text: 'The main stem.' }, Tree: { text: 'A pose.' }, Cobra: { text: 'A pose.' } };

        it('only locked or hint-pinned tiles can show a def, and only when one exists', () => {
            s = fill(s, 0, P.categories[0].tiles);
            s = lockIn(s, 0).state;
            expect(canShowDef(s, 'Hearts', defs)).withContext('locked').toBeTrue();
            expect(canShowDef(s, 'Spades', defs)).withContext('locked, no def').toBeFalse();
            expect(canShowDef(s, 'Trunk', defs)).withContext('pool').toBeFalse();
            s = place(s, 'Trunk', 1);
            expect(canShowDef(s, 'Trunk', defs)).withContext('unlocked placed').toBeFalse();
            s = hint(s)!.state; // pins a Yoga poses tile (fewest correct placed)
            const pinned = s.categories[2].pinned[0];
            expect(canShowDef(s, pinned, defs)).withContext('pinned').toBe(pinned in defs);
            expect(canShowDef(s, 'Hearts', undefined)).withContext('puzzle without defs').toBeFalse();
            expect(canShowDef(s, 'constructor', defs)).toBeFalse();
        });

        it('a pinned tile with a def shows it before its row is locked', () => {
            const r = hint(s)!;
            const tile = r.tile;
            expect(canShowDef(r.state, tile, { [tile]: { text: 'x' } })).toBeTrue();
        });

        it('markSegments splits the tile into highlighted runs', () => {
            expect(markSegments('Shine', [[0, 4]])).toEqual([{ text: 'Shin', hit: true }, { text: 'e', hit: false }]);
            expect(markSegments('Often', [[2, 5]])).toEqual([{ text: 'Of', hit: false }, { text: 'ten', hit: true }]);
            expect(markSegments('Pigtail', [[0, 3], [3, 7]])).toEqual([{ text: 'Pig', hit: true }, { text: 'tail', hit: true }]);
            expect(markSegments('Pancake')).toEqual([{ text: 'Pancake', hit: false }]);
            expect(markSegments('Ab', [[1, 9]])).toEqual([{ text: 'A', hit: false }, { text: 'b', hit: true }]);
        });

        it('solvedBoard is fully locked in authored order', () => {
            const b = solvedBoard(P, 2);
            expect(isWon(b)).toBeTrue();
            expect(b.pool).toEqual([]);
            expect(b.categories[1].slots).toEqual(P.categories[1].tiles);
            expect(b.hearts).toBe(2);
        });
    });

    describe('boardFits (resume guard)', () => {
        it('accepts a board of this puzzle mid-play, including a JSON round trip', () => {
            const mid = lockIn(fill(s, 0, ['Hearts', 'Spades', 'Rummy', 'Solitaire']), 0).state;
            expect(boardFits(mid, P)).toBeTrue();
            expect(boardFits(JSON.parse(JSON.stringify(place(mid, 'Tree', 1))), P)).toBeTrue();
        });

        it('rejects another puzzle, a changed answer key, or lost / duplicated tiles', () => {
            expect(boardFits({ ...s, puzzleId: 8 }, P)).toBeFalse();
            const edited: puzzle = { ...P, categories: [P.categories[0], P.categories[1], { name: 'Yoga poses', tiles: ['Cobra', 'Warrior', 'Tree', 'Lotus'] }] };
            expect(boardFits(s, edited)).toBeFalse();
            expect(boardFits({ ...s, pool: s.pool.slice(1) }, P)).toBeFalse();
            expect(boardFits({ ...s, pool: [...s.pool, s.pool[0]] }, P)).toBeFalse();
            expect(boardFits({ ...s, categories: s.categories.slice(1) }, P)).toBeFalse();
        });
    });
});
