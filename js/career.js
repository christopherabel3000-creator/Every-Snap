// Every Snap: your career, one week at a time. Making a player, training and growth, energy and health,
// the depth chart, your coach's trust, and the calendar that ties high school, college and the pros together.
"use strict";

/* ---------- The calendar ---------- */
// Week 1 is the first week of July. Every week is played, the off-season included.
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function weekDate(y, w) { const d = new Date(Date.UTC(y, 6, 1 + (w - 1) * 7)); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; }
const inHS = () => G.stage === "hs", inCol = () => G.stage === "col", inPro = () => G.stage === "pro", inDft = () => G.stage === "dft";
const HSY = ["freshman", "sophomore", "junior", "senior"], COLY = ["freshman", "sophomore", "junior", "senior", "fifth-year senior"];
const classN = () => inHS() ? HSY[G.yr - 1] : inCol() ? (G.yr ? COLY[G.yr - 1] : "incoming freshman") : inDft() ? "draft prospect" : G.exp === 0 ? "rookie" : `${ordW(G.exp + 1)}-year pro`;
const myDiv = () => G.team ? tm(G.team).div : null;
const wkSw = () => G.s ? swAt(G.s.div, G.wk) : 0, curSw = () => G.team ? wkSw() : 0;
const inSeason = () => { if (!G.s || !G.team) return false; const D = DIVCAL[G.s.div]; return G.wk >= D.start && G.wk < D.start + D.n; };
// What part of the year it is: it sets how much team practice there is
function phaseOf() {
  const w = G.wk; if (!G.team) return "off";
  const D = DIVCAL[myDiv()], post = curSw() > D.n && !!myGame(curSw()); if (inSeason() || post) return "season";   // once you're out of the playoffs, it's the off-season
  if (w >= D.start - 3 && w < D.start) return "camp"; if (inPro() && w >= 46 && w <= 50 || inCol() && w >= 39 && w <= 43 || inHS() && w >= 44 && w <= 47) return "spring"; return "off";
}
const phaseN = () => ({ season: "In season", camp: inPro() ? "Training camp" : "Preseason camp", spring: inPro() ? "Spring workouts" : "Spring practice", off: G.wk < 9 ? "Summer" : G.wk < 38 ? "Winter" : "Spring" }[phaseOf()]);

