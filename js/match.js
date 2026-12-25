// Every Snap: a game, play by play. The clock, downs, kicks, penalties, the coaches' decisions, overtime
// and the box score. What happens inside a play is in play.js, and your part of it in mine.js.
"use strict";

let M = null;   // the game being played (G.m, saved with the career after every choice)
const RL = () => RULES[M.lv];
const Ln = p => p.me ? "You" : lastN(p.n);
const vb = (p, me, him) => p.me ? me : him;   // "you run" or "Hill runs"
const nick = t => tNick(M.id[t]);
const mine = t => t === M.me;

/* ---------- Setting up ---------- */
function newMatch(o) {
  const [h, a] = o.g, me = h === G.team ? 0 : 1, lv = tm(G.team).lv;
  const C = [h, a].map(id => coachOf(id, G.y)), lu = [h, a].map((id, i) => i === me ? myLineup(o.jv) : foeLineup(id, o.jv));
  lu.forEach((L, i) => Object.keys(L).forEach(p => L[p].forEach(x => { x.t = i; })));
  M = G.m = {
    lv, id: [h, a], me, jv: o.jv ? 1 : 0, fl: o.g[4] || "", sw: o.sw, lu,
    sch: C.map(c => ({ o: c.os, pass: OSCH[c.os].pass, d: c.ds, man: DSCH[c.ds].man, bl: DSCH[c.ds].bl })),
    ed: [0, 0], sc: [0, 0], q: 1, t: qLen(lv, o.jv), to: [3, 3], pos: 0, y: 25, d: 1, tg: 10, ph: "ko", kt: 0, kr: 0, tm2: 0,
    out: [], pl: [], qs: [[0, 0, 0, 0], [0, 0, 0, 0]], st: [mkTS(), mkTS()], bx: {}, sum: [], dec: null, cx: null, ot: 0,
    my: { sn: 0, g: 0, gn: 0, ex: 0, best: null, en: 0 }, hs: {}, garb: [0, 0], drv: null, inst: 0, ends: 0
  };
  const home = M.fl.includes("n") ? 0 : 1.1;
  M.ed = [home + gauss(0, .7), gauss(0, .7)];
  M.wx = weather(); M.my.en = clamp(48 + G.en * .5, 40, 99);
  M.kt = chance(.5) ? 0 : 1; M.kr = M.kt;     // the team that kicks first receives in the second half
  return M;
}
const qLen = (lv, jv) => jv ? 600 : RULES[lv].q;
const mkTS = () => ({ pl: 0, ra: 0, ry: 0, pa: 0, pc: 0, py: 0, sk: 0, fd: 0, to: 0, pn: 0, py2: 0, td3: 0, at3: 0, top: 0 });
// Wind and weather, from the time of year
function weather() {
  const w = G.wk, cold = w > 20 && w < 34 ? 1 : 0, roof = tm(G.team).lv === "pro" && hash(M.id[0] + "roof") % 10 < 3;
  if (roof || (M.fl.includes("n") && tm(G.team).lv !== "hs")) return { k: "in", w: 0, d: 0, n: "" };
  const wind = Math.max(0, Math.round(gauss(7.5, 5))), wet = chance(.13), snow = cold && wet && chance(.5);
  return { k: snow ? "snow" : wet ? "rain" : cold && chance(.4) ? "cold" : "fair", w: wind, d: ri(0, 3), n: snow ? "Snow is falling" : wet ? "It's raining" : cold && chance(.5) ? "It's bitterly cold" : "" };
}
const wetBall = () => M.wx.k === "rain" || M.wx.k === "snow";

/* ---------- The box score ---------- */
// One line of numbers a player: PA PC PY PT PI (passing), SK (times sacked), RA RY RT, TG RC RE RX (receiving),
// FL (fumbles lost), TK tackles, TL for loss, SA sacks, HU pressures, IN, PD, FF, FR, DT (defensive scores),
// FA FM XA XM KL (kicking, long), PN PU P2 (punts, yards, inside the 20), KO TB, PK (pancakes), PR SX (pressures and sacks allowed)
function st(p, k, v) { if (!p) return; const id = p.me ? "me" : p.id, b = M.bx[id] || (M.bx[id] = { n: p.me ? "" : p.n, p: p.p, t: p.t }); b[k] = (b[k] || 0) + (v == null ? 1 : v); }
function stMax(p, k, v) { const id = p.me ? "me" : p.id; st(p, k, 0); M.bx[id][k] = Math.max(M.bx[id][k], v); }
function say(t, big) { M.out.push(t); }
function logPlay(t) { M.pl.push(t); if (M.pl.length > 260) M.pl.splice(0, 40); }

/* ---------- Where things stand ---------- */
const togoal = () => 100 - M.y;
// "their 38" or "your 24", from your side
function spotT(y, t) { const own = (t == null ? M.pos : t) === M.me; if (y === 50) return "midfield"; return y < 50 ? `${own ? "your" : "their"} ${y}` : `${own ? "their" : "your"} ${100 - y}`; }
const downT = () => `${ord(M.d)} and ${M.tg >= togoal() ? "goal" : M.tg}`;
const lead = t => M.sc[t] - M.sc[1 - t];
const lateGame = () => M.q >= 4 && M.t <= RL().late || M.ot;
function scoreT() { const a = M.sc[M.me], b = M.sc[1 - M.me]; return a === b ? `Tied at ${a}` : a > b ? `You lead ${a} to ${b}` : `You trail ${b} to ${a}`; }
const qT = () => M.ot ? (M.ot > 1 ? `${ord(M.ot)} overtime` : "overtime") : ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"][M.q - 1];
// One line on the down, with the clock and score when they matter
function sitT(full) {
  let s = `${downT()} at ${spotT(M.y)}.`;
  const crunch = (M.q === 2 && M.t <= 120) || (M.q === 4 && M.t <= 300) || M.ot;
  if (full || crunch) s += M.ot && M.lv !== "pro" ? ` ${capF(qT())}. ${scoreT()}.` : ` ${clockT(M.t)} left in the ${qT().replace(" quarter", "")}. ${scoreT()}.`;
  return s;
}

