// Every Snap: the lineups for a game, yours and theirs, and where you stand on the depth chart.
"use strict";
const slim = x => ({ id: x.id, n: x.n, p: x.p, o: x.o, s: x.s, cl: x.cl || 0, age: x.age || 0 });
// A team's players for a game: starters and a few behind them. The pros have their own punters.
function foeLineup(id, jv) {
  if (jv) return jvLineup(id);
  const r = rosterOf(id, G.y), L = {}; PKEYS.forEach(p => { L[p] = r[p].slice(0, POS[p].slots + 2).map(slim); });
  if (tm(id).lv === "pro") { const k = `${G.w.seed}${id}pn${Math.floor(G.y / 5)}`; L.P = [{ id: k, n: personName(k), p: "K", o: Math.round(77 + hn(k) * 4), s: 0 }]; }
  return L;
}
// Junior varsity: freshmen and sophomores, well short of the varsity
function jvLineup(id) {
  const L = {}, st = teamStr(id, G.y) - 12; PKEYS.forEach(p => { L[p] = []; for (let k = 0; k < POS[p].slots + 1; k++) { const key = `${hsKey()}${id}jv${p}${k}${G.y}`; L[p].push({ id: key, n: personName(key), p, o: Math.round(clamp(st + hn(key + "o") * 4.5 - (k >= POS[p].slots ? 5 : 0), 10, 70)), s: hash(key + "s") % STYLES[p].length, cl: 1 + hash(key + "c") % 2 }); } L[p].sort((a, b) => b.o - a.o); });
  return L;
}
// Too many hurt at your position: somebody gets promoted for the day
function fullUp(l) { const p = G.p.pos, n = POS[p].slots + (p === "K" ? 0 : 1); if (l.length < n) rosterOf(G.team, G.y)[p].forEach(x => { if (l.length < n && !l.some(q => q.id === x.id)) l.push(Object.assign(slim(x), { o: x.o - 8 })); }); for (let k = 0; l.length < n; k++) { const id = `${G.w.seed}${G.team}${p}fill${G.y}${k}`; l.push({ id, n: personName(id), p, o: Math.round(teamStr(G.team, G.y) - 13), s: 0, cl: 1, age: 23 }); } return l; }
// On the junior varsity you start: anybody the coach liked better is on the varsity
function myLineup(jv) {
  const L = foeLineup(G.team, jv), p = G.p.pos, me = { id: "me", me: 1, n: `${G.p.first} ${G.p.last}`, p, o: Math.round(overallAs(G.p.a, p)), s: 0 };
  const l = jv ? L[p] : fullUp(depthNPC().map(slim)), i = jv ? Math.min(POS[p].slots - 1, l.filter(x => x.o > me.o + 1).length) : G.dc.i; L[p] = l.slice(); L[p].splice(Math.min(i, L[p].length), 0, me); if (p !== "K") L[p] = L[p].slice(0, Math.max(POS[p].slots + 3, i + 1)); else L[p] = L[p].slice(0, Math.max(2, i + 1));
  return L;
}

/* ---------- Getting hurt ---------- */
// [name, weeks low, weeks high, how common, skills it can cost]
const INJ = [["sprained ankle", 1, 3, 26, ["qck"]], ["hamstring strain", 2, 4, 20, ["spd"]], ["bruised ribs", 1, 2, 14, []], ["concussion", 1, 3, 12, []], ["shoulder sprain", 1, 4, 13, ["str"]], ["sprained knee ligament", 3, 7, 10, ["qck", "spd"]], ["broken hand", 3, 6, 7, []], ["high ankle sprain", 4, 7, 6, ["qck"]], ["broken collarbone", 8, 12, 3, ["str"]], ["torn knee ligament", 34, 44, 2.4, ["spd", "qck", "jmp"]], ["torn Achilles tendon", 36, 46, .8, ["spd", "jmp", "qck"]]];
function rollInjury(big) { const x = wpick(INJ.map(i => [i, i[3] * (big && i[2] < 4 ? .3 : 1) * (G.fl.helm && i[0] === "concussion" ? .5 : 1)])); return { n: x[0], w: ri(x[1], x[2]), sk: x[4], play: 0 }; }
// Hurt in a game: how likely on one snap, by level, position, tiredness and how you're built
const HURTP = { QB: .8, RB: 1.5, WR: 1, TE: 1.15, OT: .9, IOL: .9, DE: 1, DT: 1, LB: 1.1, CB: .95, S: 1.05, K: .06 };
const hurtRate = () => ({ hs: .0004, col: .0006, pro: .0008 }[M.lv]) * HURTP[G.p.pos] * (G.p.gift === "engine" ? .65 : 1) * (M.my.en < 45 ? 1.6 : 1) * (1.25 - G.p.a.tgh / 200) * (G.p.inj && G.p.inj.play ? 2.2 : 1);
const HURTW = { "sprained ankle": "limping on your ankle", "hamstring strain": "grabbing the back of your leg", "bruised ribs": "holding your ribs", "shoulder sprain": "with your arm hanging at your side", "sprained knee ligament": "holding your knee", "broken hand": "holding your hand", "high ankle sprain": "unable to put weight on your foot", "broken collarbone": "holding your shoulder", "torn knee ligament": "holding your knee", "torn Achilles tendon": "holding the back of your ankle", concussion: "" };
const artN = s => (/^([aeio]|un(?!i)|u(?!n|s)|8|11\b|18\b)/i.test(s) ? "an " : "a ") + s, injN = j => /^(bruised ribs)$/.test(j.n) ? j.n : artN(j.n);
function askHurt() {
  const j = M.hurt, was = G.p.inj; M.hurt = null; if (was && was.play) { was.w = Math.min(40, was.w + ri(1, 3)); was.play = 0; benchMe(); const s = `Your ${was.n} gives out. You can't go on.`; say(s); if (M.inst) big(s); M.my.hurt = was.n; return; }
  G.p.inj = j; M.my.hurt = j.n; const s = j.n === "concussion" ? "You're slow to get up, and the trainers take you to the tent. It's a concussion. You're done for the day." : `You come up ${HURTW[j.n]}. The trainers call it ${injN(j)}.`;
  if (j.w > 3 || j.n === "concussion") { benchMe(); const t = s + (j.n === "concussion" ? "" : " You're done for the day."); say(t); if (M.inst) big(t); return; }
  ask("hurt", s + " You could tape it up and keep going, slower and with the risk of making it worse.", [["out", "Come out of the game", 2], ["stay", "Tape it up and go back in", 0]]);
}
function benchMe() { M.my.out = 1; if (G.p.pos === "K") { const L = M.lu[M.me]; L.K = L.K.filter(x => !x.me); if (!L.K.length) L.K.push({ id: "bk" + G.y, n: personName("bk" + G.w.seed + G.y), p: "K", o: Math.max(20, Math.round(teamStr(G.team, G.y) - 14)), s: 0, t: M.me }); } }