/* ---------- Starting out ---------- */
const STATES = { Texas: 3, Florida: 3, Georgia: 3, California: 3, Ohio: 2.5, Alabama: 2.5, Louisiana: 2.5, Pennsylvania: 2, "North Carolina": 2, Mississippi: 2, Tennessee: 2, Michigan: 2, "South Carolina": 2, Virginia: 2, "New Jersey": 2, Maryland: 2, Arizona: 2, Illinois: 2, Missouri: 1.5, Oklahoma: 1.5, Utah: 1.5, Arkansas: 1.5, Indiana: 1.5, Kentucky: 1.5, Washington: 1.5, Nevada: 1.5, Hawaii: 1.5, Colorado: 1, "New York": 1, Oregon: 1, Kansas: 1, Nebraska: 1, Iowa: 1, Wisconsin: 1, Minnesota: 1, Idaho: 1, "New Mexico": .5, Connecticut: .5, Massachusetts: .5, "West Virginia": .5, Delaware: .5, Montana: .5, Wyoming: .5, "North Dakota": .5, "South Dakota": .5, "New Hampshire": 0, Maine: 0, "Rhode Island": 0, Vermont: 0, Alaska: 0, "Washington, D.C.": 1 };
const stateW = v => v >= 2.5 ? "a hotbed, with tougher games and more scouts" : v >= 1.5 ? "strong football" : v >= 1 ? "decent football" : "few scouts and softer competition";
function newCareer(o) {
  RS = o.rs || (Math.floor(Math.random() * 2147483647) | 1);
  const start = o.y || 2027, H = HOMES[o.home];
  G = { v: 1, cid: Date.now().toString(36) + ri(1, 1e6).toString(36), w: { seed: o.seed || "w" + ri(1, 1e9).toString(36), pro: [], pid: 1, gone: {}, hist: [], drift: {} }, set: Object.assign({ aud: 1, press: 1, tips: 1 }, o.set || {}), y: start, wk: 1, stage: "hs", yr: 1, exp: 0, team: null, hs: { st: o.st, cls: null },
    p: { first: o.first, last: o.last, num: o.num == null ? 0 : o.num, pos: o.pos, build: o.build, back: o.back, home: o.home, gift: o.gift, age: 14, y0: start, bw: ri(8, 46), a: {}, inj: null, dur: 0, apt: r1(clamp(gauss(0, .12), -.25, .25)) },
    en: 88, mor: 68, fame: 2, rel: { fam: H.fam, fri: 60, tea: 50, co: 50, par: null }, dc: { i: 9, out: {}, inc: 0 }, plan: { f: "all", e: "norm", s: ["study", "friends", "rest"] }, film: 0,
    ed: { gpa: 0, sem: [], cur: 0, n: 0, pts: 0, inel: 0, major: null }, $: { cash: H.cash, sav: 0, bond: 0, index: 0, prop: 0, own: null, home: "family", car: null, loan: 0, adv: null, ag: null, spon: [], earn: 0, tax: 0, hist: [], due: 0 },
    ct: null, rec: null, s: null, m: null, pre: "", last: null, ss: null, cs: [], gl: [], aw: [], news: [], tl: [], q: [], cur: null, rep: [], fl: {}, seen: {}, rv: null, lastPro: null };
  G.p.a = makeSkills(o.pos, 32 + (o.back === "late" ? 1 : 0) + gauss(0, 1), o.build, o.back, o.home);
  buildWorld(); newPros();
  G.rec = newRec();
  return G;
}
// Three schools near home, small, middle and big, and one more of a surprise, to choose from
function schoolChoices() {
  const g = dice(G.w.seed + "choices" + G.p.pos), hot = STATES[G.hs.st], out = [], used = new Set();
  const cl = hot >= 2 ? [1, 3, 4, 5, 5] : hot >= 1 ? [0, 2, 3, 4, 5] : [0, 1, 2, 3, 3];
  cl.forEach((ci, i) => {
    const cls = HS_CLS[ci], l = hsSchools(cls), want = [g.i(30, 85), g.i(20, 60), g.i(45, 95), g.i(30, 70), g.i(60, 97)][i]; let best = l.filter(t => !used.has(cls + t.id)).sort((a, b) => Math.abs(a.p - want) - Math.abs(b.p - want))[0]; used.add(cls + best.id);
    G.hs.cls = cls; buildHS(); const r = rosterOf(best.id, G.y)[G.p.pos], c = coachOf(best.id, G.y); out.push({ cls, id: best.id, col: best.c, t: best.t, m: best.m, p: best.p, str: teamStr(best.id, G.y), c, top: r.slice(0, POS[G.p.pos].slots + 1), acad: Math.round(clamp(g.n(60 + ci * 3, 12), 30, 95)) });
  });
  G.hs.cls = null; buildHS(); WLD.str.clear(); WLD.ros.clear(); WLD.coach.clear(); return out;
}
function pickSchool(c) {
  G.hs.cls = c.cls; G.hs.id = c.id; G.hs.acad = c.acad; buildHS(); WLD.str.clear(); WLD.ros.clear(); WLD.coach.clear(); G.team = c.id; G.hs.t = c.t; G.hs.m = c.m;
  G.rel.co = 50 + BACKS[G.p.back].trust; newSeason(); G.ss = newSS(); makeRival(); setDepth(true); tline(`Started high school at ${tFull(G.team)}, class ${c.cls}.`);
  G.cur = { k: "msg", h: `Welcome to ${tName(G.team)}`, p: [`It's the summer before your freshman year. Coach ${coachOf(G.team, G.y).ln} runs the program, and ${coachOf(G.team, G.y).pc} coaches the ${POS[G.p.pos].pl.toLowerCase()}.`, depthText(), "Practice starts in August. The season runs from late August to October, then the state playoffs."] };
}
const tline = t => G.tl.push([G.y, G.wk, t]);
const note = t => { if (t) G.rep.push(t); };
const newSS = () => ({ g: 0, gs: 0, sn: 0, gr: 0, grn: 0, st: {}, jv: 0, w: 0, l: 0, t: 0, pow: 0 });