/* ---------- Moving the game on ---------- */
function runMatch() { let n = 0; while (!M.dec && M.ph !== "end") { stepMatch(); if (++n > 4000) throw new Error("game stuck in " + M.ph); } }
function stepMatch() {
  if (M.hurt) return askHurt();
  if (M.ph === "ko") return kickoff();
  if (M.ph === "play") return scrimmage();
  if (M.ph === "try") return tryPlay();
  if (M.ph === "two") return twoSnap();
  if (M.ph === "otc") return twoPoint(M.pos, 1, 1);
  if (M.ph === "end") return;
  throw new Error("phase " + M.ph);
}
// After a save is loaded, every mention of a player points at the same man in the lineups again
function relink() {
  if (!M || !M.cx) return; const by = {}; M.lu.forEach(L => Object.values(L).forEach(l => l.forEach(p => { by[p.id] = p; })));
  const fix = v => { if (!v || typeof v !== "object") return v; if (v.id != null && v.p && v.n != null && by[v.id]) return by[v.id]; for (const k in v) v[k] = fix(v[k]); return v; }, c = M.cx; fix(c);
  if (c.x && c.R) { const i = c.R.findIndex(r => r.r === c.x.r && r.w === c.x.w && r.d === c.x.d); if (i >= 0) c.x = c.R[i]; }
}
// The player's answer to what the game asked
function answer(k) {
  const d = M.dec; if (!d) return; const o = d.o.find(x => x.k === k) || d.o[0];
  M.dec = null; M.out = []; M.last = { q: d.q, k: o.k };
  ANSWER[d.q](o.k, d); runMatch();
}
// Let instinct choose: your own Football IQ decides how often it's the right read
function instinct(d) { const t = Math.max(.8, 5.2 - myBase("awr") / 24), best = Math.max(...d.o.map(o => o.v || 0)); return wpick(d.o.map(o => [o.k, Math.exp(((o.v || 0) - best) / t)])); }
function autoPlay(until) { // until: "drive", "half", "end"
  const q0 = M.q > 2, dr = M.drv && M.drv.id; const lines = []; let n = 0;
  while (M.ph !== "end" && n++ < 900) {
    if (until === "half" && (M.q > 2) !== q0) break;
    if (until === "drive" && (!M.drv || M.drv.id !== dr)) break;
    if (!M.dec) break; M.inst = 1; const k = instinct(M.dec), d = M.dec; M.dec = null; M.out = []; ANSWER[d.q](k, d); runMatch(); M.out.forEach(x => lines.push(x));
  }
  M.inst = 0; M.out = M.keep && M.keep.length ? M.keep.splice(0) : lines.slice(-4); M.keep = [];
  if (M.dec && M.dec.s && !M.out.includes(M.dec.s)) M.out.push(M.dec.s);   // then what you're being asked now
}
// Lines worth hearing even when instinct is playing
function big(t) { (M.keep = M.keep || []).push(t); }

