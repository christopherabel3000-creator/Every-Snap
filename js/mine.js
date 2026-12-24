// Every Snap: your part of the play, for every position. Each decision has a cue in it. How often the cue
// tells the truth depends on your Football IQ and film work against theirs, and the men across from you
// notice what you keep doing. After the play, the words say what they really did, so you can learn it.
"use strict";

/* ---------- Asking ---------- */
// o: [key, label, how good it looks from the cue]
function ask(q, text, opts, x) { say(text); M.dec = Object.assign({ q, s: text, o: opts.map(([k, l, v]) => ({ k, l, v: v || 0 })) }, x || {}); }
const ANSWER = {};
const pk = (l, f) => fill(pick(l), f || {});
const fill = (s, f) => s.replace(/\{(\w+)\}/g, (_, k) => f[k] == null ? "" : f[k]);
const gr = v => { M.my.g += v; M.my.gn++; };                        // a play's grade, about -2 to 2
const grx = v => { M.my.g += v; };                                  // something extra on the same play
const hi = k => { M.my[k] = (M.my[k] || 0) + 1; };
// The other side's nose for the game, against yours
function readRel(adj) { const t = 1 - M.me, L = M.lu[t], them = M.pos === M.me ? avg(L.LB.concat(L.S).slice(0, 4).map(x => sk(x, "awr"))) : sk(L.QB[0], "awr"); return clamp(.66 + (myA("awr") - them) / 95 + (adj || 0), .46, .95); }
const cueOf = (truth, all, adj) => chance(readRel(adj)) ? truth : pick(all);
// What you've been doing lately, for them to notice: the share of your last eight choices of this kind
const HLT = { scrape: "c", out: "u", safe: "x" }, hlt = k => HLT[k] || k[0];
function habit(q, k) { const h = M.hs[q] || ""; if (h.length < 3) return 0; const l = h.slice(-8); return l.split("").filter(c => c === hlt(k)).length / l.length; }
// What a choice is worth, in rating points, measured against what a player going on instinct averages
// from it: right is better than another player of your rating, wrong is worse, and it evens out
const CEN = { rb1: 5, pb1: 6.7, wr1: 6.5, wb1: 5.9, dl: 3.3, dlr: 1.5, lb: 5, lbp: 6.7, cb: 4.1, sf: 7.7, sfp: 6.8, op: 6.7, tk: 5.6, lbz: 5 };
const worth = (q, v) => { if (typeof TALLY !== "undefined" && TALLY) (TALLY[q] = TALLY[q] || []).push(v); return (v - CEN[q]) * (WSC[q] || .7); };
const WSC = { pb1: 1.5, dl: 1.6, dlr: .9, op: 1.15, tk: 1.15 };
const noteH = (q, k) => { M.hs[q] = ((M.hs[q] || "") + hlt(k)).slice(-12); };
const mePl = () => M.lu[M.me][G.p.pos].find(x => x.me);
const head = () => { if (M.two) return twoHead(); let s = M.goNote ? M.goNote + " " : ""; M.goNote = ""; if (M.my.fresh) { M.my.fresh = 0; return s + sitT(1); } return s + sitT(0); };

function preSnap(cx) {
  if (!cx.me) { M.goNote = ""; return go(cx); }
  if (!cx.run) assignRoutes(cx);
  if (cx.o === M.me) return ({ QB: preQB, RB: preRB, WR: preWR, TE: preTE, OT: preOL, IOL: preOL }[cx.me] || go)(cx);
  return ({ DE: preDL, DT: preDL, LB: preLB, CB: preCB, S: preS }[cx.me] || go)(cx);
}
const go = cx => cx.run ? runGo(cx) : passGo(cx);
const sideW = s => s ? "right" : "left";
const runT = cx => `${RUNS[cx.r].n} ${sideW(cx.sd)}`;

ANSWER.hurt = k => { if (k === "stay") { G.p.inj.play = 1; M.my.tough = 1; } else benchMe(); };

