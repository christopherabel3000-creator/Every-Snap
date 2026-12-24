// Every Snap: money. Pay, taxes, where you live, what you drive, who works for you, and where the rest of it
// goes. Dollars are today's dollars for your whole career, so a million always means the same thing.
"use strict";

// What you have in your pocket, or how far under you are
const cashT = () => G.$.cash < 0 ? `${money(-G.$.cash)} short` : `${money(G.$.cash)} on hand`;

/* ---------- Taxes ---------- */
const BRK = [[12400, .1], [50400, .12], [105700, .22], [201800, .24], [256200, .32], [640600, .35], [1e12, .37]];
function fedTax(a) { let t = 0, lo = 0; const x = Math.max(0, a - 16100); for (const [hi, r] of BRK) { if (x <= lo) break; t += (Math.min(x, hi) - lo) * r; lo = hi; } return t + Math.min(a, 184500) * .0765 + Math.max(0, a - 184500) * .0205; }
// Each club's state takes its own share, and some take none
const stTax = id => id ? [0, 0, .03, .04, .0425, .05, .05, .06, .07, .095, .12][hash(G.w.seed + id + "tax") % 11] : .04;
const taxW = r => r === 0 ? "no state income tax" : `a ${r1(r * 100)} percent state income tax`;
const taxRate = a => clamp(fedTax(Math.max(1, a)) / Math.max(1, a) + (inPro() ? stTax(G.team) : .04), .0765, .6);

/* ---------- Money in, money out ---------- */
function led(n, v) { const y = G.$.yr = G.$.yr && G.$.yr.y === G.y ? G.$.yr : { y: G.y, l: {} }; y.l[n] = Math.round((y.l[n] || 0) + v); }
// a: before tax. at: the yearly income it's taxed as (0 for money that isn't taxed)
function earn(a, n, at) { const annual = at === 1 ? a * 40 : at || 0, t = annual ? a * taxRate(annual) : 0; G.$.cash += a - t; G.$.earn += a; G.$.tax += t; led(n, a - t); return a - t; }
function spend(a, n) { G.$.cash -= a; led(n, -a); }
const worth$ = () => { const m = G.$; return m.cash + m.sav + m.bond + m.index + m.prop - m.loan + (m.own ? m.own.v - m.own.bal : 0) + (m.car ? CARS[m.car].v * Math.pow(.86, (absW() - m.carW) / 52) : 0) + (m.biz ? m.biz.v : 0); };
// What you can put your hands on this week
const liquid = () => G.$.cash + G.$.sav + G.$.bond + G.$.index;
const canPay = a => liquid() >= a;
// Pays from cash, then savings, then whatever has to be sold
function pay(a, n) { spend(a, n); ["sav", "bond", "index"].forEach(k => { if (G.$.cash < 0 && G.$[k] > 0) { const v = Math.min(G.$[k], -G.$.cash); G.$[k] -= v; G.$.cash += v; } }); }

// A big purchase, sized to the life you can afford: v is what it costs somebody worth about three million
const sized = v => { if (!inPro()) return v; const x = v * clamp(Math.max(liquid(), curSal() * .6) / 3e6, .07, 1.6), s = x < 1000 ? 50 : x < 10000 ? 500 : x < 100000 ? 1000 : 10000; return Math.max(s, Math.round(x / s) * s); };

