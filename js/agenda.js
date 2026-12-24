// Every Snap: the calendar. What each week of the year brings at each stage, and what has to be settled then.
"use strict";

const SPORTS = {
  bball: { n: "Basketball", up: { jmp: 2, qck: 2, sta: 1 }, s: "w", d: "Leaping, quickness and stamina, and less time for your position work." }, wrest: { n: "Wrestling", up: { str: 2, tgh: 2, sta: 1 }, s: "w", d: "Strength, toughness and stamina. It'll take a lot out of you." },
  track: { n: "Track: sprints and jumps", up: { spd: 3, jmp: 1 }, s: "s", d: "Speed and leaping." }, throws: { n: "Track: shot put and discus", up: { str: 3, qck: 1 }, s: "s", d: "Strength and quick feet." }, base: { n: "Baseball", up: { arm: 2, cmp: 1, hnd: 1, qck: 1 }, s: "s", d: "Arm strength, hands and a cool head." },
  lift: { n: "Football lifting group", up: null, s: "ws", d: "All of your training stays on football." }, free: { n: "Nothing, be a kid", up: null, s: "ws", d: "Rest, friends and homework." }
};
SCENE.sport = { v: c => ({ h: c.s === "w" ? "Winter" : "Spring", p: [c.s === "w" ? "Football is over until spring. What will you do with your winter?" : "The weather turns. What will you do this spring?"], o: Object.keys(SPORTS).filter(k => SPORTS[k].s.includes(c.s)).map(k => [k, SPORTS[k].n, SPORTS[k].d]) }), a(k, c) { G.fl.sport = k; G.fl.spTo = c.s === "w" ? 33 : 47; if (k === "free") fx({ en: 10, mor: 5, fri: 6 }); tellR({ bball: "You make the team as the guy nobody wants to meet in the lane.", wrest: "Your first practice ends with you flat on your back, looking at the lights.", track: "The sprint coach has you in spikes by Tuesday.", throws: "The throws coach hands you a sixteen-pound ball and tells you it isn't about your arm.", base: "You'll play wherever the coach sticks you.", lift: "You and eleven others, six in the morning, four days a week.", free: "You sleep in on a Saturday for the first time since July." }[k]); nextItem(); } };

