// Every Snap: inside a play. Every check is a matchup between two players (or two units), never one
// player against a fixed number: a blocker against the man in front of him, a receiver against his
// corner, a runner against the tackler. Your own part comes in as a shift to your matchup (mine.js).
"use strict";

/* ---------- Skills in a game ---------- */
// Yours: what you've trained, how fresh you are, today's form and anything you're playing hurt with
// Technique leans on the body under it: when the body falls well behind, the technique counts for less
const BODYK = { prs: ["qck", "spd", "str"], shd: ["str", "qck"], pbk: ["str", "qck"], rbk: ["str", "qck"], tkl: ["str", "spd"], mcv: ["spd", "qck"], zcv: ["spd", "qck"], rte: ["qck", "spd"], rel: ["qck", "str"], elu: ["qck", "spd"] };
const myBase = k => G.p.a[k];
const bodied = k => { const b = BODYK[k], v = G.p.a[k]; if (!b) return v; let t = 0; for (const q of b) t += G.p.a[q]; return v - Math.max(0, v - 14 - t / b.length) * .4; };
// Skills your position doesn't practice borrow from the closest thing you do: [skill, how much is lost]
const ALTK = { QB: { pow: ["tgh", 6], vis: ["awr", 12] }, RB: { rte: ["hnd", 6], rel: ["qck", 10], jmp: ["qck", 8], tkl: ["tgh", 4] }, WR: { pow: ["str", 0], sec: ["hnd", 8], tkl: ["tgh", 4] }, TE: { pow: ["str", 4], elu: ["spd", 8], sec: ["hnd", 8], tkl: ["tgh", 2] }, LB: { bal: ["zcv", 8] }, CB: { shd: ["tkl", 6], prs: ["tkl", 8] }, S: { shd: ["tkl", 10], prs: ["tkl", 14] } };
const skillNow = k => { const v = bodied(k), t = (ALTK[G.p.pos] || {})[k]; return t ? Math.max(v, G.p.a[t[0]] - t[1]) : v; };
// Your body against his, on top of technique: a few points either way. off evens out what the two positions are built for
const edge = (k, foe, fk, off) => clamp((myA(k) - sk(foe, fk) + off) / 5, -4, 4);
function myA(k) {
  const f = M.my, tired = f.en < 60 ? (60 - f.en) * .13 : 0, hurt = G.p.inj && G.p.inj.play ? 5 : 0;
  return skillNow(k) + (f.form || 0) + (k === "awr" ? (f.film || 0) : 0) + (k === "cmp" || !lateGame() ? 0 : (G.p.a.cmp - 60) / 14) - tired * (MIND.has(k) ? .4 : 1) - hurt + (f.oop || 0);
}
const sk = (p, k) => (p.me ? myA(k) : npcSkill(p, k)) + M.ed[p.t];
const lnoise = s => { const u = clamp(rnd(), .0001, .9999); return Math.log(u / (1 - u)) * (s || 1); };
// How a matchup goes: over 0 the first man wins, over about 1.5 he wins big
const duel = (a, b, m, s) => (a - b + (m || 0)) / (s || 13) + lnoise(.62);
// A rating gap. Eleven matchups add up on every play, so a gap between two other players counts for
// less than one of yours does; otherwise the better team would win by fifty every week.
const gap = (d, a, b) => d * (a && a.me || b && b.me ? .5 : LVK().gap);
const gapT = (d, a, b) => d * (a.me ? .27 : b.me ? .34 : LVK().gap);          // tackles: many a play
const gapS = (a, ka, b, kb) => gap(sk(a, ka) - sk(b, kb), a, b);
const duelS = (a, ka, b, kb, m) => (gapS(a, ka, b, kb) + (m || 0)) / 13 + lnoise(.62);
const expo = m => -Math.log(Math.max(1e-6, 1 - rnd())) * m;

/* ---------- Who's on the field ---------- */
function onField(t, p) {
  const L = M.lu[t][p], n = POS[p].slots, sh = POS[p].sh, gb = M.garb[t], mi = t === M.me && p === G.p.pos ? L.findIndex(x => x.me) : -1;
  const out = [], used = new Set(); let on = mi >= 0 && !M.my.out;
  if (on) { let s = M.my.share == null ? sh[mi] || 0 : M.my.share; if (gb) s = mi < n ? .05 : Math.max(s, .85); if (M.my.en < 32) s *= .55; if (M.two && mi < n && !gb) s = 1; on = chance(s); }   // starters are out there for a two-point try
  const ord2 = gb ? L.slice(n).concat(L.slice(0, n)) : L, base = ord2.filter((x, i) => i !== -1 && !x.me);
  for (let i = 0; i < base.length && out.length < n - (on ? 1 : 0); i++) { const x = base[i], s = sh[Math.min(i, sh.length - 1)] || 0; if (i < n && base.length > n && chance(1 - s)) continue; out.push(x); used.add(x); }
  for (const x of base) { if (out.length >= n - (on ? 1 : 0)) break; if (!used.has(x)) { out.push(x); used.add(x); } }
  if (on) { out.splice(Math.min(mi, out.length), 0, L[mi]); M.my.sn++; M.my.on = 1; }
  return out;
}