/* ---------- Offensive line, and tight ends who block ---------- */
const OLP = { speed: { depth: 10, anchor: -6, square: -4, punch: 2 }, bull: { depth: -5, anchor: 10, square: -3, punch: 3 }, inside: { depth: -10, anchor: 0, square: 10, punch: -2 }, twist: { depth: -4, anchor: -2, square: 8, punch: 3 } };
const OLCUE = {
  speed: ["{r} lines up wide with his weight on his front foot", "{r} is in a sprinter's stance, a full yard outside you", "{r} has his eyes on the corner and his heels up", "{r} creeps wider before the snap", "{r} coils up like a man about to run the hoop"],
  bull: ["{r} sits square across from you, pads low", "{r} is head-up and staring at your chest", "{r} digs his cleats in and gets low", "{r} squares his shoulders right at you", "{r} is rocking forward, heavy on his hand"],
  inside: ["{r} is wide, but his inside foot is back", "{r} glances at the gap inside you", "{r} lines up wide and light, almost leaning in", "{r} keeps peeking at the hole to your inside", "{r}'s outside hand is up and his hips point inside"],
  twist: ["{r} and the man beside him trade a look", "{r} is lined up tight to the next rusher, a step off the ball", "{r} taps the man beside him before getting set", "The two rushers on your side are nearly shoulder to shoulder", "{r} is off the ball and watching the rusher next to him"]
};
const OLMV = { speed: ["He tried to run the arc", "He came with speed around the edge", "He sprinted upfield", "It was the speed rush"], bull: ["He came straight through your chest", "It was the bull rush", "He tried to walk you back", "He put his helmet under your pads and drove"], inside: ["He countered inside", "He spun back inside", "He jabbed out and ducked in", "It was the inside move"], twist: ["They ran a twist, and the other man looped to you", "He crashed down and the next man came around", "It was a stunt", "They crossed in front of you"] };
const OLRES = [["and you shut him down completely", "and you put him on the ground", "and you buried him", "and he never got off your hands"], ["and you rode him past the pocket", "and you kept him in front of you", "and you had him the whole way", "and you gave him nothing"], ["and you held up just long enough", "and you gave ground but got the job done", "and it was a stalemate", "and you hung on"], ["and he got a hand free late", "and he had half a step on you", "and you were a beat behind", "and he worked off your shoulder"], ["and he beat you clean", "and he was by you before you got set", "and you were left holding air", "and you never recovered"]];
const lvlOf = r => r > .72 ? 0 : r > .2 ? 1 : r > -.25 ? 2 : r > -.68 ? 3 : 4;
function rusherMove(r, q) {
  const st0 = styleN(r), w = { speed: 3, bull: 3, inside: 2.4, twist: 1.6 };
  if (/speed|gap/.test(st0)) { w.speed += 3; w.bull -= 1.5; } if (/power|bull|run/.test(st0)) { w.bull += 3; w.speed -= 1.5; } if (/technician/.test(st0)) w.inside += 1.6; if (r.p === "DT") { w.speed -= .8; w.bull += .8; w.twist += .6; }
  if (M.d === 3 && M.tg >= 7) { w.speed += 1; w.twist += 1; } if (M.tg <= 3) w.bull += 1.2;
  // He notices what you keep doing
  w.inside += habit(q, "depth") * 5; w.speed += habit(q, "anchor") * 4.5; w.bull += habit(q, "square") * 4.5; w.speed += habit(q, "square") * 1.5; w.inside += habit(q, "punch") * 2.5; w.twist += habit(q, "punch") * 1.5;
  return wpick(Object.entries(w));
}
const OLO = [["depth", "Kick out deep and beat him to the corner"], ["anchor", "Sink your hips and anchor"], ["square", "Stay square and keep your inside hand ready"], ["punch", "Jump him at the snap"]];
const RBP = {
  in: { in: [6, -6, -8, -5], head: [5, -3, 3, -3], out: [-1, -9, 8, -3], none: [-4, -4, -5, 7] },
  out: { in: [-3, 8, -8, -4], head: [1, 5, -2, -5], out: [1, -6, 7, -5], none: [-4, -3, -4, 7] },
  away: { in: [-3, 6, -8, 0], head: [0, 3, -6, 4], out: [-2, -5, 0, 7], none: [-4, -3, -5, 7] }
};
const RBK = ["drive", "seal", "kick", "climb"];
const SHADE = { in: ["{r} is shaded to your inside", "{r} is lined up in the gap inside you", "{r} is leaning in, his eyes on the inside gap", "{r} has slid down to your inside shoulder"], head: ["{r} is right on your nose", "{r} is head-up on you", "{r} lines up square across from you", "{r} is nose to nose with you"], out: ["{r} is on your outside shoulder", "{r} is shaded outside you", "{r} has widened out past your outside foot", "{r} is leaning out, giving you the inside"], none: ["Nobody lines up over you; {l} is five yards deep", "You're uncovered, with {l} behind the line", "There's grass in front of you and {l} at the second level", "The front slides away from you and leaves {l} in the hole"] };
const RBW = { drive: "You fired out", seal: "You stepped around him", kick: "You turned him toward the sideline", climb: "You climbed to the second level" };
const RBR = [["and flattened your man", "and put him on his back", "and drove him five yards off the ball", "and caved in that side"], ["and won the block", "and moved him off his spot", "and kept him sealed", "and opened a crease"], ["and fought to a draw", "and got in his way", "and held your ground", "and stayed locked up"], ["but he got off you", "but he slid free late", "but he shed you", "but he fought across your face"], ["but he threw you aside", "but he was already past you", "but he blew through you into the backfield", "but you missed him"]];
function preOL(cx) {
  const F = cx.F, L = F[cx.me], i = L.findIndex(x => x.me), s = cx.sd; cx.mine = "blk";
  if (cx.run) {
    let path, foe;
    if (cx.me === "OT") { path = i === s ? (RUNS[cx.r].z ? "out" : "in") : "away"; foe = F.DE[i]; }
    else if (i === 1) { path = RUNS[cx.r].z ? "out" : "in"; foe = F.DT[1 - s]; }
    else if (i === (s ? 2 : 0)) { path = RUNS[cx.r].z ? "out" : "in"; foe = F.DT[s]; } else { path = "away"; foe = F.LB[1]; }
    return askRunBlock(cx, path, foe);
  }
  const foe = cx.me === "OT" ? F.DE[i] : F.DT[i === 0 ? 0 : i === 2 ? 1 : pick([0, 1])]; askPassBlock(cx, foe);
}
function askRunBlock(cx, path, foe) {
  const F = cx.F, sh = foe.p === "LB" && cx.me !== "TE" ? wpick([["none", 6], ["head", 2], ["out", 2]]) : wpick([["in", 30], ["head", 31], ["out", 27], ["none", 12]]), seen = cueOf(sh, ["in", "head", "out"], .1);
  cx.path = path; cx.sh = sh; cx.foe = foe; const lb = F.LB[0] === foe ? F.LB[1] : F.LB[0], P = RBP[path][seen];
  const where = path === "in" ? (cx.me === "IOL" ? "right behind you" : "just inside you") : path === "out" ? "outside you" : "away from you";
  ask("rb1", `${head()} ${capF(RUNS[cx.r].n)}, ${where}. ${pk(SHADE[seen], { r: lastN(foe.n), l: lastN(lb.n) })}.`,
    [["drive", "Fire out low and drive him"], ["seal", path === "away" ? "Cut off his path to the ball" : "Step around him and seal him inside"], ["kick", "Turn him out toward the sideline"], ["climb", "Chip and climb to the linebacker"]].map(([k, l], j) => [k, l, P[j]]));
}
// Driving and turning a man takes strength; sealing him and reaching the linebacker take quick feet
function rbEdge(cx, k) { const f = cx.foe, lb = f.p === "LB", s = { OT: 8, IOL: 10, TE: 3 }[cx.me], q = { OT: -8, IOL: -12, TE: -7 }[cx.me], fs = { DE: 4, DT: 11, LB: 1 }[f.p] || 0, fq = { DE: -5, DT: -14, LB: -5 }[f.p] || 0; return k === "drive" || k === "kick" && !lb ? edge("str", f, "str", fs - s) : edge("qck", f, "qck", fq - q); }
ANSWER.rb1 = k => { const cx = M.cx; cx.ch = k; cx.mm = worth("rb1", RBP[cx.path][cx.sh][RBK.indexOf(k)]) + rbEdge(cx, k); noteH("rb1", k); go(cx); };
function askPassBlock(cx, foe) {
  const mv = rusherMove(foe, "pb"), seen = cueOf(mv, ["speed", "bull", "inside", "twist"]); cx.foe = foe; cx.mv = mv; cx.mine = "blk";
  const p = PASSES[cx.p] || {}, quick = cx.scr || p.d === 0;
  ask("pb1", `${head()} ${cx.scr ? "Screen" : p.n}${quick ? ", ball out fast" : p.pa ? ", play action" : ""}. ${pk(OLCUE[seen], { r: lastN(foe.n) })}.`, OLO.map(([k, l]) => [k, l, OLP[seen][k] + (k === "punch" && quick ? 5 : 0)]));
  cx.quick = quick ? 1 : 0;
}
// Quick feet hold up against speed and inside moves, strength against power, and knowing the game against twists
function pbEdge(cx) { const r = cx.foe, d = r.p === "DT", o = cx.me === "IOL" ? 4 : cx.me === "TE" ? -1 : 0; return cx.mv === "bull" ? edge("str", r, "str", d ? 1 : cx.me === "TE" ? 1 : -4) : cx.mv === "twist" ? edge("awr", r, "awr", 0) : cx.mv === "speed" ? edge("qck", r, d ? "qck" : "spd", o + (d ? -2 : 1)) : edge("qck", r, "qck", o + (d ? -2 : 3)); }
ANSWER.pb1 = k => { const cx = M.cx; cx.ch = k; cx.mm = worth("pb1", OLP[cx.mv][k] + (k === "punch" ? (cx.quick ? 5 : 0) + gauss(0, 5) : 0)) + pbEdge(cx); noteH("pb", k); passGo(cx); };

/* ---------- Tight end ---------- */
function preTE(cx) {
  if (cx.run) return askRunBlock(cx, RUNS[cx.r].z ? "out" : "in", cx.F.LB[0]);
  const x = cx.R.find(r => r.w.me); if (x) return askRoute(cx, x);
  askPassBlock(cx, sk(cx.F.DE[0], "prs") > sk(cx.F.DE[1], "prs") ? cx.F.DE[0] : cx.F.DE[1]);
}

