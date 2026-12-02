// Name: aOS Processes
// ID: aosProc
// Description: Start, track, and kill simulated processes with ids, uptime, and a process list.
// By: aOS Project
// License: MIT
//
// Usage: "start process" returns a pid. Pair it with the launcher so each running app has a process.
// Use "when a process is killed" to clean up that app's window.
// Unsandboxed: uses runtime hat blocks, so load it with "Run without sandbox".

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Processes unsandboxed.");

  const procs = new Map();
  let nextPid = 1, last = "";

  class AosProc {
    getInfo() {
      const pid = { PID: { type: Scratch.ArgumentType.STRING, defaultValue: "1" } };
      return {
        id: "aosProc", name: "aOS Processes",
        blocks: [
          { opcode: "start", blockType: Scratch.BlockType.REPORTER, text: "start process [NAME] → pid", arguments: { NAME: { type: Scratch.ArgumentType.STRING, defaultValue: "notes" } } },
          { opcode: "kill", blockType: Scratch.BlockType.COMMAND, text: "kill process [PID]", arguments: pid },
          { opcode: "killAll", blockType: Scratch.BlockType.COMMAND, text: "kill all processes" },
          { opcode: "alive", blockType: Scratch.BlockType.BOOLEAN, text: "process [PID] running?", arguments: pid },
          { opcode: "uptime", blockType: Scratch.BlockType.REPORTER, text: "uptime of [PID] in seconds", arguments: pid },
          { opcode: "list", blockType: Scratch.BlockType.REPORTER, text: "process list JSON" },
          { opcode: "onKill", blockType: Scratch.BlockType.EVENT, text: "when a process is killed", isEdgeActivated: false },
          { opcode: "lastKilled", blockType: Scratch.BlockType.REPORTER, text: "last killed pid" }
        ]
      };
    }
    start(a) { const id = String(nextPid++); procs.set(id, { pid: id, name: String(a.NAME), t: Date.now() }); return id; }
    kill(a) { const id = String(a.PID); if (procs.delete(id)) { last = id; Scratch.vm.runtime.startHats("aosProc_onKill"); } }
    killAll() { for (const id of [...procs.keys()]) this.kill({ PID: id }); }
    alive(a) { return procs.has(String(a.PID)); }
    uptime(a) { const p = procs.get(String(a.PID)); return p ? Math.round((Date.now() - p.t) / 1000) : 0; }
    list() { return JSON.stringify([...procs.values()]); }
    lastKilled() { return last; }
  }
  Scratch.extensions.register(new AosProc());
})(Scratch);
