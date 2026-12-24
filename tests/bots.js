// Is there a best button? Bots that always press the same choice, press at random, follow instinct or
// read the cue, at every position. Reading should win, and no single button should come close.
const { ev } = require("./rig.js"); const n = +(process.argv[2] || 12), only = process.argv[3], lvl = process.argv[4] || "P4";
const [T0, O0] = { P4: ["c5", 69], HS: ["h3", 45], PRO: ["p3", 77] }[lvl];
ev(`rig("${T0}","QB",60);var AVT=divIds(tm("${T0}").div).filter(i=>tm(i).cls===tm("${T0}").cls);var MS=avg(AVT.map(i=>teamStr(i,G.y)));AVT.sort((a,b)=>Math.abs(teamStr(a,G.y)-MS)-Math.abs(teamStr(b,G.y)-MS));AVT=AVT.slice(0,25);var ME0=AVT[0];
function trial(pos,o,kind,n){let g=0,gn=0,sn=0,T={},w=0,mar=0,dec=0;const ids=AVT.slice(1);for(let i=0;i<n;i++){const a=ids[i%ids.length];rig(ME0,pos,o);RS=1000+i*77;const hm=i%2;dec+=playOne(hm?ME0:a,hm?a:ME0,kind);g+=M.my.g;gn+=M.my.gn;sn+=M.my.sn;const b=M.bx.me||{};for(const k in b)if(typeof b[k]==="number")T[k]=(T[k]||0)+b[k];const d=M.sc[M.me]-M.sc[1-M.me];mar+=d;if(d>0)w++;for(const k of["HU","BT","MT","pen"])T["m"+k]=(T["m"+k]||0)+(M.my[k]||0)}for(const k in T)T[k]=+(T[k]/n).toFixed(1);delete T.t;return {avg:(g/gn).toFixed(3),sn:(sn/n).toFixed(0),dec:(dec/n).toFixed(0),mar:(mar/n).toFixed(1),T}}
function base(n){let m=0;for(let i=0;i<n;i++){const a=AVT[1+i%24],hm=i%2;RS=1000+i*77;G.team=ME0;newMatch({g:hm?[ME0,a,null,null,"",0]:[a,ME0,null,null,"",0],sw:1});const L=foeLineup(ME0);PKEYS.forEach(p=>L[p].forEach(x=>x.t=M.me));if(L.P)L.P.forEach(x=>x.t=M.me);M.lu[M.me]=L;M.my.out=1;runMatch();m+=M.sc[M.me]-M.sc[1-M.me]}return (m/n).toFixed(1)}`);
console.log("team", ev("tFull(ME0)+' '+teamStr(ME0,G.y).toFixed(1)"), "mean", ev("MS.toFixed(1)"), "margin with nobody human", ev(`base(${n * 4})`));
const line = r => `${r.avg} snaps ${r.sn} dec ${r.dec} margin ${r.mar} ${JSON.stringify(r.T).replace(/["{}]/g, "")}`;
for (const p of (only ? only.split(",") : ["QB", "RB", "WR", "TE", "OT", "IOL", "DE", "DT", "LB", "CB", "S", "K"])) {
  const o = O0; console.log("==", p);
  for (const k of ["smart", "auto", "rand", "0", "1", "2", "3"]) { const r = JSON.parse(ev(`JSON.stringify(trial("${p}",${o},"${k}",${n}))`)); console.log(k.padEnd(6), k === "smart" || k === "auto" ? line(r) : `${r.avg} margin ${r.mar}`); }
  for (const d of [-12, 12, 22]) { const r = JSON.parse(ev(`JSON.stringify(trial("${p}",${o + d},"auto",${n}))`)); console.log(("auto" + (d > 0 ? "+" : "") + d).padEnd(6), line(r)); }
}