/* ---------- Receivers ---------- */
const WRT = { press: ["{c} walks up and crowds you at the line", "{c} is nose to nose with you, hands ready", "{c} is pressed up and leaning on his toes", "{c} is in your face before you're even set"], squat: ["{c} sits flat-footed seven yards off, eyes in the backfield", "{c} gives you a cushion but isn't backing up", "{c} is parked at eight yards, waiting for something short", "{c} is off you, weight on his toes"], bail: ["{c} is already backing up", "{c} opens his hips and bails", "{c} gives you ten yards and wants to give more", "{c} is scared of your speed and dropping early"], zone: ["{c} is looking past you at the quarterback: zone", "{c} is passing receivers off, not following anyone", "Nobody turns to run with you; it's zone", "{c} drops to a spot with his eyes inside"] };
const WRM = { press: { jab: 9, vert: -1, dbl: -3, sit: -8 }, squat: { jab: -2, vert: -3, dbl: 10, sit: -4 }, bail: { jab: 1, vert: 9, dbl: -7, sit: 4 }, zone: { jab: -3, vert: 1, dbl: -3, sit: 9 } };
const WRMV = { press: { jab: 9, vert: 1, dbl: 1, sit: -9 }, squat: { jab: 1, vert: 9, dbl: 8, sit: -6 }, bail: { jab: -1, vert: -4, dbl: -8, sit: 8 }, zone: { jab: -2, vert: 2, dbl: 2, sit: 8 } };
const WRW = { press: ["He tried to jam you", "He was pressing all along", "It was press man"], squat: ["He was squatting on the short stuff", "He was waiting for something quick", "He sat on the short route"], bail: ["He was bailing deep", "He gave you everything underneath", "He turned and ran at the snap"], zone: ["It was zone", "They dropped into zone", "He passed you off to the next man"] };
const vertR = x => ROUTES[x.r].k === "vert";
function techOf(cx, x) {
  const D = cx.D; if (!D.man) return chance(.72) ? "zone" : wpick([["squat", 3], ["bail", 4]]); const c = x.c, w = { press: 4 + (styleN(c) === "press corner" ? 4 : 0) - (c.p === "S" ? 2 : 0), squat: 3, bail: 3 };
  w.squat += (habit("wr", "jab") + habit("wr", "sit")) * 3.2 + (M.d === 3 && M.tg <= 5 ? 1.5 : 0); w.bail += habit("wr", "vert") * 4 + habit("wr", "dbl") * 3 + (M.tg >= 9 ? 1.5 : 0) + (sk(mePl(), "spd") - sk(c, "spd")) / 7; w.press += habit("wr", "sit") * 2; return wpick(Object.entries(w).map(([k, v]) => [k, Math.max(.4, v)]));
}
function askRoute(cx, x) {
  cx.mine = "route"; cx.xi = cx.R.indexOf(x); cx.foe = x.c; cx.tech = techOf(cx, x); const seen = cueOf(cx.tech, ["press", "squat", "bail", "zone"], .06), T = vertR(x) ? WRMV : WRM, RT = ROUTES[x.r], k = RT.k;
  const d = x.d > 0 ? `, ${yds(x.d)}` : "", art = /^[aeiou]/.test(RT.n) ? "an" : "a";
  const L = k === "vert" ? { jab: "Win at the line and stack him", vert: "Run right past him", dbl: "Stutter, then go", sit: "Throttle down in the open window" } : { jab: k === "in" ? "Beat his hands and cross his face" : "Beat his hands and get outside", vert: "Push him deep, then break it off", dbl: "Fake the break, then make it", sit: "Settle in the soft spot" };
  ask("wr1", `${head()} ${cx.scr ? "Screen" : PASSES[cx.p].n}: you run ${art} ${RT.n}${d}. ${pk(WRT[seen], { c: lastN(x.c.n) })}${cx.dbl && cx.xi === 0 ? ", and the safety is cheating your way" : ""}.`, ["jab", "vert", "dbl", "sit"].map(o => [o, L[o], T[seen][o]]));
}
ANSWER.wr1 = k => { const cx = M.cx, x = cx.R[cx.xi]; cx.ch = k; cx.mm = worth("wr1", (vertR(x) ? WRMV : WRM)[cx.tech][k]); if (k === "dbl") cx.slow = .4; noteH("wr", k); passGo(cx); };
const WBS = { crash: ["{c} is creeping up, ready to come hard at the run", "{c} has his eyes in the backfield and his feet moving", "{c} is itching to fill"], sit: ["{c} is back on his heels", "{c} is sitting off, waiting to see", "{c} is eight yards off and flat-footed"], man: ["{c} is locked on you, chest to chest", "{c} is glued to you, back to the ball", "{c} only has eyes for you"], fill: ["{s} is sneaking down behind {c}", "{s} is rolling down into the box", "{s} is the extra man, coming from the safety spot"] };
const WBM = { crash: { stalk: 8, attack: -2, run: -8, crack: -3 }, sit: { stalk: 0, attack: 8, run: 2, crack: -1 }, man: { stalk: -2, attack: 0, run: 9, crack: -3 }, fill: { stalk: -1, attack: -2, run: -5, crack: 9 } };
const WBL = { stalk: "Break down and mirror him", attack: "Get into his chest", run: "Run him off deep", crack: "Crack down on the safety" };
const WBW = { stalk: ["You mirrored him", "You stayed in front of him", "You broke down in space"], attack: ["You got into his chest", "You hit him first", "You got your hands inside"], run: ["You ran him off", "You took him deep", "You sold the go route"], crack: ["You came down on the safety", "You cracked back inside", "You went looking for the safety"] };
function preWR(cx) {
  if (!cx.run) { let x = cx.R.find(r => r.w.me); if (!x) { x = { r: cx.scr ? "go" : pick(["go", "curl", "post", "dig"]), w: mePl() }; x.d = Math.min(ROUTES[x.r].d, togoal() + 2); x.c = coverMan2(cx, x); cx.R.splice(cx.scr ? 1 : cx.R.length - 1, 0, x); } return askRoute(cx, x); }
  const F = cx.F, i = F.WR.findIndex(x => x.me); cx.mine = "blk"; cx.wb = wpick([["crash", 3], ["sit", 3], ["man", cx.D.man ? 4 : 1.5], ["fill", cx.D.box === 8 ? 4 : 1.2]]); cx.foe = i === 2 || cx.wb === "fill" ? F.S[1] : F.CB[i]; const c = i === 2 ? F.CB[2] : F.CB[i], seen = cueOf(cx.wb, ["crash", "sit", "man", "fill"], .06);
  ask("wb1", `${head()} ${capF(runT(cx))}${RUNS[cx.r].z && i === cx.sd ? ", right at your side" : ""}. ${pk(WBS[seen], { c: lastN(c.n), s: lastN(F.S[1].n) })}.`, Object.keys(WBL).map(k => [k, WBL[k], WBM[seen][k]]));
}
ANSWER.wb1 = k => { const cx = M.cx; cx.ch = k; cx.mm = worth("wb1", WBM[cx.wb][k]); noteH("wb", k);
  if (k === "crack" && cx.wb !== "fill" && chance(.09)) { say(`Flag on you: illegal block.`); logPlay("Flag on you: illegal block."); gr(-1.6); M.my.pen = (M.my.pen || 0) + 1; M.cx = null; walkoff(1, 10, 0); tick(ri(4, 6)); return; }
  go(cx); };
// The ball is on its way to you
const BALL = { stride: ["The ball is right in stride", "It's a good ball, out in front of you", "It's on your numbers", "It's a strike"], high: ["It's high", "It sails up over your head", "It's up where only you can reach it", "It's a jump ball"], behind: ["It's behind you", "It's low and behind", "It's off your back hip", "It's at your shoetops"], under: ["It's underthrown", "It hangs", "It's short, and he's catching up", "The ball dies in the air"], hit: ["It's there, and so is {s}", "It's on time, with {s} closing fast", "{s} has you lined up as it arrives", "The window is closing and {s} is coming"] };
const CTM = { stride: { hands: [.2, 1.25], body: [.4, .3], high: [-.4, .1], shield: [.05, .15] }, high: { hands: [-.35, .8], body: [-.6, .2], high: [.75, .25], shield: [-.25, .1] }, behind: { hands: [-.45, .7], body: [.1, .15], high: [-.7, 0], shield: [.65, .1] }, under: { hands: [-.3, .9], body: [0, .2], high: [.25, .2], shield: [.7, .1] }, hit: { hands: [-.5, .8], body: [.6, .15], high: [-.1, .1], shield: [.25, .1] } };
function askCatch(cx) {
  const x = cx.x, q = cx.F.QB[0], w = { stride: 4 + (sk(q, "acc") - 55) / 9, high: 1.6 + (x.d > 12 ? .8 : 0) + (x.r === "fade" ? 5 : 0), behind: 1.7, under: x.d > 14 ? 2.4 : .5, hit: (ROUTES[x.r].k === "in" ? 2.2 : 1) + (cx.D.sh === 2 ? .5 : 0) }; if (cx.hd) { w.stride *= .4; w.behind += 1; w.high += 1; }
  const b = cx.bl = wpick(Object.entries(w).map(([k, v]) => [k, Math.max(.3, v)])), sp = x.s, op = sp > 1.1 ? "You're wide open." : sp > .55 ? "You've got a step." : sp > .05 ? `${lastN(x.c.n)} is on your hip.` : `${lastN(x.c.n)} is draped all over you.`, T = CTM[b];
  const won = pk(WRW[cx.tech] || ["You find some room"], {});
  ask("ct", `${cx.scr ? "" : won + ". "}${cx.F.QB[0].me ? "" : `${lastN(q.n)} ${cx.hd ? "gets it off under pressure" : "looks your way"}. `}${op} ${pk(BALL[b], { s: lastN(cx.F.S[0].n) })}.`,
    [["hands", "Pluck it and turn upfield"], ["body", "Secure it first"], ["high", "Go up and high-point it"], ["shield", "Come back to it and shield him off"]].map(([k, l]) => [k, l, T[k][0] * 7 + T[k][1] * (x.d < 12 ? 2 : 1.4)]));
}
ANSWER.ct = k => { const cx = M.cx, [c, y] = CTM[cx.bl][k]; cx.cch = k; resolveThrow(cx, { c: c + (k === "high" ? (myA("jmp") - sk(cx.x.c, "jmp")) / 40 : k === "shield" ? (myA("str") - sk(cx.x.c, "str")) / 60 : 0), yac: y, ni: k === "shield" ? .5 : k === "high" ? .2 : 0 }); };

