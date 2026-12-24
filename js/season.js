// Every Snap: the season around you. Schedules, every other game in your division, standings, polls,
// playoffs and bowls, with each level's real shape.
"use strict";

// G.s = { y, div, n: regular weeks, wk: [[game, ...], ...] by week (1 is the first), po: playoffs, champ }
// A game: [home, away, home score, away score, flags, overtimes]. Flags: c conference, n neutral,
// p playoff, t the championship, k a conference championship, b bowl. Scores are null until it's played.
const DIVCAL = {
  HS: { n: 10, gp: 10, start: 8, field: 16 },
  FBS: { n: 13, gp: 12, start: 10, field: 12 }, FCS: { n: 13, gp: 12, start: 9, field: 24 },
  D2: { n: 11, gp: 11, start: 10, field: 32 }, D3: { n: 11, gp: 10, start: 10, field: 40 },
  PRO: { n: 18, gp: 17, start: 11, field: 14 }
};
// Calendar week (1 is the first week of July) of each week of the season, playoffs included
const POSTCAL = { HS: [18, 19, 20, 21], FBS: [23, 25, 27, 28, 29], FCS: [22, 23, 24, 25, 27], D2: [21, 22, 23, 24, 25], D3: [21, 22, 23, 24, 25, 27], PRO: [29, 30, 31, 33] };
const calOf = (div, sw) => sw <= DIVCAL[div].n ? DIVCAL[div].start + sw - 1 : POSTCAL[div][sw - DIVCAL[div].n - 1];
function swAt(div, w) { const D = DIVCAL[div]; if (w >= D.start && w < D.start + D.n) return w - D.start + 1; const i = POSTCAL[div].indexOf(w); return i < 0 ? 0 : D.n + 1 + i; }
const lastSw = div => DIVCAL[div].n + POSTCAL[div].length;
const divIds = div => Object.keys(WLD.T).filter(id => tm(id).div === div);
const roundNames = div => ({
  HS: ["First round", "Quarterfinals", "Semifinals", "State championship"],
  FBS: ["Conference championships", "College Football Playoff first round and bowls", "Playoff quarterfinals and bowls", "Playoff semifinals", "National championship"],
  FCS: ["First round", "Second round", "Quarterfinals", "Semifinals", "National championship"], D2: ["First round", "Second round", "Quarterfinals", "Semifinals", "National championship"],
  D3: ["First round", "Second round", "Third round", "Quarterfinals", "Semifinals", "National championship"],
  PRO: ["Wild-card round", "Divisional round", "Conference championships", leagueN("bowl")]
}[div]);
const swName = (div, sw) => sw <= DIVCAL[div].n ? `Week ${sw}` : roundNames(div)[sw - DIVCAL[div].n - 1];

