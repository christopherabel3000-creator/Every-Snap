// Every Snap: how a play is told. Your part first, then what happened, in one or two short sentences.
"use strict";
const RUNW = {
  loss: ["{c} is dropped for a loss of {n}", "{c} is swallowed up behind the line, a loss of {n}", "{c} has nowhere to go and loses {n}", "{t} meets {c} in the backfield for a loss of {n}"],
  none: ["{c} gets nothing", "{c} is stopped at the line", "No gain for {c}", "{t} stuffs {c} for no gain", "{c} runs into a wall"],
  short: ["{c} gets {n}", "{c} picks up {n}", "{c} pushes ahead for {n}", "{c} fights for {n}", "{c} squeezes out {n}", "{t} stops {c} after {n}", "{c} takes it for {n}"],
  mid: ["{c} runs for {n}", "{c} finds room for {n}", "{c} slips through for {n}", "{c} goes for {n} before {t} brings him down", "{c} gets loose for {n}", "{c} churns out {n}", "{c} hits the crease for {n}"],
  long: ["{c} breaks through for {n}", "{c} gets to the second level and goes for {n}", "{c} rips off {n}", "{c} is loose for {n} before {t} catches him", "{c} runs away from people for {n}", "{c} takes off for {n}"],
  huge: ["{c} is gone, {n} yards down the field", "{c} breaks it wide open for {n}", "{c} outruns everyone but {t} for {n}", "{c} explodes for {n}"]
};
const YOUR = {
  loss: ["You're dropped for a loss of {n}", "{t} gets you behind the line. You lose {n}", "Nowhere to go. You lose {n}", "You're swallowed up for a loss of {n}"],
  none: ["You're stopped at the line", "No gain", "{t} stands you up for nothing", "You run into a pile and go nowhere"],
  short: ["You get {n}", "You push ahead for {n}", "You fight for {n}", "{t} brings you down after {n}", "You take what's there, {n}"],
  mid: ["You pick up {n}", "You gain {n} before {t} gets you down", "You're down after {n}", "Good for {n}", "You run for {n}", "You carry it for {n}"],
  long: ["You break off {n}", "You go for {n} before {t} drags you down", "You rip off {n}", "You're finally caught after {n}", "You run it for {n}"],
  huge: ["You're loose for {n} yards", "You break it open for {n}", "Nobody touches you until {n} yards later", "You take it {n} yards before {t} runs you down"]
};
const PASSW = {
  zero: ["{q} hits {c} for no gain", "{c} is tackled as soon as he catches it, no gain"],
  neg: ["{q} finds {c}, who loses {n}", "{q} dumps it to {c} and it goes backward, {n}"],
  short: ["{q} hits {c} for {n}", "{q} finds {c} on the {r} for {n}", "{q} dumps it to {c} for {n}", "{q} gets it to {c} for {n}", "Quick throw to {c} for {n}"],
  mid: ["{q} hits {c} on the {r} for {n}", "{q} finds {c} for {n}", "{q} threads it to {c} for {n}", "{c} hauls in a throw from {q} for {n}", "{q} to {c} on the {r}, {n} yards"],
  long: ["{q} connects with {c} on the {r} for {n}", "{q} lofts it to {c} for {n}", "{q} finds {c} deep for {n}", "{c} runs under it for {n}", "{q} drops it in to {c} for {n}"]
};
const YOUC = { zero: ["You catch it and get nothing", "{t} has you as soon as you catch it. No gain"], neg: ["You catch it and lose {n}"], short: ["You catch it for {n}", "You bring it in for {n}", "You take it for {n}", "{t} tackles you after {n}"], mid: ["You haul it in for {n}", "You catch it and get {n}", "You go up the field for {n}", "It's good for {n}"], long: ["You run under it for {n} yards", "You take it {n} yards", "You're off for {n}", "You catch it in stride and go {n}"] };
const YOUQ = { zero: ["You hit {c} for no gain", "{c} is tackled as soon as he catches it, no gain"], neg: ["You dump it to {c}, who loses {n}"], short: ["You hit {c} for {n}", "You find {c} on the {r} for {n}", "You get it to {c} for {n}", "{c} takes it for {n}"], mid: ["You hit {c} in stride on the {r} for {n}", "You fit it in to {c} for {n}", "You find {c} for {n}", "{c} goes up and gets it for {n}", "You put it on {c}'s hands for {n}"], long: ["You drop it over the top to {c} for {n}", "You launch it and {c} runs under it for {n}", "You find {c} deep on the {r} for {n}", "You hit {c} and he goes {n}"] };
const INCW = { q: ["You overthrow {c}", "You sail it over {c}'s head", "It's behind {c} and falls incomplete", "{c} can't reach it", "It's short of {c} and hits the turf", "You miss {c}"], n: ["{q} overthrows {c}", "{q} misses {c}", "{q} throws it behind {c}", "The throw to {c} falls incomplete", "{q} can't connect with {c}", "{q} fires incomplete to {c}"], drop: ["{c} drops it", "It goes right through {c}'s hands", "{c} takes his eyes off it and drops it"], pd: ["{d} knocks it away from {c}", "{d} breaks it up", "{d} gets a hand in and it's incomplete", "{d} punches it out of {c}'s hands"] };
const NOTD = /\{t\}|down after|caught after|tackled/;
const TDW = ["Touchdown!", "Touchdown!", "He's in! Touchdown!", "Six points!"], TDY = ["Touchdown!", "You're in! Touchdown!", "Touchdown, and it's yours!", "Six points, and they're all yours!"];
// The same for a two-point try: you, your team, and them
const TWOY = ["That's good for two!", "It's good! Two points!", "Two points!"], TWOU = ["That's good for two!", "It's good! Two points.", "Two points!"], TWOT = ["That's good for two.", "It's good. They get the two.", "The try is good."];
const backT = you => M.two ? ` and ${you ? "take" : "runs"} it all the way back for two` : you ? " and take it all the way for a touchdown" : " and runs it back for a touchdown";
const ycat = (y, pass) => y < 0 ? (pass ? "neg" : "loss") : pass ? (y === 0 ? "zero" : y < 8 ? "short" : y < 20 ? "mid" : "long") : y === 0 ? "none" : y < 4 ? "short" : y < 10 ? "mid" : y < 25 ? "long" : "huge";
const sent = s => { s = s.replace(/\s+/g, " ").trim(); return s ? capF(s) + (/[.!?]$/.test(s) ? "" : ".") : ""; };

