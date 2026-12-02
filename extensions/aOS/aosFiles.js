// Name: aOS Files
// ID: aosFiles
// Description: A virtual file system for aOS. Read, write, rename, delete, and list files and folders.
// By: aOS Team (student developers)
// License: MIT
//
// Usage: Paths look like /Documents/notes.txt. Files are saved in the browser's localStorage,
// so they stay on this browser and website only. Clearing site data erases them.
// Unsandboxed: needs to run without sandbox to use localStorage reliably.

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Files unsandboxed.");

  const KEY = "aOS.files.v1";
  let fs = {};
  try { fs = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { fs = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(fs)); } catch (e) { console.warn("Storage full", e); } };
  const P = (v) => "/" + String(v || "/").replace(/\\/g, "/").split("/").filter((p) => p && p !== "." && p !== "..").join("/");
  const has = (p) => Object.prototype.hasOwnProperty.call(fs, p);
  const path = { PATH: { type: Scratch.ArgumentType.STRING, defaultValue: "/notes.txt" } };

  class AosFiles {
    getInfo() {
      return {
        id: "aosFiles", name: "aOS Files",
        blocks: [
          { opcode: "write", blockType: Scratch.BlockType.COMMAND, text: "write [TEXT] to [PATH]", arguments: { ...path, TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: "Hello!" } } },
          { opcode: "append", blockType: Scratch.BlockType.COMMAND, text: "append [TEXT] to [PATH]", arguments: { ...path, TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: "more" } } },
          { opcode: "read", blockType: Scratch.BlockType.REPORTER, text: "read [PATH]", arguments: path },
          { opcode: "del", blockType: Scratch.BlockType.COMMAND, text: "delete [PATH]", arguments: path },
          { opcode: "rename", blockType: Scratch.BlockType.COMMAND, text: "rename [PATH] to [NEW]", arguments: { ...path, NEW: { type: Scratch.ArgumentType.STRING, defaultValue: "/new.txt" } } },
          { opcode: "exists", blockType: Scratch.BlockType.BOOLEAN, text: "[PATH] exists?", arguments: path },
          { opcode: "mkdir", blockType: Scratch.BlockType.COMMAND, text: "make folder [PATH]", arguments: { PATH: { type: Scratch.ArgumentType.STRING, defaultValue: "/Documents" } } },
          { opcode: "list", blockType: Scratch.BlockType.REPORTER, text: "list folder [PATH] JSON", arguments: { PATH: { type: Scratch.ArgumentType.STRING, defaultValue: "/" } } },
          { opcode: "size", blockType: Scratch.BlockType.REPORTER, text: "size of [PATH] in characters", arguments: path },
          { opcode: "wipe", blockType: Scratch.BlockType.COMMAND, text: "erase entire aOS disk" }
        ]
      };
    }
    write(a) { fs[P(a.PATH)] = String(a.TEXT); save(); }
    append(a) { const p = P(a.PATH); fs[p] = (has(p) ? fs[p] : "") + String(a.TEXT); save(); }
    read(a) { const p = P(a.PATH); return has(p) ? fs[p] : ""; }
    del(a) { const p = P(a.PATH); for (const k of Object.keys(fs)) if (k === p || k.startsWith(p + "/")) delete fs[k]; save(); }
    rename(a) { const o = P(a.PATH), n = P(a.NEW); if (!has(o)) return; fs[n] = fs[o]; delete fs[o]; save(); }
    exists(a) { const p = P(a.PATH); return has(p) || Object.keys(fs).some((k) => k.startsWith(p + "/")); }
    mkdir(a) { fs[P(a.PATH) + "/.folder"] = ""; save(); }
    list(a) {
      const f = P(a.PATH), pre = f === "/" ? "/" : f + "/", out = new Set();
      for (const k of Object.keys(fs)) if (k.startsWith(pre)) { const n = k.slice(pre.length).split("/")[0]; if (n && n !== ".folder") out.add(n); }
      return JSON.stringify([...out].sort());
    }
    size(a) { const p = P(a.PATH); return has(p) ? fs[p].length : 0; }
    wipe() { fs = {}; save(); }
  }
  Scratch.extensions.register(new AosFiles());
})(Scratch);
