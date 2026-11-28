import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed, ComponentFixture, fakeAsync, tick, flush } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { BehaviorSubject } from 'rxjs';
import { CdkDrag, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';

import { GameComponent } from './game.component';
import { EnergyService } from '../services/energy.service';
import { AdService } from '../services/ad.service';
import { ShareService } from '../services/share.service';
import { pack_data } from '../entities/entities';

// The real template (Ionic elements left as plain custom elements), for the
// def card and the Review board bar.
const PACK: pack_data = {
  pack: 1,
  puzzles: [
    {
      id: 1, rating: 1, title: 'Two Rows',
      categories: [
        { name: 'Body part + a letter', tiles: ['Shine', 'Army', 'China', 'Kneel'] },
        { name: 'B', tiles: ['b1', 'b2', 'b3', 'b4'] }
      ],
      defs: {
        Shine: { text: 'SHIN + E. To glow brightly.', mark: [[0, 4]] },
        b1: { text: 'First B.' }
      }
    }
  ]
};

describe('GameComponent (template): defs + Review board', () => {
  let fixture: ComponentFixture<GameComponent>;
  let c: GameComponent;
  let http: HttpTestingController;
  let routeData: Record<string, unknown>;
  const ev = { stopPropagation: () => {} } as Event;

  beforeEach(() => {
    localStorage.clear();
    routeData = {};
    const router = jasmine.createSpyObj('Router', ['navigate']);
    router.navigate.and.returnValue(Promise.resolve(true));
    TestBed.configureTestingModule({
      imports: [GameComponent, HttpClientTestingModule],
      providers: [
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: new BehaviorSubject(convertToParamMap({ pack: '1', index: '0' })),
            snapshot: { get data() { return routeData; } }
          }
        },
        { provide: ShareService, useValue: { shareText: () => Promise.resolve() } },
        {
          provide: EnergyService,
          useValue: { spendForGame: () => true, overridden: () => true, energy: () => 120, max: 120, countdown: () => '' }
        },
        { provide: AdService, useValue: { maybeShowInterstitial: () => Promise.resolve(), showRewarded: () => Promise.resolve(true) } },
        { provide: AlertController, useValue: {} },
        { provide: ToastController, useValue: { create: () => Promise.resolve({ present: () => Promise.resolve() }) } }
      ]
    });
    TestBed.overrideComponent(GameComponent, {
      set: { imports: [CdkDropListGroup, CdkDropList, CdkDrag], schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  const el = (): HTMLElement => fixture.nativeElement;
  const buttons = (sel: string) => Array.from(el().querySelectorAll<HTMLButtonElement>(sel));
  const button = (sel: string, label: string) => buttons(sel).find(b => b.textContent!.trim() === label);

  function boot() {
    fixture = TestBed.createComponent(GameComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne('assets/puzzles/1.json').flush(PACK);
    tick();
    fixture.detectChanges();
  }

  function solve(ci: number) {
    c.tapCategory(ci);
    if (c.activeCat() !== ci) c.tapCategory(ci);
    PACK.puzzles[0].categories[ci].tiles.forEach(t => c.tapPoolTile(t));
    c.lock(ci, ev);
  }

  it('a locked tile with a def is tappable and its card highlights the marks; others stay as they were', fakeAsync(() => {
    boot();
    solve(0);
    fixture.detectChanges();
    const shine = button('.thr-cat-locked .thr-tile', 'Shine')!;
    expect(shine.disabled).toBeFalse();
    expect(shine.classList).toContain('thr-tile-def');
    expect(button('.thr-cat-locked .thr-tile', 'Army')!.disabled).withContext('no def').toBeTrue();
    expect(button('.thr-pool .thr-tile', 'b1')!.classList).not.toContain('thr-tile-def');

    shine.click();
    fixture.detectChanges();
    const card = el().querySelector('.thr-def-card')!;
    expect(card.classList).toContain('thr-tone-0');
    expect(card.querySelector('.thr-def-word')!.textContent).toBe('Shine');
    expect(Array.from(card.querySelectorAll('mark.thr-def-mark')).map(m => m.textContent)).toEqual(['Shin']);
    expect(card.querySelector('.thr-def-cat')!.textContent).toBe('Body part + a letter');
    expect(card.querySelector('.thr-def-text')!.textContent).toBe('SHIN + E. To glow brightly.');
    button('.thr-def-card .thr-btn', 'OK')!.click();
    fixture.detectChanges();
    expect(el().querySelector('.thr-def-card')).toBeNull();

    // A pool tile still just places (into the now-active row); no card.
    button('.thr-pool .thr-tile', 'b1')!.click();
    fixture.detectChanges();
    expect(c.board()!.categories[1].slots).toEqual(['b1']);
    expect(el().querySelector('.thr-def-card')).toBeNull();
    // An unlocked placed tile still goes back to the pool; no card.
    button('.thr-cat .thr-tile', 'b1')!.click();
    fixture.detectChanges();
    expect(c.board()!.pool).toContain('b1');
    expect(el().querySelector('.thr-def-card')).toBeNull();
    flush();
  }));

  it('Review board hides the win card and shows the bar, whose buttons run the card actions', fakeAsync(() => {
    boot();
    solve(0);
    solve(1);
    tick(700);
    fixture.detectChanges();
    expect(el().querySelector('.thr-review-bar')).toBeNull();
    button('.thr-win-card .thr-btn', 'Review board')!.click();
    fixture.detectChanges();
    expect(el().querySelector('.thr-win-card')).toBeNull();
    expect(el().querySelector('.thr-board-reviewing')).not.toBeNull();
    expect(buttons('.thr-review-bar .thr-btn').map(b => b.textContent!.trim())).toEqual(['Next puzzle', 'Share', 'Pack 1']);

    const next = spyOn(c, 'nextPuzzle');
    const share = spyOn(c, 'share');
    const pack = spyOn(c, 'backToPack');
    buttons('.thr-review-bar .thr-btn').forEach(b => b.click());
    expect(next).toHaveBeenCalled();
    expect(share).toHaveBeenCalled();
    expect(pack).toHaveBeenCalled();

    button('.thr-tile', 'b1')!.click();
    fixture.detectChanges();
    expect(el().querySelector('.thr-def-text')!.textContent).toBe('First B.');
    flush();
  }));

  describe('daily', () => {
    function bootDaily(cached = false) {
      routeData = { daily: true };
      fixture = TestBed.createComponent(GameComponent);
      c = fixture.componentInstance;
      fixture.detectChanges();
      if (!cached) {
        http.expectOne('assets/daily/schedule.json').flush(Array(5000).fill(1));
        http.expectOne('assets/puzzles/1.json').flush(PACK);
      }
      tick();
      fixture.detectChanges();
    }

    it('won: the result offers Review board; its bar is Share / Home', fakeAsync(() => {
      bootDaily();
      solve(0);
      solve(1);
      tick(700);
      fixture.detectChanges();
      button('.thr-win-card .thr-btn', 'Review board')!.click();
      fixture.detectChanges();
      expect(el().querySelector('.thr-win-card')).toBeNull();
      expect(buttons('.thr-review-bar .thr-btn').map(b => b.textContent!.trim())).toEqual(['Share', 'Home']);
      const share = spyOn(c, 'share');
      const home = spyOn(c, 'goHome');
      buttons('.thr-review-bar .thr-btn').forEach(b => b.click());
      expect(share).toHaveBeenCalled();
      expect(home).toHaveBeenCalled();
      flush();
    }));

    it('lost: no Review board button', fakeAsync(() => {
      bootDaily();
      for (let i = 0; i < 3; i++) {
        c.tapCategory(0);
        if (c.activeCat() !== 0) c.tapCategory(0);
        ['Shine', 'Army', 'China', 'b' + (i + 1)].forEach(t => c.tapPoolTile(t));
        c.lock(0, ev);
      }
      tick(800);
      c.giveUp();
      fixture.detectChanges();
      expect(el().querySelector('.thr-win-card')).not.toBeNull();
      expect(button('.thr-win-card .thr-btn', 'Review board')).toBeUndefined();
      flush();
    }));
  });
});
