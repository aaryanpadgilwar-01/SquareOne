import { Chess } from 'chess.js';
import { EngineEvaluation, EngineLine } from '../types/chess';
import { evalToWinPctWhite, normalizeScoreToWhite } from './evalMath';

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'analyzing' | 'error';

export interface AnalyzeOptions {
  depth?: number;
  movetimeMs?: number;
  multiPv?: number;
  onProgress?: (evaluation: EngineEvaluation) => void;
}

interface PendingSearch {
  id: number;
  fen: string;
  sideToMove: 'w' | 'b';
  linesMap: Map<number, EngineLine>;
  bestMoveUci?: string;
  onProgress?: (evaluation: EngineEvaluation) => void;
  resolve: (evaluation: EngineEvaluation) => void;
  reject: (err: Error) => void;
}

function uciLineToSan(fen: string, pvUci: string[]): string[] {
  const chess = new Chess(fen);
  const sans: string[] = [];
  for (const uci of pvUci) {
    if (uci.length < 4) break;
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined;
    try {
      const m = chess.move({ from, to, promotion });
      if (!m) break;
      sans.push(m.san);
    } catch {
      break;
    }
  }
  return sans;
}

class StockfishEngineService {
  private worker: Worker | null = null;
  private status: EngineStatus = 'idle';
  private statusListeners = new Set<(status: EngineStatus) => void>();
  private initPromise: Promise<void> | null = null;
  private requestSeq = 0;
  private currentSearch: PendingSearch | null = null;
  private waitReadyResolvers: Array<() => void> = [];
  private searchQueue: Promise<void> = Promise.resolve();

  public getStatus(): EngineStatus {
    return this.status;
  }