/* ---------- Homes, cars and help ---------- */
// rest: energy a week. mood: morale. Bought homes need a fifth down or cash; host: room for the whole position group or team
const HOMESX = {
  family: { n: "Your family's home", rest: 1.5, mood: 1 }, dorm: { n: "The dorms", rest: 0, mood: 0 },
  share: { n: "A shared apartment", rent: 190, rest: .8, mood: 1 }, apt: { n: "Your own apartment", rent: 420, rest: 1.8, mood: 1.5 },
  loft: { n: "A downtown loft", rent: 1300, rest: 2, mood: 2.5 }, condo: { n: "A condo near the facility", price: 620000, rest: 3, mood: 2, d: "Five minutes to work, so more sleep." },
  house: { n: "A four-bedroom house", price: 1250000, rest: 2.6, mood: 3, host: 1, d: "Room for your family to visit and for your position group to eat." },
  lake: { n: "A house on the water", price: 3400000, rest: 3.4, mood: 4.5, host: 2, d: "Quiet, with room to have the whole team over." }, estate: { n: "A gated estate", price: 9500000, rest: 3.2, mood: 5.5, host: 2, d: "Everybody will hear about it. It costs a fortune to run." }
};
const UPG = { gym: { n: "Home gym", c: 85000, d: "Your own training is worth 4 percent more." }, film: { n: "Film room", c: 60000, d: "Film study counts for a third more." }, rec: { n: "Recovery room", c: 110000, d: "More energy back every week, and faster healing." } };
const CARS = { beat: { n: "A beat-up sedan", v: 2200, up: 18, mood: .4, d: "It runs, mostly. Jobs and visits get easier." }, truck: { n: "A used pickup", v: 14000, up: 30, mood: 1, d: "Reliable. Hauls teammates and their couches." }, new: { n: "A new SUV", v: 58000, up: 60, mood: 1.6, d: "Comfortable and safe." }, lux: { n: "A luxury sedan", v: 125000, up: 140, mood: 2.4, d: "Quiet, fast and noticed." }, exo: { n: "An exotic sports car", v: 340000, up: 520, mood: 3.4, d: "It loses value every mile, and everybody films it." } };
const STAFF = { trainer: { n: "Personal trainer", w: 1400, d: "You improve 10 percent faster, age slower and heal faster." }, chef: { n: "Chef and nutritionist", w: 1000, d: "More energy every week." }, mental: { n: "Sports psychologist", w: 700, d: "Bad weeks don't linger, and your composure grows." } };
const LIVE = { low: { n: "Careful", col: 45, pro: 850, mood: -1.5, d: "Coupons, home cooking, no surprises." }, mid: { n: "Comfortable", col: 130, pro: 3200, mood: .5, d: "Eat well, travel a little, treat people now and then." }, high: { n: "Big", col: 320, pro: 13000, mood: 2.2, d: "Nice clothes, nice dinners, friends along for the ride." }, max: { n: "All out", col: 900, pro: 46000, mood: 3.6, d: "Private flights and other people's bills. It gets you known." } };
const HELPF = { none: { n: "Nothing for now", w: 0 }, some: { n: "Help with bills", col: 60, pro: 1200 }, big: { n: "Take care of everything", col: 250, pro: 7000 } };
const homeRest = () => (HOMESX[G.$.home] || HOMESX.dorm).rest + (G.$.car ? .5 : 0) + (G.$.staff && G.$.staff.chef ? 2.6 : 0) + (upg("rec") ? 1.6 : 0);
const homeMood = () => (HOMESX[G.$.home] || HOMESX.dorm).mood + (G.$.car ? CARS[G.$.car].mood : 0) + (inHS() ? 0 : LIVE[G.$.live || "mid"].mood) + (G.$.staff && G.$.staff.mental ? 1.5 : 0);
const upg = k => !!(G.$.own && G.$.own.up && G.$.own.up[k]);
const payScale = () => inPro() ? "pro" : "col";
// What a normal week costs you, by line
function weekCosts() {
  const m = G.$, H = HOMESX[m.home] || {}, o = []; if (inHS()) { if (m.car) o.push(["Gas and insurance", CARS[m.car].up]); if (G.plan.s.includes("friends")) o.push(["Going out", 8]); return o; }
  o.push([`Living, ${LIVE[m.live || "mid"].n.toLowerCase()}`, LIVE[m.live || "mid"][payScale()]]); if (H.rent) o.push(["Rent", H.rent * (inPro() ? 1.6 : 1)]); if (m.car) o.push(["Car", CARS[m.car].up]);
  if (m.own) { o.push(["Home upkeep and property tax", m.own.v * .021 / 52]); if (m.own.bal > 0) o.push(["Mortgage", m.own.pay]); } if (m.staff) for (const k in m.staff) o.push([STAFF[k].n, STAFF[k].w]); if (m.help && m.help !== "none") o.push(["Your family", HELPF[m.help][payScale()]]); if (m.adv && ADVS[m.adv].fee) o.push(["Financial adviser", (m.bond + m.index + m.sav) * ADVS[m.adv].fee / 52]); if (m.loan > 0) o.push(["Interest on what you owe", m.loan * .17 / 52]); if (inCol() && G.ct && !G.ct.sch) o.push(["Tuition and books, after aid", 90]); return o;
}
// What comes in, in a normal week
function weekIncome() {
  const o = [], m = G.$; if (inHS()) { const a = HOMES[G.p.home].allow; if (a) o.push(["Allowance", a / 4, 0]); } const c = G.ct;
  if (inCol()) { const a = HOMES[G.p.home].allow; if (a) o.push(["Help from home", a * .4, 0]); if (c && c.sch && tm(G.team).cls !== "D2") o.push(["Scholarship stipend", 95, 0]); } if (c && inCol() && c.pay) o.push(["School and name, image and likeness pay", c.pay / 52, c.pay]); if (c && inPro()) { const w = payWeeks(); if (w) o.push([c.k === "ps" ? "Practice squad pay" : "Game checks", w, w * 18]); }
  m.spon.forEach(s => o.push([s.n, s.w, s.w * 52 + (c && c.pay || 0) + (inPro() ? curSal() : 0)])); return o;
}
const payWeeks = () => { const D = DIVCAL.PRO; if (!G.team || G.wk < D.start || G.wk >= D.start + D.n) return 0; return G.ct.k === "ps" ? 13750 : curSal() / D.n; };
const curSal = () => { const c = G.ct; return c && inPro() ? c.k === "ps" ? 13750 * 18 : c.sal[Math.min(c.i, c.sal.length - 1)] : 0; };

