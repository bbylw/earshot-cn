/**
 * Browser-side sound engine for this earshot introduction page.
 *
 * Everything you hear on this page is synthesized live with the Web Audio API.
 * It is an illustration of what earshot renders in Python, not a recording of it.
 */

import type { AxisKey, GroupId, PresetId, RecipeId } from "../data/site";

export type Axes = Record<AxisKey, number>;
export type BaseId = "click" | "whoosh" | "chime";

type Rig = {
  ctx: AudioContext;
  master: GainNode;
  analyser: AnalyserNode;
  reverb: ConvolverNode;
};

let rig: Rig | null = null;
let muted = false;
let recipeRaf = 0;
let recipeCancel: (() => void) | null = null;
const sources = new Set<AudioScheduledSourceNode>();
const listeners = new Set<() => void>();
const stopListeners = new Set<() => void>();

const buffersCache = new WeakMap<AudioContext, { white: AudioBuffer; brown: AudioBuffer }>();

function makeNoise(ctx: AudioContext, brown: boolean): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 2.2);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.2;
      } else {
        d[i] = w;
      }
    }
  }
  return buf;
}

function buffers(ctx: AudioContext) {
  let b = buffersCache.get(ctx);
  if (!b) {
    b = { white: makeNoise(ctx, false), brown: makeNoise(ctx, true) };
    buffersCache.set(ctx, b);
  }
  return b;
}

function makeImpulse(ctx: AudioContext, seconds: number, power: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const k = 1 - i / len;
      d[i] = (Math.random() * 2 - 1) * Math.pow(k, power);
    }
  }
  return buf;
}

function getRig(): Rig | null {
  if (typeof window === "undefined") return null;
  if (!rig) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.72;
    master.connect(analyser);
    analyser.connect(ctx.destination);
    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx, 2.8, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    reverb.connect(wet);
    wet.connect(master);
    rig = { ctx, master, analyser, reverb };
  }
  if (rig.ctx.state === "suspended") void rig.ctx.resume();
  return rig;
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function subscribeStop(cb: () => void): () => void {
  stopListeners.add(cb);
  return () => {
    stopListeners.delete(cb);
  };
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(next: boolean) {
  muted = next;
  if (rig) {
    const t = rig.ctx.currentTime;
    rig.master.gain.cancelScheduledValues(t);
    rig.master.gain.setTargetAtTime(next ? 0 : 0.85, t, 0.03);
  }
  listeners.forEach((fn) => fn());
}

export function toggleMute() {
  setMuted(!muted);
}

export function hasAudio() {
  return rig !== null;
}

export function hasActiveAudio() {
  return sources.size > 0;
}

export function fillWaveform(out: Uint8Array<ArrayBuffer>): boolean {
  if (!rig || sources.size === 0) return false;
  rig.analyser.getByteTimeDomainData(out);
  return true;
}

export function getAnalyser(): AnalyserNode | null {
  return rig?.analyser ?? null;
}

function reg(
  _ctx: AudioContext,
  src: AudioScheduledSourceNode,
  t: number,
  dur: number,
  offset = 0,
) {
  sources.add(src);
  const s = src as AudioBufferSourceNode;
  if ("buffer" in s && s.buffer) {
    s.start(t, offset);
  } else {
    src.start(t);
  }
  src.stop(t + dur + 0.06);
  src.onended = () => {
    sources.delete(src);
    try {
      src.disconnect();
    } catch {
      /* already gone */
    }
  };
}

export function stopAll() {
  recipeCancel?.();
  recipeCancel = null;
  cancelAnimationFrame(recipeRaf);
  recipeRaf = 0;
  for (const src of sources) {
    src.onended = null;
    try {
      src.stop();
    } catch {
      /* not started yet */
    }
    try {
      src.disconnect();
    } catch {
      /* noop */
    }
  }
  sources.clear();
  stopListeners.forEach((fn) => fn());
}

function begin(space = 0.08, level = 1) {
  const r = getRig();
  if (!r) return null;
  stopAll();
  const ctx = r.ctx;
  const t = ctx.currentTime + 0.05;
  const bus = ctx.createGain();
  bus.gain.value = level;
  bus.connect(r.master);
  if (space > 0.004) {
    const send = ctx.createGain();
    send.gain.value = space;
    bus.connect(send);
    send.connect(r.reverb);
  }
  return { r, ctx, t, bus };
}

/* ------------------------------------------------------------------ */
/* primitives                                                          */
/* ------------------------------------------------------------------ */

type ToneOpts = {
  type?: OscillatorType;
  f0: number;
  f1?: number;
  dur: number;
  gain?: number;
  attack?: number;
  detune?: number;
};

function tone(ctx: AudioContext, dest: AudioNode, t: number, o: ToneOpts) {
  const osc = ctx.createOscillator();
  osc.type = o.type ?? "sine";
  const f = osc.frequency;
  f.setValueAtTime(o.f0, t);
  if (o.f1 !== undefined && o.f1 !== o.f0)
    f.exponentialRampToValueAtTime(Math.max(1, o.f1), t + o.dur);
  if (o.detune) osc.detune.value = o.detune;
  const g = ctx.createGain();
  const peak = Math.max(0.0002, o.gain ?? 0.3);
  const attack = Math.max(0.001, Math.min(o.attack ?? 0.004, o.dur * 0.8));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  osc.connect(g);
  g.connect(dest);
  reg(ctx, osc, t, o.dur);
}

type BurstOpts = {
  dur: number;
  type?: BiquadFilterType;
  f0: number;
  f1?: number;
  q?: number;
  gain?: number;
  attack?: number;
};

function burst(ctx: AudioContext, dest: AudioNode, t: number, o: BurstOpts) {
  const src = ctx.createBufferSource();
  src.buffer = buffers(ctx).white;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = o.type ?? "bandpass";
  f.Q.value = o.q ?? 1;
  f.frequency.setValueAtTime(o.f0, t);
  if (o.f1 !== undefined && o.f1 !== o.f0)
    f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + o.dur);
  const g = ctx.createGain();
  const peak = Math.max(0.0002, o.gain ?? 0.3);
  const attack = Math.max(0.001, Math.min(o.attack ?? 0.003, o.dur * 0.6));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  reg(ctx, src, t, o.dur, Math.random() * 1.6);
}

