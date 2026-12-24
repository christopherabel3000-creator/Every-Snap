// Every Snap: box scores for every game in your division, season totals, leaders and award races. Your own
// games keep their real box score; every other one is worked out from its score and rosters, the same way
// each time, so nothing about it has to be saved.
"use strict";

/* ---------- What the numbers mean ---------- */
const MAXK = new Set(["RL", "RX", "KL"]);
const stv = (s, k) => (s && s[k]) || 0;
const some = (n, one, many) => n ? `${n.toLocaleString("en-US")} ${n === 1 ? one : many}` : "";
const commas = l => l.filter(Boolean).join(", ");
// One player's numbers in words, the ones that matter at his position first
function statLine(p, s, brief) {
  if (!s) return ""; const v = k => stv(s, k), rush = v("RA") ? `${some(v("RA"), "carry", "carries")} for ${yds(v("RY"))}${v("RD") ? ` and ${some(v("RD"), "touchdown", "touchdowns")}` : ""}` : "", rec = v("RC") ? `${some(v("RC"), "catch", "catches")} for ${yds(v("RE"))}${v("RT") ? ` and ${some(v("RT"), "touchdown", "touchdowns")}` : ""}` : v("TG") && !brief ? `no catches on ${some(v("TG"), "target", "targets")}` : "";
  const d = commas([some(v("TK"), "tackle", "tackles"), some(v("TL") - v("SA") > 0 ? v("TL") : 0, "for loss", "for loss"), some(v("SA"), "sack", "sacks"), brief ? "" : some(v("HU"), "pressure", "pressures"), some(v("IN"), "interception", "interceptions"), some(v("PD"), "pass broken up", "passes broken up"), some(v("FF"), "forced fumble", "forced fumbles"), some(v("FR"), "fumble recovery", "fumble recoveries"), some(v("DT"), "touchdown", "touchdowns")]);
  if (p === "QB") return commas([v("PA") ? `${comma(v("PC"))} of ${comma(v("PA"))} for ${yds(v("PY"))}, ${some(v("PT"), "touchdown", "touchdowns") || "no touchdowns"}, ${some(v("PI"), "interception", "interceptions") || "no interceptions"}` : "", rush, brief ? "" : some(v("SK"), "sack taken", "sacks taken"), some(v("FL"), "fumble lost", "fumbles lost")]);
  if (p === "RB") return commas([rush, rec, some(v("FL"), "fumble lost", "fumbles lost"), brief ? "" : some(v("TK"), "tackle on special teams", "tackles on special teams")]);
  if (p === "WR" || p === "TE") return commas([rec, rush, some(v("DR"), "drop", "drops"), some(v("FL"), "fumble lost", "fumbles lost"), brief ? "" : some(v("PK"), "pancake", "pancakes")]);
  if (p === "OT" || p === "IOL") return commas([some(v("PK"), "pancake", "pancakes"), `${some(v("PR"), "pressure", "pressures") || "no pressures"} allowed`, `${some(v("SX"), "sack", "sacks") || "no sacks"} allowed`]);
  if (p === "K") return commas([v("FA") ? `${v("FM")} of ${v("FA")} field goals${v("KL") ? `, long of ${v("KL")}` : ""}` : "", v("XA") ? `${v("XM")} of ${v("XA")} extra points` : "", v("PN") ? `${some(v("PN"), "punt", "punts")} for ${r1(v("PU") / v("PN"))} yards each` : ""]);
  return commas([d, (p === "CB" || p === "S") && v("CT") && !brief ? `targeted ${v("CT") === 1 ? "once" : v("CT") + " times"}, ${v("CA")} caught` : ""]);
}
function addLine(to, from) { for (const k in from) { if (typeof from[k] !== "number" || k === "t" || k === "g") continue; to[k] = MAXK.has(k) ? Math.max(to[k] || 0, from[k]) : (to[k] || 0) + from[k]; } return to; }