/* ---------- Making a schedule ---------- */
const mkG = (h, a, f) => [h, a, null, null, f || "", 0];
function rounds(ids, g) {
  // Circle method: every pair once. An odd conference has one team off each round.
  const l = g.shuffle(ids); if (l.length % 2) l.push(null); const n = l.length, out = [];
  for (let r = 0; r < n - 1; r++) { const wk = []; for (let i = 0; i < n / 2; i++) { const a = l[i], b = l[n - 1 - i]; if (a && b) wk.push(g.f() < .5 ? [a, b] : [b, a]); } out.push(wk); l.splice(1, 0, l.pop()); }
  return g.shuffle(out);
}
// Everyone hosts about half of their league games, and nobody spends two months on the road. Flips a host
// wherever that evens things out for the two teams together. In the pros, a flip never changes how many
// games a team hosts: division rivals swap both meetings, and other games move only from a 9 to an 8.
function evenHosts(wk, g, pro) {
  const N = wk.length, loc = {}, at = id => loc[id] || (loc[id] = { l: new Int8Array(N), c: new Int8Array(N) }), list = [], home = {}, own = tm(wk[N - 1][0][0]).div;
  wk.forEach((l, w) => l.forEach(x => { at(x[0]).l[w] = 1; at(x[1]).l[w] = -1; home[x[0]] = (home[x[0]] || 0) + 1; home[x[1]] = home[x[1]] || 0; const c = x[4].includes("c"); if (c) at(x[0]).c[w] = at(x[1]).c[w] = 1; if (tm(x[1]).div === own) list.push({ x, w, c }); }));
  const cost = id => { const o = loc[id]; let d = 0, n = 0, run = 0, last = 0, c = 0, h = 0, gm = 0; for (let w = 0; w < N; w++) { const v = o.l[w]; if (!v) continue; gm++; if (v > 0) h++; if (o.c[w]) { d += v; n++; } run = v === last ? run + 1 : 1; last = v; if (run > 2) c += run - 2; } if (pro) return c; const off = Math.max(0, Math.abs(d) - n % 2) / 2, out = Math.max(0, gm * .4 - h, h - gm * .66); return c + off * off * 5 + out * out * 4; };
  const flip = o => { const [h, a] = o.x; loc[h].l[o.w] = -1; loc[a].l[o.w] = 1; o.x[0] = a; o.x[1] = h; home[h]--; home[a]++; };
  for (let t = 0; t < 14; t++) {
    let ch = 0;
    g.shuffle(list).forEach(o => {
      const [h, a] = o.x, two = pro && o.c ? list.find(q => q !== o && q.c && q.x[0] === a && q.x[1] === h) : null;
      if (pro && (o.c ? !two : home[h] !== 9 || home[a] !== 8)) return;
      const was = cost(h) + cost(a); flip(o); if (two) flip(two); const now = cost(h) + cost(a);
      if (now < was) ch++; else if (!(now === was && o.c && t < 10 && g.f() < .4)) { flip(o); if (two) flip(two); }
    });
    if (!ch && t > 5) break;
  }
  return wk;
}
function hsSchedule(g) {
  const wk = Array.from({ length: 10 }, () => []);
  // Three weeks against other districts, then the district
  const perm = Array.from({ length: 8 }, () => g.shuffle([0, 1, 2, 3, 4, 5, 6, 7]));
  for (let w = 1; w <= 3; w++) for (let d = 0; d < 8; d++) { const e = d ^ w; if (e < d) continue; for (let i = 0; i < 8; i++) { const a = "h" + (d * 8 + perm[d][i]), b = "h" + (e * 8 + perm[e][(i + w) % 8]); wk[w - 1].push(i % 2 ? mkG(a, b) : mkG(b, a)); } }
  WLD.C.filter(c => c.cls === "HS").forEach(c => rounds(c.ids, g).forEach((r, i) => r.forEach(([h, a]) => wk[3 + i].push(mkG(h, a, "c")))));
  return evenHosts(wk, g);
}
const CONFG = { P4: 9, G5: 8, FCS: 8, D2: 9, D3: 8 };
function colSchedule(div, g) {
  const D = DIVCAL[div], N = D.n, ids = divIds(div), wk = Array.from({ length: N }, () => []), busy = {}, met = new Set(), cnt = {};
  ids.forEach(id => { busy[id] = new Array(N).fill(0); cnt[id] = 0; });
  const put = (w, h, a, f) => { wk[w].push(mkG(h, a, f)); [h, a].forEach(x => { if (busy[x]) { busy[x][w] = 1; cnt[x]++; } }); met.add(h < a ? h + a : a + h); };
  WLD.C.filter(c => c.ids.length && c.cls !== "HS" && c.cls !== "PRO" && DIV_OF[c.cls] === div).forEach(c => {
    const rs = rounds(c.ids, g), k = Math.min(rs.length, CONFG[c.cls] + (c.ids.length % 2)), slack = N - D.gp, weeks = [];
    // One open week in the middle of the conference season, where the calendar has room
    const skip = slack && k + 1 <= N ? N - 2 - g.i(0, Math.min(5, k - 2)) : -1;
    for (let w = N - 1; weeks.length < k && w >= 0; w--) if (w !== skip) weeks.push(w);
    rs.slice(0, k).forEach((r, i) => r.forEach(([h, a]) => { if (cnt[h] < D.gp && cnt[a] < D.gp) put(weeks[i], h, a, "c"); }));
  });
  // Everyone else's open weeks: games outside the conference, and now and then a smaller school on a paid trip
  const low = { FBS: "FCS", FCS: "D2", D2: "D3", D3: "D3" }[div], lows = divIds(low);
  for (let w = 0; w < N; w++) {
    const need = id => D.gp - cnt[id], freeLeft = id => { let k = 0; for (let x = w; x < N; x++) if (!busy[id][x]) k++; return k; };
    const lowUsed = new Set();
    let pool = g.shuffle(ids.filter(id => !busy[id][w] && need(id) > 0));
    pool.sort((a, b) => (freeLeft(a) - need(a)) - (freeLeft(b) - need(b)));
    while (pool.length) {
      const a = pool.shift(), must = freeLeft(a) <= need(a);
      if (!must && g.f() < .45) continue;
      const j = pool.findIndex(b => tm(b).conf !== tm(a).conf && !met.has(a < b ? a + b : b + a) || (tm(a).conf === "" && tm(b).conf === "" && !met.has(a < b ? a + b : b + a)));
      const paid = div !== "D3" && tm(a).cls !== "D2" && g.f() < .16;
      if (j >= 0 && !paid) { const b = pool.splice(j, 1)[0]; tPres(a) + (tm(a).cls === "P4" ? 30 : 0) + g.i(0, 40) > tPres(b) + (tm(b).cls === "P4" ? 30 : 0) + g.i(0, 40) ? put(w, a, b) : put(w, b, a); }
      else if (must || paid) { let b; do b = g.pick(lows); while (b === a || lowUsed.has(b) || (busy[b] && busy[b][w])); lowUsed.add(b); put(w, a, b); }
    }
  }
  return evenHosts(wk, g);
}
function proSchedule(y, places, g) {
  const D = WLD.C.filter(c => c.cls === "PRO"), games = [], key = new Set();
  const add = (h, a, k) => { const q = h < a ? h + "|" + a : a + "|" + h; if (k !== "c" && key.has(q)) return; key.add(q); games.push([h, a, k]); };
  const at = (d, p) => D[d].ids.slice().sort((x, z) => (places[x] || 9) - (places[z] || 9) || (x < z ? -1 : 1))[p - 1];
  D.forEach(d => d.ids.forEach(a => d.ids.forEach(b => { if (a !== b) add(a, b, "c"); })));
  const intra = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]][y % 3];
  [0, 4].forEach(off => intra.forEach(([i, j]) => D[off + i].ids.forEach((a, ka) => D[off + j].ids.forEach((b, kb) => (ka + kb + y) % 2 ? add(a, b, "f") : add(b, a, "f")))));
  for (let i = 0; i < 4; i++) D[i].ids.forEach((a, ka) => D[4 + (i + y) % 4].ids.forEach((b, kb) => (ka + kb + y) % 2 ? add(a, b, "x") : add(b, a, "x")));
  [0, 4].forEach(off => { for (let i = 0; i < 4; i++) { const pr = intra.find(x => x.includes(i)), o = pr[0] === i ? pr[1] : pr[0]; for (let j = i + 1; j < 4; j++) if (j !== o) for (let p = 1; p <= 4; p++) { const a = at(off + i, p), b = at(off + j, p); (p + y + i) % 2 ? add(a, b, "f") : add(b, a, "f"); } } });
  for (let i = 0; i < 4; i++) { const j = 4 + (i + y + 2) % 4; for (let p = 1; p <= 4; p++) { const a = at(i, p), b = at(j, p); y % 2 ? add(b, a, "x") : add(a, b, "x"); } }
  const home = {}; games.forEach(x => { home[x[0]] = (home[x[0]] || 0) + 1; home[x[1]] = home[x[1]] || 0; });
  for (let i = 0; i < 300; i++) { const x = games.find(v => v[2] !== "c" && home[v[0]] > 9 && home[v[1]] < 9) || games.find(v => v[2] !== "c" && home[v[0]] > 8 && home[v[1]] < 8); if (!x) break; home[x[0]]--; home[x[1]]++; [x[0], x[1]] = [x[1], x[0]]; }
  const ids = divIds("PRO"), BY = [0, 0, 0, 0, 2, 4, 4, 4, 2, 4, 4, 4, 2, 2, 0, 0, 0, 0];
  for (let tr = 0; tr < 600; tr++) {
    const ord = g.shuffle(ids), bye = {}; let k = 0; BY.forEach((c, w) => { for (let i = 0; i < c; i++) bye[ord[k++]] = w; });
    const left = {}; ids.forEach(id => { left[id] = new Set(); }); games.forEach((x, i) => { left[x[0]].add(i); left[x[1]].add(i); });
    const wk = Array.from({ length: 18 }, () => []); let ok = true;
    const take = (w, i) => { const x = games[i]; wk[w].push(mkG(x[0], x[1], x[2] === "x" ? "" : x[2] === "c" ? "cf" : "f")); left[x[0]].delete(i); left[x[1]].delete(i); };
    // The last week is all division games
    D.forEach(d => { const [a, b, c, e] = g.shuffle(d.ids); [[a, b], [c, e]].forEach(([u, v]) => { const i = [...left[u]].find(q => left[v].has(q)); take(17, i); }); });
    for (let w = 0; w < 17 && ok; w++) {
      const on = new Set(ids.filter(id => bye[id] !== w)), sol = [];
      let steps = 0;
      const go = () => {
        if (!on.size) return true; if (++steps > 260) return false;
        let best = null, bl = null;
        for (const id of on) { const l = []; for (const i of left[id]) { const o = games[i][0] === id ? games[i][1] : games[i][0]; if (on.has(o)) l.push([i, o, left[o].size]); } if (!best || l.length < bl.length) { best = id; bl = l; if (l.length < 2) break; } }
        if (!bl.length) return false;
        for (const [i, o] of g.shuffle(bl).sort((p, q) => q[2] - p[2])) { on.delete(best); on.delete(o); sol.push(i); if (go()) return true; sol.pop(); on.add(best); on.add(o); if (steps > 260) return false; }
        return false;
      };
      if (go()) sol.forEach(i => take(w, i)); else ok = false;
    }
    if (ok) return evenHosts(wk, g, 1);
  }
  throw new Error("no pro schedule");
}
function newSeason() {
  const div = G.team ? tm(G.team).div : "PRO", g = dice(`${G.w.seed}:sch:${G.y}:${div}`);
  const wk = div === "HS" ? hsSchedule(g) : div === "PRO" ? proSchedule(G.y, G.places || {}, g) : colSchedule(div, g);
  G.s = { y: G.y, div, wk, po: null, champ: null };
}