  public subscribeStatus(listener: (status: EngineStatus) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private setStatus(next: EngineStatus): void {
    if (this.status === next) return;
    this.status = next;
    for (const listener of this.statusListeners) {
      listener(next);
    }
  }

  public async ensureReady(): Promise<void> {
    if (this.worker && this.status !== 'error' && this.status !== 'idle' && this.status !== 'loading') {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.setStatus('loading');
    this.initPromise = new Promise<void>((resolve, reject) => {
      try {
        const baseUrl = import.meta.env.BASE_URL || '/';
        const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        const originBase = new URL(normalizedBase, window.location.origin).href;
        const wasmUrl = `${originBase}stockfish/stockfish-lite-single.wasm`;
        const workerUrl = `${originBase}stockfish/stockfish-lite-single.js#${encodeURIComponent(wasmUrl)}`;

        const worker = new Worker(workerUrl);
        this.worker = worker;

        let uciOkReceived = false;
        const timeout = window.setTimeout(() => {
          if (!uciOkReceived) {
            this.setStatus('error');
            reject(new Error('Stockfish WASM timed out during initialization.'));
          }
        }, 25000);

        worker.onerror = (err) => {
          window.clearTimeout(timeout);
          this.setStatus('error');
          reject(new Error(err.message || 'Stockfish worker failed to load.'));
        };

        worker.onmessage = (event: MessageEvent<string>) => {
          const line = typeof event.data === 'string' ? event.data.trim() : '';
          if (!line) return;

          if (line === 'uciok' && !uciOkReceived) {
            uciOkReceived = true;
            worker.postMessage('setoption name Hash value 32');
            worker.postMessage('setoption name MultiPV value 3');
            worker.postMessage('isready');
            return;
          }

          if (line === 'readyok') {
            window.clearTimeout(timeout);
            if (this.status === 'loading') {
              this.setStatus('ready');
              resolve();
            }
            const resolvers = this.waitReadyResolvers.splice(0);
            for (const r of resolvers) r();
            return;
          }

          this.handleEngineLine(line);
        };

        worker.postMessage('uci');
      } catch (err) {
        this.setStatus('error');
        reject(
          err instanceof Error
            ? err
            : new Error('Failed to start Stockfish worker.')
        );
      }
    });

    return this.initPromise;
  }

  private waitForReady(): Promise<void> {
    return new Promise((resolve) => {
      this.waitReadyResolvers.push(resolve);
      this.worker?.postMessage('isready');
    });
  }

  private handleEngineLine(line: string): void {
    const search = this.currentSearch;
    if (!search) return;

    if (line.startsWith('info ')) {
      // Ignore upperbound/lowerbound fail-high/low noisy info when possible unless no exact exists
      const depthMatch = /\bdepth (\d+)/.exec(line);
      const multipvMatch = /\bmultipv (\d+)/.exec(line);
      const cpMatch = /\bscore cp (-?\d+)/.exec(line);
      const mateMatch = /\bscore mate (-?\d+)/.exec(line);
      const pvMatch = /\bpv (.+)$/.exec(line);

      if (!depthMatch || !pvMatch || (!cpMatch && !mateMatch)) return;

      const depth = parseInt(depthMatch[1], 10);
      const multipv = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
      const rawCp = cpMatch ? parseInt(cpMatch[1], 10) : undefined;
      const rawMate = mateMatch ? parseInt(mateMatch[1], 10) : undefined;
      const pvUci = pvMatch[1].trim().split(/\s+/);

      const normalized = normalizeScoreToWhite(
        search.sideToMove,
        rawCp,
        rawMate
      );

      const existing = search.linesMap.get(multipv);
      if (existing && existing.depth > depth) return;

      const pvSan = uciLineToSan(search.fen, pvUci);

      search.linesMap.set(multipv, {
        multipv,
        depth,
        scoreCp: normalized.scoreCp,
        scoreMate: normalized.scoreMate,
        pvUci,
        pvSan,
      });

      const snapshot = this.buildEvaluation(search);
      search.onProgress?.(snapshot);
      return;
    }

    if (line.startsWith('bestmove ')) {
      const parts = line.split(/\s+/);
      const best = parts[1];
      if (best && best !== '(none)') {
        search.bestMoveUci = best;
      }
      const finalEval = this.buildEvaluation(search);
      this.currentSearch = null;
      this.setStatus('ready');
      search.resolve(finalEval);
    }
  }

  private buildEvaluation(search: PendingSearch): EngineEvaluation {
    const lines = Array.from(search.linesMap.values()).sort(
      (a, b) => a.multipv - b.multipv
    );
    const primary = lines[0];
    const winPctWhite = primary
      ? evalToWinPctWhite(primary.scoreCp, primary.scoreMate)
      : 50;

    return {
      fen: search.fen,
      depth: primary?.depth ?? 0,
      bestMoveUci: search.bestMoveUci ?? primary?.pvUci[0],
      lines,
      winPctWhite,
    };
  }

  public analyzePosition(
    fen: string,
    options: AnalyzeOptions = {}
  ): Promise<EngineEvaluation> {
    const chess = new Chess(fen);
    if (chess.isGameOver()) {
      let scoreMate: number | undefined;
      let scoreCp = 0;
      if (chess.isCheckmate()) {
        // Side to move is checkmated
        scoreMate = chess.turn() === 'w' ? -1 : 1;
      }
      return Promise.resolve({
        fen,
        depth: 0,
        lines: [],
        winPctWhite: evalToWinPctWhite(scoreCp, scoreMate),
      });
    }

    const requestId = ++this.requestSeq;
    const depth = options.depth ?? 13;
    const multiPv = options.multiPv ?? 3;

    // Stop active search immediately so queue advances quickly
    if (this.currentSearch && this.worker) {
      this.worker.postMessage('stop');
    }

    const task = this.searchQueue.then(async () => {
      // Skip superseded searches
      if (requestId !== this.requestSeq) {
        return {
          fen,
          depth: 0,
          lines: [],
          winPctWhite: 50,
        };
      }

      await this.ensureReady();
      if (requestId !== this.requestSeq) {
        return {
          fen,
          depth: 0,
          lines: [],
          winPctWhite: 50,
        };
      }

      this.setStatus('analyzing');
      this.worker!.postMessage(`setoption name Skill Level value 20`);
      this.worker!.postMessage(`setoption name MultiPV value ${multiPv}`);
      await this.waitForReady();

      if (requestId !== this.requestSeq) {
        this.setStatus('ready');
        return {
          fen,
          depth: 0,
          lines: [],
          winPctWhite: 50,
        };
      }

      return new Promise<EngineEvaluation>((resolve, reject) => {
        this.currentSearch = {
          id: requestId,
          fen,
          sideToMove: chess.turn(),
          linesMap: new Map(),
          onProgress: options.onProgress,
          resolve,
          reject,
        };

        this.worker!.postMessage(`position fen ${fen}`);
        if (options.movetimeMs) {
          this.worker!.postMessage(`go movetime ${options.movetimeMs}`);
        } else {
          this.worker!.postMessage(`go depth ${depth}`);
        }
      });
    });

    this.searchQueue = task.then(
      () => undefined,
      () => undefined
    );

    return task;
  }

  public async pickBotMove(
    fen: string,
    skillLevel: number,
    movetimeMs = 450
  ): Promise<string | undefined> {
    const chess = new Chess(fen);
    if (chess.isGameOver()) return undefined;

    const requestId = ++this.requestSeq;
    if (this.currentSearch && this.worker) {
      this.worker.postMessage('stop');
    }

    const clampedSkill = Math.max(0, Math.min(20, Math.round(skillLevel)));

    let picked: string | undefined;
    const task = this.searchQueue.then(async () => {
      if (requestId !== this.requestSeq) return;
      await this.ensureReady();
      this.setStatus('analyzing');
      this.worker!.postMessage(`setoption name Skill Level value ${clampedSkill}`);
      this.worker!.postMessage('setoption name MultiPV value 1');
      await this.waitForReady();

      if (requestId !== this.requestSeq) {
        this.setStatus('ready');
        return;
      }

      const evalResult = await new Promise<EngineEvaluation>((resolve, reject) => {
        this.currentSearch = {
          id: requestId,
          fen,
          sideToMove: chess.turn(),
          linesMap: new Map(),
          resolve,
          reject,
        };
        this.worker!.postMessage(`position fen ${fen}`);
        this.worker!.postMessage(`go movetime ${movetimeMs}`);
      });

      picked = evalResult.bestMoveUci;
    });

    this.searchQueue = task.then(
      () => undefined,
      () => undefined
    );

    await task;
    return picked;
  }
}

export const engineService = new StockfishEngineService();
