// Every Snap: the rules of each level, as Friday to Sunday has them: high school (NFHS), college (NCAA)
// and the pros (NFL), checked for the 2026 season. The engine reads every rule that differs from here.
"use strict";
const RULES = {
  hs: { n: "High school", q: 720, tmw: false, fd: "always", run: [27, 35], ready: [17, 25], nh: [12, 17],
    kick: { spot: 35 + 5, tb: 20, dyn: false }, noEZret: true, fgAdd: 17, fgMiss: "punt", tryAt: 3, twoAt: 3, defTry: false, runClock: 35, onside: .2,
    ot: "hs", otSpot: 90, late: 120,
    pen: { fs: 5, off: 5, oh: 10, dh: 10, dhAuto: false, dpi: 15, dpiAuto: false, opi: 15, rtp: 15, rtpAuto: true, fm: 15, fmAuto: false } },
  col: { n: "College", q: 900, tmw: true, fd: "late", run: [25, 33], ready: [14, 21], nh: [11, 17],
    kick: { spot: 35, tb: 25, dyn: false }, noEZret: false, fgAdd: 17, fgMiss: "prev", tryAt: 3, twoAt: 3, defTry: true, runClock: 0, onside: .2,
    ot: "col", otSpot: 75, late: 120,
    pen: { fs: 5, off: 5, oh: 10, dh: 10, dhAuto: true, dpi: 15, dpiSpot: true, dpiAuto: true, opi: 10, rtp: 15, rtpAuto: true, fm: 15, fmAuto: true } },
  pro: { n: "Pros", q: 900, tmw: true, fd: "never", run: [31, 39], ready: [15, 22], nh: [14, 19],
    kick: { spot: 35, tb: 35, dyn: true }, noEZret: false, fgAdd: 18, fgMiss: "spot", tryAt: 15, twoAt: 2, defTry: true, runClock: 0, onside: .07,
    ot: "pro", otLen: 600, late: 300,
    pen: { fs: 5, off: 5, oh: 10, dh: 5, dhAuto: true, dpi: 99, dpiSpot: true, dpiAuto: true, opi: 10, rtp: 15, rtpAuto: true, fm: 15, fmAuto: true } }
};