function newDrive(t, y) {
  closeDrive(); if (otOver()) return finishGame();
  const f2 = proOT() && !M.had.includes(t) ? (M.had.push(t), M.had.length === 2 ? 1 : 0) : 0;
  M.pos = t; M.goNote = ""; M.y = clamp(Math.round(y), 1, 99); M.d = 1; M.tg = Math.min(10, 100 - M.y);
  M.drv = { id: (M.did = (M.did || 0) + 1), t, y0: M.y, n: 0, yd: 0, on: 0, lo: 0, big: "", first2: f2 }; M.ph = "play";
  M.my.fresh = 1; rest(.7);
}
// A drive you weren't part of is told in one line
function closeDrive(how) {
  const d = M.drv; if (!d || d.done) return; d.done = 1; if (how) d.how = how;
  if (d.on && M.sit) sitTell("end"); M.sit = null;
  // "News from drives you sit out" can be turned off; points are always told
  if (!d.on && G.set.tell === 0 && !["td", "fg", "dtd", "saf"].includes(d.how)) return;
  if ((!d.on || !d.lo) && d.n) { const t = d.on ? driveEnd(d) : driveT(d); if (t) { say(t); if (M.inst) big(t); } }
}
function driveT(d) {
  const who = mine(d.t) ? "Your offense" : `The ${nick(d.t)}`, v = mine(d.t) ? "goes" : "go", n = plural(d.n, "play");
  const H = { td: () => `${who} ${v} ${yds(Math.max(1, 100 - d.y0))} in ${n} for a touchdown${d.big ? `, capped by ${d.big}` : ""}.`, fg: () => `${who} ${mine(d.t) ? "drives" : "drive"} ${yds(d.yd)} and ${mine(d.t) ? "kicks" : "kick"} a ${d.fgd}-yard field goal.`, miss: () => `${who} ${mine(d.t) ? "misses" : "miss"} a field goal from ${d.fgd} yards.`,
    punt: () => d.n <= 4 && d.yd < 10 ? pick([`${who} ${mine(d.t) ? "goes" : "go"} three and out.`, `Three plays and a punt for ${mine(d.t) ? "your offense" : "the " + nick(d.t)}.`]) : `${who} ${mine(d.t) ? "gains" : "gain"} ${yds(d.yd)} and ${mine(d.t) ? "punts" : "punt"}.`,
    int: () => `${who} ${mine(d.t) ? "throws" : "throw"} an interception after ${n}${d.by ? ` to ${d.by}` : ""}.`, fum: () => `${who} ${mine(d.t) ? "loses" : "lose"} a fumble after ${n}.`, downs: () => `${who} ${mine(d.t) ? "is" : "are"} stopped on fourth down.`,
    saf: () => `${who} ${mine(d.t) ? "gives" : "give"} up a safety.`, time: () => "", dtd: () => `${who} ${mine(d.t) ? "gives" : "give"} up a defensive touchdown.` };
  return H[d.how] ? H[d.how]() : "";
}
// The end of a drive you were part of, when you were off the field for its last play
function driveEnd(d) {
  const w = mine(d.t) ? "Your offense" : `The ${nick(d.t)}`, s = mine(d.t);
  return { td: `${w} ${s ? "finishes" : "finish"} the drive with a touchdown${d.big ? `, ${d.big}` : ""}.`, int: `The drive ends in an interception${d.by ? ` by ${d.by}` : ""}.`, fum: `The drive ends in a fumble.`, downs: `The drive ends on fourth down.`, punt: d.kt ? "" : `${w} ${s ? "punts" : "punt"}.`, dtd: "" }[d.how] || "";
}
/* ---------- Coming off the field ---------- */
// You always hear when you leave the field and why. Your unit's side has the ball or is defending it, and you were
// out there for its last play (M.drv.lo): the punt team comes on, somebody spells you, or the ball changes hands.
const myUnit = () => G.p.pos !== "K" && !M.my.out && (POS[G.p.pos].side === "o") === (M.pos === M.me);
// A starter whose day is over in a blowout has been told so once
const resting = () => !!M.garb[M.me] && M.lu[M.me][G.p.pos].findIndex(x => x.me) < POS[G.p.pos].slots;
const wasOn = () => !!(M.drv && M.drv.lo && myUnit() && !M.two);
// Plays you miss in a drive you're part of are kept here until you're back in or the drive is over
function sitOut(cx) {
  const d = M.drv; if (!d || cx.me || M.two || !myUnit()) return;
  if (!M.sit || M.sit.id !== d.id) M.sit = { id: d.id, n: 0, y: M.y, t: "", late: d.on ? 0 : 1, tired: d.on && M.my.en < 32 ? 1 : 0 };
  M.sit.n++; M.sit.t = "";
}
// What happened on a play you watched. Told only if it's the one play you missed
function sawIt(t) { if (M.sit) M.sit.t = t; }
// how: "in" when you're going back in, "end" when the drive is over without you
function sitTell(how) {
  const s = M.sit; M.sit = null; if (!s || !s.n || !M.drv || s.id !== M.drv.id || resting()) return;
  const u = mine(M.pos), who = u ? "your offense" : `the ${nick(M.pos)}`, y = M.y - s.y, mv = y > 0 ? `${who} ${u ? "gains" : "gain"} ${yds(y)}` : y < 0 ? `${who} ${u ? "loses" : "lose"} ${yds(-y)}` : `${who} ${u ? "goes" : "go"} nowhere`;
  if (s.late) { if (how === "in") say(`You go in after ${plural(s.n, "play")}${y > 0 ? `, with ${yds(y)} gained` : ""}.`); return; }
  const off = s.tired ? "You come off to catch your breath" : "You come off";
  if (how === "end") return say(`${off} before the end of the drive.`);
  say(s.n === 1 ? `${off} for a play. ${s.t || capF(mv) + "."}` : `${off} for ${numw(s.n)} plays, and ${mv}.`);
}
// The kicking team is coming on. k: "pt" or "fg"
function kickTeam(k) {
  const d = M.drv; if (!d || !d.on || !myUnit()) return; const was = d.lo, cov = k === "pt" && M.pos === M.me && coverMan(), u = mine(M.pos); sitTell("in");
  const at = M.d === 4 ? `${downT()} at ${spotT(M.y)}.` : series() ? "" : `${clockT(M.t)} left.`, w = u ? (k === "pt" ? "Your coach decides to punt" : "Your coach sends out the field goal team") : k === "pt" ? `The ${nick(M.pos)} punt` : `The ${nick(M.pos)} send out their field goal team`;
  say(`${at} ${w}${was && !cov ? ", and you come off" : ""}.`.trim()); d.kt = 1;
}
// The ball changed hands on a play you were in on
function ballOver(k) {
  if (!wasOn()) return; const u = mine(M.pos);
  say(k === "downs" ? (u ? "That's fourth down. They take over, and you come off." : "That's a stop on fourth down. Your team takes over, and you come off.") : u ? "It's their ball, and you come off." : "It's your team's ball, and you come off.");
}

function rest(n) { M.my.en = Math.min(99, M.my.en + n); }

/* ---------- The clock ---------- */
// Takes time off and ends the quarter when it runs out. Returns true if the quarter ended.
function tick(s) {
  if (series() || M.two) return false;
  const t0 = M.t; M.t = Math.max(0, M.t - s); M.st[M.pos].top += t0 - M.t;
  if (RL().tmw && (M.q === 2 || M.q === 4) && t0 > 120 && M.t < 120 && !M.tm2) { M.t = 120; M.tm2 = 1; }
  return M.t <= 0;
}
function endQuarter() {
  if (M.ot) {
    const owed = M.had.length < 2 || (M.drv && !M.drv.done && M.had.length === 2 && M.drv.t === M.had[1] && M.drv.first2);
    if (M.fl.includes("p") && (M.sc[0] === M.sc[1] || owed)) { M.ot++; M.t = 900; M.tm2 = 0; const s = `Another overtime period. ${scoreT()}.`; say(s); if (M.inst) big(s); return; }
    closeDrive("time"); return finishGame();
  }
  M.garbCheck = 1;
  if (M.q === 2) {
    closeDrive("time"); M.q = 3; M.t = qLen(M.lv, M.jv); M.to = [3, 3]; M.tm2 = 0; M.ph = "ko"; M.kt = 1 - M.kr; M.drv = null; rest(16); M.my.t1 = 0;
    say(`Halftime. ${scoreT()}.`); if (M.inst) big(`Halftime. ${scoreT()}.`); return;
  }
  if (M.q === 4) {
    closeDrive("time");
    if (M.sc[0] !== M.sc[1] || M.jv) return finishGame();
    return startOT();
  }
  M.q++; M.t = qLen(M.lv, M.jv); M.tm2 = 0; rest(3);
  if (M.q === 4) { const t = `Start of the 4th quarter. ${scoreT()}.`; say(t); }
}

