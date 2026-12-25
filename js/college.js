// Every Snap: school, in both senses. Grades and eligibility, enrolling, the coach's office after each
// season, the transfer portal, and the choice to leave for the pros. Five years to play five seasons, no redshirts.
"use strict";

/* ---------- Grades ---------- */
const inTerm = () => (inHS() || inCol()) && (G.wk >= 9 && G.wk <= 25 || G.wk >= 28 && G.wk <= 46);
const MAJORS = {
  bus: ["Business", .06, "business"], com: ["Communications", -.04, "broadcasting and media"], kin: ["Kinesiology", .08, "training and sports medicine"], edu: ["Education", 0, "teaching and coaching"], eng: ["Engineering", .36, "engineering"], cs: ["Computer science", .3, "software"],
  bio: ["Biology", .28, "medicine and research"], cj: ["Criminal justice", 0, "law and public safety"], gen: ["General studies", -.16, ""]
};
const aptOf = () => { const s = G.w.seed + (G.p.f0 == null ? G.p.first : G.p.f0); return hn(s + "apt") * .16 + (G.p.back === "coach" ? .08 : 0) + (G.p.home === "comfy" ? .1 : 0) + (inHS() ? (G.hs.acad - 60) / 160 : (acadOf(G.team) - 62) / -400 + (["P4", "G5", "FCS"].includes(tm(G.team).cls) ? .16 : 0)); };
// A term's average: what you'd get by showing up, plus what an hour in the library adds
const termGpa = s => clamp(1.92 + aptOf() + 2.02 * (1 - Math.exp(-.88 * s)) - (inCol() && G.ed.major ? MAJORS[G.ed.major][1] : 0), .8, 4);
const gpaT = g => g.toFixed(2);
const studyT = () => { const e = G.ed, s = e.n ? e.cur / e.n : 1; return e.n < 2 ? "It's early in the term." : `At this pace you'll finish the term around ${gpaT(termGpa(s))}.`; };
function semEnd() {
  const e = G.ed, g = Math.round(clamp(termGpa(e.n ? e.cur / e.n : 0) + gauss(0, .12), .7, 4) * 100) / 100, spring = G.wk > 40; e.sem.push(g); e.gpa = avg(e.sem); e.cur = 0; e.n = 0; const bad = g < (inHS() ? 2 : 1.9) || e.gpa < (inHS() ? 1.9 : 1.95); if (inCol() && g >= 1.7) e.cred = (e.cred || 0) + 1;
  note(`Your ${spring ? "spring" : "fall"} grades are in: ${gpaT(g)}, ${gpaT(e.gpa)} overall.`); if (g >= 3.6) { note(inHS() ? "You made the honor roll." : "You made the dean's list."); fx({ mor: 2, fam: 2 }); if (e.gpa >= 3.6 && spring && curHon()) award("Academic honors", .3); }
  if (inHS() && !spring && e.gpa < 2.5 && G.yr >= 3) note("Your counselor calls you in. Division I colleges need a 2.3, and Division II a 2.2. You're cutting it close."); if (bad) { if (spring) G.q.push({ k: "summer" }); else { fx({ co: -6, mor: -4 }); e.inel = Math.max(e.inel, inHS() ? 6 : 8); note("That's too low to stay eligible. You can't practice with the team for a while, and Coach isn't happy."); } }
}
const curHon = () => G.cs.length && G.cs[G.cs.length - 1].y === G.y;
SCENE.summer = { skip: () => !inHS() && !inCol(), v: () => ({ h: "Not eligible", p: [`Your grades are too low to play in the fall. Summer school can fix it, but it takes your July and most of your legs.`], o: [["go", "Go to summer school"], ["no", "Sit out the first games instead"]] }), a(k) { if (k === "go") { fx({ en: -22, mor: -3 }); G.ed.sem[G.ed.sem.length - 1] = Math.max(G.ed.sem[G.ed.sem.length - 1], 2.3); G.ed.gpa = avg(G.ed.sem); tellR("Six weeks of eight o'clock classes. You pass, and you're eligible."); } else { G.ed.inel = inHS() ? 17 : 19; fx({ co: -8 }); tellR("You'll miss the first month or so of the season. Coach reads the letter twice and hands it back without a word."); } nextItem(); } };

