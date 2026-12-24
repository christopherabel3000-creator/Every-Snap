// Every Snap: skills, positions, bodies and playing styles.
"use strict";

// Every skill runs from 1 to 100 on one scale for all levels, the same scale as Friday to Sunday.
const ATTR = {
  spd: "Speed", qck: "Quickness", str: "Strength", jmp: "Leaping", sta: "Stamina", tgh: "Toughness",
  awr: "Football IQ", cmp: "Composure", dis: "Discipline",
  arm: "Arm strength", acc: "Short accuracy", dac: "Deep accuracy", pkt: "Pocket presence",
  vis: "Vision", elu: "Elusiveness", pow: "Running power", sec: "Ball security",
  hnd: "Hands", rte: "Route running", rel: "Release",
  pbk: "Pass blocking", rbk: "Run blocking",
  prs: "Pass rush", shd: "Block shedding", tkl: "Tackling",
  mcv: "Man coverage", zcv: "Zone coverage", bal: "Ball skills",
  kpw: "Leg strength", kac: "Kicking accuracy", pnt: "Punting"
};
const AKEYS = Object.keys(ATTR);
const PHYS = new Set(["spd", "qck", "str", "jmp", "sta"]);
const MIND = new Set(["awr", "cmp", "dis", "tgh"]);

// w: how much each skill counts toward the overall. slots: starters. sh: share of snaps by depth chart spot.
const POS = {
  QB: { n: "Quarterback", pl: "Quarterbacks", side: "o", slots: 1, sh: [1, 0], w: { acc: 20, awr: 18, arm: 12, pkt: 12, dac: 10, cmp: 10, spd: 5, qck: 4, sec: 3, elu: 3, tgh: 3 } },
  RB: { n: "Running back", pl: "Running backs", side: "o", slots: 1, sh: [.62, .32, .06], w: { vis: 18, spd: 15, elu: 14, pow: 12, qck: 10, sec: 9, hnd: 6, pbk: 5, str: 4, awr: 4, sta: 3 } },
  WR: { n: "Wide receiver", pl: "Wide receivers", side: "o", slots: 3, sh: [.95, .9, .78, .28, .1], w: { rte: 18, hnd: 18, spd: 17, rel: 10, qck: 9, jmp: 7, elu: 6, awr: 6, str: 3, rbk: 3, cmp: 3 } },
  TE: { n: "Tight end", pl: "Tight ends", side: "o", slots: 1, sh: [.86, .25], w: { rbk: 16, hnd: 16, rte: 13, str: 11, pbk: 8, spd: 8, awr: 8, jmp: 6, rel: 5, tgh: 5, qck: 4 } },
  OT: { n: "Offensive tackle", pl: "Offensive tackles", side: "o", slots: 2, sh: [1, 1, .03], w: { pbk: 28, rbk: 20, str: 14, qck: 12, awr: 12, tgh: 6, dis: 4, sta: 4 } },
  IOL: { n: "Interior lineman", pl: "Interior linemen", side: "o", slots: 3, sh: [1, 1, 1, .04], w: { rbk: 26, pbk: 22, str: 18, awr: 14, qck: 8, tgh: 6, dis: 3, sta: 3 } },
  DE: { n: "Defensive end", pl: "Defensive ends", side: "d", slots: 2, sh: [.8, .76, .36, .14], w: { prs: 26, shd: 13, str: 11, spd: 10, qck: 10, tkl: 10, awr: 8, sta: 6, tgh: 6 } },
  DT: { n: "Defensive tackle", pl: "Defensive tackles", side: "d", slots: 2, sh: [.76, .7, .38, .18], w: { shd: 20, str: 20, prs: 18, tkl: 11, awr: 9, qck: 8, sta: 7, tgh: 7 } },
  LB: { n: "Linebacker", pl: "Linebackers", side: "d", slots: 2, sh: [.96, .9, .2, .05], w: { tkl: 19, awr: 18, shd: 11, zcv: 11, spd: 11, mcv: 8, str: 7, prs: 6, qck: 5, tgh: 4 } },
  CB: { n: "Cornerback", pl: "Cornerbacks", side: "d", slots: 3, sh: [.98, .95, .85, .12], w: { mcv: 22, spd: 17, zcv: 14, bal: 12, qck: 11, awr: 8, tkl: 7, jmp: 5, str: 4 } },
  S: { n: "Safety", pl: "Safeties", side: "d", slots: 2, sh: [.99, .97, .1], w: { zcv: 19, awr: 17, tkl: 14, spd: 13, bal: 11, mcv: 9, qck: 6, jmp: 4, tgh: 4, str: 3 } },
  K: { n: "Kicker", pl: "Kickers", side: "k", slots: 1, sh: [1, 0], w: { kac: 38, kpw: 30, cmp: 18, pnt: 9, awr: 5 } }
};
const PKEYS = Object.keys(POS);
const OFFP = ["QB", "RB", "WR", "TE", "OT", "IOL"], DEFP = ["DE", "DT", "LB", "CB", "S"];
const posN = p => POS[p].n.toLowerCase();

