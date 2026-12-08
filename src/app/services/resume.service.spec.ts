import { TestBed } from '@angular/core/testing';
import { ResumeService, resume_state } from './resume.service';
import { LOCAL_STORAGE_KEYS } from '../entities/constants';
import { newBoard } from '../game/board';

describe('ResumeService', () => {
  let svc: ResumeService;

  const board = newBoard({ id: 106, rating: 1, categories: [{ name: 'A', tiles: ['a1', 'a2'] }] }, 3);
  const state = (over: Partial<resume_state> = {}): resume_state => ({
    daily: false, day: 0, pack: 2, index: 5, board,
    attempts: ['miss'], hintsUsed: 1, adContinues: 0, mistakes: 1,
    ...over
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    svc = TestBed.inject(ResumeService);
  });

  afterEach(() => localStorage.clear());

  it('round-trips a saved board', () => {
    svc.save(state());
    expect(svc.load()).toEqual(state());
  });

  it('matches only the same puzzle and mode', () => {
    svc.save(state());
    expect(svc.loadFor({ daily: false, day: 9, pack: 2, index: 5 })).toEqual(state());
    expect(svc.loadFor({ daily: false, day: 0, pack: 2, index: 6 })).toBeNull();
    expect(svc.loadFor({ daily: false, day: 0, pack: 3, index: 5 })).toBeNull();
    expect(svc.loadFor({ daily: true, day: 0, pack: 2, index: 5 })).toBeNull();
  });

  it('a daily save matches only its own day', () => {
    svc.save(state({ daily: true, day: 40 }));
    expect(svc.loadFor({ daily: true, day: 40, pack: 2, index: 5 })).not.toBeNull();
    expect(svc.loadFor({ daily: true, day: 41, pack: 2, index: 5 })).toBeNull();
  });

  it('a new save overwrites the old one; clear removes it', () => {
    svc.save(state());
    svc.save(state({ index: 7 }));
    expect(svc.load()!.index).toBe(7);
    svc.clear();
    expect(svc.load()).toBeNull();
  });

  it('ignores corrupt or empty storage', () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ResumeState, '{nope');
    expect(svc.load()).toBeNull();
    localStorage.setItem(LOCAL_STORAGE_KEYS.ResumeState, '{"pack":1}');
    expect(svc.load()).toBeNull();
  });
});
