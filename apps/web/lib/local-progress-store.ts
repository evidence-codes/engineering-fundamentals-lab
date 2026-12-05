'use client';
import { useSyncExternalStore } from 'react';
import { EMPTY_PROGRESS, migrate, type ProgressState, type ProgressStore } from './progress';

const KEY = 'efl.progress.v1';

class LocalProgressStore implements ProgressStore {
  private state: ProgressState = EMPTY_PROGRESS;
  private loaded = false;
  private listeners = new Set<() => void>();

  private load() {
    if (this.loaded || typeof window === 'undefined') return;
    this.loaded = true;
    try { this.state = migrate(JSON.parse(window.localStorage.getItem(KEY) ?? 'null')); } catch { this.state = structuredClone(EMPTY_PROGRESS); }
    window.addEventListener('storage', event => {
      if (event.key !== KEY) return;
      try { this.state = migrate(JSON.parse(event.newValue ?? 'null')); } catch { return; }
      this.emit();
    });
  }

  getSnapshot = (): ProgressState => { this.load(); return this.state; };
  getServerSnapshot = (): ProgressState => EMPTY_PROGRESS;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };

  update(mutate: (state: ProgressState) => void) {
    this.load();
    const next = structuredClone(this.state);
    mutate(next);
    this.state = next;
    try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full or disabled: keep in memory */ }
    this.emit();
  }

  reset() { this.update(state => { state.exercises = {}; state.lessons = {}; }); }
  private emit() { for (const listener of this.listeners) listener(); }
}

export const progressStore: ProgressStore = new LocalProgressStore();

export function useProgress(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getSnapshot, progressStore.getServerSnapshot);
}