/* ---------- Other teams' games ---------- */
// Points for a game nobody watches: drives that end in touchdowns or field goals, from both teams' strength
const QS = { HS: { t: 44, k: 1.65, hfa: 2.4, fg: .06, n: 11 }, FBS: { t: 53, k: 1.8, hfa: 2.8, fg: .17, n: 12 }, FCS: { t: 51, k: 1.75, hfa: 2.8, fg: .15, n: 12 }, D2: { t: 51, k: 1.7, hfa: 2.6, fg: .12, n: 12 }, D3: { t: 51, k: 1.7, hfa: 2.4, fg: .1, n: 12 }, PRO: { t: 46.5, k: 2.2, hfa: 2.2, fg: .25, n: 11 } };
function quickGame(div, h, a, neutral, playoff) {
  const q = QS[div], m = (teamStr(h, G.y) - teamStr(a, G.y)) * q.k + (neutral ? 0 : q.hfa), sc = mu => {
    const x = Math.max(2.5, mu), pt = x * (1 - q.fg) / 6.95 / q.n, pf = x * q.fg / 3 / q.n; let s = 0;
    for (let i = 0; i < q.n; i++) { const r = rnd(); if (r < pt) s += q.fg < .1 ? wpick([[7, 62], [6, 26], [8, 12]]) : wpick([[7, 90], [6, 5], [8, 5]]); else if (r < pt + pf) s += 3; } return s; };
  // A mismatch stops growing: benches empty
  const mm = Math.sign(m) * (Math.abs(m) > 24 ? 24 + (Math.abs(m) - 24) * .5 : Math.abs(m));
  let H = sc((q.t + mm) / 2), A = sc((q.t - mm) / 2), ot = 0;
  if (H === A) {
    if (div === "PRO" && !playoff && chance(.045)) return [H, A, 1];
    ot = chance(.75) ? 1 : chance(.7) ? 2 : 3; const w = chance(lgs(mm / 9)), p = wpick([[3, 40], [6, 32], [7, 20], [8, 8]]), base = div === "PRO" ? 0 : pick([0, 0, 3, 7]);
    H += base; A += base; if (w) H += p; else A += p;
  }
  return [H, A, ot];
}
const meIn = x => x[0] === G.team || x[1] === G.team;
function simWeek(sw) {
  const wk = G.s.wk[sw - 1]; if (!wk) return;
  wk.forEach(x => { if (x[2] != null || (meIn(x) && !G.simMine)) return; const [h, a, ot] = quickGame(G.s.div, x[0], x[1], x[4].includes("n"), x[4].includes("p")); x[2] = h; x[3] = a; x[5] = ot; });
}
const myGame = sw => (G.s && G.s.wk[sw - 1] || []).find(meIn) || null;
const done = x => x[2] != null;
const winner = x => x[2] > x[3] ? x[0] : x[3] > x[2] ? x[1] : null;

