// The page's only way to reach the computer: window.poe2desk. It has the same shape the page
// already uses for the Claude desktop app (fs.exists/stat, os.platform, permissions.state), plus
// registry() and tail(), so the page can't run arbitrary commands or read arbitrary files.
const { contextBridge, ipcRenderer } = require("electron");

let nextId = 1;
const tails = new Map();
ipcRenderer.on("tail:data", (_e, id, text) => { const t = tails.get(id); if (t) t.emit("data", text); });
ipcRenderer.on("tail:error", (_e, id, message) => {
  const t = tails.get(id); if (!t) return;
  tails.delete(id); t.emit("error", { message });
});

/* Shaped like a child process, which is what the page's tailDesk() expects. */
const tail = path => {
  const id = nextId++, on = { data: [], error: [], exit: [] };
  tails.set(id, { emit: (ev, x) => on[ev].forEach(f => f(x)) });
  ipcRenderer.send("tail:start", id, String(path));
  return {
    stdout: { on: (ev, f) => { if (ev === "data") on.data.push(f); } },
    on: (ev, f) => { if (on[ev]) on[ev].push(f); },
    kill: async () => { if (tails.delete(id)) ipcRenderer.send("tail:stop", id); },
  };
};

contextBridge.exposeInMainWorld("poe2desk", {
  os: { platform: async () => process.platform },
  fs: {
    exists: p => ipcRenderer.invoke("fs:exists", String(p)),
    stat: p => ipcRenderer.invoke("fs:stat", String(p)),
  },
  registry: () => ipcRenderer.invoke("registry"),
  tail,
  permissions: { state: async () => "granted" },
  /* Only in this app: the page's "Check for updates" button. */
  update: { check: () => ipcRenderer.invoke("update:check") },
  /* The page's language (en/hu), so the app's own dialogs match it. */
  lang: l => ipcRenderer.send("lang", String(l)),
});
