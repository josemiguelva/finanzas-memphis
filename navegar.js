"use strict";
// =====================================================================================================
// Memphis · ◀ ▶ NAVEGACIÓN PROPIA: «Atrás» (botón del navegador, del mouse, Alt+←, gesto del celular) se mueve dentro de
// Memphis: cierra la ventana abierta o vuelve a la vista anterior. En la primera vista pide tocar dos veces para salir.
// Al abrir de nuevo, vuelve a donde estabas (si la portada es «la última»).
// =====================================================================================================
const NAV={idx:0,max:0,restaurando:false,ign:0,salir:0,listo:false,ult:""};
function lugarNav(){if(typeof MOD==="undefined")return null;const L={m:MOD};
  if(MOD==="fin"&&typeof TAB!=="undefined")L.t=TAB;
  if(MOD==="dia"&&typeof TD!=="undefined")L.d={vista:TD.vista,fecha:TD.fecha};
  if(MOD==="sal"&&typeof TS!=="undefined")L.s={vista:TS.vista,circ:TS.circ,per:TS.per};
  if(MOD==="bib"&&typeof TB!=="undefined")L.b={vista:TB.vista,col:TB.col,etq:TB.etq,estado:TB.estado,lect:typeof BV!=="undefined"?BV.lect:""};
  if(MOD==="cur"&&typeof CUR!=="undefined")L.c={vista:CUR.vista,curso:CUR.curso,sub:CUR.sub,est:CUR.est};
  return L}
function ponerLugar(L){if(!L||!L.m)return;NAV.restaurando=true;try{
    if(L.t!=null&&typeof TAB!=="undefined"){TAB=L.t;document.querySelectorAll("#tabs button[data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===TAB))}
    if(L.d&&typeof TD!=="undefined")Object.assign(TD,{vista:L.d.vista||TD.vista,fecha:L.d.fecha??TD.fecha});
    if(L.s&&typeof TS!=="undefined")Object.assign(TS,{vista:L.s.vista||TS.vista,circ:L.s.circ||TS.circ,per:L.s.per??TS.per});
    if(L.b&&typeof TB!=="undefined"){Object.assign(TB,{vista:L.b.vista||TB.vista,col:L.b.col||"",etq:L.b.etq||"",estado:L.b.estado||""});if(typeof BV!=="undefined")BV.lect=L.b.lect||""}
    if(L.c&&typeof CUR!=="undefined")Object.assign(CUR,{vista:L.c.vista||CUR.vista,curso:L.c.curso||"",sub:L.c.sub||CUR.sub,est:L.c.est||""});
    if(MOD!==L.m&&typeof irModulo==="function")irModulo(L.m);else render();scrollTo(0,0)}finally{NAV.restaurando=false}}
const dlgAbierto=()=>{const d=$("#dlg");return!!(d&&d.open)};
function pintaNav(){const a=$("#navAtras"),b=$("#navAdel");if(a)a.disabled=NAV.idx<=1&&!dlgAbierto();if(b)b.disabled=NAV.idx>=NAV.max}
function registrarLugar(){if(!NAV.listo||NAV.restaurando||!S)return;const L=lugarNav();if(!L)return;const k=JSON.stringify(L);if(k===NAV.ult)return;NAV.ult=k;
  NAV.idx++;NAV.max=NAV.idx;history.pushState({memphis:L,i:NAV.idx},"",location.pathname);try{localStorage.setItem("memphisLugar",k)}catch(e){}pintaNav()}
window.addEventListener("popstate",ev=>{const st=ev.state;if(!st||!st.memphis)return;
  if(NAV.ign){NAV.ign--;NAV.idx=st.i||0;pintaNav();return}
  const ibaAtras=(st.i||0)<NAV.idx;NAV.idx=st.i||0;
  if(st.base){ // en la primera vista: una vez avisa, la segunda sale
    if(dlgAbierto()){cerrar();history.pushState({memphis:lugarNav(),i:1},"",location.pathname);NAV.idx=1;return}
    if(Date.now()-NAV.salir<2500){history.back();return}NAV.salir=Date.now();history.pushState({memphis:lugarNav(),i:1},"",location.pathname);NAV.idx=1;
    aviso("Para salir de Memphis, vuelve a tocar Atrás");pintaNav();return}
  if(ibaAtras&&dlgAbierto()){NAV.dlgPorAtras=true;cerrar();pintaNav();return}
  if(st.dlgDe){pintaNav();return} // la entrada de una ventana: no cambia la vista
  NAV.ult=JSON.stringify(st.memphis);ponerLugar(st.memphis);pintaNav()});
// Las ventanas (diálogos) también ocupan un paso: «Atrás» las cierra sin salir de la vista
function vigilarDialogo(){const d=$("#dlg");if(!d||d._nav)return;d._nav=true;
  new MutationObserver(()=>{if(!NAV.listo)return;if(d.open&&!d._paso){d._paso=true;if(history.state&&history.state.dlgDe){pintaNav();return}NAV.idx++;NAV.max=NAV.idx;history.pushState({memphis:lugarNav(),i:NAV.idx,dlgDe:1},"",location.pathname);pintaNav()}}).observe(d,{attributes:true,attributeFilter:["open"]});
  d.addEventListener("close",()=>{if(!d._paso)return;d._paso=false;if(NAV.dlgPorAtras){NAV.dlgPorAtras=false;pintaNav();return}
    setTimeout(()=>{if(!d.open&&history.state&&history.state.dlgDe){NAV.ign++;history.back()}pintaNav()},0)})}
window.addEventListener("load",()=>{
  // botones ◀ ▶ propios en el encabezado
  const h=document.querySelector("header h1");if(h&&!$("#navAtras"))h.insertAdjacentHTML("beforebegin",'<span class="navb"><button class="b s" id="navAtras" title="Atrás (Alt+←)" aria-label="Atrás" disabled>◀</button><button class="b s" id="navAdel" title="Adelante (Alt+→)" aria-label="Adelante" disabled>▶</button></span>');
  $("#navAtras").onclick=()=>history.back();$("#navAdel").onclick=()=>history.forward();
  vigilarDialogo();
  const rn=render;render=function(){if(!NAV.listo&&/[?&]ir=/.test(location.search))window.IR_INICIAL=location.search;const r=rn.apply(this,arguments);try{if(S&&!NAV.listo){NAV.listo=true;history.replaceState({memphis:lugarNav(),i:0,base:true},"",location.pathname);
        let L=null;try{L=JSON.parse(localStorage.getItem("memphisLugar")||"null")}catch(e){}const port=(()=>{try{return localStorage.getItem("memphisPortada")}catch(e){return""}})();
        NAV.idx=1;NAV.max=1;history.pushState({memphis:lugarNav(),i:1},"",location.pathname);NAV.ult=JSON.stringify(lugarNav());
        if(L&&!window.IR_INICIAL&&port!=="ini"&&L.m===MOD&&JSON.stringify(L)!==NAV.ult)setTimeout(()=>{ponerLugar(L);NAV.ult=JSON.stringify(lugarNav());history.replaceState({memphis:lugarNav(),i:1},"",location.pathname)},0)}
      else registrarLugar()}catch(e){}return r}});
