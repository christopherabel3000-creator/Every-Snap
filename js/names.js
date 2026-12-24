// Every Snap: your names for schools, conferences, bowls and the league. The list is the same one Friday to
// Sunday reads and writes, so one file works in both games.
"use strict";

const NMKEY = "everysnap.names", nmEmpty = () => ({ s: {}, c: {}, b: {}, l: {} });
const nmClean = t => String(t || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
const nmPres = v => { const n = Math.round(+v); return n >= 1 && n <= 99 ? n : null; };
const nmColor = t => { const k = String(t || "").trim().toLowerCase(); return SCHOOL_COLORS.find(c => c[1].toLowerCase() === k) || null; };
function nmLoadDevice() { try { const n = JSON.parse(localStorage.getItem(NMKEY) || "null"); if (n && n.s) NM = Object.assign(nmEmpty(), n); } catch (e) { /* nothing saved yet */ } }
function nmStore() { try { localStorage.setItem(NMKEY, JSON.stringify(NM)); } catch (e) { /* the career still keeps them */ } if (G) { G.nm = NM; if (WLD) { WLD.str.clear(); WLD.ros.clear(); WLD.coach.clear(); WLD.bar = null; WLD.drf = null; } } }
const nmCount = () => Object.keys(NM.s).length + Object.keys(NM.c).length + Object.keys(NM.b).length + Object.keys(NM.l).length;
function nmText() {
  const o = []; for (const id in NM.s) { const x = NM.s[id]; o.push(`school ${id}: ${x.t || ""} / ${x.m || ""}${x.p != null ? ` / prestige ${x.p}` : ""}${x.k ? ` / color ${x.k}` : ""}`); }
  for (const id in NM.c) o.push(`conference ${id}: ${NM.c[id]}`); for (const b in NM.b) o.push(`bowl ${b}: ${NM.b[b]}`); for (const k in NM.l) o.push(`league ${k}: ${NM.l[k]}`); return o.join("\n");
}
// Reads a list, adding to the names you have: { n: lines read, bad: [why] }
function nmLoad(text) {
  const n = JSON.parse(JSON.stringify(NM)), bad = [], T = WLD ? WLD.T : null; let k = 0; const swaps = [];
  String(text || "").split(/\r?\n/).forEach((raw, i) => {
    let line = String(raw).replace(/\u00a0/g, " ").trim(); if (!line || line.startsWith("#") || line.startsWith("```")) return; line = line.replace(/^(?:[-*•]|\d+[.)])\s+/, "").replace(/[`*]/g, "").replace(/\s+#.*$/, "").trim(); if (!line) return;
    const no = why => bad.push(`Line ${i + 1}: ${why}.`); let m = line.match(/^school\s+([A-Za-z0-9]+)\s*:\s*(.*)$/i);
    if (m) {
      const id = m[1].toLowerCase(); if (!/^(c\d+|p\d+|h\d+)$/.test(id) || id[0] === "c" && +id.slice(1) > 669 || id[0] === "p" && +id.slice(1) > 31) return no(`there's no school ${m[1]}`); if (id[0] === "h") return; const q = m[2].split("/").map(x => x.trim()), cur = Object.assign({}, n.s[id]), t = nmClean(q[0]), mm = nmClean(q[1]); if (t) cur.t = t; if (mm) cur.m = mm;
      q.slice(2).forEach(x => { let z; if ((z = x.match(/^prestige\s*[:=]?\s*(.*)$/i))) { const p = nmPres(z[1]); if (p == null) no("prestige must be a whole number from 1 to 99"); else cur.p = p; } else if ((z = x.match(/^colou?rs?\s*[:=]?\s*(.+)$/i))) { const c = nmColor(z[1]); if (!c) no(`${z[1].trim()} isn't one of the game's colors`); else cur.k = c[1]; } });
      if (Object.keys(cur).length) { n.s[id] = cur; k++; } return;
    }
    m = line.match(/^(?:conference|division)\s+([A-Za-z0-9]+)\s*:\s*(.+)$/i); if (m) { const t = nmClean(m[2]); if (t) { n.c[m[1]] = t; k++; } return; }
    m = line.match(/^league\s+(league|bowl|A|P)\s*:\s*(.+)$/); if (m) { n.l[m[1]] = nmClean(m[2]); k++; return; } m = line.match(/^bowl\s+(.+?)\s*:\s*(.+?)\s*$/i); if (m) { n.b[m[1]] = nmClean(m[2]); k++; return; }
    m = line.match(/^swap\s+(c\d+)\s*(?:with|and|&|,)?\s+(c\d+)\s*$/i); if (m) { swaps.push([m[1].toLowerCase(), m[2].toLowerCase()]); k++; return; } if (/^rivalry\s/i.test(line)) return; no("it isn't in a form the game reads");
  });
  // Two colleges that trade places trade everything about them
  if (T) swaps.forEach(([a, b]) => { if (!T[a] || !T[b]) return; const g = id => { const x = n.s[id] || {}, t = T[id]; return { t: x.t || t.t, m: x.m || t.m, p: x.p != null ? x.p : t.p, k: x.k || t.cn }; }, A0 = g(a), B0 = g(b); n.s[a] = B0; n.s[b] = A0; });
  if (k) { NM = n; nmStore(); } return { n: k, bad };
}
// Every college, conference and club with its id, ready to change and load back
function nmTemplate() {
  const o = ["# Keep the part before each colon. Change what comes after it. Delete lines you don't need.", "# school ID: Name / Mascot / prestige 1-99 / color Name", `# Colors: ${SCHOOL_COLORS.map(c => c[1]).join(", ")}`]; ["league", "bowl", "A", "P"].forEach(k => o.push(`league ${k}: ${leagueN(k)}`));
  WLD.C.filter(c => c.cls !== "HS").forEach(c => { o.push("", c.cls === "PRO" ? `division ${c.id}: ${confN(c.id)}` : `conference ${c.id}: ${confN(c.id)}`); c.ids.forEach(id => o.push(`school ${id}: ${tName(id)} / ${tNick(id)} / prestige ${Math.round(tPres(id))} / color ${nx(id).k || tm(id).cn}`)); });
  const ind = Object.keys(WLD.T).filter(id => id[0] === "c" && !tm(id).conf); if (ind.length) { o.push("", "# Independents"); ind.forEach(id => o.push(`school ${id}: ${tName(id)} / ${tNick(id)} / prestige ${Math.round(tPres(id))} / color ${nx(id).k || tm(id).cn}`)); } o.push(""); BOWLS.forEach(b => o.push(`bowl ${b} Bowl: ${bowlN(b + " Bowl")}`)); return o.join("\n");
}
