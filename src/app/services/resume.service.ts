import { Injectable, inject } from '@angular/core';
import { LOCAL_STORAGE_KEYS } from '../entities/constants';
import { board_state } from '../game/board';
import { attempt } from './share.service';
import { LocalstoreService } from './localstore.service';

// The board in progress, saved after every move so a player whose app was
// killed in the background lands back on it, free, when they reopen the same
// puzzle. One slot: starting a different puzzle overwrites it; a win or a
// confirmed exit clears it.
export interface resume_state {
  // Daily boards also carry their day, so yesterday's never resumes as today's.
  daily: boolean;
  day: number;
  pack: number;
  index: number;
  board: board_state;
  attempts: attempt[];
  hintsUsed: number;
  adContinues: number;
  mistakes: number;
}

// Which board is being opened.
export interface resume_target {
  daily: boolean;
  day: number;
  pack: number;
  index: number;
}

@Injectable({
  providedIn: 'root'
})
export class ResumeService {
  private lstore = inject(LocalstoreService);

  save(s: resume_state) {
    this.lstore.set(LOCAL_STORAGE_KEYS.ResumeState, JSON.stringify(s));
  }

  load(): resume_state | null {
    const raw = this.lstore.get(LOCAL_STORAGE_KEYS.ResumeState);
    if (!raw) return null;
    try {
      const s = JSON.parse(raw);
      return s && typeof s === 'object' && s.board ? s as resume_state : null;
    } catch {
      return null;
    }
  }

  // The saved board, only if it belongs to `t`.
  loadFor(t: resume_target): resume_state | null {
    const s = this.load();
    if (!s || !!s.daily !== t.daily || s.pack !== t.pack || s.index !== t.index) return null;
    if (t.daily && s.day !== t.day) return null;
    return s;
  }

  clear() {
    this.lstore.remove(LOCAL_STORAGE_KEYS.ResumeState);
  }
}