/* ---------- Camp ---------- */
// What came of it, when you won the week and when you didn't
const BATT = {
  work: [["By the end of the week the coaches are using your name when they talk about how to practice.", "The equipment manager starts leaving the gate open for you. {n} notices that, too.", "You get an hour in before anybody else is dressed. By Friday it shows."], ["You're first out there every day, and by Friday your legs are gone. {n} has the better week.", "The early mornings catch up with you on Wednesday. {n} catches up with you on Thursday.", "You beat the sun to the field and lose every sprint after lunch. {n} sleeps in and doesn't."]],
  film: [["You know what's coming before it's snapped, and {n} doesn't.", "You call out three plays before they happen. Somebody checks your sleeves for a script.", "You fill a notebook. {n} asks to borrow it, and you tell him maybe."], ["You know where to be. {n} just gets there faster.", "You have all the answers in the meeting room. {n} has them on the field.", "You've memorized everything, and you play like a man reading it out loud."]],
  help: [["You both get better, and you get a little better than he does.", "He teaches you one thing all week, and on Friday you use it on him.", "The two of you stay late every night. You both look different by the weekend, and you look more different."], ["You help him so much that he has the best week of his life.", "You give {n} your best move. He does it better.", "He thanks you in front of the whole room, right after he beats you."]],
  loud: [["You talk, you back it up, and {n} runs out of answers.", "You count your wins out loud. By Thursday the whole sideline is counting with you.", "{n} tells you to shut up on Tuesday. By Friday he's asking how you did it."], ["{n} beats you twice in front of everyone. It's a quiet walk to the locker room.", "You tell {n} exactly what you're going to do to him. It helps him a great deal.", "You run out of things to say around Wednesday. {n} hasn't said a word all week."]]
};
// The man you're fighting for a job, one rung away
SCENE.battle = {
  open(c) { const l = depthNPC(), s = POS[G.p.pos].slots, i = G.dc.i, ab = i > 0 ? l[i - 1] : null, be = l[i] || null; c.up = i >= s || !be ? 1 : ab && ab.o - ovrX() < 5 && i > 0 ? 1 : 0; const f = c.up && ab ? ab : be || ab; c.f = f ? { n: f.n, o: f.o } : null; c.z = ri(0, 3); },
  skip: () => !G.team || onPS() || (G.p.inj && G.p.inj.w > 0) || !depthNPC().length,
  v: c => ({ h: "Camp battle", p: [c.f ? `${[`Two weeks into camp, it's you and ${c.f.n}`, `The coaches have stopped pretending. It's you or ${c.f.n}`, `Every drill in camp seems to end with you across from ${c.f.n}`, `They've had you and ${c.f.n} trading places all week. He's`][c.z || 0]}${c.z === 3 ? " " : ", "}rated ${c.f.o}. ${c.up ? "He's ahead of you, and the coaches are giving you a chance to change that." : "You're ahead of him, and he's coming."}` : "Camp is hot and long.", `How will you handle it?`], o: [["work", "Beat him to the field every morning"], ["film", "Out-study him"], ["help", "Push each other and share what you know"], ["loud", "Let him hear about every rep you win"]] }),
  a(k, c) { const d = c.f ? (ovrX() - c.f.o) / 5 + gauss(0, .8) + { work: (G.en - 58) / 26 + .1, film: (G.p.a.awr - 52) / 34 + (coachStyle() === "tact" ? .5 : 0), help: (G.rel.tea - 50) / 40 + (coachStyle() === "teach" ? .3 : -.1), loud: (G.p.a.cmp - 55) / 24 }[k] : .5, w = d > .15; fx({ work: { en: -11, co: 1.5 }, film: { film: 4, en: -3 }, help: { tea: 5, en: -3 }, loud: { tea: -3, mor: 2, en: -3 } }[k]); fx({ co: w ? (k === "loud" ? 6 : 4.5) : k === "help" ? 0 : k === "loud" ? -5 : -1.5, mor: w ? 3 : -2 }); const n = c.f ? lastN(c.f.n) : "He"; setDepth(true); tellR(`${fill(fresh("bt" + k + w, BATT[k][w ? 0 : 1]), { n })} ${depthText()}`); nextItem(); }
};
const hostLvl = () => (HOMESX[G.$.home] || {}).host || 0;
SCENE.dinner = { skip: () => !G.team || !hostLvl() || onPS(), v: () => ({ h: "Before the season", p: [`You have the room now. Do you want to have people over before the season starts?`], o: [["grp", `Feed your position group, ${money(1500)}`]].concat(hostLvl() > 1 ? [["all", `Have the whole team, ${money(14000)}`]] : [], [["no", "Keep your house to yourself"]]) }), a(k) { if (k === "grp") { pay(1500, "Team dinner"); fx({ tea: 6, co: 1, mor: 2 }); tellR(fresh("dn", ["Eleven steaks, no leftovers. The rookies do the dishes.", "Somebody brings a karaoke machine. Nobody will say who. It takes a week to get the song out of your head.", "They stay until midnight and eat everything, including the things that were for breakfast.", "The youngest one falls asleep on your couch with a plate on his chest."])); } else if (k === "all") { pay(14000, "Team dinner"); fx({ tea: 13, co: 3, mor: 4 }); tellR("Seventy men in your backyard. By midnight the two halves of the locker room are arguing about the same song."); } else fx({ en: 3 }); nextItem(); } };
function captain() { if (!G.team || onPS() || !isStarter() || G.fl.capt === G.y || (inPro() ? G.exp < 3 : G.yr < 3)) return; if (chance(clamp((G.rel.tea - 58) / 40 + (G.rel.co - 55) / 90 + (G.fl.capt ? .25 : 0), 0, .9))) { G.fl.capt = G.y; award("Team captain", .6); note("Your teammates voted you a captain."); fx({ mor: 6, co: 2 }); } }
// Leaving a bowl game to protect your draft stock
SCENE.optout = { skip: () => !inCol() || !G.team || !!(G.p.inj && G.p.inj.w > 0), v: c => ({ h: "One more college game?", p: [`Your agent-to-be calls. The board has you as ${projT(c.g)}, and the ${c.n} doesn't count for anything but a trophy. Plenty of players in your spot sit it out.`], o: [["play", "Play it with your team"], ["sit", "Sit out and get ready for the draft"]] }), a(k) { if (k === "sit") { fx({ tea: -12, co: -6 }); G.fl.sit = G.y; tellR("Some teammates understand. Some don't pick up when you call."); } else { fx({ tea: 5, co: 3, mor: 3 }); tellR("You tell the team in the weight room. Nobody says much, but nobody forgets it."); } nextItem(); } };
SCENE.early = { skip: () => !G.rec || !G.rec.sg, v: () => ({ h: "A head start", p: [`${tName(G.rec.sg)} wants you to finish high school early and enroll in January. You'd be there for spring practice. You'd miss the rest of senior year.`], o: [["go", "Go in January"], ["stay", "Finish senior year at home"]] }), a(k) { if (k === "go") { gradHS(); enroll(1); fx({ fri: -8, mor: -2 }); } else { fx({ fri: 8, fam: 6, mor: 6 }); tellR(`You get one more spring of being ${G.p.age}.`); } nextItem(); } };