function clampPan(v: number) {
  return Math.max(-1, Math.min(1, v));
}

function kalimba(
  ctx: AudioContext,
  dest: AudioNode,
  t: number,
  freq: number,
  gain = 0.3,
  decay = 0.9,
  pan = 0,
) {
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  p.connect(dest);
  const partials: [number, number][] = [
    [1, 1],
    [2.0, 0.2],
    [3.0, 0.08],
    [5.4, 0.04],
  ];
  for (const [m, a] of partials) {
    tone(ctx, p, t, {
      type: "sine",
      f0: freq * m,
      dur: Math.max(0.1, decay / Math.sqrt(m)),
      gain: gain * a,
      attack: 0.003,
    });
  }
  burst(ctx, p, t, {
    dur: 0.018,
    type: "highpass",
    f0: Math.max(1800, freq * 4),
    gain: gain * 0.35,
  });
}

/* ------------------------------------------------------------------ */
/* individual sounds                                                   */
/* ------------------------------------------------------------------ */

function soundClick(ctx: AudioContext, bus: AudioNode, t: number, v = 0) {
  const p = 1 + (v - 0.5) * 0.16;
  burst(ctx, bus, t, {
    dur: 0.022,
    type: "bandpass",
    f0: 2600 * p,
    f1: 1800 * p,
    q: 1.3,
    gain: 0.42,
  });
  burst(ctx, bus, t, { dur: 0.012, type: "highpass", f0: 4200, gain: 0.2 });
  tone(ctx, bus, t, { type: "sine", f0: 240 * p, f1: 110 * p, dur: 0.05, gain: 0.35 });
  burst(ctx, bus, t + 0.075, {
    dur: 0.03,
    type: "bandpass",
    f0: 1500 * p,
    f1: 900 * p,
    q: 1.5,
    gain: 0.16,
  });
}

function soundStep(ctx: AudioContext, bus: AudioNode, t: number, v = 0.5) {
  const p = 1 + (v - 0.5) * 0.2;
  tone(ctx, bus, t, { type: "sine", f0: 130 * p, f1: 58 * p, dur: 0.1, gain: 0.36 });
  burst(ctx, bus, t, {
    dur: 0.26,
    type: "bandpass",
    f0: 2400 * p,
    f1: 900 * p,
    q: 0.6,
    gain: 0.14,
    attack: 0.012,
  });
  for (let i = 0; i < 9; i++) {
    const tt = t + 0.004 + Math.random() * 0.16 * (0.8 + v * 0.5);
    burst(ctx, bus, tt, {
      dur: 0.018 + Math.random() * 0.03,
      type: "bandpass",
      f0: 1100 + Math.random() * 2800 * p,
      q: 1.1,
      gain: 0.09 + Math.random() * 0.15,
    });
  }
}

