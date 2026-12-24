// Every life event and press question, every choice, at the moments they can really come up.
// Usage: node tests/events.js CAREERS SEED
const load = require("./load.js"), fs = require("fs"), path = require("path"); const c = load(require("./order.js")), ev = s => c.__get(s); ev(fs.readFileSync(path.join(__dirname, "careerbot.js"), "utf8"));
const [, , n = "6", seed = "1"] = process.argv;
ev(`
var TRIED = {}, OUTS = {}, ERR = [];
// Runs everything on a copy of the career and puts it back
function tryAll() {
  if (!G || G.cur || G.fin || G.over) return; const snap = JSON.stringify(G), rs = RS, ros = WLD;
  const back = () => { G = JSON.parse(snap); M = G.m; relink(); RS = rs; };
  const l = EV.filter(e => e.s.split(" ").includes(G.stage) && !e.man && (!e.c || e.c())); const today = shuffle(l).sort((a, b) => (TRIED[a.id] || 0) - (TRIED[b.id] || 0)).slice(0, 4);
  for (const e of today) { TRIED[e.id] = (TRIED[e.id] || 0) + 1; const x = e.x ? e.x() : {}; let o = []; try { o = evOpts(e, x); chk(typeof e.h === "function" ? e.h(x) : e.h, "title " + e.id); [].concat(e.t(x)).forEach(t => chk(t, "text " + e.id)); } catch (q) { ERR.push(e.id + " text: " + q.message); }
    for (let i = 0; i < o.length; i++) for (let k = 0; k < 2; k++) { back(); RS = rs + i * 7 + k * 131; const p0 = G.p.pos; try { const e2 = evBy(e.id), x2 = JSON.parse(JSON.stringify(x)), o2 = evOpts(e2, x2); chk(o2[i][0], "option " + e.id); const r = o2[i][1](x2); if (typeof r !== "string" || !r) ERR.push(e.id + " option " + i + ": no text"); else { chk(r, "result " + e.id); (OUTS[e.id + "." + i] = OUTS[e.id + "." + i] || new Set()).add(r.slice(0, 60)); } if (!Number.isFinite(G.$.cash) || !Number.isFinite(G.mor) || !Number.isFinite(G.en) || !Number.isFinite(G.fame)) ERR.push(e.id + " option " + i + ": bad number"); for (const a in G.p.a) if (!Number.isFinite(G.p.a[a])) ERR.push(e.id + " option " + i + ": bad skill " + a); } catch (q) { ERR.push(e.id + " option " + i + ": " + q.message); } } back(); }
}
var PT = {};
function tryPress() { const g = G.wkG; if (!g || !g.sn) return; const snap = JSON.stringify(G), rs = RS; PRESS.forEach((x, i) => { let ok; try { ok = x.c(g); } catch (q) { ERR.push("press " + i + " when: " + q.message); return; } if (!ok) return; PT[i] = (PT[i] || 0) + 1; if (PT[i] > 6) return; chk(typeof x.q === "function" ? x.q() : x.q, "press " + i); x.o.forEach(o => { chk(o[0], "press " + i); chk(o[2], "press " + i); try { fx(o[1]); } catch (q) { ERR.push("press " + i + ": " + q.message); } }); G = JSON.parse(snap); M = G.m; relink(); RS = rs; }); }
var playWeek1 = playWeek; playWeek = function () { if (chance(.5)) tryAll(); playWeek1(); };
var maybePress1 = maybePress; maybePress = function () { tryPress(); maybePress1(); };
`);
const P = ["QB", "RB", "WR", "TE", "OT", "IOL", "DE", "DT", "LB", "CB", "S", "K"], ST = ["good", "norm", "good", "mix"];
for (let i = 0; i < +n; i++) { try { ev(`career("${P[(i * 5 + +seed) % 12]}","${ST[i % 3]}",${+seed * 100 + i})`); } catch (e) { console.log("CAREER FAILED", i, e.stack.split("\n").slice(0, 4).join(" | ")); } }
console.log(ev(`"errors " + ERR.length + "\\n" + [...new Set(ERR)].slice(0, 30).join("\\n") + "\\nodd text " + ODD.length + "\\n" + ODD.slice(0, 40).join("\\n") + "\\nnever came up: " + EV.filter(e => !TRIED[e.id] && !e.man).map(e => e.id).join(" ") + "\\nrare: " + EV.filter(e => TRIED[e.id] < 4).map(e => e.id + ":" + TRIED[e.id]).join(" ") + "\\npress never: " + PRESS.map((x, i) => i).filter(i => !PT[i]).join(" ")`));
