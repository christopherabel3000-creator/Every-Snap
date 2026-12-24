// Every Snap: the world. High schools in your class, 670 colleges in 68 conferences (the 2026 alignment,
// slot for slot as in Friday to Sunday, so its names lists load here too) and the 32-team Sunday League.
// Schools, players and coaches are rebuilt from the world's seed; only results and pro rosters are saved.
"use strict";

let G = null;            // the career being played
let WLD = null;          // the built world (never saved)
let NM = { s: {}, c: {}, b: {}, l: {} };   // names you've chosen: schools, conferences, bowls, the league

/* ---------- Levels ---------- */
const HS_CLS = ["1A", "2A", "3A", "4A", "5A", "6A"];
const COL_CLS = ["P4", "G5", "FCS", "D2", "D3"];
const CLS_N = { P4: "power conference", G5: "FBS", FCS: "FCS", D2: "Division II", D3: "Division III", PRO: "pro" };
// The average rating of a starter at each level
const CLS_STR = { "1A": 36, "2A": 39, "3A": 42, "4A": 45, "5A": 48, "6A": 51, D3: 48, D2: 53, FCS: 58, G5: 63, P4: 69, PRO: 76 };
const COL_SIZES = { P4: [[17, 18, 16, 16], 1], G5: [[14, 10, 13, 10, 8, 14], 1], FCS: [[13, 13, 8, 6, 9, 8, 8, 10, 11, 10, 10, 12, 8], 2],
  D2: [[15, 14, 13, 12, 11, 10, 10, 10, 10, 10, 9, 9, 8, 8, 7, 3], 1], D3: [[12, 11, 10, 10, 10, 10, 9, 9, 9, 9, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 6, 6, 6], 1] };
const DIV_OF = { P4: "FBS", G5: "FBS", FCS: "FCS", D2: "D2", D3: "D3" };
const DIV_N = { FBS: "FBS", FCS: "FCS", D2: "Division II", D3: "Division III" };
const LEAGUE0 = { league: "Sunday League", bowl: "Sunday Bowl", A: "Atlantic", P: "Pacific" };
const leagueN = k => (NM.l && NM.l[k]) || LEAGUE0[k];
const bowlN = b => NM.b[b] || b;
const NAT_TROPHY = "Founders Trophy";