/* ---------- Running back ---------- */
const LNW = v => v < .2 ? 0 : v < 2 ? 1 : v < 4 ? 2 : 3;
const LNT = [["jammed", "nothing but bodies", "closed", "plugged"], ["tight", "a sliver", "a crack of light"], ["opening", "a crease", "daylight"], ["wide open", "a big hole", "all grass"]];
function askLane(cx) {
  const ns = 2 * (1 - myA("vis") / 125), z = RUNS[cx.r].z, names = z ? ["Outside", "The cutback", "The sideline"] : ["The hole", "The cutback", "The edge"], see = cx.L.map(v => v + gauss(0, ns)), T = see.map(v => pick(LNT[LNW(v)]));
  cx.dev = chance(.24) ? 1 : 0; const grow = cx.dev && chance(readRel(.05)) || (!cx.dev && chance(.08)); cx.mine = "run";
  ask("ln", `${head()} ${capF(runT(cx))}, and it's yours. ${names[0]}: ${T[0]}. ${names[1]}: ${T[1]}. ${names[2]}: ${T[2]}.${grow ? ` ${pick(["Your guard is still driving his man.", "A block up front is about to spring something.", "Give it a second and something may open."])}` : ""}`,
    [["a", z ? "Press it outside" : "Hit the hole", see[0]], ["b", "Cut it back", see[1]], ["c", z ? "Take it to the sideline" : "Bounce it to the edge", see[2]], ["w", "Wait for your blocks", Math.max(see[0], see[1]) + (grow ? 1.5 : -1.4)]]);
}
ANSWER.ln = k => { const cx = M.cx; let i = "abc".indexOf(k); if (k === "w") { const up = cx.dev ? 2.5 : chance(.35) ? .8 : -1.8; i = cx.L[0] >= cx.L[1] ? 0 : 1; cx.L[i] += up + (myA("vis") - avg(cx.F.LB.map(x => sk(x, "awr")))) / 45; cx.wt = up > 1 ? 1 : -1; } cx.ln = i; cx.y = cx.L[i]; cx.ch = k; if (cx.y < -3.5) cx.y = -3.5 - rnd(); carry(cx); };
const TKS = { charge: ["{t} is coming in hot", "{t} is flying at you, out of control", "{t} closes at full speed", "{t} is overrunning it"], square: ["{t} is squared up and waiting", "{t} breaks down in front of you", "{t} is dead ahead, under control", "{t} fills the lane"], angle: ["{t} is coming from the side", "{t} has an angle on you", "{t} is reaching across from your hip", "{t} is chasing from an angle"], low: ["{t} is diving at your knees", "{t} is going low", "{t} drops his head and shoots for your legs", "{t} is cutting at your ankles"] };
const OPM = { charge: { juke: 10, stiff: -1, truck: -5, race: 1 }, square: { juke: -4, stiff: -2, truck: 8, race: -1 }, angle: { juke: -1, stiff: 10, truck: -10, race: 3 }, low: { juke: 2, stiff: -5, truck: -10, race: 10 } };
const OPL = { juke: "Make him miss", stiff: "Stiff-arm him", truck: "Lower your shoulder", race: "Outrun him to the sideline" };
function askOpen(cx) {
  const t = cx.tk; cx.ap = wpick([["charge", 3], ["square", cx.y < 5 ? 4 : 2.5], ["angle", cx.y > 5 ? 3.6 : 2], ["low", 1.6]]); const seen = cueOf(cx.ap, ["charge", "square", "angle", "low"], .08), low = seen === "low", y = Math.round(cx.y), need = M.tg - y, qb = G.p.pos === "QB";
  const wt = cx.wt && !cx.wts ? (cx.wts = 1, cx.wt > 0 ? pick(["You wait, and it opens. ", "Patience pays. "]) : pick(["You wait, and it closes. ", "You wait too long. "])) : "";
  const first = wt + ((cx.n || 0) > 0 ? pick(["You're still going.", "You're loose.", "One man beaten.", "He's behind you now."]) : cx.run && !cx.keep ? (y >= 6 ? pick([`You burst through for ${y}.`, `You're into the secondary, ${y} yards already.`]) : y >= 2 ? pick([`You hit it for ${y}.`, `You're through the line.`, `You squeeze out ${y}.`]) : pick(["You reach the line.", "There's not much there.", "You're met right at the line."])) : cx.scrm ? pick(["You take off.", "You tuck it and go.", "You're out of the pocket."]) : cx.keep ? pick(["You pull it and go.", "You keep it."]) : pick(["You've got it.", "Caught.", "You bring it in.", "It's in your hands."]));
  const st1 = need > 0 && need <= 8 ? ` ${need === 1 ? "One more yard" : `${need} more yards`} for ${togoal() - y <= need ? "the end zone" : "a first down"}.` : "";
  ask("op", `${first}${st1} ${pk(TKS[seen], { t: lastN(t.n) })}.`, ["juke", "stiff", "truck", "race"].map(k => [k, k === "race" && low ? "Hurdle him" : OPL[k], OPM[seen][k] + opSkill(k, t, seen) / 3]).concat(M.two ? [] : [["safe", qb ? "Slide" : "Cover the ball and go down", -4.5 + (lateGame() && lead(M.me) > 0 ? 7 : 0)]]));
}
function opSkill(k, t, ap) { const tk = sk(t, "tkl"); return k === "juke" ? myA("elu") - tk : k === "stiff" ? myA("str") * .5 + myA("pow") * .5 - tk : k === "truck" ? myA("pow") - tk : ap === "low" ? myA("jmp") - tk : myA("spd") - sk(t, "spd"); }
ANSWER.op = k => {
  const cx = M.cx, t = cx.tk; cx.mvk = k; noteH("op", k);
  if (k === "safe") { cx.sf = 1; hit(cx, { c: -99, f: .2, safe: 1 }); return down(cx); }
  const K = { juke: "elu", stiff: "pow", truck: "pow", race: "spd" }[k], c = worth("op", OPM[cx.ap][k]) + (opSkill(k, t, cx.ap) - (sk(cx.car, K) - sk(t, "tkl"))) * .5;
  if (k === "race") cx.oob = 1; const go1 = hit(cx, { k: K, c, f: k === "truck" ? 1.35 : k === "race" ? .8 : 1, fw: k === "truck" ? 1.2 : k === "race" ? .5 : 1 }); cx.bk = go1 ? 1 : 0; if (!go1) return down(cx); cx.wk = (cx.wk || 0) + 1; hi("BT"); carry(cx);
};
const PRS = { in: ["{l} is walked up over the guard", "{l} keeps inching toward the line", "{l} is showing blitz inside"], edge: ["{n} is creeping off the slot", "{n} is tiptoeing toward the edge", "{n} is cheating in from outside"], none: ["The linebackers are back on their heels", "Nobody looks like coming", "They look like they're dropping"] };
const PRM = { in: { step: 9, edge: -6, help: -3, out: -2 }, edge: { step: -6, edge: 9, help: -3, out: -2 }, none: { step: -1, edge: -1, help: 4, out: 6 } };
function preRB(cx) {
  if (cx.run) { if (cx.r === "zr" && !cx.F.QB[0].me) npcRead(cx); return go(cx); }
  if (cx.scr) { cx.R[0].w = mePl(); cx.R[0].c = cx.F.LB[1]; cx.mine = "route"; return passGo(cx); }
  const D = cx.D; cx.bzT = D.bz.length ? (D.bz[0] === "LB" ? "in" : "edge") : "none"; const seen = cueOf(cx.bzT, ["in", "edge", "none"], .04), T = PRM[seen]; cx.mine = "prot";
  ask("pr", `${head()} ${PASSES[cx.p].n}: check for the blitz, then get out. ${pk(PRS[seen], { l: lastN(cx.F.LB[1].n), n: lastN((D.bz[0] === "S" ? cx.F.S[1] : cx.F.CB[2]).n) })}.`, [["step", "Step up and take the middle", T.step], ["edge", "Slide out and take the edge", T.edge], ["help", "Chip the end, then help", T.help], ["out", "Get out into your route now", T.out]]);
}
ANSWER.pr = k => {
  const cx = M.cx, c = cx.R[cx.R.length - 1]; cx.ch = k; noteH("pr", k); const right = k === "step" && cx.bzT === "in" || k === "edge" && cx.bzT === "edge"; cx.right = right || (cx.bzT === "none" && (k === "out" || k === "help"));
  cx.pro = 0; c.out = 0; if (right) { cx.pro = 1; c.out = 1; cx.mm = 5; } else if (k === "help") { cx.helpT = 1; c.out = 1; } else if (k !== "out") c.late = 1;
  if (k === "out") c.hot = 1; passGo(cx);
};

