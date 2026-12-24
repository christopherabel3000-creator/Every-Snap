// Whole careers, start to finish, by bots that make every decision. Any exception, stuck screen or broken
// sentence stops the run. node tests/careers.js [careers] [positions] [style: mix|good|lazy|rand] [seed]
const load = require("./load.js"), fs = require("fs"); const [, , N = "2", PO = "", STY = "mix", SD = "1"] = process.argv;
const c = load(require("./order.js")), ev = s => c.__get(s);
ev(fs.readFileSync(__dirname + "/careerbot.js", "utf8")); if (process.env.SAVET) ev("var SAVET = 1"); if (process.env.FULL) ev("var FULL = 1");
const P = PO ? PO.split(",") : ["QB", "RB", "WR", "TE", "OT", "IOL", "DE", "DT", "LB", "CB", "S", "K"]; const all = []; const t0 = Date.now();
for (const p of P) for (let i = 0; i < +N; i++) {
  const sty = STY === "mix" ? ["good", "norm", "lazy", "rand"][i % 4] : STY; let r;
  try { r = JSON.parse(ev(`JSON.stringify(career("${p}","${sty}",${+SD * 1000 + i * 7 + p.length * 31 + P.indexOf(p)}))`)); } catch (e) { console.log("FAIL", p, sty, i, e.stack.split("\n").slice(0, 6).join("\n")); console.log(ev(`G?JSON.stringify({stage:G.stage,yr:G.yr,wk:G.wk,y:G.y,cur:G.cur&&G.cur.k,id:G.cur&&G.cur.id,team:G.team}):""`)); continue; }
  all.push(r); console.log([p.padEnd(3), sty.padEnd(4), r.hs, r.sg, r.col, r.pro].join(" | "));
}
console.log("seconds", ((Date.now() - t0) / 1000).toFixed(1)); console.log("odd text:", ev("ODD.slice(0,30).join('\\n')") || "none"); fs.writeFileSync(process.env.OUT || require("path").join(require("os").tmpdir(), "careers.json"), JSON.stringify(all));
if (process.env.TRAJ) all.forEach(r => { console.log(r.pos, r.sty, "stars", r.stars, r.sgc, "pick", r.pk, "hall", r.hall); console.log("   " + r.o.map(x => `${x[0]}${x[1][0]}${x[2]}`).join(" ")); });