/* ---------- Building it ---------- */
const COL_FORM = {
  P4: [t => `${t} State`, t => `University of ${t}`, t => `${t} A&M`, t => `${t} Tech`],
  G5: [t => `${t} State`, t => `Central ${t}`, t => `Western ${t}`, t => `Eastern ${t}`, t => `${t} Tech`, t => `Northern ${t}`, t => `${t} University`],
  FCS: [t => `${t} State`, t => `Southern ${t}`, t => `${t} University`, t => `Northern ${t}`, t => `${t} A&M`, t => `${t} College`],
  D2: [t => `${t} State`, t => `${t} University`, t => `Western ${t}`, t => `${t} Tech`, t => `${t} College`, t => `${t} Christian`],
  D3: [t => `${t} College`, t => `${t} Wesleyan`, t => `${t} Christian`, t => `${t} State College`, t => `${t} University`]
};
function townFrom(g, used) {
  for (let i = 0; i < 60; i++) { const t = g.f() < .55 ? g.pick(TOWN_FIRST) + g.pick(TOWN_LAST) : g.pick(TOWNS); if (!used.has(t)) { used.add(t); return t; } }
  return "Union " + g.i(2, 99);
}
function buildWorld() {
  const seed = G.w.seed, T = {}, C = [], g = dice(seed + ":college"), towns = new Set(), names = new Set();
  let n = 0, ci = 0;
  const cn = g.shuffle(CONF_A.concat(CONF_A2));
  COL_CLS.forEach(cls => {
    const [sizes, ind] = COL_SIZES[cls];
    sizes.concat(ind ? [-ind] : []).forEach((size, k) => {
      const indep = size < 0, cnt = Math.abs(size);
      let conf = null;
      if (!indep) {
        let nm = cls === "P4" ? POWER_CONFS[k] : `${cn[ci % cn.length]} ${g.pick(CONF_B)}`;
        if (nm.length > 40) nm = `${cn[ci % cn.length]} League`;
        conf = { id: "k" + ci, n: nm, cls, ids: [], nopo: cls === "FCS" && k === 2 }; C.push(conf); ci++;
      }
      const used = new Set();
      for (let j = 0; j < cnt; j++) {
        const id = "c" + n++; let nm = "";
        for (let i = 0; i < 30 && (!nm || names.has(nm)); i++) nm = g.pick(COL_FORM[cls])(townFrom(g, towns));
        names.add(nm);
        const col = g.pick(SCHOOL_COLORS.filter(c => !used.has(c[2]))) || g.pick(SCHOOL_COLORS); used.add(col[2]);
        T[id] = { id, lv: "col", cls, div: DIV_OF[cls], conf: conf ? conf.id : "", t: nm, m: g.pick(MASCOTS), c: col[0], cn: col[1], p: clamp(Math.round(g.n(48, 19)), 5, 97) };
        if (conf) conf.ids.push(id);
      }
    });
  });
  // The Sunday League
  const pg = dice(seed + ":pros"), cities = pg.shuffle(PRO_CITIES), nicks = pg.shuffle(PRO_NICKS); let pn = 0, di = 0;
  ["A", "P"].forEach(cf => PRO_DIV_NAMES.forEach(dn => {
    const d = { id: "pd" + di++, cf, dn, cls: "PRO", ids: [] }; C.push(d); const used = new Set();
    for (let j = 0; j < 4; j++) {
      const id = "p" + pn, col = pg.pick(SCHOOL_COLORS.filter(c => !used.has(c[2]))) || pg.pick(SCHOOL_COLORS); used.add(col[2]);
      T[id] = { id, lv: "pro", cls: "PRO", div: "PRO", cf, conf: d.id, t: cities[pn], m: nicks[pn], c: col[0], cn: col[1], p: clamp(Math.round(pg.n(50, 18)), 5, 95), ix: pn };
      d.ids.push(id); pn++;
    }
  }));
  WLD = { T, C, CB: {}, ros: new Map(), str: new Map(), coach: new Map() };
  C.forEach(c => { WLD.CB[c.id] = c; });
  buildHS();
}
// Your state's schools in one class: eight districts of eight
const hsKey = () => `${G.w.seed}:hs:${G.hs.st}:${G.hs.cls}`;
function buildHS() {
  WLD.C = WLD.C.filter(c => c.cls !== "HS"); Object.keys(WLD.T).forEach(k => { if (k[0] === "h") delete WLD.T[k]; });
  if (!G.hs || !G.hs.cls) return;
  hsSchools(G.hs.cls).forEach(t => { WLD.T[t.id] = t; });
  for (let d = 0; d < 8; d++) { const c = { id: "hd" + d, n: `District ${d + 1}`, cls: "HS", ids: [] }; for (let j = 0; j < 8; j++) c.ids.push("h" + (d * 8 + j)); WLD.C.push(c); WLD.CB[c.id] = c; }
}
function hsSchools(cls) {
  const g = dice(`${G.w.seed}:hs:${G.hs.st}:${cls}`), towns = new Set(), out = [];
  for (let d = 0; d < 8; d++) {
    const used = new Set(), um = new Set();
    for (let j = 0; j < 8; j++) {
      const col = g.pick(SCHOOL_COLORS.filter(c => !used.has(c[2]))) || g.pick(SCHOOL_COLORS); used.add(col[2]);
      let m = g.pick(MASCOTS); while (um.has(m)) m = g.pick(MASCOTS); um.add(m);
      out.push({ id: "h" + (d * 8 + j), lv: "hs", cls, div: "HS", conf: "hd" + d, t: townFrom(g, towns), m, c: col[0], cn: col[1], p: clamp(Math.round(g.n(50, 19)), 5, 97) });
    }
  }
  return out;
}

/* ---------- Names ---------- */
const tm = id => WLD.T[id];
const nx = id => NM.s[id] || {};
const tName = id => nx(id).t || tm(id).t;                       // "Lakeshore State"
const tNick = id => nx(id).m || tm(id).m;                       // "Panthers"
const tFull = id => `${tName(id)} ${tNick(id)}`;
const tPres = id => nx(id).p != null ? nx(id).p : tm(id).p;
const tColor = id => { const k = nx(id).k, c = k && SCHOOL_COLORS.find(x => x[1] === k); return c ? c[0] : tm(id).c; };
const confN = cid => { const c = WLD.CB[cid]; if (!c) return "Independent"; if (c.cls === "PRO") return NM.c[cid] || `${leagueN(c.cf)} ${c.dn}`; return NM.c[cid] || c.n; };
const confOf = id => WLD.CB[tm(id).conf] || null;
const lvlName = cls => HS_CLS.includes(cls) ? `class ${cls}` : CLS_N[cls];

