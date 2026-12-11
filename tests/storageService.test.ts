import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  LocalStorageService,
  updateCaseAndOpeningProgress,
  updateStreakAndAccuracy,
} from '../src/storage/storageService';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

describe('storageService & progress tracking', () => {
  it('persists settings and progress and supports JSON export/import', () => {
    const mem = new MemoryStorage();
    const svc = new LocalStorageService(mem);

    const updatedProgress = updateStreakAndAccuracy(DEFAULT_PROGRESS, true);
    const withCase = updateCaseAndOpeningProgress(
      updatedProgress,
      'italian-game',
      'italian-bc5',
      5,
      'mastered',
      100
    );

    svc.saveSettings({ ...DEFAULT_SETTINGS, skillLevel: 'intermediate' });
    svc.saveProgress(withCase);

    const exported = svc.exportAllJson();

    const freshSvc = new LocalStorageService(new MemoryStorage());
    const imported = freshSvc.importAllJson(exported);

    expect(imported.settings.skillLevel).toBe('intermediate');
    expect(imported.progress.totalMoves).toBe(1);
    expect(imported.progress.accurateMoves).toBe(1);
    expect(imported.progress.caseStatuses['italian-game']['italian-bc5']).toBe(
      'mastered'
    );
  });
});
