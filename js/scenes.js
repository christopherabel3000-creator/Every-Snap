// Every Snap: scenes. Anything that asks you something, or tells you something worth stopping for, is a
// scene with a heading, a few lines and its choices. The same code runs in the page and in the tests.
"use strict";

// SCENE[k] = { v(cur): { h, p: [lines], o: [[key, label, more]] }, a(key, cur), skip(cur), open(cur) }
const SCENE = {};
const tellR = t => { if (t) G.pre = (G.pre ? G.pre + " " : "") + t; };
const viewNow = () => SCENE[G.cur.k].v(G.cur);
function act(key) { const c = G.cur; G.pre = ""; SCENE[c.k].a(key, c); }
const qMsg = (h, ...p) => G.q.push({ k: "msg", h, p: p.filter(Boolean) });
SCENE.msg = { v: c => ({ h: c.h, p: c.p, o: [["ok", c.b || "Continue"]] }), a: () => nextItem() };

/* ---------- Before a game ---------- */
const oppOf = x => x[0] === G.team ? x[1] : x[0];
const isHome = x => x[0] === G.team && !x[4].includes("n");
function gameDay(c) { const x = myGame(c.sw), d = inHS() ? (c.jv ? "Thursday" : "Friday night") : inPro() ? (c.sw % 6 === 4 ? "Monday night" : c.sw % 7 === 3 ? "Thursday night" : "Sunday") : "Saturday"; return `${d}${x ? x[4].includes("n") ? " on a neutral field" : isHome(x) ? " at home" : " on the road" : ""}`; }
// What to call a game that isn't in the regular season
const BIGN = { "Conference championships": "The conference championship", "First round": "The first round of the playoffs", "Second round": "The second round of the playoffs", "Third round": "The third round of the playoffs", Quarterfinals: "A quarterfinal", Semifinals: "A semifinal", "Wild-card round": "The wild-card round", "Divisional round": "The divisional round", "State championship": "The state championship", "National championship": "The national championship" };
function bigN(x, sw) {
  const D = G.s.div, k = sw - DIVCAL[D].n;
  if (D === "FBS" && x[4].includes("p") && k > 1 && k < 5) return k === 2 ? "The first round of the College Football Playoff" : `A playoff ${k === 3 ? "quarterfinal" : "semifinal"}${x[6] ? `, in the ${bowlN(x[6])}` : ""}`;
  return x[6] ? "The " + bowlN(x[6]) : D === "PRO" && k === 4 ? "The " + leagueN("bowl") : BIGN[swName(D, sw)] || swName(D, sw);
}
SCENE.game = {
  // Something this week may have ended yours before kickoff
  skip: c => !c.st && !canPlay() && !playable(),
  open(c) { c.st = "pre"; c.sc = scout(c); },
  v(c) {
    const x = myGame(c.sw), op = oppOf(x), R = records(), r = R[op], j = G.p.inj, hurt = j && j.w > 0, p = [], big = swName(G.s.div, c.sw), rk = rankOf(op);
    p.push(`${gameDay(c)} against ${c.jv ? `the ${tNick(op)} junior varsity` : `${rk ? `number ${rk} ` : ""}${tFull(op)}`}${c.jv ? "" : `, ${recText(r)}`}.${x[4].includes("p") || x[4].includes("k") || x[4].includes("b") ? ` ${bigN(x, c.sw)}.` : x[4].includes("c") && G.s.div !== "PRO" ? ` ${inHS() ? "A district" : "A conference"} game.` : G.s.div === "PRO" && x[4].includes("c") ? " A division game." : ""}`);
    p.push(c.jv ? "You're starting for the junior varsity." : isStarter() ? "You're starting." : myShare() > .1 ? `You're ${spotT2(G.dc.i)}, so you'll rotate in.` : G.p.pos === "K" || G.p.pos === "QB" ? `You're ${spotT2(G.dc.i)}. You'll only play if something happens.` : `You're ${spotT2(G.dc.i)}. Expect kick coverage and a few snaps.`);
    if (c.sc) p.push(c.sc); if (hurt) p.push(`Your ${j.n} isn't healed. The trainers would clear you, but you'd be slower, and you could make it worse.`);
    return { h: c.jv ? "Junior varsity game" : /[pktb]/.test(x[4]) ? bigN(x, c.sw) : big, p, o: hurt ? [["play", "Play through it"], ["sit", "Sit this one out"]] : [["play", "Start the game"]] };
  },
  a(key, c) { if (key === "sit") { G.rel.co = clamp(G.rel.co - (coachStyle() === "hard" ? 2 : .5), 0, 100); return nextItem(); } if (key === "play") startGame(c); else nextItem(); }
};
// What you know about the men across from you. Film work turns up more
function scout(c) {
  const x = myGame(c.sw), op = oppOf(x), L = foeLineup(op, c.jv), C = coachOf(op, G.y), p = G.p.pos, i = Math.min(G.dc.i, POS[p].slots - 1), deep = G.film >= 3 || G.p.a.awr >= 70, d = DSCH[C.ds], of10 = v => numw(clamp(Math.round(v * 10), 1, 9)), who = (m, s) => `${m.n}${m.id === (G.rv && G.rv.id) ? ", your old rival," : ""} ${s}: ${artN(styleN(m))}, rated ${m.o}.`;
  const T = { "speed rusher": "He wants the corner, so expect speed more than anything.", "power rusher": "He likes to go straight through people.", technician: "He sets you up and comes back inside.", "run stopper": "He'd rather take on blocks than chase quarterbacks.", "gap shooter": "He's quick off the ball and goes around you.", bull: "He's strong and comes right at you.", "deep threat": "Give him room or he's gone.", "route runner": "He sells his breaks well.", "big target": "He wins jump balls.", "slot man": "He's quick and works the middle.", "press corner": "He'll get his hands on you at the line.", "zone corner": "He'd rather sit in zone and read the quarterback.", "ball hawk": "He gambles for the ball.", "cover man": "He can run with anybody.", mauler: "He's better going forward than setting in space.", "dancing bear": "He has light feet.", "athletic guard": "He moves well for his size." };
  const see = m => deep && T[styleN(m)] ? " " + T[styleN(m)] : "", man = `They play man about ${of10(d.man)} snaps in ten and blitz about ${of10(d.bl)}.`, off = `They run ${artN(offN(C.os))} offense. ${throwT(C.os, inPro() ? "pro" : inHS() ? "hs" : "col")}`;
  if (p === "OT") return who(L.DE[i], "lines up across from you") + see(L.DE[i]); if (p === "IOL") { const m = L.DT[i ? 1 : 0]; return who(m, "is the tackle you'll see most") + see(m); }
  if (p === "WR") return who(L.CB[i], "has you") + see(L.CB[i]) + (deep ? " " + man : ""); if (p === "CB") return who(L.WR[i], "is your man") + see(L.WR[i]) + (deep ? " " + off : "");
  if (p === "TE") return who(L.LB[0], "is the linebacker you'll see most") + (deep ? " " + man : ""); if (p === "RB") return `Their linebackers are ${andList(L.LB.slice(0, 2).map(m => `${m.n} (${m.o})`))}.${deep ? ` ${man}` : ""}`;
  if (p === "QB") { const w = L.CB.slice(0, 3).sort((a, b) => a.o - b.o)[0], e = L.DE.concat(L.DT).sort((a, b) => b.o - a.o)[0]; return `${man} ${e.n} is their best rusher, rated ${e.o}.${deep ? ` Their weakest corner is ${w.n}, rated ${w.o}.` : ""}`; }
  if (p === "DE") return who(L.OT[i], "blocks you") + see(L.OT[i]) + (deep ? " " + off : ""); if (p === "DT") { const m = L.IOL[i ? 2 : 0]; return who(m, "blocks you") + see(m) + (deep ? " " + off : ""); }
  if (p === "LB") return `${off} ${who(L.RB[0], "carries it")}`; if (p === "S") return `${off} ${who(L.WR[0], "is the receiver to watch")}${see(L.WR[0])}`; return `Their kicker is rated ${L.K[0].o}.`;
}

