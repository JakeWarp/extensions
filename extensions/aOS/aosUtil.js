// Name: aOS Utilities
// ID: aosUtil
// Description: Clock, date, screen size, battery, notifications, theme, volume, clipboard, and links for aOS.
// By: aOS Project
// License: MIT
//
// Usage: Battery, notifications, and clipboard depend on the browser and may ask for permission.
// If a feature is unavailable, the block returns an empty or "unsupported" result instead of crashing.
// Unsandboxed: needs to run without sandbox to reach browser features.

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Utilities unsandboxed.");

  let theme = "light", volume = 100;
  const txt = (d) => ({ type: Scratch.ArgumentType.STRING, defaultValue: d });

  class AosUtil {
    getInfo() {
      return {
        id: "aosUtil", name: "aOS Utilities",
        blocks: [
          { opcode: "time", blockType: Scratch.BlockType.REPORTER, text: "current time" },
          { opcode: "date", blockType: Scratch.BlockType.REPORTER, text: "current date" },
          { opcode: "screen", blockType: Scratch.BlockType.REPORTER, text: "screen size JSON" },
          { opcode: "battery", blockType: Scratch.BlockType.REPORTER, text: "battery JSON" },
          { opcode: "online", blockType: Scratch.BlockType.BOOLEAN, text: "online?" },
          { opcode: "notify", blockType: Scratch.BlockType.COMMAND, text: "notify [TITLE] [MSG]", arguments: { TITLE: txt("aOS"), MSG: txt("Hello!") } },
          { opcode: "setTheme", blockType: Scratch.BlockType.COMMAND, text: "set theme [T]", arguments: { T: { type: Scratch.ArgumentType.STRING, menu: "themes", defaultValue: "dark" } } },
          { opcode: "getTheme", blockType: Scratch.BlockType.REPORTER, text: "theme" },
          { opcode: "setVol", blockType: Scratch.BlockType.COMMAND, text: "set volume [V]", arguments: { V: { type: Scratch.ArgumentType.NUMBER, defaultValue: 75 } } },
          { opcode: "getVol", blockType: Scratch.BlockType.REPORTER, text: "volume" },
          { opcode: "copy", blockType: Scratch.BlockType.COMMAND, text: "copy [TEXT] to clipboard", arguments: { TEXT: txt("copied") } },
          { opcode: "paste", blockType: Scratch.BlockType.REPORTER, text: "clipboard text" },
          { opcode: "openUrl", blockType: Scratch.BlockType.COMMAND, text: "open [URL] in new tab", arguments: { URL: txt("https://example.com") } }
        ],
        menus: { themes: { acceptReporters: true, items: ["light", "dark"] } }
      };
    }
    time() { return new Date().toLocaleTimeString(); }
    date() { return new Date().toLocaleDateString(); }
    screen() { return JSON.stringify({ w: innerWidth, h: innerHeight }); }
    async battery() {
      if (!navigator.getBattery) return JSON.stringify({ supported: false });
      try { const b = await navigator.getBattery(); return JSON.stringify({ supported: true, percent: Math.round(b.level * 100), charging: b.charging }); }
      catch (e) { return JSON.stringify({ supported: false }); }
    }
    online() { return navigator.onLine; }
    async notify(a) {
      try {
        if (!("Notification" in window)) return;
        if (Notification.permission === "default") await Notification.requestPermission();
        if (Notification.permission === "granted") new Notification(String(a.TITLE), { body: String(a.MSG) });
      } catch (e) {}
    }
    setTheme(a) { theme = String(a.T) === "dark" ? "dark" : "light"; document.documentElement.style.colorScheme = theme; }
    getTheme() { return theme; }
    setVol(a) { volume = Math.max(0, Math.min(100, +a.V || 0)); }
    getVol() { return volume; }
    async copy(a) { try { await navigator.clipboard.writeText(String(a.TEXT)); } catch (e) {} }
    async paste() { try { return await navigator.clipboard.readText(); } catch (e) { return ""; } }
    async openUrl(a) { if (await Scratch.canOpenWindow(String(a.URL))) Scratch.openWindow(String(a.URL)); }
  }
  Scratch.extensions.register(new AosUtil());
})(Scratch);