/* ---------- Strength ---------- */
// How good a team's starters are in a year. Proud programs recruit better, and every team rises and
// falls a little from year to year.
function teamStr(id, y) {
  const key = id + "|" + y, hit = WLD.str.get(key);
  if (hit != null) return hit;
  const t = tm(id); let v;
  if (t.lv === "pro") v = proStr(id);
  else {
    let nz = 0; for (let k = 0; k < 6; k++) nz += Math.pow(.68, k) * hn(`${G.w.seed}${id}${t.lv === "hs" ? hsKey() : ""}y${y - k}`);
    v = CLS_STR[t.cls] + (tPres(id) - 50) * (t.cls === "P4" ? .13 : .1) + nz * 1.55 + ((G.w.drift || {})[id] || 0);
  }
  WLD.str.set(key, v);
  return v;
}

/* ---------- Coaches ---------- */
const OSCH = {
  spread: { n: "Spread", pass: .5, d: "Spreads the field and reads defenders. Suits quick backs, slot receivers and mobile quarterbacks." },
  air: { n: "Air Raid", pass: .63, d: "Throws most of the time. Suits passers, receivers and linemen who pass block." },
  pro: { n: "Pro-style", pass: .5, d: "A bit of everything from under center and shotgun." },
  west: { n: "West Coast", pass: .55, d: "Short, timed throws. Suits accurate passers, route runners and tight ends." },
  power: { n: "Power run", pass: .37, d: "Runs downhill with extra blockers. Suits power backs, linemen and blocking tight ends." },
  option: { n: "Option", pass: .27, d: "The quarterback reads and runs. Few passes." }
};
// Its name in the middle of a sentence
const offN = os => os === "air" || os === "west" ? OSCH[os].n : OSCH[os].n.toLowerCase();
// How much an offense throws, as you'd say it. High schools run more, and the pros throw more
const throwT = (os, lv) => `They throw about ${numw(clamp(Math.round(clamp(OSCH[os].pass + (lv === "pro" ? .06 : lv === "hs" ? -.09 : -.02), .15, .75) * 10), 1, 9))} times in ten.`;
const DSCH = {
  zone: { n: "Zone", man: .28, bl: .18 }, man: { n: "Press man", man: .66, bl: .27 }, blitz: { n: "Attacking", man: .5, bl: .42 }, bend: { n: "Two-deep", man: .32, bl: .13 }
};
const CSTY = {
  players: { n: "a players' coach", d: "Trust comes easily and mistakes are forgiven." },
  hard: { n: "a taskmaster", d: "Hard practices, hard words. Trust is slow, but his players improve." },
  teach: { n: "a teacher", d: "Patient with young players and big on details." },
  tact: { n: "a tactician", d: "Lives in the film room and rewards players who do too." }
};
function coachOf(id, y) {
  const key = id + "|" + y, hit = WLD.coach.get(key); if (hit) return hit;
  const t = tm(id), base = `${G.w.seed}${t.lv === "hs" ? hsKey() : ""}${id}hc`; let yr = 2012 + hash(base) % 6, k = 0;
  for (; k < 40; k++) { const len = 2 + hash(base + k + "len") % (t.lv === "hs" ? 9 : 7); if (yr + len > y) break; yr += len; }
  const g = dice(base + k + "who");
  const os = t.lv === "pro" ? ["spread", "pro", "west", "west", "power", "pro"] : t.lv === "hs" ? ["spread", "spread", "power", "option", "pro", "air", "power"] : ["spread", "spread", "air", "pro", "west", "power", "option"];
  const c = { n: `${g.pick(COACH_FIRST)} ${g.pick(LAST_NAMES)}`, ln: "", st: g.pick(Object.keys(CSTY)), os: g.pick(os), ds: g.pick(Object.keys(DSCH)), since: yr, k,
    dev: clamp(Math.round(g.n(t.lv === "hs" ? 50 : t.lv === "pro" ? 66 : 58, 11) + (tPres(id) - 50) * .1), 25, 95), pc: `${g.pick(COACH_FIRST)} ${g.pick(LAST_NAMES)}` };
  c.ln = c.n.split(" ").pop();
  WLD.coach.set(key, c); return c;
}