/* ---------- Kicking off ---------- */
function kickoff() {
  const k = M.kt, kp = M.lu[k].K[0];
  if (M.garbCheck) garbage();
  if (kp.me) return askKickoff();
  const need = lead(k) < 0 && M.q === 4 && M.t < 150 + (lead(k) < -8 ? 120 : 0) && M.t > 0 && -lead(k) <= 16 && !(M.t > 100 && M.to[k] >= 2 && lead(k) >= -8);
  if (need) return onsideKick(k);
  const leg = sk(kp, "kpw") + gauss(0, 7);
  // A backup who covers kicks gets his own decision
  if (k === M.me && coverMan()) return askCover("ko", leg);
  returnKick(leg, 0);
}
function onsideKick(k, mod) {
  const ok = chance(RL().onside + (mod || 0)); tick(ri(2, 5));
  const t = ok ? `The ${mine(k) ? "onside kick works: your team has it" : nick(k) + " recover their onside kick"}.` : `The onside kick fails.`;
  say(t); logPlay(t); newDrive(ok ? k : 1 - k, ok ? RL().kick.spot + 11 : 100 - RL().kick.spot - 11);
}
// The other side's kick teams: the men who block, chase and return
const stLvl = t => avg(M.lu[t].LB.concat(M.lu[t].S).filter(x => !x.me).slice(0, 4).map(x => x.o));
// leg: how hard it was hit. hang: a kick placed to be covered. cov: your coverage team's edge
function returnKick(leg, hang, cov) {
  const k = M.kt, r = 1 - k, R = RL(), K = R.kick, base = stLvl(r);
  let y;
  const L = leg - base, ret = M.lu[r].WR.concat(M.lu[r].RB, M.lu[r].CB).filter(x => !x.me).sort((a, b) => sk(b, "spd") - sk(a, "spd"))[0];
  const tb = K.dyn ? .24 + L * .004 - (hang ? .2 : 0) : M.lv === "hs" ? .3 + L * .02 - (hang ? .2 : 0) : .55 + L * .018 - (hang ? .35 : 0);
  if (chance(clamp(tb, .03, .97))) { y = K.tb; tick(M.lv === "hs" ? 0 : 0); }
  else {
    const e = (sk(ret, "spd") - base - 6) / 40 + (cov || 0) * -.35 + (hang ? -.25 : 0); y = (K.dyn ? 27.5 : M.lv === "hs" ? 26 : 23.5) + e * 3 + gauss(0, 6);
    if (chance(.035 + e * .012)) y += 12 + rnd() * 45;
    tick(ri(4, 8));
    if (y >= 97 || chance(.004 + Math.max(0, e) * .003)) { const s = `${Ln(ret)} returns the kickoff all the way for a ${nick(r)} touchdown!`; say(s); logPlay(s); if (M.inst) big(s); M.pos = r; M.drv = { id: ++M.did || (M.did = 1), t: r, y0: 0, n: 0, yd: 0, on: 1, done: 1 }; return touchdown(r, null, "kickoff return"); }
    if (chance(.009)) { const s = `${Ln(ret)} fumbles the kickoff and the ${nick(k)} recover.`; say(s); logPlay(s); M.st[r].to++; return newDrive(k, 100 - clamp(y, 5, 60)); }
    y = clamp(y, 6, 92);
  }
  newDrive(r, y);
}

/* ---------- Scoring ---------- */
function addPts(t, n) { M.sc[t] += n; M.qs[t][Math.min(3, M.q - 1)] += n; }
const sumT = (t, s) => { M.sum.push(`${capF(qT())}${series() ? "" : " " + clockT(M.t)}, ${nick(t)}: ${s}. ${M.sc[0]} to ${M.sc[1]}.`); };
function touchdown(t, how, tag) {
  addPts(t, 6); sumT(t, how || tag);
  const off = !!(M.drv && !M.drv.done && M.drv.t === t) || tag === "kickoff return" || tag === "punt return";
  if (off) closeDrive("td"); else closeDrive("dtd");
  if (otWon(t, off)) return finishGame();
  M.pos = t; M.ph = "try";
}
function tryPlay() {
  const t = M.pos, k = M.lu[t].K[0], m = lead(t), rule = series() && M.otd.two;
  M.ph = "ko"; M.kt = t;
  if (M.q === 4 && M.t <= 0 && !M.ot && (m > 0 || m < -2)) return endQuarter();        // time's up, and a try can't change who won
  const two = rule ? 1 : M.q === 4 || M.ot ? (M.ot ? (m === -1 && chance(.35) ? 1 : 0) : [-2, -5, -10, 1, 5, 12].includes(m) && (M.t < 600 || m === -2) ? 1 : 0) : chance(M.lv === "hs" ? .12 : .02) ? 1 : M.lv === "hs" && sk(k, "kac") < 30 && chance(.6) ? 1 : 0;
  if (two) return twoPoint(t, rule || m === -2 || M.lv === "hs" && sk(k, "kac") < 30);
  if (k.me) return askTry(0);
  kickTry(t, k, sk(k, "kac"), 0, 0);
}
// back: yards farther out than usual, after a flag. seen: you were part of it, so you're told how it went
function kickTry(t, k, acc, mod, back, seen1) {
  // An extra point is the kicker against the rush, from about 20 yards (33 in the pros)
  const d = (M.lv === "pro" ? 33 : 20) + back, ok = chance(kickP(d, k, acc, mod));
  st(k, "XA"); if (ok) { st(k, "XM"); addPts(t, 1); }
  else { const s = `The extra point is no good.`; say(s); }
  if (ok && (k.me || seen1)) say("The extra point is good."); else if (ok && wasOn()) say("You come off, and the extra point is good.");
  afterTry(t);
}

