// Are your numbers worth what your rating says? For each position and level: what players of a rating put
// up across the league, and what you put up at the same rating with everyday choices on an average team.
// Usage: node tests/fair.js GAMES [positions] [levels]
const load = require("./load.js"), F = ["util", "data", "attrs", "rules", "world", "season", "match", "play", "mine", "kicks", "talk", "squad", "box"].map(f => `js/${f}.js`), c = load(F), ev = s => c.__get(s), fs = require("fs");
const src = fs.readFileSync(__dirname + "/rig.js", "utf8"), body = src.slice(src.indexOf("ev(`") + 4, src.indexOf("`);\nmodule")); ev(body.replace(/\\`/g, "`")); ev("var myOvr=()=>60;");
const n = +(process.argv[2] || 60), only = (process.argv[3] || "QB,RB,WR,TE,DE,DT,LB,CB,S,K").split(","), lvs = (process.argv[4] || "pro,col,hs").split(",");
for (const lv of lvs) {
  const T0 = { pro: "p3", col: "c5", hs: "h3" }[lv];
  ev(`G=null;rig("${T0}","QB",60);G.simMine=1;newSeason();WLD.ln=null;for(let w=1;w<=DIVCAL[G.s.div].n;w++){simWeek(w);afterWeek(w)}var L=seasonLines(),WK=DIVCAL[G.s.div].n,CLSX=tm("${T0}").cls,IDS=divIds(G.s.div).filter(i=>tm(i).cls===CLSX);
  function npc(p){const r=[];IDS.forEach(id=>rosterOf(id,G.y)[p].slice(0,POS[p].slots).forEach(x=>{const s=L.get(x.id);if(s)r.push([x.o,PTSF[p](s)/Math.max(WK*.7,s.g)])}));const mo=avg(r.map(x=>x[0])),m=avg(r.map(x=>x[1])),sd=Math.sqrt(avg(r.map(x=>(x[1]-m)**2)));let a=0,b=0;r.forEach(x=>{a+=(x[0]-mo)*(x[1]-m);b+=(x[0]-mo)**2});return {mo,m,sd,k:a/b,so:Math.sqrt(b/r.length)}}
  var MS=avg(IDS.map(i=>teamStr(i,G.y))),AVT=IDS.slice().sort((a,b)=>Math.abs(teamStr(a,G.y)-MS)-Math.abs(teamStr(b,G.y)-MS)).slice(0,30);
  function meAt(p,o,n){const T={};let g=0,gn=0;for(let i=0;i<n;i++){const me=AVT[i%6],a=AVT[6+i%24];rig(me,p,o);G.dc.i=i%POS[p].slots;RS=5000+i*77;const hm=i%2;playOne(hm?me:a,hm?a:me,"auto");g+=M.my.g;gn+=M.my.gn;addLine(T,M.bx.me||{})}return {T,f:PTSF[p](T)/n}}`);
  // Rates per snap don't average out in a sum of games for QB and K, so points come from season totals, as the game does it
  for (const p of only) { const N = JSON.parse(ev(`JSON.stringify(npc("${p}"))`)); const row = [-6, 0, 6, 11].map(d => { const o = N.mo + d, r = JSON.parse(ev(`JSON.stringify(meAt("${p}",${o},${n}))`)); return { d, z: (r.f - N.m) / N.sd, e: N.k * d / N.sd, r: d / N.so, T: r.T }; });
    console.log(lv.padEnd(4), p.padEnd(3), `avg ${N.mo.toFixed(0)} (sd ${N.so.toFixed(1)})`, "| my numbers, sd above the average starter:", row.map(x => `${x.d >= 0 ? "+" : ""}${x.d}: ${x.z.toFixed(2)}`).join("  "), "| others with that rating:", row.map(x => x.e.toFixed(2)).join(" "), "| rating itself:", row.map(x => x.r.toFixed(2)).join(" "));
    if (process.env.SHOW) row.forEach(x => console.log("        ", x.d, Object.entries(x.T).filter(e => typeof e[1] === "number" && !["t", "g"].includes(e[0])).map(([k, v]) => k + (v / n).toFixed(k === "PY" || k === "RY" ? 0 : 2)).join(" "))); }
}