/* ---------- Players on other teams, and your teammates ---------- */
// Each spot on a high school or college depth chart is a chain of players, one after another, so the
// same names stay with a team for their whole time there and get better as they get older.
const CHAIN = { QB: 3, RB: 3, WR: 5, TE: 2, OT: 4, IOL: 5, DE: 4, DT: 4, LB: 4, CB: 4, S: 3, K: 1 };
const HSADJ = [-11, -6.5, -1.5, 3.5], COLADJ = [-7.5, -3.5, -.5, 2, 3.5];
const TALSD = { hs: 6, col: 5.2 };
const personName = key => `${FIRST_NAMES[hash(key + "f") % FIRST_NAMES.length]} ${LAST_NAMES[hash(key + "l") % LAST_NAMES.length]}`;
const lastN = n => { const w = n.split(" "); return w.slice(1).join(" ") || n; };
function rosterOf(id, y) {
  const key = id + "|" + y, hit = WLD.ros.get(key); if (hit) return hit;
  const t = tm(id), out = {};
  if (t.lv === "pro") {
    PKEYS.forEach(p => { out[p] = []; });
    G.w.pro[t.ix].forEach(r => out[PKEYS[r[2]]].push({ id: "x" + r[8], n: proPName(r), p: PKEYS[r[2]], o: r[3], s: r[9], age: r[4], exp: r[5], r }));
  } else {
    const st = teamStr(id, y) + (t.lv === "hs" ? -1.6 : -2.6), base = `${G.w.seed}${t.lv === "hs" ? hsKey() : ""}${id}`, hs = t.lv === "hs", full = hs ? 4 : 5;
    PKEYS.forEach(p => {
      const list = [];
      for (let k = 0; k < CHAIN[p]; k++) {
        const b = `${base}${p}${k}.`; let s = 2018 + hash(b + "o") % full, i = 0, len = 0, c0 = 0;
        for (; i < 60; i++) { const r = hash(b + i + "n") % 10; c0 = hs ? 0 : r < 6 ? 0 : r < 8 ? 1 : 2; len = full - c0 - (hs || r % 3 ? 0 : 1); if (s + len > y) break; s += len; }
        let pid = b + s, cl = c0 + y - s;
        if (G.w.gone && G.w.gone[pid] != null && G.w.gone[pid] <= y) { pid += "b"; cl = Math.max(0, cl - 2); }
        let tal = hn(pid + "t") * TALSD[t.lv]; if (tal > 6) tal += (tal - 6) * .35;
        list.push({ id: pid, n: personName(pid), p, o: Math.round(clamp(st + tal + (hs ? HSADJ : COLADJ)[clamp(cl, 0, full - 1)], 12, 97)), s: hash(pid + "s") % STYLES[p].length, cl: cl + 1 });
      }
      out[p] = list;
    });
    const rv = G.rv; if (rv && rv.t === id && rv.lv === t.lv) out[rv.p].push({ id: rv.id, n: rv.n, p: rv.p, o: rvO(y), s: rv.s, cl: clamp(y - rv.y0 + 1 - (hs ? 0 : 4), 1, 5) });
  }
  PKEYS.forEach(p => out[p].sort((a, b) => b.o - a.o || (a.id < b.id ? -1 : 1)));
  if (WLD.ros.size > 900) WLD.ros.clear();
  WLD.ros.set(key, out); return out;
}