/* ---------- What the coaches call ---------- */
const RUNS = {
  iz: { n: "inside zone", z: 0, m: .05 }, oz: { n: "outside zone", z: 1, m: .05 }, pow: { n: "power", z: 0, m: .1 }, ctr: { n: "counter", z: 0, m: .1, trick: 1 },
  toss: { n: "toss", z: 1, m: 0 }, dive: { n: "dive", z: 0, m: -.1 }, draw: { n: "draw", z: 0, m: .1, trick: 1 }, zr: { n: "zone read", z: 0, m: .2, read: 1 }
};
// d: depth, t: seconds until he's open, k: which way it breaks
const ROUTES = {
  slant: { n: "slant", d: 6, t: 1.5, k: "in" }, hitch: { n: "hitch", d: 6, t: 1.5, k: "settle" }, qout: { n: "quick out", d: 6, t: 1.6, k: "out" }, flat: { n: "flat", d: 2, t: 1.4, k: "out" },
  drag: { n: "drag", d: 5, t: 1.9, k: "in" }, stick: { n: "stick route", d: 6, t: 1.5, k: "settle" }, curl: { n: "curl", d: 11, t: 2.25, k: "settle" }, dig: { n: "dig", d: 14, t: 2.55, k: "in" }, out: { n: "deep out", d: 12, t: 2.4, k: "out" },
  come: { n: "comeback", d: 15, t: 2.7, k: "settle" }, cross: { n: "crosser", d: 15, t: 2.65, k: "in" }, corner: { n: "corner route", d: 19, t: 2.85, k: "out" }, post: { n: "post", d: 25, t: 3, k: "in" }, seam: { n: "seam", d: 20, t: 2.6, k: "vert" },
  go: { n: "go route", d: 33, t: 3.05, k: "vert" }, wheel: { n: "wheel route", d: 22, t: 2.95, k: "vert" }, fade: { n: "fade", d: 8, t: 1.7, k: "vert" }, check: { n: "checkdown", d: 1, t: 2.4, k: "settle" }, screen: { n: "screen", d: -3, t: 1.6, k: "out" }
};
// Concepts: name, how deep, the reads in order. pa: play action. te: which read the tight end runs.
const PASSES = [
  { n: "Slant-Flat", d: 0, r: ["slant", "flat", "hitch"], te: 1 }, { n: "Stick", d: 0, r: ["stick", "qout", "go"], te: 0 }, { n: "Hitches", d: 0, r: ["hitch", "hitch", "seam"], te: 2 }, { n: "Quick Outs", d: 0, r: ["qout", "slant", "go"], te: 1 },
  { n: "Mesh", d: 1, r: ["drag", "drag", "corner"], te: 1 }, { n: "Curl-Flat", d: 1, r: ["curl", "flat", "dig"], te: 1 }, { n: "Smash", d: 1, r: ["corner", "hitch", "post"], te: 1 }, { n: "Boot", d: 1, r: ["flat", "cross", "corner"], pa: 1, te: 0 },
  { n: "Dagger", d: 2, r: ["dig", "seam", "drag"], te: 1 }, { n: "Levels", d: 2, r: ["dig", "drag", "post"], te: 1 }, { n: "Flood", d: 2, r: ["out", "corner", "flat"], te: 2 }, { n: "Comebacks", d: 2, r: ["come", "come", "stick"], te: 2 }, { n: "Drive", d: 2, r: ["drag", "dig", "curl"], te: 1 },
  { n: "Four Verticals", d: 3, r: ["seam", "go", "go"], te: 0 }, { n: "Post-Wheel", d: 3, r: ["post", "wheel", "drag"], te: 2 }, { n: "Yankee", d: 3, r: ["post", "cross", "flat"], pa: 1, te: 2 }, { n: "Deep Shot", d: 3, r: ["go", "post", "drag"], pa: 1, te: 2 }
];
// On a two-point try everybody is up close, with no deep ball to worry about: [the call, the runs, the throws].
// Set so that an even match gets in a little under half the time
const TWOX = { hs: [-.06, -1.3, -.15], col: [.08, -1.1, -.3], pro: [.2, -1.5, -.3] };
const canRun = () => !M.two || RL().defTry;      // high schools blow it dead when the defense gets the ball on a try
function passRate(t) {
  const s = M.sch[t], m = lead(t), yg = togoal(), F = M.lu[t]; if (M.two) return clamp(s.pass + TWOX[M.lv][0] + (yg > 5 ? .2 : 0) + (F.QB[0].o + avg(F.WR.slice(0, 2).map(x => x.o)) - F.RB[0].o - avg(F.IOL.slice(0, 3).map(x => x.o))) / 190, .08, .92);
  let p = s.pass + { hs: -.12, col: -.065, pro: .055 }[M.lv];
  p += (F.QB[0].o + avg(F.WR.slice(0, 2).map(x => x.o)) - F.RB[0].o - avg(F.IOL.slice(0, 3).map(x => x.o))) / 190;
  if (M.d === 1) p -= .05; else if (M.d === 2) p += M.tg >= 8 ? .12 : M.tg <= 3 ? -.14 : .02; else p += M.tg >= 7 ? .42 : M.tg >= 4 ? .24 : M.tg >= 2 ? .02 : -.2;
  if (M.d >= 3 && s.o === "option") p -= .08; if (yg <= 3) p -= .2; else if (yg <= 10) p -= .07;
  const q4 = M.q === 4 || M.ot; if (q4 && m > 0 && M.t < 480) p -= .2 + (M.t < 240 ? .15 : 0); if (q4 && m < 0) p += (M.t < 300 ? .28 : .1) + (m < -8 ? .12 : 0); if (q4 && m === 0 && M.t < 130) p += .2; if (M.q === 2 && M.t < 120) p += .2; if (m < -16) p += .08; if (m > 20) p -= .12;
  return clamp(p, .04, .97);
}
function startPlay() {
  const o = M.pos, d = 1 - o, F = {}; M.my.on = 0;
  OFFP.forEach(p => { F[p] = onField(o, p); }); DEFP.forEach(p => { F[p] = onField(d, p); });
  M.meOn = M.my.on; if (M.meOn && M.sit) sitTell("in"); if (M.meOn) M.drv.on = 1; M.drv.lo = M.meOn; if (M.two) M.two.on = M.meOn;
  const cx = M.cx = { o, F, d, me: M.meOn ? G.p.pos : null };
  sitOut(cx); if (preFlag(cx)) return;
  const lbh = k => cx.me === "LB" && cx.d === M.me ? habit("lb", k) : 0, sfh = k => cx.me === "S" && cx.d === M.me ? habit("sf", k) : 0;   // they notice what you keep doing
  const yg = togoal(), pr = clamp(passRate(o) + (lbh("shoot") + lbh("fit") + sfh("fill")) * .14 - (lbh("drop") + sfh("deep")) * .14, .04, .97), pass = chance(pr), s = M.sch[o];
  cx.run = pass ? 0 : 1; cx.sd = chance(.5) ? 1 : 0;
  if (!pass) {
    const mob = sk(F.QB[0], "spd") > sk(F.QB[0], "acc") - 14 && (M.lv !== "pro" || sk(F.QB[0], "spd") > 72), w = { iz: 24, oz: 18, pow: 16, ctr: 10, toss: 7, dive: yg < 4 || M.tg < 2 ? 22 : 5, draw: M.d === 3 && M.tg > 6 ? 40 : 5, zr: s.o === "option" ? 60 : mob ? 34 : s.o === "spread" ? 14 : 3 };
    if (s.o === "power") { w.pow += 20; w.dive += 6; } if (M.tg <= 2) { w.draw = 1; w.toss = 3; } w.ctr += (lbh("shoot") + lbh("scrape")) * 26; w.draw += lbh("drop") * 14; if (lbh("fit")) { w.oz += lbh("fit") * 22; w.toss += lbh("fit") * 14; }
    cx.r = wpick(Object.entries(w)); if (M.tg <= 1 && !RUNS[cx.r].read && !F.QB[0].me && !(M.meOn && F.RB[0].me) && chance(.34)) { cx.r = "dive"; cx.keep = 1; cx.kb = -2; cx.snk = 1; }
  } else {
    const deep = [30, 26, 24, 13]; if (s.o === "air") { deep[0] += 12; deep[3] += 5; } if (s.o === "west") { deep[0] += 16; deep[3] -= 5; } if (s.o === "power" || s.o === "option") deep[3] += 9;
    if (M.d >= 3) { if (M.tg >= 9) { deep[0] = 6; deep[1] = 18; deep[2] = 42; deep[3] = 24; } else if (M.tg <= 4) { deep[0] += 24; deep[3] = 5; } }
    if (yg <= 22) { deep[3] = 0; deep[2] *= .6; } if (yg <= 12) deep[2] = 4;
    if ((M.q === 4 || M.q === 2) && M.t < 25 && yg > 30) { deep[0] = 2; deep[1] = 4; deep[3] = 60; }
    if (yg > 22) { deep[3] += (sfh("rob") + sfh("fill")) * 30; deep[2] += sfh("deep") * 22; deep[0] += sfh("deep") * 12 + sfh("lean") * 14; }
    const c = wpick(deep.map((x, i) => [i, x])), l = PASSES.filter(x => x.d === c && !(x.pa && (M.d >= 3 && M.tg > 4 || M.q === 4 && lead(o) < -8 && M.t < 300))); cx.p = PASSES.indexOf(pick(l));
    if (yg <= 9 && chance(.3)) cx.fade = 1;
    if (chance((M.lv === "hs" ? .07 : .06) + lbh("shoot") * .16) && yg > 8) cx.scr = 1;
  }
  defCall(cx, pr); preSnap(cx);
}
// The defense: how many in the box, one or two deep, man or zone, and who blitzes
function defCall(cx, pr) {
  const s = M.sch[cx.d], yg = togoal(), short = M.tg <= 2 && M.d >= 3 || yg <= 3; let b8 = .24 + (.5 - pr) * .7, bl = s.bl + (M.d === 3 ? .08 : 0) + (s.d === "blitz" ? .04 : 0);
  if (M.d === 3 && M.tg >= 8) { b8 = .03; } if (short) b8 = .75;
  const box = chance(clamp(b8, .02, .85)) ? 8 : chance(clamp(.42 + (.5 - pr) * .8, .08, .8)) ? 7 : 6;
  const D = cx.D = { box, sh: box === 8 ? 1 : chance(s.d === "bend" ? .72 : s.d === "zone" ? .45 : .3) ? 2 : 1, man: chance(clamp(s.man + (M.d === 3 && M.tg <= 5 ? .12 : 0), .1, .85)) ? 1 : 0, bz: [] };
  if (chance(clamp(bl, .05, .55))) { D.bz.push(chance(.6) ? "LB" : chance(.55) ? "CB" : "S"); if (chance(s.d === "blitz" ? .3 : .12)) D.bz.push(D.bz[0] === "LB" ? "S" : "LB"); if (chance(.6)) D.man = 1; if (D.bz.includes("LB") && chance(.48)) cx.F.LB.reverse(); }
}