/* ---------- Your overall and how a coach sees you ---------- */
const myOvr = pos => Math.round(overallAs(G.p.a, pos || G.p.pos));
const ovrX = () => overallAs(G.p.a, G.p.pos);
const depthNPC = () => rosterOf(G.team, G.y)[G.p.pos].filter(x => !(G.dc.out[x.id] >= 0 && G.dc.out[x.id] > absW())).slice();
const absW = () => G.y * 52 + G.wk;
function coachView() { return ovrX() + (G.rel.co - 50) / 11 + (G.fl.promise ? 1.5 : 0) - (outHurt() ? 30 : G.p.inj && G.p.inj.w > 0 ? 2 : 0); }
// Too hurt to play this week. The coach keeps your old spot in mind (dc.h: where you stood, plus one)
const outHurt = () => { const j = G.p.inj; return !!(j && j.w > 0 && !j.play && !playable()); };
// Where you stand: how many players at your position the coach has ahead of you
function setDepth(quiet) {
  if (!G.team) { G.dc.i = 9; return 0; }
  const l = depthNPC(), hs = inHS(), me = coachView() + ((G.dc.h ? G.dc.h - 1 : G.dc.i) < POS[G.p.pos].slots && !quiet ? 1.2 : 0), was = G.dc.i, exp = x => (x.cl ? (x.cl - 2) * .5 : 0) + (hs && x.cl === 1 ? -1 : 0);
  let i = 0; l.forEach(x => { if (x.o + exp(x) > me) i++; }); G.dc.i = i; G.dc.n = l.length + 1;
  if (outHurt()) { if (!G.dc.h) G.dc.h = was + 1; return i; }
  if (G.dc.h) { const h = G.dc.h - 1, s = POS[G.p.pos].slots; G.dc.h = 0; if (!quiet) { if (i < s) note(h < s ? "You're back in the starting lineup." : "You've moved into the starting lineup."); else if (h < s) { note(`You lost your starting spot while you were out. You're ${spotT2(i)}.`); G.mor = clamp(G.mor - 6, 0, 100); } } return i; }
  if (!quiet && was !== i && G.team) { const s = POS[G.p.pos].slots; if (i < s && was >= s) { note(`You've moved into the starting lineup.`); G.mor = clamp(G.mor + 7, 0, 100); G.dc.inc = 1; } else if (i >= s && was < s) { note(`You've lost your starting spot. You're ${spotT2(i)}.`); G.mor = clamp(G.mor - 8, 0, 100); } else note(i < was ? `You've moved up the depth chart: ${spotT2(i)}.` : `You've slipped on the depth chart: ${spotT2(i)}.`); }
  return i;
}
const spotT2 = i => { const s = POS[G.p.pos].slots; return i < s ? (s > 1 ? `one of the ${numw(s)} starters` : "the starter") : `the ${ordW(i - s + 1)} backup`; };
const isStarter = () => G.dc.i < POS[G.p.pos].slots;
function depthText() {
  const l = depthNPC(), a = l.slice(0, Math.min(l.length, G.dc.i)).slice(-2); if (G.dc.h) return varsity() ? `You're out hurt. Before that, you were ${spotT2(G.dc.h - 1)}.` : "You're out hurt. Before that, you were on the junior varsity."; if (varsity() === false) return `There are older ${POS[G.p.pos].pl.toLowerCase()} ahead of you, so you're on the junior varsity until you earn a varsity spot.`;
  return `You're ${spotT2(G.dc.i)}${a.length ? `, behind ${andList(a.map(x => x.n))}` : ""}.`;
}
// High school players short of their senior year who wouldn't play much are on the junior varsity instead
const varsity = () => !inHS() || G.yr > 3 || (G.dc.h ? G.dc.h - 1 : G.dc.i) < POS[G.p.pos].slots + (G.yr >= 2 && ["RB", "WR", "DE", "DT", "LB", "CB"].includes(G.p.pos) ? 1 : 0);
const myShare = () => { const sh = POS[G.p.pos].sh, i = G.dc.i; let s = sh[i] || 0; if (inCol() && i === POS[G.p.pos].slots && s) s += .04; return s; };

