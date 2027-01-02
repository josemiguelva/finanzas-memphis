"use strict";
// ================================================================ ⚡ ATAJOS (ene 2027): comandos «/», hora en un toque, choques de horario,
// «Lo pagué» en vencimientos y barra de módulos centrada. Sin campos nuevos (el vencimiento usa su movId de siempre).

// ---------------------------------------------------------------- 1) comandos «/» en la entrada rápida (Inicio y ＋)
// /pago almuerzo 25 mil · /gasto … · /nota … · /evento … · /tarea … · /salud … · /libro … · /persona Ana llamó por lo del viaje
const SLASH={pago:"gasto",gasto:"gasto",nota:"nota",evento:"evento",cita:"evento",tarea:"tarea",salud:"salud",libro:"biblio",biblio:"biblio",persona:"persona"};
const SL={tipo:""};
function slashPersona(resto){const P=(S.fichas||[]).filter(f=>f.tipo==="persona").map(f=>[f.nombre,...(f.alias||[])].map(n=>[n,f.nombre])).flat().sort((a,b)=>b[0].length-a[0].length);
  const n=normK(resto);for(const [al,nom] of P){const k=normK(al);if(k&&(n===k||n.startsWith(k+" ")))return{nombre:nom,nota:resto.slice(al.length).trim()}}
  const w=resto.split(/\s+/);return{nombre:w[0]||"",nota:w.slice(1).join(" ")}}
function slashAplicar(){const q=$("#iq");if(!q)return;const v=q.value;if(!v.trim()){SL.tipo="";return}
  const m=v.match(/^\/([a-záéíóúñ]+)\s+/i);if(!m)return;const k=SLASH[normK(m[1])];if(!k)return;let resto=v.slice(m[0].length);
  if(k==="persona"){const p=slashPersona(resto);if(!p.nombre)return;resto=(p.nota||"nota")+" @["+p.nombre+"]";SL.tipo="nota"}else SL.tipo=k;
  q.value=resto;try{q.setSelectionRange(resto.length,resto.length)}catch(e){}}
window.addEventListener("load",()=>{
  const pv=window.previewI;if(typeof pv==="function")window.previewI=function(){try{slashAplicar();if(SL.tipo&&!INI.forzar)INI.forzar=SL.tipo}catch(e){}return pv.apply(this,arguments)};
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-ity]");if(b)SL.tipo=b.dataset.ity},true);
  // ayuda: al escribir «/» solo, muestra los comandos
  document.addEventListener("input",ev=>{if(ev.target.id!=="iq")return;const box=$("#iqP");if(box&&ev.target.value==="/")box.innerHTML='<span class="small muted">Comandos: <b>/pago</b> almuerzo 25 mil · <b>/nota</b> … · <b>/evento</b> reunión mañana 3 pm · <b>/tarea</b> … · <b>/salud</b> … · <b>/persona</b> Ana llamó · <b>/libro</b> …</span>'})});

