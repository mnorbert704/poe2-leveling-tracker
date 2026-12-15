// PoE2 Leveling Tracker: a window around the route page (app/index.html, copied from site/index.html),
// plus the few things the page needs from the computer, and updates from GitHub Releases.
const { app, BrowserWindow, ipcMain, shell, dialog, screen } = require("electron");
const { autoUpdater } = require("electron-updater");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { execFile } = require("node:child_process");
const { StringDecoder } = require("node:string_decoder");

const PAGE = path.join(__dirname, "app", "index.html");
const TITLE = `PoE2 Leveling Tracker ${app.getVersion()}`;
let win = null;
/* The self-test keeps its own saved progress, so it never ticks zones in your real app. */
if (process.env.POE2_SELFTEST) app.setPath("userData", path.join(app.getPath("temp"), "poe2-tracker-selftest"));

if (!app.requestSingleInstanceLock()) { app.quit(); }
else app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

/* ---------- Window (size and place are remembered) ---------- */
const boundsFile = () => path.join(app.getPath("userData"), "window.json");
const savedBounds = () => {
  try {
    const b = JSON.parse(fs.readFileSync(boundsFile(), "utf8"));
    const area = screen.getDisplayMatching(b).workArea; // drop the position if that screen is gone
    const visible = b.x < area.x + area.width - 100 && b.x + b.width > area.x + 100 && b.y >= area.y - 20 && b.y < area.y + area.height - 100;
    return visible ? b : { width: b.width, height: b.height, max: b.max };
  } catch { return {}; }
};