/* ---------- A box score from a final score ---------- */
// Rush attempts, yards a rush, passes, completion rate, yards a catch, interception and sack rates, points: an average team's game
const BXL = { HS: [34, 5.3, 20, .55, 13.6, .042, .088, 21], D3: [38, 4.65, 28, .6, 13, .029, .08, 24], D2: [37.5, 4.7, 29, .6, 13, .029, .08, 25], FCS: [37, 4.7, 30, .6, 12.9, .029, .083, 25], G5: [35.5, 4.7, 32, .605, 12.8, .028, .083, 26], P4: [36.5, 4.7, 30.5, .605, 12.8, .029, .087, 25.5], PRO: [26.5, 4.35, 34, .632, 10.9, .023, .083, 23.3] };
// Points into touchdowns, field goals and tries
function splitPts(n, g, fgm) {
  const o = []; for (let f = 0; f <= Math.min(6, Math.floor(n / 3)); f++) for (let sf = 0; sf < 2; sf++) { const r = n - 3 * f - 2 * sf; if (r < 0) continue; for (let t = Math.ceil(r / 8); t <= Math.floor(r / 6); t++) { const x = r - 6 * t, two = Math.max(0, x - t), xp = x - 2 * two; if (xp < 0 || xp + two > t) continue; let p = 1; for (let i = 1; i <= f; i++) p *= fgm / i; o.push([{ t, f, xp, two, sf }, p * Math.exp(-2 * two - 1.5 * (t - xp - two) - 4 * sf)]); } }
  return o.length ? g.w(o) : { t: 0, f: 0, xp: 0, two: 0, sf: 0 };
}
const bino = (g, n, p) => { let k = 0; for (let i = 0; i < n; i++) if (g.f() < p) k++; return k; };
// Splits n things among players by weight
function deal(g, n, l) { const out = l.map(() => 0); let t = 0; l.forEach(x => { t += x[1]; }); for (let i = 0; i < n; i++) { let r = g.f() * t, k = 0; for (; k < l.length - 1; k++) { r -= l[k][1]; if (r <= 0) break; } out[k]++; } return out; }
function genBox(x, sw) {
  const y = G.s.y, out = [new Map(), new Map()], ts = [], sc = [x[2], x[3]], dts = [0, 0], qs = [[0, 0, 0, 0], [0, 0, 0, 0]], S = G.s.div;
  [0, 1].forEach(i => {
    const id = x[i], op = x[1 - i], g = dice(`${G.w.seed}bx${y}${S}${sw}${id}`), L = BXL[tm(id).cls] || BXL.HS, R = rosterOf(id, y), D = rosterOf(op, y), co = coachOf(id, y), pf = sc[i], pa = sc[1 - i], m = clamp(pf - pa, -28, 28), e = clamp((pf - L[7]) / L[7], -.9, 1.3), sch = OSCH[co.os].pass / .48;
    const line = (t, p) => { let l = out[t].get(p.id); if (!l) { l = { id: p.id, n: p.n, p: p.p, t: x[t], g: 1 }; out[t].set(p.id, l); } return l; }, add = (t, p, k, v) => { if (v) { const l = line(t, p); l[k] = (l[k] || 0) + v; } }, lv = CLS_STR[tm(id).cls];
    const qb = R.QB[0], pts = splitPts(pf, g, S === "PRO" ? 1.6 : S === "HS" ? .45 : 1.2), dt = pts.t ? bino(g, pts.t, .055) : 0, off = pts.t - dt;
    let ra = Math.max(12, Math.round(L[0] * (1.45 - sch * .45) * (1 + m * .009) + g.n(0, 3.5))), pas = Math.max(5, Math.round(L[2] * (.45 + sch * .55) * (1 - m * .008) + g.n(0, 3.8)));
    const cp = clamp(L[3] + e * .05 + (qb.o - lv) * .0045 + g.n(0, .055), .25, .86), pc = Math.max(1, Math.round(pas * cp)), pi = bino(g, pas, clamp(L[5] * (1 - e * .4) * Math.exp((lv - qb.o) / 60), .004, .1)), pyd = Math.max(8, Math.round(pc * L[4] * (1 + e * .13 + (avg(R.WR.slice(0, 3).map(w => w.o)) - lv) * .006) + g.n(0, 20))), sk = bino(g, pas, clamp(L[6] * (1 - e * .25), .02, .2)), ryd = Math.round(ra * (L[1] * (1 + e * .24) + (R.RB[0].o - lv) * .045 + g.n(0, .5)));
    const ptd = Math.min(pc, bino(g, off, clamp((S === "HS" ? .42 : S === "PRO" ? .63 : .52) * (.6 + sch * .4), .08, .9))), rtd = off - ptd, fl = bino(g, 3, .16);
    add(i, qb, "PA", pas); add(i, qb, "PC", pc); add(i, qb, "PY", pyd); add(i, qb, "PT", ptd); add(i, qb, "PI", pi); add(i, qb, "SK", sk);
    // Runs: the backs by share, the quarterback by style
    const qr = Math.max(0, Math.round((qb.s === 2 ? 7.5 : 2.4) * (S === "PRO" ? .8 : 1) + g.n(0, 1.4))), W = R.RB.slice(0, 3).map((b, k) => [b, [1, .6, .08][k] * Math.exp((b.o - R.RB[0].o) / 30) * g.n(1, .16)]).concat([[qb, 0]]), rs = deal(g, Math.max(0, ra - qr), W.map(w => [w[0], Math.max(.01, w[1])])); rs[W.length - 1] = qr;
    const yw = W.map((w, k) => rs[k] * Math.max(.2, 1 + (w[0].o - R.RB[0].o) / 60 + g.n(0, .22)) * (w[0] === qb ? (qb.s === 2 ? 1.15 : .8) : 1)), yt = sum2(yw) || 1, rd = deal(g, rtd, W.map((w, k) => [w[0], rs[k] * (w[0] === qb ? 1.3 : 1) + .01]));
    let left = ryd; W.forEach((w, k) => { if (!rs[k]) return; const v = k === W.length - 1 ? left : Math.round(ryd * yw[k] / yt); left -= v; add(i, w[0], "RA", rs[k]); const l = line(i, w[0]); l.RY = v; l.RD = rd[k]; l.RL = Math.max(1, Math.min(v > 0 ? v : 1, Math.round(6 + rs[k] * .7 + Math.abs(g.n(0, 9))))); });
    // Catches
    const T = R.WR.slice(0, 4).map((w, k) => [w, [1, .78, .58, .22][k]]).concat([[R.TE[0], S === "PRO" ? .66 : .54], [R.TE[1] || R.TE[0], .2], [R.RB[0], .36], [R.RB[1], .22]]).map(([w, k]) => [w, k * Math.exp((w.o - lv) / 27) * Math.max(.2, g.n(1, .28))]), tg = deal(g, pas - Math.round(pas * .05), T), rc = tg.map(() => 0); { let k = pc, tr = 0; while (k > 0 && tr++ < 400) { const j = deal(g, 1, tg.map((n, q) => [T[q][0], Math.max(0, n - rc[q]) + .0001])).indexOf(1); if (rc[j] < tg[j]) { rc[j]++; k--; } else if (tr > 200) { tg[j]++; } } }
    const cw = T.map(([w], q) => rc[q] * (w.p === "RB" ? .55 : w.p === "TE" ? .9 : 1.1) * Math.max(.3, g.n(1, .3))), ct = sum2(cw) || 1, td = deal(g, ptd, T.map(([w], q) => [w, rc[q] + .0001])); left = pyd; let lastC = -1; rc.forEach((n, q) => { if (n) lastC = q; });
    T.forEach(([w], q) => { if (!tg[q]) return; const v = q === lastC ? left : Math.round(pyd * cw[q] / ct); if (rc[q]) left -= v; const l = line(i, w); l.TG = (l.TG || 0) + tg[q]; if (rc[q]) { l.RC = (l.RC || 0) + rc[q]; l.RE = (l.RE || 0) + v; l.RT = (l.RT || 0) + td[q]; l.RX = Math.max(l.RX || 0, Math.min(Math.max(1, v), Math.round(v / rc[q] + Math.abs(g.n(0, 11))))); } });
    if (fl) deal(g, fl, [[W[0][0], 3], [qb, 2], [T[0][0], 1]]).forEach((n, k) => add(i, [W[0][0], qb, T[0][0]][k], "FL", n));
    // Kicks
    const kk = R.K[0], miss = bino(g, 2, clamp((S === "PRO" ? .14 : S === "HS" ? .13 : .17) - (kk.o - lv) * .007, .02, .4)); add(i, kk, "FM", pts.f); add(i, kk, "FA", pts.f + miss); add(i, kk, "XM", pts.xp); add(i, kk, "XA", pts.t - pts.two); if (pts.f) line(i, kk).KL = Math.round(clamp(g.n(S === "HS" ? 33 : 41, 6), 21, S === "HS" ? 50 : 60)); const pn = Math.max(0, Math.round(4.6 - e * 1.8 + g.n(0, 1.2))); if (pn && S !== "PRO") add(i, kk, "PN", pn); if (pn && S !== "PRO") add(i, kk, "PU", Math.round(pn * (S === "HS" ? 33 : S === "PRO" ? 45 : 40) + g.n(0, 6)));
    // The men who stopped them
    const j = 1 - i, F = [["DE", .4, 1, .03, .34], ["DT", .38, .7, .02, .36], ["LB", 1.02, S === "PRO" ? .62 : .46, .62, .26], ["CB", .7, .06, 1.35, .02], ["S", .96, .09, .75, .06]], men = []; F.forEach(([p, tk, s, b, tl]) => D[p].slice(0, POS[p].slots + 1).forEach((d, k) => { const sh = POS[p].sh[k] || .1, q = Math.exp((d.o - lv) / 24), t1 = tk * sh * (.8 + q * .2) * Math.max(.3, g.n(1, .22)), s1 = s * sh * Math.exp((d.o - lv) / 19); men.push([d, t1, s1, b * sh * Math.exp((d.o - lv) / 15), tl * sh * q, t1 * .25 + s1 * .3]); }));
    const put = (k, n, w) => deal(g, n, men.map(z => [z[0], z[w]])).forEach((v, q) => add(j, men[q][0], k, v));
    put("TK", Math.round((ra + pc) * 1.2), 1); put("SA", sk, 2); put("HU", sk + bino(g, pas, .17), 2); men.forEach(z => { const l = out[j].get(z[0].id); if (l && l.SA) { l.TL = (l.TL || 0) + l.SA; l.TK = Math.max(l.TK || 0, l.SA); } }); put("TL", bino(g, ra, .045), 4); put("IN", pi, 3); put("PD", bino(g, pas - pc, .3), 3); put("FF", fl + bino(g, 2, .25), 5); put("FR", fl, 1);
    dts[i] = dt;
    ts[i] = { ra, ry: ryd, pa: pas, pc, py: pyd - sk * 7, sk, fd: Math.max(5, Math.round((ryd + pyd) / 18.5 + g.n(0, 1.6))), to: pi + fl, pn };
    for (let k = 0; k < pts.t + pts.f + pts.sf; k++) { const q = Math.min(3, g.i(0, 3)); qs[i][q] += k < pts.t ? 6 + (k < pts.xp ? 1 : k < pts.xp + pts.two ? 2 : 0) : k < pts.t + pts.f ? 3 : 2; }
  });
  // A defensive touchdown belongs to whoever took the ball away; without one, it was a kick return
  dts.forEach((n, i) => { if (n) Array.from(out[i].values()).filter(l => l.IN || l.FR).slice(0, n).forEach(l => { l.DT = 1; }); });
  return { g: x, sw, qs, ts, l: out.map(o => Array.from(o.values())) };
}
const sum2 = l => { let t = 0; for (const v of l) t += v; return t; };
// Any game's box score. Yours is the real one
function boxOf(sw, x) {
  const s = G.s.bx && G.s.bx[sw]; if (s && s.h === x[0]) return { g: x, sw, real: 1, qs: s.qs, ts: s.ts, sum: s.sum, l: [0, 1].map(t => Object.keys(s.l).filter(id => s.l[id][2] === t).map(id => Object.assign({ id, n: s.l[id][0], p: s.l[id][1], t: x[t], g: 1 }, s.l[id][3]))) };
  return genBox(x, sw);
}
// Keeps a finished game's real box score for the season
function keepBox(sw) {
  G.s.bx = G.s.bx || {}; const l = {}; for (const id in M.bx) { const b = M.bx[id], v = {}; for (const k in b) if (!["n", "p", "t"].includes(k) && b[k]) v[k] = b[k]; if (Object.keys(v).length || id === "me") l[id] = [id === "me" ? `${G.p.first} ${G.p.last}` : b.n, b.p, b.t, v]; }
  G.s.bx[sw] = { h: M.id[0], qs: M.qs, ts: M.st.map(s => ({ ra: s.ra, ry: s.ry, pa: s.pa, pc: s.pc, py: s.py, sk: s.sk, fd: s.fd, to: s.to, pn: s.pn, at3: s.at3, td3: s.td3 })), sum: M.sum, l };
}

