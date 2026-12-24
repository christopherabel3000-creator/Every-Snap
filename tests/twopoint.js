// Two-point tries: whole games by coaches who nearly always go for two. node tests/twopoint.js [games] prints the rare ones too.
// Thousands of tries with a player at every position: nothing may leak (stats, clock, down), every ending must be a legal
// one, and every line must read cleanly. Collects the rare ones to read: flags, kicks after a flag, returns
const fs = require("fs"), { ev } = require("./rig.js"); const n = +(process.argv[2] || 400);
const chk = fs.readFileSync(__dirname + "/careerbot.js", "utf8").split("\n").slice(0, 2).join("\n");
ev(chk + `
rig("c5","QB",70);var FAIL=[],RARE={},CNT={},WAIT=null,CUR="";const bad=(s)=>{if(FAIL.length<40)FAIL.push(CUR+": "+s)};
const cn=k=>{CNT[k]=(CNT[k]||0)+1};const rare=(k,t)=>{cn(k);(RARE[k]=RARE[k]||[]);if(RARE[k].length<4)RARE[k].push(t)};
const tp0=twoPoint;twoPoint=function(t,m,c){WAIT={t,c:c||0,sc:M.sc.slice(),q:M.q,tm:M.t,bx:JSON.stringify(M.bx),st:JSON.stringify(M.st),txt:"",ot:M.ot,fl:0};tp0(t,m,c)};
const af0=afterTry;afterTry=function(t){if(WAIT)done2("after",t);af0(t)};const on0=otNext;otNext=function(){if(WAIT)done2("ot",WAIT.t);on0()};const fg0=finishGame;finishGame=function(){if(WAIT)done2("end",WAIT.t);fg0()};
const kk0=kickTry;kickTry=function(t,k,a,m,b,s){if(WAIT)WAIT.kick=b;kk0(t,k,a,m,b,s)};const fl0=twoFlag;twoFlag=function(o,n){WAIT.fl++;WAIT.off=o;fl0(o,n);if(M.y<50||M.y>99)bad("ball at "+M.y)};
function done2(how,t){const W=WAIT;WAIT=null;const d=[M.sc[0]-W.sc[0],M.sc[1]-W.sc[1]],me=d[W.t],op=d[1-W.t];if(M.two)bad("still on");if(M.t!==W.tm||M.q!==W.q)bad("clock moved "+W.tm+" "+M.t);
 if(W.kick!=null){if(!(me===0||me===1)||op)bad("kick gave "+d);if(!W.kick)bad("kick from the usual spot after a try");cn("kick after a flag")}else{if(!((me===2||me===0)&&op===0||me===0&&op===2))bad("points "+d);if(op===2&&M.lv==="hs")bad("a high school return");if(JSON.stringify(M.bx)!==W.bx)bad("a player's numbers changed");if(JSON.stringify(M.st)!==W.st)bad("a team's numbers changed");if(op===2)W.back=1;}
 cn(M.lv+" "+(W.kick!=null?"kick":me===2?"good":op===2?"run back":"no good"));W.r=(W.kick!=null?"kick":me===2?"good":op===2?"run back":"no good");LASTW=W;}
var LASTW=null;
function game2(h,a,pos,o,seed,kind,sv){G.wk=14;rig(h,pos,o);RS=seed;CUR=pos+" "+seed;newMatch({g:seed%2?[h,a,null,null,"",0]:[a,h,null,null,"",0],sw:1});M.my.share=null;runMatch();let n=0,pr="";while(M.ph!=="end"){const two=!!M.two,W=WAIT;const line=M.out.join(" ");M.out.forEach(x=>chk(x,"play"));M.dec.o.forEach(x=>chk(x.l,"opt"));if(two&&!M.out.includes(M.dec.s))bad("no question");
  if(two){cn("choices in a try");W.txt+=(W.txt?" >> ":"")+line;}if(sv&&two){G=JSON.parse(JSON.stringify(G));M=G.m;relink();}
  const k=bot(kind);if(two)W.txt+=" ["+M.dec.o.find(x=>x.k===k).l+"]";LASTW=null;answer(k);if(M.inst)bad("inst");if(LASTW&&LASTW.txt){const t=LASTW.txt+" >> "+M.out.join(" ").slice(0,330);if(LASTW.r==="run back")rare("back",t);if(LASTW.fl)rare(LASTW.off?"flag on the offense":"flag on the defense",t);if(LASTW.r==="kick")rare("kick",t);if(LASTW.c)rare("overtime",t);cn("played "+LASTW.r)}
  if(++n>900){bad("endless");break}}
 const S=[0,1].map(t=>sum(M.qs[t]));if(S[0]!==M.sc[0]||S[1]!==M.sc[1])bad("quarters don't add up "+JSON.stringify(M.qs)+M.sc);const last=M.sum[M.sum.length-1];if(last&&!last.endsWith(M.sc[0]+" to "+M.sc[1]+"."))bad("scoring list ends "+last+" but "+M.sc);M.sum.forEach(x=>chk(x,"list"));M.pl.forEach(x=>chk(x,"log"));}
`);
const T = { HS: ["h3", 45], D3: [null, 40], P4: ["c5", 69], PRO: ["p3", 77] };
for (const [lv, t, o] of [["HS", "h3", 45], ["P4", "c5", 69], ["PRO", "p3", 77]]) {
  ev(`G=null;rig("${t}","QB",60);var OP2=divIds(tm("${t}").div).filter(i=>tm(i).cls===tm("${t}").cls&&i!=="${t}");`);
  // Coaches who go for two every time, so there are plenty to look at
  ev(`var TP=tryPlay.toString();if(!globalThis.TPX){globalThis.TPX=1;eval("tryPlay="+TP.replace("const two = rule ? 1 :","const two = rule || chance(.8) ? 1 :"));}`);
  for (const p of ["QB", "RB", "WR", "TE", "OT", "IOL", "DE", "DT", "LB", "CB", "S", "K"]) ev(`for(let i=0;i<${Math.round(n / 12)};i++)game2("${t}",OP2[(i*7+${p.length})%OP2.length],"${p}",${o},${1000 + n}+i*37,i%3===0?"smart":i%3===1?"auto":"rand",i%2)`);
}
console.log("counts", ev("JSON.stringify(CNT,null,0)")); console.log("problems", ev("FAIL.length?FAIL.join('\\n'):'none'")); console.log("odd text", ev("ODD.length?ODD.join('\\n'):'none'"), "of", ev("LINES"), "lines");
console.log(ev(`Object.keys(RARE).map(k=>"== "+k+"\\n"+RARE[k].map(x=>"   "+x).join("\\n")).join("\\n")`));