// ---------------------------------------------------------------- 2) hora en un toque en los editores
// (formularios-mapas.js convierte los campos de hora en texto de 24 h y los marca con data-fx24)
function hhmm(min){min=((min%1440)+1440)%1440;return String(Math.floor(min/60)).padStart(2,"0")+":"+String(min%60).padStart(2,"0")}
const aMin=h=>{const m=/^(\d\d):(\d\d)/.exec(h||"");return m?+m[1]*60+ +m[2]:null};
function horaRapida(){const D=$("#dlg"),B=D&&D.querySelector("#dlgB");if(!B)return;const T=[...B.querySelectorAll('input[type="time"],input[data-fx24]')].filter(i=>i.offsetParent&&!i.disabled);if(!T.length||T[0].dataset.hr1)return;
  const ini=T[0],fin=T[1]&&T[1].closest(".fx-sec,details,form,#dlgB")===ini.closest(".fx-sec,details,form,#dlgB")?T[1]:null;ini.dataset.hr1="1";
  const pon=(i,v)=>{i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new Event("change",{bubbles:true}))};
  const d=document.createElement("div");d.className="horaR";d.setAttribute("aria-label","Hora rápida");
  d.innerHTML=["08:00","12:30","18:00"].map(h=>`<button type="button" data-hr="${h}">${h}</button>`).join("")+'<button type="button" data-hr="+60">+1 h</button>'+(fin?'<span class="sep">·</span><button type="button" data-du="30">30 min</button><button type="button" data-du="60">60 min</button>':"");
  d.querySelectorAll("[data-hr]").forEach(b=>b.onclick=()=>{const v=b.dataset.hr;if(v==="+60"){const a=aMin(ini.value);const n=new Date();pon(ini,hhmm(a==null?Math.ceil((n.getHours()*60+n.getMinutes())/30)*30+60:a+60))}else pon(ini,v);
    if(fin&&aMin(fin.value)!=null&&aMin(fin.value)<=aMin(ini.value))pon(fin,hhmm(aMin(ini.value)+60))});
  d.querySelectorAll("[data-du]").forEach(b=>b.onclick=()=>{let a=aMin(ini.value);if(a==null){const n=new Date();a=Math.ceil((n.getHours()*60+n.getMinutes())/30)*30;pon(ini,hhmm(a))}pon(fin,hhmm(a+ +b.dataset.du))});
  const ref=ini.closest(".row,.filters,label")||ini;ref.insertAdjacentElement("afterend",d)}
window.addEventListener("load",()=>{const dl=window.dlg;if(typeof dl==="function")window.dlg=function(){const r=dl.apply(this,arguments);setTimeout(()=>{try{horaRapida()}catch(e){}},120);return r}});

// ---------------------------------------------------------------- 3) choques de horario y días cargados (sin ocultar nada)
function choquesDia(f){let L=[];try{L=itemsRango(f,f)}catch(e){return{n:0,tot:0}}
  const I=L.filter(x=>x.hora&&x.k!=="m"&&x.k!=="v"&&x.k!=="r"&&!x.prev).map(x=>{const o=x.e||x.r||x.h||x.c||{};const a=aMin(x.hora),b=aMin(o.horaFin)||(a!=null?a+60:null);return a==null?null:{a,b:Math.max(b,a+15),x}}).filter(Boolean).sort((p,q)=>p.a-q.a);
  let n=0;for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length&&I[j].a<I[i].b;j++)n++;return{n,tot:I.length}}
function marcarChoques(){if(typeof MOD==="undefined"||MOD!=="dia"||!["semana","mes","dia"].includes(TD.vista))return;const V=$("#view");if(!V)return;
  const celdas=TD.vista==="dia"?[[V.querySelector(".card h2,.card"),TD.fecha]]:TD.vista==="semana"?[...V.querySelectorAll(".sd .sdh[data-ir]")].map(h=>[h,h.dataset.ir]):[...V.querySelectorAll(".md[data-ir]:not(.fuera)")].map(c=>[c,c.dataset.ir]);
  for(const [el,f] of celdas){if(!el||el.querySelector(".choq"))continue;const c=choquesDia(f);if(!c.n&&c.tot<6)continue;
    el.insertAdjacentHTML("beforeend",`<span class="choq" title="${c.n?c.n+" cruce"+(c.n>1?"s":"")+" de horario":""}${c.n&&c.tot>=6?" · ":""}${c.tot>=6?c.tot+" cosas con hora":""}">${c.n?"⚠️"+(TD.vista==="mes"?"":" "+c.n+" choque"+(c.n>1?"s":"")):""}${!c.n?"🔥":""}</span>`)}}
window.addEventListener("load",()=>{const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);try{marcarChoques();centrarModulo()}catch(e){console.warn(e)}return x}});