/* ---------- Flags before the snap ---------- */
function preFlag(cx) {
  const F = cx.F, P = RL().pen, r = rnd(); let who, off, t = null;
  const pf = .02 - (M.ed[cx.o] > .9 ? .003 : 0);
  if (r < pf) { off = 1; who = pick([...F.OT, ...F.OT, ...F.IOL, F.TE[0], pick(F.WR)]); if (!who.me && cx.me && ["OT", "IOL", "TE", "WR"].includes(cx.me) && chance(clamp((62 - myA("dis")) / 160, 0, .4))) who = M.lu[M.me][cx.me].find(x => x.me); t = "false start"; }
  else if (r < pf + .012) { off = 0; who = pick([...F.DE, ...F.DE, ...F.DT]); if (!who.me && cx.me && ["DE", "DT"].includes(cx.me) && chance(clamp((62 - myA("dis")) / 160, 0, .4))) who = M.lu[M.me][cx.me].find(x => x.me); t = "offside"; }
  else return false;
  if (who.me && chance(clamp((myA("dis") - 50) / 70, 0, .75))) return false;   // discipline keeps you out of it
  walkoff(off, off ? P.fs : P.off, 0);
  const s = `Flag on ${who.me ? "you" : lastN(who.n)}: ${t}.`; if (who.me) { gr(-1.4); M.my.pen = (M.my.pen || 0) + 1; }
  if (M.meOn) { if (M.two) say(twoNote()); say(s); M.out = M.out.filter(Boolean); M.my.sn--; } else sawIt(s); logPlay(s); M.meOn = 0; M.cx = null; tick(ri(0, 3)); return true;
}
// Moves the ball for a penalty, never more than half the way to the goal line
// unless it's a spot foul, and replays the down. auto: a first down with it
function walkoff(off, n, auto, spot) {
  if (M.two) return twoFlag(off, n);
  M.st[off ? M.pos : 1 - M.pos].pn2 = (M.st[off ? M.pos : 1 - M.pos].pn2 || 0) + 1;
  if (off) { n = Math.min(n, Math.floor(M.y / 2)); M.y -= n; M.tg += n; }
  else { n = Math.min(n, spot ? togoal() - 1 : Math.floor(togoal() / 2)); M.y += n; M.tg -= n; if (auto || M.tg <= 0) { M.d = 1; M.tg = Math.min(10, togoal()); M.st[M.pos].fd++; } }
}

