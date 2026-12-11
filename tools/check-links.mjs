// Checks the "Map & pictures" links: every zone card that should have one gets one,
// and clicking it doesn't complete the card. usage: node check-links.mjs ../site/index.html
import { JSDOM } from "jsdom";
import fs from "node:fs";

let html = fs.readFileSync(process.argv[2], "utf8").replace(/\r\n/g, "\n");
html = html.replace("views();render();\n}", "views();render();window.__t={S:()=>S,all,setHere:id=>{S.here=id;render()}};\n}");
const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://localhost/",
  beforeParse(w) { w.ResizeObserver = class { observe() {} }; w.matchMedia = () => ({ matches: false, addEventListener() {} }); } });
const { document: d } = dom.window, T = dom.window.__t;
const with_ = [], without = [];
for (const s of T.all) {
  T.setHere(s.id);
  const card = d.querySelector(".card.now"), a = card.querySelector("a.map");
  if (card.querySelector("h3").textContent !== s.z.n) throw new Error("Now card isn't " + s.z.n);
  (a ? with_ : without).push(a ? `${s.z.n} → ${decodeURIComponent(a.href.split("#:~:text=")[1])}` : s.z.n);
}
console.log(`Cards with a map link: ${with_.length}/${T.all.length}`);
console.log(`Without: ${without.join(", ")}`);
console.log("Sample:", with_.slice(0, 2).join(" | "), "|", with_.find(x => x.includes("Traitor")));
// Clicking the link must not complete the card.
T.setHere(T.all[1].id);
const a = d.querySelector(".card.now a.map");
a.addEventListener("click", e => e.preventDefault()); // don't navigate in the test
a.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
console.log("Card still open after clicking its link:", !T.S()[T.all[1].id]);
