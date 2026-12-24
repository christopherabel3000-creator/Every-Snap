// A game saved and loaded after every choice must come out the same as one played straight through
const { ev } = require("./rig.js"); const pos = (process.argv[2] || "QB,RB,WR,TE,OT,IOL,DE,DT,LB,CB,S,K").split(","); let bad = 0;
ev(`function playRL(h,a,kind,rl){newMatch({g:[h,a,null,null,"",0],sw:1});runMatch();let n=0;while(M.ph!=="end"){if(rl){G=JSON.parse(JSON.stringify(G));M=G.m;relink();}answer(bot(kind));if(++n>700)throw Error("too many")}return JSON.stringify([M.sc,M.bx,M.my.g,M.pl.length,RS])}`);
for (const p of pos) for (let i = 0; i < 6; i++) { const a = ev(`(rig("c5","${p}",70),RS=${i * 91 + 5},playRL("c5","c${9 + i}","auto",0))`), b = ev(`(rig("c5","${p}",70),RS=${i * 91 + 5},playRL("c5","c${9 + i}","auto",1))`); if (a !== b) { bad++; console.log("DIFF", p, i, a.slice(0, 60), b.slice(0, 60)); } }
console.log(bad ? bad + " differences" : "save and load: same games");