/* ---------- Leaving home ---------- */
function gradHS() {
  const g = G.ed.gpa, R = G.rec, cls = R.sg ? tm(R.sg).cls : ""; note(`You graduate from ${tName(G.team)} with a ${gpaT(g)} grade point average.`); tline("Graduated from high school."); fx({ mor: 6, fam: 5 });
  if (["P4", "G5", "FCS"].includes(cls) && g < 2.3 || cls === "D2" && g < 2.2) { G.fl.nonq = 1; qMsg("A letter from the clearinghouse", `${tName(R.sg)} needs a ${cls === "D2" ? "2.2" : "2.3"} in core classes, and you finished at ${gpaT(g)}. You can enroll and practice, but you can't play in games as a freshman.`); }
}
function enroll(early) {
  const R = G.rec, id = R.sg, x = R.l[id] || { i: 60 }; syncSeason(); G.hsT = { t: tFull(G.team), n: tName(G.team), id: G.team, cls: G.hs.cls, gpa: Math.round(G.ed.gpa * 100) / 100 }; if (early) { tline("Graduated early and enrolled in college."); }
  G.stage = "col"; G.team = id; G.yr = 0; G.s = null; G.ss = null; G.gl = []; G.dc = { i: 9, out: {}, inc: 0 }; G.ct = { k: "col", sch: !R.walk && tm(id).cls !== "D3" ? 1 : 0, pay: R.pay || 0 }; G.ed = { gpa: 0, sem: [], cur: 0, n: 0, inel: G.fl.nonq ? (early ? 52 : 30) : 0, major: null, cred: 0 };
  if (G.rv) { G.rv.lv = "col"; G.rv.t = G.rv.nx || null; } WLD.ros.clear(); WLD.coach.clear(); WLD.str.clear(); G.rel.co = clamp(50 + (x.i - 60) * .15 + BACKS[G.p.back].trust * .6 - (R.walk ? 6 : 0), 38, 66); G.rel.tea = 44; G.rel.fri = clamp(G.rel.fri * .5 + 18, 0, 100); G.fl.promise = R.prom ? 1 : 0; G.$.home = "dorm"; G.$.live = "mid"; G.fl.sport = null; setDepth(true); G.dc.i = Math.max(G.dc.i, 0);
  const c = coachOf(id, G.y); qMsg(`Welcome to ${tName(id)}`, `You move into the dorms ${early ? "in January, a semester ahead of your class, in time for spring practice" : "in June, with the rest of the freshmen"}. Coach ${c.ln} runs the program, and ${c.pc} coaches the ${POS[G.p.pos].pl.toLowerCase()}. They run ${POS[G.p.pos].side === "d" ? artN(DSCH[c.ds].n.toLowerCase()) + " defense" : `the ${offN(c.os)} offense`}.`, depthText(), `You have five years to play five seasons.${G.ct.pay ? ` The school will pay you ${money(G.ct.pay)} a year.` : ""}`); G.q.push({ k: "major" }); G.q.push({ k: "love" });
}
SCENE.major = { v: c => ({ h: c.ch ? "Changing majors" : "Pick a major", p: ["What will you study? Harder majors cost you grade points, and open better doors when football ends."], o: Object.keys(MAJORS).map(k => [k, `${MAJORS[k][0]}${MAJORS[k][1] > .2 ? ", hard" : MAJORS[k][1] < -.1 ? ", easy" : ""}`]) }), a(k) { G.ed.major = k; tellR(`You're ${artN(MAJORS[k][0].toLowerCase())} major.`); nextItem(); } };
SCENE.love = { skip: () => !!G.set.love, v: () => ({ h: "Away from home", p: ["You're grown now. Is dating part of your story?"], o: [["women", "Yes, with women"], ["men", "Yes, with men"], ["any", "Yes, with anyone"], ["none", "No, leave it out"]] }), a(k) { G.set.love = k; tellR(k === "none" ? "You can change that later on the Life tab." : "When you have the time, spend some of your week meeting people."); nextItem(); } };

