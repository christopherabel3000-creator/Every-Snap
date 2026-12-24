const { ev } = require("./rig.js"); const [, , pos = "QB", team = "c5", opp = "c9", o = "70", kind = "smart"] = process.argv;
ev(`rig("${team}","${pos}",${o});LOGT=[];RS=${process.argv[7] || 7};var nn=playOne("${team}","${opp}","${kind}")`);
console.log(ev("LOGT.join('\\n')").slice(0, +(process.argv[8] || 7000))); console.log("decisions", ev("nn"), "score", ev("JSON.stringify(M.sc)"), "me", ev("JSON.stringify(M.bx.me)"), ev("JSON.stringify(M.my)"));
