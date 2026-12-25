// Every Snap: what a season amounts to. Player of the week, all-star teams, trophies, records and the line
// each season leaves in your career. Everyone in the division is judged the same way (seasonRank in box.js).
"use strict";

/* ---------- Your line for the season ---------- */
function syncSeason() {
  const S = G.ss; if (!S || !G.team || !G.s) return null; let c = G.cs[G.cs.length - 1];
  if (!c || c.y !== G.s.y || c.id !== G.team) { c = { y: G.s.y, lv: G.stage, id: G.team, tn: tFull(G.team), cls: tm(G.team).cls, yr: G.stage === "pro" ? G.exp : G.yr, hon: [] }; G.cs.push(c); }
  Object.assign(c, { age: G.p.age, pos: G.p.pos, ov: myOvr(), g: S.g, gs: S.gs, sn: S.sn, gr: S.grn ? Math.round(S.gr / S.grn * 100) / 100 : null, st: S.st, w: S.w, l: S.l, t: S.t, pw: S.pw || 0, pl: S.pl || 0, jv: S.jv, jg: S.jg || 0, po: S.po ? S.po.st : null, pg: S.po ? S.po.g : 0 }); return c;
}
const careerSt = lv => { const ys = new Set(), t = { g: 0, gs: 0, sn: 0, st: {}, w: 0, l: 0, t: 0, n: 0 }; G.cs.filter(c => !lv || c.lv === lv).forEach(c => { t.g += c.g; t.gs += c.gs; t.sn += c.sn; t.w += c.w; t.l += c.l; t.t += c.t; ys.add(c.y); addLine(t.st, c.st); }); t.n = ys.size; return t; };

/* ---------- Every week ---------- */
const sideOf = p => POS[p].side === "d" ? "d" : "o";
function seasonNews(sw) {
  const S = G.s, D = S.div, reg = DIVCAL[D].n; syncSeason(); if (sw <= reg && G.wkG && !G.wkG.jv && G.wkG.sn > SNAPN[G.p.pos] * .23 && G.wkG.g > .02) weekHonor(sw); checkRecords(); G.wkG = null;
  if (sw === reg) { const st = standings(tm(G.team).conf || WLD.C[0].id), i = st.findIndex(x => x.id === G.team), inn = D === "HS" ? S.po.cur.concat((S.po.gi || []).flatMap(k => S.wk[sw][k].slice(0, 2))).includes(G.team) : D === "PRO" ? ["A", "P"].some(cf => S.po[cf].seeds.includes(G.team)) : D === "FBS" ? null : S.po.seeds.includes(G.team);
    const R = records(reg)[G.team], place = i < 0 ? "" : D === "PRO" ? `${ordW(i + 1)} in the ${confN(tm(G.team).conf)}` : `${ordW(i + 1)} in ${D === "HS" ? "the district" : `the ${confN(tm(G.team).conf)}`}`; note(`The regular season ends at ${recText(R)}${place ? `, ${place}` : ""}.${i === 0 && D !== "FBS" ? " " + confChamp(D === "PRO" ? .4 : D === "HS" ? .3 : 1) : ""}${inn === true ? " You're in the playoffs." : inn === false ? " You miss the playoffs." : i >= 0 && i < 2 ? " You'll play for the conference title." : ""}`); }
  if (D === "FBS" && sw === reg + 1) { const po = S.po.seeds.indexOf(G.team), b = myGame(sw + 1) || myGame(sw + 2); note(po >= 0 ? `You're in the College Football Playoff as the ${ordW(po + 1)} seed${po < 4 ? ", with a first-round bye" : ""}.` : b ? `You're going to the ${bowlN(b[6])} to play ${tName(oppOf(b))}.` : "There's no bowl game this year."); }
  if (S.champ && sw === lastSw(D)) { const n = tFull(S.champ); G.w.hist.push(D === "HS" ? [S.y, D, S.champ, tm(G.team).cls, tName(S.champ)] : [S.y, D, S.champ, ""]); if (S.champ === G.team && !G.aw.some(a => a[0] === G.y && a[1] === G.stage && /champion$/.test(a[2]))) note(`${champ()} You watch the last of it from the sideline in a coat, and it still counts.`); if (S.champ !== G.team) note(`${D === "HS" ? `${n} win the state championship` : D === "PRO" ? `The ${n} win the ${leagueN("bowl")}` : `${tName(S.champ)} wins the national championship`}.`); if (D === "PRO") setDraftOrder(); }
}
function weekHonor(sw) {
  const S = G.s, w = G.wkG, cf = S.div === "PRO" ? tm(G.team).cf : tm(G.team).conf, inn = id => tm(id) && (S.div === "PRO" ? tm(id).cf : tm(id).conf) === cf, v = {}, me = sideOf(G.p.pos); let best = -9;
  (S.wk[sw - 1] || []).forEach(x => boxOf(sw, x).l.forEach(l => l.forEach(s => { if (LINEP.includes(s.p)) return; (v[s.p] = v[s.p] || []).push([PTSF[s.p](s), s]); })));
  const z = {}; PKEYS.forEach(p => { const l = (v[p] || []).sort((a, b) => b[0] - a[0]).slice(0, divIds(S.div).length * POS[p].slots).map(a => a[0]), m = avg(l), sd = Math.sqrt(avg(l.map(a => (a - m) * (a - m)))) || 1; z[p] = a => (a - m) / sd; });
  PKEYS.forEach(p => (v[p] || []).forEach(([a, s]) => { if (s.id !== "me" && inn(s.t) && sideOf(p) === me && G.p.pos !== "K" === (p !== "K")) { const q = z[p](a) * (p === "QB" ? 1.1 : 1); if (q > best) best = q; } }));
  const mz = LINEP.includes(G.p.pos) ? gradeZ(w.g) * .95 : z[G.p.pos](w.f) * (G.p.pos === "QB" ? 1.1 : 1); if (mz <= best) return;
  const n = `${S.div === "HS" ? "District" : S.div === "PRO" ? leagueN(cf) + " Conference" : confN(cf)} ${G.p.pos === "K" ? "Special Teams" : me === "d" ? "Defensive" : "Offensive"} Player of the Week`; G.ss.pow++; note(`You're the ${n}.`); fameUp((FAMEL[tm(G.team).cls] || .2) * 1.2); G.mor = clamp(G.mor + 2, 0, 100); G.powN = (G.powN || 0) + 1;
}