/* ---------- Quarterback ---------- */
const LOOK = { b8: ["eight in the box", "a loaded box", "a safety walked down into the box"], b7: ["seven in the box", "a normal front"], b6: ["six in the box", "a light box"], s1: ["one safety deep", "a single high safety"], s2: ["two safeties deep", "both safeties back"], bz: ["{l} is itching to come", "{l} is creeping toward the line", "someone's coming, and it looks like {l}"] };
function preQB(cx) {
  const D = cx.D, aud = G.set.aud !== 0;
  cx.ov = cx.run ? (chance(.5) ? 1 : 0) : 0;
  if (cx.run && RUNS[cx.r].read) return askRead(cx);
  if (!aud) { if (cx.run) { if (cx.ov) shiftRun(cx, -.35); } return go(cx); }
  const box = chance(readRel(.12)) ? D.box : ri(6, 8), sh = chance(readRel(.08)) ? D.sh : 3 - D.sh, bz = D.bz.length ? chance(readRel(-.06)) : chance(.1), who = lastN((D.bz[0] === "S" ? cx.F.S[1] : D.bz[0] === "CB" ? cx.F.CB[2] : cx.F.LB[1]).n), ov = chance(readRel(.05)) ? cx.ov : 1 - cx.ov;
  const look = `${capF(pick(LOOK["b" + box]))}, ${pick(LOOK["s" + sh])}${bz ? `, and ${fill(pick(LOOK.bz), { l: who })}` : ""}.`, call = cx.run ? `${capF(runT(cx))} to ${lastN(cx.F.RB[0].n)}` : cx.scr ? "Screen" : PASSES[cx.p].n + ["", "", ", needs time", ", needs time"][PASSES[cx.p].d];
  const rv = (7 - box) * 4 + (ov && cx.run ? -4 : 0), opts = cx.run ? [["go", "Run it as called", rv], ["flip", `Flip it to the ${sideW(1 - cx.sd)}`, (7 - box) * 4 + (ov ? 2 : -3)], ["hot", "Check to a quick pass", (box - 7) * 4 + (bz ? 3 : 0) - 1]]
    : [["go", "Snap it", 2 + (PASSES[cx.p] && PASSES[cx.p].d >= 2 && bz ? -5 : 0) + (sh === 2 && PASSES[cx.p] && PASSES[cx.p].d === 3 ? -4 : 0)], ["max", "Keep the back in to block", (bz ? 3 : -2) + (PASSES[cx.p] && PASSES[cx.p].d >= 2 ? 1 : -1)], ["hot", "Check to a quick pass", bz ? 4 : -1], ["run", "Check to a run", (7 - box) * 4 - 1 - (M.d === 3 && M.tg > 3 ? 9 : 0)]];
  ask("qb0", `${head()} ${call}. ${look}${cx.run ? ` ${pick(["They're shaded", "The front leans", "They're heavy"])} to the ${sideW(ov ? cx.sd : 1 - cx.sd)}.` : ""}`, opts);
}
function shiftRun(cx, v) { cx.sh0 = (cx.sh0 || 0) + v; }
ANSWER.qb0 = k => {
  const cx = M.cx; cx.a0 = k; if (k !== "go") { M.my.aud = (M.my.aud || 0) + 1; cx.aud = 1; }
  if (cx.run && k !== "hot") { const over = k === "flip" ? !cx.ov : cx.ov; if (k === "flip") cx.sd = 1 - cx.sd; cx.sh0 = over ? -.75 : .55; return go(cx); }
  if (k === "hot") { cx.run = 0; cx.scr = 0; cx.p = pick([0, 1, 2, 3]); cx.fade = 0; assignRoutes(cx); return passGo(cx); }
  if (k === "run") { cx.run = 1; cx.r = pick(["iz", "oz", "draw"]); cx.sh0 = .1; return go(cx); }
  if (k === "max") { cx.pro = 1; cx.R.forEach(x => { if (x.r === "check") x.out = 1; }); } passGo(cx);
};
const RDT = { crash: ["{e} is crashing down on the back", "{e} chases the handoff", "{e} dives inside"], stay: ["{e} stays home, watching you", "{e} sits on the edge", "{e} doesn't bite and squares up to you"] };
function npcRead(cx) { const e = cx.F.DE[1 - cx.sd], q = cx.F.QB[0], cr = chance(.5), right = chance(.52 + (sk(q, "awr") - sk(e, "awr")) / 120); cx.rd = cr ? "crash" : "stay"; cx.keep = (right ? cr : !cr) && chance(.85) ? 1 : 0; cx.kb = cr ? 1.6 : -2.2; if (!cx.keep && !cr) cx.sh0 = .5; else if (!cx.keep) cx.sh0 = -.9; }
function askRead(cx) { const e = cx.F.DE[1 - cx.sd]; cx.rd = chance(.5 + habit("qr", "give") * .25 - habit("qr", "keep") * .25) ? "crash" : "stay"; const seen = cueOf(cx.rd, ["crash", "stay"], .06); ask("qr", `${head()} Zone read ${sideW(cx.sd)}. ${pk(RDT[seen], { e: lastN(e.n) })}.`, [["give", `Give it to ${lastN(cx.F.RB[0].n)}`, seen === "stay" ? 4 : -3], ["keep", "Pull it and run", seen === "crash" ? 4 : -4]]); }
ANSWER.qr = k => { const cx = M.cx, cr = cx.rd === "crash"; noteH("qr", k); cx.right = k === "keep" ? cr : !cr; cx.keep = k === "keep" ? 1 : 0; cx.kb = cr ? 1.7 : -2.4; cx.sh0 = k === "give" ? (cr ? -1.1 : .7) : 0; go(cx); };
const SEPT = [["blanketed", "covered tight", "locked up", "smothered"], ["covered, but close", "in a fight for position", "barely covered"], ["a step open", "coming open", "got half a step"], ["open", "breaking free", "open with room"], ["wide open", "all alone", "uncovered"]];
const sepI = s => s < -.55 ? 0 : s < .15 ? 1 : s < .7 ? 2 : s < 1.35 ? 3 : 4;
function qbLook(cx, i, t) {
  const F = cx.F, last = cx.R.length - 1, x = cx.R[i]; t = Math.max(t, x.t); cx.ri = i; cx.tt = t;
  const ps = x.s + gauss(0, .8 * (1.3 - myA("awr") / 115)), lk = x.lk && chance(clamp(myA("awr") / 115, .2, .9)), gone = cx.TP - t, feel = chance(clamp(.45 + myA("pkt") / 170, .4, .97)), hot = gone <= 0; cx.hot = hot ? 1 : 0;
  const r = cx.PR, side = ["DE", "CB", "S"].includes(r.p) ? pick(["off the edge", "from the outside", "around the corner"]) : pick(["up the middle", "through the middle"]);
  const pock = hot ? `${lastN(r.n)} is ${pick(["on you", "in your lap", "bearing down on you"])}.` : gone < .5 && feel ? pick([`${lastN(r.n)} is coming ${side}.`, `You feel heat ${side}.`, `The pocket is caving in ${side}.`]) : i === 0 ? pick(["The pocket is clean.", "You have time.", "Good protection.", ""]) : gone > 1.2 ? pick(["You still have time.", "The pocket holds.", ""]) : "";
  const rn = x.r === "check" ? "checking down" : `on the ${ROUTES[x.r].n}`, txt = `${cx.F.WR.concat(cx.F.TE, cx.F.RB).length ? lastN(x.w.n) : ""} ${rn}: ${pick(SEPT[sepI(ps)])}${lk ? `, with ${lastN(F.LB[0].n)} lurking underneath` : ""}.`;
  const deep = x.d > 13 ? 1.5 : 0, tv = ps * 5 + deep + (x.r === "check" ? -1.5 : 0) - (lk ? 6 : 0) - (hot ? 2.5 : 0) + 1, cd = cx.R[last], o = [["throw", x.r === "check" ? `Dump it to ${lastN(x.w.n)}` : `Throw it to ${lastN(x.w.n)}`, tv]];
  if (i < last && !(i + 1 === last && cd.out)) { const y = cx.R[i + 1]; o.push(["next", i + 1 === last ? `Look for the checkdown` : `Look to ${lastN(y.w.n)} on the ${ROUTES[y.r].n}`, hot ? -5 : gone < .5 && feel ? -1.5 : 2.6]); }
  o.push(["run", hot ? "Slip away and run" : "Take off running", (myA("spd") - sk(F.LB[0], "spd")) / 7 - (hot ? .5 : i > 1 ? 1.2 : 3) - habit("qs", "run") * 4]); if (!M.two) o.push(["away", "Throw it away", hot ? 0 : -3.4 - (M.d === 4 ? 9 : 0)]); if (hot && !M.two) o.push(["cover", "Cover up and take the sack", -5]);
  const lead0 = i === 0 && (cx.a0 || G.set.aud === 0) ? (G.set.aud === 0 ? `${head()} ${cx.scr ? "Screen" : PASSES[cx.p].n}. ` : "") : "";
  ask("qb", `${lead0}${txt} ${pock}`.trim(), o);
}
ANSWER.qb = k => {
  const cx = M.cx, x = cx.R[cx.ri], hot = cx.hot, r = cx.PR; cx.ch = k; cx.nl = cx.ri;
  if (k === "next") { cx.tt += .42; return qbLook(cx, cx.ri + 1, cx.tt); }
  if (hot) {
    if (!cx.hu) { cx.hu = 1; st(r, "HU"); const b = cx.U[0].b; if (b) st(b, "PR"); }
    if (k === "cover") { cx.cv = 1; return sacked(cx); }
    const ps = lgs(-.95 + (sk(r, "prs") - myA("pkt")) / 24 + clamp(cx.tt - cx.TP, 0, 1.3) * .75 + (k === "away" ? -.5 : k === "run" ? .15 : 0) + (cx.U[1] && cx.U[1].t < cx.tt ? .4 : 0)); if (chance(ps)) return sacked(cx);
  }
  if (k === "run") { const hb = habit("qs", "run"); noteH("qs", "run"); return scramble(cx, (hot ? .1 : cx.ri > 1 ? .5 : -.9) - hb * 3); } noteH("qs", "pass"); if (k === "away") { if (hot && chance(.06)) { say("Flag on you: intentional grounding."); logPlay("Flag on you: intentional grounding."); gr(-1.5); M.my.pen = (M.my.pen || 0) + 1; M.cx = null; tick(6); walkoff(1, 10, 0); M.d = Math.min(4, M.d + 1); return; } return away(cx); }
  cx.qm = hot ? 0 : cx.TP - cx.tt > 1 ? .12 : 0; throwTo(cx, x, hot);
};