// A player who isn't you is one number and a style. A skill of his is that number, moved by what his
// position does with it (a tackle isn't as fast as a corner of the same rating) and by his style.
const PBASE = {
  QB: { spd: -10, qck: -8, elu: -8, str: -10, sec: 0, tkl: -40 },
  RB: { spd: 3, qck: 3, str: -4, hnd: -5, pbk: -8, rte: -14, jmp: -2, rel: -14 },
  WR: { spd: 6, qck: 4, str: -14, jmp: 3, rbk: -12, elu: -2, sec: -4, pow: -14, awr: -3 },
  TE: { spd: -7, qck: -7, str: 3, elu: -10, pow: -2, sec: -4, jmp: -1 },
  OT: { spd: -28, qck: -8, str: 8 }, IOL: { spd: -30, qck: -12, str: 10 },
  DE: { spd: -7, qck: -5, str: 4, shd: -3, tkl: -3, mcv: -30, zcv: -26, bal: -18 }, DT: { spd: -22, qck: -14, str: 11, tkl: -3, mcv: -40, zcv: -35, bal: -24 },
  LB: { spd: -4, qck: -5, str: 1, shd: -3, prs: -8, mcv: -7, zcv: -3, bal: -9, tkl: 3 },
  CB: { spd: 6, qck: 5, str: -13, tkl: -8, shd: -14, prs: -16, awr: -3, jmp: 2 },
  S: { spd: 3, qck: 1, str: -8, mcv: -5, bal: -1, shd: -10, prs: -14, tkl: -1 },
  K: { spd: -25, qck: -22, str: -25, tkl: -28 }
};
// Styles: [name, what it changes, how it reads in a sentence]
const STYLES = {
  QB: [["gunslinger", { arm: 6, dac: 4, awr: -4 }], ["game manager", { acc: 3, awr: 4, arm: -5, dac: -3 }], ["scrambler", { spd: 13, qck: 10, elu: 10, pkt: 3, acc: -3 }], ["pocket passer", { pkt: 4, acc: 1, spd: -7 }]],
  RB: [["power back", { pow: 7, str: 6, elu: -4, spd: -3 }], ["speed back", { spd: 6, qck: 3, pow: -6 }], ["all-around back", { hnd: 3 }], ["slippery back", { elu: 7, vis: 1, pow: -4 }]],
  WR: [["deep threat", { spd: 7, rte: -3, hnd: -2 }], ["route runner", { rte: 6, spd: -3, rel: 2 }], ["big target", { jmp: 8, str: 8, hnd: 2, qck: -5, spd: -3 }], ["slot man", { qck: 6, elu: 5, jmp: -6 }]],
  TE: [["blocker", { rbk: 6, pbk: 5, str: 4, rte: -7, spd: -4, hnd: -3 }], ["receiving tight end", { rte: 6, hnd: 4, spd: 5, rbk: -7, pbk: -5 }], ["all-around tight end", {}]],
  OT: [["mauler", { rbk: 5, str: 5, pbk: -4, qck: -4 }], ["technician", { pbk: 4, awr: 4, str: -3 }], ["dancing bear", { qck: 7, pbk: 1, str: -3 }]],
  IOL: [["mauler", { rbk: 5, str: 5, pbk: -4, qck: -4 }], ["technician", { pbk: 4, awr: 4, str: -3 }], ["athletic guard", { qck: 7, rbk: 1, str: -3 }]],
  DE: [["speed rusher", { spd: 6, qck: 5, prs: 2, str: -6, shd: -4 }], ["power rusher", { str: 7, shd: 2, spd: -5, qck: -3 }], ["technician", { prs: 3, awr: 4, spd: -2 }], ["run stopper", { shd: 7, tkl: 3, prs: -6 }]],
  DT: [["gap shooter", { qck: 7, prs: 4, str: -6, shd: -3 }], ["bull", { str: 6, shd: 3, qck: -5 }], ["technician", { prs: 2, awr: 4 }], ["run stopper", { shd: 7, str: 3, prs: -7 }]],
  LB: [["thumper", { tkl: 5, str: 5, shd: 3, mcv: -6, zcv: -4 }], ["cover linebacker", { mcv: 6, zcv: 5, spd: 3, str: -5, shd: -4 }], ["blitzer", { prs: 10, qck: 3, zcv: -5 }], ["field general", { awr: 6, zcv: 2, spd: -3 }]],
  CB: [["press corner", { mcv: 4, str: 8, zcv: -4 }], ["zone corner", { zcv: 6, awr: 3, mcv: -4 }], ["ball hawk", { bal: 8, tkl: -4 }], ["cover man", { mcv: 3, spd: 2 }]],
  S: [["center fielder", { zcv: 4, spd: 4, bal: 2, tkl: -5 }], ["box safety", { tkl: 6, str: 6, shd: 6, spd: -4, zcv: -4 }], ["ball hawk", { bal: 7, zcv: 1, tkl: -4 }]],
  K: [["big leg", { kpw: 6, kac: -4 }], ["sharpshooter", { kac: 5, kpw: -5 }]]
};
const styleN = pl => pl.me ? "you" : STYLES[pl.p][pl.s][0];
const styleShift = (pos, s, k) => (STYLES[pos][s][1][k] || 0);
// A skill of a player who isn't you
const NPK = new WeakMap();
function npcSkill(pl, k) { let c = NPK.get(pl); if (!c) NPK.set(pl, c = {}); return c[k] != null ? c[k] : c[k] = pl.o + ((PBASE[pl.p] || {})[k] || 0) + styleShift(pl.p, pl.s, k) + (hash(pl.id + k) % 5) - 2; }