/* ---------- Investing ---------- */
const ADVS = { friend: { n: "A family friend", fee: 0, d: "Free, and he means well.", r: .9, risk: .3 }, bank: { n: "A bank adviser", fee: .009, d: "Just under 1 percent a year. Careful and dull.", r: 1.05, risk: .02 }, star: { n: "An adviser to the stars", fee: .006, d: "He's on every sideline and has a deal for you every month.", r: 1.12, risk: .22 }, none: { n: "Nobody", fee: 0, d: "You handle it yourself.", r: 1, risk: .12 } };
const INVN = { sav: ["Savings", "Pays about 3.5 percent a year and never falls."], bond: ["Bonds", "About 4.5 percent a year, with small ups and downs."], index: ["Stock index fund", "About 8 percent a year over time. A bad year can take a fifth of it."] };
function markets() {
  const m = G.$, k = m.adv ? ADVS[m.adv].r : 1, mk = G.mk = G.mk || { v: 0 }; mk.v = mk.v * .9 + gauss(0, .0125); const st = .078 / 52 + mk.v * .12 + gauss(0, .0165); mk.l = ((mk.l || 0) * 51 + st * 52) / 52;
  m.sav *= 1 + .035 / 52; m.bond *= 1 + .045 / 52 * k + gauss(0, .004); m.index *= 1 + st + (k - 1) * .02 / 52; m.prop *= 1 + .03 / 52 + gauss(0, .003); if (m.prop > 0) { const r = m.prop * .05 / 52; m.cash += r; led("Rental income", r); }
  if (m.own) { m.own.v *= 1 + .035 / 52 + gauss(0, .002); if (m.own.bal > 0) { const i = m.own.bal * .066 / 52; m.own.bal = Math.max(0, m.own.bal + i - m.own.pay); } }
}
const moveOpts = () => { const c = G.$.cash; return [.25, .5, 1].map(f => Math.floor(c * f / 100) * 100).filter((v, i, a) => v >= 100 && a.indexOf(v) === i); };
function invest(k, a) { a = Math.min(a, Math.max(0, G.$.cash)); G.$.cash -= a; G.$[k] += a; }
function cashOut(k, f) { const v = G.$[k] * f; G.$[k] -= v; G.$.cash += v; }

