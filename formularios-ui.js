"use strict";
// =====================================================================================================
// Memphis Design System · capa de presentación de formularios (Fase 1: componentes)
// · No guarda datos, no llama a changed(), no clona controles: solo crea contenedores y MUEVE nodos existentes.
// · Las fases siguientes añaden los mapas de cada formulario (formularios-mapas.js).
// =====================================================================================================
const FX={
  // íconos de línea propios de la capa (el resto de la app sigue usando iconos.js)
  ICO:{
    candado:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    pin:'<path d="M12 17v5"/><path d="M9 3h6l-1 6 3 3H7l3-3z"/>',
    mas:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    chev:'<path d="m6 9 6 6 6-6"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    ctx:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    campana:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    rel:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    clip:'<path d="m21 11-8.9 8.9a5 5 0 0 1-7-7l8.9-8.9a3.4 3.4 0 0 1 4.8 4.8l-8.9 8.9a1.7 1.7 0 0 1-2.4-2.4l8.2-8.2"/>',
    escudo:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    personas:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    repetir:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    tarjeta:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    hito:'<path d="M4 22V4M4 4h12l-2 4 2 4H4"/>',
    mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/>',
    camara:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
    archivo:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    enlace:'<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    onda:'<path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h0"/>',
    banco:'<path d="m3 10 9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
    revisar:'<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    garantia:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    compartir:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'
  },
  ico(n){return`<svg viewBox="0 0 24 24" aria-hidden="true">${FX.ICO[n]||""}</svg>`},
  esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))},
  // sección plegable con fila de resumen; el cuerpo recibe nodos existentes con FX.mover
  seccion({id,ico,nombre,resumen="",indicador="",abierta=false}){const d=document.createElement("details");d.className="fx-sec";d.dataset.fx=id;if(abierta)d.open=true;
    d.innerHTML=`<summary>${FX.ico(ico)}<span class="fx-st"><span class="fx-sn">${FX.esc(nombre)}</span><span class="fx-sr">${FX.esc(resumen)}</span></span>${indicador}<span class="fx-chev">${FX.ico("chev")}</span></summary><div class="fx-cuerpo"></div>`;return d},
  // no repinta si el resumen no cambió: reescribirlo igual disparaba los observadores del formulario (y el de íconos),
  // que volvían a pedir el resumen → bucle de ~30 cambios por segundo con el editor quieto
  resumen(sec,txt,ind){if(!sec)return;const t0=txt||"",i0=ind||"";if(sec.dataset.fxr===t0&&sec.dataset.fxi===i0)return;sec.dataset.fxr=t0;sec.dataset.fxi=i0;const r=sec.querySelector(".fx-sr");if(r)r.textContent=txt||"";const v=sec.querySelector("summary>.fx-cnt,summary>.fx-dot");if(v)v.remove();if(ind)sec.querySelector(".fx-chev").insertAdjacentHTML("beforebegin",ind)},
  // mover sin clonar: conserva eventos, valores, foco y selección
  mover(nodos,destino){const a=document.activeElement,s=a&&"selectionStart" in a?[a.selectionStart,a.selectionEnd]:null;for(const n of nodos)if(n&&n.parentNode&&n!==destino&&!n.contains(destino)){n.dataset.fxMovido="1";destino.appendChild(n)}
    if(a&&document.activeElement!==a&&a.isConnected){a.focus({preventScroll:true});if(s)try{a.setSelectionRange(s[0],s[1])}catch(e){}}},
  // al intentar guardar: abre la sección cerrada que tenga un error y enfoca el campo (no reemplaza la validación original)
  abrirErrores(raiz,campos){for(const [el,msg] of campos){if(!el||!msg)continue;const sec=el.closest("details.fx-sec");if(sec){sec.open=true;sec.classList.add("fx-err")}const c=el.closest(".fx-campo");if(c){c.classList.add("fx-err");if(!c.querySelector(".fx-msg"))c.insertAdjacentHTML("beforeend",`<span class="fx-msg">${FX.esc(msg)}</span>`)}el.focus();return true}return false},
  // interruptor solo para pruebas: localStorage memphisFxOff=1 o ?fx=0 desactiva la capa en este dispositivo
  activa(){try{if(/[?&]fx=0\b/.test(location.search))return false;return localStorage.getItem("memphisFxOff")!=="1"}catch(e){return true}}
};
// comportamiento genérico: selectores segmentados (role=tablist) y ayudas ⓘ dentro de .fx
document.addEventListener("click",ev=>{const t=ev.target.closest(".fx [role=tab]");if(t){const g=t.closest("[role=tablist]");g.querySelectorAll("[role=tab]").forEach(b=>b.setAttribute("aria-selected",b===t?"true":"false"));
    const raiz=g.closest(".fx");if(raiz&&t.dataset.panel)raiz.querySelectorAll("[data-fx-panel]").forEach(p=>p.hidden=p.dataset.fxPanel!==t.dataset.panel);g.dispatchEvent(new CustomEvent("fx-tab",{detail:t.dataset.panel||t.textContent}));return}
  const i=ev.target.closest(".fx .fx-info[aria-controls]");if(i){const p=document.getElementById(i.getAttribute("aria-controls"));if(p){p.hidden=!p.hidden;i.setAttribute("aria-expanded",String(!p.hidden))}return}
  const b=ev.target.closest(".fx .fx-ib[aria-pressed]");if(b&&!b.dataset.fxPropio)b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true")});
// íconos declarativos: <i data-fx-ico="cal"></i> dentro de .fx
function fxIconos(r){(r||document).querySelectorAll(".fx [data-fx-ico]:not([data-fx-ok])").forEach(i=>{i.outerHTML=FX.ico(i.dataset.fxIco)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>fxIconos());else fxIconos();
