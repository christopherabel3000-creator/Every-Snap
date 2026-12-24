// What instinct averages from each kind of choice (for CEN in mine.js)
const { ev } = require("./rig.js"); ev(`var TALLY={};rig("c12","QB",69)`);
ev(`var AVT=divIds("FBS").filter(i=>tm(i).cls==="P4").sort((a,b)=>Math.abs(teamStr(a,G.y)-69)-Math.abs(teamStr(b,G.y)-69)).slice(0,24)`);
for (const p of ["RB", "WR", "TE", "OT", "IOL", "DE", "DT", "LB", "CB", "S"]) ev(`for(let i=0;i<14;i++){rig(AVT[0],"${p}",69);RS=500+i;playOne(AVT[0],AVT[1+i],"auto")}`);
console.log(ev(`Object.keys(TALLY).map(k=>k+": "+avg(TALLY[k]).toFixed(2)+" ("+TALLY[k].length+")").join(", ")`));