/* ---------- Every week ---------- */
function moneyWeek() {
  const m = G.$; if (inDft()) { spend(LIVE[m.live || "mid"].col * 1.5, "Living"); } else { weekIncome().forEach(([n, v, at]) => { const fee = n === "Game checks" && m.ag ? AGENTS[m.ag].fee : 0; earn(v, n, at); if (fee) spend(v * fee, "Agent"); }); weekCosts().forEach(([n, v]) => spend(v, n)); }
  markets(); m.spon = m.spon.filter(s => { if (--s.left > 0) return true; note(`Your deal with ${s.n} has run out.`); return false; });
  if (m.staff && m.staff.mental) { grow("cmp", .05); if (G.mor < 45) G.mor += .6; } if (m.help === "big") G.rel.fam = clamp(G.rel.fam + .5, 0, 100); else if (m.help === "some") G.rel.fam = clamp(G.rel.fam + .2, 0, 100); if (inPro() && m.live === "max") fameUp(.12);
  if (m.cash < 0) { ["sav", "bond", "index", "prop"].forEach(k => { if (m.cash < 0 && m[k] > 0) { const v = Math.min(m[k], -m.cash); m[k] -= v; m.cash += v; if (v > 500) note(`You had to pull ${money(v)} out of ${{ sav: "savings", bond: "bonds", index: "your index fund", prop: "your rental property" }[k]} to cover your bills.`); } }); }
  if (m.cash < 0 && inHS()) { m.cash = 0; if (m.car && CARS[m.car].up > 0 && chance(.2)) note("You're broke, and the car is sitting in the driveway without gas."); }
  if (m.cash < -200 || m.loan > 0 && m.cash > m.loan) { if (m.cash < -200) { m.loan -= m.cash; m.cash = 0; if (!m.debt) { m.debt = 1; note("You can't cover your bills, so they've gone on credit at a high interest rate. Spend less, or find more."); } } else { m.cash -= m.loan; m.loan = 0; m.debt = 0; note("You've paid off what you owed."); } }
  else if (m.loan > 0 && m.cash > 400) { const v = m.cash - 400; m.loan -= v; m.cash -= v; }
  // Credit runs out: past a point, the extras go
  if (m.loan > Math.max(15000, (inPro() ? curSal() : (G.ct && G.ct.pay || 0) + 6000) * .4) && !inHS() && ((m.live || "mid") !== "low" || m.staff || m.help && m.help !== "none" || m.home === "loft")) { m.live = "low"; m.staff = null; m.help = "none"; if (m.home === "loft") m.home = "apt"; note("Nobody will lend you any more, so you've cut back to the basics."); }
  if (m.loan > 150000 && m.loan > liquid() * 2 && (!G.fl.bust || absW() - G.fl.bust > 104)) { G.fl.bust = absW(); G.q.push({ k: "bust" }); }
}
SCENE.bust = { v: () => ({ h: "The money's gone", p: [`You owe ${money(G.$.loan)} and can't pay it. Your accountant lays out what's left on one sheet of paper.`], o: [["file", "Declare bankruptcy", "The house, the car and the debts go. Everybody will know."], ["sell", "Sell everything and pay it down", "It takes longer, but you keep your name."]] }),
  a(k) { const m = G.$; m.home = inPro() ? "apt" : "share"; const got = (m.own ? Math.max(0, m.own.v * .92 - m.own.bal) : 0) + (m.car ? CARS[m.car].v * .4 : 0); m.own = null; m.car = null; m.staff = null; m.live = "low"; if (k === "file") { m.loan = 0; m.cash = Math.min(8000, Math.max(0, m.cash)); G.fame = clamp(G.fame - 4, 0, 100); G.mor = clamp(G.mor - 12, 0, 100); tline("Declared bankruptcy."); tellR("The debts are gone, and so is almost everything else."); } else { m.loan = Math.max(0, m.loan - got); G.mor = clamp(G.mor - 6, 0, 100); tellR(m.loan ? `You sell it all and still owe ${money(m.loan)}.` : "You sell it all, and you're square with everyone."); } nextItem(); } };

/* ---------- Buying and hiring (the Life screen) ---------- */
function homeList() { const pro = inPro() || worth$() > 400000; return inHS() ? ["family"] : inCol() || inDft() ? ["dorm", "share", "apt"].filter(k => k !== "dorm" || inCol()).concat(pro ? ["loft", "condo"] : []) : ["share", "apt", "loft", "condo", "house", "lake", "estate"]; }
const downP = k => Math.round(HOMESX[k].price * .2 * 1.03);
function moveHome(k, cash) {
  const m = G.$, H = HOMESX[k]; if (m.own) { const got = m.own.v * .94 - m.own.bal; m.cash += got; led("Home sale", got); m.own = null; tellR(`You sell the old place and walk away with ${money(got)}.`); }
  m.home = k; if (H.price) { const d = cash ? H.price * 1.03 : downP(k); pay(d, "Buying a home"); const bal = cash ? 0 : H.price * .8; m.own = { v: H.price, bal, pay: bal * .0066 * 12 / 52 * 1.0, up: {}, k }; G.mor = clamp(G.mor + 5, 0, 100); if (!G.fl.home1) { G.fl.home1 = 1; tline(`Bought your first home: ${H.n.toLowerCase()}.`); } if (k === "estate") fameUp(1.5); }
  tellR(`You move in: ${H.n.toLowerCase()}.`);
}
function buyCar(k) { const m = G.$; if (m.car) { const v = CARS[m.car].v * Math.pow(.86, (absW() - m.carW) / 52) * .85; m.cash += v; led("Car trade-in", v); } pay(CARS[k].v, "Car"); m.car = k; m.carW = absW(); G.mor = clamp(G.mor + 3, 0, 100); if (k === "exo") { fameUp(.8); if (inPro() && G.exp === 0) G.rel.co = clamp(G.rel.co - 2, 0, 100); } tellR(`It's yours: ${CARS[k].n.toLowerCase()}.`); }
