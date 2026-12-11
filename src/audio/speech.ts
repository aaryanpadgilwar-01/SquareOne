/**
 * Lightweight wrapper around the browser SpeechSynthesis API.
 * Keeps a single utterance in flight so coach prompts never talk over each other.
 */
let activeUtterance: SpeechSynthesisUtterance | null = null;

export function cancelSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  activeUtterance = null;
}

export function speak(text: string, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const trimmed = text.trim();
  if (!trimmed) return;

  // Chrome sometimes leaves the queue in a paused state after tab switches.
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  cancelSpeech();

  const utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.rate = 1.02;
  utterance.pitch = 1.05;
  utterance.volume = 1;
  utterance.onend = () => {
    if (activeUtterance === utterance) activeUtterance = null;
  };
  utterance.onerror = () => {
    if (activeUtterance === utterance) activeUtterance = null;
  };

  activeUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}