/* ---------- Training ---------- */
const FOCI = {
  QB: { arm: ["Arm and deep ball", { arm: 2, dac: 3 }], acc: ["Short accuracy and pocket work", { acc: 3, pkt: 2 }], run: ["Running and ball security", { elu: 2, sec: 2, spd: 1 }] },
  RB: { run: ["Vision and elusiveness", { vis: 3, elu: 2 }], pow: ["Power and ball security", { pow: 3, sec: 2 }], pass: ["Catching and blitz pickup", { hnd: 2, pbk: 2 }] },
  WR: { rte: ["Routes and releases", { rte: 3, rel: 2 }], hnd: ["Hands and contested catches", { hnd: 3, jmp: 1 }], yac: ["Running after the catch and blocking", { elu: 2, rbk: 1 }] },
  TE: { rec: ["Routes and hands", { hnd: 3, rte: 2, rel: 1 }], blk: ["Blocking", { rbk: 3, pbk: 2 }] },
  OT: { pbk: ["Pass protection", { pbk: 4, qck: 1 }], rbk: ["Run blocking", { rbk: 4, str: 1 }] }, IOL: { pbk: ["Pass protection", { pbk: 4, qck: 1 }], rbk: ["Run blocking", { rbk: 4, str: 1 }] },
  DE: { prs: ["Pass rush moves", { prs: 4, qck: 1 }], run: ["Stopping the run", { shd: 3, tkl: 2 }] }, DT: { prs: ["Pass rush moves", { prs: 4, qck: 1 }], run: ["Stopping the run", { shd: 3, tkl: 2 }] },
  LB: { run: ["Tackling and shedding blocks", { tkl: 3, shd: 2 }], cov: ["Coverage", { zcv: 2, mcv: 2 }], prs: ["Blitzing", { prs: 3, qck: 1 }] },
  CB: { mcv: ["Man coverage", { mcv: 4, qck: 1 }], zcv: ["Zone coverage", { zcv: 3, awr: 1 }], bal: ["Ball skills and tackling", { bal: 3, tkl: 2 }] },
  S: { zcv: ["Coverage", { zcv: 3, mcv: 2 }], tkl: ["Tackling", { tkl: 4, tgh: 1 }], bal: ["Ball skills", { bal: 4 }] },
  K: { kac: ["Accuracy", { kac: 4 }], kpw: ["Leg strength", { kpw: 4 }], pnt: ["Punting", { pnt: 4 }] }
};
function fociFor(pos) { return Object.assign({ all: ["A bit of everything at your position", null] }, FOCI[pos], { ath: ["Speed and quickness", { spd: 2, qck: 2, jmp: 1 }], str: ["Strength", { str: 3, tgh: 1 }], sta: ["Conditioning", { sta: 4 }], mind: ["Playbook and composure", { awr: 3, cmp: 2, dis: 1 }] }); }
const EFFORT = { light: ["Light", .64, 9], norm: ["Normal", 1, 16], hard: ["Hard", 1.3, 25] };
const ageF = (k, age) => PHYS.has(k) ? (age < 19 ? 1.12 : age < 22 ? .95 : age < 25 ? .52 : age < 28 ? .24 : .06) : MIND.has(k) ? (age < 23 ? 1 : age < 31 ? .8 : .5) : age < 23 ? 1 : age < 27 ? .74 : age < 30 ? .5 : age < 33 ? .32 : .2;
const dimF = v => Math.pow(Math.max(0, 100 - v) / 50, 1.5);
const FACIL = { "1A": .92, "2A": .94, "3A": .96, "4A": .98, "5A": 1, "6A": 1.02, D3: .97, D2: 1.01, FCS: 1.06, G5: 1.1, P4: 1.16, PRO: 1.1 };
const facF = () => G.team ? FACIL[tm(G.team).cls] + (tm(G.team).lv === "col" ? (tPres(G.team) - 50) / 900 : 0) : .92;
const coachF = () => G.team ? .84 + clamp(coachOf(G.team, G.y).dev - 30, 0, 65) * .0048 : .85;
// Adds growth to a skill, slower the higher it already is
function grow(k, amt) {
  const p = G.p, a = p.a[k]; if (amt <= 0) { p.a[k] = clamp(a + amt, 5, 99.4); return; }
  p.a[k] = clamp(a + amt * dimF(a) * ageF(k, p.age) * (giftHas(p.gift, p.pos, k) ? 1.3 : 1) * (1 + p.apt * (hash(G.w.seed + k) % 3 ? .6 : 1.4)), 5, 99.4);
}
const BUDGET = .95, GROWW = { fast: 1.12, norm: 1, slow: .9 };     // skill points a week of normal work is worth, before everything that speeds or slows it
// Positions that lean on a few skills would otherwise grow faster than ones that need many
const hhi = pos => { const w = Object.values(POS[pos].w), t = sum(w); return sum(w.map(v => v * v)) / (t * t); };
// Technique keeps growing long after the body stops, so positions built on it would outgrow the league's
// other players without this. Measured by tests/growth.js: the same work should carry every position about as far
const PROG = { QB: .672, RB: .92, WR: .936, TE: .778, OT: .563, IOL: .527, DE: .813, DT: .643, LB: .732, CB: .853, S: .737, K: .474 };
// The same for high school and college, where positions that lean on speed or need many skills fell a little behind
const GRO = { QB: 1.028, RB: .994, WR: 1.035, TE: .995, OT: .97, IOL: .961, DE: 1.004, DT: .97, LB: 1.009, CB: 1.028, S: .999, K: 1.013 };
function growthRate() {
  const p = G.p, late = p.back === "late" && inHS() ? 1.28 - .05 * G.yr : 1, m = .84 + clamp(G.mor, 0, 100) * .0027, e = G.en < 45 ? .72 + G.en * .006 : 1, tr = G.$.trainer ? 1.1 : 1;
  return BUDGET * (inPro() ? PROG : GRO)[p.pos] * (.127 / hhi(p.pos)) * (GROWW[G.set.grow] || 1) * facF() * coachF() * m * e * late * tr * (G.fl.camp5 ? 1.05 : 1);
}
function trainWeek() {
  const p = G.p, ph = phaseOf(), hurt = p.inj && p.inj.w > 0, B = growthRate(), pl = G.plan, F = fociFor(p.pos), foc = F[pl.f] ? pl.f : "all", e = EFFORT[pl.e], W = POS[p.pos].w;
  const spread = (map, amt) => { const t = sum(Object.values(map)); for (const k in map) grow(k, amt * map[k] / t); };
  if (hurt) { spread({ awr: 3, cmp: 1 }, B * .3); return; }
  const sp = inHS() && G.fl.sport ? SPORTS[G.fl.sport] : null, team = ph === "season" ? .28 : ph === "camp" ? .45 : ph === "spring" ? .36 : 0, own = ph === "season" ? .62 : ph === "off" ? .95 : .62, x = extraWork();
  if (team) spread(W, B * team * (.9 + e[1] * .1));
  spread(F[foc][1] || W, B * own * e[1] * (1 + x) * (sp && sp.up ? .62 : 1) * (upg("gym") ? 1.04 : 1)); if (sp && sp.up) spread(sp.up, B * .5);
  if (foc === "mind") G.film += 2;
  if (G.team) seasoned();
  decline();
}
// Team conditioning and growing up bring the rest of you along, slowly, toward the level you play at
function seasoned() { const o = ovrX(), a = G.p.a; [["sta", 6], ["tgh", 9], ["dis", 12], ["cmp", 12]].forEach(([k, g]) => { const d = o - g - a[k]; if (d > 0) a[k] += d * .0075; }); }
// After your peak, the body goes first
function decline() { const p = G.p, over = p.age - (PEAK[p.pos] - 1); if (over > 0) PHYS.forEach(k => { p.a[k] = clamp(p.a[k] - over * .02 * (G.p.gift === "engine" ? .85 : 1) * (G.$.trainer ? .85 : 1), 20, 99.4); }); if (p.age - PEAK[p.pos] > 4) techKeys(p.pos).forEach(k => { p.a[k] = clamp(p.a[k] - (p.age - PEAK[p.pos] - 4) * .012, 20, 99.4); }); }