/* ---------- Your body ---------- */
// Inches and pounds as a grown man at the position, by build: [short, average, tall]
const BODY = {
  QB: [[72, 205], [74, 218], [77, 235]], RB: [[68, 198], [70, 212], [73, 228]], WR: [[69, 180], [72, 198], [76, 220]], TE: [[74, 238], [76, 250], [78, 262]],
  OT: [[75, 300], [77, 315], [80, 332]], IOL: [[73, 298], [75, 312], [78, 325]], DE: [[74, 245], [76, 262], [78, 276]], DT: [[72, 290], [75, 308], [77, 325]],
  LB: [[71, 222], [73, 235], [75, 246]], CB: [[69, 180], [71, 192], [74, 204]], S: [[70, 192], [72, 204], [75, 216]], K: [[69, 180], [72, 195], [75, 210]]
};
const BUILDS = [["Compact", "Shorter than most at your position. Quicker feet and better leverage, but less reach."], ["Average", "Right at the norm for your position. No strengths or weaknesses from size."], ["Long", "Taller and longer than most. Better reach, leaping and power, but slower to change direction."]];
const BUILD_FX = [{ qck: 5, elu: 4, vis: 2, pow: 2, shd: 2, rbk: 2, jmp: -4, arm: -2, bal: -2 }, {}, { jmp: 5, str: 3, arm: 2, bal: 3, pbk: 2, qck: -5, elu: -3 }];
const htText = i => `${Math.floor(i / 12)} feet ${i % 12}`;
// 14 to 20: how much of the grown body is there
function bodyAt(p, age) {
  const [h, w] = BODY[p.pos][p.build], t = clamp((age - 14) / 6, 0, 1);
  return { h: Math.round(h - 3.4 * (1 - Math.min(1, t * 1.9))), w: Math.round((w * (.72 + .28 * t)) / 5) * 5 };
}
// What the numbers would be with a stopwatch on them
const forty = spd => Math.round((5.86 - .0161 * spd) * 100) / 100;
const benchReps = str => Math.max(0, Math.round((str - 38) * .55));
const vertical = jmp => Math.round((20 + jmp * .2) * 2) / 2;
const shuttle = q => Math.round((5.52 - .0158 * q) * 100) / 100;