/* ---------- The coach's office, every January ---------- */
const nextDepth = (id, r) => { const l = rosterOf(id, G.y + 1)[G.p.pos], i = l.filter(x => x.o > r).length; return { i, n: l.slice(0, 2) }; };
const spotNext = (id, r) => { const { i } = nextDepth(id, r), s = POS[G.p.pos].slots; return i < s ? "a starter" : i < s + 2 ? "in the rotation" : "a backup"; };
// How a college coach would rate you now, from film and numbers
const filmR = () => { const c = G.cs[G.cs.length - 1]; return ovrX() + 2 + (c && c.gr != null && c.sn > SNAPN[G.p.pos] * 2.8 ? clamp(c.gr * 9, -3, 4) : -1); };
SCENE.meetc = {
  skip: () => !inCol() || G.yr >= 5, open(c) { const r = filmR(), v = colPay(G.team, r); c.v = v; c.was = G.ct.pay; const need = Math.max(v * (.78 + G.rel.co / 420) * (.94 + rnd() * .12), 0), st = v > 1e5 ? 5000 : v > 1e4 ? 1000 : 500; c.of = Math.round(need / st) * st; c.r = r; c.sp = spotNext(G.team, r + 2); c.sch = !G.ct.sch && tm(G.team).cls !== "D3" && nextDepth(G.team, r + 2).i <= POS[G.p.pos].slots + 1 ? 1 : 0; c.t = 0; },
  v(c) { const co = coachOf(G.team, G.y), p = [`The season's over, and Coach ${co.ln} goes through the roster one player at a time. He sees you as ${c.sp} next year.`]; if (c.sch) p.push("And you won't be paying your own way anymore. He slides a scholarship across the desk."); if (c.of > 0) p.push(`The school will pay you ${money(c.of)} for the year${c.was ? c.was === c.of ? ", the same as last year" : `. Last year it was ${money(c.was)}` : ""}.`); p.push("The transfer portal is open this week and this week only."); return { h: "The coach's office", p, o: [["stay", c.of > 0 ? "Stay, on those terms" : "Stay"]].concat(c.of > 0 && c.t < 2 ? [["more", "Ask for more"]] : [], [["portal", "Enter the transfer portal"]]) }; },
  a(k, c) {
    const co = coachOf(G.team, G.y); if (k === "more") { c.t++; const room = c.v / Math.max(1, c.of) - .93 + (G.rel.co - 50) / 300; G.rel.co = clamp(G.rel.co - (c.t > 1 ? 4 : 1.5), 0, 100); if (chance(clamp(.25 + room * 1.9 - (c.t - 1) * .3, .04, .85))) { const st = c.of > 1e5 ? 5000 : c.of > 1e4 ? 1000 : 500; c.of = Math.round(c.of * (1.08 + rnd() * .14) / st) * st; return tellR(`${co.ln} makes a call and comes back with ${money(c.of)}.`); } c.t = 2; return tellR(`"That's the number," ${co.ln} says. "There are other players on this team."`); }
    if (c.sch) { G.ct.sch = 1; tline("Earned a scholarship."); fx({ mor: 9, fam: 6 }); } if (k === "stay") { G.ct.pay = c.of; fx({ co: 2 }); tellR(c.sch ? "You call home first. Your mother has to put the phone down for a minute." : `You're staying at ${tName(G.team)}.`); return nextItem(); }
    portalList(c); G.q.unshift({ k: "portal", l: c.pl, of: c.of, tries: 0 }); nextItem();
  }
};
function portalList(c) {
  const r = c.r || filmR(), all = shuffle(Object.keys(WLD.T).filter(k => k[0] === "c" && k !== G.team)).slice(0, 260), s = POS[G.p.pos].slots, out = [];
  all.forEach(id => { const i = nextDepth(id, r + 1.5).i; if (i > s + 1 || teamStr(id, G.y) - r > 7 || r - teamStr(id, G.y) > 13) return; out.push({ id, i, pay: Math.round(colPay(id, r) * (i < s ? 1.08 : .8) / 500) * 500, w: CLS_STR[tm(id).cls] + tPres(id) * .04 + (i < s ? 2.5 : 0) }); });
  out.sort((a, b) => b.w - a.w); const l = out.slice(0, 3).concat(shuffle(out.slice(3, 40)).slice(0, 3)); if (l.length < 2) all.filter(id => tm(id).cls === "D3" || tm(id).cls === "D2").sort((a, b) => Math.abs(teamStr(a, G.y) - r) - Math.abs(teamStr(b, G.y) - r)).slice(0, 3).forEach(id => l.push({ id, i: nextDepth(id, r).i, pay: 0, w: 0 })); c.pl = l.slice(0, 6);
}
SCENE.portal = {
  v: c => ({ h: "The transfer portal", p: [c.l.length > 2 ? "Your name goes in at midnight. By breakfast, coaches are calling." : "Your name goes in at midnight. The phone is quieter than you hoped.", ...c.l.map(x => `${tFull(x.id)}: ${lvlName(tm(x.id).cls)}, ${confN(tm(x.id).conf)}. ${fitT(x.id).split(". ")[0].replace(/\.$/, "")}. They see you as ${x.i < POS[G.p.pos].slots ? "a starter" : "a rotation player"}${x.pay ? ` and would pay ${money(x.pay)}` : ""}.`)], o: c.l.map(x => [x.id, `Transfer to ${tName(x.id)}`]).concat(c.tries ? [] : [["back", "Ask to come back"]]) }),
  a(k, c) { if (k === "back") { c.tries = 1; if (chance(clamp(.2 + G.rel.co / 130, .15, .92))) { G.ct.pay = Math.round(c.of * .9 / 500) * 500; fx({ co: -9, tea: -4 }); tellR("Coach takes you back. It costs you a little money and more than a little trust."); return nextItem(); } fx({ mor: -6 }); return tellR("\"We've moved on,\" Coach says. Your locker has somebody else's name on it."); } transfer(k, c.l.find(x => x.id === k)); nextItem(); }
};
function transfer(id, x) {
  syncSeason(); const was = tName(G.team); G.team = id; G.s = null; G.ss = null; G.gl = []; G.dc = { i: 9, out: {}, inc: 0 }; G.ct = { k: "col", sch: tm(id).cls === "D3" ? 0 : 1, pay: x.pay }; G.rel.co = 52; G.rel.tea = 40; G.rel.fri = clamp(G.rel.fri - 14, 0, 100); G.fl.promise = x.i < POS[G.p.pos].slots ? 1 : 0; G.fl.tr = (G.fl.tr || 0) + 1; G.ed.n = 0; G.ed.cur = 0; setDepth(true); tline(`Transferred from ${was} to ${tFull(id)}.`); fx({ mor: 3 }); if (G.rel.par && G.rel.par.st === "dating") { G.rel.par.v = clamp(G.rel.par.v - 12, 0, 100); }
  const c = coachOf(id, G.y); tellR(`You pack the car. You're at ${tFull(id)} now, playing for Coach ${c.ln}, ${CSTY[c.st].n}, in ${POS[G.p.pos].side === "d" ? artN(DSCH[c.ds].n.toLowerCase()) + " defense" : `the ${offN(c.os)} offense`}. ${depthText()}`);
}

