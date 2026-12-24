// Every Snap: the page. Each new screen puts you at its heading, or at what just happened if something did.
// Changes in place are announced once. Buttons and lists do everything; there's nothing to drag or time.
"use strict";

const U = { v: "title", tab: "week", pg: null, back: [], gt: "game", q: {} };
const el = id => document.getElementById(id);
const PAGE = {};                                                // sub-pages: PAGE.name(arg) returns its HTML
const DO = {};                                                  // what buttons do: DO.name(value, element)
const CH = {};                                                  // what fields do when they change
const T = s => esc(s == null ? "" : s);
const P = (s, c) => s ? `<p${c ? ` class="${c}"` : ""}>${T(s)}</p>` : "";
const B = (a, label, o) => { o = o || {}; return `<button type="button" data-a="${a}"${o.v != null ? ` data-v="${T(o.v)}"` : ""}${o.c ? ` class="${o.c}"` : ""}${o.on != null ? ` aria-pressed="${!!o.on}"` : ""}${o.d ? ` aria-label="${T(label + (/[.?!]$/.test(label) && !o.sep ? " " : o.sep || ". ") + o.d)}"` : ""}${o.dis ? " disabled" : ""}>${T(label)}${o.d ? ` <span class="d">${T(o.d)}</span>` : ""}</button>`; };
const H1 = s => `<h1 id="h" tabindex="-1">${T(s)}</h1>`, H2 = s => `<h2>${T(s)}</h2>`, H3 = s => `<h3>${T(s)}</h3>`;
const UL = (l, c) => l.length ? `<ul class="${c || "rows"}">${l.map(x => `<li>${x}</li>`).join("")}</ul>` : "", OL = (l, c, s) => l.length ? `<ol class="${c || "rows"}"${s ? ` start="${s}"` : ""}>${l.map(x => `<li>${x}</li>`).join("")}</ol>` : "";
const SEL = (id, label, l, v, d) => `<div class="f"><label for="${id}">${T(label)}</label><select id="${id}">${l.map(([k, n]) => `<option value="${T(k)}"${String(k) === String(v) ? " selected" : ""}>${T(n)}</option>`).join("")}</select>${d ? `<p class="hint">${T(d)}</p>` : ""}</div>`;

