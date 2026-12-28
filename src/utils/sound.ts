let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playSound(kind: 'correct' | 'wrong' | 'click' | 'win' | 'badge', enabled: boolean) {
  if (!enabled) return;
  switch (kind) {
    case 'click':
      tone(520, 0.06, 'triangle', 0.045);
      break;
    case 'correct':
      tone(523.25, 0.14, 'sine', 0.09, 0);
      tone(659.25, 0.18, 'sine', 0.09, 0.07);
      tone(783.99, 0.24, 'sine', 0.08, 0.14);
      break;
    case 'wrong':
      tone(240, 0.16, 'sawtooth', 0.055, 0);
      tone(190, 0.22, 'sawtooth', 0.05, 0.09);
      break;
    case 'win':
      tone(523.25, 0.14, 'triangle', 0.09, 0);
      tone(659.25, 0.14, 'triangle', 0.09, 0.09);
      tone(783.99, 0.14, 'triangle', 0.09, 0.18);
      tone(1046.5, 0.36, 'sine', 0.11, 0.27);
      break;
    case 'badge':
      tone(587.33, 0.12, 'sine', 0.09, 0);
      tone(880, 0.16, 'sine', 0.09, 0.08);
      tone(1174.66, 0.28, 'sine', 0.1, 0.16);
      break;
  }
}
