// Tiny synthesized sound: no audio files, everything is an oscillator plus a
// noise burst, so the game stays offline and self-contained. Created lazily
// on the first user gesture (browsers block audio before one).
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freqFrom, freqTo, seconds, type, volume) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  function noise(seconds, volume) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 620, 0.14, 'sine', 0.16);
    },
    pickup() {
      tone(880, 1320, 0.1, 'triangle', 0.14);
    },
    feather() {
      tone(520, 1040, 0.22, 'triangle', 0.16);
      tone(780, 1560, 0.22, 'sine', 0.1);
    },
    hit() {
      noise(0.18, 0.25);
      tone(160, 60, 0.22, 'sawtooth', 0.2);
    },
    alarm() {
      tone(620, 620, 0.09, 'square', 0.08);
      tone(460, 460, 0.09, 'square', 0.08);
    },
    caught() {
      tone(392, 392, 0.18, 'triangle', 0.16);
      tone(311, 311, 0.18, 'triangle', 0.16);
      tone(233, 180, 0.4, 'triangle', 0.16);
    },
    escaped() {
      tone(523, 523, 0.14, 'triangle', 0.16);
      tone(659, 659, 0.14, 'triangle', 0.16);
      tone(784, 784, 0.14, 'triangle', 0.16);
      tone(1046, 1046, 0.32, 'triangle', 0.18);
    },
  };
}