/* ---------- Defensive line ---------- */
const DLP = { depth: { speed: -8, bull: 6, inside: 11 }, anchor: { speed: 8, bull: -9, inside: 1 }, square: { speed: 6, bull: 3, inside: -9 }, punch: { speed: 2, bull: -3, inside: 6 } };
const DSETT = { depth: ["{b} has been setting deep", "{b} is on his toes, ready to kick out", "{b} is worried about your speed", "{b} has cheated his outside foot back"], anchor: ["{b} is sitting back in his stance, heavy", "{b} looks braced for the bull rush", "{b} has his feet planted wide", "{b} has dropped his hips early"], square: ["{b} is balanced and patient", "{b} is watching your inside shoulder", "{b} keeps his inside hand cocked", "{b} looks square and ready for a counter"], punch: ["{b} is leaning forward, itching to get his hands on you", "{b} looks ready to jump you", "{b} is up on his fingertips", "{b} wants to hit you first"] };
const DRUN = ["His weight is forward: it smells like run", "His knuckles are white on the ground: run", "The whole line is leaning forward", "They look ready to fire out"], DPASS = ["He's light on his hand: pass", "His weight is back: pass", "The line is sitting back", "They look ready to throw"];
const DLR = { at: { speed: -9, bull: 1, inside: -3, hold: 9 }, in: { speed: -6, bull: 1, inside: 6, hold: 4 }, out: { speed: 1, bull: 0, inside: -10, hold: 7 }, away: { speed: 5, bull: 0, inside: 4, hold: -1 } };
function preDL(cx) {
  const F = cx.F, i = F[cx.me].findIndex(x => x.me), foe = cx.foe = cx.me === "DE" ? F.OT[i] : F.IOL[i === 0 ? 0 : 2], w = { depth: 3, anchor: 3, square: 2.6, punch: 1.4 }; cx.mine = "rush";
  w.depth += habit("dl", "speed") * 6; w.anchor += habit("dl", "bull") * 6; w.square += habit("dl", "inside") * 6; cx.set = wpick(Object.entries(w)); if (cx.me === "DT") { w.depth -= 1; w.anchor += 1; }
  if (cx.run) { const s = cx.sd, z = RUNS[cx.r].z; cx.where = i !== s ? "away" : cx.me === "DE" ? (z ? "out" : chance(.5) ? "at" : "in") : z ? "out" : "at"; }
  const rl = readRel(-.02), runC = chance(rl) ? cx.run : (chance(passRate(cx.o)) ? 0 : 1), sc = cueOf(cx.set, ["depth", "anchor", "square", "punch"], .04), show = !runC || chance(.35);
  const pp = 1 - (runC ? .72 : .2), v = k => pp * (k === "hold" ? -9 : DLP[sc][k]) + (1 - pp) * ({ speed: -4, bull: 1, inside: -2, hold: 7 }[k]);
  ask("dl", `${head()} ${pick(runC ? DRUN : DPASS)}.${show ? ` ${pk(DSETT[sc], { b: lastN(foe.n) })}.` : ` ${lastN(foe.n)} is across from you.`}`, [["speed", cx.me === "DE" ? "Speed rush around the edge" : "Swim through the gap", v("speed")], ["bull", "Bull rush", v("bull")], ["inside", cx.me === "DE" ? "Fake out and cut inside" : "Spin off his block", v("inside")], ["hold", "Hold your gap and read the run", v("hold")]]);
}
// The edge and the counter are won with speed and quickness, the bull rush and the run with strength
function dlEdge(cx, k) { const b = cx.foe, t = cx.me === "DT"; return k === "bull" || k === "hold" ? edge("str", b, "str", t ? -1 : 4) : k === "speed" && !t ? edge("spd", b, "qck", -1) : edge("qck", b, "qck", t ? 2 : -3); }
ANSWER.dl = k => { const cx = M.cx; cx.ch = k; noteH("dl", k); cx.mm = cx.run ? worth("dlr", DLR[cx.where][k]) : worth("dl", k === "hold" ? -14 : DLP[cx.set][k]); cx.mm += dlEdge(cx, k); if (k === "hold" && !cx.run) { cx.hold = 1; if (cx.scr) cx.ar = "dlscr"; } go(cx); };
const FNS = { set: ["he's winding up to throw", "he's set, with the ball cocked", "his arm is going back"], step: ["he's stepping up in the pocket", "he's climbing away from you", "he slides up in the pocket"], flee: ["he sees you and starts to run", "he's spinning out", "he's looking for a way out"] };
const FNM = { set: { sack: .55, strip: .25, contain: -.7, bat: -2 }, step: { sack: 0, strip: -.35, contain: .6, bat: -2 }, flee: { sack: -.8, strip: -.9, contain: .8, bat: -3 } };
function askFinish(cx, t, x) { const q = cx.F.QB[0], w = { set: 4, step: 2.6, flee: 1.6 + Math.max(0, (sk(q, "spd") - 60) / 9) }; cx.fst = wpick(Object.entries(w)); cx.hx = cx.R.indexOf(x); cx.ht = t; const seen = cueOf(cx.fst, ["set", "step", "flee"], .12), b = cx.U[0].b, T = FNM[seen]; ask("fn", `${b ? pick([`You beat ${lastN(b.n)}`, `You're past ${lastN(b.n)}`, `${lastN(b.n)} can't hold you`, `You shed ${lastN(b.n)}`]) : "You come through untouched"}. ${lastN(q.n)} is right there, and ${pick(FNS[seen])}.`, [["sack", "Drive through his chest", T.sack * 7], ["strip", "Chop at the ball", T.strip * 7 + 1.5], ["contain", "Break down and trap him", T.contain * 7], ["bat", "Get your hands up", seen === "set" ? 0 : -5]]); }
ANSWER.fn = k => { const cx = M.cx, x = cx.R[Math.max(0, cx.hx)]; cx.fk = k; cx.fin = FNM[cx.fst][k] - .82; if (k === "strip") cx.strip = 1; if (k === "bat") { if (cx.fst === "set" && chance(.34 + (myA("jmp") - 60) / 200)) { st(mePl(), "PD"); hi("PD"); st(cx.F.QB[0], "PA"); M.st[cx.o].pa++; gr(1.2); return tell(cx, { inc: 1, bat: 1 }, { inc: 1 }); } } heat(cx, cx.ht, x); };