// What happened, in the third person or yours
function outcome(cx, w) {
  const q = cx.F.QB[0], c = cx.car, tk = cx.tk, f = { q: lastN(q.n), c: c ? lastN(c.n) : "", t: tk ? (tk.me ? "you" : lastN(tk.n)) : "", n: Math.abs(w.y || 0), r: cx.x ? ROUTES[cx.x.r].n : "" };
  if (w.bat) return `You get a hand on it and knock it down at the line.`;
  if (w.away) return q.me ? pick(["You throw it away.", "You get rid of it out of bounds.", "You live to play another down."]) : pick([`${f.q} throws it away.`, `${f.q} gets rid of it.`, `Nobody's open, and ${f.q} throws it out of bounds.`]);
  if (w.sack) { const r = cx.PR, by = r.me ? "You sack" : `${lastN(r.n)} sacks`; let s = q.me ? pick([`${lastN(r.n)} sacks you for a loss of ${f.n}`, `You go down under ${lastN(r.n)}, a loss of ${f.n}`, `${lastN(r.n)} gets you. Sacked for ${f.n}`]) : r.me ? pick([`You sack ${f.q} for a loss of ${f.n}`, `You bury ${f.q}. Sack, ${f.n} yards`, `You drag ${f.q} down for a sack, ${f.n} yards back`, `Sack! You take ${f.q} down ${f.n} yards behind the line`]) : `${by} ${f.q} for a loss of ${f.n}`; if (w.fum) s += w.lost ? `. The ball comes out and ${w.rec.me ? "you recover it" : `${lastN(w.rec.n)} recovers`}${w.td ? backT(w.rec.me) : ""}` : `. The ball comes out, but ${mine(cx.o) ? "your team" : "the " + nick(cx.o)} ${mine(cx.o) ? "falls" : "fall"} on it`; return sent(s.replace(/\b1 yards\b/, "1 yard")); }
  if (w.int) {
    const b = w.by, n = lastN(b.n), B1 = w.td ? backT(b.me) : "", who = B1.replace(/^ and/, ", who");
    if (b.me) return sent(w.td ? pick(["You pick it off", "You step in front of it", "You jump the route"]) + B1 + "!" : pick([`You pick it off`, `Intercepted, and it's yours`, `You step in front and take it away`]));
    return sent(pick(q.me ? [`${n} intercepts you${B1}`, `It's picked off by ${n}${who}`, `${n} was waiting for it${B1 || ". Interception"}`] : [`${n} intercepts ${f.q}${B1}`, `${f.q} is picked off by ${n}${who}`]));
  }
  if (w.inc) { const x = cx.x, c2 = lastN(x.w.n), d = x.c.me ? "you" : lastN(x.c.n); if (x.w.me) return sent(w.drop ? pick(["You drop it", "It goes right through your hands", "You had it, and it slips out"]) : w.pd ? pick([`${d} breaks it up`, `${d} knocks it away`, `${d} gets a hand in`]) : pick(["Just out of reach", "You can't get to it", "Off your fingertips"])); if (x.c.me && w.pd) return sent(pick([`You knock it away from ${c2}`, `You break it up`, `You get a hand in and it falls incomplete`, `You slap it out of ${c2}'s hands`])); return sent(pk(w.drop ? INCW.drop : w.pd ? INCW.pd : q.me ? INCW.q : INCW.n, { q: f.q, c: c2, d })); }
  const pass = !cx.run && !cx.scrm, cat = ycat(w.y, pass); let s;
  const l0 = (pass ? (q.me ? YOUQ : c.me ? YOUC : PASSW) : c.me ? YOUR : RUNW)[cat], l1 = w.td || !tk ? l0.filter(x => !NOTD.test(x)) : l0; s = pk(l1.length ? l1 : l0, f);   // nobody brings you down on a score
  if (cx.scrm && !c.me) s = w.y < 1 ? `${f.q} tries to run and gets ${w.y < 0 ? `caught for a loss of ${f.n}` : "nothing"}` : `${f.q} scrambles for ${f.n}`;
  if (tk && tk.me && !w.td) { const c2 = lastN(c.n); s = pass ? `${f.q} hits ${c2}, and ${w.y < 0 ? `you drop him for a loss of ${f.n}` : `you ${cx.tkk === "hit" ? "drill him" : cx.tkk === "low" ? "cut him down" : "tackle him"} ${w.y ? `after ${f.n}` : "for no gain"}`}` : w.y < 0 ? pick([`You drop ${c2} for a loss of ${f.n}`, `You nail ${c2} behind the line, ${f.n} back`]) : w.y === 0 ? pick([`You stop ${c2} cold`, `You stuff ${c2} for nothing`]) : pick([`You bring ${c2} down after ${f.n}`, `You ${cx.tkk === "hit" ? "level" : cx.tkk === "low" ? "cut down" : "wrap up"} ${c2} after ${f.n}`, `You get ${c2} on the ground, ${f.n} yards`]); }
  s = s.replace(/\b1 yards\b/, "1 yard"); if (w.oob && w.y > 0 && chance(.6)) s += pick([" and goes out of bounds", " before stepping out"]).replace("goes", c.me ? "go" : "goes");
  s = sent(s); if (w.td) s += " " + pick(M.two ? (!mine(cx.o) ? TWOT : c.me || q.me ? TWOY : TWOU) : c.me ? TDY : q.me && pass ? ["Touchdown!", "Touchdown pass!"] : mine(cx.o) ? TDW : ["Touchdown.", "They score."]);
  if (w.fum) s += w.lost ? ` The ball is out! ${w.rec.me ? "You recover it" : `${lastN(w.rec.n)} recovers for the ${nick(cx.d)}`}${w.td ? backT(w.rec.me) : ""}.` : ` The ball comes loose, but ${mine(cx.o) ? "your team" : "the " + nick(cx.o)} ${mine(cx.o) ? "gets" : "get"} it back.`;
  return s;
}
// Your own part: what they really did, and how you did against it
const lv5 = [1.25, .7, .15, -.55, -1.35];
function myPart(cx, w) {
  const p = cx.me, off = cx.o === M.me, r = cx.res, L = r == null ? 2 : lvlOf(r), y = w.y || 0; let s = "", g = 0;
  if (cx.car && cx.car.me && !w.sack || p === "QB") return qbrb(cx, w);
  if (off && cx.x && cx.x.w.me) { g = w.int ? -.1 : w.inc ? (w.drop ? -1.3 : w.pd ? -.35 : -.15) : clamp((y - 5) / 9 + .45 + (w.td ? .6 : 0), -.5, 2); gr(g); return ""; }
  if (cx.mine === "blk" && cx.run && p !== "WR") { s = RBW[cx.ch] + (L < 3 ? " " : ", ") + pick(RBR[L]) + "."; g = lv5[L] * (cx.path === "away" ? .6 : 1); if (L === 0 && /back|flatten/.test(s)) { g += .3; if (chance(.62)) { st(mePl(), "PK"); hi("PK"); } } }
  else if (cx.mine === "blk" && p === "WR") { s = pick(WBW[cx.ch]) + [" and took him right out of it.", " and he never got to the ball.", " and kept him busy.", ", but he got around you.", ", but he shed you and got there."][L]; g = lv5[L] * .4; if (L === 0 && chance(.3)) hi("PK"), st(mePl(), "PK"); }
  else if (cx.mine === "blk") { s = `${pick(OLMV[cx.mv])}, ${pick(OLRES[L])}.`; g = [.45, .14, 0, -.8, -1.5][L]; if (w.sack && cx.U && cx.U[0].b && cx.U[0].b.me) g = -2; if (L === 0 && /ground|buried/.test(s) && chance(.4)) { st(mePl(), "PK"); hi("PK"); } if (L >= 3) { hi("PA2"); if (holdFlag(cx, w, L)) return null; } }
  else if (cx.mine === "route") { const o = cx.sm == null ? 0 : cx.sm; s = `${pick(WRW[cx.tech] || ["You ran it out"])}, ${o > 1.1 ? pick(["and you were wide open", "and you ran free"]) : o > .5 ? pick(["and you had a step", "and you got open"]) : o > -.1 ? pick(["and he stayed close", "and it was tight"]) : pick(["and he blanketed you", "and you couldn't shake him"])}.`; g = clamp(o * .55 - .05, -.8, .9); }
  else if (cx.mine === "prot") { const b = cx.bzT; s = b === "none" ? (cx.ch === "out" ? "Nobody came, and you got into your route." : cx.ch === "help" ? "Nobody came, and you helped on the end." : "Nobody came.") : cx.right ? pick([`The blitz came ${b === "in" ? "up the middle" : "off the edge"}, and you ${cx.res != null && cx.res < -.3 ? "got to him, but he ran through you" : "picked it up"}.`, `You saw it coming ${b === "in" ? "inside" : "from the edge"} and ${cx.res != null && cx.res < -.3 ? "only slowed him down" : "stoned him"}.`]) : `The blitz came ${b === "in" ? "up the middle" : "off the edge"}, and nobody picked it up.`; g = b === "none" ? (cx.right ? .25 : -.05) : cx.right ? (cx.res != null && cx.res < -.3 ? -.3 : 1) : -1.2; if (w.sack && !cx.right) g = -1.8; }
  else if (cx.mine === "rush") { if (cx.run) { s = { speed: ["You got upfield", "You shot off the edge"], bull: ["You walked your man back", "You drove into him"], inside: ["You ducked inside", "You knifed in"], hold: ["You held your gap", "You played your gap"], time: ["You came hard"], power: ["You ran at the back"], loop: ["You looped outside"] }[cx.ch] ? pick({ speed: ["You got upfield", "You shot off the ball"], bull: ["You walked your man back", "You drove into your man"], inside: ["You ducked inside", "You knifed in"], hold: ["You held your gap", "You played your gap"], time: ["You came hard"], power: ["You ran at the back"], loop: ["You looped outside"], go: ["You came off the edge"], hide: ["You came late"] }[cx.ch] || ["You came hard"]) : "You came hard"; s += L < 2 ? pick([" and blew up the block.", " and shed him.", " and clogged it up."]) : L === 2 ? pick([" and held your ground.", " and it was a stalemate."]) : pick([", and the run went right past you.", ", and he sealed you off.", ", and you took yourself out of it."]); g = lv5[L] * .85; if (cx.where === "away" || cx.bs) g *= .5; }
    else if (!(w.sack && cx.PR && cx.PR.me)) { const hu = M.my.HU && cx.PR && cx.PR.me; s = cx.ch === "hold" ? "It was a pass, and you were reading the run." : cx.ch && DLP[cx.set] ? `${pick({ depth: ["He set deep", "He kicked out deep"], anchor: ["He sat down on you", "He anchored"], square: ["He stayed square", "He kept his hands inside"], punch: ["He jumped you", "He got his hands on you first"] }[cx.set])}, and ${r != null && r > .2 ? (hu ? "you beat him anyway" : "you were a step from home").replace("anyway", r > .6 ? "clean" : "to the quarterback") : r != null && r > -.3 ? "you got a push" : "you got nowhere"}.` : hu ? "You came free." : "They picked you up."; g = hu ? .9 : r != null && r > .2 ? .35 : r != null && r > -.3 ? 0 : -.2; if (cx.ch === "hold") g = -.25; } else g = 0; }
  else if (cx.mine === "fit") { const T = { inr: "It was a run up the middle", outr: "It was a run to the outside", ctr: "It was the counter", pa: "It was play action", pass: "It was a pass", scr: "It was the screen" }; if (cx.run) { s = p === "LB" ? `${T[cx.key]}, ${L < 2 ? pick(["and you were there", "and you read it all the way"]) : L === 2 ? pick(["and you got caught up in it", "and you were in the pile"]) : pick(["and you were out of position", "and you went the wrong way", "and you got blocked"])}.` : `${pick(["It was a run", "They ran it"])}, ${L < 2 ? pick(["and you came up fast", "and you filled your lane"]) : L === 2 ? "and you held your spot" : pick(["and you were late", "and you got blocked"])}.`; g = lv5[L] * (p === "LB" ? .85 : .55); } else { const mine1 = cx.x && cx.x.c && cx.x.c.me; s = `${T[cx.key]}, ${{ drop: cx.key === "scr" ? "and you were too deep" : "and you were in your spot", shoot: cx.key === "scr" ? "and you ran right by it" : "and you came on the rush", fit: "and you were a step slow getting back", scrape: cx.key === "scr" ? "and you were waiting for it" : "and you were drifting outside" }[cx.ch]}.`; g = mine1 ? covG(w) : clamp(cx.mm / 28, -.4, .35); } }
  else if (cx.mine === "cov") { const mine1 = cx.x && cx.x.c && cx.x.c.me; if (p === "CB") { s = { in: "He broke inside", out: "He broke outside", settle: "He settled underneath", vert: "He went deep" }[cx.rk] + ", " + (cx.sm == null ? "and you passed him off" : cx.sm < -.1 ? pick(["and you were all over him", "and you ran the route for him"]) : cx.sm < .6 ? pick(["and you stayed close", "and you were in the picture"]) : pick(["and he shook you", "and he got away from you"])) + "."; g = mine1 ? covG(w) : cx.sm == null ? .1 : clamp(.15 - cx.sm * .3, -.5, .45); } else { s = { short: "They threw short", mid: "They worked the middle", star: `They looked for ${lastN(cx.F.WR[0].n)} deep`, deep: "They took a deep shot", pa: "It was play action" }[cx.sk2] + ", " + (cx.mm > 5 ? pick(["and you were right on top of it", "and you had it read"]) : cx.mm > -2 ? pick(["and you were in the area", "and you were close enough"]) : pick(["and you were out of position", "and you guessed wrong"])) + "."; g = mine1 ? covG(w) : clamp(cx.mm / 24, -.5, .4); if (!w.inc && !w.int && !w.sack && y > 18 && cx.mm < 0) g -= .7; } if (mine1 && !w.away) s = ""; }
  if (!off && cx.tk && cx.tk.me && w.y != null && !w.sack && !w.inc && !w.int) { g += y <= 0 ? 1 : y < 3 && cx.run ? .6 : y < 5 ? .3 : .1; }
  gr(clamp(g, -2, 2)); return s;
}
const covG = w => w.int ? 1.2 : w.inc ? (w.pd ? 1 : .55) : w.td ? -1.8 : -clamp((w.y || 0) / 13 - .15, -.3, 1.6);
// Beaten badly, a blocker may grab
function holdFlag(cx, w, L) {
  if (w.int || w.fum || M.two && !w.td || !chance(clamp((L === 4 ? .15 : .06) - (myA("dis") - 50) / 900, .015, .24))) return false;
  const s = `Flag on you: holding.`; say(`${pick(OLMV[cx.mv])}, and you grabbed him. ${s}`); logPlay(s); gr(-1.4); M.my.pen = (M.my.pen || 0) + 1; hi("HD"); M.cx = null; tick(ri(4, 7)); M.drv.n++; tireAll(); walkoff(1, RL().pen.oh, 0); return true;
}
function qbrb(cx, w) {
  const y = w.y || 0; let g = 0, s = "";
  if (cx.me === "QB") {
    if (cx.run) { if (cx.car.me) { g = clamp((y - 4) / 6, -1.2, 1.8) + (w.td ? .5 : 0); if (cx.rd && w.y != null) s = cx.rd === "crash" ? "The end crashed." : "The end stayed home."; } else { g = cx.right === false ? -.35 : cx.right ? .3 : cx.aud ? clamp((y - 4) / 12, -.4, .5) : .05; if (cx.rd) s = cx.rd === "crash" ? (cx.right ? "" : "The end crashed on him.") : ""; } }
    else if (w.sack) g = cx.cv ? -.8 : cx.nl > 1 || cx.tt - cx.TP > .5 ? -1 : -.6; else if (w.int) g = 0; else if (w.away) g = cx.hot ? .1 : -.35; else if (cx.scrm) g = clamp((y - 3) / 6, -.8, 1.8) + (w.td ? .5 : 0);
    else if (w.inc) g = cx.x.s > .7 ? -.75 : w.drop ? .1 : -.4; else g = clamp((y - 4.5) / 9, -.5, 1.9) + (w.td ? .7 : 0) + (cx.x.s < .1 ? .3 : 0);
    if ((M.d === 3 || M.two) && w.y >= M.tg) g += .3; if (cx.aud) { M.my.audG = (M.my.audG || 0) + (g > .25 ? 1 : g < -.2 ? -1 : 0); }
  } else {
    const ex = cx.run ? 4 : 6; g = clamp((y - ex) / (cx.run ? 5 : 8), -1.1, 2) + (w.td ? .5 : 0) + (cx.wk || 0) * .25; if (cx.run && M.tg <= 2 && y >= M.tg) g = Math.max(g, .5);
    if (cx.wt && !cx.wts) s = cx.wt > 0 ? "You wait, and it opens." : "You wait, and it closes."; if (cx.bk && cx.wk) s += (s ? " " : "") + pick(cx.mvk === "juke" ? [`You leave him grabbing air.`, `He misses.`, `You shake him.`] : cx.mvk === "stiff" ? [`You shove him to the ground.`, `The stiff-arm works.`] : cx.mvk === "truck" ? [`You run him over.`, `He bounces off you.`] : [`You turn the corner.`, `He can't catch you.`]);
  }
  gr(clamp(g, -2, 2)); return s;
}
// Tells the play, writes it in the log, and moves the game on
function tell(cx, w, r) {
  if (cx.me && M.two && !M.two.told && !M.inst) say(twoNote());           // you were out there with nothing to decide
  const at = M.two ? "Two-point try: " : `${downT()}, ${spotT(M.y)}: `; let part = ""; const out = outcome(cx, w);
  if (cx.me) { part = myPart(cx, w); if (part === null) return; } logPlay(at + out); if (!cx.me) sawIt(out);
  if (!cx.me && !cx.miss && npcHold(cx, w)) return;
  const extra = lateHit(cx, w, r); if (extra && !cx.me) sawIt(`${out} ${extra}`);
  if (cx.me) say((part ? part + " " : "") + (cx.miss && !(cx.tk && cx.tk.me) ? pick(["He slips your tackle. ", "You miss him. ", "He runs through your arms. "]) : "") + out);
  if (extra) { say(cx.me ? extra : ""); logPlay(extra); M.out = M.out.filter(Boolean); }
  if (cx.me || w.td) { if (cx.me && M.inst && !M.two && (w.td && (cx.car && cx.car.me || cx.F.QB[0].me) || w.int && (w.by.me || cx.F.QB[0].me) || w.sack && cx.PR.me || (cx.car && cx.car.me && w.y >= 25) || w.fum && w.lost && (cx.fum && cx.fum.me || cx.car && cx.car.me))) big(out); }
  finishPlay(r);
}
// A flag on the defense after the play: roughing the passer, a face mask, or holding a receiver
function lateHit(cx, w, r) {
  if (w.int || w.fum || w.td || r.to || !chance(cx.run ? .011 : .026)) return "";
  const P = RL().pen, pass = !cx.run && !cx.scrm, kind = pass && (w.inc || w.sack) ? (chance(.55) && !w.away ? "dh" : "rtp") : "fm", who = kind === "rtp" ? (cx.PR || pick(cx.F.DE)) : kind === "dh" ? pick(cx.F.CB) : cx.tk || pick(cx.F.LB); if (who.me && chance(clamp((myA("dis") - 35) / 60, .1, .9))) return "";
  if (w.sack && kind === "dh") return ""; const n = kind === "dh" ? P.dh : 15, auto = kind === "dh" ? P.dhAuto : kind === "rtp" ? P.rtpAuto : P.fmAuto; r.pen = { n, auto, inc: !!w.inc || w.sack }; if (who.me) { gr(-1.2); M.my.pen = (M.my.pen || 0) + 1; }
  return `Flag on ${who.me ? "you" : lastN(who.n)}: ${{ dh: "defensive holding", rtp: "roughing the passer", fm: "face mask" }[kind]}${M.two ? "" : `, ${yds(n)}${auto ? " and a first down" : ""}`}.`;
}
// Holding away from you, now and then, wipes out a good play
function npcHold(cx, w) { if (w.int || w.fum || w.sack || !(w.y > 1) || M.two && !w.td || !chance(.05)) return false; const p = pick([...cx.F.OT, ...cx.F.IOL]); logPlay(`Flag: holding on ${lastN(p.n)}.`); sawIt(`Flag: holding on ${lastN(p.n)}.`); M.cx = null; tick(ri(4, 7)); M.drv.n++; tireAll(); walkoff(1, RL().pen.oh, 0); return true; }
