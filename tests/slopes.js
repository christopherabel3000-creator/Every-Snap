// Average play grade by position and rating gap, to put every position on one grading scale
const { ev } = require("./rig.js"); const n = +(process.argv[2] || 16), lvl = process.argv[3] || "P4", only = process.argv[4];
const [T0, O0] = { P4: ["c5", 69], HS: ["h3", 45], PRO: ["p3", 77] }[lvl]; const src = require("fs").readFileSync(__dirname + "/bots.js", "utf8"); const a = src.indexOf("ev(`") + 4, b = src.indexOf("`);", a);
ev(src.slice(a, b).replace(/\$\{T0\}/g, T0).replace(/\\`/g, "`"));
for (const p of (only ? only.split(",") : ["QB", "RB", "WR", "TE", "OT", "IOL", "DE", "DT", "LB", "CB", "S", "K"])) { const r = [-12, 0, 12, 22].map(d => +JSON.parse(ev(`JSON.stringify(trial("${p}",${O0 + d},"auto",${n}))`)).avg); const s = +JSON.parse(ev(`JSON.stringify(trial("${p}",${O0},"smart",${n}))`)).avg; console.log(lvl, p.padEnd(3), r.join(" "), "smart", s); }
