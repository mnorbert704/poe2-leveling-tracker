// Starts the app with POE2_SELFTEST set: it presses Auto-track on the real page and prints the result.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const electron = createRequire(import.meta.url)("electron"); // path to the Electron binary
const p = spawn(electron, ["."], { env: { ...process.env, POE2_SELFTEST: "1" }, stdio: ["ignore", "pipe", "inherit"] });
let out = "";
p.stdout.on("data", d => { out += d; });
p.on("exit", code => {
  const i = out.indexOf("SELFTEST ");
  console.log(i < 0 ? "No self-test result (exit " + code + ")\n" + out : out.slice(i + 9));
  process.exit(i < 0 ? 1 : 0);
});