/* ---------- Records ---------- */
// The old marks at your school or club, and in the league: [season, career in seasons' worth]
const RECB = { PY: [2700, 3600, 4900], PT: [30, 34, 42], RY: [1900, 1750, 1750], RD: [24, 21, 18], RE: [1050, 1300, 1600], RT: [14, 14, 16], RC: [68, 92, 118], TK: [120, 128, 150], SA: [13, 14, 18], IN: [8, 8, 9], FM: [12, 23, 36], PK: [55, 60, 62] };
const RECP = { QB: ["PY", "PT"], RB: ["RY", "RD"], WR: ["RE", "RT", "RC"], TE: ["RE", "RC"], OT: [], IOL: [], DE: ["SA"], DT: ["SA"], LB: ["TK", "SA"], CB: ["IN"], S: ["IN", "TK"], K: ["FM"] };
const recN = k => ({ PY: "passing yards", PT: "touchdown passes", RY: "rushing yards", RD: "rushing touchdowns", RE: "receiving yards", RT: "touchdown catches", RC: "catches", TK: "tackles", SA: "sacks", IN: "interceptions", FM: "field goals", PK: "pancake blocks" }[k]);
function recMark(id, k, car) { const i = inHS() ? 0 : inCol() ? 1 : 2, a = RECB[k][i] * (k === "PY" && i === 1 ? { P4: 1, G5: .97, FCS: .95, D2: .9, D3: .86 }[tm(id).cls] || 1 : 1), f = .86 + .24 * h01(G.w.seed + id + k + (car || "")); return Math.round(a * f * (car ? [2.1, 2.4, 6.2][i] : 1)); }
const leagueMark = (k, car) => Math.round(RECB[k][2] * (car ? 11.5 : 1.17));
function checkRecords() {
  const S = G.ss; if (!S || !S.g || !G.team) return; G.recs = G.recs || []; const have = n => G.recs.some(r => r[2] === n); const prior = G.cs.filter(c => c.id === G.team && c.y !== G.s.y), all = G.cs.filter(c => c.lv === "pro" && c.y !== G.s.y);
  RECP[G.p.pos].forEach(k => { const v = stv(S.st, k), c = v + sum(prior.map(p => stv(p.st, k))), who = inPro() ? "franchise" : "school"; let m = recMark(G.team, k), n = `${G.team}${k}s`; if (v > m && !have(n)) { G.recs.push([G.y, `${capF(who)} record for ${recN(k)} in a season`, n]); note(`You've broken the ${who} record for ${recN(k)} in a season. The old mark was ${comma(m)}.`); award(`${capF(who)} season record, ${recN(k)}`, 1); }
    m = recMark(G.team, k, 1); n = `${G.team}${k}c`; if (c > m && !have(n)) { G.recs.push([G.y, `${capF(who)} career record for ${recN(k)}`, n]); note(`You're now the ${who}'s all-time leader in ${recN(k)}. The old mark was ${comma(m)}.`); award(`${capF(who)} career record, ${recN(k)}`, 1.5); }
    if (inPro()) { const t = v + sum(all.map(p => stv(p.st, k))); m = leagueMark(k); n = `L${k}s`; if (v > m && !have(n)) { G.recs.push([G.y, `${leagueN("league")} record for ${recN(k)} in a season`, n]); note(`It's a ${leagueN("league")} record. Nobody has ever had more ${recN(k)} in a season. The old mark was ${comma(m)}.`); award(`League season record, ${recN(k)}`, 5); fameUp(4); } m = leagueMark(k, 1); n = `L${k}c`; if (t > m && !have(n)) { G.recs.push([G.y, `${leagueN("league")} career record for ${recN(k)}`, n]); note(`You're the ${leagueN("league")}'s all-time leader in ${recN(k)}. The old mark was ${comma(m)}.`); award(`League career record, ${recN(k)}`, 8); fameUp(6); } } });
}