/* ---------- Your time ---------- */
// Three free stretches a week. Each does something, and nothing does everything.
const SLOTS = {
  rest: ["Rest", () => true], extra: ["Extra work on your training focus", () => true], film: ["Study film", () => true], study: ["Schoolwork", () => inHS() || inCol()],
  friends: ["Friends", () => true], family: ["Family", () => true], partner: ["Time with your partner", () => !!G.rel.par], team: ["Time with teammates", () => !!G.team],
  job: ["Work a part-time job", () => inHS() || inCol() && !(G.ct && G.ct.pay > 20000)], fans: ["Community work and fans", () => G.fame > 8], date: ["Meet someone", () => !G.rel.par && G.p.age >= 18 && !inHS() && G.set.love !== "none"]
};
const slotN = k => SLOTS[k][0];
const extraWork = () => G.plan.s.filter(s => s === "extra").length * .22;
function lifeWeek() {
  const s = G.plan.s, n = k => s.filter(x => x === k).length, R = G.rel, bump = (k, v) => { R[k] = clamp(R[k] + v, 0, 100); };
  if (inTerm()) { G.ed.cur += n("study"); G.ed.n++; } else if (inHS() || inCol()) G.ed.cur += n("study") * .4; G.film = clamp(G.film * .55 + n("film") * 3.2 * (upg("film") ? 1.35 : 1), 0, 12);
  if (n("film")) { grow("awr", .16 * n("film")); grow("cmp", .04 * n("film")); }
  bump("fam", n("family") * 2.4 - (inHS() ? .5 : .8)); bump("fri", n("friends") * 2.6 - .9); if (G.team) bump("tea", n("team") * 2.4 - (R.tea > 50 ? .7 : .2));
  if (n("friends") || n("family") || n("partner")) G.mor = clamp(G.mor + .9 * (n("friends") + n("family") + n("partner") * 1.1), 0, 100);
  if (R.par) { const v = n("partner"); R.par.v = clamp(R.par.v + v * 3.2 - (R.par.st === "married" ? 1 : 1.5), 0, 100); }
  if (n("job")) earn(n("job") * (inHS() ? 75 : 130), "Part-time work", 1); if (n("fans")) { G.fame = clamp(G.fame + .22 * n("fans"), 0, 100); G.mor = clamp(G.mor + .4, 0, 100); G.fl.good = (G.fl.good || 0) + n("fans"); }
  if (n("date") && chance(.13 * n("date") + G.fame * .001)) pushEv("meet");
  G.film = r1(G.film);
}
function energyWeek(snaps) {
  const s = G.plan.s, n = k => s.filter(x => x === k).length, ph = phaseOf(), sta = G.p.a.sta, load = G.p.inj && G.p.inj.w > 0 ? 4 : EFFORT[G.plan.e][2] + (ph === "camp" ? 6 : ph === "season" ? 3 : ph === "spring" ? 2 : 0);
  let d = 20 + sta * .055 + homeRest() - (inHS() && G.fl.sport && SPORTS[G.fl.sport].up ? 3 : 0) + (G.p.gift === "engine" ? 3 : 0) - load + n("rest") * 7 - n("extra") * 5 - n("job") * 4 - n("film") * 1 - n("fans") * 1.5 - (snaps || 0) * (G.p.pos === "K" ? .05 : .13);
  G.en = clamp(Math.round((G.en + d) * 10) / 10, 8, 99);
}
function moraleWeek() { const R = G.rel, base = 46 + (R.fam - 50) * .12 + (R.fri - 50) * .1 + (R.tea - 50) * .08 + (R.par ? (R.par.v - 45) * .14 : 0) + (G.team && (varsity() ? isStarter() : true) ? 9 : -3) + (G.$.cash < 0 ? -8 : 0) + homeMood() + (G.en < 35 ? -7 : 0); G.mor = clamp(r1(G.mor + (base - G.mor) * .09), 0, 100); }
const morW = v => wordFor(v, [[85, "on top of the world"], [70, "happy"], [55, "in good spirits"], [42, "all right"], [28, "frustrated"], [0, "miserable"]]);
const enW = v => wordFor(v, [[82, "fresh"], [66, "in good shape"], [50, "a little tired"], [35, "worn down"], [0, "exhausted"]]);
const relW = v => wordFor(v, [[85, "excellent"], [70, "strong"], [55, "good"], [42, "fair"], [28, "strained"], [0, "poor"]]);
const fameW = v => wordFor(v, [[85, "a household name"], [68, "a national star"], [50, "well known around the country"], [34, "known in your sport"], [20, "a regional name"], [9, "a local name"], [0, "unknown"]]);