/* ---------- Runs ---------- */
const bval = x => Math.tanh(x / 1.25);        // a block's worth, -1 to 1
const pmod = (cx, p) => p && p.me && cx.mm ? cx.mm : 0;
function runGo(cx) {
  const F = cx.F, D = cx.D, R = RUNS[cx.r], s = cx.sd, z = R.z, X = (6.85 - D.box) * .62, qb = cx.keep;
  const pairs = z ? [[F.OT[s], F.DE[s], .32], [F.TE[0], F.LB[0], .24], [F.IOL[s ? 2 : 0], F.DT[s], .14], [F.WR[s], F.CB[s], .16], [F.WR[2], F.S[1], .14]]
    : [[F.IOL[s ? 2 : 0], F.DT[s], .3], [F.IOL[1], F.DT[1 - s], .2], [F.OT[s], F.DE[s], .2], [F.TE[0], F.LB[0], .14], [F.IOL[s ? 0 : 2], F.LB[1], .16]];
  let B = 0; cx.res = null;
  pairs.forEach(([b, d, w]) => { if (!b || !d) return; const v = bval(duelS(b, "rbk", d, "shd", pmod(cx, b) - pmod(cx, d))); B += w * v * (b.me || d.me ? 1.5 : 1); if (b.me) cx.res = v; if (d.me) cx.res = -v; });
  // You, away from the ball: a small part in it
  if (cx.res == null && cx.me && cx.mine) {
    const me = M.lu[M.me][cx.me].find(x => x.me), foe = cx.foe;
    if (cx.mine === "blk") { const v = bval(duelS(me, "rbk", foe, "shd", cx.mm)); cx.res = v; B += v * .1; }
    else if (cx.mine === "rush") { const v = bval(duelS(me, "shd", foe, "rbk", cx.mm)); cx.res = v; B -= v * .1; cx.bs = 1; }
    else if (cx.mine === "fit") { const v = bval((gap(sk(me, "awr") * .5 + sk(me, cx.me === "CB" ? "tkl" : "shd") * .5 - sk(foe, "rbk"), me, foe) + (cx.mm || 0)) / 13 + lnoise(.62)); cx.res = v; B -= v * (cx.me === "LB" ? .3 : cx.me === "S" ? .16 : .12); }
  } else if (cx.mine === "fit" && cx.res != null) { B -= cx.res * .16; }
  // The linebackers' reads against the backfield's timing
  const lb = avg(F.LB.map(x => sk(x, "awr"))), car = cx.car = qb ? F.QB[0] : F.RB[0];
  const mu = LVK().mu + R.m + X + gap(sk(car, "vis") - lb, car) / 45 + (cx.sh0 || 0) + (M.two ? TWOX[M.lv][1] : 0) + (D.bz.length ? (chance(.5) ? -1.5 : 1.7) : 0) + (R.trick ? gauss(.05, .9) : 0);
  const L = [mu + 1.75 * B + gauss(0, 1.05), mu - .35 + .7 * B + gauss(0, 1.9), mu - .55 + (z ? .2 : 0) + gap(sk(car, "spd") - sk(F.LB[0], "spd") - 7, car) / 18 + .5 * B + gauss(0, 2.15)];
  cx.L = L.map(r1);
  if (qb) { cx.y = L[2] + 1.4 + (cx.kb || 0); return carry(cx); }
  if (car.me) return askLane(cx);
  const ns = 2.3 * (1 - sk(car, "vis") / 135); let b = 0, bv = -99; L.forEach((v, i) => { const x = v + gauss(0, ns); if (x > bv) { bv = x; b = i; } });
  cx.ln = b; cx.y = L[b]; carry(cx);
}
// Level of play: how runs, throws, fumbles and tackles come out when both sides are even
const LVK = () => ({ hs: { mu: 2.2, br: -1.45, c: -.44, it: .35, fum: 1.9, pr: 1, yac: 1.15, kb: 1.5, gap: .25, qb: .27 }, col: { mu: 1.7, br: -1.56, c: -.06, it: -.1, fum: 1.25, pr: 1, yac: .88, kb: 2.95, gap: .24, qb: .4 }, pro: { mu: 1.5, br: -1.7, c: .14, it: -.27, fum: 1.05, pr: 1, yac: .52, kb: 3.55, rz: .26, gap: .34, qb: .15 } }[M.lv]);
function pickTackler(cx) {
  const F = cx.F, y = cx.y, w = [], add = (p, k) => { if (p && !(cx.beat || []).includes(p.id)) w.push([p, k * (p.me ? myTk(cx) : 1)]); }, pass = !cx.run && !cx.scrm;
  const base = pass ? (y < 7 ? { LB: 25, CB: 34, S: 22, DE: 3, DT: 1 } : { LB: 10, CB: 44, S: 40 }) : y < .7 ? { DT: 36, DE: 34, LB: 26, S: 5 } : y < 4 ? { LB: 38, DT: 18, DE: 17, S: 17, CB: 9 } : y < 10 ? { LB: 24, S: 43, CB: 30 } : { S: 52, CB: 48 };
  Object.keys(base).forEach(p => F[p].forEach((x, i) => add(x, base[p] / F[p].length)));
  if (cx.cov && pass) add(cx.cov, 45);
  return w.length ? wpick(w) : F.S[0];
}
const myTk = cx => cx.o === M.me ? 0 : cx.res == null ? .8 : clamp(1 + cx.res * 1.1, .12, 2.3);
// The runner (or the receiver after a catch) against one tackler at a time, until somebody brings him down
function carry(cx) {
  for (let i = 0; i < 6; i++) {
    if (cx.y >= togoal()) return down(cx);
    if (cx.free) { cx.y += expo(18) + 6; cx.free = 0; cx.n = (cx.n || 0) + 1; if (cx.y >= togoal()) return down(cx); }
    const tk = cx.tk = pickTackler(cx), car = cx.car;
    if (car.me && (cx.asked || 0) < 2 && (cx.y > .5 || cx.asked)) { cx.asked = (cx.asked || 0) + 1; return askOpen(cx); }
    if (tk.me) return askTackle(cx);
    if (!hit(cx, {})) return down(cx);
  }
  down(cx);
}
// One tackle. m.c: the runner's edge, m.t: the tackler's, m.k the runner's skill used. True if he's still going.
function hit(cx, m) {
  const c = cx.car, t = cx.tk, K = LVK(), a = m.k ? sk(c, m.k) : Math.max(sk(c, "elu"), sk(c, "pow")) * .6 + (sk(c, "elu") + sk(c, "pow")) * .2, open = cx.y > 8 ? .1 : 0;
  const z = (gapT(a - sk(t, "tkl"), c, t) + (m.c || 0) - (m.t || 0)) / 14 + K.br + open + (cx.y < .7 ? -.25 : 0), br = chance(lgs(z));
  const fp = .0085 * K.fum * Math.exp(gapS(t, "tkl", c, "sec") / 26) * (m.f || 1) * (wetBall() ? 1.35 : 1) * (cx.scrm || c.p === "QB" ? 1.4 : 1);
  if (!br || m.f > 2) if (chance(fp)) { cx.fum = t; return false; }
  if (!br) { cx.y += m.safe ? .3 : Math.max(-.4, gauss(.75 + gapS(c, "pow", t, "tkl") / 30, .75)) * (cx.y < 0 ? .5 : 1) * (m.fw == null ? 1 : m.fw); return false; }
  (cx.beat = cx.beat || []).push(t.id); cx.n = (cx.n || 0) + 1;
  cx.y += cx.y < 6 ? 1.6 + expo(2.7) : 3 + expo(6);
  if (cx.y > 11 && cx.n >= 2 || cx.y > 19) { const db = pick(cx.F.S.concat(cx.F.CB)); if (chance(lgs(gapS(c, "spd", db, "spd") / 7 - .35))) cx.free = 1; }
  return true;
}
// He's down (or in the end zone). Stats, then the words.
function down(cx) {
  const c = cx.car, o = cx.o, y = Math.min(togoal(), Math.round(cx.y)), td = y >= togoal(), run = cx.run || cx.scrm, oob = !td && y > 3 && chance(cx.oob ? .9 : (run && cx.run && !RUNS[cx.r].z && cx.ln !== 2) ? .04 : .16) && M.y + y > 0;
  if (!run && cx.car) { const w = cx.car, q = cx.F.QB[0]; st(q, "PC"); st(q, "PY", y); st(w, "RC"); st(w, "RE", y); stMax(w, "RX", y); M.st[o].pc++; M.st[o].py += y; if (td) { st(q, "PT"); st(w, "RT"); } }
  else { st(c, "RA"); st(c, "RY", y); stMax(c, "RL", y); M.st[o].ra++; M.st[o].ry += y; if (td) st(c, "RD"); }
  if (cx.fum && !td) {
    const lost = chance(.52), f = cx.fum; st(f, "FF"); if (lost) { st(c, "FL"); const rec = f.me && chance(.35) ? f : pick([...cx.F.LB, ...cx.F.S, ...cx.F.CB, ...cx.F.DE]); st(rec, "FR"); const rt = chance(.045) && canRun(), ret = rt ? 100 : chance(.3) ? ri(1, 25) : 0; if (rt) st(rec, "DT"); M.drv.by = lastN(rec.n);
      if (f.me) { grx(1.6); hi("FF"); } if (c.me) grx(-2.2);
      return tell(cx, { y, fum: 1, lost: 1, rec, td: rt }, { y: 0, to: { k: "fum", at: y, ret, td: rt }, stop: 1 }); }
    if (f.me) grx(.8); return tell(cx, { y, fum: 1 }, { y });
  }
  const tk = cx.tk; if (!td && tk) { st(tk, "TK"); if (y < 0 && run) st(tk, "TL"); if (tk.me) hi("TK"); if (chance(.24)) st(pick([...cx.F.LB, ...cx.F.S, ...cx.F.DE, ...cx.F.DT, ...cx.F.CB]), "TK"); }
  tell(cx, { y, td, oob }, { y, oob, how: `${Ln(c) === "You" ? "your" : lastN(c.n) + "'s"} ${y}-yard ${run ? "run" : "catch"}`, sum: run ? `${c.me ? "your" : lastN(c.n) + "'s"} ${y}-yard run` : `${c.me ? "your" : lastN(c.n) + "'s"} ${y}-yard catch from ${cx.F.QB[0].me ? "you" : lastN(cx.F.QB[0].n)}` });
}

