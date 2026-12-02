// Name: aOS Input
// ID: aosInput
// Description: Keyboard shortcuts and right-click detection for aOS.
// By: aOS Project
// License: MIT
//
// Usage: Bind a key combo like "ctrl+shift+n" to an action name, then use the
// "when a shortcut is pressed" hat block and read "shortcut action" to decide what to do.
// Shortcuts only work while the project page has focus. Avoid overriding common browser shortcuts.
// Unsandboxed: listens to page-level events, so load it with "Run without sandbox".

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Input unsandboxed.");

  const map = new Map();
  let lastAction = "", ctx = { x: 0, y: 0 };
  const norm = (k) => String(k).trim().toLowerCase();

  window.addEventListener("keydown", (e) => {
    const combo = (e.ctrlKey ? "ctrl+" : "") + (e.altKey ? "alt+" : "") + (e.shiftKey ? "shift+" : "") + e.key.toLowerCase();
    const act = map.get(combo);
    if (!act) return;
    lastAction = act;
    Scratch.vm.runtime.startHats("aosInput_onShortcut");
  });
  document.addEventListener("contextmenu", (e) => {
    ctx = { x: e.clientX, y: e.clientY };
    Scratch.vm.runtime.startHats("aosInput_onContext");
  });

  const txt = (x) => ({ type: Scratch.ArgumentType.STRING, defaultValue: x });
  class AosInput {
    getInfo() {
      return {
        id: "aosInput", name: "aOS Input",
        blocks: [
          { opcode: "bind", blockType: Scratch.BlockType.COMMAND, text: "bind [KEY] to action [ACT]", arguments: { KEY: txt("ctrl+shift+n"), ACT: txt("new-note") } },
          { opcode: "unbind", blockType: Scratch.BlockType.COMMAND, text: "unbind [KEY]", arguments: { KEY: txt("ctrl+shift+n") } },
          { opcode: "onShortcut", blockType: Scratch.BlockType.EVENT, text: "when a shortcut is pressed", isEdgeActivated: false },
          { opcode: "action", blockType: Scratch.BlockType.REPORTER, text: "shortcut action" },
          { opcode: "onContext", blockType: Scratch.BlockType.EVENT, text: "when right-clicked", isEdgeActivated: false },
          { opcode: "cx", blockType: Scratch.BlockType.REPORTER, text: "right-click x" },
          { opcode: "cy", blockType: Scratch.BlockType.REPORTER, text: "right-click y" }
        ]
      };
    }
    bind(a) { map.set(norm(a.KEY), String(a.ACT)); }
    unbind(a) { map.delete(norm(a.KEY)); }
    action() { return lastAction; }
    cx() { return ctx.x; }
    cy() { return ctx.y; }
  }
  Scratch.extensions.register(new AosInput());
})(Scratch);
