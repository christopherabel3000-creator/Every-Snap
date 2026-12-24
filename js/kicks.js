// Every Snap: kicking and punting for kickers, and covering kicks for backups, who earn trust that way.
"use strict";

/* ---------- Field goals and extra points ---------- */
// The wind you feel isn't always the wind up there. d: 0 behind you, 1 in your face, 2 left to right, 3 right to left
const WINDT = [["at your back", "behind you"], ["in your face", "right at you"], ["left to right", "across, left to right"], ["right to left", "across, right to left"]];
function windNow() { const w = M.wx; if (w.k === "in" || w.w < 4) return { d: -1, w: 0, t: w.k === "in" ? "" : pick(["No wind.", "It's still.", ""]) }; const real = chance(.82) ? w.d : ri(0, 3), told = chance(readRel(.12)) ? real : w.d; return { d: real, w: w.w, seen: told, t: `Wind ${pick(WINDT[told])}, about ${w.w}.` }; }
const drift = W => W.d >= 2 ? W.w / 8 : 0;      // a cross wind moves the ball; 8 miles an hour is a yard or two
const aimMod = (k, W) => { const dr = drift(W), right = W.d === 2 ? "left" : W.d === 3 ? "right" : ""; if (k === "mid") return dr ? .1 - .75 * dr : .2; if (k === "drive") return -.3 - .22 * dr + (W.d === 1 ? .55 : 0); return right ? (k === right ? .15 - .12 * dr : -.5 - 1.1 * dr) : -.9; };
function kickOpts(W, d) { const S = Object.assign({}, W, { d: W.seen == null ? -1 : W.seen }), long = d > 25 + .44 * myA("kpw") - 6; return [["mid", "Straight down the middle"], ["left", "Start it at the left upright"], ["right", "Start it at the right upright"], ["drive", "Drive it low and hard"]].map(([k, l]) => [k, l, aimMod(k, S) * 8 + (k === "drive" && long ? 3 : 0)]); }
function askFG() {
  const d = fgDist(M.y), W = windNow(), m = lead(M.me), crunch = lateGame() && m <= 0 && m >= -3; M.meOn = 1; M.my.sn++; if (M.drv) { M.drv.on = 1; M.drv.lo = 1; }
  M.cx = { W, me: "K" }; ask("fg", `${M.d} down, and it's you from ${d} yards.${W.t ? " " + W.t : ""}${M.wx.n ? ` ${M.wx.n}.` : ""}${crunch ? ` ${clockT(M.t)} left. ${scoreT()}.` : ""}`.replace(/^\d down/, `${ord(M.d)} down`), kickOpts(W, d));
}
ANSWER.fg = k => { const W = M.cx.W, me = mePl(); M.cx = null; tireAll(); fieldGoal(me, aimMod(k, W) + (lateGame() ? (myA("cmp") - 55) / 60 : 0) + (k === "drive" ? .1 : 0), k === "drive" ? .1 : 0); };
function askTry(back) { const W = windNow(), d = (M.lv === "pro" ? 33 : 20) + back; M.my.sn++; M.meOn = 1; M.cx = { W, back, me: "K" }; ask("xp", `Touchdown, ${mine(M.pos) ? "and" : "but"} you're on for the extra point. ${W.t}`.trim(), kickOpts(W, d)); }
ANSWER.xp = k => { const { W, back } = M.cx, me = mePl(); M.cx = null; M.meOn = 0; const n0 = M.sc[M.me]; kickTry(M.me, me, myA("kac"), aimMod(k, W) * .8 + (lateGame() ? (myA("cmp") - 55) / 70 : 0), back || 0); gr(M.sc[M.me] > n0 ? .3 : -1.7); };

