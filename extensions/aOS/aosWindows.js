// Name: aOS Windows
// ID: aosWindows
// Description: Create, move, resize, focus, retitle, and close draggable windows for aOS apps.
// By: aOS Project
// License: MIT
//
// Usage: Use "create window" to get a window id, then pass that id to the other blocks.
// Unsandboxed: this extension adds elements to the page, so load it with "Run without sandbox".

(function (Scratch) {
  "use strict";
  if (!Scratch.extensions.unsandboxed) throw new Error("Run aOS Windows unsandboxed.");

  const wins = new Map();
  let nextId = 1, topZ = 1000;
  const S = (id) => String(id);
  const focus = (id) => { const w = wins.get(S(id)); if (w) w.el.style.zIndex = ++topZ; };

  function make(id, title, x, y, w, h) {
    const el = document.createElement("section");
    Object.assign(el.style, {
      position: "fixed", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      background: "#f7f8fc", color: "#172033", border: "1px solid #667085",
      borderRadius: "8px", boxShadow: "0 8px 28px #0004", overflow: "hidden",
      resize: "both", zIndex: ++topZ, font: "14px sans-serif"
    });
    const bar = document.createElement("header");
    Object.assign(bar.style, {
      height: "32px", display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 8px", background: "#263b68", color: "#fff", cursor: "move", userSelect: "none"
    });
    const label = document.createElement("span");
    label.textContent = title;
    const min = document.createElement("button"); min.textContent = "—";
    const close = document.createElement("button"); close.textContent = "×";
    const ctl = document.createElement("span"); ctl.append(min, close);
    const body = document.createElement("div");
    Object.assign(body.style, { height: "calc(100% - 32px)", overflow: "auto", padding: "10px", boxSizing: "border-box" });
    bar.append(label, ctl); el.append(bar, body); document.body.appendChild(el);

    let drag = null;
    bar.onpointerdown = (e) => {
      if (e.target.closest("button")) return;
      focus(id);
      const r = el.getBoundingClientRect();
      drag = { sx: e.clientX, sy: e.clientY, l: r.left, t: r.top };
      bar.setPointerCapture(e.pointerId);
    };
    bar.onpointermove = (e) => {
      if (!drag) return;
      el.style.left = drag.l + e.clientX - drag.sx + "px";
      el.style.top = drag.t + e.clientY - drag.sy + "px";
    };
    bar.onpointerup = () => (drag = null);
    el.onpointerdown = () => focus(id);
    min.onclick = () => (body.hidden = !body.hidden);
    close.onclick = () => { el.remove(); wins.delete(id); };
    return { el, body, label };
  }

  const idArg =
