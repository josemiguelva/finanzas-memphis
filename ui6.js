"use strict";
// UI6: solo controla presentación y preferencias visuales. Los controles de negocio,
// sus listeners, valores, reglas de visibilidad y nodos originales permanecen intactos.
(() => {
  const q = (root, s) => root.querySelector(s);
  const roots = new WeakMap();
  const PREF = "memphisUI6Preferencias";
  const principal = "#deT,#deX,#bT,#bX,#seT,#seX,#hoTit,#hoNota,#pjN,#cuN,#nuT,#nuX,#eV,#eT,#eC,#eF,#vTi";
  const readPrefs = () => { try { return JSON.parse(localStorage.getItem(PREF) || "{}") || {}; } catch (_) { return {}; } };
  const writePrefs = (key, value) => {
    try { const p = readPrefs(); p[key] = value; localStorage.setItem(PREF, JSON.stringify(p)); } catch (_) {}
  };
  const prefFor = key => {
    const p = readPrefs()[key];
    return {mode: ["rapido","personal","completo"].includes(p?.mode) ? p.mode : "rapido",
      remember: p?.remember === true, sections: p?.sections && typeof p.sections === "object" ? p.sections : {}};
  };
  const direct = (root, node) => {
    while (node && node.parentElement !== root) node = node.parentElement;
    return node && node.parentElement === root ? node : null;
  };
  const meaningful = node => (node.matches("input,select,textarea") ? [node] : [...node.querySelectorAll("input,select,textarea")]).some(el => {
    if (el.type === "hidden" || el.type === "file") return false;
    if (el.type === "checkbox" || el.type === "radio") return el.checked;
    return Boolean(el.value && el.value.trim());
  }) || Boolean(q(node, ".fchip.on,.ps4c.on,[data-rx],[data-ve]"));
  const button = (text, cls) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls; b.textContent = text;
    return b;
  };
  const text = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  function session(root, key, identity) {
    let ctx = roots.get(root);
    if (ctx && ctx.identity === identity && ctx.key === key) return ctx;
    if (ctx) {
      ctx.groups.forEach(g => { if(g.details)return; g.nodes.forEach(n => n.classList.remove("m6-folded")); g.btn.remove(); });
      ctx.bar?.remove();
    }
    ctx = {root, key, identity, pref: prefFor(key), groups: new Map(), bar: null, showAll: false};
    roots.set(root, ctx); return ctx;
  }
  function initial(ctx, g) {
    if (ctx.showAll || ctx.pref.mode === "completo") return true;
    if (g.force?.()) return true;
    if (ctx.pref.mode === "personal" || ctx.pref.remember) {
      if (typeof ctx.pref.sections[g.key] === "boolean") return ctx.pref.sections[g.key];
    }
    return Boolean(g.defaultOpen || (g.keepValues && g.nodes.some(meaningful)));
  }
  function setOpen(g, value) {
    g.open = Boolean(value);
    if(g.details){g.details.open=g.open;return;}
    g.btn.setAttribute("aria-expanded", String(g.open));
    g.nodes.forEach(n => n.classList.toggle("m6-folded", !g.open));
  }
  function save(ctx) { writePrefs(ctx.key, ctx.pref); }
  function group(ctx, key, title, selectors, opts = {}) {
    const {root} = ctx;
    const targets = selectors.map(s => direct(root, q(root,s))).filter(Boolean);
    const nodes = [...new Set(targets.flatMap(n => opts.label && n.previousElementSibling?.matches("label:not(:has(input,select,textarea)),.edlbl") ? [n.previousElementSibling,n] : [n]))]
      .sort((a,b) => a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    if (!nodes.length || nodes.some(n => n.matches(principal) || q(n,principal)) && !opts.allowPrincipal) return;
    if (nodes.some(n => [...ctx.groups.values()].some(g => g.key !== key && g.nodes.includes(n)))) return;
    ctx.seen.add(key);
    let g = ctx.groups.get(key);
    if (!g || !g.btn.isConnected || g.anchor !== nodes[0]) {
      if (g) { g.nodes.forEach(n => n.classList.remove("m6-folded")); g.btn.remove(); }
      const btn = button(title,"m6-toggle"), label = document.createElement("span"), sub = document.createElement("small");
      label.textContent=title; sub.className="m6-summary"; btn.textContent=""; btn.append(label,sub);
      g = {key,title,btn,sub,nodes,anchor:nodes[0],...opts};
      ctx.groups.set(key,g);
      nodes[0].before(btn);
      setOpen(g,initial(ctx,g));
      btn.onclick = () => {
        ctx.showAll=false; setOpen(g,!g.open);
        if(ctx.pref.remember){ctx.pref.sections[key]=g.open;save(ctx);}
        refreshBar(ctx);
      };
    } else {
      g.nodes.filter(n=>!nodes.includes(n)).forEach(n=>n.classList.remove("m6-folded"));
      g.nodes=nodes; Object.assign(g,opts);
    }
    // Las acciones originales (atajos, audio, autocompletado) deben poder desplegar su sección.
    if (g.force?.()) setOpen(g,true);
    else setOpen(g,g.open);
    if (g.summary) text(g.sub,g.summary());
    // Si el módulo oculta íntegramente estos campos, no ofrecer un botón vacío.
    const unavailable=nodes.every(n=>n.hidden);if(g.btn.hidden!==unavailable)g.btn.hidden=unavailable;
  }
  function refreshBar(ctx) {
    if (!ctx.bar) return;
    const active = [...ctx.groups.values()].filter(g=>g.btn.isConnected&&!g.btn.hidden&&!g.details?.hidden);
    text(q(ctx.bar,".m6-all"), active.every(g=>g.open) ? "Todas las opciones visibles" : "Mostrar todas las opciones");
    ctx.bar.querySelectorAll("[data-m6-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.m6Mode===ctx.pref.mode)));
    q(ctx.bar,"[data-m6-remember]").setAttribute("aria-pressed",String(ctx.pref.remember));
    const list=q(ctx.bar,".m6-choices");
    // El panel se reconstruye solo si cambia el conjunto de secciones, nunca mientras se escribe.
    const signature=active.map(g=>g.key).join("|");
    if(list.dataset.signature!==signature){
      list.dataset.signature=signature; list.replaceChildren();
      for(const g of active){
        const b=button(g.title,"m6-choice");b.dataset.m6Choice=g.key;list.append(b);
        b.onclick=()=>{ctx.pref.mode="personal";ctx.pref.sections[g.key]=!(ctx.pref.sections[g.key]??g.open);setOpen(g,ctx.pref.sections[g.key]);save(ctx);refreshBar(ctx);};
      }
    }
    for(const b of list.children){const g=ctx.groups.get(b.dataset.m6Choice);b.setAttribute("aria-pressed",String(ctx.pref.sections[g.key]??g.open));}
  }
  function bar(ctx) {
    if (![...ctx.groups.values()].some(g=>g.btn.isConnected)) return;
    if(!ctx.bar?.isConnected){
      const box=document.createElement("div");box.className="m6-options";
      const all=button("Mostrar todas las opciones","m6-all"), details=document.createElement("details"), summary=document.createElement("summary");
      summary.textContent="Personalizar";details.append(summary);
      const modes=document.createElement("div");modes.className="m6-mode";
      for(const [k,label] of [["rapido","Rápido"],["personal","Personalizado"],["completo","Completo"]]){
        const b=button(label,"m6-choice");b.dataset.m6Mode=k;modes.append(b);
        b.onclick=()=>{ctx.showAll=false;ctx.pref.mode=k;if(k==="rapido"){ctx.pref.sections={};ctx.pref.remember=false;}save(ctx);ctx.groups.forEach(g=>setOpen(g,initial(ctx,g)));refreshBar(ctx);};
      }
      const choices=document.createElement("div");choices.className="m6-choices";
      const remember=button("Recordar secciones abiertas","m6-choice");remember.dataset.m6Remember="";
      remember.onclick=()=>{ctx.pref.remember=!ctx.pref.remember;if(ctx.pref.remember)ctx.groups.forEach(g=>{ctx.pref.sections[g.key]=g.open;});save(ctx);refreshBar(ctx);};
      const reset=button("Restablecer preferencias","m6-choice");
      reset.onclick=()=>{ctx.pref={mode:"rapido",remember:false,sections:{}};ctx.showAll=false;save(ctx);ctx.groups.forEach(g=>setOpen(g,initial(ctx,g)));refreshBar(ctx);};
      details.append(modes,choices,remember,reset);box.append(all,details);
      all.onclick=()=>{ctx.showAll=true;ctx.groups.forEach(g=>setOpen(g,true));refreshBar(ctx);};
      (ctx.mount || ctx.root).prepend(box);ctx.bar=box;
    }
    refreshBar(ctx);
  }
  function decorate(root,key,anchor,fn){
    const identity=q(root,anchor);if(!identity)return;
    const ctx=session(root,key,identity);ctx.seen=new Set();fn(ctx);
    for(const [k,g] of ctx.groups)if(!ctx.seen.has(k)){g.nodes.forEach(n=>n.classList.remove("m6-folded"));g.btn.remove();ctx.groups.delete(k);}
    if(ctx.groups.size)bar(ctx);else {ctx.bar?.remove();ctx.bar=null;}
  }
  // Cambia el orden de los bloques opcionales del Diario dentro del mismo diálogo;
  // no cambia sus padres, identificadores ni listeners. Nunca mueve el control enfocado.
  function arrangeDiary(ctx) {
    const root=ctx.root, anchor=direct(root,q(root,"#deSug"));
    if(!anchor)return;
    const event=Boolean(q(root,'[data-tp="evento"].on'));
    const keys=event?["proyecto","ubicacion","personas","recordatorios","padre"]:["fecha","proyecto","ubicacion","personas","recordatorios","padre"];
    const nodes=keys.flatMap(k=>{const g=ctx.groups.get(k);return g?[g.btn,...g.nodes]:[];});
    const rel=direct(root,q(root,"#edRel"));if(rel)nodes.push(rel);
    if(nodes.some(n=>n.contains(document.activeElement)))return;
    let after=anchor;
    for(const n of [...new Set(nodes)]){
      if(n.parentElement!==root||n===after)continue;
      if(after.nextElementSibling!==n)after.after(n);
      after=n;
    }
    // Si se cambia Nota → Evento, recuperar la fila de fechas anterior al cuerpo.
    if(event){
      const g=ctx.groups.get("fecha"),title=direct(root,q(root,"#deT"));
      if(g&&title&&!g.nodes.some(n=>n.contains(document.activeElement))){
        let at=title;
        for(const n of [g.btn,...g.nodes]){if(at.nextElementSibling!==n)at.after(n);at=n;}
      }
    }
  }
  // El sistema FX de main es el único propietario del DOM de Diario y Finanzas.
  // UI6 aporta solamente preferencias sobre sus <details>, sin clonar ni reubicar campos.
  function fxPreferences(root,key,anchor,mount=root){
    const identity=q(root,anchor);if(!identity)return;
    const ctx=session(root,key,identity);ctx.mount=mount;
    const secs=[...root.querySelectorAll("details.fx-sec")];
    const seen=new Set();
    for(const d of secs){
      const k=d.dataset.fx, summary=q(d,"summary");if(!k||!summary)continue;seen.add(k);
      let g=ctx.groups.get(k);
      if(!g||g.details!==d){
        g={key:k,title:q(d,".fx-sn")?.textContent||k,btn:summary,details:d,nodes:[],defaultOpen:d.open,open:d.open,
          force:()=>k==="adjuntos"&&typeof GRAB!=="undefined"&&!!GRAB};
        ctx.groups.set(k,g);setOpen(g,initial(ctx,g));
        d.addEventListener("toggle",()=>{
          if(!d.isConnected||roots.get(root)!==ctx)return;
          g.open=d.open;
          refreshBar(ctx);
        });
        summary.addEventListener("click",()=>{
          if(ctx.pref.remember){queueMicrotask(()=>{ctx.pref.sections[k]=d.open;save(ctx);refreshBar(ctx);});}
        });
      }
      g.open=d.open;g.title=q(d,".fx-sn")?.textContent||k;
    }
    for(const [k,g] of ctx.groups)if(!seen.has(k))ctx.groups.delete(k);
    if(ctx.groups.size)bar(ctx);
  }
  function form(root){
    // FX espera hasta que terminen las extensiones originales; UI6 no compite durante esa espera.
    if(typeof FX!=="undefined" && FX.activa()){
      if(q(root,"#deX")){
        root.classList.remove("m6-editor");
        if(root.dataset.fx==="diario")fxPreferences(root,"diario","#deX",q(root,'.fx-zona[data-z="tipo"]')||root);
        return;
      }
      if(q(root,"#ed5T")||q(root,"#eV")){
        root.classList.remove("m6-editor");
        if(root.dataset.fx==="fin"){
          for(const [tab,k,anchor] of [["esen","finanzas-movimiento","#eV"],["ban","finanzas-banco","#eCo"],["sop","finanzas-soportes","#adjT"]]){
            const p=q(root,'[data-e5p="'+tab+'"]');if(p)fxPreferences(p,k,anchor);
          }
        }
        return;
      }
    }
    const selector="#deX,#bX,#seX,#hoTit,#pjN,#cuN,#eV,#vTi";
    root.classList.toggle("m6-editor",Boolean(q(root,selector)));
    const attach=(ctx)=>group(ctx,"adjuntos","Añadir archivos, imágenes o audio",["#deFo"],{
      force:()=>Boolean(q(ctx.root,"#deRec")?.textContent.trim()),
      summary:()=> "Foto · archivo · audio"});
    if(q(root,"#deX")) decorate(root,"diario","#deX",ctx=>{
      group(ctx,"fecha","Fecha y hora",["#deF"],{label:true,allowPrincipal:true,
        force:()=>Boolean(q(root,'[data-tp="evento"].on')),
        summary:()=>[q(root,"#deF")?.value,q(root,"#deH")?.value].filter(Boolean).join(" · ")});
      group(ctx,"proyecto","Proyecto",["#deProy"],{keepValues:true});
      group(ctx,"ubicacion","Ubicación",["#deLw"],{keepValues:true});
      group(ctx,"personas","Personas",["#ps4D"],{keepValues:true});
      group(ctx,"recordatorios","Recordatorios",["#edRec"],{
        force:()=>Boolean(q(root,"#edRecF:not([hidden]),#edRecSi")),
        defaultOpen:Boolean(q(root,"#edRec [data-rx]")),
        summary:()=>{const n=root.querySelectorAll("#edRec [data-rx]").length;return n?n+" configurado(s)":"Sin recordatorios";}});
      group(ctx,"padre","Actividad relacionada",["#dePadreBox","#deLargaBox"],{keepValues:true});
      // Relacionar ya cuenta con su propio details dinámico; no duplicarlo ni ocultar resultados.
      attach(ctx);
      arrangeDiary(ctx);
    });
    else if(q(root,"#bX"))decorate(root,"biblioteca-recurso","#bX",ctx=>{
      group(ctx,"organizacion","Organización",["#bE"],{keepValues:true});
      attach(ctx);
    });
    else if(q(root,"#seX"))decorate(root,"salud","#seX",ctx=>{attach(ctx);});
    else if(q(root,"#hoTit"))decorate(root,"hogar","#hoTit",ctx=>{
      group(ctx,"ubicacion","Ubicación",["#hoLugW"],{keepValues:true});
      group(ctx,"subactividades","Subactividades",["#hoSubs","#hoSubN"],{label:true,defaultOpen:Boolean(q(root,"#hoSubs")?.children.length)});
      group(ctx,"recordatorios","Recordatorio y repetición",["#hoAv","#hoAvP"],{defaultOpen:true});
      group(ctx,"adjuntos","Añadir fotos y archivos",["#hoAdj"],{});
    });
    else if(q(root,"#pjN"))decorate(root,"proyectos","#pjN",ctx=>{
      group(ctx,"codigo","Código y color",["#pjC"],{keepValues:true});
      group(ctx,"tema","Tema para las notas",["#pjT"],{label:true,keepValues:true});
    });
    else if(q(root,"#cuN"))decorate(root,"cursos","#cuN",ctx=>{
      group(ctx,"codocentes","Codocentes",["#cuD"],{label:true,keepValues:true});
    });
    else if(q(root,"#vTi"))decorate(root,"garantia","#vTi",ctx=>{
      group(ctx,"calendario","Recordatorio en calendario",["#vGcal"],{label:true});
    });
    // Finanzas: los paneles ya son administrados por fin5; no insertar elementos sueltos
    // en #dlgB porque su observador los redistribuye automáticamente.
    const esen=q(root,'[data-e5p="esen"]'),ban=q(root,'[data-e5p="ban"]');
    if(esen&&q(esen,"#eV"))decorate(esen,"finanzas-movimiento","#eV",ctx=>{
      group(ctx,"titularidad","Personas y titularidad",["#eP"],{defaultOpen:true});
      group(ctx,"ubicacion","Ubicación",["#lgMovB"],{keepValues:true,summary:()=>q(ctx.root,"#lgMov")?.textContent.trim() || "Añadir lugar"});
      group(ctx,"personas","Personas vinculadas",["#ps4M"],{keepValues:true});
      group(ctx,"recurrente","Pago recurrente",["#eRecW"],{defaultOpen:true});
    });
    if(ban&&q(ban,"#eCo"))decorate(ban,"finanzas-banco","#eCo",ctx=>{
      group(ctx,"renta","Información tributaria",["#eRt"],{label:true,keepValues:true});
      group(ctx,"revision","Revisión",["#eR"],{label:true,keepValues:true});
    });
  }
  function notebook(root){
    decorate(root,"biblioteca-nota","#nuX",ctx=>{
      group(ctx,"organizacion","Libreta y etiquetas",[".nuMeta"],{keepValues:true});
    });
  }
  window.addEventListener("load",()=>{
    if(!document.body.classList.contains("ui4"))return;
    const dlg=document.getElementById("dlgB"),view=document.getElementById("view");
    let pending=false;
    const update=()=>{pending=false;if(document.getElementById("dlg")?.open)form(dlg);const nu=document.getElementById("nuE");if(nu)notebook(nu);};
    const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(update);}};
    new MutationObserver(schedule).observe(dlg,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden"]});
    new MutationObserver(schedule).observe(view,{subtree:true,childList:true});
    new MutationObserver(schedule).observe(document.getElementById("dlg"),{attributes:true,attributeFilter:["open"]});
    dlg.addEventListener("input",schedule);dlg.addEventListener("change",schedule);
    // Los atajos de recordatorio originales enfocan el campo inmediatamente; abrir antes.
    dlg.addEventListener("click",e=>{
      if(!e.target.closest("#edRecB"))return;const g=roots.get(dlg)?.groups.get("recordatorios");if(g)setOpen(g,true);
    },true);
    schedule();
  });
})();