/* ---------- Injuries ---------- */
function hurtMe(inj, how) {
  G.p.inj = inj; G.p.dur++; const t = `${how || "You're hurt"}: ${injN(inj)}. ${inj.w > 20 ? "Your season is over, and it'll take most of a year to come back." : `Out about ${plural(inj.w, "week")}.`}`; G.mor = clamp(G.mor - (inj.w > 20 ? 20 : inj.w > 4 ? 9 : 4), 0, 100);
  if (inj.w > 20) { inj.sk.forEach(k => { G.p.a[k] = clamp(G.p.a[k] - ri(2, 5), 10, 99); }); tline(`${capF(inj.n)}. Out for the season.`); if (G.team) G.fl.bigInj = absW(); } return t;
}
function healWeek() {
  const j = G.p.inj; if (!j) { G.p.inj = null; return; } if (j.w <= 0) { G.p.inj = null; return; }
  j.w -= 1; if (G.plan.s.includes("rest") && j.w > 2 && chance(.16)) j.w -= 1; if (G.$.trainer && j.w > 2 && chance(.12)) j.w -= 1;
  if (j.w <= 0) { note(`You're cleared to play again after your ${j.n}.`); G.p.inj = null; G.mor = clamp(G.mor + 4, 0, 100); }
}
const onPS = () => !!(G.ct && G.ct.k === "ps");
const canPlay = () => !onPS() && !(G.p.inj && G.p.inj.w > 0 && !G.p.inj.play) && !(G.ed.inel > 0) && !(G.fl.susp > 0);
function practiceHurt() { const ph = phaseOf(); if (G.p.inj || ph === "off" && G.plan.e !== "hard") return; const r = { off: .0022, season: .0032, camp: .0062, spring: .0042 }[ph] * { light: .5, norm: 1, hard: 1.8 }[G.plan.e] * (G.en < 45 ? 1.9 : G.en < 60 ? 1.3 : 1) * (G.p.gift === "engine" ? .65 : 1); if (chance(r)) note(hurtMe(rollInjury(), "You went down in practice")); }