/* ---------- After the season ---------- */
const FTN = { QB: 1, RB: 2, WR: 3, TE: 1, OT: 2, IOL: 3, DE: 2, DT: 2, LB: 3, CB: 3, S: 2, K: 1 };
const COLAW = { QB: "Field General Award", RB: "Iron Back Award", WR: "Sure Hands Award", TE: "Both Ways Award", OT: "Trench Award", IOL: "Trench Award", DE: "Wrecking Crew Award", DT: "Wrecking Crew Award", LB: "Middle Man Award", CB: "No Fly Award", S: "No Fly Award", K: "Golden Toe Award" };
const pLine = x => `${x.n}, ${tName(x.t)} ${posN(x.p)}`;
function seasonAwards() {
  const S = G.s, D = S.div, l = seasonRank(), me = l.find(x => x.me), p = G.p.pos, out = [], won = n => out.push(n), my = f => { const k = l.filter(x => x.p === p && f(x)); return k.indexOf(me); }, cf = tm(G.team).conf; syncSeason();
  const played = me && S.mg.sn > DIVCAL[D].n * (p === "K" ? 1.5 : 12), N = FTN[p], rc = race(), top = f => rc.filter(f)[0], heads = [], isMe = x => x && x.me;
  if (D === "HS") {
    if (played) { const d = my(x => tm(x.t).conf === cf), s = my(() => 1); if (d >= 0 && d < N) won(award("First-team all-district", .5)); else if (d >= 0 && d < N * 2) won(award("Second-team all-district", .2)); if (s >= 0 && s < N) won(award("First-team all-state", 1.5)); else if (s >= 0 && s < N * 2 + 1) won(award("Second-team all-state", .8)); }
    const w = top(x => 1); if (isMe(w)) won(award(`State Player of the Year, class ${tm(G.team).cls}`, 3)); heads.push(`State Player of the Year: ${isMe(w) ? "you" : pLine(w)}.`); if (G.yr === 4 && G.rec && starsOf(G.rec.pr) >= 5 && played) won(award("High school All-American", 3));
  } else if (D !== "PRO") {
    if (played) { const c = my(x => tm(x.t).conf === cf), a = my(() => 1), f = my(x => x.cl === 1); if (c >= 0 && c < N) won(award(`First-team All-${confN(cf)}`, 1.2)); else if (c >= 0 && c < N * 2) won(award(`Second-team All-${confN(cf)}`, .6)); if (a >= 0 && a < N) won(award("First-team All-American", D === "FBS" ? 5 : 3)); else if (a >= 0 && a < N * 2) won(award("Second-team All-American", D === "FBS" ? 3 : 1.8)); if (G.yr === 1 && f >= 0 && f < N) won(award("Freshman All-American", 1)); }
    if (cf) { const o = top(x => tm(x.t).conf === cf && sideOf(x.p) === "o" && x.p !== "K"), d = top(x => tm(x.t).conf === cf && sideOf(x.p) === "d"); if (isMe(o)) won(award(`${confN(cf)} Offensive Player of the Year`, 2)); if (isMe(d)) won(award(`${confN(cf)} Defensive Player of the Year`, 2)); }
    if (D === "FBS" && played) { const g = { OT: ["OT", "IOL"], IOL: ["OT", "IOL"], DE: ["DE", "DT"], DT: ["DE", "DT"], CB: ["CB", "S"], S: ["CB", "S"] }[p] || [p], b = l.filter(x => g.includes(x.p))[0]; if (isMe(b)) won(award(COLAW[p], 4)); }
    const w = top(() => 1), n = D === "FBS" ? NAT_TROPHY : `${DIV_N[D]} Player of the Year`; if (isMe(w)) { won(award(n, D === "FBS" ? 9 : 4)); fameUp(D === "FBS" ? 9 : 2); tline(`Won the ${n}.`); } else if (rc.indexOf(me) >= 0 && rc.indexOf(me) < 4) won(award(`${n} finalist`, 2)); heads.push(`${n}: ${isMe(w) ? "you" : pLine(w)}.`);
  } else {
    if (played) { const mv = isMe(top(() => 1)), c = my(x => tm(x.t).cf === tm(G.team).cf), a = mv ? 0 : my(() => 1); if (c >= 0 && c < N * 2 || mv) { won(award("All-Star", 1.6)); G.fl.allst = (G.fl.allst || 0) + 1; } if (a >= 0 && a < N) won(award("First-team All-League", 5)); else if (a >= 0 && a < N * 2) won(award("Second-team All-League", 3)); }
    const w = top(() => 1), o = rc.filter(x => OPW[x.p] && x !== w).sort((a, b) => b.z * OPW[b.p] - a.z * OPW[a.p])[0], d = top(x => sideOf(x.p) === "d"), rk = f => top(x => x.exp === 0 && f(x)), ro = rk(x => sideOf(x.p) === "o" && x.p !== "K"), rd = rk(x => sideOf(x.p) === "d"); if (isMe(w)) { won(award("Most Valuable Player", 12)); fameUp(8); tline("Named the league's Most Valuable Player."); }
    if (isMe(o)) won(award("Offensive Player of the Year", 7)); if (isMe(d)) { won(award("Defensive Player of the Year", 8)); fameUp(5); } if (isMe(ro)) won(award("Offensive Rookie of the Year", 3)); if (isMe(rd)) won(award("Defensive Rookie of the Year", 3)); if (played && G.fl.bigInj && absW() - G.fl.bigInj < 90 && me.z > .9) { won(award("Comeback Player of the Year", 2)); G.fl.bigInj = 0; }
    if ((G.fl.good || 0) > 45 && G.exp >= 3 && !G.fl.moty && chance(clamp((G.fl.good - 65) / 1000 + G.fame / 2000, .005, .08))) { G.fl.moty = 1; won(award("Man of the Year, for community work", 1)); fameUp(3); } heads.push(`Most Valuable Player: ${isMe(w) ? "you" : pLine(w)}.`, `Defensive Player of the Year: ${isMe(d) ? "you" : pLine(d)}.`);
  }
  if (out.length) { G.mor = clamp(G.mor + Math.min(12, 3 * out.length), 0, 100); fameUp((FAMEL[tm(G.team).cls] || .2) * out.length * 1.6); }
  const rv = G.rv && l.find(x => x.id === rvPid()), k = me ? l.filter(x => x.p === p).indexOf(me) + 1 : 0, tot = l.filter(x => x.p === p).length, line = G.ss.g ? statLine(p, G.ss.st) : "", rows = [];
  if (G.ss.jv) rows.push(`You played ${plural(G.ss.jv, "game")} for the junior varsity and graded out at ${gradeL((G.ss.jg || 0) / G.ss.jv)}.`); if (G.ss.g) rows.push(`${G.ss.jv ? "With the varsity: " : ""}${plural(G.ss.g, "game")}, ${plural(G.ss.gs, "start")}. ${line ? capF(line) + ". " : ""}Season grade: ${gradeL(G.ss.grn ? G.ss.gr / G.ss.grn : 0)}.`); if (played && k) rows.push(`By the numbers and the film, you ranked ${ordW(k)} of ${tot} starting ${POS[p].pl.toLowerCase()} in ${D === "HS" ? `class ${tm(G.team).cls}` : D === "PRO" ? "the league" : DIV_N[D]}.`);
  rows.push(out.length ? `You won: ${out.join("; ")}.` : "No honors for you this time."); rows.push(...heads); if (rv && rv.s) rows.push(`${G.rv.n}, your old rival, played for ${tName(rv.t)}: ${statLine(rv.p, rv.s, 1) || "a quiet year"}.`);
  qMsg("Season awards", ...rows); syncSeason();
}
// Where everybody drafts: worst record first, then playoff teams by how far they got
function setDraftOrder() { const R = records(DIVCAL.PRO.n), S = G.s, far = id => { let f = 0; for (let w = DIVCAL.PRO.n; w < S.wk.length; w++) (S.wk[w] || []).forEach(x => { if (x[0] === id || x[1] === id) f = w - DIVCAL.PRO.n + 1; }); return id === S.champ ? 9 : f; }; G.lastPro = divIds("PRO").sort((a, b) => far(a) - far(b) || pct(R[a].w, R[a].l, R[a].t) - pct(R[b].w, R[b].l, R[b].t) || (R[a].pf - R[a].pa) - (R[b].pf - R[b].pa)).map(id => tm(id).ix); }