/* ---------- Standings and polls ---------- */
// { id: { w, l, t, cw, cl, ct (conference), dw, dl, pf, pa } }
function records(upto) {
  const R = {}, S = G.s, reg = DIVCAL[S.div].n, get = id => R[id] || (R[id] = { w: 0, l: 0, t: 0, cw: 0, cl: 0, ct: 0, dw: 0, dl: 0, pf: 0, pa: 0, beat: [], lost: [] });
  S.wk.slice(0, upto || S.wk.length).forEach((wk, i) => wk.forEach(x => {
    if (!done(x)) { get(x[0]); get(x[1]); return; } const h = get(x[0]), a = get(x[1]);
    // The pros' playoffs don't count in the record
    if (S.div === "PRO" && i >= reg) return;
    h.pf += x[2]; h.pa += x[3]; a.pf += x[3]; a.pa += x[2];
    const c = S.div === "PRO" ? x[4].includes("f") : x[4].includes("c"), d = S.div === "PRO" && x[4].includes("c");
    if (x[2] === x[3]) { h.t++; a.t++; if (c) { h.ct++; a.ct++; } return; }
    const [W, L, wi, li] = x[2] > x[3] ? [h, a, x[0], x[1]] : [a, h, x[1], x[0]];
    W.w++; L.l++; W.beat.push(li); L.lost.push(wi); if (c) { W.cw++; L.cl++; } if (d) { W.dw++; L.dl++; }
  }));
  return R;
}
const recText = r => r ? `${r.w} and ${r.l}${r.t ? ` and ${r.t}` : ""}` : "0 and 0";
const pct = (w, l, t) => w + l + (t || 0) ? (w + (t || 0) / 2) / (w + l + (t || 0)) : .5;
// Order of a conference, district or division
function standings(cid, upto) {
  const R = records(Math.min(upto || 99, DIVCAL[G.s.div].n)), c = WLD.CB[cid], z = { w: 0, l: 0, t: 0, cw: 0, cl: 0, ct: 0, dw: 0, dl: 0, pf: 0, pa: 0, beat: [], lost: [] }, r = id => R[id] || z, pro = G.s.div === "PRO";
  const h2h = (a, b) => r(a).beat.filter(x => x === b).length - r(b).beat.filter(x => x === a).length;
  return c.ids.slice().sort((a, b) => (pro ? pct(r(b).w, r(b).l, r(b).t) - pct(r(a).w, r(a).l, r(a).t) || h2h(b, a) || pct(r(b).dw, r(b).dl) - pct(r(a).dw, r(a).dl) || pct(r(b).cw, r(b).cl, r(b).ct) - pct(r(a).cw, r(a).cl, r(a).ct)
    : pct(r(b).cw, r(b).cl) - pct(r(a).cw, r(a).cl) || h2h(b, a) || pct(r(b).w, r(b).l) - pct(r(a).w, r(a).l)) || (r(b).pf - r(b).pa) - (r(a).pf - r(a).pa) || (h01(a + G.y) - h01(b + G.y))).map(id => ({ id, r: r(id) }));
}
// Every team in the division, best first: results against the schedule, with last year's reputation
// fading as games are played
function ranking(upto) {
  const S = G.s, key = `${S.y}|${S.div}|${upto || 99}|${S.wk.reduce((n, w) => n + w.filter(done).length, 0)}`;
  if (WLD.rk && WLD.rk.key === key) return WLD.rk.l;
  const ids = divIds(S.div), games = {}, st = {}, m = avg(ids.map(id => teamStr(id, S.y))); ids.forEach(id => { games[id] = []; st[id] = (teamStr(id, S.y) - m) * 1.5 + (tPres(id) - 50) * .04; });
  S.wk.slice(0, upto || 99).forEach(wk => wk.forEach(x => { if (!done(x)) return; const d = clamp(x[2] - x[3], -24, 24) - (x[4].includes("n") ? 0 : 2.5), w = x[2] > x[3] ? 1 : x[2] < x[3] ? -1 : 0; if (games[x[0]]) games[x[0]].push([x[1], d * .55 + w * 7]); if (games[x[1]]) games[x[1]].push([x[0], -d * .55 - w * 7]); }));
  let r = Object.assign({}, st);
  for (let k = 0; k < 10; k++) { const n = {}; ids.forEach(id => { const g = games[id], pr = Math.max(.8, 5 - g.length * .5); n[id] = (st[id] * pr + g.reduce((s, [o, v]) => s + (r[o] == null ? -22 : r[o]) + v, 0)) / (pr + g.length); }); r = n; }
  const R = records(upto), l = ids.sort((a, b) => (r[b] - ((R[b] || {}).l || 0) * 1.6) - (r[a] - ((R[a] || {}).l || 0) * 1.6));
  WLD.rk = { key, l }; return l;
}
const rankOf = id => { if (!G.s || !["FBS", "FCS", "D2", "D3", "HS"].includes(G.s.div)) return 0; const i = ranking().indexOf(id); return i >= 0 && i < (G.s.div === "HS" ? 10 : 25) ? i + 1 : 0; };

