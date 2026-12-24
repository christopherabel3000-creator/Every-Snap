// Every Snap: the people around you. What happens to you off the field comes from events.js; this is how
// it's chosen, what a choice does, your rival, and whoever you share your life with.
"use strict";

/* ---------- Events ---------- */
// EV: { id, s stages ("hs col pro dft"), w weight, c when it can happen, cd weeks before it can again (0: once), x details fixed when it comes up, t text, o choices [label, what it does and says] }
const EV = [];
const evBy = id => EV.find(e => e.id === id);
SCENE.ev = {
  skip: c => !evBy(c.id) || (evBy(c.id).c && !evBy(c.id).c(c.x)), v: c => { const e = evBy(c.id); return { h: typeof e.h === "function" ? e.h(c.x) : e.h, p: [].concat(e.t(c.x)), o: evOpts(e, c.x).map((o, i) => ["" + i, o[0]]) }; },
  a: (k, c) => { const e = evBy(c.id), o = evOpts(e, c.x)[+k]; tellR(o[1](c.x)); nextItem(); }
};
const evOpts = (e, x) => (typeof e.o === "function" ? e.o(x) : e.o).filter(Boolean);
const evN = id => (G.fl.evc || (G.fl.evc = {}))[id] || 0;
function pushEv(id, x) { const e = evBy(id); if (!e) return; G.seen[id] = absW(); G.fl.evc = G.fl.evc || {}; G.fl.evc[id] = evN(id) + 1; G.q.push({ k: "ev", id, x: Object.assign({}, e.x ? e.x() : {}, x || {}) }); }
// The more often you've seen something, the longer until it comes around again. Turning points don't wait
const evTurn = e => e.fix || (typeof e.w === "number" && e.w >= 3) || !e.cd, evGap = e => e.cd * (evTurn(e) ? 1 : 1 + .7 * Math.max(0, evN(e.id) - 1));
const evOk = e => e.s.split(" ").includes(G.stage) && !e.man && (G.seen[e.id] == null || (e.cd > 0 && absW() - G.seen[e.id] >= evGap(e))) && (!e.c || e.c());
// Something happens in about one week in three, a little more often when it's been quiet
function weekEvents() {
  if (G.fl.nev && G.fl.nev > absW()) return; const quiet = absW() - (G.fl.ev || 0), p = clamp(.12 + quiet * .085, 0, .62) * (curSw() ? .85 : 1); if (!chance(p)) return;
  const l = EV.filter(evOk).map(e => [e, (typeof e.w === "function" ? e.w() : e.w || 1) * (evTurn(e) ? 1 : 1 / (1 + .6 * evN(e.id)))]); if (!l.length) return; pushEv(wpick(l).id); G.fl.ev = absW();
}
// What a choice changes
function fx(o) {
  const R = G.rel, b = (k, v) => { R[k] = clamp(R[k] + v, 0, 100); }; for (const k in o) { const v = o[k];
    if (k === "mor") G.mor = clamp(G.mor + v, 0, 100); else if (k === "en") G.en = clamp(G.en + v, 8, 99); else if (["fam", "fri", "tea", "co"].includes(k)) b(k, v); else if (k === "par") { if (R.par) R.par.v = clamp(R.par.v + v, 0, 100); }
    else if (k === "fame") v > 0 ? fameUp(v) : G.fame = clamp(G.fame + v, 0, 100); else if (k === "study") G.ed.cur += v; else if (k === "film") G.film = clamp(G.film + v, 0, 14); else if (k === "good") G.fl.good = (G.fl.good || 0) + v; else if (k === "up") for (const a in v) grow(a, v[a]); else if (k === "rv") { if (G.rv) G.rv.r = clamp((G.rv.r || 0) + v, -10, 10); }
    else if (k === "cash") { if (v < 0) pay(-v, o.n || "Everyday life"); else earn(v, o.n || "Odds and ends", o.tax || 0); } else if (k === "susp") { G.fl.susp = Math.max(G.fl.susp || 0, v); } else if (k === "see") { if (G.rec && inHS()) seen(v, 0); } }
}
// The amount that hurts the same at any level: small, medium or large for what you make now
const costN = z => { const y = inHS() ? 1500 : inPro() ? Math.max(500000, curSal()) : Math.max(9000, (G.ct && G.ct.pay || 0) + 6000), v = y * [.006, .02, .06][z]; const s = v < 100 ? 10 : v < 1000 ? 50 : v < 10000 ? 500 : v < 100000 ? 5000 : 25000; return Math.max(s, Math.round(v / s) * s); };

