// Emberfall sound: tiny WebAudio synth — no audio files. A soft ember
// crackle under everything, and one short voice per game event. M mutes.

let ctx = null;
let muted = false;
let crackleTimer = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = "sine", gain = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.12, freq = 900, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click: () => tone(620, 0.07, { type: "triangle", gain: 0.08 }),
  card: () => { noiseBurst(0.16, { gain: 0.10, freq: 1600 }); tone(440, 0.12, { type: "triangle", gain: 0.06, slide: 220 }); },
  hit: () => { noiseBurst(0.14, { gain: 0.20, freq: 420 }); tone(130, 0.18, { type: "square", gain: 0.10, slide: -70 }); },
  bigHit: () => { noiseBurst(0.3, { gain: 0.26, freq: 300 }); tone(90, 0.34, { type: "square", gain: 0.14, slide: -50 }); },
  block: () => { tone(880, 0.16, { type: "triangle", gain: 0.10 }); tone(1320, 0.2, { type: "sine", gain: 0.06, delay: 0.03 }); },
  burn: () => noiseBurst(0.4, { gain: 0.14, freq: 700 }),
  heal: () => { tone(523, 0.22, { gain: 0.09 }); tone(659, 0.22, { gain: 0.09, delay: 0.09 }); tone(784, 0.3, { gain: 0.09, delay: 0.18 }); },
  coin: () => { tone(988, 0.1, { type: "square", gain: 0.05 }); tone(1319, 0.18, { type: "square", gain: 0.05, delay: 0.07 }); },
  power: () => { tone(392, 0.3, { type: "sawtooth", gain: 0.05, slide: 392 }); },
  hurt: () => tone(220, 0.22, { type: "sawtooth", gain: 0.10, slide: -110 }),
  death: () => { tone(330, 0.5, { type: "triangle", gain: 0.12, slide: -220 }); noiseBurst(0.5, { gain: 0.12, freq: 500, delay: 0.05 }); },
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, { type: "triangle", gain: 0.11, delay: i * 0.13 })),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, { type: "triangle", gain: 0.11, delay: i * 0.17 })),
  turn: () => tone(494, 0.12, { type: "triangle", gain: 0.07 }),
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

// Occasional soft pops, like a campfire, once the player has interacted.
export function startAmbience() {
  if (crackleTimer) return;
  const pop = () => {
    if (!muted && ctx && ctx.state === "running") {
      noiseBurst(0.05, { gain: 0.018 + Math.random() * 0.02, freq: 500 + Math.random() * 900 });
    }
    crackleTimer = setTimeout(pop, 240 + Math.random() * 900);
  };
  crackleTimer = setTimeout(pop, 600);
}
