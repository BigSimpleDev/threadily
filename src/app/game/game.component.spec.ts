import { TestBed, ComponentFixture, fakeAsync, tick, flush } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, ParamMap, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { BehaviorSubject } from 'rxjs';
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';

import { GameComponent } from './game.component';
import { LocalstoreService } from '../services/localstore.service';
import { EnergyService } from '../services/energy.service';
import { AdService } from '../services/ad.service';
import { pack_data } from '../entities/entities';
import { COINS_FIRST_CLEAR, HINT_COST, STARTING_HEARTS, AD_HEARTS_GRANT, ENERGY_PER_GAME, LOCAL_STORAGE_KEYS, DAILY_BONUS_COINS } from '../entities/constants';
import { DailyService } from '../services/daily.service';
import { ShareService } from '../services/share.service';

const PACK: pack_data = {
  pack: 1,
  puzzles: [
    {
      id: 1, rating: 1, title: 'Two Rows',
      categories: [
        { name: 'A', tiles: ['a1', 'a2', 'a3', 'a4'] },
        { name: 'B', tiles: ['b1', 'b2', 'b3', 'b4'] }
      ],
      // Every tile but a2 has a def.
      defs: {
        a1: { text: 'First A.', mark: [[0, 1]] }, a3: { text: 'Third A.' }, a4: { text: 'Fourth A.' },
        b1: { text: 'First B.' }, b2: { text: 'Second B.' }, b3: { text: 'Third B.' }, b4: { text: 'Fourth B.' }
      }
    },
    {
      id: 2, rating: 2,
      categories: [
        { name: 'C', tiles: ['c1', 'c2', 'c3', 'c4'] },
        { name: 'D', tiles: ['d1', 'd2', 'd3', 'd4'] }
      ],
      defs: { c1: { text: 'First C.', mark: [[1, 2]] } }
    }
  ]
};

