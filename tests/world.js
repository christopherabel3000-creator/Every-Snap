const load = require("./load.js"), F = ["js/util.js", "js/data.js", "js/attrs.js", "js/rules.js", "js/world.js", "js/season.js"];
const c = load(F), ev = s => c.__get(s);
const t0 = Date.now();
ev(`G={w:{seed:"abc",gone:{}},hs:{st:"Georgia",cls:"4A"},y:2027,team:"h0"}; buildWorld(); newPros();`);
console.log("built", Date.now() - t0, "ms; schools", ev(`Object.keys(WLD.T).length`), "confs", ev(`WLD.C.length`), "pro roster bytes", ev(`JSON.stringify(G.w.pro).length`));
console.log("sample", ev(`["c0","c17","c70","c200","c400","c600","h3","p5"].map(i=>tFull(i)+" ("+confN(tm(i).conf)+", "+Math.round(teamStr(i,2027))+")").join("; ")`));
// Average starter by level against the target
for (const cls of ["P4", "G5", "FCS", "D2", "D3"]) console.log(cls, ev(`(()=>{const l=Object.keys(WLD.T).filter(i=>tm(i).cls==="${cls}").slice(0,60);let s=[],mx=0;l.forEach(i=>{const r=rosterOf(i,2030);PKEYS.forEach(p=>r[p].slice(0,POS[p].slots).forEach(x=>{s.push(x.o);}))});s.sort((a,b)=>a-b);return "avg starter "+avg(s).toFixed(1)+" target "+avg(l.map(i=>teamStr(i,2030))).toFixed(1)+" p10 "+s[s.length*.1|0]+" p90 "+s[s.length*.9|0]+" max "+s[s.length-1]})()`));
console.log("HS 4A", ev(`(()=>{let s=[];for(let i=0;i<64;i++){const r=rosterOf("h"+i,2030);PKEYS.forEach(p=>r[p].slice(0,POS[p].slots).forEach(x=>s.push(x.o)))}s.sort((a,b)=>a-b);return avg(s).toFixed(1)+" p10 "+s[s.length*.1|0]+" p90 "+s[s.length*.9|0]+" max "+s[s.length-1]})()`));
console.log("PRO", ev(`(()=>{let s=[],ages=[];for(let i=0;i<32;i++){const r=rosterOf("p"+i,2030);PKEYS.forEach(p=>r[p].slice(0,POS[p].slots).forEach(x=>{s.push(x.o);ages.push(x.age)}))}s.sort((a,b)=>a-b);return avg(s).toFixed(1)+" p10 "+s[s.length*.1|0]+" p90 "+s[s.length*.9|0]+" max "+s[s.length-1]+" age "+avg(ages).toFixed(1)})()`));
// Full seasons at every level: schedule shape, playoffs finish, and how scores look
for (const [team, div] of [["h0", "HS"], ["c0", "FBS"], ["c150", "FCS"], ["c300", "D2"], ["c500", "D3"], ["p0", "PRO"]]) {
  let bad = 0, tot = 0, n = 0, mar = 0, fav = 0, favn = 0, ms = 0, maxOt = 0, ties = 0, rb = 0;
  for (let y = 0; y < (div === "PRO" ? 12 : 5); y++) {
    ev(`G.y=${2027 + y};G.team="${team}";G.simMine=1;WLD.str.clear();`);
    const t = Date.now(); ev("newSeason()"); ms += Date.now() - t;
    const D = ev(`DIVCAL["${div}"]`), last = ev(`lastSw("${div}")`);
    const gp = ev(`(()=>{const k={};divIds("${div}").forEach(i=>k[i]=0);G.s.wk.forEach(w=>{const seen={};w.forEach(x=>{[x[0],x[1]].forEach(t=>{if(seen[t])throw Error("twice in a week "+t);seen[t]=1;if(k[t]!=null)k[t]++})})});return Object.values(k)})()`);
    bad += gp.filter(v => v !== D.gp).length;
    for (let w = 1; w <= last; w++) { ev(`simWeek(${w});afterWeek(${w})`); }
    if (!ev("G.s.champ")) throw Error("no champion " + div);
    const gs = ev(`G.s.wk.flat()`); gs.forEach(x => { if (x[2] == null) throw Error("unplayed"); tot += x[2] + x[3]; n++; mar += (x[2] - x[3]) ** 2; if (x[2] === x[3]) ties++; });
    favn++; const rk = ev(`ranking().slice(0,6).includes(G.s.champ)`); fav += rk ? 1 : 0;
    if (div === "FBS") rb = ev(`G.s.wk.flat().filter(x=>x[4].includes("b")).length`);
  }
  console.log(div, "games wrong count", bad, "avg pts/team", (tot / n / 2).toFixed(1), "margin sd", Math.sqrt(mar / n).toFixed(1), "ties", ties, "champ in top 6", fav + "/" + favn, "schedule ms", ms, div === "FBS" ? "bowls " + rb : "", "champ", ev(`tFull(G.s.champ)+" "+recText(records()[G.s.champ])`));
}
console.log("season bytes FBS", ev(`(G.team="c0",G.y=2040,newSeason(),JSON.stringify(G.s).length)`));
// Twelve years of the league
ev(`G.team="p0"`); for (let i = 0; i < 12; i++) ev(`G.y++;proYear()`);
console.log("PRO after 12 years", ev(`(()=>{let s=[],ages=[];for(let i=0;i<32;i++){const r=rosterOf("p"+i,G.y);PKEYS.forEach(p=>r[p].slice(0,POS[p].slots).forEach(x=>{s.push(x.o);ages.push(x.age)}))}s.sort((a,b)=>a-b);const st=divIds("PRO").map(i=>teamStr(i,G.y)).sort((a,b)=>a-b);return avg(s).toFixed(1)+" p10 "+s[s.length*.1|0]+" p90 "+s[s.length*.9|0]+" max "+s[s.length-1]+" age "+avg(ages).toFixed(1)+" team range "+st[0].toFixed(1)+" to "+st[31].toFixed(1)})()`));
console.log("draft", ev(`draftClass().slice(0,40).map(x=>x.p+" "+x.o+" "+tm(x.col).cls).join(", ")`), ev(`draftClass().length`));
