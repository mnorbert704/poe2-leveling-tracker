// Writes site/maps/NAMES.txt: the file name to use for each zone's pictures.
// usage: node list-names.mjs ../site/index.html ../site/maps/NAMES.txt
import { JSDOM } from "jsdom";
import fs from "node:fs";

let html = fs.readFileSync(process.argv[2], "utf8").replace(/\r\n/g, "\n");
html = html.replace("views();render();\n}", "views();render();window.__t={all};\n}");
const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://localhost/",
  beforeParse(w) { w.ResizeObserver = class { observe() {} }; w.matchMedia = () => ({ matches: false, addEventListener() {} }); } });
const { all } = dom.window.__t;
const lines = [
  "Put each zone's pictures in this folder, named after the zone's id below.",
  "One picture:   a1-hunting-grounds.png",
  "Several:       a1-hunting-grounds-1.png, a1-hunting-grounds-2.png, ... (shown in that order)",
  "Formats: .png, .jpg or .webp. Any size; big screenshots are scaled down in the preview.",
  "",
];
let act = 0;
for (const s of all) {
  if (s.act.n !== act) { act = s.act.n; lines.push(`Act ${act}`); }
  lines.push(`  ${s.id.padEnd(34)} ${s.z.n}`);
}
fs.writeFileSync(process.argv[3], lines.join("\r\n") + "\r\n");
console.log(`Wrote ${all.length} names to ${process.argv[3]}`);