/* ---------- Leaving for the pros ---------- */
// Your draft grade, on the same scale as everyone else in the class
// Your position doesn't make the draft any harder or easier: a rating is worth the same to you at all twelve. (POSV,
// what teams think of other players' positions, only decides where they go.) No team spends a top-64 pick on a kicker
const DRV = { QB: .4, RB: .4, WR: .4, TE: .4, OT: .4, IOL: .4, DE: .4, DT: .4, LB: .4, CB: .4, S: .4, K: .4 };
const dGrade = () => { const v = ovrX() - LVL_CUT[tm(G.dr && G.dr.col || G.team).cls] + DRV[G.p.pos] + (G.dr ? G.dr.st : 0) + clamp((filmG() || 0) * 7, -2.5, 3), l = G.p.pos === "K" ? draftClass() : null; return l && l.length > 64 ? Math.min(v, l[64].g - .1) : v; };
const filmG = () => { const l = G.cs.filter(c => c.lv === "col" && c.sn > SNAPN[G.p.pos] * 1.9).slice(-2); return l.length ? avg(l.map(c => c.gr || 0)) : 0; };
const pickAt = g => draftClass().filter(x => x.g > g).length + 1;
const projT = k => k <= 10 ? "a top-ten pick" : k <= 32 ? "a first-round pick" : k <= 64 ? "a second-round pick" : k <= 100 ? "a third-round pick" : k <= 176 ? "a middle-round pick" : k <= 224 ? "a late-round pick" : k <= 300 ? "a possible free agent signing after the draft" : "not yet a pro prospect";
SCENE.declare = {
  skip: () => !inCol() || G.yr < 3, open(c) { c.g = clamp(Math.round(pickAt(dGrade()) * (1 + gauss(0, .12)) + gauss(0, 3)), 1, 400); },
  v(c) { const last = G.yr >= 5, j = G.p.inj && G.p.inj.w > 12; return { h: last ? "The end of college" : "Stay or go", p: [last ? "Your five years are up. Whatever comes next, it won't be here." : `You've been out of high school long enough to enter the draft.${G.yr === 4 ? " You also have one season of college left if you want it." : ""}`, `The advisory board looks at your film and calls you ${projT(c.g)}.${j ? " Your injury worries everyone." : ""}`, last ? "" : "If you enter the draft, college is over for good."].filter(Boolean), o: [["go", c.g > 300 ? "Chase the pros anyway" : "Enter the draft"], last ? ["quit", "Hang up your cleats"] : ["stay", `Come back for your ${COLY[G.yr] || "next"} season`]] }; },
  a(k, c) { if (k === "stay") { fx({ co: 3, tea: 3 }); if (c.g <= 100) { fameUp(1.5); tline(`Turned down the draft to stay at ${tName(G.team)}.`); } tellR("You're coming back."); return nextItem(); } if (k === "quit") { G.q = []; return endCareer("college"); } startDraft(c.g); nextItem(); }
};
function gradCol() { const e = G.ed; if (e.deg || (e.cred || 0) < 8) return; e.deg = e.major || "gen"; tline(`Earned a degree in ${MAJORS[e.deg][0].toLowerCase()}.`); qMsg("Graduation", `You walk across the stage in a cap and gown that don't quite fit over your shoulders. You have a degree in ${MAJORS[e.deg][0].toLowerCase()}, with a ${gpaT(e.gpa)} average.`, "Your family is loud enough to hear from anywhere in the building."); fx({ mor: 8, fam: 6 }); award("College degree", 1); }