/* ---------- Kickoffs and punts ---------- */
const KOS = { burner: ["{r} is back there, the fastest man they have", "They've put {r} deep, and he can fly"], plain: ["{r} is deep", "{r} waits at the goal line"], up: ["Their front line is cheating back early", "They're setting up a wall on the right"] };
function askKickoff() {
  const r = 1 - M.me, L = M.lu[r].WR.concat(M.lu[r].RB).sort((a, b) => sk(b, "spd") - sk(a, "spd"))[0], W = windNow(), s = sk(L, "spd") > stLvl(r) + 13 && chance(.6) ? "burner" : chance(.4) ? "up" : "plain"; M.my.sn++; M.meOn = 1; M.cx = { W, ks: s, me: "K" };
  const must = lead(M.me) < 0 && M.q === 4 && M.t < 130 && lead(M.me) >= -16;
  const o = [["deep", M.lv === "pro" ? "Kick it through the end zone" : "Kick it deep", s === "burner" ? 4 : 1 + (W.seen === 0 ? 1 : W.seen === 1 ? -2 : 0)], ["high", M.lv === "pro" ? "Hang it up short of the goal line" : "Hang it high at the five", s === "plain" ? 3 : 0], ["corner", "Angle it to the corner", 1 + (myA("kac") - 60) / 14], ["squib", M.lv === "pro" ? "Knuckle it low into the landing zone" : "Squib it", s === "up" ? 4 : s === "burner" ? 2 : -2]]; if (must) o.push(["onside", "Onside kick", M.t < 120 ? 9 : 3]);
  ask("ko", `You're kicking off. ${pk(KOS[s], { r: lastN(L.n) })}. ${W.t}`.trim(), o);
}
ANSWER.ko = k => {
  const { W, ks } = M.cx, base = stLvl(1 - M.me); M.cx = null; M.meOn = 0; if (k === "onside") return onsideKick(M.me, (myA("kac") - base) / 220);
  const leg = myA("kpw") + gauss(0, 6) + (W.d === 0 ? W.w * .4 : W.d === 1 ? -W.w * .5 : 0), y0 = RL().kick.tb; let cov = 0, L = leg, hang = 0;
  if (k === "deep") L += M.lv === "pro" ? 90 : 4; if (k === "high") { hang = 1; cov = ks === "plain" ? 4 : ks === "burner" ? -3 : 0; L -= 4; }
  if (k === "corner") { if (chance(clamp(.13 - (myA("kac") - base) / 260, .03, .3))) { say("It sails out of bounds. A flag, and they start with good field position."); gr(-1.4); tick(0); return newDrive(1 - M.me, M.lv === "pro" ? 40 : 35); } hang = 1; cov = 2.6 + (myA("kac") - base) / 14; }
  if (k === "squib") { hang = 1; cov = ks === "up" ? 3.6 : ks === "burner" ? 1.8 : -5; L -= 25; }
  returnKick(L, hang, cov); if (M.drv && M.drv.t === 1 - M.me && M.ph === "play") { const s = M.drv.y0, ex = M.lv === "pro" ? 30 : 25; say(s === y0 && (k === "deep" || L > base + 15) ? "Touchback." : `They start at ${spotT(s, 1 - M.me)}.`); gr(clamp((ex - s) / 9, -1.5, 1.2)); }
};
const PTS = { rush: ["They're bringing the house", "The edges are loaded: they want a block", "Ten men are up on the line"], back: ["{r} is standing way back", "{r} is fifty yards deep, giving you room to roll it"], norm: ["{r} is back to return it", "{r} waits at the usual depth"] };
function askPunt() {
  const r = 1 - M.me, L = M.lu[r].CB.concat(M.lu[r].WR).sort((a, b) => sk(b, "elu") - sk(a, "elu"))[0], yg = togoal(), s = wpick([["rush", 2], ["back", yg > 60 ? 3 : .5], ["norm", 4]]), seen = cueOf(s, ["rush", "back", "norm"], .15); M.my.sn++; M.meOn = 1; if (M.drv) { M.drv.on = 1; M.drv.lo = 1; } M.cx = { ps: s, me: "K" };
  ask("pt", `4th down, and you're punting from ${spotT(M.y)}. ${pk(PTS[seen], { r: lastN(L.n) })}.`, [["boom", "Hit it as far as you can", yg > 65 ? 2 : -3], ["hang", "Hang it up for a fair catch", seen === "norm" ? 3 : 1], ["corner", "Angle it for the corner", yg < 58 ? 5 : -1], ["quick", "Get it off fast and let it roll", seen === "rush" ? 6 : seen === "back" ? 5 : -2]]);
}
ANSWER.pt = k => {
  const s = M.cx.ps, me = mePl(), yg = togoal(); M.cx = null; M.meOn = 0; const near = yg < 58, o = { boom: { d: 6, hang: -.16, rx: 1.9, boom: 1, blk: s === "rush" ? .07 : 0, pin: .12 }, hang: { d: s === "norm" ? -.5 : -3, hang: .3, rx: .6, blk: s === "rush" ? .06 : 0, pin: .4 }, corner: { d: near ? 0 : -5, hang: .2, pin: .75, blk: s === "rush" ? .04 : 0 }, quick: { d: s === "back" ? 7 : s === "rush" ? 1 : -5, hang: s === "norm" ? -.1 : .12, pin: .15 } }[k];
  if (k === "corner" && chance(clamp(.12 - (myA("pnt") - 60) / 400, .04, .22))) o.d -= 13; punt(me, o);
};