/* ---------- Making you ---------- */
const BACKS = {
  coach: { n: "Coach's kid", d: "You grew up in film rooms. Smarter and more disciplined than your age, but not the best athlete.", fx: { awr: 9, dis: 7, cmp: 3, spd: -3, str: -3, jmp: -2 }, trust: 6 },
  multi: { n: "Three-sport athlete", d: "Football, basketball and track. Fast and springy, but raw at your position.", fx: { spd: 5, qck: 4, jmp: 6, awr: -5, tech: -3 }, trust: 0 },
  farm: { n: "Farm strong", d: "Early mornings and heavy work. Strong, tough and never tired, with stiff technique.", fx: { str: 7, tgh: 7, sta: 6, qck: -4, tech: -2 }, trust: 3 },
  late: { n: "Late bloomer", d: "Behind everyone else now, but you'll grow faster than they do for the next few years.", fx: { all: -4 }, trust: -2, late: 1 },
  gym: { n: "Position specialist", d: "Private lessons since you were nine. Polished technique, ordinary athlete.", fx: { tech: 5, spd: -3, jmp: -3, str: -2 }, trust: 2 }
};
const HOMES = {
  comfy: { n: "Comfortable", d: "Money for camps and trainers, and a quiet place to study.", cash: 1500, allow: 60, fam: 62 },
  work: { n: "Working family", d: "Enough, with care. Your parents make every game they can.", cash: 400, allow: 25, fam: 72 },
  tight: { n: "Tight on money", d: "Camps have to be earned. You're tougher for it, and your family will need you one day.", cash: 80, allow: 0, fam: 76, fx: { tgh: 6, cmp: 3 } }
};
// One gift: those skills grow 30 percent faster for your whole career
const GIFTS = {
  legs: { n: "Fast twitch", d: "Speed, quickness and leaping grow faster.", k: ["spd", "qck", "jmp"] },
  power: { n: "Raw power", d: "Strength, toughness and running power grow faster.", k: ["str", "tgh", "pow"] },
  mind: { n: "Football mind", d: "Football IQ, composure and discipline grow faster.", k: ["awr", "cmp", "dis"] },
  craft: { n: "Craftsman", d: "Your position's technical skills grow a little faster, all of them.", k: "tech" },
  engine: { n: "Endless engine", d: "Stamina grows faster, you recover better, and you get hurt less.", k: ["sta"], dur: 1 }
};
const techKeys = pos => Object.keys(POS[pos].w).filter(k => !PHYS.has(k) && !MIND.has(k));
const giftHas = (gift, pos, k) => { const x = GIFTS[gift].k; return x === "tech" ? techKeys(pos).includes(k) : x.includes(k); };
function overallAs(a, pos) { const w = POS[pos].w; let s = 0, t = 0; for (const k in w) { s += a[k] * w[k]; t += w[k]; } return s / t; }
// Skills for a fourteen-year-old at a position, close to an overall
function makeSkills(pos, target, build, back, home) {
  const a = {}, w = POS[pos].w, B = BACKS[back].fx, H = HOMES[home].fx || {};
  for (const k of AKEYS) {
    const base = (PBASE[pos] || {})[k];
    a[k] = w[k] ? target + (base || 0) * .5 : target + (base == null ? -14 : base) * .8 - 4;
    a[k] += gauss(0, w[k] ? 2.6 : 4) + (BUILD_FX[build][k] || 0) + (B[k] || 0) + (H[k] || 0) + (B.all || 0) + (B.tech && techKeys(pos).includes(k) ? B.tech : 0);
  }
  a.awr -= 2; a.cmp -= 1; a.str -= 2;
  const d = target + (B.all || 0) - overallAs(a, pos);
  for (const k of AKEYS) a[k] = Math.round(clamp(a[k] + (w[k] ? d : d * .5), 5, 95) * 100) / 100;
  return a;
}
const skillWord = v => wordFor(v, [[93, "generational"], [86, "elite"], [79, "excellent"], [71, "very good"], [62, "good"], [53, "solid"], [44, "fair"], [34, "raw"], [0, "weak"]]);
