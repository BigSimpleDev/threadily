import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    parseDefs, parseMarked, checkDefs, defsFor, wordplayKind, wordplayPattern, WORDPLAY_PATTERNS,
    isAnagram, isReversed, capsWords, consistencyWarnings, DEF_MAX_CHARS
} from './defs.mjs';

const PUZZLES = [
    {
        id: 1, title: 'Breakfast or Dessert',
        categories: [
            { name: 'Breakfast', tiles: ['Pancake', 'Waffle', 'Omelet', 'Cereal'] },
            { name: 'Dessert', tiles: ['Brownie', 'Cupcake', 'Sundae', 'Pie'] }
        ]
    },
    {
        id: 2, title: 'Hidden in Plain Sight',
        categories: [
            { name: 'Hides a body part', tiles: ['Shindig', 'Charming', 'Legacy', 'Shipshape'] },
            { name: 'Anagram of a body part', tiles: ['Earth', 'Below', 'Gel', 'Ones'] },
            { name: 'Body part + a letter', tiles: ['Shine', 'Army', 'China', 'Kneel'] },
            { name: 'Reversed, an animal', tiles: ['Stab', 'Reed', 'Liar', 'Flow'] },
            { name: 'Backward body part', tiles: ['Angel', 'Israel', 'Pilot', 'Smug'] }
        ]
    }
];

const PLAIN_BLOCK = `@ 1 | Breakfast or Dessert
Pancake: A flat, round cake of batter cooked on a griddle.
Waffle: A crisp batter cake baked in a grid-patterned iron.
Omelet: Beaten eggs cooked in a pan.
Cereal: Grain flakes eaten with milk.
Brownie: A fudgy chocolate square.
Cupcake: A small frosted cake.
Sundae: Ice cream with toppings.
Pie: A baked pastry crust with a sweet filling.`;

const check = (src, opts) => checkDefs(PUZZLES, parseDefs(src, 't'), { required: false, ...opts });

test('parses plain and marked entries, skipping comments and blanks', () => {
    const { blocks, errors } = parseDefs(`# header\n\n@ 2 | Hidden in Plain Sight\nShindig: [Shin]dig | A lively party. Hides SHIN.\nPigtail: [Pig][tail] | PIG + TAIL.\n\n@ 1 | Breakfast or Dessert\nPie: A baked dish.`);
    assert.deepEqual(errors, []);
    assert.equal(blocks.length, 2);
    assert.deepEqual(blocks[0].entries[0], { tile: 'Shindig', text: 'A lively party. Hides SHIN.', line: 4, mark: [[0, 4]] });
    assert.deepEqual(blocks[0].entries[1].mark, [[0, 3], [3, 7]]);
    assert.deepEqual(blocks[1], { id: 1, title: 'Breakfast or Dessert', line: 7, entries: [{ tile: 'Pie', text: 'A baked dish.', line: 8 }] });
});

test('bracket stripping and mark offsets', () => {
    assert.deepEqual(parseMarked('[Shin]dig'), { plain: 'Shindig', mark: [[0, 4]] });
    assert.deepEqual(parseMarked('Of[ten]'), { plain: 'Often', mark: [[2, 5]] });
    assert.deepEqual(parseMarked('S[hip]sh[ape]'), { plain: 'Shipshape', mark: [[1, 4], [6, 9]] });
    assert.deepEqual(parseMarked('Big [Bend]'), { plain: 'Big Bend', mark: [[4, 8]] });
    for (const bad of ['[Sh[in]]dig', 'Shin]dig', '[Shindig', 'Sh[]indig', 'Shindig']) {
        assert.ok(parseMarked(bad).error, bad);
    }
});

test('syntax errors: spelling mismatch, stray brackets, bare "|", empty / long text, duplicates', () => {
    const src = `@ 2 | Hidden in Plain Sight
Shindig: [Shin]dag | Party.
Charming: Ch[arm]ing Pleasant.
Legacy: Legacy | Inheritance.
Shipshape:
Earth: ${'x'.repeat(DEF_MAX_CHARS + 1)}
Below: Anagram of ELBOW.
Below: Anagram of ELBOW again.`;
    const { errors } = parseDefs(src, 't');
    assert.equal(errors.length, 6, errors.join('\n'));
    assert.match(errors[0], /reads "Shindag", not the tile "Shindig"/);
    assert.match(errors[1], /\[ \] marks go in a marked spelling/);
    assert.match(errors[2], /"\|" is only for marked entries/);
    assert.match(errors[3], /empty definition/);
    assert.match(errors[4], /max 110/);
    assert.match(errors[5], /duplicate entry for "Below"/);
});

