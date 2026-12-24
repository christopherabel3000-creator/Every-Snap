// Every Snap: saving. Every choice is saved on this device at once. When the game runs inside Claude, each
// week and each finished game is saved to your account too, so you can go on from another device. A newer
// save is never written over by an older one, and you're told when anything can't be saved.
"use strict";

const SLOTN = 5, SKEY = i => `everysnap.slot${i}`, LASTK = "everysnap.last";
let SLOT = 0, HEADS = {}, CLOUD = null, CST = { on: 0, bad: "", busy: 0, want: 0, at: 0, known: {}, over: 0 }, LOCALBAD = "";
const headOf = g => ({ n: `${g.p.first} ${g.p.last}`, num: g.p.num, pos: g.p.pos, y: g.y, wk: g.wk, st: g.stage, tm: g.team ? tFull(g.team) : "", o: Math.round(overallAs(g.p.a, g.p.pos)), at: g.at || 0, id: g.cid, over: g.over ? 1 : 0, age: g.p.age, c: g.team ? tColor(g.team) : "" });
const packG = g => { const o = Object.assign({}, g); o.rs = RS; return JSON.stringify(o); };
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function loadHeads() { HEADS = {}; for (let i = 1; i <= SLOTN; i++) { const h = lsGet(SKEY(i) + ".h"); if (h) try { HEADS[i] = JSON.parse(h); } catch (e) { /* a broken heading: the slot can still be opened */ } } }
// Saves the career being played. big: worth sending to your account too
function save(big) {
  if (!G || !SLOT) return; G.at = Date.now(); const s = packG(G), h = headOf(G), was0 = HEADS[SLOT]; if (was0 && was0.id === h.id && was0.base != null) h.base = was0.base; const ok = lsSet(SKEY(SLOT), s) && lsSet(SKEY(SLOT) + ".h", JSON.stringify(h)); HEADS[SLOT] = h; lsSet(LASTK, String(SLOT));
  const was = LOCALBAD; LOCALBAD = ok ? "" : "This device isn't saving your career. Copy it from the menu to keep it."; if (was !== LOCALBAD) saveNote(); if (CLOUD) { CST.want = SLOT; if (big || Date.now() - CST.at > 45000) cloudPush(); }
}
function readSlot(i) { const s = lsGet(SKEY(i)); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
// Puts a saved career back in play
function openCareer(g, slot) { G = g; RS = g.rs || 1; delete G.rs; M = G.m || null; if (G.nm) NM = Object.assign(nmEmpty(), G.nm); else G.nm = NM; if (!G.set) G.set = {}; buildWorld(); if (M) relink(); SLOT = slot; lsSet(LASTK, String(slot)); }
function dropSlot(i) { try { localStorage.removeItem(SKEY(i)); localStorage.removeItem(SKEY(i) + ".h"); } catch (e) { /* gone anyway */ } delete HEADS[i]; if (CLOUD) cloudDel(i); }

/* ---------- Codes and files ---------- */
const b64 = u => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const unb64 = t => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
async function squeeze(str) { if (typeof CompressionStream === "undefined") return "J" + b64(new TextEncoder().encode(str)); const st = new Blob([str]).stream().pipeThrough(new CompressionStream("gzip")); return "Z" + b64(new Uint8Array(await new Response(st).arrayBuffer())); }
async function unsqueeze(t) { t = String(t).replace(/\s+/g, ""); const k = t[0], u = unb64(t.slice(1)); if (k === "J") return new TextDecoder().decode(u); const st = new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip")); return await new Response(st).text(); }
const careerCode = async () => "EVERYSNAP1:" + await squeeze(packG(G));
async function codeCareer(t) { const m = String(t || "").replace(/\s+/g, "").match(/EVERYSNAP1:(.+)$/); if (!m) throw new Error("That isn't an Every Snap career."); let g; try { g = JSON.parse(await unsqueeze(m[1])); } catch (e) { throw new Error("That career is incomplete. Make sure you copied all of it."); } if (!g || !g.p || !g.w) throw new Error("That isn't an Every Snap career."); return g; }

/* ---------- Your account ---------- */
// known is what your account holds in each slot, as last read. The copy on this device remembers which
// account save it grew from (base). That's how one device being behind is told apart from two devices that
// each went their own way: ok, newer (the account is ahead), fork (both moved on) or none.
const cloudSt = i => { const c = CST.known[i], h = HEADS[i]; if (!c) return "none"; if (!h) return "newer"; if (c.id !== h.id) return "fork"; if (c.at === h.base || c.at === h.at) return "ok"; return h.at === h.base || h.base == null && c.at > h.at ? "newer" : "fork"; };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
const headPut = i => lsSet(SKEY(i) + ".h", JSON.stringify(HEADS[i]));
// Saving a file on an ordinary web page
async function webFile({ filename, data }) { const u = URL.createObjectURL(new Blob([data], { type: "text/plain" })), a = document.createElement("a"); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
async function cloudStart() {
  if (!window.claude) U.dl = { save: webFile }; else if (window.claude.use) window.claude.use("downloads").then(d => { U.dl = d; }, () => { /* no files here: copying still works */ });
  try { if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]); if (!db || !user) return; const id = await user.id(); if (!id) return; CLOUD = { db, id, doc: k => db.doc(`data/users/${id}/${k}`) }; CST.on = 1; await cloudHeads(); } catch (e) { if (!CLOUD) CST.on = 0; }
  cloudReady();
}
// What's saved in your account. Only a real answer from the server counts, never a guess from a cache
async function cloudHeads() { let s = await within(CLOUD.doc("heads").get(), 10000); if (s.metadata && s.metadata.fromCache) { s = await within(CLOUD.doc("heads").get(), 10000); if (s.metadata && s.metadata.fromCache) throw new Error("offline"); } const d = s.exists ? s.data() : {}; CST.known = {}; for (let i = 1; i <= SLOTN; i++) if (d["s" + i]) CST.known[i] = JSON.parse(d["s" + i]); }
async function cloudPull(i) { const s = await within(CLOUD.doc("slot" + i).get(), 15000); if (!s.exists) throw new Error("missing"); const d = s.data(); let t = d.t || ""; for (let k = 1; k < (d.n || 1); k++) { const p = await within(CLOUD.doc(`slot${i}p${k}`).get(), 15000); t += p.data().t; } const g = await codeCareer("EVERYSNAP1:" + t); lsSet(SKEY(i), JSON.stringify(g)); HEADS[i] = Object.assign({}, CST.known[i], { base: CST.known[i].at }); headPut(i); return g; }
async function cloudPush() {
  if (!CLOUD || CST.busy || !CST.want) return; const i = CST.want; if (!HEADS[i]) return; CST.busy = 1; CST.want = 0;
  try {
    await cloudHeads();                                                    // what's there right now, so nobody's progress is written over
    const st = cloudSt(i), h = HEADS[i], raw = lsGet(SKEY(i)) || (SLOT === i && G ? packG(G) : null);
    if (h && CST.over !== i && (st === "newer" || st === "fork")) { CST.busy = 0; if (CST.bad !== "newer") { CST.bad = "newer"; saveNote(); } return; }
    if (h && raw) {
      const t = await squeeze(raw), P = 200000, n = Math.ceil(t.length / P); for (let q = 1; q < n; q++) await within(CLOUD.doc(`slot${i}p${q}`).set({ t: t.slice(q * P, (q + 1) * P) }), 20000); await within(CLOUD.doc("slot" + i).set({ t: t.slice(0, P), n, at: h.at }), 20000);
      CST.known[i] = Object.assign({}, h, { base: undefined }); await cloudPutHeads(); CST.over = 0; CST.at = Date.now(); if (HEADS[i] && HEADS[i].id === h.id) { HEADS[i].base = h.at; headPut(i); } if (CST.bad) { CST.bad = ""; saveNote(); }
    }
  } catch (e) { if (CST.bad !== "fail") { CST.bad = "fail"; saveNote(); } } CST.busy = 0; if (CST.want && CST.bad !== "fail") setTimeout(cloudPush, 4000);
}
const cloudPutHeads = () => { const d = {}; for (const j in CST.known) if (CST.known[j]) d["s" + j] = JSON.stringify(CST.known[j]); return within(CLOUD.doc("heads").set(d), 20000); };
async function cloudDel(i) { try { await cloudHeads(); delete CST.known[i]; await cloudPutHeads(); await within(CLOUD.doc("slot" + i).delete(), 15000); } catch (e) { /* it can be deleted again the next time it shows up */ } }
const saveProblem = () => LOCALBAD || (CST.bad === "fail" ? "Your account isn't saving right now. Your career is still saved on this device." : CST.bad === "newer" ? "You've also played this career on another device, so your account copy was left alone. Open the menu, then Save and load, to choose which one to keep." : "");
