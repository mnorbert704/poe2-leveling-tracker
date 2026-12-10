// Copies the route page (the full source, with auto-track) and the registry finder into app/,
// which is what the Electron app loads and ships. Runs before start, dist and release.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.join(here, "app");
fs.mkdirSync(app, { recursive: true });

const page = fs.readFileSync(path.join(here, "..", "site", "index.html"), "utf8");
const out = page.replace("<title>PoE2 leveling route</title>", "<title>PoE2 Leveling Tracker</title>");
if (out === page) throw new Error("Title anchor not found: site/index.html changed shape");
fs.writeFileSync(path.join(app, "index.html"), out);
fs.copyFileSync(path.join(here, "..", "tools", "find-poe2.ps1"), path.join(app, "find-poe2.ps1"));
console.log("Prepared app/index.html and app/find-poe2.ps1");