function soundKnock(ctx: AudioContext, bus: AudioNode, t: number, v = 0) {
  const p = 1 + v * 0.05;
  [0, 0.29, 0.57].forEach((off, i) => {
    const tt = t + off + i * 0.012;
    const k = 0.95 - i * 0.06;
    tone(ctx, bus, tt, { type: "sine", f0: 158 * p, f1: 70 * p, dur: 0.17, gain: 0.62 * k });
    burst(ctx, bus, tt, {
      dur: 0.04,
      type: "bandpass",
      f0: 460 * p,
      f1: 230 * p,
      q: 1.5,
      gain: 0.45 * k,
    });
    burst(ctx, bus, tt, { dur: 0.014, type: "highpass", f0: 1600, gain: 0.2 * k });
  });
}

function soundWhoosh(ctx: AudioContext, bus: AudioNode, t: number, v = 0.5, crisp = false) {
  const p = 1 + (v - 0.5) * 0.25;
  const d = crisp ? 0.26 : 0.36;
  const src = ctx.createBufferSource();
  src.buffer = buffers(ctx).white;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = crisp ? 1.6 : 1.0;
  f.frequency.setValueAtTime(240 * p, t);
  f.frequency.exponentialRampToValueAtTime((crisp ? 4200 : 2600) * p, t + d * 0.42);
  f.frequency.exponentialRampToValueAtTime(420 * p, t + d);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(crisp ? 0.5 : 0.42, t + d * 0.42);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  const pan = ctx.createStereoPanner();
  pan.pan.setValueAtTime(-0.75, t);
  pan.pan.linearRampToValueAtTime(0.75, t + d);
  src.connect(f);
  f.connect(g);
  g.connect(pan);
  pan.connect(bus);
  reg(ctx, src, t, d, Math.random());
  if (crisp) burst(ctx, bus, t + d * 0.25, { dur: 0.1, type: "highpass", f0: 5200, gain: 0.1 });
}

function soundSuccess(ctx: AudioContext, bus: AudioNode, t: number, v = 0) {
  const p = 1 + v * 0.04;
  burst(ctx, bus, t, { dur: 0.024, type: "highpass", f0: 2400 * p, gain: 0.4 });
  burst(ctx, bus, t + 0.018, {
    dur: 0.04,
    type: "bandpass",
    f0: 1300 * p,
    f1: 760 * p,
    q: 2,
    gain: 0.3,
  });
  burst(ctx, bus, t + 0.085, { dur: 0.026, type: "highpass", f0: 1900 * p, gain: 0.32 });
  burst(ctx, bus, t + 0.105, {
    dur: 0.05,
    type: "bandpass",
    f0: 980 * p,
    f1: 560 * p,
    q: 2,
    gain: 0.26,
  });
  kalimba(ctx, bus, t + 0.17, 523.25 * p, 0.16, 0.7, -0.15);
  kalimba(ctx, bus, t + 0.27, 783.99 * p, 0.14, 0.8, 0.15);
}

function soundCampfire(ctx: AudioContext, bus: AudioNode, t: number, seconds = 4.2) {
  const bed = ctx.createBufferSource();
  bed.buffer = buffers(ctx).brown;
  bed.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 480;
  lp.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.34, t + 0.25);
  g.gain.setValueAtTime(0.34, t + seconds - 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.7;
  const lfoG = ctx.createGain();
  lfoG.gain.value = 0.06;
  lfo.connect(lfoG);
  lfoG.connect(g.gain);
  bed.connect(lp);
  lp.connect(g);
  g.connect(bus);
  reg(ctx, bed, t, seconds);
  reg(ctx, lfo, t, seconds);
  burst(ctx, bus, t, { dur: seconds, type: "bandpass", f0: 2300, q: 0.5, gain: 0.03, attack: 0.2 });
  const n = Math.round(seconds * 9);
  for (let i = 0; i < n; i++) {
    const tt = t + 0.05 + Math.random() * (seconds - 0.2);
    const p = ctx.createStereoPanner();
    p.pan.value = (Math.random() * 2 - 1) * 0.6;
    p.connect(bus);
    burst(ctx, p, tt, {
      dur: 0.012 + Math.random() * 0.04,
      type: "bandpass",
      f0: 700 + Math.random() * 3600,
      q: 1.4,
      gain: 0.08 + Math.random() * 0.22,
    });
    if (Math.random() < 0.35) {
      burst(ctx, p, tt + 0.02 + Math.random() * 0.03, {
        dur: 0.02,
        type: "bandpass",
        f0: 500 + Math.random() * 1500,
        q: 2,
        gain: 0.1,
      });
    }
  }
}