describe('GameComponent', () => {
  let fixture: ComponentFixture<GameComponent>;
  let c: GameComponent;
  let http: HttpTestingController;
  let lstore: LocalstoreService;
  let params: BehaviorSubject<ParamMap>;
  let routerSpy: jasmine.SpyObj<Router>;
  let energyStub: any;
  let adStub: any;
  let alertStub: any;
  let toastStub: any;
  let alertRole: string;
  let routeData: Record<string, unknown>;
  let shareStub: any;

  const ev = { stopPropagation: () => {} } as Event;

  beforeEach(() => {
    localStorage.clear();
    alertRole = 'confirm';
    routeData = {};
    shareStub = { shareText: jasmine.createSpy('shareText').and.resolveTo(undefined) };
    params = new BehaviorSubject(convertToParamMap({ pack: '1', index: '0' }));
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    routerSpy.navigate.and.returnValue(Promise.resolve(true));
    energyStub = {
      spendForGame: jasmine.createSpy('spendForGame').and.returnValue(true),
      grantFromAd: jasmine.createSpy('grantFromAd'),
      canWatchAdForEnergy: () => true,
      adsLeftToday: () => 5,
      adMaxPerDay: 5,
      adGrant: 5,
      energy: () => 0,
      timeToAfford: () => '59:00'
    };
    adStub = {
      maybeShowInterstitial: jasmine.createSpy('maybeShowInterstitial').and.returnValue(Promise.resolve()),
      showRewarded: jasmine.createSpy('showRewarded').and.returnValue(Promise.resolve(true))
    };
    alertStub = {
      create: jasmine.createSpy('alert.create').and.callFake(() => Promise.resolve({
        present: () => Promise.resolve(),
        onDidDismiss: () => Promise.resolve({ role: alertRole })
      }))
    };
    toastStub = {
      create: jasmine.createSpy('toast.create').and.returnValue(Promise.resolve({ present: () => Promise.resolve() }))
    };

    TestBed.configureTestingModule({
      imports: [GameComponent, HttpClientTestingModule],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: { paramMap: params, snapshot: { get data() { return routeData; } } } },
        { provide: ShareService, useValue: shareStub },
        { provide: EnergyService, useValue: energyStub },
        { provide: AdService, useValue: adStub },
        { provide: AlertController, useValue: alertStub },
        { provide: ToastController, useValue: toastStub }
      ]
    });
    TestBed.overrideComponent(GameComponent, { set: { template: '<div></div>', imports: [] } });
    http = TestBed.inject(HttpTestingController);
    lstore = TestBed.inject(LocalstoreService);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function boot() {
    fixture = TestBed.createComponent(GameComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne('assets/puzzles/1.json').flush(PACK);
    tick();
  }

  // Place a category's tiles via the active-row flow and lock it.
  function fillAndLock(ci: number, tiles: string[]) {
    c.tapCategory(ci);
    if (c.activeCat() !== ci) c.tapCategory(ci);
    tiles.forEach(t => c.tapPoolTile(t));
    c.lock(ci, ev);
  }

  it('charges energy once, records the continue pointer, and deals a fresh board', fakeAsync(() => {
    boot();
    expect(energyStub.spendForGame).toHaveBeenCalledOnceWith(ENERGY_PER_GAME);
    expect(adStub.maybeShowInterstitial).toHaveBeenCalled();
    expect(lstore.currentPack()).toBe(1);
    expect(lstore.currentPuzzle()).toBe(0);
    expect(c.board()!.hearts).toBe(STARTING_HEARTS);
    expect(c.board()!.pool.length).toBe(8);
  }));

  it('blocks the start and prompts when out of energy', fakeAsync(() => {
    energyStub.spendForGame.and.returnValue(false);
    boot();
    expect(c.board()).toBeNull();
    expect(c.outOfEnergy()).toBeTrue();
    expect(c.energyWait()).toBe('59:00');
  }));

  it('back arrow mid-puzzle asks before leaving; Keep playing stays', fakeAsync(() => {
    boot();
    c.tapBack();
    expect(c.confirmLeave()).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
    c.confirmLeave.set(false);
    expect(c.board()).not.toBeNull();
  }));

  it('back arrow leaves straight away once the puzzle is won', fakeAsync(() => {
    boot();
    c.won.set(true);
    c.tapBack();
    expect(c.confirmLeave()).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/pack', 1], { replaceUrl: true });
  }));

  it('tap tile then tap category places it; tapping a placed tile returns it', fakeAsync(() => {
    boot();
    c.tapPoolTile('a1');
    expect(c.selectedTile()).toBe('a1');
    c.tapCategory(1);
    expect(c.board()!.categories[1].slots).toEqual(['a1']);
    c.tapPlacedTile('a1', ev);
    expect(c.board()!.pool).toContain('a1');
  }));

  // A CdkDragDrop stand-in: lists carry a category index, -1 = the pool.
  function drop(tile: string, from: number, to: number, over = true): CdkDragDrop<number, number, string> {
    return {
      item: { data: tile }, container: { data: to }, previousContainer: { data: from },
      isPointerOverContainer: over
    } as unknown as CdkDragDrop<number, number, string>;
  }

  it('dragging a pool tile onto a category appends it and makes that row active', fakeAsync(() => {
    boot();
    c.dropTile(drop('b2', -1, 1));
    c.dropTile(drop('a1', -1, 1));
    expect(c.board()!.categories[1].slots).toEqual(['b2', 'a1']);
    expect(c.activeCat()).toBe(1);
  }));

  it('dragging a placed tile moves it between rows or back to the pool', fakeAsync(() => {
    boot();
    c.dropTile(drop('a1', -1, 1));
    c.dropTile(drop('a1', 1, 0));
    expect(c.board()!.categories[1].slots).toEqual([]);
    expect(c.board()!.categories[0].slots).toEqual(['a1']);
    c.dropTile(drop('a1', 0, -1));
    expect(c.board()!.categories[0].slots).toEqual([]);
    expect(c.board()!.pool).toContain('a1');
  }));

  it('a drop released away from the last row entered changes nothing', fakeAsync(() => {
    boot();
    c.dropTile(drop('a1', -1, 1, false));
    expect(c.board()!.categories[1].slots).toEqual([]);
    expect(c.board()!.pool).toContain('a1');
  }));

  it('full and locked rows refuse to receive a dragged tile', fakeAsync(() => {
    boot();
    const enter = (tile: string, ci: number) =>
      c.canEnter({ data: tile } as CdkDrag<string>, { data: ci } as CdkDropList<number>);
    ['b1', 'b2', 'b3', 'b4'].forEach(t => c.dropTile(drop(t, -1, 1)));
    expect(enter('a1', 1)).toBeFalse();
    expect(enter('b1', 1)).toBeTrue();
    expect(enter('a1', 0)).toBeTrue();
    c.lock(1, ev);
    expect(c.board()!.categories[1].locked).toBeTrue();
    expect(enter('a1', 1)).toBeFalse();
  }));

  it('winning awards first-clear coins and marks the puzzle solved', fakeAsync(() => {
    boot();
    fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
    fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
    tick(700);
    expect(c.won()).toBeTrue();
    expect(c.firstClear()).toBeTrue();
    expect(lstore.coins()).toBe(COINS_FIRST_CLEAR);
    expect(lstore.isSolved(1)).toBeTrue();
  }));

  it('replaying a solved puzzle pays the reduced replay amount', fakeAsync(() => {
    lstore.markSolved(1);
    boot();
    fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
    fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
    tick(700);
    expect(c.firstClear()).toBeFalse();
    expect(lstore.coins()).toBe(1);
  }));

  it('three misses open the out-of-hearts modal; an ad adds 3 hearts and keeps the board', fakeAsync(() => {
    boot();
    fillAndLock(0, ['a1', 'a2', 'b1', 'b2']);
    fillAndLock(0, ['a1', 'a2', 'a3', 'b1']);
    expect(toastStub.create).toHaveBeenCalledWith(jasmine.objectContaining({ message: 'One away…' }));
    fillAndLock(0, ['a1', 'b2', 'b3', 'b4']);
    tick(800);
    expect(c.board()!.hearts).toBe(0);
    expect(c.outOfHearts()).toBeTrue();

    // While out of hearts the board ignores input.
    const before = c.board();
    c.tapPoolTile('a1');
    expect(c.selectedTile()).toBeNull();
    expect(c.board()).toBe(before);

    c.watchAdForHearts();
    tick();
    expect(adStub.showRewarded).toHaveBeenCalled();
    expect(c.board()!.hearts).toBe(AD_HEARTS_GRANT);
    expect(c.outOfHearts()).toBeFalse();
    expect(c.mistakes()).toBe(3);
    flush();
  }));

  it('an unfinished ad grants nothing', fakeAsync(() => {
    adStub.showRewarded.and.returnValue(Promise.resolve(false));
    boot();
    fillAndLock(0, ['a1', 'a2', 'b1', 'b2']);
    fillAndLock(0, ['a1', 'b1', 'b3', 'b4']);
    fillAndLock(0, ['a1', 'b2', 'b3', 'b4']);
    tick(800);
    c.watchAdForHearts();
    tick();
    expect(c.board()!.hearts).toBe(0);
    expect(c.outOfHearts()).toBeTrue();
    flush();
  }));

  it('a wrong guess is held on screen in its row, then clears', fakeAsync(() => {
    boot();
    fillAndLock(0, ['a1', 'a2', 'b1', 'b2']);
    expect(c.board()!.pool).toContain('a1');
    expect(c.wrongFlash()).toEqual({ ci: 0, tiles: ['a1', 'a2', 'b1', 'b2'] });
    expect(c.heldInWrongRow('a1')).toBeTrue();
    expect(c.heldInWrongRow('a3')).toBeFalse();
    tick(800);
    expect(c.wrongFlash()).toBeNull();
    expect(c.heldInWrongRow('a1')).toBeFalse();
  }));

  it('a repeated wrong guess costs no heart', fakeAsync(() => {
    boot();
    fillAndLock(0, ['a1', 'a2', 'a3', 'b1']);
    fillAndLock(0, ['a1', 'a2', 'a3', 'b1']);
    expect(c.board()!.hearts).toBe(STARTING_HEARTS - 1);
    expect(toastStub.create).toHaveBeenCalledWith(jasmine.objectContaining({ message: 'Already guessed' }));
    flush();
  }));

  it('a hint spends coins and pins one correct tile', fakeAsync(() => {
    lstore.addCoins(HINT_COST);
    boot();
    c.buyHint();
    expect(c.confirmHint()).toBeTrue();
    c.useHint();
    expect(c.confirmHint()).toBeFalse();
    expect(lstore.coins()).toBe(0);
    const pinned = c.board()!.categories.flatMap(cat => cat.pinned);
    expect(pinned.length).toBe(1);
  }));

  it('a cancelled hint spends nothing', fakeAsync(() => {
    lstore.addCoins(HINT_COST);
    boot();
    c.buyHint();
    c.confirmHint.set(false);
    expect(lstore.coins()).toBe(HINT_COST);
    expect(c.board()!.categories.flatMap(cat => cat.pinned).length).toBe(0);
  }));

  it('a hint without enough coins only explains the cost', fakeAsync(() => {
    boot();
    c.buyHint();
    tick();
    expect(c.confirmHint()).toBeFalse();
    expect(toastStub.create).toHaveBeenCalled();
  }));

  it('Next puzzle navigates to the following puzzle; new params restart the board', fakeAsync(() => {
    boot();
    c.nextPuzzle();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/play', 1, 1], { replaceUrl: true });
    params.next(convertToParamMap({ pack: '1', index: '1' }));
    tick();
    expect(c.puzzle()!.id).toBe(2);
    expect(energyStub.spendForGame).toHaveBeenCalledTimes(2);
  }));

  it('practice boards (pack 0) cost no energy and pay nothing', fakeAsync(() => {
    params.next(convertToParamMap({ pack: '0', index: '0' }));
    fixture = TestBed.createComponent(GameComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    expect(energyStub.spendForGame).not.toHaveBeenCalled();
    expect(c.practice()).toBeTrue();
    expect(c.board()).not.toBeNull();
  }));

  describe('first-launch tutorial (pack 1 #1)', () => {
    it('advances on a real placement and a real lock, then on Next, then finishes', fakeAsync(() => {
      boot();
      expect(c.tutorial()).toBe(0);
      c.tapPoolTile('a1');
      c.tapCategory(0);
      expect(c.tutorial()).toBe(1);
      fillAndLock(0, ['a2', 'a3', 'a4']);
      expect(c.tutorial()).toBe(2);
      c.tutorialNext();
      expect(c.tutorial()).toBe(3);
      c.tutorialNext();
      expect(c.tutorial()).toBe(-1);
      expect(lstore.get(LOCAL_STORAGE_KEYS.TutorialSeen)).toBe('true');
      flush();
    }));

    it('stays off once seen, and on other puzzles', fakeAsync(() => {
      lstore.set(LOCAL_STORAGE_KEYS.TutorialSeen, 'true');
      boot();
      expect(c.tutorial()).toBe(-1);
    }));

    it('winning marks it seen even if skipped mid-way', fakeAsync(() => {
      boot();
      fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
      tick(700);
      expect(c.tutorial()).toBe(-1);
      expect(lstore.get(LOCAL_STORAGE_KEYS.TutorialSeen)).toBe('true');
    }));
  });

  it('the win screen shares a spoiler-free card', fakeAsync(() => {
    boot();
    fillAndLock(0, ['a1', 'a2', 'a3', 'b1']);
    fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
    fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
    tick(800);
    c.share();
    expect(shareStub.shareText).toHaveBeenCalledOnceWith(
      'Threadily #1 ★\n🟨🟩🟩\n❤️❤️🖤\nbigsimple.dev/games/threadily');
    flush();
  }));

  describe('tile definitions', () => {
    it('open only for locked tiles with a def; pool and unlocked tiles behave as before', fakeAsync(() => {
      boot();
      const stop = jasmine.createSpy('stopPropagation');
      const tapEv = { stopPropagation: stop } as unknown as Event;
      expect(c.canDef('a1')).withContext('pool').toBeFalse();
      c.tapPoolTile('a1');
      expect(c.selectedTile()).toBe('a1');
      expect(c.defCard()).toBeNull();
      c.tapCategory(0);
      expect(c.canDef('a1')).withContext('unlocked placed').toBeFalse();
      c.tapPlacedTile('a1', tapEv);
      expect(c.board()!.pool).toContain('a1');
      expect(c.defCard()).toBeNull();

      fillAndLock(0, ['a1', 'a2', 'a3', 'a4']);
      c.tapPlacedTile('a1', tapEv);
      expect(stop).toHaveBeenCalled();
      expect(c.defCard()).toEqual({
        tile: 'a1', ci: 0, category: 'A', text: 'First A.',
        segments: [{ text: 'a', hit: true }, { text: '1', hit: false }]
      });
      c.closeDef();
      expect(c.defCard()).toBeNull();
      expect(c.canDef('a2')).withContext('locked, no def').toBeFalse();
      c.tapPlacedTile('a2', tapEv);
      expect(c.defCard()).toBeNull();
      expect(c.board()!.categories[0].slots).toContain('a2');
    }));

    it('a hint-pinned tile opens its def before its row is locked', fakeAsync(() => {
      lstore.addCoins(HINT_COST);
      boot();
      c.buyHint();
      c.useHint();
      const cat = c.board()!.categories.find(x => x.pinned.length)!;
      const tile = cat.pinned[0];
      expect(cat.locked).toBeFalse();
      expect(c.canDef(tile)).toBeTrue();
      c.tapPlacedTile(tile, ev);
      expect(c.defCard()!.tile).toBe(tile);
      expect(c.board()!.categories.find(x => x.pinned.includes(tile))!.slots).toContain(tile);
    }));

    it('Review board closes the win card and keeps the solved board; Back leaves without asking', fakeAsync(() => {
      boot();
      expect(c.canReview()).toBeFalse();
      c.reviewBoard();
      expect(c.reviewing()).toBeFalse();
      fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
      tick(700);
      expect(c.canReview()).toBeTrue();
      const board = c.board();
      c.reviewBoard();
      expect(c.reviewing()).toBeTrue();
      expect(c.won()).toBeTrue();
      expect(c.board()).toBe(board);
      expect(c.playable).toBeFalse();
      expect(c.packLabel()).toBe('Pack 1');
      c.tapPlacedTile('b3', ev);
      expect(c.defCard()!.text).toBe('Third B.');
      c.tapBack();
      expect(c.confirmLeave()).toBeFalse();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/pack', 1], jasmine.anything());
    }));

    it('Next puzzle from review resets it for the new board', fakeAsync(() => {
      boot();
      fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
      tick(700);
      c.reviewBoard();
      c.tapPlacedTile('b1', ev);
      params.next(convertToParamMap({ pack: '1', index: '1' }));
      tick();
      expect(c.reviewing()).toBeFalse();
      expect(c.defCard()).toBeNull();
      expect(c.board()!.puzzleId).toBe(2);
    }));
  });

  describe('resume after relaunch', () => {
    // A relaunch: the old component is gone and a new one opens the same route.
    function relaunch(pack = 1, index = 0) {
      fixture.destroy();
      params.next(convertToParamMap({ pack: `${pack}`, index: `${index}` }));
      fixture = TestBed.createComponent(GameComponent);
      c = fixture.componentInstance;
      fixture.detectChanges();
      tick();
    }

    function saved() {
      return JSON.parse(lstore.get(LOCAL_STORAGE_KEYS.ResumeState));
    }

    it('saves the board after every move', fakeAsync(() => {
      boot();
      expect(saved().board.pool.length).withContext('fresh board saved at start').toBe(8);
      c.tapPoolTile('a1');
      c.tapCategory(0);
      expect(saved().board.categories[0].slots).toEqual(['a1']);
      fillAndLock(1, ['a2', 'b1', 'b2', 'b3']);
      expect(saved().board.hearts).toBe(STARTING_HEARTS - 1);
      expect(saved().attempts).toEqual(['oneAway']);
      expect(saved().mistakes).toBe(1);
      flush();
    }));

    it('reopening the same puzzle restores the board, free', fakeAsync(() => {
      lstore.addCoins(HINT_COST);
      boot();
      fillAndLock(0, ['a1', 'a2', 'a3', 'b1']);
      tick(800);
      fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
      c.buyHint();
      c.useHint();
      c.tapPoolTile('b2');
      c.tapCategory(1);
      const board = c.board();
      relaunch();
      expect(energyStub.spendForGame).toHaveBeenCalledTimes(1);
      expect(adStub.maybeShowInterstitial).toHaveBeenCalledTimes(1);
      expect(c.board()).toEqual(board);
      expect(c.board()!.categories[0].locked).toBeTrue();
      expect(c.board()!.hearts).toBe(STARTING_HEARTS - 1);
      expect(c.attempts()).toEqual(['oneAway', 'hit']);
      expect(c.hintsUsed()).toBe(1);
      expect(c.mistakes()).toBe(1);
      expect(lstore.currentPack()).toBe(1);
      expect(c.playable).toBeTrue();
    }));

    it('a restored board can still be won, which clears the save', fakeAsync(() => {
      boot();
      fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
      relaunch();
      fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
      tick(700);
      expect(c.won()).toBeTrue();
      expect(lstore.coins()).toBe(COINS_FIRST_CLEAR);
      expect(lstore.get(LOCAL_STORAGE_KEYS.ResumeState)).toBeNull();
      relaunch();
      expect(energyStub.spendForGame).toHaveBeenCalledTimes(2);
      expect(c.board()!.categories.every(x => !x.locked)).toBeTrue();
    }));

    it('resumes even with no energy left', fakeAsync(() => {
      boot();
      c.tapPoolTile('a1');
      c.tapCategory(0);
      energyStub.spendForGame.and.returnValue(false);
      relaunch();
      expect(c.outOfEnergy()).toBeFalse();
      expect(c.board()!.categories[0].slots).toEqual(['a1']);
    }));

    it('a board saved with no hearts reopens on the out-of-hearts prompt', fakeAsync(() => {
      boot();
      for (let i = 0; i < 3; i++) fillAndLock(0, ['a1', 'a2', 'b' + (i + 1), 'b4']);
      tick(800);
      relaunch();
      expect(c.board()!.hearts).toBe(0);
      expect(c.outOfHearts()).toBeTrue();
      c.watchAdForHearts();
      tick();
      expect(saved().board.hearts).toBe(AD_HEARTS_GRANT);
      expect(saved().adContinues).toBe(1);
    }));

    it('a board closed between the last lock and the win card pays out on reopen', fakeAsync(() => {
      boot();
      fillAndLock(0, PACK.puzzles[0].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[0].categories[1].tiles);
      relaunch();
      expect(c.won()).toBeTrue();
      expect(lstore.isSolved(1)).toBeTrue();
      expect(lstore.get(LOCAL_STORAGE_KEYS.ResumeState)).toBeNull();
      flush();
    }));

    it('starting a different puzzle overwrites the save', fakeAsync(() => {
      boot();
      c.tapPoolTile('a1');
      c.tapCategory(0);
      relaunch(1, 1);
      expect(saved().index).toBe(1);
      expect(saved().board.puzzleId).toBe(2);
      relaunch(1, 0);
      expect(energyStub.spendForGame).toHaveBeenCalledTimes(3);
      expect(c.board()!.categories[0].slots).toEqual([]);
    }));

    it('a different puzzle that cannot start (no energy) keeps the old save', fakeAsync(() => {
      boot();
      c.tapPoolTile('a1');
      c.tapCategory(0);
      energyStub.spendForGame.and.returnValue(false);
      relaunch(1, 1);
      expect(c.outOfEnergy()).toBeTrue();
      expect(saved().index).toBe(0);
    }));

    it('a confirmed Leave clears the save; Keep playing keeps it', fakeAsync(() => {
      boot();
      c.tapPoolTile('a1');
      c.tapCategory(0);
      c.tapBack();
      c.confirmLeave.set(false);
      expect(saved().board.categories[0].slots).toEqual(['a1']);
      c.tapBack();
      c.leave();
      expect(lstore.get(LOCAL_STORAGE_KEYS.ResumeState)).toBeNull();
      relaunch();
      expect(energyStub.spendForGame).toHaveBeenCalledTimes(2);
      expect(c.board()!.categories[0].slots).toEqual([]);
    }));

    it('giving up clears the save', fakeAsync(() => {
      boot();
      for (let i = 0; i < 3; i++) fillAndLock(0, ['a1', 'a2', 'b' + (i + 1), 'b4']);
      tick(800);
      c.giveUp();
      expect(lstore.get(LOCAL_STORAGE_KEYS.ResumeState)).toBeNull();
    }));

    it('a save that no longer fits the puzzle is ignored', fakeAsync(() => {
      boot();
      const s = saved();
      s.board.pool = s.board.pool.slice(1);
      lstore.set(LOCAL_STORAGE_KEYS.ResumeState, JSON.stringify(s));
      relaunch();
      expect(energyStub.spendForGame).toHaveBeenCalledTimes(2);
      expect(c.board()!.pool.length).toBe(8);
    }));

    it('practice boards are never saved and leave a real save alone', fakeAsync(() => {
      boot();
      c.tapPoolTile('a1');
      c.tapCategory(0);
      relaunch(0, 0);
      expect(c.practice()).toBeTrue();
      expect(saved().pack).toBe(1);
    }));
  });

  describe('daily mode', () => {
    let daily: DailyService;

    // The schedule and pack are cached after the first boot of a test.
    function bootDaily(cached = false) {
      routeData = { daily: true };
      daily = TestBed.inject(DailyService);
      fixture = TestBed.createComponent(GameComponent);
      c = fixture.componentInstance;
      fixture.detectChanges();
      if (!cached) {
        // Every day maps to puzzle 2 (pack 1, index 1).
        http.expectOne('assets/daily/schedule.json').flush(Array(5000).fill(2));
        http.expectOne('assets/puzzles/1.json').flush(PACK);
      }
      tick();
    }

    it('is free and leaves the Continue pointer alone', fakeAsync(() => {
      lstore.setCurrent(3, 7);
      bootDaily();
      expect(c.daily()).toBeTrue();
      expect(energyStub.spendForGame).not.toHaveBeenCalled();
      expect(c.puzzle()!.id).toBe(2);
      expect(c.board()).not.toBeNull();
      expect(lstore.currentPack()).toBe(3);
    }));

    it('a win pays the daily bonus, records the day, and starts a streak', fakeAsync(() => {
      bootDaily();
      fillAndLock(0, PACK.puzzles[1].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[1].categories[1].tiles);
      tick(700);
      expect(lstore.coins()).toBe(COINS_FIRST_CLEAR + DAILY_BONUS_COINS);
      expect(lstore.isSolved(2)).toBeTrue();
      const r = daily.resultFor(daily.today())!;
      expect(r.status).toBe('won');
      expect(r.attempts).toEqual(['hit', 'hit']);
      expect(daily.streak().current).toBe(1);
      expect(c.dailyResult()).toEqual(r);
      c.share();
      expect(shareStub.shareText.calls.mostRecent().args[0]).toContain(`Threadily Daily #${r.day} 🧵`);
    }));

    it('reopening a finished daily shows the result, not a replay', fakeAsync(() => {
      bootDaily();
      fillAndLock(0, PACK.puzzles[1].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[1].categories[1].tiles);
      tick(700);
      fixture.destroy();
      bootDaily(true);
      expect(c.board()).toBeNull();
      expect(c.dailyResult()!.status).toBe('won');
      expect(c.dailyJustFinished()).toBeFalse();
    }));

    it('giving up records a loss; an ad continue is counted', fakeAsync(() => {
      bootDaily();
      for (let i = 0; i < 3; i++) fillAndLock(0, ['c1', 'c2', 'd' + (i + 1), 'd4']);
      tick(800);
      c.watchAdForHearts();
      tick();
      fillAndLock(0, ['c1', 'c2', 'c3', 'd1']);
      fillAndLock(0, ['c1', 'c2', 'd2', 'd1']);
      fillAndLock(0, ['c1', 'c2', 'c3', 'd2']);
      tick(800);
      expect(c.outOfHearts()).toBeTrue();
      c.giveUp();
      const r = daily.resultFor(daily.today())!;
      expect(r.status).toBe('lost');
      expect(r.adContinues).toBe(1);
      expect(r.attempts.length).toBe(6);
      expect(daily.streak().current).toBe(0);
      flush();
    }));

    it('leaving after a guess counts as a loss; before any guess it just leaves', fakeAsync(() => {
      bootDaily();
      c.tapBack();
      expect(c.confirmLeave()).toBeFalse();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/'], jasmine.anything());
      fixture.destroy();
      bootDaily(true);
      fillAndLock(0, ['c1', 'c2', 'c3', 'd1']);
      c.tapBack();
      expect(c.confirmLeave()).toBeTrue();
      c.leave();
      expect(daily.resultFor(daily.today())!.status).toBe('lost');
      flush();
    }));

    it('a won daily can be reviewed now, and again after reopening', fakeAsync(() => {
      bootDaily();
      fillAndLock(0, PACK.puzzles[1].categories[0].tiles);
      fillAndLock(1, PACK.puzzles[1].categories[1].tiles);
      tick(700);
      expect(c.canReview()).toBeTrue();
      c.reviewBoard();
      expect(c.reviewing()).toBeTrue();
      c.tapPlacedTile('c1', ev);
      expect(c.defCard()!.segments).toEqual([{ text: 'c', hit: false }, { text: '1', hit: true }]);
      fixture.destroy();

      bootDaily(true);
      expect(c.board()).toBeNull();
      expect(c.reviewing()).toBeFalse();
      c.reviewBoard();
      expect(c.board()!.categories.every(x => x.locked)).toBeTrue();
      expect(c.board()!.hearts).toBe(STARTING_HEARTS);
      expect(c.playable).toBeFalse();
      c.tapPlacedTile('c1', ev);
      expect(c.defCard()!.tile).toBe('c1');
      c.tapBack();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/'], jasmine.anything());
    }));

    it('an unfinished daily resumes on reopen; finishing it clears the save', fakeAsync(() => {
      bootDaily();
      fillAndLock(0, ['c1', 'c2', 'c3', 'd1']);
      tick(800);
      fillAndLock(0, PACK.puzzles[1].categories[0].tiles);
      fixture.destroy();
      bootDaily(true);
      expect(adStub.maybeShowInterstitial).toHaveBeenCalledTimes(1);
      expect(c.board()!.categories[0].locked).toBeTrue();
      expect(c.attempts()).toEqual(['oneAway', 'hit']);
      fillAndLock(1, PACK.puzzles[1].categories[1].tiles);
      tick(700);
      expect(daily.resultFor(daily.today())!.attempts).toEqual(['oneAway', 'hit', 'hit']);
      expect(lstore.get(LOCAL_STORAGE_KEYS.ResumeState)).toBeNull();
    }));

    it("yesterday's unfinished daily never resumes as today's", fakeAsync(() => {
      bootDaily();
      fillAndLock(0, PACK.puzzles[1].categories[0].tiles);
      const s = JSON.parse(lstore.get(LOCAL_STORAGE_KEYS.ResumeState));
      s.day -= 1;
      lstore.set(LOCAL_STORAGE_KEYS.ResumeState, JSON.stringify(s));
      fixture.destroy();
      bootDaily(true);
      expect(c.board()!.categories[0].locked).toBeFalse();
      expect(c.attempts()).toEqual([]);
      flush();
    }));

    it('a daily save and a pack save replace each other', fakeAsync(() => {
      bootDaily();
      fillAndLock(0, PACK.puzzles[1].categories[0].tiles);
      fixture.destroy();
      routeData = {};
      params.next(convertToParamMap({ pack: '1', index: '1' }));
      fixture = TestBed.createComponent(GameComponent);
      c = fixture.componentInstance;
      fixture.detectChanges();
      tick();
      // Same puzzle, but the pack board is its own attempt: dealt fresh, paid for.
      expect(energyStub.spendForGame).toHaveBeenCalledTimes(1);
      expect(c.board()!.categories[0].locked).toBeFalse();
      expect(JSON.parse(lstore.get(LOCAL_STORAGE_KEYS.ResumeState)).daily).toBeFalse();
      flush();
    }));

    it('a lost daily offers no review', fakeAsync(() => {
      bootDaily();
      for (let i = 0; i < 3; i++) fillAndLock(0, ['c1', 'c2', 'd' + (i + 1), 'd4']);
      tick(800);
      c.giveUp();
      expect(c.dailyResult()!.status).toBe('lost');
      expect(c.canReview()).toBeFalse();
      c.reviewBoard();
      expect(c.reviewing()).toBeFalse();
      fixture.destroy();
      bootDaily(true);
      expect(c.canReview()).toBeFalse();
      c.reviewBoard();
      expect(c.board()).toBeNull();
      flush();
    }));
  });
});