/* ---------- Season totals ---------- */
// Everybody's numbers so far, worked out once and kept until more games are played
function seasonLines(upto) {
  const S = G.s, end = Math.min(upto || 99, S.wk.length), key = `${G.w.seed}|${S.y}|${S.div}`; let C = WLD.ln;
  if (!C || C.key !== key || C.upto > end) C = WLD.ln = { key, upto: 0, map: new Map(), part: new Set() };
  for (let sw = C.upto + 1; sw <= end; sw++) { const wk = S.wk[sw - 1] || []; if (!wk.length || wk.some(x => !done(x))) break; C.upto = sw; if (S.div === "PRO" && sw > DIVCAL.PRO.n) continue; wk.forEach(x => boxOf(sw, x).l.forEach(l => l.forEach(p => { let t = C.map.get(p.id); if (!t) C.map.set(p.id, t = { id: p.id, n: p.n, p: p.p, t: p.t, g: 0 }); t.g++; t.t = p.t; addLine(t, p); }))); }
  if (C.map.has("me")) { const m = C.map.get("me"); m.n = `${G.p.first} ${G.p.last}`; if (G.team) m.t = G.team; }
  return C.map;
}
const LEAD = [["PY", "Passing yards", "QB"], ["PT", "Touchdown passes", "QB"], ["RY", "Rushing yards", ""], ["RD", "Rushing touchdowns", ""], ["RE", "Receiving yards", ""], ["RC", "Catches", ""], ["TK", "Tackles", ""], ["SA", "Sacks", ""], ["IN", "Interceptions", ""], ["FM", "Field goals", "K"]];
function leaders(k, conf) { const l = []; const ok = conf ? new Set(WLD.CB[conf].ids) : null, dv = G.s.div; seasonLines().forEach(p => { if (stv(p, k) > 0 && (ok ? ok.has(p.t) : tm(p.t) && tm(p.t).div === dv)) l.push(p); }); return l.sort((a, b) => b[k] - a[k] || (a.id < b.id ? -1 : 1)); }

