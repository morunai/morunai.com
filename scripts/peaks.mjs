// Precomputes the Gear player's waveform from an audio file, so the page can draw it without downloading the song.
// Usage: node scripts/peaks.mjs public/assets/music/song.mp3  ->  writes song.peaks.json next to it. Needs ffmpeg.
// Same maths as the browser fallback in src/scripts/wave-player.js: left channel, 600 RMS bars and a
// 1400-point min/max/RMS envelope, each scaled to 0-255.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const src = process.argv[2];
if (!src) { console.error('Usage: node scripts/peaks.mjs <audio file>'); process.exit(1); }
const RATE = 44100;
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', src, '-af', 'pan=mono|c0=c0', '-f', 'f32le', '-ar', String(RATE), '-'], { maxBuffer: 1 << 30 });
const ch = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);

const n = 600, step = Math.floor(ch.length / n), bars = new Float64Array(n);
for (let i = 0; i < n; i++) {
  let sum = 0;
  for (let j = 0; j < step; j++) { const v = ch[i * step + j]; sum += v * v; }
  bars[i] = Math.sqrt(sum / step);
}
const maxBar = Math.max(...bars) || 1;

const m = 1400, st = Math.floor(ch.length / m), hi = [], lo = [], rms = [];
for (let i = 0; i < m; i++) {
  let h = 0, l = 0, sq = 0;
  for (let j = 0; j < st; j++) { const v = ch[i * st + j]; if (v > h) h = v; if (v < l) l = v; sq += v * v; }
  hi.push(h); lo.push(l); rms.push(Math.sqrt(sq / st));
}
const top = Math.max(...hi, ...lo.map((v) => -v)) || 1;
const byte = (v) => Math.round(v * 255);

const out = {
  duration: Math.round((ch.length / RATE) * 100) / 100,
  hi: hi.map((v) => byte(v / top)),
  lo: lo.map((v) => byte(-v / top)),
  rms: rms.map((v) => byte(v / top)),
  bars: Array.from(bars, (v) => byte(Math.pow(v / maxBar, 0.8))),
};
const dest = src.replace(/\.[^.\/]+$/, '') + '.peaks.json';
writeFileSync(dest, JSON.stringify(out));
console.log(`${dest}: ${out.duration}s`);
