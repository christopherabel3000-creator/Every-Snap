// Every Snap: recruiting. Scouts only know what they've seen, so exposure matters as much as talent. Every
// college looks at you against the players it already has at your position.
"use strict";

const newRec = () => ({ pr: 0, l: {}, com: null, sg: null, calls: 2, v: null, vis: {}, meas: null, lost: [], hi: 0 });
const STARC = [[65, 5], [59.5, 4], [52.5, 3], [45, 2]];
const starsOf = pr => { for (const [v, s] of STARC) if (pr >= v) return s; return 0; };
const starT = s => s ? `${numw(s)}-star` : "unrated";
// What you'd be as a senior if you grew like everyone else: how scouts judge underclassmen
function projO() { const t = clamp(G.yr - 1 + G.wk / 52, 0, 3), i = Math.min(2, Math.floor(t)), a = HSADJ[i] + (HSADJ[i + 1] - HSADJ[i]) * (t - i); return ovrX() + (3.5 - a) * .92; }
const expoF = () => ({ "1A": .55, "2A": .64, "3A": .75, "4A": .87, "5A": .96, "6A": 1.05 }[G.hs.cls] || .8) * (.76 + STATES[G.hs.st] * .11);
// A game or camp on your record moves what they think toward what you are
function seen(w, g, flat) { const R = G.rec; if (!R || G.stage !== "hs") return; const s0 = starsOf(R.pr), t = projO() + clamp(g * 9, -3.5, 4.5), k = clamp((flat ? w : .09 * w * expoF()), 0, .6); R.pr = R.pr ? R.pr + (t - R.pr) * k : (w > .25 ? t - 6 : 0); starNote(s0); }
function starNote(s0) { const s = starsOf(G.rec.pr); if (s === s0) return; if (s > s0) { note(s0 === 0 ? `Recruiting services have noticed you: you're ${artN(starT(s))} recruit.` : `You're now ${artN(starT(s))} recruit.`); fx({ mor: 5, fame: [0, 0, .6, 1.5, 3, 5][s] }); if (s > G.rec.hi) { G.rec.hi = s; tline(`Became ${artN(starT(s))} recruit.`); } } else note(`The recruiting services have dropped you to ${s ? starT(s) : "unrated"}.`); }
// National rank among a class of about five thousand worth ranking
function natRank(pr) { const P = [[78, 1], [70, 8], [65, 32], [59.5, 380], [52.5, 2300], [45, 5200]]; if (pr >= 78) return 1; for (let i = 0; i < P.length - 1; i++) if (pr >= P[i + 1][0]) { const [a, ra] = P[i], [b, rb] = P[i + 1], f = (pr - b) / (a - b); return Math.max(1, Math.round(Math.exp(Math.log(rb) + (Math.log(ra) - Math.log(rb)) * f))); } return 0; }
const posRank = pr => { const n = natRank(pr); return n ? Math.max(1, Math.round(n * { QB: .06, RB: .08, WR: .15, TE: .06, OT: .08, IOL: .1, DE: .1, DT: .08, LB: .1, CB: .1, S: .08, K: .01 }[G.p.pos] + .4)) : 0; };