/* ---------- The postseason ---------- */
// S.po = { seeds, cur: who's still in (in bracket order, null for a bye spot), rd }
function seedOrd(P) { let a = [1]; while (a.length < P) { const n = a.length * 2 + 1; a = a.flatMap(x => [x, n - x]); } return a; }
function startPO(seeds) { const P = 1 << Math.ceil(Math.log2(seeds.length)); return { seeds, cur: seedOrd(P).map(s => seeds[s - 1] || null), rd: 0 }; }
// The next round's games go into week sw. neutral: from which round on; the final always is
function poRound(po, sw, neutral, tag) {
  po.rd++; const wk = G.s.wk[sw - 1] || (G.s.wk[sw - 1] = []), nx2 = [], sd = id => po.seeds.indexOf(id), last = po.cur.length === 2; po.gi = [];
  for (let i = 0; i < po.cur.length; i += 2) { const a = po.cur[i], b = po.cur[i + 1]; if (!a || !b) { nx2.push(a || b); continue; } const [h, v] = sd(a) < sd(b) ? [a, b] : [b, a]; nx2.push(null); po.gi.push(wk.length); wk.push(mkG(h, v, "p" + (last || po.rd >= neutral ? "n" : "") + (last ? "t" : "") + (tag || ""))); }
  po.nx = nx2; po.sw = sw;
}
function poAdvance(po) { let k = 0; po.cur = po.nx.map(x => x || winner(G.s.wk[po.sw - 1][po.gi[k++]])); return po.cur.length === 1 ? po.cur[0] : null; }
// Called when a week of the season is over: sets up whatever comes next
function afterWeek(sw) {
  const S = G.s, D = S.div, reg = DIVCAL[D].n;
  if (sw < reg) return;
  if (D === "HS") {
    if (sw === reg) {
      // The top two in each district; champions host, and a district's two teams start in opposite halves
      const st = WLD.C.filter(c => c.cls === "HS").map(c => standings(c.id)); const cur = [];
      [[0, 1], [2, 3], [4, 5], [6, 7], [1, 0], [3, 2], [5, 4], [7, 6]].forEach(([a, b]) => cur.push(st[a][0].id, st[b][1].id));
      const rk = ranking(); S.po = { seeds: cur.slice().sort((a, b) => (st.some(s => s[0].id === b) - st.some(s => s[0].id === a)) || rk.indexOf(a) - rk.indexOf(b)), cur, rd: 0 };
      poRound(S.po, sw + 1, 4);
    } else { const c = poAdvance(S.po); if (c) S.champ = c; else poRound(S.po, sw + 1, 4); }
  } else if (D === "PRO") {
    if (sw === reg) {
      const R = records(reg), key = id => pct(R[id].w, R[id].l, R[id].t); G.places = {};
      S.po = {}; ["A", "P"].forEach(cf => {
        const divs = WLD.C.filter(c => c.cf === cf), tops = [], rest = [];
        divs.forEach(d => standings(d.id).forEach((x, i) => { G.places[x.id] = i + 1; (i ? rest : tops).push(x.id); }));
        const by = (a, b) => key(b) - key(a) || pct(R[b].cw, R[b].cl, R[b].ct) - pct(R[a].cw, R[a].cl, R[a].ct) || (R[b].pf - R[b].pa) - (R[a].pf - R[a].pa) || (a < b ? -1 : 1);
        const sd = tops.sort(by).concat(rest.sort(by).slice(0, 3)); S.po[cf] = { seeds: sd, alive: sd.slice(), rd: 0 };
      });
      proRound(sw + 1);
    } else {
      const wk = S.wk[sw - 1], w = wk.map(winner);
      if (sw === reg + 4) { S.champ = w[0]; return; }
      ["A", "P"].forEach(cf => { const p = S.po[cf]; p.alive = p.alive.filter(id => !wk.some(x => (x[0] === id || x[1] === id) && winner(x) !== id)); });
      proRound(sw + 1);
    }
  } else if (D === "FBS") {
    if (sw === reg) {
      const wk = S.wk[sw] = []; WLD.C.filter(c => DIV_OF[c.cls] === "FBS").forEach(c => { const st = standings(c.id); wk.push(mkG(st[0].id, st[1].id, "nk")); });
    } else if (sw === reg + 1) {
      S.cc = {}; S.wk[sw - 1].forEach(x => { S.cc[tm(x[0]).conf] = winner(x); });
      const rk = ranking(), pw = Object.values(S.cc).filter(id => tm(id).cls === "P4"), in12 = new Set(pw);
      const g6 = rk.find(id => tm(id).cls === "G5"); in12.add(g6);
      const ind = rk.find(id => tm(id).cls === "P4" && !tm(id).conf); if (ind && rk.indexOf(ind) < 12) in12.add(ind);
      for (const id of rk) { if (in12.size >= 12) break; in12.add(id); }
      S.po = startPO(rk.filter(id => in12.has(id))); poRound(S.po, sw + 1, 2); makeBowls(sw + 1);
    } else { const c = poAdvance(S.po); if (c) S.champ = c; else poRound(S.po, sw + 1, 2); if (!c) S.wk[sw].forEach((x, i) => { if (x[4].includes("p") && !x[4].includes("t")) x[6] = CFP_SITES[(i + sw) % 6]; }); }
  } else {
    if (sw === reg) {
      const rk = ranking(), n = DIVCAL[D].field, f = new Set(); S.cc = {};
      WLD.C.filter(c => DIV_OF[c.cls] === D).forEach(c => { const id = standings(c.id)[0].id; S.cc[c.id] = id; if (!c.nopo && (D !== "D2" || c.ids.length > 5)) f.add(id); });
      for (const id of rk) { if (f.size >= n) break; const c = confOf(id); if (!(c && c.nopo)) f.add(id); }
      S.po = startPO(rk.filter(id => f.has(id)).slice(0, n)); poRound(S.po, sw + 1, 99);
    } else { const c = poAdvance(S.po); if (c) S.champ = c; else poRound(S.po, sw + 1, 99); }
  }
}
function proRound(sw) {
  const S = G.s, wk = S.wk[sw - 1] = [], r = sw - DIVCAL.PRO.n;
  if (r === 4) { wk.push(mkG(S.po.A.alive[0], S.po.P.alive[0], "pnt")); if (G.y % 2) [wk[0][0], wk[0][1]] = [wk[0][1], wk[0][0]]; return; }
  // The league reseeds: the best team left plays the worst
  ["A", "P"].forEach(cf => { const p = S.po[cf], l = p.alive.slice().sort((a, b) => p.seeds.indexOf(a) - p.seeds.indexOf(b)); if (r === 1) l.shift(); while (l.length > 1) wk.push(mkG(l.shift(), l.pop(), "p")); });
}
// 36 bowls for the FBS teams outside the playoff, best records first; short of 72 six-win teams, five-win teams fill in
function makeBowls(sw) {
  const S = G.s, R = records(), inn = new Set(S.po.seeds), rk = ranking().filter(id => !inn.has(id)), six = rk.filter(id => R[id].w >= 6), l = six.concat(rk.filter(id => R[id].w === 5)).slice(0, 72);
  const names = BOWLS.map(b => b + " Bowl").filter(b => !CFP_SITES.includes(b)); let k = 0;
  while (l.length > 1) { const a = l.shift(); let j = l.findIndex((b, i) => i < 9 && tm(b).conf !== tm(a).conf); if (j < 0) j = 0; const b = l.splice(j, 1)[0], w = k < 12 ? sw + 1 : sw; const x = mkG(a, b, "nb"); x[6] = names[k % names.length]; (S.wk[w - 1] = S.wk[w - 1] || []).push(x); k++; }
}