/* ---------- Playing it ---------- */
function startGame(c) {
  const x = myGame(c.sw), g = c.jv ? [x[0], x[1], null, null, "", 0] : x, j = G.p.inj; if (j) j.play = 1; c.st = "on";
  newMatch({ g, sw: c.sw, jv: c.jv }); M.my.form = r1(clamp(gauss(0, 1.5) + (G.mor - 55) / 24, -4.5, 4.5)); M.my.film = r1(G.film * .55); M.my.share = null;
  if (!c.jv && /[tk]/.test(x[4])) say(POSTT(x)); runMatch(); if (M.ph === "end") endGame();
}
const POSTT = x => x[4].includes("k") ? `The winner takes the ${confN(tm(G.team).conf)}.` : `This is for the ${G.s.div === "HS" ? "state championship" : G.s.div === "PRO" ? leagueN("bowl") : "national championship"}.`;
// After every choice in a game
function playOn(k) { answer(k); if (M.ph === "end") endGame(); }
function instinctOn(u) { autoPlay(u); if (M.ph === "end") endGame(); }
// Every position on one scale: 0 is an average starter at your level, .22 is one a dozen points better.
// [what an average starter's plays come out to, how steeply it rises] by level, measured by tests/grades.js and
// then moved a little to match whole careers (tests/balance.js), halfway between a player on instinct and one who
// always takes the best-looking choice, so good decisions are worth as much at every position
const GADJ = {
  QB: { hs: [0.093, 2.4], col: [0.139, 2.5], pro: [0.156, 2.5] }, RB: { hs: [0.145, 1.55], col: [0.102, 1.75], pro: [0.145, 1.7] }, WR: { hs: [-0.082, 1.38], col: [-0.111, 1.36], pro: [-0.070, 1.4] },
  TE: { hs: [-0.055, 2.4], col: [-0.062, 2.4], pro: [-0.071, 1.72] }, OT: { hs: [0.094, .87], col: [0.109, .83], pro: [0.083, 1.03] }, IOL: { hs: [0.107, .75], col: [0.144, .76], pro: [0.146, .92] },
  DE: { hs: [-0.009, 1], col: [0.017, 1.02], pro: [0.055, 1.09] }, DT: { hs: [0.010, 1.23], col: [0.039, 1.27], pro: [0.017, 1.48] }, LB: { hs: [0.066, .88], col: [0.069, .95], pro: [0.103, 1.15] },
  CB: { hs: [0.022, 1.32], col: [0.009, 1.23], pro: [0.112, 1.34] }, S: { hs: [0.022, 1.63], col: [0.021, 1.46], pro: [0.050, 2.2] }, K: { hs: [0.118, 1.09], col: [0.134, 1.3], pro: [0.295, 2.5] }
};
// About how many snaps a full game is at each position. Scouts learn as much from a kicker's twelve as from a tackle's fifty-five
const SNAPN = { QB: 45, RB: 34, WR: 50, TE: 47, OT: 55, IOL: 55, DE: 45, DT: 42, LB: 53, CB: 53, S: 55, K: 12 };
const gAdj = g => { const [m, k] = GADJ[G.p.pos][inHS() ? "hs" : inPro() ? "pro" : "col"]; return clamp((g - m) * k, -1.5, 1.5); };
const GRL = [[.42, "A plus"], [.3, "A"], [.21, "A minus"], [.13, "B plus"], [.05, "B"], [-.03, "B minus"], [-.1, "C plus"], [-.18, "C"], [-.27, "C minus"], [-.4, "D"], [-9, "F"]];
const gradeL = g => wordFor(g, GRL);
const FAMEL = { HS: .25, D3: .15, D2: .2, FCS: .32, G5: .5, P4: .9, PRO: 1.1 }, FAMEP = { QB: 1.5, RB: 1.2, WR: 1.2, TE: .85, OT: .35, IOL: .3, DE: .85, DT: .6, LB: .8, CB: .8, S: .75, K: .45 };
const fameUp = v => { G.fame = clamp(r1(G.fame + v * (v > 0 ? 1 - G.fame / 112 : 1)), 0, 100); };
function endGame() {
  const c = G.cur, me = M.me, a = M.sc[me], b = M.sc[1 - me], r = a > b ? 1 : a < b ? -1 : 0, bx = M.bx.me || {}, sn = M.my.sn, g = sn ? gAdj(M.my.g / Math.max(1, M.my.gn)) * Math.min(1, M.my.gn / (G.p.pos === "K" ? 5 : 12)) : 0, x = myGame(c.sw), op = oppOf(x), S = G.ss, big = !c.jv && /[pkt]/.test(x[4]), title = !c.jv && x[4].includes("t"); if (c.st === "end") return; c.st = "end";
  const lines = [`${M.ot ? "Final in overtime" : "Final"}: ${tNick(M.id[0])} ${M.sc[0]}, ${tNick(M.id[1])} ${M.sc[1]}. ${r > 0 ? "You win." : r < 0 ? "You lose." : "A tie."}`], line = statLine(G.p.pos, bx); G.sn0 = sn; G.hs0 = 0;
  if (sn) lines.push(`${plural(sn, "snap")}. ${line ? `Your numbers: ${line}. ` : ""}Grade: ${gradeL(g)}.`); else lines.push(M.my.out ? "You didn't finish the game." : "You never got on the field.");
  if (!c.jv) {
    x[2] = M.sc[0]; x[3] = M.sc[1]; x[5] = M.ot; keepBox(c.sw); teamResult(r); const T = inPro() && c.sw > DIVCAL.PRO.n ? (S.po = S.po || { g: 0, st: {} }) : S;
    if (sn) { T.g++; addLine(T.st, bx); if (T === S) { if (isStarter()) S.gs++; S.sn += sn; S.gr += g * M.my.gn; S.grn += M.my.gn; const q = G.s.mg = G.s.mg || { g: 0, sn: 0, gr: 0, grn: 0 }; q.g++; q.sn += sn; q.gr += g * M.my.gn; q.grn += M.my.gn; } }
    G.gl.push([c.sw, op, x[4].includes("n") ? 2 : isHome(x) ? 1 : 0, a, b, sn ? r1(g * 100) / 100 : null, sn ? statLine(G.p.pos, bx, 1) : "", sn]);
    fameUp((FAMEL[tm(G.team).cls] || .25) * FAMEP[G.p.pos] * (sn > SNAPN[G.p.pos] * .23 ? clamp(g * 2.4 + .2, -.35, 1.5) : 0) * (title ? 3 : big ? 1.8 : 1)); if (G.rec && inHS()) seen(sn / SNAPN[G.p.pos] * (big ? 1.5 : 1), g);
  } else { S.jv++; if (sn) { S.jg = (S.jg || 0) + g; } }
  if (sn > 5) { const hd = { players: g < 0 ? .5 : 1, hard: g < 0 ? 1.25 : .85, teach: g < 0 && (G.yr < 3 || G.exp < 2) ? .55 : 1, tact: 1 }[coachStyle()] || 1; G.rel.co = clamp(r1(G.rel.co + clamp(g * 10, -3.5, 4.5) * hd * Math.min(1, sn / (SNAPN[G.p.pos] * .55)) * (c.jv ? .8 : 1)), 0, 100); G.mor = clamp(G.mor + clamp(g * 6, -3, 4), 0, 100); if (sn > 11 || G.p.pos === "K") lines.push(coachSays(g)); }
  if (M.my.tough) { G.rel.co = clamp(G.rel.co + 2, 0, 100); G.rel.tea = clamp(G.rel.tea + 2, 0, 100); }
  const j = G.p.inj; if (M.my.hurt && j) { j.play = 0; j.w++; lines.push(j.w > 21 ? bigHurt(j) : `The doctors say it's ${injN(j)}. You'll miss about ${plural(j.w - 1, "week")}.`); G.p.dur++; } else if (j) j.play = 0;
  if (title && r) lines.push(r > 0 ? champ() : "So close to a championship."); else if (!c.jv && x[4].includes("k") && r) lines.push(r > 0 ? confChamp() : "So close to a conference title."); else if (big && r < 0 && !x[4].includes("k") && !x[4].includes("b")) lines.push("Your season is over.");
  c.p = lines.filter(Boolean); G.wkG = { g, sn, f: LINEP.includes(G.p.pos) ? 0 : PTSF[G.p.pos](bx), r, op, a, b, jv: c.jv || 0, st: Object.assign({}, bx, { n: undefined }), big: title ? 2 : big ? 1 : 0 }; if (!c.jv) maybePress();
}
function bigHurt(j) { j.sk.forEach(k => { G.p.a[k] = clamp(G.p.a[k] - ri(2, 5), 10, 99); }); G.mor = clamp(G.mor - 18, 0, 100); tline(`${capF(j.n)}. Out for the season.`); G.fl.bigInj = absW(); return `The scan shows ${artN(j.n)}. Your season is over, and it'll take most of a year to come back.`; }
// First place in your conference, district or division, won in a championship game or over the season
function confChamp(v) { const n = inHS() ? "District" : inPro() ? "Division" : confN(tm(G.team).conf); award(`${n} title`, v || 1.5); G.mor = clamp(G.mor + 8, 0, 100); G.rel.tea = clamp(G.rel.tea + 3, 0, 100); fameUp((FAMEL[tm(G.team).cls] || .2) * 1.5); return inHS() ? "You win the district." : inPro() ? "You win the division." : `You're the champions of the ${n}.`; }
function champ() {
  const d = G.s.div, t = d === "HS" ? `state champions, class ${tm(G.team).cls}` : d === "PRO" ? `${leagueN("bowl")} champions` : "national champions"; award(d === "PRO" ? `${leagueN("bowl")} champion` : d === "HS" ? "State champion" : "National champion", d === "PRO" ? 6 : 4); G.mor = clamp(G.mor + 18, 0, 100); G.rel.tea = clamp(G.rel.tea + 6, 0, 100); fameUp(d === "PRO" ? 6 : d === "HS" ? 1.5 : 4); tline(`Won it all: ${t}.`); return `You're ${t}!`;
}
// How the coach took it: by how you played and the kind of coach he is
const SAYC = {
  hi: {
    players: ["\"That's how you play,\" {c} says, and hugs you.", "{c} gives you the game ball in front of everybody.", "{c} dances in the locker room, badly, and blames you for it.", "\"Call your mother and tell her what you just did,\" {c} says.", "{c} sits down next to you, shakes his head and laughs.", "\"I'd pay to watch that,\" {c} says."],
    hard: ["\"Good,\" {c} says. From him, that's a speech.", "{c} nods at you once. The older players notice.", "{c} has nothing to correct, and it seems to bother him.", "\"Do it again next week,\" {c} says, and walks off.", "{c} uses your name and the word \"standard\" in the same sentence.", "\"That's the job,\" {c} says. He almost smiles."],
    teach: ["{c} shows your plays to the whole room as the way it's done.", "\"You listened, and it showed,\" {c} says.", "{c} asks you to explain one of your plays to the younger players.", "\"Remember what that felt like,\" {c} says. \"It's yours now.\"", "{c} writes the date on your grade sheet and tells you to keep it.", "\"Everything we worked on, all in one day,\" {c} says."],
    tact: ["\"You saw it before it happened,\" {c} says.", "{c} says your film will be the lesson this week.", "{c} stops the film on you four times, all for good reasons.", "\"That's the plan, exactly as I drew it,\" {c} says.", "{c} asks what you were thinking out there, and writes down the answer.", "\"They never solved you,\" {c} says."]
  },
  mid: {
    players: ["\"Good work out there,\" {c} says.", "{c} slaps your helmet on the way in.", "\"Get some food, get some sleep,\" {c} says. \"You earned it.\"", "{c} finds you in the parking lot and asks how your family is.", "\"Nothing wrong with that,\" {c} says.", "{c} tells you he likes where you're headed."],
    hard: ["\"You left some out there,\" {c} says.", "{c} doesn't say a word to you, good or bad.", "\"Fine,\" {c} says. He doesn't mean it as a compliment.", "{c} reads your grade out loud and moves on to the next name.", "\"Is that your best?\" {c} asks, and doesn't wait for an answer.", "{c} keeps you ten minutes after practice to clean up two plays."],
    teach: ["{c} has a few corrections and a few kind words.", "\"We'll clean up the small stuff,\" {c} says.", "{c} shows you one good play and one bad one, and asks what changed.", "\"You're closer than you think,\" {c} says.", "{c} gives you one thing to fix this week, and only one.", "\"Solid. Now let's make it look easy,\" {c} says."],
    tact: ["{c} already has notes for you.", "\"Watch it back tonight,\" {c} says.", "{c} hands you a sheet: eleven things you did right, nine you didn't.", "\"You were a half step late three times,\" {c} says. He counted.", "{c} wants to talk about one play from the second quarter. Only that one.", "\"Good plan, loose details,\" {c} says."]
  },
  lo: {
    players: ["\"Shake it off. We need you,\" {c} says.", "{c} puts an arm around you and tells you next week is a new week.", "\"Everybody gets one of those,\" {c} says. \"That was yours.\"", "{c} tells you about the worst game he ever played. It was worse.", "\"I'm not worried about you,\" {c} says, and seems to mean it.", "{c} sends you a message at midnight: \"Still my guy.\""],
    hard: ["{c} lets you hear about it, loudly.", "\"Play like that again and you'll watch,\" {c} says.", "{c} turns the film off halfway through and leaves the room.", "\"I can get that from anybody,\" {c} says.", "{c} asks if you're hurt. You're not, and he knew that.", "You run after practice on Monday. Nobody has to tell you why."],
    teach: ["\"We'll fix it this week,\" {c} says.", "{c} walks you through every mistake, patiently.", "\"What did you see there?\" {c} asks, eleven times.", "{c} picks out your three worst plays and leaves the rest alone.", "\"This is how it goes before it gets better,\" {c} says.", "{c} takes you back to the first drill you ever learned."],
    tact: ["\"You guessed all day,\" {c} says.", "{c} circles your bad plays on the sheet and hands it to you.", "\"They knew what you were going to do,\" {c} says.", "{c} runs the same play back nine times without a word.", "\"That was in the game plan. Page four,\" {c} says.", "{c} gives you a longer film list than anyone else this week."]
  }
};
// One line from a list, none twice until you've had them all
function fresh(key, l) { const m = G.fl.fr || (G.fl.fr = {}), u = m[key] || [], left = l.map((_, i) => i).filter(i => !u.includes(i)), i = pick(left.length ? left : l.map((_, q) => q)); m[key] = (left.length ? u : []).concat(i); return l[i]; }
function coachSays(g) { const c = coachOf(G.team, G.y), m = g > .2 ? "hi" : g > -.12 ? "mid" : "lo"; return fill(fresh("co" + m + c.st, SAYC[m][c.st]), { c: `Coach ${c.ln}` }); }

/* ---------- Honors ---------- */
// Every honor counts a little toward how you're remembered (v)
function award(n, v) { G.aw.push([G.y, G.stage, n, v || 1]); const c = G.cs[G.cs.length - 1]; if (c && c.y === G.y && c.lv === G.stage) c.hon.push(n); return n; }
