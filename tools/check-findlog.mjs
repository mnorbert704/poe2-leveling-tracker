// Runs the page's own findLog() (the desktop app's Client.txt finder) on this PC, with Node standing in
// for the app's file and command access. usage: node check-findlog.mjs ../site/index.html [manual path]
import { JSDOM } from "jsdom";
import fs from "node:fs";
import { execSync } from "node:child_process";

let html = fs.readFileSync(process.argv[2], "utf8").replace(/\r\n/g, "\n");
html = html.replace("views();render();\n}", "views();render();window.__t={setDesk:d=>{DESK=d},findLog,fromRegistry,S:()=>S};\n}");
const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://localhost/",
  beforeParse(w) { w.ResizeObserver = class { observe() {} }; w.matchMedia = () => ({ matches: false, addEventListener() {} }); } });
const T = dom.window.__t;
const expand = p => p.replace(/^~(?=\/)/, process.env.USERPROFILE);
T.setDesk({
  os: { platform: async () => process.platform },
  childProcess: { exec: async (cmd, o) => ({ stdout: execSync(cmd, { encoding: "utf8", timeout: o?.timeout }), stderr: "", code: 0 }) },
  fs: {
    exists: async p => fs.existsSync(expand(p)),
    stat: async p => { const s = fs.statSync(expand(p)); return { isFile: s.isFile(), mtimeMs: s.mtimeMs }; },
  },
});
console.log("Registry finds:", await T.fromRegistry());
console.log("findLog picks: ", await T.findLog());
if (process.argv[3]) {
  T.S().logPath = process.argv[3]; T.S().logPathManual = true;
  console.log("With a typed-in path:", await T.findLog());
}
