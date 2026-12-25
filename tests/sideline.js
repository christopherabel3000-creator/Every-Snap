// Leaving the field: every time a drive you were in on ends in a kick or a turnover, or a play goes by without you, you're
// told. And a flag for pass interference is always told with the pass it came on. Usage: node tests/sideline.js GAMES [positions]
const { ev } = require("./rig.js"), n = +(process.argv[2] || 20), only = (process.argv[3] || "QB,RB,WR,TE,OT,IOL,DE,DT,LB,CB,S,K").split(",");
ev(`var OFF=0,BAD=[],CNT={kick:0,rest:0,over:0,pi:0,blow:0};
function bad(w){if(BAD.length<20)BAD.push(w+": "+M.out.join(" | "))}
{const o0=sitOut;sitOut=function(cx){const a=M.sit?M.sit.n:0;o0(cx);if(M.sit&&!M.sit.late&&!resting()&&M.sit.n!==a)OFF++};
 const f0=fieldGoal,p0=punt,i0=interference;
 const kick=k=>{const d=M.drv;if(k.me||!d||!d.on||M.last&&M.last.q==="cv"||G.p.pos==="K"||M.my.out||(POS[G.p.pos].side==="o")!==(M.pos===M.me))return;CNT.kick++;if(!M.out.some(x=>/punt|field goal team/.test(x)))bad("kick not told")};
 fieldGoal=function(k,a,b){kick(k);return f0(k,a,b)};punt=function(k,o){kick(k);return p0(k,o)};
 interference=function(cx){CNT.pi++;if(cx.run)bad("interference on a run");const me=cx.me,g=cx.bk2==="grab",l=M.out.length;i0(cx);const t=M.out.slice(l).concat(M.sit?[M.sit.t]:[]).find(x=>/pass interference/.test(x));if((me||M.sit)&&!g&&!/throws? to/.test(t||""))bad("interference without its pass")};}
function check(){const t=M.out.join(" ");if(/undefined|NaN|null| {2}|\\.\\./.test(t))bad("text");if(/You come off (to|for)/.test(t))CNT.rest++;if(/ball, and you come off|take over, and you come off|takes over, and you come off/.test(t))CNT.over++;if(/out of hand/.test(t))CNT.blow++;
 if(OFF&&!/You come off|out of hand|go back in/.test(t))bad("missed "+OFF+" plays in silence");OFF=0;}
function sideGame(h,a){OFF=0;newMatch({g:[h,a,null,null,"",0],sw:1});M.my.share=null;M.my.en=70;runMatch();check();while(M.ph!=="end"){answer(instinct(M.dec));check();if(rnd()<.05){G.m=M=JSON.parse(JSON.stringify(M));relink();}}}`);
for (const [a, b] of [["h3", "h9"], ["c5", "c20"], ["p3", "p8"]]) for (const p of only) ev(`{const d=[0,1,POS["${p}"].slots];for(let i=0;i<${n};i++){rig(i%2?"${a}":"${b}","${p}",${{ h: 46, c: 66, p: 77 }[a[0]]});G.dc.i="${p}"==="K"||"${p}"==="QB"?0:d[i%3];RS=4000+i*91;sideGame("${a}","${b}")}}`);
console.log(ev("JSON.stringify(CNT)")); const b = ev("BAD.join('\\n')"); console.log(b || "nothing wrong"); if (b) process.exit(1);
