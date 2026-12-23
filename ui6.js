"use strict";
// Capa visual: no lee ni escribe S, ni almacenamiento, ni permisos.
// No recrea, mueve ni elimina campos. Solo añade botones y una clase presentacional.
(() => {
  const one = (r, s) => r.querySelector(s);
  const visibleData = node => (node.matches("input,select,textarea") ? [node] : [...node.querySelectorAll("input,select,textarea")]).some(el => {
    if (el.type === "hidden" || el.type === "file") return false;
    if (el.type === "checkbox" || el.type === "radio") return el.checked;
    return Boolean(el.value && el.value.trim());
  }) || Boolean(node.querySelector(".fchip.on,.ps4chip.on"));
  const groups = new WeakMap();
  const rootOf = (root, node) => {
    while (node && node.parentElement !== root) node = node.parentElement;
    return node && node.parentElement === root ? node : null;
  };
  function group(root, key, title, selectors, options = {}) {
    const targets = selectors.map(s => rootOf(root, one(root, s))).filter(Boolean);
    const nodes = [...new Set(targets.flatMap(n => options.label && n.previousElementSibling?.matches("label:not(:has(input,select,textarea))") ? [n.previousElementSibling, n] : [n]))];
    if (!nodes.length) return;
    // No ocultar un bloque mixto que contenga un editor o un campo principal.
    if (nodes.some(n => n.matches("#deT,#deX,#bT,#bX,#seT,#seX,#hoTit,#hoNota,#pjN,#cuN,#nuT,#nuX") ||
        n.querySelector("#deT,#deX,#bT,#bX,#seT,#seX,#hoTit,#hoNota,#pjN,#cuN,#nuT,#nuX"))) return;
    const map = groups.get(root) || new Map();
    groups.set(root, map);
    let state = map.get(key);
    // Un mismo diálogo se reutiliza para registros distintos: nunca heredar su estado.
    if (!state || !state.btn.isConnected || state.anchor !== nodes[0]) {
      if (state) {
        state.nodes.forEach(n => n.classList.remove("m6-folded"));
        state.btn.remove();
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m6-toggle";
      btn.textContent = title;
      const open = Boolean(options.open || (options.keepValues && nodes.some(visibleData)));
      state = { btn, nodes, anchor: nodes[0], open };
      map.set(key, state);
      btn.addEventListener("click", () => {
        setOpen(state, !state.open);
        const allBtn = one(root, ".m6-all");
        if (allBtn) allBtn.textContent = "Mostrar todas las opciones";
      });
      nodes[0].before(btn);
    } else {
      state.nodes.filter(n => !nodes.includes(n)).forEach(n => n.classList.remove("m6-folded"));
      state.nodes = nodes;
    }
    // Mantener visible una grabación iniciada desde un atajo.
    if (options.recording && one(root, "#deRec")?.textContent.trim()) state.open = true;
    setOpen(state, state.open);
  }
  function setOpen(state, open) {
    state.open = open;
    state.btn.setAttribute("aria-expanded", String(open));
    state.nodes.forEach(n => n.classList.toggle("m6-folded", !open));
  }
  function all(root) {
    const map = groups.get(root);
    if (!map) return;
    const active = () => [...map.values()].filter(s => s.btn.isConnected);
    if (!active().length || one(root, ".m6-all")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "m6-all";
    btn.textContent = "Mostrar todas las opciones";
    btn.addEventListener("click", () => {
      active().forEach(s => setOpen(s, true));
      btn.textContent = "Todas las opciones visibles";
    });
    root.prepend(btn);
  }
  function form(root) {
    if (!root || !one(root, "#deX,#bX,#seX,#hoTit,#pjN,#cuN,#eV")) {
      root?.classList.remove("m6-editor");
      return;
    }
    root.classList.add("m6-editor");
    if (one(root, "#deX")) {
      group(root, "ubicacion", "Ubicación", ["#deLw"], {keepValues: true});
      group(root, "personas", "Personas", ["#ps4D"], {keepValues: true});
    }
    if (one(root, "#deX,#bX,#seX")) {
      // La lista de archivos/enlaces y el estado permanecen visibles; solo sus acciones se pliegan.
      group(root, "adjuntos", "Añadir archivos, imágenes o audio", ["#deFo"], {recording: true});
    }
    if (one(root, "#hoTit")) {
      group(root, "lugar", "Ubicación", ["#hoLugW"], {keepValues: true});
    }
    if (one(root, "#pjN")) {
      group(root, "codcolor", "Código y color", ["#pjC"], {keepValues: true});
    }
    if (one(root, "#cuN")) {
      group(root, "codocentes", "Codocentes", ["#cuD"], {label: true, keepValues: true});
    }
    // Curso: calificaciones y horario son esenciales; no se pliegan.
    all(root);
  }
  function notebook(root) {
    if (!one(root, "#nuX")) return;
    group(root, "organizacion", "Libreta y etiquetas", [".nuMeta"], {keepValues: true});
    all(root);
  }
  window.addEventListener("load", () => {
    if (!document.body.classList.contains("ui4")) return;
    const dlg = document.getElementById("dlgB"), view = document.getElementById("view");
    let scheduled = false;
    const update = () => {
      scheduled = false;
      if (document.getElementById("dlg")?.open) form(dlg);
      const nu = document.getElementById("nuE");
      if (nu) notebook(nu);
    };
    const schedule = () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    };
    // Extensiones de Memphis agregan campos incluso después de abrir el diálogo.
    const observer = new MutationObserver(schedule);
    observer.observe(dlg, {subtree: true, childList: true, characterData: true});
    const vo = new MutationObserver(schedule);
    vo.observe(view, {subtree: true, childList: true});
    new MutationObserver(schedule).observe(document.getElementById("dlg"), {attributes: true, attributeFilter: ["open"]});
    schedule();
  });
})();