/* ---------- Two-point tries ---------- */
// A real play from the 3 (the 2 in the pros), and you're in it if you'd be on the field. No time comes off, and as
// in a real box score, nothing in it counts in anybody's numbers. must: they go again even after a flag moves them
// back. c: the tries that decide a college game from the third overtime on.
function twoPoint(t, must, c) {
  const note = c ? (M.otd.n === 1 ? `${mine(t) ? "Your team goes" : `The ${nick(t)} go`} first.` : mine(t) ? "Now it's your team's turn." : `Now the ${nick(t)} get their turn.`) : mine(t) ? "Your coach goes for two." : `The ${nick(t)} go for two.`;
  M.two = { t, note, told: 0, must: must ? 1 : 0, c: c ? 1 : 0, kick: 0, on: 0, bx: JSON.parse(JSON.stringify(M.bx)), st: JSON.parse(JSON.stringify(M.st)) };
  M.pos = t; M.ph = "two"; M.y = 100 - RL().twoAt; M.d = 4; M.tg = togoal();
  M.drv = { id: (M.did = (M.did || 0) + 1), t, y0: M.y, n: 0, yd: 0, on: 0, lo: 0, big: "", done: 1 };
}
// You're told once that they're going for it. While instinct is playing, nothing counts as told until there's a question
// to answer, because only the big moments are read back to you
const twoNote = () => { const T = M.two, s = T.told || M.inst ? "" : T.note; if (s) T.told = 1; return s; };
const twoHead = () => { const T = M.two, s = T.told ? "Again" : `${T.note} One play`, f = T.told || M.y === 100 - RL().twoAt ? "" : " after a flag"; T.told = 1; return `${s}, from the ${togoal()}${f}. ${scoreT()}.`; };
function twoSnap() {
  const T = M.two, t = T.t, k = M.lu[t].K[0]; if (!T.kick) return startPlay();
  // A flag moved them back, and the coach would rather have the one point
  if (T.on) say(`${mine(t) ? "Your coach settles" : `The ${nick(t)} settle`} for the kick.`);
  twoEnd(); if (k.me) return askTry(T.kick); kickTry(t, k, sk(k, "kac"), 0, T.kick, T.on);
}
function twoEnd() { M.bx = M.two.bx; M.st = M.two.st; M.kt = M.two.t; M.ph = "ko"; M.two = null; }
// A flag on the defense is half the distance. One on the offense moves the ball back, where a kick may look better
function twoFlag(off, n) { const T = M.two; if (off) { M.y -= n; if (!T.must) T.kick += n; } else M.y += Math.floor(togoal() / 2); M.tg = togoal(); }
// Over the line is two points, and anything else is nothing. In college and the pros, the defense can run it back for two
function finishTwo(r) {
  const T = M.two, t = T.t, on = M.meOn, good = !r.to && !r.inc && M.y + Math.round(r.y || 0) >= 100, back = r.to && r.to.td; M.cx = null; tireAll();
  if (r.pen && !good) return twoFlag(0);
  twoEnd(); if (good) addPts(t, 2); if (back) addPts(1 - t, 2);
  const u = mine(t), who = u ? "Your team" : `The ${nick(t)}`, s = back ? `${who} ${u ? "goes" : "go"} for two, and ${u ? `the ${nick(1 - t)} run` : "your team runs"} it back the other way for two points.` : T.c ? `${who} ${good ? (u ? "converts" : "convert") : u ? "fails" : "fail"} on the two-point play.` : `${who} ${u ? "goes" : "go"} for two and ${good ? (u ? "gets in" : "get in") : u ? "comes up short" : "come up short"}.`;
  if (M.inst) big(s); if (!on || M.inst) say(s); else if (!good && !back) say("The try is no good.");
  if (T.c) { if (good || back) sumT(good ? t : 1 - t, good ? "two-point play" : "two-point play run back"); return back && otWon(1 - t, 0) ? finishGame() : otNext(); }
  const i = M.sum.length - 1; if (i >= 0) M.sum[i] = M.sum[i].replace(/\. (\d+ to \d+\.)$/, `, ${good ? "and the two-point try is good" : back ? `and the ${nick(1 - t)} run the two-point try back for two` : "but the two-point try fails"}. $1`);
  afterTry(t);
}
function afterTry(t) {
  const s = M.sum.length - 1; if (s >= 0) M.sum[s] = M.sum[s].replace(/\d+ to \d+\.$/, `${M.sc[0]} to ${M.sc[1]}.`);
  if (series()) return otNext(); if (otOver()) return finishGame();
  if (M.t <= 0) return endQuarter();
  M.ph = "ko"; M.kt = t; M.drv = null;
}
// The chance of a kick going through, against the snap, hold and rush
function kickP(d, k, acc, mod) {
  const dl = avg(M.lu[1 - k.t].DT.slice(0, 2).map(x => x.o)), leg = k.me ? myA("kpw") : sk(k, "kpw");
  const range = 25 + .44 * leg - (M.wx.k === "cold" || M.wx.k === "snow" ? 2 : 0), over = d - range;
  const z = LVK().kb + (acc - dl) * (k.me ? .06 : .045) - Math.pow(Math.max(0, d - 19) / 17.2, 1.55) + (mod || 0) - (wetBall() ? .25 : 0);
  return clamp(lgs(z) * (over > 0 ? Math.max(0, 1 - over / 7) : 1), 0, .995);
}
const fgDist = y => 100 - y + RL().fgAdd;
function fieldGoal(k, mod, blk) {
  const t = M.pos, d = fgDist(M.y), acc = k.me ? myA("kac") : sk(k, "kac"); if (tick(ri(4, 6)) && M.q === 4) { /* at the horn */ }
  const p = kickP(d, k, acc, mod), ok = chance(p), blocked = !ok && chance(.12 + (blk || 0)); st(k, "FA");
  if (M.drv) M.drv.fgd = d;
  if (ok) {
    st(k, "FM"); stMax(k, "KL", d); addPts(t, 3); sumT(t, `${k.me ? "your" : lastN(k.n) + "'s"} ${d}-yard field goal`);
    logPlay(`${Ln(k)} ${vb(k, "make", "makes")} a ${d}-yard field goal.`);
    if (k.me) { say(pick([`It's good from ${d}.`, `Right down the middle. Good from ${d}.`, `Up and through from ${d} yards.`, `Good. ${d} yards, no doubt.`])); gr(d > 45 ? 1.5 : d > 35 ? 1 : .5); }
    else if (M.drv && M.drv.on) say(`${lastN(k.n)} makes a ${d}-yard field goal.`);
    const w = otWon(t, 1); closeDrive("fg"); if (w || otOver()) return finishGame(); if (series()) return otNext();
    if (M.t <= 0) return endQuarter(); M.ph = "ko"; M.kt = t; M.drv = null; return;
  }
  logPlay(`${Ln(k)} ${vb(k, "miss", "misses")} from ${d} yards${blocked ? " (blocked)" : ""}.`);
  if (k.me) { say(blocked ? `Blocked at the line.` : pick([`It drifts wide right from ${d}.`, `Wide left from ${d}.`, `It hits the upright and stays out.`, d > 45 ? `Short. ${d} yards was too far.` : `You pull it. No good from ${d}.`])); gr(d > 48 ? -.5 : d > 38 ? -1 : -1.7); }
  else if (M.drv && M.drv.on) say(`${lastN(k.n)} ${blocked ? "has his kick blocked" : "misses"} from ${d}.`);
  closeDrive("miss"); if (series()) return otNext(); if (M.t <= 0) return endQuarter();
  const fm = RL().fgMiss, los = 100 - M.y; newDrive(1 - t, fm === "punt" ? 20 : fm === "prev" ? Math.max(20, los) : Math.max(20, los + 7));
}
function punt(k, o) {
  const t = M.pos; o = o || {}; const leg = (k.me ? myA("pnt") : sk(k, "kpw") - 2), base = stLvl(1 - t), room = togoal();
  let d = 36 + (M.lv === "pro" ? 9 : M.lv === "col" ? 6 : -1) + (leg - base) * .28 + gauss(0, 5.5) + (o.d || 0), ret = 0;
  tick(ri(5, 9)); M.st[t].pn++; st(k, "PN");
  if (chance(.006 + (o.blk || 0))) { if (k.me) gr(-1.6); const s = `The punt is blocked!`; say(s); logPlay(s); if (M.inst) big(s); closeDrive("punt"); return newDrive(1 - t, clamp(100 - M.y + ri(2, 14), 5, 97)); }
  const aim = room - 9; if (d > aim && !o.boom) d = Math.min(d, aim + gauss(2, 6));
  let tb = d >= room; if (tb && chance(o.pin || .25)) { d = room - ri(1, 6); tb = false; }
  if (!tb) { const p = clamp(.44 - (o.hang || 0) - (M.lv === "hs" ? .05 : 0) + (d > 48 ? .12 : 0), .05, .8); if (chance(p)) ret = Math.max(0, gauss(8.2, 6)) * (o.rx || 1); if (ret && chance(.018 * (o.rx || 1))) ret += 30 + rnd() * 45; }
  const net = tb ? room - 20 : d - ret, spot = tb ? 20 : clamp(Math.round(room - d + ret), 1, 100);
  st(k, "PU", Math.round(tb ? room : d)); if (!tb && room - d < 20) st(k, "P2"); M.st[t].py2 += Math.round(net);
  if (k.me) { say(tb ? `It bounces into the end zone. Touchback.` : ret > 25 ? `${yds(Math.round(d))}, but it's returned ${Math.round(ret)}.` : ret ? `${yds(Math.round(d))}, returned ${Math.round(ret)} to ${spotT(spot, 1 - t)}.` : `${yds(Math.round(d))} with no return. They start at ${spotT(spot, 1 - t)}.`); gr(clamp((net - Math.min({ hs: 31, col: 38, pro: 42 }[M.lv], room - 17)) / 8, -1.8, 1.8)); }
  logPlay(`${Ln(k)} ${vb(k, "punt", "punts")} ${yds(Math.round(tb ? room : d))}${tb ? " for a touchback" : ""}.`);
  closeDrive("punt");
  if (spot >= 100) { const s = `The ${nick(1 - t)} return the punt for a touchdown!`; say(s); if (M.inst) big(s); return touchdown(1 - t, null, "punt return"); }
  newDrive(1 - t, spot); if (M.t <= 0) endQuarter();
}