function soundWhale(ctx: AudioContext, bus: AudioNode, t: number, v = 0) {
  const p = 1 + v * 0.05;
  const makeVoice = (scale: number, gain: number, type: OscillatorType) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    const f = osc.frequency;
    f.setValueAtTime(300 * p * scale, t);
    f.exponentialRampToValueAtTime(520 * p * scale, t + 0.9);
    f.exponentialRampToValueAtTime(410 * p * scale, t + 1.8);
    f.exponentialRampToValueAtTime(320 * p * scale, t + 2.9);
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.2;
    const vg = ctx.createGain();
    vg.gain.value = 7;
    vib.connect(vg);
    vg.connect(osc.detune);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.45);
    g.gain.setValueAtTime(gain, t + 1.4);
    g.gain.exponentialRampToValueAtTime(gain * 0.75, t + 2.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
    osc.connect(g);
    g.connect(bus);
    reg(ctx, osc, t, 3.5);
    reg(ctx, vib, t, 3.5);
  };
  makeVoice(1, 0.28, "sine");
  makeVoice(2, 0.05, "triangle");
  burst(ctx, bus, t + 0.2, {
    dur: 2.6,
    type: "bandpass",
    f0: 700,
    f1: 420,
    q: 1.5,
    gain: 0.04,
    attack: 0.6,
  });
}

function soundRain(ctx: AudioContext, bus: AudioNode, t: number, seconds: number) {
  const src = ctx.createBufferSource();
  src.buffer = buffers(ctx).white;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 3800;
  f.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.11, t + 0.15);
  g.gain.setValueAtTime(0.11, t + seconds - 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(f);
  f.connect(g);
  g.connect(bus);
  reg(ctx, src, t, seconds);
  const n = Math.round(seconds * 42);
  for (let i = 0; i < n; i++) {
    const tt = t + Math.random() * (seconds - 0.05);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.random() * 1.6 - 0.8;
    p.connect(bus);
    burst(ctx, p, tt, {
      dur: 0.012 + Math.random() * 0.02,
      type: "bandpass",
      f0: 1800 + Math.random() * 4200,
      q: 2 + Math.random() * 2,
      gain: 0.05 + Math.random() * 0.12,
    });
  }
}

function soundPad(ctx: AudioContext, bus: AudioNode, t: number) {
  const freqs = [130.81, 196, 261.63, 329.63, 493.88];
  freqs.forEach((fq, i) => {
    const pan = ctx.createStereoPanner();
    pan.pan.value = (i - 2) * 0.22;
    pan.connect(bus);
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = fq * (1 + (i % 2 ? 0.002 : -0.002));
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.55 + i * 0.05);
    g.gain.setValueAtTime(0.11, t + 1.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(lp);
    lp.connect(g);
    g.connect(pan);
    reg(ctx, osc, t, 2.7);
  });
}

/* ------------------------------------------------------------------ */
/* public play calls                                                   */
/* ------------------------------------------------------------------ */

export function playPreset(id: PresetId, variation = 0) {
  const space = id === "whale" ? 0.5 : id === "knock" ? 0.18 : id === "campfire" ? 0.06 : 0.1;
  const b = begin(space, 0.92);
  if (!b) return;
  const { ctx, t, bus } = b;
  switch (id) {
    case "knock":
      soundKnock(ctx, bus, t, variation);
      break;
    case "whoosh":
      soundWhoosh(ctx, bus, t, 0.9);
      break;
    case "steps":
      soundStep(ctx, bus, t, 0.25);
      soundStep(ctx, bus, t + 0.55, 0.7);
      soundStep(ctx, bus, t + 1.18, 0.95);
      break;
    case "success":
      soundSuccess(ctx, bus, t, variation);
      break;
    case "campfire":
      soundCampfire(ctx, bus, t, 4.2);
      break;
    case "whale":
      soundWhale(ctx, bus, t, variation);
      break;
  }
}