/* ---------- The pros: real careers that are saved ---------- */
// A pro: [first, last, position, overall, age, seasons, college, contract years left, id, style, career honors]
const PROQ = { QB: 2, RB: 3, WR: 5, TE: 2, OT: 3, IOL: 4, DE: 4, DT: 4, LB: 4, CB: 4, S: 3, K: 1 };
const proPName = r => `${FIRST_NAMES[r[0]]} ${LAST_NAMES[r[1]]}`;
const PEAK = { QB: 32, RB: 26, WR: 28, TE: 28, OT: 30, IOL: 30, DE: 29, DT: 29, LB: 28, CB: 28, S: 29, K: 34 };
function newPros() {
  const g = dice(G.w.seed + ":prolist"); G.w.pid = 1; const cols = Object.keys(WLD.T).filter(k => ["P4", "G5", "FCS"].includes(tm(k).cls));
  G.w.pro = [];
  for (let t = 0; t < 32; t++) {
    const q = g.n(0, 1.3), list = [];
    PKEYS.forEach((p, pi) => { for (let k = 0; k < PROQ[p]; k++) {
      const s = POS[p].slots, o = 76 + q + (k < s ? g.n(1.2, 5.6) : g.n(-6.5 - (k - s) * 1.6, 3)), pk = PEAK[p];
      const age = clamp(Math.round(g.n(pk - 1.8, 3)), 21, pk + 7);
      list.push([g.i(0, FIRST_NAMES.length - 1), g.i(0, LAST_NAMES.length - 1), pi, Math.round(clamp(o, 58, 97)), age, clamp(age - 22, 0, 16), +g.pick(cols).slice(1), g.i(1, 4), G.w.pid++, g.i(0, STYLES[p].length - 1)]);
    } });
    G.w.pro.push(list);
  }
}
function proStr(id) {
  const by = {}; G.w.pro[tm(id).ix].forEach(r => { (by[r[2]] = by[r[2]] || []).push(r[3]); });
  let s = 0, n = 0; PKEYS.forEach((p, i) => { const l = (by[i] || []).sort((a, b) => b - a), w = p === "QB" ? 4 : p === "K" ? .5 : 1; for (let k = 0; k < POS[p].slots; k++) { s += (l[k] == null ? 62 : l[k]) * w; n += w; } });
  return s / n + (coachOf(id, G.y).dev - 66) * .045;
}
const posAge = (p, a) => a <= PEAK[p] - 6 ? 1.7 : a <= PEAK[p] - 3 ? 1 : a <= PEAK[p] ? .3 : a <= PEAK[p] + 2 ? -1 : a <= PEAK[p] + 5 ? -2.1 : -3.2;
// A year passes in the league: age, retirement, the draft (rookies come from real college rosters),
// free agency. skipDraft: the names already drafted in the draft you were in.
function proYear(rooks) {
  const P = G.w.pro, y = G.y, news = [];
  const pool = [];
  P.forEach((list, t) => {
    P[t] = list.filter(r => {
      const p = PKEYS[r[2]]; r[4]++; r[5]++; r[7]--;
      r[3] = Math.round(clamp(r[3] + posAge(p, r[4]) + gauss(0, 1.9) + (r[4] < 25 && r[3] < 74 ? .8 : 0), 50, 98));
      const old = r[4] - PEAK[p]; if (old > 2 && chance(clamp(.1 * (old - 2) + (72 - r[3]) * .04, 0, .95))) { if (r[3] >= 84 || (r[10] || 0) > 1) news.push(`${proPName(r)} (${posN(p)}, ${tNick("p" + t)}) retires after ${plural(r[5], "season")}.`); return false; }
      if (r[3] < 60 && r[5] > 1) return false;
      if (r[7] <= 0) { if (chance(.55)) { r[7] = ri(1, 4); return true; } pool.push([r, t]); return false; }
      return true;
    });
  });
  // Rookies
  const cls = rooks || draftClass(), order = draftOrder(); let k = 0;
  for (let rd = 1; rd <= 7; rd++) for (let i = 0; i < 32; i++) {
    const c = cls[k++]; if (!c) break; if (c.skip) continue; const t = order[i];
    if (c.id && c.cl < 5) G.w.gone[c.id] = y + 1;
    if (G.rv && c.id === G.rv.id) { G.rv.pid = G.w.pid; G.rv.lv = "pro"; G.rv.t = "p" + t; G.rv.pk = k; }
    P[t].push([c.f, c.l, PKEYS.indexOf(c.p), clamp(c.o, 55, 90), 22 + (c.cl > 4 ? 1 : 0), 0, +c.col.slice(1), 4, G.w.pid++, c.s]);
  }
  // Free agents go where there's room, then every team fills or trims to size
  const cnt = (t, pi) => P[t].filter(r => r[2] === pi).length;
  pool.sort((a, b) => b[0][3] - a[0][3]).forEach(([r, from]) => {
    const opts = []; for (let t = 0; t < 32; t++) { const q = PROQ[PKEYS[r[2]]], top = P[t].filter(x => x[2] === r[2]).sort((a, b) => b[3] - a[3])[POS[PKEYS[r[2]]].slots - 1]; const w = (cnt(t, r[2]) < q ? 2 : .2) + (!top || top[3] < r[3] ? 3 : 0) + (t === from ? 1 : 0); opts.push([t, w]); }
    if (r[3] >= 62) { r[7] = ri(1, 4); const t = wpick(opts); P[t].push(r); if (r[3] >= 86 && t !== from) news.push(`${proPName(r)}, ${posN(PKEYS[r[2]])}, leaves the ${tNick("p" + from)} for the ${tNick("p" + t)}.`); }
  });
  for (let t = 0; t < 32; t++) PKEYS.forEach((p, pi) => {
    let l = P[t].filter(r => r[2] === pi).sort((a, b) => b[3] - a[3]); const q = PROQ[p];
    while (l.length < q) { const r = [ri(0, FIRST_NAMES.length - 1), ri(0, LAST_NAMES.length - 1), pi, ri(63, 69), ri(23, 28), ri(1, 4), +pick(WLD.C.filter(c => c.cls === "G5"))["ids"][0].slice(1), 1, G.w.pid++, ri(0, STYLES[p].length - 1)]; P[t].push(r); l.push(r); }
    if (l.length > q) { const cut = new Set(l.slice(q).map(r => r[8])); P[t] = P[t].filter(r => !cut.has(r[8])); }
  });
  // The league's level holds steady over the years, position by position
  PKEYS.forEach((p, pi) => {
    const top = []; P.forEach(l => l.filter(r => r[2] === pi).sort((a, b) => b[3] - a[3]).slice(0, POS[p].slots).forEach(r => top.push(r[3])));
    const off = (avg(top) - 77.4) * .8; if (Math.abs(off) > .15) P.forEach(l => l.forEach(r => { if (r[2] === pi) r[3] = clamp(Math.round(r[3] - off + (rnd() - .5) * .8), 50, 98); }));
  });
  for (const k in G.w.gone) if (G.w.gone[k] < y - 4) delete G.w.gone[k];
  WLD.str.clear(); WLD.ros.clear(); WLD.drf = null;
  return news;
}
// This spring's draft prospects: the best players leaving every college, by what they'd be in the pros
const LVL_CUT = { P4: 0, G5: 3, FCS: 6, D2: 9, D3: 11 };
function draftClass() {
  if (WLD.drf && WLD.drf.y === G.y) return WLD.drf.l;
  const out = [];
  Object.keys(WLD.T).forEach(id => { const t = tm(id); if (t.lv !== "col") return; const r = rosterOf(id, G.y), cut = LVL_CUT[t.cls];
    PKEYS.forEach(p => r[p].slice(0, POS[p].slots + 1).forEach(pl => {
      const g = pl.o - cut; if (pl.cl < 3 || g < 60) return;
      const last = pl.cl >= 5 || h01(pl.id + "last" + G.y) < (g >= 78 ? .85 : g >= 73 ? .5 : g >= 69 ? .2 : pl.cl >= 4 ? .3 : .03);
      if (last) out.push({ id: pl.id, n: pl.n, f: hash(pl.id + "f") % FIRST_NAMES.length, l: hash(pl.id + "l") % LAST_NAMES.length, p, col: id, cl: pl.cl, s: pl.s, o: Math.round(clamp(61 + (g - 62) * .6 + hn(pl.id + "pro") * 2.6, 52, 86)), g: g + hn(pl.id + "dr") * 1.6 + POSV[p] });
    })); });
  out.sort((a, b) => b.g - a.g);
  WLD.drf = { y: G.y, l: out.slice(0, 340) };
  return WLD.drf.l;
}
const POSV = { QB: 4, OT: 1.5, DE: 1.5, WR: .8, CB: .8, DT: 0, IOL: -.8, LB: -.6, S: -.6, TE: -1, RB: -1, K: -14 };
// Worst record first, playoff teams last
function draftOrder() {
  const S = G.lastPro; if (S && S.length === 32) return S.slice();
  return Array.from({ length: 32 }, (_, i) => i).sort((a, b) => teamStr("p" + a, G.y) - teamStr("p" + b, G.y) + hn("do" + G.y + a) - hn("do" + G.y + b));
}
