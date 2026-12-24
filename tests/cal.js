// How the engine plays with nobody human in it: scoring, yards and rates against the real sport
const { ev } = require("./rig.js");
ev(`rig("c5","QB",70);
function playNPC(h,a,fl){G.team=h;const L=myLineup;const sv=G.p.pos;newMatch({g:[h,a,null,null,fl||"",0],sw:1});M.lu[0]=foeLineup(h);PKEYS.forEach(p=>M.lu[0][p].forEach(x=>x.t=0));if(M.lu[0].P)M.lu[0].P.forEach(x=>x.t=0);M.my.out=1;runMatch();}
function calib(teams,n){const T={g:0,pts:0,pl:0,ra:0,ry:0,pa:0,pc:0,py:0,sk:0,int:0,fl:0,td:0,fd:0,a3:0,c3:0,pn:0,pn2:0,ot:0,ko:0,big:0,ptd:0,rtd:0,fga:0,fgm:0,mar:[],tot:[],pun:0,puy:0,xpa:0,xpm:0,tie:0,sec:0,tk:0};
 for(let i=0;i<n;i++){const h=teams[i%teams.length],a=teams[(i*7+3)%teams.length];if(h===a)continue;playNPC(h,a);T.g++;T.mar.push([teamStr(h,G.y)-teamStr(a,G.y),M.sc[0]-M.sc[1]]);T.tot.push(M.sc[0]+M.sc[1]);if(M.ot)T.ot++;if(M.sc[0]===M.sc[1])T.tie++;
 for(const t of[0,1]){const s=M.st[t];T.pts+=M.sc[t];T.pl+=s.pl;T.ra+=s.ra;T.ry+=s.ry;T.pa+=s.pa;T.pc+=s.pc;T.py+=s.py;T.sk+=s.sk;T.fd+=s.fd;T.a3+=s.at3;T.c3+=s.td3;T.pn+=s.pn2||0;}
 for(const k in M.bx){const b=M.bx[k];T.int+=b.IN||0;T.fl+=b.FL||0;T.ptd+=b.PT||0;T.rtd+=b.RD||0;T.fga+=b.FA||0;T.fgm+=b.FM||0;T.pun+=b.PN||0;T.puy+=b.PU||0;T.xpa+=b.XA||0;T.xpm+=b.XM||0;T.tk+=b.TK||0}}
 const g=T.g*2,f=(v,d)=>(v/g).toFixed(d==null?1:d);const x=T.mar.map(m=>m[0]),y=T.mar.map(m=>m[1]),mx=avg(x),my=avg(y);let sxy=0,sxx=0;x.forEach((v,i)=>{sxy+=(v-mx)*(y[i]-my);sxx+=(v-mx)**2});const k=sxy/sxx,hfa=my-k*mx,sd=Math.sqrt(avg(y.map((v,i)=>(v-hfa-k*x[i])**2)));
 const close=T.mar.filter(m=>Math.abs(m[0])>=4),fav=close.filter(m=>m[0]*m[1]>0).length;
 return "pts "+f(T.pts)+" plays "+f(T.pl)+" | rush "+f(T.ra)+" for "+f(T.ry)+" ("+(T.ry/T.ra).toFixed(2)+") | pass "+(T.pc/T.pa*100).toFixed(1)+"% of "+f(T.pa)+", "+((T.py)/(T.pa)).toFixed(2)+" net/att, sk "+(T.sk/(T.pa+T.sk)*100).toFixed(1)+"%, int "+(T.int/T.pa*100).toFixed(2)+"% | fum "+f(T.fl,2)+" | TD p"+f(T.ptd,2)+" r"+f(T.rtd,2)+" FG "+f(T.fgm,2)+"/"+f(T.fga,2)+" XP "+(T.xpm/T.xpa*100).toFixed(0)+"% | 1st dn "+f(T.fd)+" 3rd "+(T.c3/T.a3*100).toFixed(0)+"% | pen "+f(T.pn)+" | punts "+f(T.pun)+" avg "+(T.puy/T.pun).toFixed(1)+" | OT "+(T.ot/T.g*100).toFixed(1)+"% | k "+k.toFixed(2)+" hfa "+hfa.toFixed(1)+" sd "+sd.toFixed(1)+" fav4+ "+(fav/close.length*100).toFixed(0)+"%";}
`);
const n = +(process.argv[2] || 200), t = Date.now();
console.log("HS4A ", ev(`calib(divIds("HS"),${n})`));
console.log("D3   ", ev(`calib(divIds("D3").slice(0,80),${n})`));
console.log("G5   ", ev(`calib(divIds("FBS").filter(i=>tm(i).cls==="G5"),${n})`));
console.log("P4   ", ev(`calib(divIds("FBS").filter(i=>tm(i).cls==="P4"),${n})`));
console.log("PRO  ", ev(`calib(divIds("PRO"),${n})`));
console.log("ms per game", ((Date.now() - t) / n / 5).toFixed(1));
// The spread of gains
ev(`function dist(teams,n){const R=[],P=[];const _f=finishPlay;const hook=finishPlay;let runs=[],passes=[];const old=logPlay;for(let i=0;i<n;i++){const h=teams[i%teams.length],a=teams[(i*5+1)%teams.length];if(h===a)continue;const lg=[];playNPC(h,a);M.pl.forEach(t=>{});}return ""}
function rbLines(teams,n){const L={ra:[],ry:[],rec:[],recy:[],tk:[],sa:[],qpy:[]};for(let i=0;i<n;i++){const h=teams[i%teams.length],a=teams[(i*5+1)%teams.length];if(h===a)continue;playNPC(h,a);for(const t of[0,1]){const top=(p,k)=>Object.keys(M.bx).map(x=>M.bx[x]).filter(b=>b.t===t&&b.p===p).sort((x,y)=>(y[k]||0)-(x[k]||0));const r=top("RB","RA")[0]||{};L.ra.push(r.RA||0);L.ry.push(r.RY||0);const w=top("WR","RE")[0]||{};L.rec.push(w.RC||0);L.recy.push(w.RE||0);const q=top("QB","PY")[0]||{};L.qpy.push(q.PY||0);const d=Object.keys(M.bx).map(x=>M.bx[x]).filter(b=>b.t===t);L.tk.push(Math.max(...d.map(b=>b.TK||0)));L.sa.push(sum(d.map(b=>b.SA||0)));}}const s=l=>avg(l).toFixed(1);return "RB1 "+s(L.ra)+" for "+s(L.ry)+", WR1 "+s(L.rec)+" for "+s(L.recy)+", QB "+s(L.qpy)+", top tackler "+s(L.tk)+", sacks "+s(L.sa)}`);
console.log("HS lines ", ev(`rbLines(divIds("HS"),80)`)); console.log("P4 lines ", ev(`rbLines(divIds("FBS").filter(i=>tm(i).cls==="P4"),80)`)); console.log("PRO lines", ev(`rbLines(divIds("PRO"),80)`));