/* ---------- Passes ---------- */
const CK = [[.62, .02], [.42, .02], [.02, .02], [-.78, .05]];
// Who runs what: the best receivers get the first reads most often
function assignRoutes(cx) {
  const F = cx.F, P = PASSES[cx.p], yg = togoal(), wr = F.WR.slice(), rs = cx.scr ? ["screen"] : P.r.slice(); let te = cx.scr ? -1 : P.te;
  if (cx.fade) rs[0] = "fade";
  const order = []; const pool = wr.slice(); while (pool.length) { const w = wpick(pool.map(x => [x, Math.exp(x.o / 17)])); order.push(w); pool.splice(pool.indexOf(w), 1); }
  const teOff = !cx.scr && chance(.18);                                     // now and then the tight end stays in to block
  cx.R = rs.map((r, i) => { const RT = ROUTES[r]; let w = cx.scr ? (chance(.7) ? F.RB[0] : order[0]) : i === te && !teOff && !(te === 0 && F.TE[0].o < wr[0].o - 9 && chance(.6)) ? F.TE[0] : order.shift() || F.TE[0]; return { r, w, d: Math.min(RT.d, yg + 2) }; });
  if (cx.R.length > 1 && cx.R[0].w === cx.R[1].w) cx.R[1].w = order.shift() || F.WR[2];
  cx.pro = !cx.scr && (cx.keepIn || chance(.42)) ? 1 : 0;                    // the back stays in to block
  if (!cx.scr) cx.R.push({ r: "check", w: F.RB[0], d: 1, out: cx.pro });
  cx.R.forEach(x => { x.c = coverMan2(cx, x); });
  // A receiver who stands out from the rest gets a second man's attention, more so when he's hurting them
  const r0 = cx.R[0].w; if (!cx.scr && ["WR", "TE"].includes(r0.p)) { const b0 = M.bx[r0.me ? "me" : r0.id], ex = r0.o - avg(F.CB.map(x => x.o)); if (chance(clamp(ex / 42 + (b0 && b0.RC ? b0.RC * .03 : 0), 0, .75))) cx.dbl = 1; }
  cx.teB = !cx.scr && !cx.R.some(x => x.w === F.TE[0]) ? 1 : 0;
}
function coverMan2(cx, x) {
  const F = cx.F, RT = ROUTES[x.r], i = F.WR.indexOf(x.w), D = cx.D, bz = p => D.bz.includes(p);
  if (D.man) { if (i >= 0) return F.CB[i]; if (x.w === F.TE[0]) return bz("S") ? F.LB[0] : chance(.5) ? F.S[1] : F.LB[0]; return bz("LB") ? F.S[1] : F.LB[1]; }
  if (RT.k === "vert" || x.d > 17) return chance(.5) && i >= 0 && D.sh === 1 ? F.CB[Math.min(i, 2)] : F.S[RT.k === "vert" && i === 1 ? 1 : 0];
  if (RT.k === "in" || x.r === "stick" || x.r === "check") return F.LB[(i + 2) % 2]; if (i >= 0) return F.CB[i]; return F.LB[0];
}
const COVFIT = (cx, x) => {
  const D = cx.D, k = ROUTES[x.r].k, deep = x.d > 17; let f = D.man ? { in: .16, out: .02, settle: -.06, vert: 0 }[k] : { in: -.06, out: .02, settle: .22, vert: -.12 }[k];
  if (D.sh === 2) f += deep ? -.42 : .12; else if (deep) f += .14; if (D.box === 8) f += .16; const yg = togoal(); if (yg <= 10) f -= yg <= 5 ? .4 : .18; f += D.bz.length * .2 - (M.d >= 3 ? .16 + (x.d >= M.tg ? .14 : 0) : 0);
  if (M.two) f += TWOX[M.lv][2];
  if (!cx.scr && PASSES[cx.p].pa) f += .12 + clamp((sk(cx.F.QB[0], "awr") - sk(cx.F.LB[0], "awr")) / 90, -.15, .2) + (D.box >= 7 ? .14 : 0);
  return f;
};
function sepOf(cx, x) {
  const RT = ROUTES[x.r], w = x.w, c = x.c, a = RT.k === "vert" ? sk(w, "spd") * .5 + sk(w, "rte") * .3 + sk(w, "rel") * .2 : sk(w, "rte") * .5 + sk(w, "rel") * .25 + sk(w, "qck") * .25;
  const adj = w.p === "TE" ? 7 : w.p === "RB" ? 12 : 0, d = cx.D.man ? sk(c, "mcv") * .6 + sk(c, "spd") * .2 + sk(c, "qck") * .2 : sk(c, "zcv") * .6 + sk(c, "awr") * .4, cd = c.p === "LB" ? 5 : c.p === "S" ? 1 : 0;
  let s = gap(a + adj - d - cd, w, c) * (w.me && w.p !== "RB" ? .68 : 1) / 15 + COVFIT(cx, x) + gauss(0, .78);
  if (w.me) s += (cx.mm || 0) / 9; if (c.me) s -= (cx.mm || 0) / 9;
  if (cx.ar) s += areaFx(cx, x);
  if (cx.dbl && x === cx.R[0]) s -= .75;
  return w.me && s > .4 ? .4 + (s - .4) * .55 : s;
}
const winT = (d, m) => 1.72 + 8.8 * Math.pow(expo(1), .75) * Math.exp((d + m) / 30) / LVK().pr;
// How long a blocker held up, as a result from -1 to 1. A lineman holds up on most snaps, so just doing
// the job is near the middle.
const pbRes = t => t < 2.65 ? -.85 : t < 3.4 ? -.45 : t < 5 ? 0 : t < 15 ? .45 : .85;
function passGo(cx) {
  const F = cx.F, D = cx.D; if (!cx.R) assignRoutes(cx); cx.res = null;
  // The rush: four men and anyone who blitzes, against five blockers and whoever stays in
  const U = [[F.DE[0], F.OT[0], -5], [F.DE[1], F.OT[1], -5], [F.DT[0], F.IOL[0], 0], [F.DT[1], F.IOL[2], 0]], cj = F.IOL[1].me && cx.mine === "blk" ? (cx.foe === F.DT[0] ? 2 : 3) : -1, dt = sk(F.DT[0], "prs") > sk(F.DT[1], "prs") ? 2 : 3;
  // The center helps on the better tackle. When you're the center, your man is yours, with a guard leaning in
  if (cj >= 0) { U[cj][1] = F.IOL[1]; U[cj][2] += 3; } else U[dt][2] += 8;
  if (cx.teB) U[sk(F.DE[0], "prs") > sk(F.DE[1], "prs") ? 0 : 1][2] += 9; if (cx.scr) U.forEach(u => { u[2] -= 8; });
  let help = cx.pro ? [F.RB[0]] : []; if (cx.slide) U.forEach(u => { u[2] += 2; });
  cx.free1 = 0;
  D.bz.forEach(p => { const r = p === "LB" ? F.LB[1] : p === "CB" ? F.CB[2] : F.S[1], b = help.shift(); if (!b && cx.me === "RB" && cx.o === M.me) cx.free1 = 1; U.push([r, b || (cx.slide && cj < 0 && chance(.75) ? F.IOL[1] : null), b && b.p === "RB" ? 4 : 0]); });
  if (help.length) U[ri(0, 1)][2] += 6;
  cx.U = U.map(([r, b, m]) => {
    if (!b) return { r, b: null, t: r.p === "CB" || r.p === "S" ? 2.25 + rnd() * 1.7 : 1.85 + rnd() * 1.15 + (r.me ? -.15 : 0) };   // a defensive back has farther to come
    const rr = r.p === "DE" || r.p === "DT" ? sk(r, "prs") : sk(r, "prs") + (r.p === "LB" ? 9 : 14) - 4, t = winT(gap(sk(b, "pbk") - rr, b, r), m + pmod(cx, b) - pmod(cx, r));
    if (b.me || r.me) cx.res = b.me ? pbRes(t) : -pbRes(t); return { r, b, t };
  });
  if (cx.res == null && cx.mine === "blk") { cx.res = bval(duelS(mePl(), "pbk", cx.foe, "prs", cx.mm)); }
  if (cx.mine === "rush" && cx.res == null) cx.res = -.3;
  cx.U.sort((a, b) => a.t - b.t); cx.TP = cx.U[0].t * (F.QB[0].me ? .86 : 1); cx.PR = cx.U[0].r;
  cx.R.forEach(x => { x.s = sepOf(cx, x); if (x.w.me || (x.c && x.c.me)) cx.sm = x.s; x.t = ROUTES[x.r].t + (cx.scr ? 0 : PASSES[cx.p].pa ? .3 : 0) + (x.w.me && cx.slow ? cx.slow : 0); x.lk = !D.man && ROUTES[x.r].k === "in" && chance(.13) ? 1 : 0; });
  if (F.QB[0].me) return qbLook(cx, 0, 0);
  npcQB(cx);
}
// Any quarterback but you: through his reads until somebody looks open or the rush gets there
function npcQB(cx) {
  const q = cx.F.QB[0], aw = sk(q, "awr"), seen = s => s + gauss(0, .62 * (1.25 - aw / 130)); let t = 0, best = null, bs = -9;
  for (let i = 0; i < cx.R.length; i++) {
    const x = cx.R[i]; t = Math.max(t + (i ? .42 : 0), x.t); if (x.out && cx.pro) continue;
    if (t >= cx.TP) return heat(cx, t, best || (i ? cx.R[i - 1] : x));
    const s = seen(x.s) - (x.lk && chance(aw / 130) ? 1 : 0); if (s > bs) { bs = s; best = x; }
    if (s > (cx.scr ? -3 : i === cx.R.length - 1 ? -.5 : .22 - i * .06)) return throwTo(cx, x, 0);
  }
  if (t + .5 >= cx.TP) return heat(cx, t + .5, best);
  if (bs > -.35) return throwTo(cx, best, 0); if (chance(clamp(.4 + (sk(q, "spd") - sk(cx.F.LB[0], "spd")) / 26, .06, .8))) return scramble(cx, 1.5); return M.two || chance(.55) ? throwTo(cx, best, 0) : away(cx);
}
// The rush gets there first: a sack, an escape or a hurried throw
function heat(cx, t, x) {
  const q = cx.F.QB[0], r = cx.PR; if (!cx.hu) { cx.hu = 1; st(r, "HU"); if (r.me) hi("HU"); const b = cx.U[0].b; if (b) st(b, "PR"); }
  if (r.me && cx.fin == null) return askFinish(cx, t, x);
  const e = r.me ? cx.fin : 0, ps = lgs(-1.1 + gapS(r, "prs", q, "pkt") / 22 + clamp(t - cx.TP, 0, 1.2) * .55 + (cx.U[1] && cx.U[1].t < cx.TP + .35 ? .45 : 0) - (cx.U[0].b && cx.U[0].b.me ? .5 : 0) + (e || 0));
  if (chance(ps)) return sacked(cx);
  const mob = (sk(q, "spd") - sk(cx.F.LB[0], "spd")) / 34 + .34; if (chance(clamp(mob, .06, .72))) return scramble(cx, .4);
  if (x && (M.two || x.s > -.9 && chance(.68))) return throwTo(cx, x, 1); const c = cx.R[cx.R.length - 1]; if (c && !c.out && chance(.55)) return throwTo(cx, c, 1); away(cx);
}
function sacked(cx, o) {
  const q = cx.F.QB[0], r = cx.PR, b = cx.U[0].b, y = -Math.min(M.y + (chance(.02) ? 0 : -1), Math.max(1, Math.round(gauss(6.8, 2)))), strip = chance((r.me ? cx.strip ? .3 : .11 : .11) * Math.exp(gapS(r, "prs", q, "sec") / 36));
  st(q, "SK"); st(r, "SA"); st(r, "TK"); st(r, "TL"); if (b) st(b, "SX"); M.st[cx.o].sk++; M.st[cx.o].py += y; if (r.me) { hi("SA"); grx(2); } cx.y = y;
  if (strip) { st(r, "FF"); const lost = chance(.55); if (lost) { st(q, "FL"); const rec = r.me && chance(.3) ? r : pick([...cx.F.DE, ...cx.F.DT, ...cx.F.LB]), td = chance(.06) && canRun(); st(rec, "FR"); if (td) st(rec, "DT"); M.drv.by = lastN(rec.n); return tell(cx, { sack: 1, y, fum: 1, lost: 1, rec, td }, { to: { k: "fum", at: y, ret: td ? 100 : chance(.2) ? ri(2, 20) : 0, td }, stop: 1 }); } }
  tell(cx, { sack: 1, y, fum: strip }, { y });
}
function scramble(cx, b) { cx.scrm = 1; cx.car = cx.F.QB[0]; cx.y = b + expo(3) + gapS(cx.car, "spd", cx.F.LB[0], "spd") / 9; cx.tk = null; carry(cx); }
function away(cx) { const q = cx.F.QB[0]; st(q, "PA"); M.st[cx.o].pa++; tell(cx, { away: 1 }, { inc: 1 }); }
function throwTo(cx, x, hurried) {
  cx.x = x; cx.hd = hurried; const w = x.w, c = x.c;
  if (w.me && !cx.scr) return askCatch(cx); if (c && c.me && x.s < 1.35) return askBall(cx); resolveThrow(cx, {});
}
// The throw: the quarterback's accuracy and the receiver's hands against the man covering him
function resolveThrow(cx, m) {
  const x = cx.x, F = cx.F, q = F.QB[0], w = x.w, c = x.c, K = LVK(), dc = x.r === "check" || x.r === "screen" ? -1 : x.d <= 7 ? 0 : x.d <= 13 ? 1 : x.d <= 18 ? 2 : 3;
  const acc = dc <= 0 ? sk(q, "acc") : dc === 1 ? sk(q, "acc") * .65 + sk(q, "dac") * .35 : dc === 2 ? sk(q, "acc") * .4 + sk(q, "dac") * .5 + sk(q, "arm") * .1 : sk(q, "dac") * .7 + sk(q, "arm") * .3;
  const cov = sk(c, "bal") * .5 + sk(c, cx.D.man ? "mcv" : "zcv") * .5 + (c.p === "LB" ? 7 : c.p === "S" ? 1 : 0), hnd = sk(w, "hnd") + (w.p === "RB" ? 6 : 0), s = clamp(x.s, -2, 2.2);
  const base = dc < 0 ? (x.r === "screen" ? 1.75 : 1.5) : CK[dc][0];
  let z = base + K.c - .2 + 1.25 * s + (q.me ? (acc - cov) * .52 : gap(acc - cov, q, c)) / 21 + gap(hnd - cov, w, c) / 45 - (cx.hd ? .8 : 0) + (m.c || 0) - (m.d || 0) - (wetBall() ? .22 : 0) - (K.rz ? togoal() <= 10 ? K.rz : togoal() <= 20 ? K.rz * .55 : 0 : 0) - (M.wx.w > 14 && dc > 1 ? .25 : 0) + (F.QB[0].me ? (cx.qm || 0) - K.qb - (togoal() <= 12 ? .62 : togoal() <= 20 ? .22 : 0) : 0);
  st(q, "PA"); st(w, "TG"); M.st[cx.o].pa++; if (c.me) st(c, "CT");
  // A flag for interference on a contested deep ball
  if (x.s < .5 && dc >= 1 && chance((c.me ? m.pi == null ? .012 : m.pi : .034))) return interference(cx);
  if (chance(lgs(z))) {
    const ybase = { slant: 4.6, drag: 5.4, flat: 4.8, check: 6, screen: 8.5, hitch: 2.6, stick: 2.6, qout: 2.4, curl: 2.4, dig: 4, cross: 5, seam: 4.6, post: 5, go: 5, wheel: 5, corner: 2.6, out: 2, come: 1.4, fade: .4 }[x.r] || 3;
    cx.car = w; cx.cov = c; const fr = Math.max(0, expo(ybase * .62 * K.yac) * (s > 1 ? 1.45 : s < 0 ? .35 : 1) * (m.yac == null ? 1 : m.yac)); cx.y = x.d + gauss(0, x.d > 10 ? 1.8 : .9) + fr; if (x.r === "screen") cx.y = -2 + expo(6.4) - (cx.D.man ? 0 : .3) + (cx.D.bz.length ? 2.6 : 0) + gapS(w, "elu", F.LB[0], "awr") / 12;
    cx.asked = w.me && cx.y < togoal() && m.yac !== 0 && s > .1 ? 1 : 9; cx.got = 1; if (c.me) st(c, "CA"); if (m.stop) return down(cx); return carry(cx);
  }
  // Not caught: dropped, broken up or picked off
  const zi = -2.42 + K.it - .82 * clamp(x.s, -2, 1.6) + (q.me ? .3 : gap(1, c, q)) * (sk(c, "bal") - sk(q, "awr") * .6 - sk(q, "acc") * .4) / 21 + (cx.hd ? .5 : 0) + (x.lk ? 1.7 : 0) + (dc === 3 ? .35 : dc < 0 ? -1.2 : 0) + (q.me ? .22 : 0) - (c.me ? c.p === "S" ? M.lv === "pro" ? 1.6 : 1.15 : .55 : 0) + (m.i || 0) - (m.ni || 0);
  if (chance(lgs(zi))) {
    const by = x.lk && !c.me ? F.LB[0] : c; st(q, "PI"); st(by, "IN"); if (by.me) { hi("IN"); grx(1.8); } if (q.me) grx(-2.2);
    const pt = chance(.09 + (by.me ? (sk(by, "spd") - sk(w, "spd")) / 300 : 0)) && canRun(), at = Math.min(togoal() + 5, x.d), tb = !pt && M.y + at >= 98, ret = pt ? 100 : tb ? 0 : Math.round(expo(9)); if (pt) st(by, "DT"); M.drv.by = lastN(by.n); if (by.me) st(by, "IR", pt ? Math.round(M.y + at) : ret);
    return tell(cx, { int: 1, by, td: pt }, { to: { k: "int", at, ret, td: pt, tb }, stop: 1 });
  }
  const pd = x.s < .55 && chance(clamp(.62 - x.s * .22 + (sk(c, "bal") - sk(w, "hnd")) / 120, .1, .9) * (c.me && c.p === "S" ? M.lv === "pro" ? .36 : .5 : 1)); if (pd) { st(c, "PD"); if (c.me) hi("PD"); }
  const drop = !pd && x.s > .3 && chance(clamp(.3 - (sk(w, "hnd") - 60) / 200, .08, .5)); if (drop) st(w, "DR");
  tell(cx, { inc: 1, pd, drop }, { inc: 1 });
}
function interference(cx) {
  const x = cx.x, P = RL().pen, n = P.dpiSpot ? Math.min(P.dpi, Math.max(1, x.d)) : P.dpi, y = Math.min(n, P.dpiSpot ? togoal() - 1 : Math.floor(togoal() / 2)), c = x.c;
  const s = `${c.me && cx.bk2 === "grab" ? "" : `${cx.F.QB[0].me ? "You throw" : lastN(cx.F.QB[0].n) + " throws"} to ${x.w.me ? "you" : lastN(x.w.n)}${ROUTES[x.r] && x.r !== "check" ? ` on the ${ROUTES[x.r].n}` : ""}. `}Flag: pass interference on ${c.me ? "you" : lastN(c.n)}${x.w.me ? ", who had to hold you" : ""}.${M.two ? "" : ` ${y ? yds(y) : "Half the distance"}${P.dpiAuto ? " and a first down" : ""}.`}`; if (cx.me || M.two) say(s); else sawIt(s); logPlay(s); if (c.me) { gr(cx.smart ? -.7 : -1.6); M.my.pen = (M.my.pen || 0) + 1; } if (x.w.me) gr(1);
  if (M.inst && c.me) big(s); M.cx = null; tick(ri(4, 7)); walkoff(0, y, P.dpiAuto, P.dpiSpot); M.drv.n++; M.drv.yd += y; tireAll();
}