// ---------------------------------------------------------------- 4) vencimientos: «Lo pagué» crea el movimiento y revisa duplicados
function pagueVenc(v){if(!v)return;if(v.movId&&(S.mov||[]).some(m=>m.id===v.movId)){editar(v.movId);return}
  const ah=new Date().toISOString(),m={id:uid(),fecha:hoyISO(),cuenta:(S.cuentas||[])[0]||"Efectivo",desc:"",estab:v.comercio||"",concepto:v.titulo||"Pago",categoria:"",tipo:"Gasto débito",valor:+v.valor||0,origen:"manual",conciliacion:"",revisar:"",nota:"⏰ Pago de «"+(v.titulo||"")+"»",adjuntos:[],editado:ah};
  const unir=()=>{let top=m;if(typeof candidatosDup==="function"){const D=candidatosDup(m,new Set([m.id]),(S.mov||[]).filter(x=>x!==m));if(D.cons.length&&!D.dudosa){const x=D.cons[0].x;
      return dlg("⏰ ¿Ya estaba anotado?",`<p>Encontré un movimiento que parece este pago:</p><p><b>${esc(x.concepto||x.estab||x.desc)}</b> · ${esc(x.fecha)} · ${fmt(x.valor)} <span class="chip">${DUP_NOM[fuenteMov(x)]}</span></p>`,
        [["Anotar aparte","",()=>{cerrar();fin(m)}],["🔗 Usar ese","p",()=>{cerrar();S.mov=S.mov.filter(y=>y!==m);if(!(x.nota||"").includes(m.nota))x.nota=[x.nota,m.nota].filter(Boolean).join(" · ");x.editado=new Date().toISOString();fin(x)}]])}}fin(top)};
  const fin=mm=>{v.movId=mm.id;v.editado=new Date().toISOString();changed();render();aviso("✅ Pago anotado: "+fmt(mm.valor));setTimeout(()=>editar(mm.id),80)};
  if(!m.valor){const n=prompt("¿Cuánto pagaste por «"+(v.titulo||"")+"»?","");const val=typeof parseNum==="function"?parseNum(n||""):+n;if(!(val>0))return;m.valor=val}
  S.mov.push(m);unir()}
window.addEventListener("load",()=>{const av=window.accionesV;if(typeof av==="function")window.accionesV=function(v){const A=av.apply(this,arguments);try{if(v&&!/^Garant/i.test(v.tipo||""))A.splice(1,0,["✅",v.movId&&(S.mov||[]).some(m=>m.id===v.movId)?"Ver el pago":"Lo pagué (anotar el pago)",()=>pagueVenc(v)])}catch(e){}return A}});

// ---------------------------------------------------------------- 5) barra de módulos: el activo siempre a la vista + indicador de que hay más
function centrarModulo(){const M=$("#mods");if(!M||M.scrollWidth<=M.clientWidth+4){if(M)M.classList.remove("masIzq","masDer");return}
  const b=M.querySelector("button[data-mod].on,button[data-mod][aria-current]");if(b&&M.dataset.cent!==b.dataset.mod){M.dataset.cent=b.dataset.mod;const r=b.getBoundingClientRect(),R=M.getBoundingClientRect();
    if(r.left<R.left||r.right>R.right||Math.abs((r.left+r.right)/2-(R.left+R.right)/2)>R.width/3)M.scrollTo({left:M.scrollLeft+(r.left+r.width/2)-(R.left+R.width/2),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
  modsIndicador()}
function modsIndicador(){const M=$("#mods");if(!M)return;M.classList.toggle("masIzq",M.scrollLeft>6);M.classList.toggle("masDer",M.scrollLeft+M.clientWidth<M.scrollWidth-6)}
window.addEventListener("load",()=>{const M=$("#mods");if(M)M.addEventListener("scroll",modsIndicador,{passive:true});addEventListener("resize",()=>{const m=$("#mods");if(m)delete m.dataset.cent;centrarModulo()})});
