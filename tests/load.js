// Loads the game's scripts into one sandbox, without a browser
const fs = require("fs"), vm = require("vm"), path = require("path");
module.exports = function load(files, extra) {
  const html = files ? "" : fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const list = files || [...html.matchAll(/src="(js\/[^"?]+)/g)].map(m => m[1]);
  const store = {}, c = Object.assign({ console, localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, setTimeout: () => 0, clearTimeout() {}, Date, performance }, extra || {});
  c.window = c; c.globalThis = c; vm.createContext(c);
  const src = list.map(f => `//# ${f}\n` + fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/^"use strict";/m, "")).join("\n");
  vm.runInContext(src, c, { filename: "game.js" });
  c.__get = e => vm.runInContext(e, c, { filename: "test" });
  return c;
};
