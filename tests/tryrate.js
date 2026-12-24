// Two-point tries as real plays (TWOX in play.js sets them): how often they're good, with nobody human and with a player at each position
const { ev } = require("./rig.js"); const n = +(process.argv[2] || 3000), what = process.argv[3] || "npc,pos";
// How good a side is, as one number
ev(`function unit(t, s) { const L = M.lu[t], l = s === "o" ? [["QB", 1, 3], ["RB", 1, 1], ["WR", 3, .8], ["TE", 1, .7], ["OT", 2, 1], ["IOL", 3, .9]] : [["DE", 2, 1.1], ["DT", 2, 1], ["LB", 2, 1], ["CB", 3, .9], ["S", 2, .9]]; let a = 0, w = 0; l.forEach(([p, n, k]) => L[p].slice(0, n).forEach(x => { a += x.o * k; w += k; })); return a / w; }`);
ev(`rig("c5","QB",70);
var RES=null,NSN=0;const ft0=finishTwo;finishTwo=function(r){const T=M.two,s=M.sc.slice(),run=M.cx&&M.cx.run,scrm=M.cx&&M.cx.scrm;NSN++;ft0(r);if(!M||!M.two){RES={g:M.sc[T.t]-s[T.t]>=2?1:0,b:M.sc[1-T.t]-s[1-T.t]>=2?1:0,run,scrm};M.ph="end";M.dec=null;M.hurt=null;}};
const kt0=kickTry;kickTry=function(...a){RES={k:1};M.ph="end";M.dec=null;};const at0=askTry;askTry=function(){RES={k:1};M.ph="end";M.dec=null;};
function setT(t){M.q=2;M.t=400;M.sc=[14,14];M.qs=[[7,7,0,0],[7,7,0,0]];RES=null;NSN=0;twoPoint(t,1);}
function npcT(teams,n){let ok=0,k=0,rn=0,ro=0,po=0,pn=0,sn=0,b=0;const X=[];for(let i=0;i<n;i++){const h=teams[i%teams.length],a=teams[(i*7+3)%teams.length];if(h===a)continue;G.team=h;newMatch({g:[h,a,null,null,"",0],sw:1});M.lu[0]=foeLineup(h);PKEYS.forEach(p=>M.lu[0][p].forEach(x=>x.t=0));M.my.out=1;setT(0);while(M.ph!=="end")stepMatch();k++;ok+=RES.g;b+=RES.b;sn+=NSN;if(RES.run){rn++;ro+=RES.g}else{pn++;po+=RES.g}X.push([unit(0,"o")-unit(1,"d"),RES.g]);}
 const mx=avg(X.map(x=>x[0])),my=avg(X.map(x=>x[1]));let a1=0,b1=0;X.forEach(([x,y])=>{a1+=(x-mx)*(y-my);b1+=(x-mx)**2});
 return "good "+(ok/k*100).toFixed(1)+"% | runs "+(rn/k*100).toFixed(0)+"% of them, good "+(ro/rn*100).toFixed(0)+"%, passes "+(po/pn*100).toFixed(0)+"% | run back "+(b/k*100).toFixed(2)+"% | snaps "+(sn/k).toFixed(3)+" | a point is worth "+(a1/b1*100).toFixed(2)+"%";}
function posT(teams,pos,o,kind,n){let ok=0,k=0,dec=0,on=0,ro=0,rn=0,po=0,pn=0,g=0,gn=0;for(let i=0;i<n;i++){const me=teams[i%6],a=teams[6+i%(teams.length-6)];rig(me,pos,o);G.dc.i=i%POS[pos].slots;RS=70000+i*77;const hm=i%2;newMatch({g:hm?[me,a,null,null,"",0]:[a,me,null,null,"",0],sw:1});M.my.share=null;setT(POS[pos].side==="d"?1-M.me:M.me);runMatch();let z=0,d0=0;while(M.ph!=="end"&&z++<60){d0++;answer(bot(kind))}k++;dec+=d0;if(d0)on++;ok+=RES.g||0;if(RES.run){rn++;ro+=RES.g}else{pn++;po+=RES.g||0}g+=M.my.g;gn+=M.my.gn;}
 return (ok/k*100).toFixed(1).padStart(5)+"% (runs "+(ro/rn*100).toFixed(0)+", passes "+(po/pn*100).toFixed(0)+") on the field "+(on/k*100).toFixed(0)+"%, choices "+(dec/k).toFixed(1)+", grade "+(g/gn).toFixed(2);}`);
if (process.env.X) ev(process.env.X);
const LV = { HS: `divIds("HS")`, D3: `divIds("D3").slice(0,90)`, P4: `divIds("FBS").filter(i=>tm(i).cls==="P4")`, PRO: `divIds("PRO")` };
if (what.includes("npc")) for (const l in LV) console.log(l.padEnd(4), ev(`npcT(${LV[l]},${n})`));
if (what.includes("pos")) for (const [l, t] of [["HS", "h3"], ["P4", "c5"], ["PRO", "p3"]]) {
  ev(`G=null;rig("${t}","QB",60);var AVT=divIds(tm("${t}").div).filter(i=>tm(i).cls===tm("${t}").cls);var MS=avg(AVT.map(i=>teamStr(i,G.y)));AVT.sort((a,b)=>Math.abs(teamStr(a,G.y)-MS)-Math.abs(teamStr(b,G.y)-MS));AVT=AVT.slice(0,30);function stAvg(p){return avg(AVT.map(t=>avg(rosterOf(t,G.y)[p].slice(0,POS[p].slots).map(x=>x.o))))}`);
  for (const p of (process.argv[4] || "QB,RB,WR,TE,OT,IOL,DE,DT,LB,CB,S").split(",")) { const o = ev(`stAvg("${p}")`); for (const k of (process.argv[5] || "auto,smart,rand").split(",")) console.log(l, p.padEnd(3), k.padEnd(5), ev(`posT(AVT,"${p}",${o},"${k}",${Math.round(n / 4)})`)); }
}
