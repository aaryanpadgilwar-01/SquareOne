import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { coachService } from '../src/coach/coachService';
import { detectGameStyle } from '../src/coach/gameStyle';
import { CURATED_OPENINGS } from '../src/data/curatedOpenings';
import { resolveCasesForOpening } from '../src/openings/openingService';
import {
  LocalStorageService,
  updateCaseAndOpeningProgress,
  updateStreakAndAccuracy,
} from '../src/storage/storageService';
import { MoveRecord } from '../src/types/chess';
import { sanitizeTextForSpeech } from '../src/voice/voiceService';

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

describe('end-to-end opening learn & coach flow', () => {
  it('completes Italian Game Case 1 end-to-end with spoken coach prompts, wrong-move feedback, game style, and saved progress', async () => {
    const italian = CURATED_OPENINGS.find((o) => o.id === 'italian-game');
    expect(italian).toBeDefined();

    const cases = await resolveCasesForOpening(italian!);
    expect(cases.length).toBeGreaterThanOrEqual(4);
    const case1 = cases[0];

    const chess = new Chess();
    const history: MoveRecord[] = [];
    const storage = new LocalStorageService(new MemoryStorage());
    let progress = storage.loadProgress();

    // Test wrong move feedback on move 1 (e.g. a3 instead of e4)
    const wrongReaction = coachService.getUserMoveReaction({
      playedSan: 'a3',
      expectedSan: case1.movesSan[0],
      fenBefore: chess.fen(),
      fenAfter: chess.fen(),
      moverColor: 'w',
      isBookMove: false,
      activeCase: case1,
      plyIndex: 0,
      skillLevel: 'beginner',
      mode: 'learn',
    });
    expect(wrongReaction.classification).toBe('mistake');
    expect(wrongReaction.suggestedMove?.san).toBe('e4');
    expect(wrongReaction.caption.toLowerCase()).toContain('not this one');

    // Walk through all plies of Case 1
    for (let ply = 0; ply < case1.movesSan.length; ply++) {
      const san = case1.movesSan[ply];
      const fenBefore = chess.fen();

      if (ply % 2 === 0) {
        const prompt = coachService.getPreMovePrompt({
          opening: italian!,
          activeCase: case1,
          plyIndex: ply,
          expectedSan: san,
          fen: fenBefore,
          skillLevel: 'beginner',
        });
        expect(prompt.caption.length).toBeGreaterThan(10);
        expect(prompt.suggestedMove?.san).toBe(san);
        expect(sanitizeTextForSpeech(prompt.caption)).not.toContain('*');
      }

      const res = chess.move(san);
      expect(res).not.toBeNull();

      history.push({
        ply: ply + 1,
        moveNumber: Math.ceil((ply + 1) / 2),
        color: res.color,
        san: res.san,
        uci: `${res.from}${res.to}`,
        from: res.from,
        to: res.to,
        fenBefore,
        fenAfter: chess.fen(),
        classification: 'book',
      });

      if (ply % 2 === 0) {
        const reaction = coachService.getUserMoveReaction({
          playedSan: res.san,
          expectedSan: san,
          fenBefore,
          fenAfter: chess.fen(),
          moverColor: 'w',
          isBookMove: true,
          activeCase: case1,
          plyIndex: ply,
          skillLevel: 'beginner',
          mode: 'learn',
        });
        expect(reaction.classification).toBe('book');
        progress = updateStreakAndAccuracy(progress, true);
      } else {
        const opp = coachService.getOpponentMoveNarration({
          activeCase: case1,
          plyIndex: ply,
          playedSan: res.san,
          skillLevel: 'beginner',
          opponentColor: 'b',
        });
        expect(opp.caption.toLowerCase()).toContain('black played');
      }
    }

    const style = detectGameStyle(history, chess.fen());
    expect(style.styleName).toContain('Open Game');

    progress = updateCaseAndOpeningProgress(
      progress,
      italian!.id,
      case1.id,
      cases.length,
      'mastered',
      100
    );
    storage.saveProgress(progress);

    const reloaded = storage.loadProgress();
    expect(reloaded.caseStatuses[italian!.id][case1.id]).toBe('mastered');
    expect(reloaded.accurateMoves).toBeGreaterThanOrEqual(4);
  });

  it('sanitizes algebraic notation cleanly for speech synthesis', () => {
    const spoken = sanitizeTextForSpeech('Play **Nf3** or O-O+');
    expect(spoken).toBe('Play knight to f3 or castle kingside with check');
  });
});