/* ---------- Linebacker ---------- */
const LBK = { inr: ["The line fires straight out", "The guard is coming right at you", "The back takes it downhill"], outr: ["The line is reaching sideways", "Everything flows {s}", "The tackle pulls {s} and the back stretches wide"], ctr: ["The back starts {s}, but the far guard is pulling the other way", "Something's off: the back goes {s} and a guard goes the other way", "First step {s}, then the guard pulls back across"], pa: ["The back takes a fake, but the linemen are standing up", "The quarterback shows the ball, but nobody is firing out", "It looks like run, except the tackles are setting back"], pass: ["The line stands up to block", "The tackles kick back", "High hats: it's a pass"], scr: ["The rush is getting home too easily", "The linemen let their men go", "The back is slipping out behind the rush"] };
const LBM = { inr: { shoot: 6, fit: 7, scrape: -6, drop: -12 }, outr: { shoot: -6, fit: -1, scrape: 9, drop: -8 }, ctr: { shoot: -10, fit: 8, scrape: -8, drop: -5 }, pa: { shoot: -9, fit: -4, scrape: -8, drop: 9 }, pass: { shoot: 0, fit: -5, scrape: -4, drop: 8 }, scr: { shoot: 0, fit: 5, scrape: 8, drop: -5 } };
const LBL = { shoot: "Shoot the gap", fit: "Step up and fill", scrape: "Scrape outside", drop: "Drop into coverage" };
function preLB(cx) {
  const F = cx.F, i = F.LB.findIndex(x => x.me), D = cx.D, bl = D.bz.includes("LB") && i === 1; cx.foe = cx.run ? pick([F.IOL[1], F.TE[0], F.IOL[2]]) : F.RB[0]; cx.sw2 = chance(.5) ? "left" : "right";
  if (bl) { cx.mine = "rush"; cx.bzS = wpick([["back", 3], ["open", 3], ["slide", 2.4]]); const seen = cueOf(cx.bzS, ["back", "open", "slide"], .05); return ask("lbz", `${head()} You're blitzing. ${pick({ back: [`${lastN(F.RB[0].n)} has already spotted you`, `${lastN(F.RB[0].n)} is staring right at you`], open: ["The center is looking the other way", "Nobody has picked you out"], slide: ["The line is sliding your way", "The guard points straight at you"] }[seen])}.`, [["time", "Time the snap and go full speed", seen === "open" ? 6 : -1], ["power", "Run through the back", seen === "back" ? 5 : -2], ["loop", "Fake it, then loop outside", seen === "slide" ? 6 : -2]]); }
  cx.mine = "fit"; cx.key = cx.run ? (RUNS[cx.r].trick ? "ctr" : RUNS[cx.r].z ? "outr" : "inr") : cx.scr ? "scr" : PASSES[cx.p].pa ? "pa" : "pass"; const like = { inr: ["inr", "outr", "pa"], outr: ["outr", "ctr", "inr"], ctr: ["ctr", "outr"], pa: ["pa", "inr"], pass: ["pass", "scr", "pa"], scr: ["scr", "pass"] }[cx.key], seen = cueOf(cx.key, like, .1);
  const a = D.man ? `You have ${pick([lastN(F.TE[0].n), lastN(F.RB[0].n)])} man to man.` : pick(["You have the middle in zone.", "Zone, and you have the hook.", "You're in zone underneath."]);
  ask("lb", `${head()} ${a} ${fill(pick(LBK[seen]), { s: cx.sw2 })}.`, Object.keys(LBL).map(k => [k, LBL[k], LBM[seen][k]]));
}
ANSWER.lb = k => { const cx = M.cx; cx.ch = k; cx.mm = worth(cx.run ? "lb" : "lbp", LBM[cx.key][k]) + (cx.run ? k === "fit" ? edge("str", cx.foe, "str", cx.foe.p === "TE" ? 2 : 9) : k === "scrape" ? edge("spd", cx.F.RB[0], "spd", 7) : k === "shoot" ? edge("qck", cx.foe, "qck", cx.foe.p === "TE" ? -2 : -7) : 0 : 0); noteH("lb", k); if (!cx.run) { cx.ar = "lb" + k; if (k === "shoot") cx.gd = 1; } go(cx); };
ANSWER.lbz = k => { const cx = M.cx; cx.ch = k; const g1 = { time: "open", power: "back", loop: "slide" }[k] === cx.bzS; cx.right = g1; cx.mm = worth("lbz", g1 ? 10 : -5);
  if (k === "time" && chance(clamp(.075 - (myA("dis") - 50) / 900, .015, .13))) { say("Flag on you: offside. You jumped it."); logPlay("Flag on you: offside."); gr(-1.4); M.my.pen = (M.my.pen || 0) + 1; M.cx = null; walkoff(0, RL().pen.off, 0); return; } go(cx); };

/* ---------- Corner ---------- */
const RTC = { in: ["{w} is split wide with room inside", "{w} keeps looking at the middle of the field", "{w} has his inside foot back", "{w} lines up wide, leaning in"], out: ["{w} has cut his split down tight", "{w} is lined up close, with room outside", "{w} glances at the sideline", "{w} is tight to the formation"], settle: ["{w} is chopping his feet, not running", "{w} looks at the sticks", "{w} checks how deep you are, then the chains", "{w} comes out half speed"], vert: ["{w} is in a sprinter's stance", "{w} is staring over your head", "{w} digs in like he's running a forty", "{w} looks past you to the end zone"], run: ["{w} is looking at your chest, not the field", "{w} is squared up like a blocker", "{w} doesn't look like a man running a route", "{w} is standing up, hands low"] };
const CBM = { in: { press: 4, off: -4, in: 9, out: -8, sit: 5 }, out: { press: 3, off: -4, in: -8, out: 9, sit: 5 }, settle: { press: 4, off: -6, in: 0, out: 0, sit: 10 }, vert: { press: -5, off: 9, in: 0, out: 1, sit: -14 }, run: { press: -4, off: -2, in: 0, out: 5, sit: 2 } };
const CBL = { press: "Press him at the line", off: "Give him a cushion", in: "Take away the inside", out: "Take away the outside", sit: "Sit on the short route" };
function preCB(cx) {
  const F = cx.F, i = F.CB.findIndex(x => x.me), D = cx.D, w = F.WR[i]; cx.foe = w; if (D.bz.includes("CB") && i === 2) { cx.mine = "rush"; cx.foe = F.RB[0]; cx.mm = 0; return ask("cbz", `${head()} Corner blitz off the slot.`, [["go", "Time it and come flat out", 1], ["hide", "Hide it until the last second", 1]]); }
  cx.mine = cx.run ? "fit" : "cov"; const x = !cx.run && cx.R.find(r => r.w === w); cx.rk = cx.run ? "run" : x ? (x.d > 17 ? "vert" : ROUTES[x.r].k) : "settle"; if (x) x.c = F.CB[i]; if (x && !cx.scr) counterRoute(cx, x);
  const seen = cueOf(cx.rk, ["in", "out", "settle", "vert", "run"], .02), sty = STYLES.WR[w.s][0];
  ask("cb", `${head()} ${D.man ? `Man on ${lastN(w.n)}` : D.sh === 2 ? "Two deep, and you have the flat" : "Zone, and you have the deep third"}.${M.my.seen && M.my.seen[w.id] ? "" : ` ${lastN(w.n)} is a ${sty}.`} ${pk(RTC[seen], { w: lastN(w.n) })}.`, Object.keys(CBL).map(k => [k, CBL[k], CBM[seen][k]])); (M.my.seen = M.my.seen || {})[w.id] = 1;
}
// A receiver who has seen you do the same thing all day runs the route that beats it
const CBCT = { press: ["go", "slant"], off: ["hitch", "curl", "come"], in: ["out", "qout", "corner"], out: ["slant", "dig", "post"], sit: ["go", "go", "post"] };
function counterRoute(cx, x) { const k = Object.keys(CBCT).sort((a, b) => habit("cb", b) - habit("cb", a))[0]; if (!chance(habit("cb", k) * .75 - .2)) return; x.r = pick(CBCT[k]); x.d = Math.min(ROUTES[x.r].d, togoal() + 2); cx.rk = x.d > 17 ? "vert" : ROUTES[x.r].k; }
ANSWER.cb = k => { const cx = M.cx; cx.ch = k; noteH("cb", k); let m = CBM[cx.rk][k]; if (k === "press") m += (myA("str") - sk(cx.foe, "rel")) / 9; cx.mm = worth("cb", m); if (k === "sit") cx.jump = 1; go(cx); };
ANSWER.cbz = k => { const cx = M.cx; cx.ch = k; cx.mm = k === "hide" ? 5 : 2 + gauss(0, 4); go(cx); };