/* ---------- Week by week ---------- */
// A team's strength with you in its lineup: rosters don't list you
function paperStr(id) { let v = teamStr(id, G.y); if (id === G.team && isStarter()) { const x = depthNPC()[POS[G.p.pos].slots - 1]; v += (G.p.pos === "QB" ? 4 : G.p.pos === "K" ? .5 : 1) * (ovrX() - (x ? x.o : 62)) / 25.5; } return v; }
const yearT = () => { const c = confOf(G.team), l = c && !inPro() ? c.ids : divIds(tm(G.team).div), r = l.slice().sort((a, b) => paperStr(b) - paperStr(a)).indexOf(G.team) + 1; return `${inPro() ? "The league" : inHS() ? "Your district" : c ? "Your conference" : "Your division"} has ${l.length} teams, and on paper yours is ${r === 1 ? "the best of them" : `the ${ordW(r)} best`}.`; };
function weekOpen() {
  const w = G.wk, y = G.yr, q = (k, o) => G.q.push(Object.assign({ k }, o || {}));
  if (w === 43 && !inDft()) { const t = G.team && inPro() ? tm(G.team).ix : -1, was = t >= 0 ? new Set(G.w.pro[t].map(r => r[8])) : null, order = draftOrder(), news = proYear(); G.lastPro = null; if (t >= 0) { const add = G.w.pro[t].filter(r => !was.has(r[8]) && PKEYS[r[2]] === G.p.pos); add.slice(0, 2).forEach(r => note(r[5] === 0 ? `Your team drafted ${artN(posN(G.p.pos))}, ${proPName(r)}, rated ${r[3]}.` : `Your team signed ${proPName(r)}, who plays your position, rated ${r[3]}.`)); setDepth(true); } if (inPro()) G.news = news.concat(G.news).slice(0, 12); if (t >= 0 && order[0] === t) note("Your team had the first pick in the draft."); }
  if (inHS()) hsWeek(w, y, q); else if (inCol()) colWeek(w, y, q); else if (inDft()) dftWeek(w, q); else proWeek(w, q);
  carry1(); if (!G.cur) nextItem();
}
// Lines written while the week turned belong to the report you're about to read
function carry1() { if (G.last && G.rep.length) { G.last.l = G.last.l.concat(G.rep); G.rep = []; } }
function hsWeek(w, y, q) {
  if (w === 1) { qMsg(`${capF(HSY[y - 1])} year`, `A new school year is coming at ${tName(G.team)}. ${yearT()}`, depthText()); G.fl.sport = null; }
  if (G.fl.sport && w > G.fl.spTo) { const s = SPORTS[G.fl.sport]; if (s.up) note(`The ${s.n.split(":")[0].toLowerCase()} season is over.`); G.fl.sport = null; }
  if (w === 3 && y > 1) campScene(0); if (w === 50 && y < 4) campScene(y === 1); if (w === 6) q("battle"); if (w === 8) captain(); if (w === 22) { seasonAwards(); q("sport", { s: "w" }); } if (w === 34) q("sport", { s: "s" });
  if (y === 2 && w === 51) note("It's June 15. From today, college coaches may call you, and you may call them."); if (y === 3 && w === 40) note("Schools can now bring you in on official visits, at their expense."); if (y === 2 && w === 14) note("Letters from colleges start showing up in Coach's office. Look under Career, Recruiting.");
  if (y === 4) { if (w === 23 && offers().length) q("sign", { early: 1, walk: [] }); if (w === 27 && G.rec.sg && G.ed.gpa >= 2.5) q("early"); if (w === 32 && !G.rec.sg) q("sign", { walk: walkOns() }); if (w === 48) gradHS(); if (w === 49) enroll(0); }
}
const alive = () => { const S = G.s; if (!S || !G.team) return false; for (let sw = curSw() || DIVCAL[S.div].n; sw <= S.wk.length; sw++) if ((S.wk[sw - 1] || []).some(x => !done(x) && meIn(x))) return true; return false; };
function colWeek(w, y, q) {
  if (w === 1) { if (y > 5) return endCareer("college"); qMsg(y === 1 ? "Your first fall is coming" : `Year ${numw(y)}`, `${yearT()} ${depthText()}`, y === 5 ? "This is your last season of college football." : ""); }
  if (w === 6) q("battle"); if (w === 8 && G.ct && !G.ct.sch && tm(G.team).cls !== "D3" && isStarter()) { G.ct.sch = 1; tline("Earned a scholarship."); qMsg("A scholarship", "At the end of a team meeting, Coach asks you to read the next slide out loud. It has your name on it, and the word scholarship. The room buries you."); fx({ mor: 12, fam: 8 }); } if (w === 9) captain();
  if (w === 24) seasonAwards(); if (w === 25 && y >= 3 && G.s && G.s.div === "FBS") { const b = [26, 27, 28].map(k => swAt("FBS", k)).filter(Boolean).map(sw => (G.s.wk[sw - 1] || []).find(x => meIn(x) && x[4].includes("b") && !done(x))).find(Boolean), g = pickAt(dGrade()); if (b && g <= 110) q("optout", { g, n: bowlN(b[6]) }); }
  if (w === 28 && !alive() || w === 30 && G.fl.offs !== G.y) { G.fl.offs = G.y; if (y >= 3) q("declare"); q("meetc"); } if (w === 48 && (G.ed.cred || 0) >= 8) gradCol();
}
function dftWeek(w, q) {
  const g = G.dr ? pickAt(dGrade()) : 400; if (w === 31 && G.dr.g0 <= 235 && !(G.p.inj && G.p.inj.w > 0)) q("showcase"); if (w === 35) { if (Math.min(g, G.dr.g0) <= 330 && !(G.p.inj && G.p.inj.w > 0)) q("combine"); else note(G.p.inj && G.p.inj.w > 0 ? "You go to the combine for medical exams only." : "The combine invitations went out, and yours never came. Pro day is your chance."); } if (w === 38 && !(G.p.inj && G.p.inj.w > 0)) q("proday"); if ((w === 40 || w === 41) && g < 270) q("tvisit"); if (w === 43) q("draft");
  if (w > 28 && w < 43) note(`Mock drafts have you as ${projT(clamp(Math.round(g * (1 + (hash(G.w.seed + w) % 21 - 10) / 100)), 1, 400))}.`);
}
function proWeek(w, q) {
  if (w === 1 && G.team) qMsg(G.exp ? `Season ${numw(G.exp + 1)}` : "Your rookie season", `${yearT()} ${onPS() ? "" : depthText()}`); if (!G.team) return; if (w === 6) q("battle"); if (w === 7) q("dinner"); if (w === 9 && !onPS() && !rosterSafe()) q("cut"); else if (w === 9 && !onPS()) note(G.exp ? "You made the team." : "Cutdown day passes, and your locker still has your name on it. You made the team."); if (w === 10) captain();
  if (w === 32 && G.ss) seasonAwards(); if (w === 34) { if (G.ss && (G.ss.g || !onPS())) G.exp++; syncSeason(); const old = G.p.age >= PEAK[G.p.pos] + 1 || G.p.age >= 32 || (G.fl.bigInj && absW() - G.fl.bigInj < 40); if (old) q("again"); if (G.ct && G.ct.yrs - G.ct.i <= 1 && !onPS() && G.exp >= 3 && G.fl.extY !== G.y && effO() > starLine(G.p.pos) - 3 && chance(.7)) q("ext"); }
  if (w === 37) leagueYear();
  // In the season, the last man on the depth chart is never safe
  if (w > 11 && w < 28 && !onPS() && G.ct && G.ct.gy <= G.ct.i && G.dc.i >= PROQ[G.p.pos] - 1 && G.dc.i >= POS[G.p.pos].slots + 1 && !(G.pk && G.pk.k && G.pk.k <= 100 && G.exp < 2) && chance(.05 - (G.rel.co - 50) / 900)) q("cut", { mid: 1 });
}
// While the week is being played
function weekStart() {
  const w = G.wk; if (inHS()) { recWeek(); if (G.rec && G.rec.v) { const id = G.rec.v, of = offVisits() ? 1 : 0; G.rec.v = null; if (recLive()) G.q.push({ k: "visit", id, of, cost: 80 + hash(id + "mi") % 24 * 10 }); } }
  if ((inHS() || inCol()) && G.yr > 0 && (w === 26 || w === 47)) semEnd(); if (inPro()) { if (!G.team) phoneWeek(); else { psWeek(); tradeWeek(); } }
  if (G.fl.sit === G.y && curSw() > DIVCAL.FBS.n && G.s && G.s.div === "FBS") G.fl.susp = Math.max(G.fl.susp || 0, 1);
}
function weekEnd() {
  G.fame = clamp(Math.round((G.fame - G.fame * .0021) * 100) / 100, 0, 100); const p = par(); if (p && !inHS()) { if (p.v < 16 && chance(.4)) note(endPar(`${p.n} ends it. "You're never really here," ${pr3(p).s} says.`)); }
  if (G.fl.sport && inHS() && SPORTS[G.fl.sport].up && chance(.0016)) note(hurtMe(rollInjury(), `You got hurt playing ${SPORTS[G.fl.sport].n.split(":")[0].toLowerCase()}`)); if (inHS() && G.fl.sport === "free") fx({ fri: .8, en: 1 });
}