/* ---------- Your rival ---------- */
// He plays your position in your district, and he'll be around for as long as you both last
function makeRival() { const c = confOf(G.team), id = pick(c.ids.filter(i => i !== G.team)), key = `rv${G.w.seed}`; G.rv = { id: key, n: personName(key), p: G.p.pos, t: id, lv: "hs", y0: G.y, b: r1(clamp(gauss(1.2, 2.4), -4, 6)), s: ri(0, STYLES[G.p.pos].length - 1), r: 0, pid: null }; WLD.ros.clear(); }
const RVC = [36, 43, 50.5, 57.5, 62, 67, 71.5, 75, 77];
function rvO(y) { return Math.round(clamp(RVC[clamp(y - G.rv.y0, 0, 8)] + G.rv.b, 20, 90)); }
const rvPid = () => G.rv ? (G.rv.pid ? "x" + G.rv.pid : G.rv.id) : "";
function rvNow() { if (!G.rv || !G.rv.t) return null; if (G.rv.lv === "pro") { for (let t = 0; t < 32; t++) { const r = G.w.pro[t].find(q => q[8] === G.rv.pid); if (r) { G.rv.t = "p" + t; return { t: "p" + t, o: r[3] }; } } return null; } return { t: G.rv.t, o: rvO(G.y) }; }

/* ---------- Somebody to share it with ---------- */
const HER = ["Alana", "Amara", "Amy", "Ashley", "Bianca", "Brianna", "Camille", "Carmen", "Chloe", "Dana", "Danielle", "Elena", "Emily", "Erica", "Faith", "Gabriela", "Grace", "Hannah", "Imani", "Iris", "Jada", "Jasmine", "Jenna", "Jocelyn", "Kayla", "Keisha", "Kiara", "Lauren", "Leah", "Lena", "Lucia", "Maya", "Megan", "Mia", "Monique", "Naomi", "Natalie", "Nia", "Olivia", "Paige", "Priya", "Rachel", "Renee", "Rosa", "Sabrina", "Selena", "Simone", "Sofia", "Tamara", "Tessa", "Tiana", "Vanessa", "Yasmin", "Zoe"];
const PJOB = [["a nursing student", "a nurse"], ["studying accounting", "an accountant"], ["on the track team", "a track coach"], ["studying architecture", "an architect"], ["a teaching major", "a teacher"], ["a music major", "a musician"], ["pre-law", "a lawyer"], ["studying biology", "a researcher"], ["studying film", "a filmmaker"], ["a business major", "running a small company"]];
function newPartner() { const L = G.set.love, m = L === "men" || (L === "any" && chance(.5)), j = pick(PJOB); return { n: m ? pick(FIRST_NAMES) : pick(HER), g: m ? "m" : "f", j: inCol() ? j[0] : j[1], v: ri(44, 58), st: "dating", y: absW(), kids: 0 }; }
const par = () => G.rel.par;
const pr3 = p => p.g === "m" ? { s: "he", o: "him", p: "his", S: "He" } : { s: "she", o: "her", p: "her", S: "She" };
const parT = p => ({ dating: p.g === "m" ? "boyfriend" : "girlfriend", engaged: p.g === "m" ? "fiancé" : "fiancée", married: p.g === "m" ? "husband" : "wife" }[p.st]);
function endPar(t) { const p = par(); if (!p) return ""; if (p.st === "married") { const half = Math.max(0, worth$()) * .4; if (half > 5000) { pay(Math.min(half, liquid() * .5), "Divorce settlement"); } tline(`Divorced from ${p.n}.`); } G.fl.ex = p.n; G.fl.kids = (G.fl.kids || 0) + (p.kids || 0); G.rel.par = null; fx({ mor: p.st === "married" ? -16 : -8 }); return t || `You and ${p.n} are over.`; }