/* ---------- The coaches ---------- */
function garbage() {
  M.garbCheck = 0; const late = M.q === 4 && M.t < 540 || M.q === 3 && M.t < 200;
  const was = M.garb[M.me];
  [0, 1].forEach(t => { M.garb[t] = late && Math.abs(lead(t)) >= (M.q === 3 ? 35 : M.t < 300 ? 21 : 28) ? 1 : 0; });
  if (M.garb[M.me] !== was && G.p.pos !== "K" && !M.my.out && M.my.sn && M.lu[M.me][G.p.pos].findIndex(x => x.me) < POS[G.p.pos].slots) say(was ? "It isn't over yet. The starters go back in, and so do you." : "The game is out of hand. Your coach takes the starters out, and you with them.");
}
function inRange(k, y) { return fgDist(y) <= 25 + .44 * sk(k, "kpw") - 3; }
function scrimmage() {
  if (M.t <= 0 && !series()) return endQuarter();
  garbage();
  const t = M.pos, o = 1 - t, k = M.lu[t].K[0], m = lead(t), yg = togoal();
  // Kneel it out
  if (M.q === 4 && !M.ot && m > 0 && M.d < 4 && M.t <= [118, 78, 40, 4][M.to[o]] - (M.d - 1) * 38) { const s = `${mine(t) ? "Your team kneels" : `The ${nick(t)} kneel`} on it and the clock runs out.`; if (M.sit && M.drv.on) sitTell("end"); say(s); logPlay(s); M.t = 0; M.drv.how = ""; M.drv.done = 1; return endQuarter(); }
  if (M.q === 2 && M.t < 22 && M.y < 45 && !M.ot) { if (M.sit && M.drv.on) sitTell("end"); if (wasOn()) say(`${mine(t) ? "Your team lets" : `The ${nick(t)} let`} the clock run out on the half.`); M.t = 0; M.drv.done = 1; return endQuarter(); }
  // Last play of a half: a field goal if it helps
  const horn = (M.q === 2 || M.q === 4) && M.t <= 7 && !series();
  if (horn && inRange(k, M.y) && (M.q === 2 || (m <= 0 && m >= -3))) return tryFG(k);
  if (proOT() && M.had.length > 1 && m <= 0 && m >= -2 && inRange(k, M.y) && M.d >= 2 && fgDist(M.y) < 44) return tryFG(k);
  if (series() && M.otd.n === 2 && m === 0 && M.d >= 2 && fgDist(M.y) < 36) return tryFG(k);
  if (M.d === 4) {
    const go = goForIt(t, m, yg);
    if (!go) { if (series() || inRange(k, M.y) && !(M.q === 4 && !M.ot && m < -3 && M.t < 240)) return tryFG(k); return tryPunt(); }
    const s = `${mine(t) ? "Your coach goes" : `The ${nick(t)} go`} for it.`; M.goNote = s;
  }
  startPlay();
}
function goForIt(t, m, yg) {
  if (series()) return M.otd.n === 2 ? m < -3 || (m < 0 && M.tg <= 1 && chance(.3)) : M.tg <= 1 && chance(.3);
  const late = M.q === 4, tl = M.t, kk = M.lu[t].K[0], fg = inRange(kk, M.y), d = M.tg;
  if (proOT() && M.had.length > 1 && m < 0) return m < -3 || !fg;
  if (late && m < 0) {
    if (m < -8 && tl < 420 || m < -3 && tl < 210) return !(m >= -11 && m < -8 && fg && tl > 90);
    if (m >= -3 && tl < 130) return !fg; if (m < -3 && tl < 330) return !fg || d <= 4;
  }
  if (yg <= 45 && yg > 34 && !fg && d <= 5) return chance(.72);
  let p = d <= 1 ? .55 : d === 2 ? .32 : d <= 4 ? .13 : d <= 6 ? .04 : .01;
  if (yg > 65) p *= .16; else if (yg > 50) p *= .55; else if (yg <= 4) p *= 1.05; else if (fg) p *= .75; else p *= 1.4;
  if (M.lv === "hs" && !fg && yg < 60) p += .14; if (late && m > 0) p *= .6;
  return chance(clamp(p, 0, .92));
}
function tryFG(k) { if (k.me) return askFG(); kickTeam("fg"); fieldGoal(k, 0); }
function tryPunt() { const k = pnter(M.pos); if (k.me) return askPunt(); kickTeam("pt"); if (M.pos === M.me && coverMan()) return askCover("pt"); punt(k); }

