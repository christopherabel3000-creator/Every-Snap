// The raw play grade of an average starter, and of one a dozen points better or worse, at every position
// and level. scenes.js (GADJ) turns these into one scale. Usage: node tests/grades.js GAMES [positions]
const { ev } = require("./rig.js"); const n = +(process.argv[2] || 40), only = (process.argv[3] || "QB,RB,WR,TE,OT,IOL,DE,DT,LB,CB,S,K").split(",");
const out = {};
for (const [lv, T0, O0] of [["hs", "h3", 0], ["col", "c5", 0], ["pro", "p3", 0]]) {
  ev(`G=null;rig("${T0}","QB",60);var AVT=divIds(tm("${T0}").div).filter(i=>tm(i).cls===tm("${T0}").cls);var MS=avg(AVT.map(i=>teamStr(i,G.y)));AVT.sort((a,b)=>Math.abs(teamStr(a,G.y)-MS)-Math.abs(teamStr(b,G.y)-MS));AVT=AVT.slice(0,30);
  function raw(pos,o,n){let g=0,gn=0;for(let i=0;i<n;i++){const me=AVT[i%6],a=AVT[6+i%24];rig(me,pos,o);G.dc.i=i%POS[pos].slots;RS=5000+i*77;const hm=i%2;playOne(hm?me:a,hm?a:me,"auto");g+=M.my.g;gn+=M.my.gn;}return g/gn}
  function stAvg(p){return avg(AVT.map(t=>avg(rosterOf(t,G.y)[p].slice(0,POS[p].slots).map(x=>x.o))))}`);
  for (const p of only) { const o = ev(`stAvg("${p}")`); const r = [0, 12, -12].map(d => +ev(`raw("${p}",${o + d},${d < 0 ? n >> 1 : n})`).toFixed(3)); (out[p] = out[p] || {})[lv] = [Math.round(o), ...r]; }
}
for (const p of only) console.log(p.padEnd(4), ["hs", "col", "pro"].map(l => `${l} ${out[p][l][0]}: ${out[p][l].slice(1).join(" ")}`.padEnd(34)).join(" "));
console.log("const GADJ = { " + only.map(p => `${p}: { ${["hs", "col", "pro"].map(l => `${l}: [${out[p][l][1]}, ${(Math.min(3.2, Math.max(.6, .22 / Math.max(.03, out[p][l][2] - out[p][l][1])))).toFixed(2)}]`).join(", ")} }`).join(", ") + " };");