/* ---------- The week ---------- */
// Playing a week builds a queue: training, whatever life brings, the game, and what came of it. Each item
// is a scene (scenes.js) and the queue is saved, so you can stop anywhere and pick up in the same place.
function playWeek() {
  G.rep = []; G.pre = ""; G.last = null; G.b0 = {}; AKEYS.forEach(k => { G.b0[k] = G.p.a[k]; });
  G.plan.s = G.plan.s.map(s => SLOTS[s] && SLOTS[s][1]() ? s : "rest"); G.sn0 = 0;
  trainWeek(); lifeWeek(); practiceHurt(); if (G.p.age !== ageNow()) birthday();
  weekStart(); setDepth(); weekEvents();
  const sw = curSw(), x = sw ? myGame(sw) : null;
  if (x && !done(x) && (canPlay() || playable())) G.q.push(jvWeek() ? { k: "game", sw, jv: 1 } : { k: "game", sw });
  G.q.push({ k: "end" }); nextItem();
}
function nextItem() {
  for (let n = 0; n < 400; n++) {
    const c = G.cur = G.q.shift() || null; if (!c) return;
    if (c.k === "end") { endWeek(); continue; }
    const S = SCENE[c.k]; if (!S || (S.skip && S.skip(c))) continue; if (S.open) S.open(c); return;
  }
}
// The junior varsity plays the same schools, the day before. Its season ends after nine weeks, and then everyone dresses with the varsity
const jvWeek = () => inHS() && G.team && !varsity() && curSw() >= 1 && curSw() <= 9;
// A small injury leaves the choice to you
const playable = () => { const j = G.p.inj; return !!(j && !onPS() && j.w > 0 && j.w <= 2 && j.n !== "concussion" && !(G.ed.inel > 0) && !(G.fl.susp > 0)); };
function endWeek() {
  const sw = wkSw();
  if (G.s && sw && G.wk === calOf(G.s.div, sw)) {
    const x = G.team ? myGame(sw) : null, miss = x && !done(x); G.simMine = 1; simWeek(sw); G.simMine = 0;
    if (miss) { const w = winner(x), me = x[0] === G.team ? 0 : 1, a = x[2 + me], b = x[3 - me]; note(`${jvWeek() ? "The varsity" : "Without you, " + tName(G.team)} ${w === G.team ? "beat" : w ? "lost to" : "tied"} ${tName(x[1 - me])}, ${Math.max(a, b)} to ${Math.min(a, b)}.`); teamResult(w === G.team ? 1 : w ? -1 : 0); }
    afterWeek(sw); if (G.team && G.ss) seasonNews(sw); else if (G.s.champ && sw === lastSw(G.s.div)) { G.w.hist.push([G.s.y, G.s.div, G.s.champ, ""]); if (G.s.div === "PRO") setDraftOrder(); }
  }
  energyWeek(G.sn0); moraleWeek(); moneyWeek(); healWeek(); if (G.fl.susp > 0) G.fl.susp--; if (G.ed.inel > 0) G.ed.inel--; for (const k in G.dc.out) if (G.dc.out[k] <= absW()) delete G.dc.out[k];
  const busy = phaseOf() !== "off", st = coachStyle(); G.rel.co = clamp(r1(G.rel.co + (50 - G.rel.co) * .01 + (busy ? (G.plan.e === "hard" ? .3 : G.plan.e === "light" ? -.35 : 0) : 0) + (G.plan.s.includes("film") && G.team ? (st === "tact" ? .35 : .12) : 0)), 0, 100);
  if (G.team && busy) mateInjuries(); weekEnd();
  const up = []; for (const k in POS[G.p.pos].w) { const a = Math.round(G.b0[k] == null ? G.p.a[k] : G.b0[k]), b = Math.round(G.p.a[k]); if (b !== a) up.push([k, a, b]); }
  G.last = { y: G.y, w: G.wk, l: G.rep, up }; G.rep = []; G.b0 = null; nextWeek();
}
// What starters at your position average at your level
function startAvg() { const c = tm(G.team).cls, p = G.p.pos, l = Object.keys(WLD.T).filter(id => tm(id).cls === c); return Math.round(avg(l.map(id => avg(rosterOf(id, G.y)[p].slice(0, POS[p].slots).map(x => x.o))))); }
// The team's result, for your record and its mood
function teamResult(r) { if (!G.ss) return; const S = G.ss; if (inPro() && wkSw() > DIVCAL.PRO.n) { if (r > 0) S.pw = (S.pw || 0) + 1; else S.pl = (S.pl || 0) + 1; } else if (r > 0) S.w++; else if (r < 0) S.l++; else S.t++; G.mor = clamp(G.mor + (r > 0 ? 1.6 : r < 0 ? -1.4 : 0), 0, 100); }
const coachStyle = () => G.team ? coachOf(G.team, G.y).st : "";
// Injuries to the men ahead of you open the door
function mateInjuries() { depthNPC().slice(0, G.dc.i + 1).forEach(x => { if (chance(curSw() ? .024 : .006)) { const w = ri(1, 7); G.dc.out[x.id] = absW() + w; note(`${x.n}, ahead of you or beside you on the depth chart, is hurt and will miss about ${plural(w, "week")}.`.replace("ahead of you or beside you on the depth chart", G.dc.i === 0 ? "your backup" : isStarter() ? "who starts alongside you" : "who plays ahead of you")); } }); }
function nextWeek() { G.wk++; if (G.wk > 52) { G.wk = 1; newYear(); } weekOpen(); }
const ageNow = () => 14 + (G.y - G.p.y0) + (G.wk >= G.p.bw ? 1 : 0);
function birthday() { G.p.age = ageNow(); note(`Happy birthday. You're ${G.p.age}.`); if (G.p.age === 18 || G.p.age === 21 || G.p.age % 10 === 0) G.mor = clamp(G.mor + 4, 0, 100); }
function newYear() {
  if (inHS() || inCol()) G.yr++; G.y++; G.dc.out = {}; WLD.drf = null;
  if (G.team) { const a = coachOf(G.team, G.y - 1), b = coachOf(G.team, G.y); if (a.k !== b.k) coachChange(a, b); newSeason(); G.ss = newSS(); G.gl = []; setDepth(true); } else { G.s = null; G.ss = null; if (inPro()) newSeason(); }
}
function coachChange(a, b) {
  const c = G.cs[G.cs.length - 1], good = c && c.w > c.l + 2, d = POS[G.p.pos].side === "d", t = `Coach ${a.ln} ${good ? "has left for a bigger job" : "is out"}. ${b.n} is the new head coach, ${CSTY[b.st].n}${d ? (a.ds !== b.ds ? ` who brings ${artN(DSCH[b.ds].n.toLowerCase())} defense` : "") : a.os !== b.os ? ` who runs the ${offN(b.os)} offense` : ""}.`;
  G.q.push({ k: "msg", h: "A new coach", p: [t, "You'll have to earn his trust like everyone else."] }); G.rel.co = clamp(48 + (G.rel.co - 50) * .2 + G.fame * .08, 30, 72); G.fl.newCo = absW();
}