/* ---------- What a college wants ---------- */
// The rating it takes: about what a good freshman there would be, more where they're stacked at your position
function needAdj(id) { const p = G.p.pos, l = rosterOf(id, G.y)[p].filter(x => x.cl <= 3 && x.id !== (G.rv && G.rv.id)); if (p === "K") return l.length ? (l[0].cl <= 2 ? 4 : 1) : -1.5; return clamp((l.length - CHAIN[p] * .6) * 1.1, -2, 2.6); }
const barOf = id => { const k = id + "bar" + G.y + G.p.pos; if (WLD.bar && WLD.bar[k] != null) return WLD.bar[k]; (WLD.bar = WLD.bar || {}); return WLD.bar[k] = teamStr(id, G.y) - 10.2 + hn(`${G.w.seed}${id}want${G.p.pos}`) * 1.8 + needAdj(id); };
const schT = id => ({ P4: "a full scholarship", G5: "a full scholarship", FCS: "a full scholarship", D2: "a partial scholarship", D3: "a roster spot, with help on tuition" }[tm(id).cls]);
// What a college pays a player of a rating at a position, by the year: the 2026 going rates
const PAYM = { P4: { QB: 295000, DE: 176000, DT: 176000, OT: 155000, IOL: 150000, WR: 140000, CB: 140000, S: 138000, RB: 134000, LB: 134000, TE: 113000, K: 32000 }, G5: { QB: 33000, DE: 19500, DT: 19500, OT: 19000, IOL: 18500, WR: 16500, CB: 16500, S: 16500, RB: 17500, LB: 19000, TE: 15500, K: 5000 } };
function colPay(id, r, fr) { const c = tm(id).cls, m = PAYM[c]; if (!m) return c === "FCS" ? Math.round(clamp(1500 * Math.exp((r - teamStr(id, G.y)) / 6), 0, 12000) / 500) * 500 : 0; const v = m[G.p.pos] * Math.exp((r - teamStr(id, G.y)) / 6.2) * (.62 + tPres(id) / 130) * (fr ? 1.15 : 1) * (1 + G.fame / 260), s = v > 1e5 ? 5000 : v > 1e4 ? 1000 : 500; return Math.round(clamp(v, 0, c === "P4" ? 4200000 : 420000) / s) * s; }
// Where you'd stand on their depth chart next fall
function outlook(id, r, y) { const l = rosterOf(id, y == null ? G.y + 1 : y)[G.p.pos], a = l.filter(x => x.o > r).length, s = POS[G.p.pos].slots; return a < s ? (a === 0 ? "You'd have a real chance to start right away." : "You could start right away.") : a < s + 2 ? `You'd likely be ${["the first", "the second"][a - s]} backup as a freshman.` : "You'd be well down the depth chart at first."; }
const fitT = id => { const c = coachOf(id, G.y), p = G.p.pos, d = POS[p].side === "d"; if (d) return `${DSCH[c.ds].n} defense.`; return `${OSCH[c.os].n} offense. ${throwT(c.os, "col")} ${OSCH[c.os].d}`; };
const acadOf = id => Math.round(clamp(62 + hn(id + "ac") * 14 + (tm(id).cls === "D3" ? 8 : tm(id).cls === "P4" ? 3 : 0), 25, 98));
const campOf = id => Math.round(clamp(60 + hn(id + "cl") * 16, 20, 98));
const gradeW = v => wordFor(v, [[86, "outstanding"], [74, "very good"], [62, "good"], [50, "average"], [38, "below average"], [0, "poor"]]);

