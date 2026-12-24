// Growth alone, without the games: what each way of living turns you into by age
const load = require("./load.js"), fs = require("fs"), c = load(require("./order.js")), ev = s => c.__get(s); ev(fs.readFileSync(__dirname + "/careerbot.js", "utf8"));
ev(`function growRun(pos,sty,seed,lvl){RS=seed;newCareer({rs:seed,first:"A",last:"B",pos,st:"Ohio",build:ri(0,2),back:pick(Object.keys(BACKS)),home:pick(Object.keys(HOMES)),gift:pick(Object.keys(GIFTS))});pickSchool(schoolChoices()[ri(0,4)]);G.cur=null;const out=[];
 const cols=Object.keys(WLD.T).filter(k=>k[0]==="c");
 for(let y=0;y<20;y++){ if(y===4){const o=ovrX();G.stage="col";G.yr=1;const cls=o>=59?"P4":o>=53?"G5":o>=48?"FCS":o>=43?"D2":"D3";G.team=pick(cols.filter(k=>tm(k).cls===cls));G.s=null;G.ss=null;} if(y===8){G.stage="pro";G.exp=0;G.team="p"+ri(0,31);G.ct={k:"vet",i:0,yrs:9,sal:[1e6],gy:0};G.s=null}
  out.push(Math.round(ovrX())); for(let w=1;w<=52;w++){G.wk=w;G.p.age=14+y+(w>30?1:0);pickPlan(sty);G.plan.s=G.plan.s.map(s=>SLOTS[s]&&SLOTS[s][1]()?s:"rest");trainWeek();lifeWeek();G.q=[];const D=DIVCAL[myDiv()];energyWeek(w>=D.start&&w<D.start+D.n?55:0);moraleWeek();if(chance(.25))for(const k in POS[pos].w)grow(k,POS[pos].w[k]/100*.35);} G.y++; if(G.stage!=="pro")G.yr++; }
 return out;}`);
const pos = (process.argv[2] || "QB,WR,OT,LB,K").split(","), n = +(process.argv[3] || 6);
for (const p of pos) for (const s of ["good", "norm", "lazy", "rand"]) { const r = []; for (let i = 0; i < n; i++) r.push(JSON.parse(ev(`JSON.stringify(growRun("${p}","${s}",${i * 13 + 5}))`))); const m = r[0].map((_, i) => Math.round(r.reduce((a, x) => a + x[i], 0) / n)); console.log(p.padEnd(3), s.padEnd(4), m.map((v, i) => (i + 14) + ":" + v).join(" "), " 18:", r.map(x => x[4]).join("/"), "peak", r.map(x => Math.max(...x)).join("/")); }