test('a plain block checks clean and merges in authored order', () => {
    const r = check(PLAIN_BLOCK);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.stats, { puzzles: 2, puzzlesWithDefs: 1, tiles: 28, tilesWithDefs: 8 });
    const d = defsFor(PUZZLES[0], r.matched.get(1));
    assert.deepEqual(Object.keys(d), PUZZLES[0].categories.flatMap(c => c.tiles));
    assert.deepEqual(d.Pancake, { text: 'A flat, round cake of batter cooked on a griddle.' });
    assert.equal(defsFor(PUZZLES[1], undefined), undefined);
});

test('wrong id or title, unknown tile, and out-of-order blocks are errors', () => {
    const r = check(`@ 2 | Hidden in Plain Sight\nShindig: [Shin]dig | Hides SHIN.\n@ 1 | Breakfast\nPancake: A cake.\nPancakes: Cakes.\npancake2: x\n@ 9 | Nope\n`);
    assert.ok(r.errors.some(e => /title "Breakfast" doesn't match/.test(e)));
    assert.ok(r.errors.some(e => /must follow the puzzle file order/.test(e)));
    assert.ok(r.errors.some(e => /no tile "Pancakes"/.test(e)));
    assert.ok(r.errors.some(e => /no puzzle with id 9/.test(e)));
    const dup = check(`${PLAIN_BLOCK}\n${PLAIN_BLOCK}`);
    assert.ok(dup.errors.some(e => /duplicate block for puzzle 1/.test(e)));
});

test('missing puzzles / tiles warn by default and error when required', () => {
    const partial = `@ 1 | Breakfast or Dessert\nPancake: A cake.`;
    const soft = check(partial);
    assert.deepEqual(soft.errors, []);
    assert.ok(soft.warnings.some(w => /no def for "Waffle"/.test(w)));
    assert.ok(soft.warnings.some(w => /defs for 1\/2 puzzles/.test(w)));
    const hard = check(partial, { required: true });
    assert.ok(hard.errors.some(e => /no def for "Waffle"/.test(e)));
    assert.ok(hard.errors.some(e => /no block for puzzle 2/.test(e)));
});

test('wordplay detection: one pattern list, marks where the pattern demands them', () => {
    assert.equal(wordplayKind('Hides a body part'), 'hides');
    assert.equal(wordplayKind('hides BAT'), 'hides');
    assert.equal(wordplayKind('Hidden in a state'), 'hidden-in');
    assert.equal(wordplayKind('Reversed, an animal'), 'reversed');
    assert.equal(wordplayKind('Backward, a food'), 'reversed');
    assert.equal(wordplayKind('Backward body part'), 'backward-inside');
    assert.equal(wordplayKind('Anagram of a body part'), 'anagram');
    assert.equal(wordplayKind('Anagrams of STOP'), 'anagram');
    assert.equal(wordplayKind('Body part + a letter'), 'plus');
    assert.equal(wordplayKind('Be + word'), 'plus');
    assert.equal(wordplayKind('Sounds like body part'), 'sounds');
    assert.equal(wordplayKind('Letters in ABC order'), 'letters');
    assert.equal(wordplayKind('Ends with a number'), 'edge');
    assert.equal(wordplayKind('___ball'), 'blank');
    assert.equal(wordplayKind('Breakfast'), null);
    assert.equal(wordplayKind('Greek letters'), null);
    const marked = WORDPLAY_PATTERNS.filter(p => p.mark).map(p => p.kind);
    assert.deepEqual(marked, ['hides', 'backward-inside', 'plus']);
    assert.equal(wordplayPattern('Sun___').mark, undefined);
});

test('a Hides / + tile without marks is an error; "Hides BAT" checks the marked word', () => {
    const r = check(`@ 2 | Hidden in Plain Sight\nShindig: A lively party. Hides SHIN.\nShine: SHIN + E.\nCharming: Ch[arm]ing | Hides ARM.\nArmy: [Arm]y | ARM + Y.`);
    assert.equal(r.errors.length, 2, r.errors.join('\n'));
    assert.ok(r.errors.every(e => /needs the hidden part marked/.test(e)));
    const bat = checkDefs([{ id: 5, title: 'T', categories: [{ name: 'Hides BAT', tiles: ['Combat', 'Batch', 'Acrobat', 'Debate'] }] }],
        parseDefs('@ 5 | T\nCombat: Com[bat] | Fighting.\nBatch: [Bat]ch | A group.\nAcrobat: Acro[ba]t | Gymnast.\nDebate: De[bat]e | Argument.'), { required: true });
    assert.deepEqual(bat.errors.length, 1);
    assert.match(bat.errors[0], /marked "ba" isn't BAT/);
});

test('anagram check: the CAPS word must be a true anagram', () => {
    assert.ok(isAnagram('HEART', 'Earth'));
    assert.ok(isAnagram('dirtyroom', 'Dormitory'));
    assert.ok(!isAnagram('EARTH', 'Earth'));
    assert.ok(!isAnagram('HEARTS', 'Earth'));
    assert.deepEqual(capsWords('Anagram of DIRTY ROOM, not a TV.'), ['dirty', 'room', 'dirtyroom', 'tv']);
    const r = check(`@ 2 | Hidden in Plain Sight\nEarth: Anagram of HEART. Our home planet.\nBelow: Anagram of BOWEL.\nGel: Anagram of LEGS.\nOnes: Anagram of nose.`);
    assert.equal(r.errors.length, 2, r.errors.join('\n'));
    assert.match(r.errors[0], /Gel.*no CAPS word in the note is an anagram/);
    assert.match(r.errors[1], /Ones.*must name the source word in CAPS/);
});

test('reversed check: whole tile, and the marked part for "Backward X" inside', () => {
    assert.ok(isReversed('DESSERTS', 'Stressed'));
    assert.ok(!isReversed('DESERTS', 'Stressed'));
    const r = check(`@ 2 | Hidden in Plain Sight
Stab: Reversed, it spells BATS.
Reed: Reversed, it spells DEER.
Liar: Reversed, it spells LIAR.
Flow: Spelled backward, a wolf.
Pilot: [Pil]ot | Hides LIP, backward.
Smug: [Smug] | Backward, it spells GUMS.
Angel: An[gel] | Hides LEGS, backward.
Israel: Israel, with EAR backward inside.`);
    assert.equal(r.errors.length, 4, r.errors.join('\n'));
    assert.match(r.errors[0], /Liar.*is "Liar" reversed \(RAIL\)/);
    assert.match(r.errors[1], /Flow.*must name the reversed word in CAPS/);
    assert.match(r.errors[2], /Angel.*marked "gel" reversed in CAPS \(LEG\)/);
    assert.match(r.errors[3], /Israel.*needs the hidden part marked/);
});

test('writing-rule nudges are warnings', () => {
    const r = check(`@ 1 | Breakfast or Dessert\nPie: Pie crust filled with fruit.\nCupcake: Cupcakes are small cakes 🧁.`);
    assert.deepEqual(r.errors, []);
    assert.ok(r.warnings.some(w => /Pie.*starts with the tile word/.test(w)));
    assert.ok(r.warnings.some(w => /Cupcake.*emoji/.test(w)));
    assert.ok(!r.warnings.some(w => /Cupcake.*starts with/.test(w)));
});

test('same word under the same category name with different text warns', () => {
    const w = consistencyWarnings([
        { tile: 'Mars', category: 'Planets', text: 'The red planet.', where: 'id 9' },
        { tile: 'mars', category: 'planets', text: 'The fourth planet.', where: 'id 200' },
        { tile: 'Mars', category: 'Candy bars', text: 'A chocolate bar.', where: 'id 300' },
        { tile: 'Venus', category: 'Planets', text: 'Second planet.', where: 'id 9' },
        { tile: 'Venus', category: 'Planets', text: 'Second planet.', where: 'id 201' }
    ]);
    assert.equal(w.length, 1);
    assert.match(w[0], /"mars" under "planets".*id 9.*id 200/);
});