export function playGroup(group: GroupId, variation = 0) {
  const space = group === "ambience" || group === "music" ? 0.14 : 0.08;
  const b = begin(space, 0.92);
  if (!b) return;
  const { ctx, t, bus } = b;
  const v = (variation % 10) / 10;
  switch (group) {
    case "learned":
      soundStep(ctx, bus, t, 0.2 + v * 0.8);
      break;
    case "bank":
      soundWhoosh(ctx, bus, t, 0.35 + v * 0.5, true);
      break;
    case "action": {
      tone(ctx, bus, t, { type: "triangle", f0: 260, f1: 760, dur: 0.17, gain: 0.3 });
      tone(ctx, bus, t, { type: "sine", f0: 520, f1: 1040, dur: 0.13, gain: 0.14 });
      burst(ctx, bus, t, { dur: 0.035, type: "bandpass", f0: 1400, f1: 2600, q: 1.2, gain: 0.18 });
      break;
    }
    case "film":
      soundWhoosh(ctx, bus, t, 0.5);
      tone(ctx, bus, t + 0.12, { type: "sine", f0: 100, f1: 46, dur: 0.3, gain: 0.55 });
      burst(ctx, bus, t + 0.12, { dur: 0.22, type: "lowpass", f0: 420, gain: 0.3 });
      break;
    case "notes": {
      const semis = [0, 2, 4, 7, 9, 12][variation % 6];
      kalimba(ctx, bus, t, 440 * Math.pow(2, semis / 12), 0.3, 1.6, ((variation % 3) - 1) * 0.25);
      break;
    }
    case "figures": {
      const melody = [523.25, 659.25, 783.99, 1046.5];
      melody.forEach((fq, i) =>
        kalimba(ctx, bus, t + i * 0.085, fq, 0.26, 0.75, i % 2 ? 0.22 : -0.22),
      );
      break;
    }
    case "ambience":
      soundRain(ctx, bus, t, 2.6);
      break;
    case "drums": {
      const kick = (tt: number) => {
        tone(ctx, bus, tt, { type: "sine", f0: 150, f1: 46, dur: 0.3, gain: 0.75 });
        burst(ctx, bus, tt, { dur: 0.025, type: "lowpass", f0: 750, gain: 0.22 });
      };
      kick(t);
      burst(ctx, bus, t + 0.34, { dur: 0.15, type: "bandpass", f0: 1900, q: 0.8, gain: 0.36 });
      tone(ctx, bus, t + 0.34, { type: "triangle", f0: 200, f1: 120, dur: 0.09, gain: 0.2 });
      kick(t + 0.68);
      break;
    }
    case "interface":
      soundClick(ctx, bus, t, v);
      break;
    case "chip": {
      const notes = [659.25, 880, 1318.5];
      notes.forEach((fq, i) => {
        tone(ctx, bus, t + i * 0.085, { type: "square", f0: fq, dur: 0.1, gain: 0.14 });
      });
      burst(ctx, bus, t, { dur: 0.02, type: "highpass", f0: 4000, gain: 0.1 });
      break;
    }
    case "music":
      soundPad(ctx, bus, t);
      break;
  }
}

