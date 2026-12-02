// Name: aOS Launcher
// ID: aosLauncher
// Description: Register apps, launch and quit them, and show a start menu and taskbar.
// By: aOS Team (student developers)
// License: MIT
//
// Usage: "register app" once per app, then "launch app" to get a process id.
// Use the hat blocks ("when an app launches", etc.) to open the matching window or screen.
// Unsandboxed: adds a taskbar to the page, so load it with "Run without sandbox".

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Launcher unsandboxed.");

  const apps = new Map(), running = new Map();
  let nextId = 1, bar, menu, tasks, lastApp = "", lastId = "";

  function ui() {
    if (bar) return;
    bar = document.createElement("footer");
    Object.assign(bar.style, { position: "fixed", left: 0, right: 0, bottom: 0, height: "42px", padding: "5px", background: "#17233b", display: "flex", gap: "6px", alignItems: "center", zIndex: 2147483000 });
    const start = document.createElement("button"); start.textContent = "aOS ▲";
    menu = document.createElement("div"); menu.hidden = true;
    Object.assign(menu.style, { position: "fixed", bottom: "50px", left: "6px", padding: "8px", background: "#fff", border: "1px solid #667085", borderRadius: "6px", display: "flex", flexDirection: "column", gap: "4px", zIndex: 2147483000 });
    tasks = document.createElement("div"); tasks.style.display = "flex"; tasks.style.gap = "6px";
    start.onclick = () => (menu.hidden = !menu.hidden);
    bar.append(start, tasks); document.body.append(menu, bar);
  }
  function refresh() {
    ui(); menu.replaceChildren(); tasks.replaceChildren();
    for (const [n, a] of apps) { const b = document.createElement("button"); b.textContent = a.label; b.onclick = () => { menu.hidden = true; launch(n); }; menu.appendChild(b); }
    for (const [id, r] of running) { const b = document.createElement("button"); b.textContent = r.label; b.onclick = () => { lastId = id; lastApp = r.name; Scratch.vm.runtime.startHats("aosLauncher_onFocus"); }; tasks.appendChild(b); }
  }
  function launch(name) {
    const a = apps.get(String(name)); if (!a) return "";
    const id = String(nextId++);
    running.set(id, { name: String(name), label: a.label });
    lastApp = String(name); lastId = id; refresh();
    Scratch.vm.runtime.startHats("aosLauncher_onLaunch");
    return id;
  }

  class AosLauncher {
    getInfo() {
      const nm = { NAME: { type: Scratch.ArgumentType.STRING, defaultValue: "notes" } };
      const id = { ID: { type: Scratch.ArgumentType.STRING, defaultValue: "1" } };
      return {
        id: "aosLauncher", name: "aOS Launcher",
        blocks: [
          { opcode: "register", blockType: Scratch.BlockType.COMMAND, text: "register app [NAME] label [LABEL]", arguments: { ...nm, LABEL: { type: Scratch.ArgumentType.STRING, defaultValue: "Notes" } } },
          { opcode: "launch", blockType: Scratch.BlockType.REPORTER, text: "launch app [NAME] → process id", arguments: nm },
          { opcode: "quit", blockType: Scratch.BlockType.COMMAND, text: "quit process [ID]", arguments: id },
          { opcode: "onLaunch", blockType: Scratch.BlockType.EVENT, text: "when an app launches", isEdgeActivated: false },
          { opcode: "onQuit", blockType: Scratch.BlockType.EVENT, text: "when an app quits", isEdgeActivated: false },
          { opcode: "onFocus", blockType: Scratch.BlockType.EVENT, text: "when taskbar item clicked", isEdgeActivated: false },
          { opcode: "lastApp", blockType: Scratch.BlockType.REPORTER, text: "event app name" },
          { opcode: "lastId", blockType: Scratch.BlockType.REPORTER, text: "event process id" },
          { opcode: "apps", blockType: Scratch.BlockType.REPORTER, text: "registered apps JSON" },
          { opcode: "running", blockType: Scratch.BlockType.REPORTER, text: "running apps JSON" }
        ]
      };
    }
    register(a) { apps.set(String(a.NAME), { label: String(a.LABEL || a.NAME) }); refresh(); }
    launch(a) { return launch(a.NAME); }
    quit(a) { const id = String(a.ID), r = running.get(id); if (!r) return; running.delete(id); lastApp = r.name; lastId = id; refresh(); Scratch.vm.runtime.startHats("aosLauncher_onQuit"); }
    lastApp() { return lastApp; }
    lastId() { return lastId; }
    apps() { return JSON.stringify([...apps].map(([name, a]) => ({ name, label: a.label }))); }
    running() { return JSON.stringify([...running].map(([id, r]) => ({ id, name: r.name }))); }
  }
  Scratch.extensions.register(new AosLauncher());
})(Scratch);