/* ---------- Covering kicks ---------- */
const CVS = { wedge: ["Two men have you lined up", "A double team is waiting for you", "Two blockers slide together in front of you"], single: ["One blocker squares you up", "One man is in your way", "A blocker plants himself in front of you"], open: ["Nobody has picked you up", "You have a clean lane", "The blockers all slide away from you"], away: ["The return is going the other way", "Everything is flowing away from you", "They've set up on the far side"] };
const CVM = { wedge: { split: 6, rip: -3, lane: 1, fly: -5 }, single: { split: -4, rip: 7, lane: 2, fly: -2 }, open: { split: -4, rip: -3, lane: 2, fly: 8 }, away: { split: -5, rip: -3, lane: 7, fly: -4 } };
const CVL = { fly: "Fly to the ball", rip: "Rip through the block", split: "Split the two of them", lane: "Stay in your lane" };
// Backups at these positions run down on kicks
function coverMan() { const L = M.lu[M.me][G.p.pos], i = L.findIndex(x => x.me); return !M.my.out && !M.garb[M.me] && i >= POS[G.p.pos].slots && ["RB", "WR", "TE", "LB", "CB", "S", "DE"].includes(G.p.pos) && !M.jv; }
function askCover(kind, leg) {
  const s = wpick([["wedge", 2.4], ["single", 3.4], ["open", 2.2], ["away", 2.4]]), seen = cueOf(s, ["wedge", "single", "open", "away"], .1); M.meOn = 1; M.my.sn++; M.my.stn = (M.my.stn || 0) + 1; M.cx = { cs: s, ck: kind, leg, me: G.p.pos };
  ask("cv", `${kind === "ko" ? pick(["Kickoff, and you're on the coverage team.", "You're running down on the kickoff.", "Kickoff coverage."]) : pick(["You're on punt coverage.", "Punt team, and you're running down."])} ${pick(CVS[seen])}.`, Object.keys(CVL).map(k => [k, CVL[k], CVM[seen][k]]));
}
ANSWER.cv = k => {
  const { cs, ck, leg } = M.cx, foe = pick(M.lu[1 - M.me].LB), v = duel(myA("spd") * .4 + myA("tkl") * .35 + myA("tgh") * .25, foe.o - 4, CVM[cs][k], 12), win = v > .5; M.cx = null; M.meOn = 0; noteH("cv", k);
  const tk0 = win && chance(cs === "away" && k === "lane" ? .2 : .42), w = { wedge: "They doubled you", single: "One man had you", open: "You were free", away: "It went the other way" }[cs];
  say(tk0 ? `${w}, and you ${pick(["made the tackle", "got there and brought him down", "buried the returner"])}.` : win ? `${w}, and you ${pick(["did your job", "forced him to cut back into help", "held your spot"])}.` : v > -.6 ? `${w}, and you ${pick(["got tied up", "were a step slow", "didn't get there"])}.` : `${w}, and you ${pick(["got knocked out of the play", "ended up on your back", "ran yourself out of it"])}.`);
  gr(tk0 ? 1.1 : win ? .5 : v > -.6 ? -.1 : -.8); if (tk0) { st(mePl(), "TK"); hi("STK"); } hi(win ? "stw" : "stl");
  const cov = clamp(v * .5, -.8, .9); if (ck === "ko") returnKick(leg, 0, cov); else punt(pnter(M.me), { hang: cov * .12 });
};
const pnter = t => M.lu[t].P ? M.lu[t].P[0] : M.lu[t].K[0];