/** The eight-axis tone bench: one base sound shaped live by the sliders. */
export function playAxes(base: BaseId, a: Axes) {
  const level = 0.42 + (a.energy + 1) * 0.25;
  const space = Math.max(0, a.space) * 0.85;
  const b = begin(space, level);
  if (!b) return;
  const { ctx, t, bus } = b;
  const pitch = Math.pow(2, -a.size * 1.15);
  const bright = Math.pow(2, a.bright * 2.4);
  const ring = 1 + a.ring * 1.4;
  const hard = a.hard;
  const motion = a.motion;
  const width = Math.max(0, a.width);
  const sides = width > 0.08 ? [-1, 1] : [0];
  const norm = sides.length > 1 ? 0.72 : 1;

  if (base === "click") {
    const dur = 0.055 + ring * 0.05;
    for (const side of sides) {
      const p = ctx.createStereoPanner();
      const basePan = side * width * 0.85;
      p.pan.setValueAtTime(clampPan(basePan - motion * 0.8), t);
      p.pan.linearRampToValueAtTime(clampPan(basePan + motion * 0.8), t + Math.max(0.08, dur * 3));
      p.connect(bus);
      const det = Math.pow(2, (side * width * 14) / 1200);
      const toneMix = 0.6 - hard * 0.35;
      tone(ctx, p, t, {
        type: "sine",
        f0: 260 * pitch * det,
        f1: 95 * pitch * det,
        dur: dur * 1.25,
        gain: (0.3 + hard * 0.15) * toneMix * norm,
        attack: 0.002,
      });
      burst(ctx, p, t, {
        dur: dur * (0.5 + (hard + 1) * 0.25),
        type: "bandpass",
        f0: 2200 * bright * det,
        f1: 900 * bright * det,
        q: 1 + ring,
        gain: (0.3 + hard * 0.14) * norm,
        attack: 0.001 + (1 - hard) * 0.007,
      });
      if (hard > 0)
        burst(ctx, p, t, {
          dur: 0.012,
          type: "highpass",
          f0: 5000 * bright,
          gain: 0.16 * hard * norm,
        });
    }
    return;
  }

  if (base === "whoosh") {
    const d = 0.24 + ring * 0.26;
    const attack = 0.015 + (1 - hard) * 0.1;
    const peakAt = Math.max(attack + 0.02, Math.min(d * 0.6, d * 0.42));
    for (const side of sides) {
      const det = Math.pow(2, (side * width * 16) / 1200);
      const basePan = side * width * 0.85;
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(clampPan(basePan - motion * 0.7), t);
      p.pan.linearRampToValueAtTime(clampPan(basePan + motion * 0.7), t + d);
      p.connect(bus);
      const src = ctx.createBufferSource();
      src.buffer = buffers(ctx).white;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 0.8 + ring * 1.2;
      const fStart = 300 * bright * det;
      const fPeak = 1100 * bright * det * (1 + Math.max(-0.5, motion) * 1.0);
      const fEnd = Math.max(80, 380 * bright * det * (1 - motion * 0.5));
      f.frequency.setValueAtTime(fStart, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(60, fPeak), t + peakAt);
      f.frequency.exponentialRampToValueAtTime(fEnd, t + d);
      const g = ctx.createGain();
      const peak = (0.34 + hard * 0.12) * norm;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.connect(f);
      f.connect(g);
      g.connect(p);
      reg(ctx, src, t, d, Math.random() * 1.5);
    }
    if (hard > 0.2)
      burst(ctx, bus, t + 0.02, {
        dur: 0.1,
        type: "highpass",
        f0: 4200 * bright,
        gain: 0.08 * hard,
      });
    return;
  }

  // chime
  const decay = 0.45 + ring * 0.95;
  const bend = Math.pow(2, (motion * 5) / 12);
  const f0 = 440 * pitch;
  for (const side of sides) {
    const det = Math.pow(2, (side * width * 9) / 1200);
    const fq = f0 * det;
    const p = ctx.createStereoPanner();
    p.pan.value = clampPan(side * width * 0.85 + motion * 0.25);
    p.connect(bus);
    const partials: [number, number][] = [
      [1, 1],
      [2.0, 0.22],
      [3.0, 0.09],
      [4.9, 0.05],
    ];
    partials.forEach(([m, amp], i) => {
      const shape = i === 0 ? 1 : Math.min(2.4, Math.pow(bright, i * 0.35));
      tone(ctx, p, t, {
        type: i === 0 ? "sine" : "triangle",
        f0: fq * m,
        f1: fq * m * bend,
        dur: Math.max(0.12, decay / Math.sqrt(m)),
        gain: amp * shape * 0.36 * norm,
        attack: 0.002 + (1 - hard) * 0.014,
      });
    });
    if (hard > -0.2) {
      burst(ctx, p, t, {
        dur: 0.02,
        type: "highpass",
        f0: Math.max(1800, fq * 4),
        gain: (0.12 + hard * 0.1) * norm,
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* recipes                                                             */
/* ------------------------------------------------------------------ */

function makeMetalTick(ctx: AudioContext, variant: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.06);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const freq = 2500 + variant * 760;
  for (let i = 0; i < len; i++) {
    const tt = i / sr;
    const envN = Math.exp(-tt / 0.006);
    const envP = Math.exp(-tt / 0.02);
    d[i] =
      (Math.random() * 2 - 1) * envN * 0.7 +
      Math.sin(2 * Math.PI * freq * tt) * envP * 0.25 +
      Math.sin(2 * Math.PI * freq * 2.7 * tt) * envP * 0.12;
  }
  return buf;
}

function makeDropTick(ctx: AudioContext, variant: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.09);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let phase = 0;
  const f0 = 760 + variant * 110;
  for (let i = 0; i < len; i++) {
    const tt = i / sr;
    const k = tt / 0.09;
    const fq = f0 - 380 * k;
    phase += (2 * Math.PI * fq) / sr;
    d[i] = (Math.sin(phase) * 0.8 + (Math.random() * 2 - 1) * 0.12) * Math.exp(-tt / 0.026);
  }
  return buf;
}

function scheduleScatter(
  ctx: AudioContext,
  bus: AudioNode,
  t: number,
  bufs: AudioBuffer[],
  rate: number,
  gain: number,
  panMax: number,
  pitchSemis: number,
  seconds: number,
) {
  const n = Math.round(rate * seconds);
  for (let i = 0; i < n; i++) {
    const tt = t + Math.random() * seconds;
    const s = ctx.createBufferSource();
    s.buffer = bufs[Math.floor(Math.random() * bufs.length)];
    s.playbackRate.value = Math.pow(2, ((Math.random() * 2 - 1) * pitchSemis) / 12);
    const gn = ctx.createGain();
    gn.gain.value = gain * (0.4 + Math.random() * 0.85);
    const p = ctx.createStereoPanner();
    p.pan.value = (Math.random() * 2 - 1) * panMax;
    s.connect(gn);
    gn.connect(p);
    p.connect(bus);
    reg(ctx, s, tt, 0.14);
  }
}

function scheduleCarCrash(ctx: AudioContext, bus: AudioNode, t: number): number {
  // tyres/screech — 0 .. 1.6 s
  const squeal: [number, number, number][] = [
    [1180, 0, -0.35],
    [1520, 18, 0.35],
  ];
  for (const [fq, det, pan] of squeal) {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(fq, t);
    osc.frequency.linearRampToValueAtTime(fq * 0.92, t + 1.6);
    osc.detune.value = det;
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.5;
    const vg = ctx.createGain();
    vg.gain.value = 22;
    vib.connect(vg);
    vg.connect(osc.detune);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1700;
    bp.Q.value = 3.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.15, t + 0.14);
    g.gain.setValueAtTime(0.15, t + 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    osc.connect(bp);
    bp.connect(g);
    g.connect(p);
    p.connect(bus);
    reg(ctx, osc, t, 1.7);
    reg(ctx, vib, t, 1.7);
  }
  burst(ctx, bus, t, {
    dur: 1.6,
    type: "bandpass",
    f0: 2300,
    f1: 1900,
    q: 1.8,
    gain: 0.09,
    attack: 0.12,
  });

  // car_door/slam — 1.5 s
  tone(ctx, bus, t + 1.5, { type: "sine", f0: 120, f1: 40, dur: 0.38, gain: 0.72 });
  burst(ctx, bus, t + 1.5, { dur: 0.28, type: "lowpass", f0: 900, f1: 240, gain: 0.5 });
  burst(ctx, bus, t + 1.5, { dur: 0.05, type: "bandpass", f0: 760, q: 1.2, gain: 0.35 });

  // metal/drop — 1.52 s
  [318, 533, 866, 1290, 1875].forEach((fq, i) => {
    tone(ctx, bus, t + 1.52, {
      type: i % 2 ? "triangle" : "sine",
      f0: fq,
      dur: 0.75 - i * 0.11,
      gain: 0.16 - i * 0.02,
      attack: 0.002,
    });
  });

  // glass/break — 1.58 s
  burst(ctx, bus, t + 1.58, { dur: 0.06, type: "highpass", f0: 2600, gain: 0.5 });
  for (let i = 0; i < 34; i++) {
    const tt = t + 1.58 + Math.random() * 0.5;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.random() * 1.6 - 0.8;
    p.connect(bus);
    burst(ctx, p, tt, {
      dur: 0.01 + Math.random() * 0.025,
      type: "bandpass",
      f0: 3000 + Math.random() * 4500,
      q: 4,
      gain: 0.05 + Math.random() * 0.12,
    });
  }
  burst(ctx, bus, t + 1.58, {
    dur: 0.4,
    type: "bandpass",
    f0: 5200,
    f1: 3200,
    q: 0.8,
    gain: 0.1,
    attack: 0.01,
  });

  // can/drop — 2.1 s
  [1, 0.55, 0.32, 0.18].forEach((k, i) => {
    const off = [0, 0.14, 0.23, 0.29][i];
    tone(ctx, bus, t + 2.1 + off, {
      type: "triangle",
      f0: 640,
      f1: 480,
      dur: 0.07,
      gain: 0.16 * k,
    });
    burst(ctx, bus, t + 2.1 + off, { dur: 0.015, type: "bandpass", f0: 2100, q: 2, gain: 0.2 * k });
  });
  return 3.1;
}

function scheduleTinRoofRain(
  ctx: AudioContext,
  bus: AudioNode,
  t: number,
  seconds: number,
): number {
  const src = ctx.createBufferSource();
  src.buffer = buffers(ctx).white;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 5200;
  f.Q.value = 0.4;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.07, t + 0.2);
  g.gain.setValueAtTime(0.07, t + seconds - 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(f);
  f.connect(g);
  g.connect(bus);
  reg(ctx, src, t, seconds);
  const metalBufs = [0, 1, 2].map((v) => makeMetalTick(ctx, v));
  const dropBufs = [0, 1, 2].map((v) => makeDropTick(ctx, v));
  scheduleScatter(ctx, bus, t, metalBufs, 90, 0.28, 0.9, 5, seconds);
  scheduleScatter(ctx, bus, t, dropBufs, 40, 0.24, 0.9, 4, seconds);
  return seconds;
}

function scheduleCarPassing(ctx: AudioContext, bus: AudioNode, t: number): number {
  const dur = 6;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(52 * 1.18, t);
  osc.frequency.exponentialRampToValueAtTime(52 * 0.92, t + dur);
  const osc2 = ctx.createOscillator();
  osc2.type = "square";
  osc2.frequency.setValueAtTime(104 * 1.18, t);
  osc2.frequency.exponentialRampToValueAtTime(104 * 0.92, t + dur);
  const g2 = ctx.createGain();
  g2.gain.value = 0.12;
  const chug = ctx.createOscillator();
  chug.frequency.value = 11;
  const chugG = ctx.createGain();
  chugG.gain.value = 0.16;
  const am = ctx.createGain();
  am.gain.value = 0.5;
  chug.connect(chugG);
  chugG.connect(am.gain);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(260, t);
  lp.frequency.exponentialRampToValueAtTime(900, t + 3);
  lp.frequency.exponentialRampToValueAtTime(220, t + dur);
  lp.Q.value = 0.9;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.5, t + 3);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const pan = ctx.createStereoPanner();
  pan.pan.setValueAtTime(-0.85, t);
  pan.pan.linearRampToValueAtTime(0.85, t + dur);
  osc.connect(am);
  osc2.connect(g2);
  g2.connect(am);
  am.connect(lp);
  lp.connect(env);
  env.connect(pan);
  pan.connect(bus);
  const n = ctx.createBufferSource();
  n.buffer = buffers(ctx).brown;
  n.loop = true;
  const nf = ctx.createBiquadFilter();
  nf.type = "bandpass";
  nf.frequency.value = 380;
  nf.Q.value = 0.6;
  const ng = ctx.createGain();
  ng.gain.value = 0.22;
  n.connect(nf);
  nf.connect(ng);
  ng.connect(env);
  reg(ctx, osc, t, dur + 0.1);
  reg(ctx, osc2, t, dur + 0.1);
  reg(ctx, chug, t, dur + 0.1);
  reg(ctx, n, t, dur);
  return dur;
}

export function playRecipe(
  id: RecipeId,
  onTime?: (t: number) => void,
): { duration: number; stop: () => void } {
  const space = id === "car_crash" ? 0.14 : 0.1;
  const b = begin(space, 0.9);
  if (!b) return { duration: 0, stop: () => {} };
  const { ctx, t, bus } = b;
  let duration = 0;
  if (id === "car_crash") duration = scheduleCarCrash(ctx, bus, t);
  else if (id === "tin_roof_rain") duration = scheduleTinRoofRain(ctx, bus, t, 4);
  else duration = scheduleCarPassing(ctx, bus, t);

  cancelAnimationFrame(recipeRaf);
  let cancelled = false;
  const tick = () => {
    if (cancelled) return;
    const elapsed = ctx.currentTime - t;
    if (elapsed >= duration) {
      onTime?.(duration);
      recipeRaf = 0;
      return;
    }
    onTime?.(Math.max(0, elapsed));
    recipeRaf = requestAnimationFrame(tick);
  };
  recipeRaf = requestAnimationFrame(tick);
  recipeCancel = () => {
    cancelled = true;
    cancelAnimationFrame(recipeRaf);
    recipeRaf = 0;
  };
  return {
    duration,
    stop: () => {
      stopAll();
      onTime?.(0);
    },
  };
}