/* ---------- Every week ---------- */
const recOpen = () => G.yr > 2 || (G.yr === 2 && G.wk >= 14);          // letters start in the middle of your sophomore season
const callsOpen = () => G.yr > 2 || (G.yr === 2 && G.wk >= 51);          // coaches may call from June 15 after it
const visitsOpen = () => G.yr > 3 || (G.yr === 3 && G.wk >= 10);
const offVisits = () => G.yr > 3 || (G.yr === 3 && G.wk >= 40);
const recLive = () => inHS() && G.rec && !G.rec.sg;
function recWeek() {
  const R = G.rec; if (!recLive()) return; R.calls = 2; if (R.pr) R.pr += (projO() - R.pr) * .012; if (!recOpen() || !R.pr) return;
  const l = R.l, ids = Object.keys(l), all = Object.keys(WLD.T).filter(k => k[0] === "c"), late = G.yr === 4 && G.wk > 23;
  // New schools take an interest: whoever wants about what you are
  let n = 0; for (let i = 0; i < 60 && n < 2; i++) { const id = pick(all); if (l[id] || R.lost.includes(id) || late && !chance(.4)) continue; const g = R.pr - barOf(id); if (g < -2.4 || g > 13) continue; if (ids.length + n >= 16) { const w = ids.concat().filter(k => l[k] && k !== R.com && !l[k].fav && !l[k].of).sort((a, b) => CLS_STR[tm(a).cls] - CLS_STR[tm(b).cls] || l[a].i - l[b].i)[0]; if (!w || CLS_STR[tm(w).cls] >= CLS_STR[tm(id).cls]) continue; delete l[w]; } if (chance(.34)) { l[id] = { i: ri(18, 36), of: 0, k: 0, pay: 0 }; n++; if (tm(id).cls === "P4" && !G.fl.p4let) { G.fl.p4let = 1; note(`Your first letter from a power-conference school: ${tName(id)}.`); } } }
  const news = [];
  Object.keys(l).forEach(id => { const x = l[id], g = R.pr - barOf(id), early = G.yr === 2 ? 4 : G.yr === 3 && G.wk < 30 ? 1.5 : 0; x.i = clamp(x.i + clamp(g * .4, -2.2, 2.6) + gauss(0, 1.1) - (R.com && R.com !== id ? 1.2 : 0) + (x.i > 70 ? -.6 : 0), 0, 100);
    if (!x.of && x.i >= 52 && g >= early - .4 && callsOpen() && chance(.2 + g * .03)) { x.of = 1; x.y = absW(); x.pay = colPay(id, R.pr + 3, 1); news.push(id); }
    else if (x.of && R.com !== id && G.yr === 4 && chance(G.wk > 23 ? .085 : G.wk > 9 ? (g < 1 ? .05 : .025) : 0)) { x.of = 0; delete l[id]; R.lost.push(id); note(`${tName(id)} has filled its class at your position. That offer is gone.`); }
    else if (!x.of && x.i < 6) delete l[id]; else if (x.of && g < -4.5 && chance(.05)) { x.of = 0; R.lost.push(id); delete l[id]; if (R.com === id) R.com = null; note(`${tName(id)} has cooled on you and pulled its offer.`); } });
  news.forEach(id => { const first = !G.fl.off1; G.fl.off1 = 1; const big = tm(id).cls === "P4" && !G.fl.offP4; if (big) G.fl.offP4 = 1; note(`${tName(id)} has offered you ${schT(id)}${l[id].pay ? `, plus about ${money(l[id].pay)} a year` : ""}.`); G.mor = clamp(G.mor + (first ? 8 : 2), 0, 100); if (first) tline(`First college offer: ${tName(id)}.`); });
  G.rec.nof = Object.values(l).filter(x => x.of).length;
}
const recList = () => Object.keys(G.rec.l).sort((a, b) => (G.rec.com === b) - (G.rec.com === a) || G.rec.l[b].of - G.rec.l[a].of || CLS_STR[tm(b).cls] + tPres(b) * .05 - CLS_STR[tm(a).cls] - tPres(a) * .05);
const intW = i => wordFor(i, [[80, "all in on you"], [62, "very interested"], [45, "interested"], [28, "watching you"], [0, "lukewarm"]]);
// A phone call: interest goes up, and you learn something real about the place
function callSchool(id) {
  const R = G.rec, x = R.l[id], c = coachOf(id, G.y); if (!x || R.calls < 1) return ""; R.calls--; x.i = clamp(x.i + ri(3, 7), 0, 100); x.k = Math.min(4, x.k + 1);
  return [`You call ${tName(id)}. Coach ${c.ln} is ${CSTY[c.st].n}. ${CSTY[c.st].d}`, `You call ${tName(id)}. ${outlook(id, R.pr + 1)}`, `You call ${tName(id)}. Their record with young players is ${gradeW(c.dev)}, and the academics are ${gradeW(acadOf(id))}.`, `You talk with ${tName(id)} for half an hour. They like you a little more for it.`][x.k - 1];
}
const recPlan = id => { G.rec.v = G.rec.v === id ? null : id; };
SCENE.visit = {
  skip: c => !G.rec || !G.rec.l[c.id] || G.rec.sg, v: c => { const id = c.id, k = coachOf(id, G.y); return { h: `Visiting ${tName(id)}`, p: [`${c.of ? "It's an official visit, so the school pays for everything." : `You and your family drive out on your own money, ${money(c.cost)}.`} You see the locker room, sit in on a meeting and eat with the ${POS[G.p.pos].pl.toLowerCase()}. Campus life is ${gradeW(campOf(id))}, the academics are ${gradeW(acadOf(id))}, and Coach ${k.ln}'s record of developing players is ${gradeW(k.dev)}.`, outlook(id, G.rec.pr + 1), `In his office, Coach ${k.ln} asks what matters most to you.`], o: [["play", "Playing early"], ["win", "Winning"], ["pro", "Getting to the pros"], ["edu", "A degree that means something"], ["pay", "Being paid what I'm worth"]].slice(0, tm(id).cls === "P4" || tm(id).cls === "G5" ? 5 : 4) }; },
  a(k, c) {
    const id = c.id, x = G.rec.l[id], t = coachOf(id, G.y), good = { play: outlook(id, G.rec.pr + 1).includes("start") || t.st === "players", win: tPres(id) > 55, pro: t.dev > 58, edu: acadOf(id) > 62 || t.st === "teach", pay: tPres(id) > 60 }[k]; x.i = clamp(x.i + ri(12, 18) + (good ? 9 : -2), 0, 100); x.k = 4; G.rec.vis[id] = 1; let s = "";
    if (k === "play") { x.pr = good ? 1 : 0; s = good ? `"Then you'll love it here," ${t.ln} says, and promises you a real shot in your first camp.` : `"Nobody's promised that here," ${t.ln} says.`; } else if (k === "pay" && x.pay) { x.pay = Math.round(x.pay * (good ? 1.18 : 1.06) / 500) * 500; if (!good) x.i -= 6; s = `${t.ln} writes a number on a card: ${money(x.pay)} a year.`; } else s = good ? { win: `He turns his chair toward the trophy case. He likes that answer.`, pro: `He shows you pictures of players he's sent to the pros. He likes that answer.`, edu: `He calls in the academic director to meet you. He likes that answer.`, pay: "He nods slowly." }[k] : "He says the right things, but you can tell it isn't what he sells.";
    if (!c.of) pay(c.cost, "Recruiting visits"); fx({ en: -5, mor: 2 }); tellR(s); nextItem();
  }
};
// Committing is a promise, and it can be broken by either side
function commitTo(id) { const R = G.rec, was = R.com; R.com = id; R.l[id].i = 95; G.mor = clamp(G.mor + (was ? 3 : 8), 0, 100); if (was) { fameUp(.3); R.l[was] && (R.l[was].i = 25); } tline(`${was ? "Switched your commitment to" : "Committed to"} ${tName(id)}.`); fameUp([0, 0, .3, .8, 1.6, 2.5][starsOf(R.pr)]); return `You're committed to ${tName(id)}${was ? `, and you've had to call ${tName(was)} with the news` : ""}. Nothing is final until you sign.`; }

/* ---------- Camps ---------- */
SCENE.camp = {
  v(c) { const j = c.first; return { h: "Camp season", p: [j ? "It's camp season. College coaches run camps all summer, and scouts work the big ones. You only have time for one this month." : "Another round of summer camps. You have time for one.", `You have ${money(G.$.cash)}.`], o: [["home", `Stay home and train on your own`], ["local", `Local skills camp, ${money(60)}`]].concat(c.id ? [["col", `Camp at ${tName(c.id)}, ${money(160)}`]] : [], c.show ? [["show", c.show === 2 ? "The national showcase, invited and paid for" : `The national showcase, ${money(650)}`]] : []).filter(o => o[0] === "home" || o[0] === "show" && c.show === 2 || G.$.cash >= { local: 60, col: 160, show: 650 }[o[0]]) }; },
  a(k, c) {
    const W = POS[G.p.pos].w, all = v => { const t = sum(Object.values(W)); for (const a in W) grow(a, v * W[a] / t); };
    if (k === "home") { all(1.5); fx({ en: 6, mor: 1 }); tellR("You run hills, do your drills on an empty field and sleep in your own bed. It's a good month of work."); }
    else if (k === "local") { all(1.15); seen(.12, 0, 1); fx({ cash: -60, n: "Camps", en: -3 }); tellR("Three days of drills with coaches from around the state. You pick up a few things, and a couple of people write your name down."); }
    else { const id = c.id, big = k === "show", mine = projO() + gauss(0, 2.6) + (G.en - 60) / 14, foe = big ? 61 : barOf(id) + 1.5, d = mine - foe, res = d > 4 ? 2 : d > -2 ? 1 : 0; measure(); all(big ? .5 : .8); seen(big ? .42 : .26, [-.12, .12, .42][res], 1); fx({ en: -8, mor: [-4, 2, 6][res] }); if (!(big && c.show === 2)) pay(big ? 650 : 160, "Camps");
      if (!big) { const R = G.rec, x = R.l[id] = R.l[id] || { i: 25, of: 0, k: 0, pay: 0 }; x.i = clamp(x.i + [2, 13, 24][res], 0, 100); x.k = Math.max(x.k, 1); }
      const m = G.rec.meas; tellR(`${m.k ? `You make ${kickTT(m.k)}.` : `They time you at ${m.f.toFixed(2)} in the forty and measure a ${m.v}-inch vertical.`} ${big ? ["Against the best in the country, you looked ordinary, and scouts saw it.", "You belonged. Scouts from everywhere saw it.", "You were one of the best there. Your phone won't stop."][res] : [m.k ? `The coaches at ${tName(id)} have seen better.` : `You struggled in the one-on-ones at ${tName(id)}.`, `You held your own at ${tName(id)}, and the coaches learned your name.`, `You won nearly every ${m.k ? "contest" : "one-on-one"}, and ${tName(id)}'s head coach came over to shake your hand.`][res]}`); }
    nextItem();
  }
};
// Kickers get fifteen kicks instead of a stopwatch. adj: a little better or worse than usual that day
function kickTest(adj) { const a = G.p.a; return { n: clamp(Math.round(15 * (.36 + a.kac * .0062 + gauss((adj || 0) / 60, .05))), 2, 15), l: Math.round(25 + .44 * a.kpw + gauss(adj || 0, 1.4)) }; }
const kickTT = m => `${m.n} of 15 kicks, with a long of ${m.l}`;
function measure() { const a = G.p.a, b = bodyAt(G.p, G.p.age); const q = v => v + gauss(0, 1.6); G.rec.meas = { k: G.p.pos === "K" ? kickTest() : null, f: forty(q(a.spd)), b: benchReps(q(a.str)), v: vertical(q(a.jmp)), s: shuttle(q(a.qck)), h: b.h, w: b.w }; return G.rec.meas; }
function campScene(first) { const R = G.rec, l = recList(), all = Object.keys(WLD.T).filter(k => k[0] === "c"), pr = R.pr || projO(); let id = l.find(k => !R.l[k].of) || null; if (!id) for (let i = 0; i < 80; i++) { const k = pick(all); if (Math.abs(barOf(k) - pr) < 2.5) { id = k; break; } } G.q.push({ k: "camp", id, show: G.yr >= 1 && pr >= 56 ? 2 : pr >= 46 ? 1 : 0, first: first ? 1 : 0 }); }

/* ---------- Signing ---------- */
const offers = () => recList().filter(id => G.rec.l[id].of);
SCENE.sign = {
  skip: () => !recLive(),
  v(c) { const l = offers().slice(0, 8), w = c.walk || []; return { h: c.early ? "Early signing period" : "Signing day", p: [c.early ? "The early signing period is open. Most players sign now. If you wait until February you can be seen a little more, but spots are filling." : l.length ? "This is the last signing day. Whoever you sign with today is where you'll play." : "Signing day comes, and nobody is waiting for your signature. But there's always a way to keep playing.", ...l.map(id => `${tName(id)}: ${lvlName(tm(id).cls)}, ${schT(id)}${G.rec.l[id].pay ? ` and about ${money(G.rec.l[id].pay)} a year` : ""}. ${outlook(id, G.rec.pr + 1)}`), ...w.map(id => `${tName(id)}: ${lvlName(tm(id).cls)}, ${tm(id).cls === "D3" ? "a roster spot, with some help on tuition" : "as a walk-on, paying your own way"}. ${outlook(id, G.rec.pr + 1)}`)],
    o: l.map(id => [id, `Sign with ${tName(id)}`]).concat(w.map(id => [id, `${tm(id).cls === "D3" ? "Play for" : "Walk on at"} ${tName(id)}`]), c.early ? [["wait", "Wait until February"]] : []) }; },
  a(k, c) { if (k === "wait") tellR("You wait. Some coaches say they understand. Some don't call again."); else signWith(k, (c.walk || []).includes(k) && tm(k).cls !== "D3"); nextItem(); }
};
function signWith(id, walk) {
  const R = G.rec, x = R.l[id] || { pay: 0, pr: 0 }; R.sg = id; R.walk = walk ? 1 : 0; R.pay = walk ? 0 : x.pay || 0; R.prom = x.pr || 0; tline(`Signed with ${tFull(id)}${walk ? " as a walk-on" : ""}.`); fx({ mor: 10, fam: 5 }); G.fl.co4 = 1; placeRival(id);
  tellR(`It's official. You're going to ${tName(id)}${walk ? " as a walk-on" : ""}. ${G.rv ? `${G.rv.n} signs with ${tName(G.rv.nx)}.` : ""}`);
}
// Your rival goes somewhere you'll have to keep an eye on
function placeRival(id) { if (!G.rv) return; const t = tm(id), o = rvO(G.y); let l = Object.keys(WLD.T).filter(k => k[0] === "c" && k !== id && ["P4", "G5"].includes(tm(k).cls) && Math.abs(teamStr(k, G.y) - 9 - o) < 6); if (["P4", "G5"].includes(t.cls) && t.conf) { const s = l.filter(k => tm(k).conf === t.conf); if (s.length) l = s; } G.rv.nx = l.length ? pick(l) : pick(Object.keys(WLD.T).filter(k => k[0] === "c" && k !== id && tm(k).cls === "P4")); }
// Somewhere to play for anyone who isn't signed: Division III always has room, and bigger schools take walk-ons
function walkOns() { const pr = G.rec.pr || projO() - 4, all = shuffle(Object.keys(WLD.T).filter(k => k[0] === "c")), d3 = all.filter(k => tm(k).cls === "D3").sort((a, b) => Math.abs(barOf(a) - pr) - Math.abs(barOf(b) - pr)).slice(0, 40), big = all.filter(k => ["P4", "G5", "FCS"].includes(tm(k).cls) && barOf(k) - pr > 1 && barOf(k) - pr < 8), mid = all.filter(k => tm(k).cls === "D2" && Math.abs(barOf(k) - pr) < 4); return shuffle(d3).slice(0, offers().length ? 1 : 3).concat(big.slice(0, offers().length ? 1 : 2), offers().length ? [] : mid.slice(0, 1)); }
