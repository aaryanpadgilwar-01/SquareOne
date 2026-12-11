import { VoiceSettings } from '../types/chess';

export interface SpeakCallbacks {
  onStart?: () => void;
  onWordIndex?: (wordIndex: number) => void;
  onEnd?: () => void;
}

export interface VoiceProvider {
  isSupported(): boolean;
  getVoices(): SpeechSynthesisVoice[];
  onVoicesChanged(callback: () => void): () => void;
  speak(text: string, settings: VoiceSettings, callbacks?: SpeakCallbacks): void;
  stop(): void;
}

const PIECE_WORDS: Record<string, string> = {
  N: 'knight',
  B: 'bishop',
  R: 'rook',
  Q: 'queen',
  K: 'king',
};

/**
 * Strips markdown/emojis and expands any algebraic chess notation into warm spoken English.
 */
export function sanitizeTextForSpeech(raw: string): string {
  let clean = raw
    .replace(/[*_`~]/g, '')
    .replace(/(^|\s)#+\s*/g, '$1')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/\bO-O-O([+#]?)/g, (_m, chk: string) =>
      `castle queenside${chk === '+' ? ' with check' : chk === '#' ? ' checkmate' : ''}`
    )
    .replace(/\bO-O([+#]?)/g, (_m, chk: string) =>
      `castle kingside${chk === '+' ? ' with check' : chk === '#' ? ' checkmate' : ''}`
    )
    .replace(/\b\d+\.{1,3}\s*/g, '');

  // Expand SAN like Nf3, Bxe5, Qxd4+ into spoken words
  clean = clean.replace(
    /\b([NBRQK])([a-h]?[1-8]?)(x?)([a-h][1-8])([+#]?)/g,
    (_m, p: string, _dis: string, cap: string, sq: string, chk: string) => {
      const piece = PIECE_WORDS[p] ?? p;
      const action = cap ? 'takes' : 'to';
      const suffix = chk === '+' ? ' with check' : chk === '#' ? ' checkmate' : '';
      return `${piece} ${action} ${sq}${suffix}`;
    }
  );

  // Expand pawn captures like exd5 or cxd4
  clean = clean.replace(
    /\b([a-h])x([a-h][1-8])([+#]?)/g,
    (_m, file: string, sq: string, chk: string) => {
      const suffix = chk === '+' ? ' with check' : chk === '#' ? ' checkmate' : '';
      return `${file} takes ${sq}${suffix}`;
    }
  );

  return clean.replace(/\s+/g, ' ').trim();
}

export function pickPreferredVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;
  return (
    pool.find((v) => /natural|aria|jenny|samantha|google us english/i.test(v.name)) ??
    pool.find((v) => v.default) ??
    pool[0]
  );
}

class WebSpeechVoiceProvider implements VoiceProvider {
  private fallbackTimer: number | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (!this.isSupported()) return [];
    return window.speechSynthesis.getVoices();
  }

  public onVoicesChanged(callback: () => void): () => void {
    if (!this.isSupported()) return () => undefined;
    const synth = window.speechSynthesis;
    synth.addEventListener?.('voiceschanged', callback);
    return () => {
      synth.removeEventListener?.('voiceschanged', callback);
    };
  }

  public stop(): void {
    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    this.activeUtterance = null;
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  public speak(
    rawText: string,
    settings: VoiceSettings,
    callbacks?: SpeakCallbacks
  ): void {
    this.stop();
    if (!settings.enabled || !this.isSupported()) {
      callbacks?.onEnd?.();
      return;
    }

    const spokenText = sanitizeTextForSpeech(rawText);
    if (!spokenText) {
      callbacks?.onEnd?.();
      return;
    }

    const words = rawText.trim().split(/\s+/).filter(Boolean);
    const utterance = new SpeechSynthesisUtterance(spokenText);
    this.activeUtterance = utterance;

    const voices = this.getVoices();
    const chosen =
      voices.find((v) => v.voiceURI === settings.voiceURI) ??
      pickPreferredVoice(voices);
    if (chosen) {
      utterance.voice = chosen;
    }

    utterance.rate = Math.max(0.6, Math.min(1.6, settings.rate));
    utterance.pitch = Math.max(0.7, Math.min(1.4, settings.pitch));

    let receivedNativeBoundary = false;
    let fallbackWordIdx = 0;

    // Precompute cumulative character positions of words in spokenText for boundary mapping
    const spokenWords = spokenText.split(/\s+/);
    const wordOffsets: number[] = [];
    let cursor = 0;
    for (const w of spokenWords) {
      const idx = spokenText.indexOf(w, cursor);
      wordOffsets.push(idx >= 0 ? idx : cursor);
      cursor = (idx >= 0 ? idx : cursor) + w.length;
    }

    const clearTimer = () => {
      if (this.fallbackTimer !== null) {
        window.clearInterval(this.fallbackTimer);
        this.fallbackTimer = null;
      }
    };

    utterance.onstart = () => {
      if (this.activeUtterance !== utterance) return;
      callbacks?.onStart?.();
      callbacks?.onWordIndex?.(0);

      // Start a gentle fallback timer in case the chosen OS voice doesn't emit onboundary events
      const msPerWord = Math.round(330 / utterance.rate);
      this.fallbackTimer = window.setInterval(() => {
        if (receivedNativeBoundary || this.activeUtterance !== utterance) {
          clearTimer();
          return;
        }
        fallbackWordIdx = Math.min(words.length - 1, fallbackWordIdx + 1);
        callbacks?.onWordIndex?.(fallbackWordIdx);
        if (fallbackWordIdx >= words.length - 1) {
          clearTimer();
        }
      }, msPerWord);
    };

    utterance.onboundary = (event) => {
      if (this.activeUtterance !== utterance) return;
      if (event.name === 'word') {
        receivedNativeBoundary = true;
        clearTimer();
        const charIdx = event.charIndex;
        let matched = 0;
        for (let i = 0; i < wordOffsets.length; i++) {
          if (wordOffsets[i] <= charIdx + 1) matched = i;
        }
        // Map proportional word index to caption words
        const ratio =
          spokenWords.length > 1 ? matched / (spokenWords.length - 1) : 0;
        const captionIdx = Math.min(
          words.length - 1,
          Math.round(ratio * Math.max(0, words.length - 1))
        );
        callbacks?.onWordIndex?.(captionIdx);
      }
    };

    utterance.onend = () => {
      if (this.activeUtterance !== utterance) return;
      clearTimer();
      this.activeUtterance = null;
      callbacks?.onEnd?.();
    };

    utterance.onerror = () => {
      if (this.activeUtterance !== utterance) return;
      clearTimer();
      this.activeUtterance = null;
      callbacks?.onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const voiceService: VoiceProvider = new WebSpeechVoiceProvider();