/* ---------- Safety ---------- */
const SCU = { run: ["The line fires out and the back has it", "It's a handoff", "The back takes it and runs"], short: ["The quarterback takes a quick drop", "It's a three-step drop", "The ball is coming out fast"], mid: ["The quarterback is reading the middle", "He's looking at the crossers", "His eyes are on the middle of the field"], star: ["He keeps looking at {w}", "He's staring down {w}", "{w} is running and the quarterback is watching him"], deep: ["Two receivers are flying up the other side", "He's looking deep, away from {w}", "The far side is going deep"], pa: ["The back takes it, but the line isn't firing out", "It looks like run, but the tackles are setting back", "The quarterback turns his back with the ball on his hip"] };
const SM = { run: { deep: -5, lean: -6, rob: 0, fill: 10 }, short: { deep: -1, lean: -1, rob: 6, fill: 3 }, mid: { deep: 0, lean: -3, rob: 10, fill: -7 }, star: { deep: 4, lean: 10, rob: -8, fill: -12 }, deep: { deep: 9, lean: -7, rob: -9, fill: -13 }, pa: { deep: 9, lean: 4, rob: -4, fill: -14 } };
function preS(cx) {
  const F = cx.F, i = F.S.findIndex(x => x.me), D = cx.D, star = F.WR[0]; if (D.bz.includes("S") && i === 1) { cx.mine = "rush"; cx.foe = F.RB[0]; return ask("cbz", `${head()} Safety blitz.`, [["go", "Time it and come flat out", 1], ["hide", "Hide it until the last second", 1]]); }
  cx.mine = cx.run ? "fit" : "cov"; cx.foe = cx.run ? F.TE[0] : star; const p = !cx.run && !cx.scr ? PASSES[cx.p] : null, dx = p && cx.R.find(r => r.d > 17);
  cx.sk2 = cx.run ? "run" : cx.scr ? "short" : p.pa && p.d === 3 ? "pa" : dx && dx.w === star ? "star" : p.d === 3 ? "deep" : p.d === 0 ? "short" : "mid"; const like = { run: ["run", "pa"], short: ["short", "mid"], mid: ["mid", "star", "short"], star: ["star", "mid", "deep"], deep: ["deep", "star"], pa: ["pa", "run"] }[cx.sk2], seen = cueOf(cx.sk2, like, .1);
  ask("sf", `${head()} ${D.sh === 2 ? pick(["You have a deep half.", "Two deep, half the field is yours."]) : i ? pick(["You're the robber.", "You're down near the box."]) : pick(["You're alone in the deep middle.", "Single high, and it's you."])} ${fill(pick(SCU[seen]), { w: lastN(star.n) })}.`, [["deep", "Stay on top of everything", SM[seen].deep], ["lean", `Lean toward ${lastN(star.n)}`, SM[seen].lean], ["rob", "Jump the middle", SM[seen].rob], ["fill", "Come down and hit somebody", SM[seen].fill]]);
}
ANSWER.sf = k => { const cx = M.cx; cx.ch = k; noteH("sf", k); cx.mm = worth(cx.run ? "sf" : "sfp", SM[cx.sk2][k]); if (!cx.run) { cx.ar = "s" + k; const me = mePl(); let took = 0; cx.R.forEach(x => { const RT = ROUTES[x.r]; if (!took && (k === "rob" && (RT.k === "in" && x.d < 18 || x.r === "stick") || k === "deep" && x.d > 17 || k === "lean" && x.w === cx.F.WR[0] && x.d > 8 || k === "fill" && x.d < 3)) { x.c = me; took = 1; } else if (x.c === me) x.c = cx.F.S[1 - cx.F.S.indexOf(me)] || cx.F.S[0]; }); } go(cx); };
// What a linebacker or safety does to the routes around him, beyond the man he ends up on
function areaFx(cx, x) {
  const RT = ROUTES[x.r], deep = x.d > 17, me = mePl(), z = (sk(me, "zcv") - sk(x.w, "rte")) / 70, a = cx.ar;
  if (a === "sdeep") return deep ? -.32 - z : .08; if (a === "slean") return x.w === cx.F.WR[0] ? -.45 - z : deep ? .4 : .08; if (a === "srob") return deep ? .62 : RT.k === "in" || RT.k === "settle" ? -.42 - z : .05; if (a === "sfill") return deep ? .95 : x.d < 4 ? -.3 : .35;
  if (a === "lbdrop") return x.d < 18 && RT.k !== "out" ? -.3 - z : 0; if (a === "lbshoot") return x.d < 18 && RT.k !== "out" ? .45 : .1; if (a === "lbfit") return x.d < 16 ? .25 : .1; if (a === "lbscrape") return RT.k === "out" ? -.2 : .3; if (a === "dlscr") return cx.scr ? -.6 : 0; return 0;
}

/* ---------- The ball is in the air, or the runner is coming at you ---------- */
const BLT = { tight: ["You're in his hip pocket", "You're right with him", "You're step for step"], step: ["He has a step on you", "You're trailing by a step", "He's got half a yard on you"], beat: ["He's behind you", "You're beaten", "He's got you by two steps"] };
function askBall(cx) {
  const x = cx.x, s = x.s < .12 ? "tight" : x.s < .72 ? "step" : "beat", deep = x.d > 13, w = lastN(x.w.n), ez = cx.ez = x.d >= togoal() ? 1 : 0; cx.bs = s;   // ez: a catch there is a score
  ask("bl", `${lastN(cx.F.QB[0].n)} throws ${cx.hd ? "under pressure " : ""}at ${w} on the ${x.r === "check" ? "checkdown" : ROUTES[x.r].n}. ${pick(BLT[s])}.`, [["pick", "Go for the interception", s === "tight" ? 6 : s === "step" ? -1 : -8], ["swat", "Knock it down", s === "tight" ? 3 : s === "step" ? 6 : -1], ez ? ["hit", "Hit him as it gets there", s === "beat" ? 5 : s === "step" ? 2 : -1] : ["hit", "Let him catch it and hit him", s === "beat" ? (deep ? 3 : 6) : -2], ["grab", "Grab him and take the flag", s === "beat" && (M.two || deep && togoal() > 12) ? 4 : -9]]);
}
ANSWER.bl = k => {
  const cx = M.cx, x = cx.x, s = cx.bs; cx.bk2 = k; if (k === "grab") { cx.smart = s === "beat" && (M.two || x.d > 13 && togoal() > 12) ? 1 : 0; return interference(cx); }
  const b = (myA("bal") - sk(x.w, "hnd")) / 60, m = k === "pick" ? { d: s === "tight" ? .25 : -.2, i: (s === "tight" ? .85 : s === "step" ? .35 : 0) + b, yac: s === "tight" ? 1.1 : s === "step" ? 1.9 : 2.8, pi: .03 } : k === "swat" ? { d: (s === "tight" ? .45 : s === "step" ? .65 : -.1) + b, ni: .9, yac: s === "beat" ? 2.4 : 1.25, pi: s === "beat" ? .1 : .04 } : cx.ez ? { d: s === "beat" ? .5 : .3, ni: 1.2, yac: .12, pi: .07 } : { d: s === "beat" ? .18 : -.1, ni: 1.2, yac: .12, pi: .005 }; if (cx.jump && s !== "beat") m.i = (m.i || 0) + .3; resolveThrow(cx, m);
};
const TKC = { lower: ["{c} drops his shoulder", "{c} is coming right through you", "{c} gets low and drives at you"], dance: ["{c} is dancing, waiting on you", "{c} chops his feet in front of you", "{c} is hunting for a way around you"], loose: ["{c} is swinging the ball wide", "{c} has the ball away from his body", "{c} is carrying it like a loaf of bread"], high: ["{c} is running upright", "{c} doesn't see you", "{c} is looking the other way"] };
const TKM = { lower: { wrap: -1, low: 9, hit: -4, strip: -9 }, dance: { wrap: 9, low: -6, hit: -9, strip: -11 }, loose: { wrap: 5, low: 1, hit: 2, strip: 1 }, high: { wrap: 5, low: 0, hit: 9, strip: -7 } };
function askTackle(cx) {
  const c = cx.car, sty = styleN(c), w = { lower: 2.4 + (/power|big|blocker/.test(sty) ? 2.4 : 0), dance: 2.4 + (/slippery|speed|slot/.test(sty) ? 2.2 : 0), loose: 1 + Math.max(0, (60 - sk(c, "sec")) / 18), high: 2 }; cx.ts = wpick(Object.entries(w)); const seen = cueOf(cx.ts, ["lower", "dance", "loose", "high"], .1), y = Math.round(cx.y), T = TKM[seen];
  const pass = !cx.run && !cx.scrm, at = !pass ? (y <= 0 ? ", still in the backfield" : y < 4 ? "" : `, ${yds(y)} downfield`) : cx.cov && cx.cov.me ? "" : `, ${yds(y)} downfield`, pre = pass && cx.cov && cx.cov.me && !cx.miss ? pick(["He has it. ", "Caught. ", "He brings it in. "]) : "";
  ask("tk", `${cx.run && cx.res != null ? (cx.res > .3 ? pick(["You read it.", "You're there first.", "You beat the block."]) : cx.res < -.4 ? pick(["You fight back into it.", "You're late, but you've got a shot."]) : "") + " " : ""}${pre}${pk(TKC[seen], { c: lastN(c.n) })}${at}.`.trim(), [["wrap", "Wrap him up", T.wrap], ["low", "Take his legs", T.low], ["hit", "Unload on him", T.hit + 1], ["strip", "Go for the ball", T.strip + (seen === "loose" ? 6 : 0)]]);
}
ANSWER.tk = k => { const cx = M.cx, m = worth("tk", TKM[cx.ts][k]); cx.tkk = k; noteH("tk", k); const f = k === "strip" ? (cx.ts === "loose" ? 8 : 3.4) : k === "hit" ? (cx.ts === "high" ? 2.8 : cx.ts === "loose" ? 2.2 : 1.4) : cx.ts === "loose" ? 1.2 : .7; if (hit(cx, { t: m, f, fw: k === "hit" ? .3 : k === "low" ? .6 : 1 })) { hi("MT"); st(mePl(), "MT"); cx.miss = 1; gr(-1.1); return carry(cx); } down(cx); };
