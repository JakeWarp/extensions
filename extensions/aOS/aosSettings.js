// Name: aOS Settings
// ID: aosSettings
// Description: User accounts, login, and saved settings for aOS.
// By: aOS Project
// License: MIT
//
// Usage: Add a user, log in, then save settings like wallpaper or theme.
// Passwords are hashed (SHA-256) before saving, but this is a classroom demo and NOT real security.
// Do not use real passwords. Data is saved in this browser's localStorage.
// Unsandboxed: needs to run without sandbox to use localStorage and Web Crypto.

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Settings unsandboxed.");

  const KEY = "aOS.settings.v1";
  let d = { users: {}, prefs: {}, active: "" };
  try { d = Object.assign(d, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

  async function hash(t) {
    const bytes = new TextEncoder().encode(String(t));
    if (globalThis.crypto && crypto.subtle) {
      const h = await crypto.subtle.digest("SHA-256", bytes);
      return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    let v = 2166136261; for (const b of bytes) v = Math.imul(v ^ b, 16777619);
    return "demo-" + (v >>> 0).toString(16);
  }
  const txt = (x) => ({ type: Scratch.ArgumentType.STRING, defaultValue: x });

  class AosSettings {
    getInfo() {
      return {
        id: "aosSettings", name: "aOS Settings",
        blocks: [
          { opcode: "addUser", blockType: Scratch.BlockType.COMMAND, text: "add user [U] password [P]", arguments: { U: txt("student"), P: txt("demo") } },
          { opcode: "login", blockType: Scratch.BlockType.BOOLEAN, text: "log in [U] password [P]", arguments: { U: txt("student"), P: txt("demo") } },
          { opcode: "logout", blockType: Scratch.BlockType.COMMAND, text: "log out" },
          { opcode: "active", blockType: Scratch.BlockType.REPORTER, text: "current user" },
          { opcode: "removeUser", blockType: Scratch.BlockType.COMMAND, text: "remove user [U]", arguments: { U: txt("student") } },
          { opcode: "users", blockType: Scratch.BlockType.REPORTER, text: "users JSON" },
          { opcode: "setPref", blockType: Scratch.BlockType.COMMAND, text: "set setting [K] to [V]", arguments: { K: txt("wallpaper"), V: txt("blue") } },
          { opcode: "getPref", blockType: Scratch.BlockType.REPORTER, text: "setting [K]", arguments: { K: txt("wallpaper") } }
        ]
      };
    }
    async addUser(a) { const u = String(a.U).trim(); if (!u) return; d.users[u] = await hash(a.P); save(); }
    async login(a) {
      const u = String(a.U).trim();
      if (!d.users[u]) return false;
      const ok = (await hash(a.P)) === d.users[u];
      if (ok) { d.active = u; save(); }
      return ok;
    }
    logout() { d.active = ""; save(); }
    active() { return d.active; }
    removeUser(a) { delete d.users[String(a.U)]; if (d.active === String(a.U)) d.active = ""; save(); }
    users() { return JSON.stringify(Object.keys(d.users)); }
    setPref(a) { d.prefs[String(a.K)] = String(a.V); save(); }
    getPref(a) { return d.prefs[String(a.K)] ?? ""; }
  }
  Scratch.extensions.register(new AosSettings());
})(Scratch);
