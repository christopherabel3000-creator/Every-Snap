// The player is built the way careers build them: best where the position asks most, thin everywhere else.
// A test rig: one game at a time for a player of any position, rating and level, with bots answering
const load = require("./load.js"), F = ["util", "data", "attrs", "rules", "world", "season", "match", "play", "mine", "kicks", "talk", "squad"].map(f => `js/${f}.js`);
const c = load(F), ev = s => c.__get(s);
ev(`function depthNPC(){return rosterOf(G.team,G.y)[G.p.pos];}
function rig(team,pos,o,lv){ if(!G||G.w.seed!=="rig"){G={fl:{},$:{},w:{seed:"rig",gone:{}},hs:{st:"Georgia",cls:"4A"},y:2028,wk:14,en:90,set:{},p:{first:"Test",last:"Man",pos,build:1,a:{}},dc:{i:0}};buildWorld();newPros();}
 G.team=team;G.p.pos=pos;G.p.inj=null;G.dc={i:0};const a={};RS=12345;const GEN={sta:-8,tgh:-11,dis:-14,cmp:-14};AKEYS.forEach(k=>{const w=POS[pos].w[k]||0;a[k]=w?o+(k==="awr"?Math.max(3,w>=16?8:3):w>=16?8:w>=13?4:w>=10?0:w>=8?-3:w>=6?-10:w>=5?-13:-20):k==="awr"?o:GEN[k]!=null?o+GEN[k]:Math.max(12,o-48);if(GEN[k]!=null)a[k]=Math.max(a[k],o+GEN[k])});for(let i=0;i<3;i++){const d=o-overallAs(a,pos);AKEYS.forEach(k=>{if(POS[pos].w[k])a[k]=clamp(a[k]+d,5,99)})}G.p.a=a;}
function bot(kind){const d=M.dec;if(kind==="auto")return instinct(d);if(kind==="rand")return pick(d.o).k;if(kind==="smart"){let b=d.o[0];d.o.forEach(o=>{if(o.v>b.v)b=o});return b.k}const o=d.o[Math.min(+kind,d.o.length-1)];return o.k;}
function playOne(h,a,kind,fl){newMatch({g:[h,a,null,null,fl||"",0],sw:1});M.my.share=null;runMatch();let n=0;const out=[];while(M.ph!=="end"){const t=M.out.slice();if(typeof LOGT!=="undefined"&&LOGT)LOGT.push(t.join(" ")+" >> "+M.dec.o.map(o=>o.l+" ("+r1(o.v)+")").join(" / "));const k=bot(kind);if(typeof LOGT!=="undefined"&&LOGT)LOGT.push("   = "+k);answer(k);if(++n>600)throw Error("too many decisions")}if(typeof LOGT!=="undefined"&&LOGT)LOGT.push(M.out.join(" "));return n;}
var LOGT=null;`);
module.exports = { c, ev };