/* ---------- How good a season it was ---------- */
// Points for what each position is paid to do, a game at a time, then measured against everyone who starts there
const PTSF = {
  QB: s => stv(s, "PY") / 25 + stv(s, "PT") * 4.6 - stv(s, "PI") * 3 + stv(s, "RY") / 11 + stv(s, "RD") * 5 - stv(s, "SK") * .25 - stv(s, "FL") * 2 + (stv(s, "PC") / Math.max(1, stv(s, "PA")) - .58) * stv(s, "PA") * .5,
  RB: s => stv(s, "RY") / 10 + stv(s, "RD") * 5 + stv(s, "RE") / 11 + stv(s, "RT") * 5 + stv(s, "RC") * .3 - stv(s, "FL") * 3,
  WR: s => stv(s, "RE") / 10 + stv(s, "RC") * .45 + stv(s, "RT") * 5.5 + stv(s, "RY") / 12 - stv(s, "FL") * 3, TE: s => stv(s, "RE") / 10 + stv(s, "RC") * .5 + stv(s, "RT") * 5.5,
  DE: s => stv(s, "SA") * 4 + stv(s, "HU") * .8 + stv(s, "TL") * 1.2 + stv(s, "TK") * .55 + stv(s, "FF") * 2.5 + stv(s, "FR") * 1.5 + stv(s, "IN") * 4 + stv(s, "DT") * 5, DT: s => stv(s, "SA") * 4.4 + stv(s, "HU") * .9 + stv(s, "TL") * 1.3 + stv(s, "TK") * .7 + stv(s, "FF") * 2.5 + stv(s, "FR") * 1.5 + stv(s, "DT") * 5,
  LB: s => stv(s, "TK") * .4 + stv(s, "TL") * 1.3 + stv(s, "SA") * 2.8 + stv(s, "HU") * .4 + stv(s, "IN") * 4.5 + stv(s, "PD") * 1.4 + stv(s, "FF") * 2.5 + stv(s, "FR") * 1.5 + stv(s, "DT") * 5,
  CB: s => stv(s, "IN") * 5 + stv(s, "PD") * 1.9 + stv(s, "TK") * .25 + stv(s, "FF") * 2.5 + stv(s, "FR") * 1.5 + stv(s, "SA") * 2 + stv(s, "DT") * 5, S: s => stv(s, "IN") * 5 + stv(s, "PD") * 1.6 + stv(s, "TK") * .35 + stv(s, "FF") * 2.5 + stv(s, "FR") * 1.5 + stv(s, "SA") * 2 + stv(s, "TL") + stv(s, "DT") * 5,
  K: s => stv(s, "FM") * 2.4 - (stv(s, "FA") - stv(s, "FM")) * 2 + stv(s, "XM") * .3 - (stv(s, "XA") - stv(s, "XM")) * 1.5 + (stv(s, "PN") ? (stv(s, "PU") / stv(s, "PN") - 40) * .1 * stv(s, "PN") * .4 : 0)
};
const LINEP = ["OT", "IOL"];
// Average play grade into standard deviations, for one week. A season's works from the rating it stands for (seasonRank):
// a grade of .22 is what a man a dozen points better than your level's average starter earns
const gradeZ = g => clamp(g * 8.8, -4, 4.5);
// How much the numbers and the film each count, by position
const ZW = { QB: [.8, .32], RB: [.75, .35], WR: [.75, .35], TE: [.65, .45], OT: [0, 1], IOL: [0, 1], DE: [.62, .5], DT: [.55, .55], LB: [.42, .7], CB: [.48, .65], S: [.42, .7], K: [.78, .35] };
// Everyone who starts in the division, with a score in standard deviations above the average starter
function seasonRank() {
  const S = G.s, L = seasonLines(), key = `${WLD.ln.key}|${WLD.ln.upto}|${S.mg ? Math.round(S.mg.gr * 10) : 0}|${G.team}`; if (WLD.sr && WLD.sr.key === key) return WLD.sr.l;
  const ids = divIds(S.div), by = {}, wk = Math.max(1, Math.min(WLD.ln.upto, DIVCAL[S.div].n)), R = records(DIVCAL[S.div].n), out = []; PKEYS.forEach(p => { by[p] = []; });
  ids.forEach(id => { const ros = rosterOf(id, S.y), r = R[id] || { w: 0, l: 0 }; PKEYS.forEach(p => ros[p].slice(0, POS[p].slots - (id === G.team && p === G.p.pos && S.mg && S.mg.sn > wk * (p === "K" ? 3 : 14) ? 1 : 0)).forEach(x => { const s = L.get(x.id) || null; by[p].push({ id: x.id, n: x.n, p, t: id, o: x.o, cl: x.cl, exp: x.exp, s, r, f: LINEP.includes(p) ? 0 : s ? PTSF[p](s) / Math.max(wk * .7, s.g) : -9 }); })); });
  const mg = S.mg; if (mg && mg.g && G.team && tm(G.team).div === S.div) { const s = L.get("me") || { g: mg.g }, p = G.p.pos; by[p].push({ id: "me", me: 1, n: `${G.p.first} ${G.p.last}`, p, t: G.team, o: myOvr(), cl: G.stage === "pro" ? 0 : G.yr, exp: G.exp, s, r: R[G.team] || { w: 0, l: 0 }, f: LINEP.includes(p) ? 0 : PTSF[p](s) / Math.max(wk * .7, mg.g), g1: mg.gr / Math.max(1, mg.grn), gs1: Math.min(1, mg.sn / (wk * (p === "K" ? 3 : 22))) }); }
  PKEYS.forEach(p => { const l = by[p]; if (!l.length) return; const has = l.filter(x => x.f > -9), m = avg(has.map(x => x.f)), sd = Math.sqrt(avg(has.map(x => (x.f - m) * (x.f - m)))) || 1, mo = avg(l.map(x => x.o)), so = Math.sqrt(avg(l.map(x => (x.o - mo) * (x.o - mo)))) || 1, mc = G.team ? avg(l.filter(x => tm(x.t).cls === tm(G.team).cls).map(x => x.o)) : mo;
    l.forEach(x => { const oz = (x.o - mo) / so, rz = x.me ? clamp((mc - mo + x.g1 * 48) / so, -4, 4.5) * x.gs1 : oz + hn(x.id + "sn" + S.y) * .35; x.z = LINEP.includes(p) ? rz : (x.f === -9 ? -2 : (x.f - m) / sd) * ZW[p][0] + rz * ZW[p][1]; x.z += (pct(x.r.w, x.r.l) - .5) * .9; out.push(x); }); });
  out.sort((a, b) => b.z - a.z); WLD.sr = { key, l: out }; return out;
}
// What a season's score is worth when a trophy could go to anybody: quarterbacks and backs get the votes
const MVPW = { QB: 1.38, RB: 1.04, WR: .92, TE: .78, OT: .5, IOL: .45, DE: .87, DT: .77, LB: .76, CB: .7, S: .67, K: .35 };
const mvpS = x => x.z * MVPW[x.p] + (x.p === "QB" ? (G.s.div === "PRO" ? .5 : .2) : 0) + (pct(x.r.w, x.r.l) - .5) * 1.6 - (x.me && G.s.div === "PRO" ? .2 * G.aw.filter(a => a[2] === "Most Valuable Player").length : 0);   // voters like a new name
// The best on offense, for the award that quarterbacks usually don't win
const OPW = { QB: .9, RB: 1.06, WR: 1.02, TE: .88, OT: .42, IOL: .38 };
function race(f) { return seasonRank().filter(f || (() => true)).slice().sort((a, b) => mvpS(b) - mvpS(a)); }