/* ---------- Colors ---------- */
const lumOf = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ctr = (a, b) => { const x = Math.max(a, b), y = Math.min(a, b); return (x + .05) / (y + .05); };
const onCol = h => ctr(1, lumOf(h)) >= ctr(lumOf(h), lumOf("#111111")) ? "#ffffff" : "#111111";
// A team's color, darkened a little when neither white nor black words would be easy to read on it
const okCol = h => { let c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = h; for (let k = 1; k > .5 && Math.max(ctr(1, lumOf(x)), ctr(lumOf(x), lumOf("#111111"))) < 4.65; k -= .03) x = "#" + c.map(v => Math.round(v * k).toString(16).padStart(2, "0")).join(""); return x; };
// A shade of the color dark enough to put white words on
function deepCol(h) { let c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), k = .74; const hex = () => "#" + c.map(v => Math.round(v * k).toString(16).padStart(2, "0")).join(""); while (k > .2 && ctr(1, lumOf(hex())) < 6.5) k -= .04; return hex(); }
const BASEC = "#8f1d2c";
function paint() { let c = BASEC; if (G && U.v !== "title") c = G.team ? tColor(G.team) : c; else if (U.v === "title") { const i = lsGet(LASTK), h = HEADS[i]; if (h && /^#[0-9a-f]{6}$/i.test(h.c || "")) c = h.c; } c = okCol(c); const r = document.documentElement.style; r.setProperty("--c", c); r.setProperty("--on", onCol(c)); r.setProperty("--deep", deepCol(c)); }
// Your jersey on a hook in your locker, in your team's colors
function jersey(name, num, c) {
  c = okCol(c); const on = onCol(c), n = String(name || "").toUpperCase().slice(0, 14), fs = clamp(150 / Math.max(5, n.length), 11, 21), B0 = "M84 34C96 48 144 48 156 34L196 50C212 58 222 84 228 116L192 128 184 102 184 236 56 236 56 102 48 128 12 116C18 84 28 58 44 50Z";
  return `<svg viewBox="0 0 240 232" aria-hidden="true" focusable="false"><path d="M0 12H240" stroke="#c9ccd1" stroke-width="7"/><path d="M0 15.500H240" stroke="#00000040" stroke-width="2"/><path d="M120 12V6a6 6 0 0 1 12 0" fill="none" stroke="#eceef0" stroke-width="3"/><path d="M120 12v14L70 46M120 26l50 20" fill="none" stroke="#eceef0" stroke-width="4"/><path d="${B0}" transform="translate(7 7)" fill="#00000055"/><path d="${B0}" fill="${c}"/><path d="M142 44C150 42 153 38 156 34L196 50C212 58 222 84 228 116L192 128 184 102 184 236 146 236C160 170 158 100 142 44Z" fill="#00000026"/><path d="M84 34C70 40 56 45 44 50 28 58 18 84 12 116" fill="none" stroke="#ffffff66" stroke-width="2.500"/><path d="M82 35C96 53 144 53 158 35" fill="none" stroke="${on}" stroke-width="7"/><path d="M17 101L52 112M188 112L223 101" stroke="${on}" stroke-width="7"/><path d="M14 112L49 123M191 123L226 112" stroke="${on}" stroke-width="3"/><g fill="${on}" text-anchor="middle" font-family="Graduate, Rockwell, Georgia, serif"><text x="120" y="82" font-size="${fs}" letter-spacing="1">${T(n)}</text><text x="120" y="190" font-size="108" letter-spacing="-2">${T(num)}</text></g></svg>`;
}

/* ---------- Drawing a screen ---------- */
function show(o) {
  o = o || {}; if (G && !G.team && !G.p) G = null; paint(); const m = el("main"); let h = "";
  if (U.v === "title" || U.v === "menu" || !G) h = (PAGE[U.pg ? U.pg.k : U.v === "menu" ? "menu" : "title"] || PAGE.title)(U.pg ? U.pg.a : null); else if (U.pg) h = PAGE[U.pg.k](U.pg.a); else if (G.cur && G.cur.k === "game" && G.cur.st !== "pre") h = vGame(); else if (G.cur) h = vScene(); else h = TABV[G.fin ? "week" : U.tab]();
  m.innerHTML = h; tabsUp(); saveNote(1); const h1 = el("h"); document.title = (h1 ? h1.textContent + ", " : "") + "Every Snap"; if (o.keep) { const k = m.querySelector(o.keep); if (k) { k.focus({ preventScroll: true }); if (o.say) tellLive(o.say); return; } }
  window.scrollTo(0, 0); const f = el("out") || el("story") || h1; if (f && o.focus !== 0) f.focus({ preventScroll: true }); if (o.say) tellLive(o.say);
}
let liveT = 0;
function tellLive(s) { const l = el("live"); l.textContent = ""; clearTimeout(liveT); liveT = setTimeout(() => { l.textContent = s; }, 80); }
const inGame = () => G && G.cur && G.cur.k === "game" && G.cur.st !== "pre" && U.v === "game";
const TABS = [["week", "Week"], ["player", "Player"], ["season", "Season"], ["life", "Life"], ["career", "Career"]], GTABS = [["game", "Game"], ["plays", "Plays"], ["box", "Box score"]];
function tabsUp() {
  const n = el("tabs"), ig = inGame() && !U.pg, on = G && U.v === "game" && !G.fin && (ig || !G.cur || U.pg); n.hidden = !on; el("menub").hidden = U.v === "title" && !G; if (!on) return;
  const l = ig ? GTABS : TABS, cur = ig ? U.gt : U.tab; n.setAttribute("aria-label", ig ? "Game" : "Main"); n.innerHTML = l.map(([k, t]) => `<button type="button" data-a="${ig ? "gtab" : "tab"}" data-v="${k}"${k === cur ? ' aria-current="page"' : ""}>${t}</button>`).join("");
}
// A line at the top of every screen while something can't be saved
function saveNote() { const e = el("bad"), s = saveProblem(); if (!e) return; if (e.textContent !== s) { e.textContent = s; e.hidden = !s; } }
function cloudReady() { if (U.v === "title" && !U.pg) { const a = document.activeElement; show({ focus: a && a.id === "h" || a === document.body ? 1 : 0 }); if (a && a.dataset && a.dataset.a) { const b = document.querySelector(`#main [data-a="${a.dataset.a}"]${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ""}`); if (b) b.focus({ preventScroll: true }); } } else if (G && SLOT && ["newer", "fork"].includes(cloudSt(SLOT))) { CST.bad = "newer"; saveNote(); } }

/* ---------- Pages and going back ---------- */
// These pages open with what you just did on them, not with last week's news
const OWNOUT = ["stuff", "money", "rec", "school"];
function open1(k, a) { if (G && !G.cur && OWNOUT.includes(k)) G.pre = ""; U.back.push({ v: U.v, pg: U.pg, tab: U.tab }); U.pg = { k, a }; show(); }
const backB = t => B("back", t || "Back", { c: "back" });
DO.go = v => { const i = v.indexOf(":"); open1(i < 0 ? v : v.slice(0, i), i < 0 ? null : v.slice(i + 1)); };
DO.back = () => { const b = U.back.pop(); if (b) { U.v = b.v; U.pg = b.pg; U.tab = b.tab; } else { U.pg = null; if (!G) U.v = "title"; } show(); };
DO.tab = v => { U.tab = v; U.pg = null; U.back = []; show(); };
DO.gtab = v => { U.gt = v; show(); };
DO.menu = () => { if (U.v === "title") return; if (U.pg && U.pg.k === "menu") return; open1("menu"); };

/* ---------- Scenes ---------- */
const outP = s => s ? `<p id="out" class="out" tabindex="-1">${T(s)}</p>` : "";
function vScene() { const s = viewNow(), tip = G.cur.k === "game" && !G.seen.tipg ? "Before each play you get a clue about what's coming. Trust it most of the time, more as your Football IQ grows. How to play, in the menu, lists what beats what at your position." : ""; return `${outP(G.pre)}<div class="scene">${H1(s.h)}${s.p.map(x => P(x)).join("")}${P(tip, "hint")}<div class="opts" role="group" aria-label="${s.o.length > 1 ? "Your choice" : "Continue"}">${s.o.map(o => B("act", o[1], { v: o[0], d: o[2], c: s.o.length > 1 ? "opt" : "go" })).join("")}</div></div>`; }
DO.act = v => { if (!G || !G.cur) return; if (G.cur.k === "game") G.seen.tipg = 1; act(v); save(); U.gt = "game"; show(); };

/* ---------- The game ---------- */
const nowT = () => `${capF(qT())}${series() ? "" : `, ${clockT(M.t)} left`}. ${scoreT()}.${M.two ? ` Two-point try for ${mine(M.pos) ? "your team" : `the ${nick(M.pos)}`}, from the ${togoal()}.` : M.drv && M.ph === "play" && !M.drv.done ? ` ${mine(M.pos) ? "Your ball" : `${capF(nick(M.pos))} ball`}, ${downT()} at ${spotT(M.y)}.` : ""} Your energy is ${Math.round(M.my.en)}.`;
function vGame() {
  const c = G.cur, over = c.st === "end", s = i => `<span class="tn">${T(nick(i))}</span> <span class="pt">${M.sc[i]}</span>`, board = `<div class="board" aria-hidden="true"><span>${s(0)}</span><span class="ck">${over ? "Final" : `${T(qT().replace(" quarter", ""))}${series() ? "" : " " + clockT(M.t)}`}</span><span>${s(1)}</span></div>`;
  if (U.gt === "plays") return `${board}${H1("Play by play")}${P("Latest first.", "hint")}${OL(M.pl.slice().reverse().map(T), "plays")}`; if (U.gt === "box") return `${board}${H1("Box score")}${boxHtml({ g: [M.id[0], M.id[1], M.sc[0], M.sc[1], "", M.ot], qs: M.qs, ts: M.st, sum: M.sum, l: [0, 1].map(t => Object.keys(M.bx).filter(id => M.bx[id].t === t).map(id => Object.assign({ id }, M.bx[id], { n: id === "me" ? `${G.p.first} ${G.p.last}` : M.bx[id].n }))) })}`;
  if (over) return `${board}<div class="scene">${H1("Final")}${c.p.map(x => P(x)).join("")}<div class="opts">${B("gdone", "Continue", { c: "go" })}</div></div>`;
  const o = M.dec ? M.dec.o : [], half = M.q > 2 || M.ot ? "" : "half";
  return `${board}<div class="play"><h1 class="sr">${T(nick(1))} at ${T(nick(0))}</h1><p id="story" tabindex="-1">${T(M.out.join(" "))}</p><div class="opts" role="group" aria-label="Your move">${o.map(x => B("snap", x.l, { v: x.k, c: "opt" })).join("")}</div>${B("now", "Score, clock and energy", { c: "quiet" })}<h2>Play on instinct</h2><div class="opts row">${B("inst", "The rest of this drive", { v: "drive", c: "opt" })}${half ? B("inst", "Until halftime", { v: "half", c: "opt" }) : ""}${B("inst", "The rest of the game", { v: "end", c: "opt" })}</div></div>`;
}
DO.snap = v => { if (!M || !M.dec || !M.dec.o.some(o => o.k === v)) return; playOn(v); save(M.ph === "end"); show(); };
DO.inst = v => { if (!M || !M.dec) return; instinctOn(v); save(M.ph === "end"); show(); };
DO.now = () => tellLive(nowT());
DO.gdone = () => { if (!G.cur || G.cur.st !== "end") return; G.pre = ""; nextItem(); save(1); U.gt = "game"; show(); };
// Any box score, in sentences
const BXG = [["Passing", ["PA"]], ["Rushing", ["RA"]], ["Receiving", ["RC", "TG"]], ["Defense", ["TK", "SA", "IN", "PD", "HU", "FF", "FR"]], ["Kicking", ["FA", "XA", "PN"]], ["Blocking", ["PK", "PR", "SX"]]];
function bxLine(k, s) { const v = q => stv(s, q); return { Passing: () => `${v("PC")} of ${v("PA")}, ${yds(v("PY"))}, ${v("PT")} touchdown${v("PT") === 1 ? "" : "s"}, ${v("PI")} intercepted${v("SK") ? `, sacked ${v("SK")}` : ""}`, Rushing: () => `${v("RA")} for ${yds(v("RY"))}${v("RD") ? `, ${some(v("RD"), "touchdown", "touchdowns")}` : ""}${v("RL") > 9 ? `, long ${v("RL")}` : ""}`, Receiving: () => `${some(v("RC"), "catch", "catches") || "No catches"}${v("RC") ? ` for ${yds(v("RE"))}` : ""}${v("RT") ? `, ${some(v("RT"), "touchdown", "touchdowns")}` : ""}${v("TG") ? `, ${some(v("TG"), "target", "targets")}` : ""}`, Defense: () => statLine("LB", s) || "", Kicking: () => statLine("K", s), Blocking: () => statLine("OT", s) }[k](); }
function boxHtml(b) {
  const g = b.g, me = l => l.id === "me" ? `<strong>${T(l.n)}</strong>` : T(l.n); let h = P(`${tFull(g[0])} ${g[2]}, ${tFull(g[1])} ${g[3]}${g[5] ? ", in overtime" : ""}.`) + UL([0, 1].map(i => `${T(tNick(g[i]))} by quarter: ${b.qs[i].join(", ")}${g[5] && sum(b.qs[i]) < g[2 + i] ? "" : ""}`));
  if (b.sum && b.sum.length) h += H2("Scoring") + UL(b.sum.map(T)); const S = b.ts; if (S && S[0]) h += H2("Team numbers") + UL([0, 1].map(i => { const s = S[i], ry = s.ry, py = s.py; return T(`${tNick(g[i])}: ${ry + py} total yards, ${ry} rushing and ${py} passing, ${some(s.fd, "first down", "first downs") || "no first downs"}, ${some(s.to, "turnover", "turnovers") || "no turnovers"}${s.at3 ? `, ${s.td3} of ${s.at3} on third down` : ""}.`); }));
  [0, 1].forEach(i => { h += H2(tName(g[i])); BXG.forEach(([k, ks]) => { const l = b.l[i].filter(x => ks.some(q => x[q]) && (k !== "Blocking" || x.p === "OT" || x.p === "IOL")).sort((x, y) => stv(y, ks[0]) - stv(x, ks[0])); if (l.length) h += H3(k) + UL(l.map(x => `${me(x)}, ${T(x.p)}: ${T(bxLine(k, x))}`)); }); }); return h;
}
PAGE.box = a => { const [sw, i] = a.split(".").map(Number), x = G.s.wk[sw - 1][i]; return `${backB()}${H1(`${tName(x[1])} at ${tName(x[0])}`)}${P(swName(G.s.div, sw) + (x[6] ? `, ${bowlN(x[6])}` : ""), "hint")}${boxHtml(boxOf(sw, x))}`; };

/* ---------- Your week ---------- */
const TABV = {};
const upT = () => { const u = (G.last && G.last.up || []).filter(x => x[2] !== x[1]).sort((a, b) => (POS[G.p.pos].w[b[0]] || 0) - (POS[G.p.pos].w[a[0]] || 0)).slice(0, 3); return u.length ? u.map(([k, a, b]) => `${ATTR[k]} is ${b > a ? "up" : "down"} to ${b}.`).join(" ") : ""; };
const lastT = () => { const l = G.last; if (!l) return ""; return [...l.l, upT()].filter(Boolean).join(" ") || (G.pre ? "" : "A quiet week."); };
const whoT = () => `${capF(classN())} ${posN(G.p.pos)}${G.team ? `, ${onPS() ? "practice squad, " : ""}${tFull(G.team)}` : inPro() ? ", free agent" : ""}.`;
function weekAhead() {
  const sw = curSw(), x = sw ? myGame(sw) : null, p = []; if (!G.team) return inPro() ? "You're waiting for a team to call." : inDft() ? ({ 29: "Eleven weeks to the draft." }[G.wk] || (G.wk < 43 ? `The draft is in ${plural(43 - G.wk, "week")}.` : "")) : "";
  if (x && !done(x)) { const op = oppOf(x), rk = rankOf(op); p.push(`${gameDay({ sw, jv: jvWeek() })}: ${rk ? `number ${rk} ` : ""}${tFull(op)}, ${recText(records()[op])}.${/[pktb]/.test(x[4]) ? ` ${bigN(x, sw)}.` : ""}${onPS() ? " You'll watch from the sideline." : jvWeek() ? " You're playing for the junior varsity." : isStarter() || outHurt() ? "" : ` You're ${spotT2(G.dc.i)}.`}`); } else if (sw && sw <= DIVCAL[G.s.div].n) p.push("Your team is off this week."); else { const D = DIVCAL[myDiv()], w = D.start - G.wk; if (w > 0 && G.yr !== 0) p.push(`The season starts in ${plural(w, "week")}.`); else if (phaseOf() === "off" || phaseOf() === "spring") p.push(`${phaseN()}.`); }
  const j = G.p.inj; if (j && j.w > 0) p.push(playable() ? `You have ${injN(j)}, about ${plural(j.w, "week")} from healed. You can play through it if you want to.` : `You're out with ${injN(j)}, about ${plural(j.w, "more week")}.`); if (inPro() && !onPS() && G.wk >= 5 && G.wk <= 9) p.push(`Cutdown day is ${G.wk === 9 ? "this week" : `in ${plural(9 - G.wk, "week")}`}. ${cutW()}`); if (G.ed.inel > 0 && G.wk > 2) p.push("You're not eligible to play right now."); if (G.fl.susp > 0) p.push(`You're suspended for ${plural(G.fl.susp, "week")}.`); return p.join(" ");
}
TABV.week = () => {
  if (G.over) return vOver(); const out = [G.pre, lastT()].filter(Boolean).join(" "), F = fociFor(G.p.pos), S = Object.keys(SLOTS).filter(k => SLOTS[k][1]() && (k !== "date" || !!G.set.love)).map(k => [k, slotN(k)]), m = curSw() && myGame(curSw()) && !done(myGame(curSw())), hurt = G.p.inj && G.p.inj.w > 0, links = [];
  if (recLive() && recOpen()) links.push(B("go", callsOpen() ? `Recruiting, ${plural(G.rec.calls, "call")} left this week` : "Recruiting", { v: "rec", c: "opt" })); if (inHS() && !recOpen() && !G.rec.sg) { /* letters haven't started */ } if (G.wk >= 1 && (inPro() || inCol() || inDft())) links.push(B("go", `Money, ${cashT()}`, { v: "money", c: "opt" }));
  return `<section class="hero"><div class="ht">${H1(`Week of ${weekDate(G.y, G.wk)}`)}${P(`${G.p.first} ${G.p.last}, number ${G.p.num}. ${whoT()}`)}</div>${jersey(G.p.last, G.p.num, G.team ? tColor(G.team) : BASEC)}</section>${outP(out)}<div class="opts">${B("week", m ? "Play the week and the game" : "Play the week", { c: "go big" })}</div>${P(weekAhead(), "ahead")}
  ${H2("Your plan")}<div class="form">${hurt ? P("While you're hurt, training is rehab and the playbook.", "hint") : ""}${SEL("pf", "Training focus", Object.keys(F).map(k => [k, F[k][0]]), F[G.plan.f] ? G.plan.f : "all")}${SEL("pe", "How hard you push", Object.keys(EFFORT).map(k => [k, EFFORT[k][0]]), G.plan.e)}${[0, 1, 2].map(i => SEL("ps" + i, `Free time ${i + 1}`, S, G.plan.s[i])).join("")}</div>
  ${H2("How you are")}${UL([`Energy ${Math.round(G.en)}, ${enW(G.en)}`, `Mood: ${morW(G.mor)}`, G.team ? `Coach's trust: ${relW(G.rel.co)}` : "", (inHS() || inCol()) && G.yr > 0 ? `School: ${studyT()}` : ""].filter(Boolean).map(T))}${links.length ? `<div class="opts">${links.join("")}</div>` : ""}`;
};
CH.pf = v => { G.plan.f = v; save(); }; CH.pe = v => { G.plan.e = v; save(); }; [0, 1, 2].forEach(i => { CH["ps" + i] = v => { G.plan.s[i] = v; save(); }; });
DO.week = () => { if (!G || G.cur || G.over) return; playWeek(); save(1); U.gt = "game"; show(); };
function vOver() { const O = G.over; return `<section class="hero"><div class="ht">${H1(`${G.p.first} ${G.p.last}`)}${P(`Retired at ${O.age}. Remembered as ${footW()}.`)}</div>${jersey(G.p.last, G.p.num, BASEC)}</section>${outP(G.pre)}${UL(lifeCard().map(([a, b]) => `${T(a)}: ${T(b)}`))}<div class="opts">${B("go", "Your whole career, year by year", { v: "years", c: "opt" })}${B("go", "Honors", { v: "honors", c: "opt" })}${G.recs && G.recs.length ? B("go", "Records", { v: "recs", c: "opt" }) : ""}${B("go", "Your story", { v: "story", c: "opt" })}${B("new", "Start a new career", { c: "go" })}</div>`; }

/* ---------- Clicks, keys and starting up ---------- */
let BUSY = 0;
function run(f) { if (BUSY) return; BUSY = 1; try { f(); } catch (e) { crash(e); } BUSY = 0; }
// If something breaks, say so, and go back to the last save instead of leaving a dead page
function crash(e) { console.error(e); el("main").innerHTML = `${H1("Something went wrong")}${P("That's a bug in the game, not something you did. Your career is saved as it was before this.")}${P(String(e && e.message || e), "hint")}<div class="opts">${B("reload", "Go back to the last save", { c: "go" })}${B("quit", "Title screen", { c: "opt" })}</div>`; el("tabs").hidden = true; el("h").focus(); }
DO.reload = () => { const i = SLOT || +lsGet(LASTK), g = i && readSlot(i); U.pg = null; U.back = []; if (!g) { U.v = "title"; G = null; return show(); } openCareer(g, i); U.v = "game"; show(); };
function boot() {
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b || b.disabled) return; const f = DO[b.dataset.a]; if (f) run(() => f(b.dataset.v, b)); });
  document.addEventListener("change", ev => { const f = CH[ev.target.id] || CH[ev.target.dataset.c]; if (f) run(() => f(ev.target.type === "checkbox" ? ev.target.checked : ev.target.value, ev.target)); });
  document.addEventListener("submit", ev => { ev.preventDefault(); const f = DO[ev.target.dataset.s]; if (f) run(() => f(ev.target)); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && G && SLOT && CLOUD) { CST.want = SLOT; cloudPush(); } });
  nmLoadDevice(); loadHeads(); const hot = window.claude && window.claude.hot, start = d => { if (d && d.slot && readSlot(d.slot)) { openCareer(readSlot(d.slot), d.slot); U.v = "game"; U.tab = d.tab || "week"; } show({ focus: 0 }); el("load").remove(); cloudStart(); };
  if (hot && hot.snapshot) hot.snapshot(() => ({ slot: G && U.v === "game" ? SLOT : 0, tab: U.tab })); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