/* ---------- After a play ---------- */
// r: { y: yards, stop: clock stops, inc: incomplete, to: turnover {t, y, td}, td, saf, oob, first }
function finishPlay(r) {
  if (M.two) return finishTwo(r);
  const t = M.pos, S = M.st[t], late = (M.q === 2 || M.q === 4) && M.t <= RL().late, d0 = M.d; let y = Math.round(r.y || 0);
  M.drv.n++; S.pl++; M.cx = null; tireAll();
  const dur = r.inc ? ri(4, 7) : ri(5, 8); let over = tick(dur);
  if (r.to) {
    S.to++; const nt = 1 - t; if (!r.to.td) ballOver("to"); closeDrive(r.to.k);
    if (r.to.td && !(series() && M.lv === "hs")) return touchdown(nt, null, r.to.k === "int" ? "interception return" : "fumble return");
    if (series()) return otNext(); const ny = clamp(100 - (M.y + r.to.at) + (r.to.ret || 0), 1, 99);
    newDrive(nt, r.to.tb ? 20 : ny); if (over) endQuarter(); return;
  }
  if (!r.inc) { y = Math.min(y, togoal()); M.y += y; M.drv.yd += y; }
  if (r.pen && M.y > 0 && M.y < 100) {
    // Walked off from the end of a gain, or from the line of scrimmage
    if (r.pen.inc) { M.y -= r.inc ? 0 : y; M.drv.yd -= r.inc ? 0 : y; y = 0; } M.tg -= y; const n = Math.min(r.pen.n, Math.floor(togoal() / 2)); if (d0 === 3) S.at3++;
    M.st[1 - t].pn2 = (M.st[1 - t].pn2 || 0) + 1; M.y += n; M.tg -= n; M.drv.yd += n; if (r.pen.auto || M.tg <= 0) { if (d0 === 3) S.td3++; S.fd++; M.d = 1; M.tg = Math.min(10, togoal()); } else if (!r.pen.inc) M.d++;
    if (M.d > 4) { M.d = 4; } if (over) return endQuarter(); if (!r.pen.inc) tick(series() ? 0 : ri(RL().ready[0], RL().ready[1])) && endQuarter(); return;
  }
  if (M.d === 3) { S.at3++; }
  if (M.y >= 100) { if (d0 === 3) S.td3++; S.fd++; M.y = 100; M.drv.big = r.how || ""; return touchdown(t, r.sum || r.how); }
  if (M.y <= 0) { addPts(1 - t, 2); const s = `Safety! ${mine(t) ? `Two points for the ${nick(1 - t)}` : "Two points for your team"}.`; say(s); if (M.inst) big(s); sumT(1 - t, "safety"); closeDrive("saf"); if (M.ot) return finishGame(); if (over) return endQuarter(); newDrive(1 - t, 100 - ri(58, 72)); return; }
  M.tg -= y; let first = false;
  if (M.tg <= 0) { first = true; if (d0 === 3) S.td3++; S.fd++; M.d = 1; M.tg = Math.min(10, togoal()); }
  else M.d++;
  if (M.d > 4) { ballOver("downs"); closeDrive("downs"); if (series()) return otNext(); newDrive(1 - t, togoal()); if (over) endQuarter(); return; }
  if (over) return endQuarter();
  if (series()) return;
  // The time between plays
  const R = RL(), run = Math.abs(lead(0)) >= R.runClock && R.runClock && M.q >= 3; let stop = r.inc || (r.oob && late) || r.stop; if (run) stop = false;
  if (stop) return; const o = 1 - t, m = lead(t), lt = (M.q === 4 || M.q === 2) && M.t < 150;
  if (M.q === 4 && M.t < 170 && m > 0 && m <= 16 && M.to[o] > 0) { M.to[o]--; return; }
  if (lt && ((M.q === 4 && m <= 0) || (M.q === 2 && M.y > 40)) && M.to[t] > 0 && M.t < 75 && M.t > 6) { M.to[t]--; return; }
  let rg = r.oob || (first && (R.fd === "always" || (R.fd === "late" && late))) ? R.ready : R.run; const hurry = (M.q === 4 && (m < 0 && M.t < 300 || m === 0 && M.t < 130)) || (M.q === 2 && M.t < 110 && M.y > 25) || (M.q === 4 && m < -14);
  if (hurry) rg = R.nh; else if (M.q === 4 && m > 0 && M.t < 420) rg = [R.run[1], R.run[1] + 3];
  let s = ri(rg[0], rg[1]); if (M.jv) s = Math.round(s * .9);
  if (hurry && M.t <= s + 3 && M.t > 3 && M.d < 4) { s = Math.max(0, M.t - 5); M.d++; if (M.drv.lo) say(`${mine(t) ? "Your team spikes" : `The ${nick(t)} spike`} the ball to stop the clock.`); }   // a spike to save the last seconds
  if (tick(s)) endQuarter();
}
function tireAll() { const c = { QB: .35, K: 0, OT: .75, IOL: .8, WR: .95, TE: .95, RB: 1.25, DE: 1.15, DT: 1.3, LB: .95, CB: .95, S: .85 }[G.p.pos]; if (M.meOn) { M.my.en = Math.max(8, M.my.en - c * (2.2 - G.p.a.sta / 85)); tiredT(); if (!M.noHurt && chance(hurtRate())) M.hurt = rollInjury(); } else rest(.3); M.meOn = 0; }
// Said once a half, when it starts to matter
function tiredT() { const e = M.my.en, t = M.my.t1 || 0; if (M.inst) return; if (e < 38 && t < 2) { M.my.t1 = 2; say(pick(["You're running on fumes.", "There's nothing left in your legs.", "You can't catch your breath."])); } else if (e < 56 && t < 1) { M.my.t1 = 1; say(pick(["Your legs are getting heavy.", "You're breathing hard.", "You feel this one catching up with you."])); } }

