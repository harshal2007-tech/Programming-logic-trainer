'use strict';
/**
 * Generate the Game Arena's original audio assets.
 *
 * Everything here is synthesized from sine/triangle oscillators and simple
 * envelopes. No recording, television theme, sample library or third-party
 * audio is used. The generated WAV files are dedicated to the public domain
 * (CC0) as part of this project; see docs/AUDIO-CREDITS.md.
 *
 * Usage: node scripts/generate-audio.js
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'frontend', 'v2', 'audio');
const SR = 22050;
const TAU = Math.PI * 2;

function envelope(t, duration, attack = 0.012, release = 0.09, curve = 1) {
  if (t < 0 || t > duration) return 0;
  const inGain = attack > 0 ? Math.min(1, t / attack) : 1;
  const outGain = release > 0 ? Math.min(1, (duration - t) / release) : 1;
  return Math.pow(Math.max(0, Math.min(inGain, outGain)), curve);
}

function wave(type, phase) {
  const p = phase % 1;
  if (type === 'triangle') return 1 - 4 * Math.abs(p - 0.5);
  if (type === 'square') return p < 0.5 ? 1 : -1;
  if (type === 'saw') return 2 * p - 1;
  return Math.sin(TAU * p);
}

function voice(samples, {
  freq,
  start = 0,
  duration = 0.4,
  amp = 0.2,
  type = 'sine',
  attack = 0.01,
  release = 0.12,
  curve = 1,
  harmonics = [1],
  detune = 0,
}) {
  const first = Math.max(0, Math.floor(start * SR));
  const last = Math.min(samples.length, Math.ceil((start + duration) * SR));
  for (let i = first; i < last; i += 1) {
    const t = i / SR - start;
    const env = envelope(t, duration, attack, release, curve);
    if (!env) continue;
    let value = 0;
    for (let h = 0; h < harmonics.length; h += 1) {
      const partial = harmonics[h];
      value += partial * wave(type, (freq * (h + 1) + detune) * t);
    }
    samples[i] += value * amp * env;
  }
}

function normalize(samples, peak = 0.85) {
  let max = 0;
  for (const value of samples) max = Math.max(max, Math.abs(value));
  if (max > 0) {
    const scale = peak / max;
    for (let i = 0; i < samples.length; i += 1) samples[i] *= scale;
  }
  return samples;
}

function blank(seconds) {
  return new Float64Array(Math.ceil(seconds * SR));
}

function writeWav(name, samples) {
  const pcm = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    pcm.writeInt16LE(Math.round(clamped * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(path.join(OUT, name), Buffer.concat([header, pcm]));
  console.log(`${name.padEnd(24)} ${(pcm.length / 1024).toFixed(0)} KB`);
}

function start() {
  const s = blank(1.0);
  const notes = [261.63, 329.63, 392.0, 523.25];
  notes.forEach((freq, index) => {
    voice(s, { freq, start: index * 0.11, duration: 0.55, amp: 0.22, type: 'sine', attack: 0.01, release: 0.3, harmonics: [1, 0.35, 0.15] });
  });
  voice(s, { freq: 130.81, start: 0, duration: 0.9, amp: 0.08, type: 'triangle', attack: 0.05, release: 0.35, harmonics: [1, 0.2] });
  return normalize(s, 0.8);
}

function question() {
  const s = blank(0.55);
  voice(s, { freq: 880, start: 0, duration: 0.42, amp: 0.18, type: 'sine', attack: 0.006, release: 0.32, harmonics: [1, 0.4, 0.18] });
  voice(s, { freq: 1320, start: 0.01, duration: 0.3, amp: 0.06, type: 'sine', attack: 0.004, release: 0.24 });
  return normalize(s, 0.65);
}

function select() {
  const s = blank(0.16);
  voice(s, { freq: 1180, start: 0, duration: 0.055, amp: 0.22, type: 'square', attack: 0.002, release: 0.035, harmonics: [1, 0.15] });
  voice(s, { freq: 760, start: 0.035, duration: 0.07, amp: 0.12, type: 'sine', attack: 0.002, release: 0.05 });
  return normalize(s, 0.5);
}

function correct() {
  const s = blank(0.85);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, index) => {
    voice(s, { freq, start: index * 0.075, duration: 0.48, amp: 0.17, type: 'sine', attack: 0.006, release: 0.3, harmonics: [1, 0.32, 0.12] });
  });
  voice(s, { freq: 261.63, start: 0.08, duration: 0.62, amp: 0.07, type: 'triangle', attack: 0.02, release: 0.4 });
  return normalize(s, 0.8);
}

function incorrect() {
  const s = blank(0.65);
  voice(s, { freq: 220, start: 0, duration: 0.28, amp: 0.2, type: 'triangle', attack: 0.008, release: 0.18, harmonics: [1, 0.3] });
  voice(s, { freq: 164.81, start: 0.18, duration: 0.4, amp: 0.18, type: 'triangle', attack: 0.008, release: 0.26, harmonics: [1, 0.25] });
  return normalize(s, 0.62);
}

function result() {
  const s = blank(1.25);
  const chord = [261.63, 329.63, 392.0, 493.88];
  chord.forEach((freq, index) => {
    voice(s, { freq, start: index * 0.02, duration: 1.1, amp: 0.11, type: 'sine', attack: 0.02, release: 0.6, harmonics: [1, 0.2, 0.08] });
  });
  voice(s, { freq: 130.81, start: 0, duration: 1.0, amp: 0.08, type: 'triangle', attack: 0.03, release: 0.55 });
  return normalize(s, 0.72);
}

function winner() {
  const s = blank(1.6);
  const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
  notes.forEach((freq, index) => {
    voice(s, { freq, start: index * 0.09, duration: 0.65, amp: 0.14, type: 'sine', attack: 0.008, release: 0.42, harmonics: [1, 0.28, 0.12] });
  });
  [261.63, 329.63, 392.0, 523.25].forEach((freq) => {
    voice(s, { freq, start: 0.58, duration: 0.9, amp: 0.1, type: 'triangle', attack: 0.02, release: 0.55, harmonics: [1, 0.2] });
  });
  return normalize(s, 0.85);
}

function dailyComplete() {
  const s = blank(1.25);
  const notes = [783.99, 987.77, 1174.66, 1567.98, 1975.53];
  notes.forEach((freq, index) => {
    voice(s, { freq, start: index * 0.08, duration: 0.55, amp: 0.12, type: 'sine', attack: 0.004, release: 0.4, harmonics: [1, 0.25] });
  });
  voice(s, { freq: 392, start: 0.2, duration: 0.9, amp: 0.08, type: 'triangle', attack: 0.02, release: 0.5 });
  return normalize(s, 0.7);
}

function backgroundMusic() {
  // 16-second seamless loop: four 4-second suspended chords with a quiet pulse.
  const s = blank(16);
  const chords = [
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 349.23],
    [196.0, 246.94, 293.66, 392.0],
    [164.81, 196.0, 246.94, 329.63],
  ];
  chords.forEach((chord, index) => {
    const start = index * 4;
    chord.forEach((freq, voiceIndex) => {
      voice(s, {
        freq,
        start,
        duration: 3.92,
        amp: 0.035 - voiceIndex * 0.004,
        type: 'sine',
        attack: 0.35,
        release: 0.55,
        harmonics: [1, 0.18],
      });
      voice(s, {
        freq: freq / 2,
        start,
        duration: 3.92,
        amp: 0.02,
        type: 'triangle',
        attack: 0.4,
        release: 0.6,
      });
    });
    // Soft heartbeat-like pulse, kept well under the melody/SFX level.
    for (let beat = 0; beat < 8; beat += 1) {
      voice(s, {
        freq: 110,
        start: start + beat * 0.5,
        duration: 0.12,
        amp: 0.012,
        type: 'sine',
        attack: 0.005,
        release: 0.1,
      });
    }
  });
  return normalize(s, 0.5);
}

function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const assets = [
    ['start.wav', start()],
    ['question.wav', question()],
    ['select.wav', select()],
    ['correct.wav', correct()],
    ['incorrect.wav', incorrect()],
    ['result.wav', result()],
    ['winner.wav', winner()],
    ['daily-complete.wav', dailyComplete()],
    ['bgm.wav', backgroundMusic()],
  ];
  for (const [name, samples] of assets) writeWav(name, samples);
  console.log(`\nGenerated ${assets.length} original WAV assets in ${OUT}`);
}

main();
