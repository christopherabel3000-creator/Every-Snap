const load = require("./load.js"), F = ["util", "data", "attrs", "rules", "world", "season", "match", "play", "mine", "kicks", "talk", "squad", "box"].map(f => `js/${f}.js`), c = load(F), ev = s => c.__get(s);
ev(`function depthNPC(){return rosterOf(G.team,G.y)[G.p.pos];} const myOvr=()=>60;`);
for (const [team, d] of [["h3", "HS"], ["c5", "FBS"], ["c400", "D2"], ["p3", "PRO"]]) {
  ev(`G={w:{seed:"bx",gone:{}},hs:{st:"Georgia",cls:"5A"},y:2028,wk:1,en:90,set:{},p:{first:"Test",last:"Man",pos:"QB",a:{}},dc:{i:0,out:{}},team:"${team}",simMine:1};RS=99;buildWorld();newPros();newSeason();for(let w=1;w<=DIVCAL[G.s.div].n;w++){simWeek(w);afterWeek(w);}`);
  const t = Date.now(); ev("seasonLines()"); const ms = Date.now() - t; console.log("==", d, ms + "ms", "players", ev("seasonLines().size"));
  for (const k of ["PY", "PT", "RY", "RE", "RC", "TK", "SA", "IN", "FM"]) console.log(k, ev(`leaders("${k}").slice(0,4).map(p=>p.${k}+" "+p.p+" "+(p.g)).join(", ")+"  | 30th "+(leaders("${k}")[29]||{}).${k}`));
  // totals agree
  console.log(ev(`(()=>{let bad=0,n=0;for(let w=1;w<=DIVCAL[G.s.div].n;w++)G.s.wk[w-1].forEach(x=>{const b=boxOf(w,x);n++;[0,1].forEach(i=>{const s=(k)=>sum(b.l[i].map(p=>p[k]||0));const td=s("PT")+s("RD")+s("DT"),fg=s("FM"),xp=s("XM");if(s("RC")!==s("PC")||s("RE")!==s("PY")||s("RT")!==s("PT")||s("RY")!==b.ts[i].ry)bad++;const p=td*6+fg*3+xp;if(p>x[2+i]||x[2+i]-p>6)bad++;if(sum(b.qs[i])!==x[2+i])bad++;b.l[i].forEach(p=>{for(const k in p)if(typeof p[k]==="number"&&!isFinite(p[k])||p[k]<0&&k!=="RY"&&k!=="RE")bad++;});});});return "games "+n+" bad "+bad})()`));
  console.log(ev(`race().slice(0,6).map(x=>x.p+" "+x.o+" "+x.z.toFixed(1)+" "+x.r.w+"-"+x.r.l+" "+statLine(x.p,x.s,1)).join("\\n")`));
}
