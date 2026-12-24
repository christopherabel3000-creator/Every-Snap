// Every Snap: shared helpers. Plain scripts loaded in order; every top-level name is unique across files.
"use strict";

/* ---------- Random numbers ---------- */
// The career's own dice (saved with the career, so a reload never changes what happens next)
let RS = 1;
function rnd() { RS = (RS + 0x6D2B79F5) | 0; let t = Math.imul(RS ^ (RS >>> 15), 1 | RS); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const chance = p => rnd() < p;
const pick = list => list[Math.floor(rnd() * list.length)];
function gauss(m, s) { let u = 0; while (!u) u = rnd(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); }
// Weighted pick from [[item, weight], ...]
function wpick(list) { let t = 0; for (const x of list) t += Math.max(0, x[1]); let r = rnd() * t; for (const x of list) { r -= Math.max(0, x[1]); if (r <= 0) return x[0]; } return list[list.length - 1][0]; }
function shuffle(list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- Seeded dice ---------- */
// The world is rebuilt from its seed instead of being saved: the same seed always gives the same world
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; }
const h01 = str => hash(str) / 4294967296;
// A normal number from a string (two hashes, Box-Muller)
const hn = str => Math.sqrt(-2 * Math.log(Math.max(1e-9, h01(str + "u")))) * Math.cos(2 * Math.PI * h01(str + "v"));
function dice(str) {
  let s = hash(String(str));
  const f = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = {
    f, i: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: l => l[Math.floor(f() * l.length)],
    n: (m, sd) => { let u = 0; while (!u) u = f(); return m + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * f()); },
    shuffle: l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    w: l => { let t = 0; for (const x of l) t += Math.max(0, x[1]); let r = f() * t; for (const x of l) { r -= Math.max(0, x[1]); if (r <= 0) return x[0]; } return l[l.length - 1][0]; }
  };
  return g;
}

/* ---------- Helpers ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lgs = x => 1 / (1 + Math.exp(-x));
const r1 = v => Math.round(v * 10) / 10;
const sum = l => l.reduce((a, b) => a + b, 0);
const avg = l => l.length ? sum(l) / l.length : 0;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ord = n => { const a = Math.abs(n) % 100, b = a % 10; return n + (a > 10 && a < 14 ? "th" : b === 1 ? "st" : b === 2 ? "nd" : b === 3 ? "rd" : "th"); };
const ordW = n => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n] || ord(n);
const plural = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many || one + "s"}`;
const yds = n => `${n < 0 ? "minus " : ""}${Math.abs(n).toLocaleString("en-US")} yard${Math.abs(n) === 1 ? "" : "s"}`;
const andList = l => l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
const capF = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const numw = n => NUMW[n] || String(n);
const clockT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const comma = n => Math.round(n).toLocaleString("en-US");
// Money as you'd say it: $1,250, $48,000, $2.4 million
function money(n) {
  const a = Math.abs(Math.round(n)), s = n < 0 && a ? "minus " : "";
  if (a >= 999500) { const m = a / 1e6; return `${s}$${m >= 100 ? Math.round(m) : m >= 10 ? r1(m) : Math.round(m * 100) / 100} million`; }
  if (a >= 10000) return `${s}$${comma(Math.round(a / 1000) * 1000)}`;
  return `${s}$${comma(a)}`;
}
// A word for a 0 to 100 number, from a list of [at least, word]
const wordFor = (v, list) => { for (const [n, w] of list) if (v >= n) return w; return list[list.length - 1][1]; };