function createWindow() {
  const b = savedBounds();
  win = new BrowserWindow({
    width: b.width || 1280, height: b.height || 860, x: b.x, y: b.y, minWidth: 420, minHeight: 400,
    title: TITLE, backgroundColor: "#14110e", autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, "build", "icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  if (b.max) win.maximize();
  win.once("ready-to-show", () => win.show());
  win.on("page-title-updated", e => e.preventDefault());
  win.on("close", () => {
    try { fs.writeFileSync(boundsFile(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch {}
  });
  win.on("closed", () => { stopAllTails(); win = null; });
  /* Links (the "Map & pictures" buttons, sources) open in the normal browser, never inside the app. */
  const external = url => { if (/^https:\/\//i.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { external(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { e.preventDefault(); external(url); });
  win.loadFile(PAGE);
}

/* ---------- What the page may ask for (see preload.js) ---------- */
const expand = p => p.replace(/^~(?=[\\/])/, os.homedir());
ipcMain.handle("fs:exists", (_e, p) => typeof p === "string" && fs.existsSync(expand(p)));
ipcMain.handle("fs:stat", (_e, p) => { const s = fs.statSync(expand(String(p))); return { isFile: s.isFile(), mtimeMs: s.mtimeMs }; });

/* Install folders from the registry and Steam's library list: tools/find-poe2.ps1, sent as
   -EncodedCommand (base64 of UTF-16LE) so it runs from inside the packed app and needs no quoting. */
ipcMain.handle("registry", () => new Promise(resolve => {
  if (process.platform !== "win32") return resolve("");
  const script = fs.readFileSync(path.join(__dirname, "app", "find-poe2.ps1"), "utf8");
  const encoded = Buffer.from(script, "utf16le").toString("base64");
  execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", encoded],
    { timeout: 20000, windowsHide: true }, (_err, stdout) => resolve(stdout || ""));
}));

/* Follow a log file: first the last 300 KB, then whatever the game appends. */
const tails = new Map();
const stopTail = id => { const t = tails.get(id); if (t) { clearInterval(t.timer); tails.delete(id); } };
const stopAllTails = () => [...tails.keys()].forEach(stopTail);
ipcMain.on("tail:stop", (_e, id) => stopTail(id));
ipcMain.on("tail:start", (e, id, file) => {
  const send = (ch, ...a) => { if (!e.sender.isDestroyed()) e.sender.send(ch, id, ...a); };
  let pos, busy = false;
  const decoder = new StringDecoder("utf8");
  const read = async () => {
    if (busy) return; busy = true;
    try {
      const { size } = await fs.promises.stat(file);
      if (pos === undefined) pos = Math.max(0, size - 300000);
      if (size < pos) pos = 0; // the game started a new log
      if (size > pos) {
        const fh = await fs.promises.open(file, "r");
        try {
          const buf = Buffer.alloc(size - pos);
          await fh.read(buf, 0, buf.length, pos);
          pos = size;
          send("tail:data", decoder.write(buf));
        } finally { await fh.close(); }
      }
    } catch (err) { stopTail(id); send("tail:error", err.message); }
    finally { busy = false; }
  };
  tails.set(id, { timer: setInterval(read, 500) });
  read();
});

/* ---------- Updates from GitHub Releases ----------
   One check when the app starts, then only when you press "Check for updates" on the page.
   A found update downloads by itself and asks to restart; "Later" installs it when you close the app. */
let ready = null, offering = false, lang = "en";
ipcMain.on("lang", (_e, l) => { lang = l === "hu" ? "hu" : "en"; });
/* The update dialog in the page's language. */
const TXT = {
  en: { buttons: ["Restart now", "Later"], title: "Update ready", message: v => `Version ${v} is ready.`, detail: "Restart now to use it. If you choose Later, it installs when you close the app." },
  hu: { buttons: ["Újraindítás most", "Később"], title: "Frissítés kész", message: v => `A(z) ${v} verzió kész.`, detail: "Indítsd újra most a használatához. Ha a Később gombot választod, az app bezárásakor települ." },
};
const offer = async () => {
  if (!ready || !win || offering) return; offering = true;
  const t = TXT[lang];
  const { response } = await dialog.showMessageBox(win, {
    type: "info", buttons: t.buttons, defaultId: 0, cancelId: 1,
    title: t.title, message: t.message(ready.version), detail: t.detail,
  });
  offering = false;
  if (response === 0) autoUpdater.quitAndInstall();
};
ipcMain.handle("update:check", async () => {
  const current = app.getVersion();
  if (!app.isPackaged) return { state: "dev", current }; // only the installed app updates itself
  if (ready) { offer(); return { state: "ready", version: ready.version, current }; }
  try {
    const r = await autoUpdater.checkForUpdates();
    return r && r.isUpdateAvailable ? { state: "available", version: r.updateInfo.version, current } : { state: "latest", current };
  } catch (err) { return { state: "error", message: err.message, current }; }
});
function setupUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on("update-downloaded", info => { ready = info; offer(); });
  autoUpdater.on("error", err => console.error("Update check failed:", err.message));
  autoUpdater.checkForUpdates().catch(() => {});
}

/* npm run selftest: open the page, press Auto-track, report what it shows, quit. */
function selftest() {
  win.webContents.once("did-finish-load", async () => {
    const js = s => win.webContents.executeJavaScript(s);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    await wait(800);
    const before = await js(`({row:!document.getElementById("trk").hidden, button:document.getElementById("trkbtn").textContent})`);
    await js(`document.getElementById("trkbtn").click()`);
    await wait(6000);
    const after = await js(`({button:document.getElementById("trkbtn").textContent, status:document.getElementById("trks").textContent, file:document.getElementById("trk").title, now:document.getElementById("where").textContent})`);
    await js(`document.getElementById("trkbtn").click()`); // stop, and leave tracking off
    /* Live lines: point the page at a scratch log, then write zone changes into it as the game would. */
    const log = path.join(app.getPath("userData"), "Client.txt");
    fs.writeFileSync(log, "2026/12/10 20:00:00 [SCENE] Set Source [The Riverbank]\n");
    await js(`document.getElementById("trkin").value=${JSON.stringify(log)};document.getElementById("trkuse").click()`);
    await wait(2500);
    fs.appendFileSync(log, "2026/12/10 20:05:00 [SCENE] Set Source [Clearfell Encampment]\n2026/12/10 20:06:00 [SCENE] Set Source [Clearfell]\n");
    await wait(2000);
    const live = await js(`({status:document.getElementById("trks").textContent, now:document.getElementById("where").textContent})`);
    await js(`document.getElementById("trkbtn").click()`);
    console.log("SELFTEST " + JSON.stringify({ version: app.getVersion(), before, after, live }, null, 1));
    app.quit();
  });
}

app.whenReady().then(() => { createWindow(); if (process.env.POE2_SELFTEST) selftest(); else setupUpdates(); });
app.on("window-all-closed", () => app.quit());