/* ---------- Overtime ---------- */
// High school and college: a series each from the 10 or the 25 until somebody leads after both. College
// must go for two in the second overtime and trades two-point plays from the third.
// Pros: one 10-minute period (15 in the playoffs, as many as it takes). Both teams get the ball unless
// the defense scores first; after that, whoever leads wins.
const series = () => M.ot && M.lv !== "pro";
const proOT = () => M.ot && M.lv === "pro";
function startOT() {
  M.ot = 1; M.q = 4; M.drv = null; const t = `It's tied at ${M.sc[0]}. Overtime.`; say(t); if (M.inst) big(t); rest(10);
  if (M.lv === "pro") { M.t = M.fl.includes("p") ? 900 : 600; M.tm2 = 0; M.to = [2, 2]; M.had = []; M.kt = chance(.5) ? 0 : 1; M.ph = "ko"; return; }
  M.to = [1, 1]; M.otd = { n: 1, first: chance(.5) ? 0 : 1, two: 0 }; otSeries(M.otd.first);
}
function otSeries(t) {
  if (M.lv === "col" && M.ot >= 3) { M.ph = "otc"; M.pos = t; return; }
  M.otd.two = M.lv === "col" && M.ot === 2 ? 1 : 0; newDrive(t, RL().otSpot);
}
function otNext() {
  const O = M.otd; if (O.n === 1) { O.n = 2; return otSeries(1 - O.first); }
  if (M.sc[0] !== M.sc[1]) return finishGame();
  M.ot++; O.n = 1; O.first = 1 - O.first; M.to = [1, 1]; const s = `Still tied at ${M.sc[0]}. ${capF(qT())}.${M.lv === "col" && M.ot === 3 ? " From here on, it's one two-point play each until somebody wins." : ""}`; say(s); if (M.inst) big(s); otSeries(O.first);
}
// Is it over the moment team t scores? (off: t had the ball)
function otWon(t, off) {
  if (!M.ot || lead(t) <= 0) return false;
  if (!off) return true;                                    // a defensive score ends it at any level
  return series() ? M.otd.n === 2 : M.had.length > 1;
}
// Pros: before a new possession, has everybody had a turn?
const otOver = () => proOT() && M.had.length > 1 && M.sc[0] !== M.sc[1];
function finishGame() { M.ph = "end"; M.over = 1; M.cx = null; }
