"use strict";
// Memphis · barra 3: (1) barra de contexto sobre el teclado del celular en las cajas de captura de Inicio y del Diario;
// (2) más formatos en la barra de escritura (cursiva, tachado, enlace) y barra configurable;
// (3) códigos de contexto que entiende la caja («salud:», «pago:», «evento:», «avisar 1 h antes»…);
// (4) botón ⌨ arriba con todos los atajos y códigos. En el PC (pantalla ancha) no aparece ninguna barra.

// ---------- (3) códigos de contexto en la caja de Inicio ----------
const PREF_TIPO=[[/^\s*(salud|enfermedad|s[ií]ntoma)\s*:\s*/i,"salud"],[/^\s*(pago|gasto|pagu[eé])\s*:\s*/i,"gasto"],[/^\s*(evento|cita|reuni[oó]n)\s*:\s*/i,"evento"]];
const RX_ALARMA=/[,;]?\s*\b(?:con\s+)?(?:avisar(?:me)?|alarma|av[ií]same)\s+(\d+)\s*(min(?:utos?)?|m|h|horas?|d[ií]as?|d)\s+antes\b/i;
function minAlarma(t){const m=String(t||"").match(RX_ALARMA);if(!m)return null;const n=+m[1],u=m[2].toLowerCase();return{min:/^h/.test(u)?n*60:/^d/.test(u)?n*1440:n,txt:m[0]}}
// ---------- (1) barra de contexto ----------
const CTX_BTN=[["📅","fecha","Fecha","Fecha"],["🕑","hora","Hora","Hora"],["⏱","durac","Inicio y fin","De–a"],["🔔","alarma","Alarma","Alarma"],["☑️","p:tarea: ","Tarea","Tarea"],["🩺","p:salud: ","Salud","Salud"],["💸","p:pago: ","Pago","Pago"],
  ["🎯","proy","Proyecto","Proyecto"],["🏫","p:cole ","Colegio","Colegio"],["🏡","p:hogar: ","Hogar / familia","Hogar"],["🌳","p:paseo: ","Salida o paseo","Salida"],["💼","tag:Trabajo","Trabajo","Trabajo"],["@","sym:@","Persona o algo","Ligar"],["#","sym:#","Tema","Tema"],["/","sym:/","Comandos","Más"]];
const CTX_QC=["fecha","hora","durac","alarma","sym:@","sym:#","sym:/"];
const RX_PREF=/^\s*(tarea|pendiente|salud|enfermedad|pago|gasto|evento|cita|hogar|paseo|salida|nota)\s*:\s*|^\s*cole(gio)?\s+/i;
const MESES3=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
function ponerTxt(el,v){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));try{el.focus();el.setSelectionRange(v.length,v.length)}catch(e){}}
function alFinal(el,txt){const v=el.value.replace(/\s+$/,"");ponerTxt(el,(v?v+" ":"")+txt+" ")}
function conPrefijo(el,p){ponerTxt(el,p+el.value.replace(RX_PREF,""))}
function cerrarPop(){const p=$("#kbPop");if(p)p.remove()}
function popCtx(el,html,bind){cerrarPop();const b=$("#kbCtx");const p=document.createElement("div");p.id="kbPop";p.innerHTML=html;document.body.appendChild(p);
  const r=b?b.getBoundingClientRect():{top:innerHeight};p.style.bottom=(innerHeight-r.top+6)+"px";bind(p);p.addEventListener("mousedown",ev=>{if(!ev.target.closest("input,select"))ev.preventDefault()})}
function accionCtx(el,k){
  if(k.startsWith("p:"))return conPrefijo(el,k.slice(2));
  if(k.startsWith("tag:"))return alFinal(el,"#["+k.slice(4)+"]");
  if(k.startsWith("sym:")){const s=k.slice(4);el.focus();if(s==="@"&&typeof arrobaSel==="function"&&arrobaSel(el))return;insertar(el,(el.selectionStart&&!/\s$/.test(el.value.slice(0,el.selectionStart))?" ":"")+s);evaluarAt(el);return}
  if(k==="fecha"){const h=hoyISO(),dw=(dDe(h).getDay()+6)%7,op=[["Hoy",h],["Mañana",masDias(h,1)],["Pasado mañana",masDias(h,2)],["El lunes",masDias(h,7-dw)],["El sábado",masDias(h,(5-dw+7)%7||7)]];
    const pon=v=>{const d=dDe(v);alFinal(el,`el ${d.getDate()} de ${MESES3[d.getMonth()]}${v.slice(0,4)!==h.slice(0,4)?" de "+v.slice(0,4):""}`);cerrarPop()};
    return popCtx(el,`<div class="small"><b>📅 ¿Qué día?</b></div><div class="filters">${op.map(([l,v])=>`<button class="b s" data-kf="${v}">${l}</button>`).join("")}</div><div class="filters"><input type="date" id="kpD" value="${h}"><button class="b s p" id="kpDok">Poner</button></div>`,
      p=>{p.querySelectorAll("[data-kf]").forEach(b=>b.onclick=()=>pon(b.dataset.kf));p.querySelector("#kpDok").onclick=()=>{const v=p.querySelector("#kpD").value;if(v)pon(v)}})}
  if(k==="hora"){const ah=hmDe(new Date()),pon=v=>{alFinal(el,"a las "+v);cerrarPop()};
    return popCtx(el,`<div class="small"><b>🕑 ¿A qué hora?</b></div><div class="filters">${[["Ahora",ah],["07:00","07:00"],["10:00","10:00"],["12:00","12:00"],["15:00","15:00"],["18:00","18:00"],["20:00","20:00"]].map(([l,v])=>`<button class="b s" data-kh="${v}">${l}</button>`).join("")}</div><div class="filters"><input type="time" id="kpH" value="${ah}"><button class="b s p" id="kpHok">Poner</button></div>`,
      p=>{p.querySelectorAll("[data-kh]").forEach(b=>b.onclick=()=>pon(b.dataset.kh));p.querySelector("#kpHok").onclick=()=>{const v=p.querySelector("#kpH").value;if(v)pon(v)}})}
  if(k==="durac")return popCtx(el,`<div class="small"><b>Inicio y fin</b></div><div class="filters"><input type="time" id="kpI" value="09:00"> a <input type="time" id="kpF" value="10:00"><button class="b s p" id="kpOk">Poner</button></div>`,p=>{p.querySelector("#kpOk").onclick=()=>{alFinal(el,`de ${p.querySelector("#kpI").value} a ${p.querySelector("#kpF").value}`);cerrarPop()}});
  if(k==="alarma")return popCtx(el,`<div class="small"><b>🔔 Avisarme</b></div><div class="filters">${[["0 min","a la hora"],["15 min","15 min antes"],["30 min","30 min antes"],["1 h","1 h antes"],["3 h","3 h antes"],["1 día","1 día antes"]].map(([v,l])=>`<button class="b s" data-ka="${v}">${l}</button>`).join("")}</div>`,
    p=>p.querySelectorAll("[data-ka]").forEach(b=>b.onclick=()=>{el.value=el.value.replace(RX_ALARMA,"");alFinal(el,`avisar ${b.dataset.ka.replace("día","dia")} antes`);cerrarPop()}));
  if(k==="proy"){const P=(S.proy||[]).filter(p=>!["terminado","cancelado"].includes(p.estado));if(!P.length){aviso("No tienes proyectos activos");return}
    return popCtx(el,`<div class="small"><b>🎯 ¿De qué proyecto?</b></div><div class="filters">${P.slice(0,20).map(p=>`<button class="b s" data-kp="${esc(p.id)}">${esc(nomP(p))}</button>`).join("")}</div>`,
      p=>p.querySelectorAll("[data-kp]").forEach(b=>b.onclick=()=>{const x=P.find(q=>q.id===b.dataset.kp);alFinal(el,"proyecto "+nomP(x));cerrarPop()}))}}
function ponerBarraCtx(el){if(innerWidth>=760||!el||!["iq","qc"].includes(el.id))return;let b=$("#kbCtx");if(!b){b=document.createElement("div");b.id="kbCtx";document.body.appendChild(b)}
  const L=el.id==="qc"?CTX_BTN.filter(x=>CTX_QC.includes(x[1])):CTX_BTN;
  b.innerHTML=L.map(([i,k,t,c])=>`<button type="button" data-kc="${esc(k)}" title="${esc(t)}"><span>${i}</span><small>${esc(c)}</small></button>`).join("");
  const pos=()=>{const vv=window.visualViewport;b.style.bottom=(vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0)+"px"};pos();if(window.visualViewport){visualViewport.addEventListener("resize",pos);visualViewport.addEventListener("scroll",pos)}
  b.querySelectorAll("[data-kc]").forEach(x=>x.onmousedown=ev=>{ev.preventDefault();accionCtx(el,x.dataset.kc)});document.body.classList.add("conKbCtx")}
function quitarBarraCtx(){const b=$("#kbCtx");if(b)b.remove();cerrarPop();document.body.classList.remove("conKbCtx")}
document.addEventListener("focusin",ev=>{const t=ev.target;if(t&&(t.id==="iq"||t.id==="qc"))ponerBarraCtx(t)});
document.addEventListener("focusout",ev=>{const t=ev.target;if(t&&(t.id==="iq"||t.id==="qc"))setTimeout(()=>{const a=document.activeElement;if(!a||!(a.id==="iq"||a.id==="qc")&&!(a.closest&&a.closest("#kbPop")))quitarBarraCtx()},250)});

// ---------- (2) barra de escritura: más formatos y configurable ----------
const KB_EXTRA=[["cursiva","𝘐","Cursiva","*","envolver"],["tachado","S̶","Tachado","~~","envolver"],["enlace","🔗","Insertar enlace","","enlace"]];
const KB_TODOS=[["B","negrita","Negrita"],["𝘐","cursiva","Cursiva"],["S̶","tachado","Tachado"],["▮","resaltar","Resaltar"],["☐","tarea","Tarea"],["•","lista","Lista"],["H","titulo","Título"],["🔗","enlace","Enlace"],["@","@","Ligar (@)"],["#","#","Tema (#)"],["⏰","recordar","Recordatorio"],["📷","foto","Foto"],["📎","archivo","Archivo"],["🎙","audio","Audio"],["/","/","Comandos (/)"]];
const KB_DEF=["negrita","cursiva","resaltar","tarea","enlace","@","#","recordar","foto","archivo","/"];
function kbElegidos(){let L=null;try{L=JSON.parse(localStorage.getItem("memphisKB")||"null")}catch(e){}return Array.isArray(L)&&L.length?L:KB_DEF}
function aplicarKB(){if(typeof KB==="undefined")return;const sel=kbElegidos();KB.length=0;for(const k of sel){const x=KB_TODOS.find(y=>y[1]===k);if(x)KB.push([x[0],x[1]])}}
function cfgKBHtml(){const sel=kbElegidos();return`<label>Barra sobre el teclado (celular)</label><p class="small muted" style="margin:0 0 4px">Elige los botones; salen en este orden. El resto queda en <b>/</b>.</p><div class="opc" id="apKB">${KB_TODOS.map(([i,k,t])=>`<button type="button" class="fchip ${sel.includes(k)?"on":"off"}" data-kbk="${esc(k)}">${esc(i)} ${esc(t)}</button>`).join("")}</div>`}

// ---------- (4) todos los atajos ----------
function verTodosAtajos(){const f=(k,d)=>`<tr><td><code>${k}</code></td><td>${d}</td></tr>`,pc=innerWidth>=760;
  const atk=typeof ATK!=="undefined"?Object.entries(ATK).filter(([k])=>k!=="k").map(([k,a])=>f(k.toUpperCase(),a[0]+" "+a[1])).join(""):"";
  const cap=`<table class="tabla-c atay">${f("texto sin más","📓 Nota del día, con la hora de ahora")}${f("tarea: …  ·  - [ ] …","☑️ Tarea (con fecha queda en la agenda)")}${f("salud: …","🩺 Salud (síntoma, cita, medicamento)")}${f("pago: …  ·  gasté 20 lucas en…","💸 Gasto")}
    ${f("evento: …","📅 Evento")}${f("hogar: …","🏡 Actividad de Hogar / familia")}${f("paseo: …","🌳 Salida o paseo")}${f("cole Maxi no fue, fiebre","🏫 Asistencia del colegio")}${f("… proyecto VIGÍA","🎯 Liga al proyecto")}${f("#[Trabajo]","💼 Tema Trabajo")}
    ${f("ayer en la tarde · mañana a las 3 pm","Fecha y hora (en la tarde queda como franja)")}${f("el 12 de diciembre","Fecha")}${f("de 14:00 a 16:00","Hora de inicio y de fin")}${f("avisar 1 h antes","🔔 Alarma (15 min, 30 min, 1 h, 1 día…)")}${f("recordarme el viernes","⏰ Recordatorio")}${f("@persona · #tema","Ligar a personas y temas")}</table>`;
  const esc2=`<table class="tabla-c atay">${f("@","Ligar persona, lugar, proyecto, actividad o libro")}${f("#","Tema o etiqueta: #tesis, #[Plan de clase]")}${f("/","Menú de comandos (formatos, foto, archivo, audio, plantilla, fecha…)")}${f("[ ]","Casilla de tarea al inicio de la línea")}
    ${f("**texto**","<b>Negrita</b>")}${f("*texto*","<i>Cursiva</i>")}${f("~~texto~~","<s>Tachado</s>")}${f("==texto==","<mark>Resaltado</mark>")}${f("{verde:texto}","Resaltado de color")}${f("[texto](https://…)","Enlace con nombre")}${f("## · ###","Título · subtítulo")}${f("> texto","Cita")}${f("---","Separador")}</table>`;
  const tg=`<table class="tabla-c atay">${f("texto sencillo","Va directo al Diario (se puede apagar en Ajustes › Otros)")}${f("diario: … · d: …","Siempre al Diario")}${f("cole … · hogar: … · paseo: …","Colegio, Hogar, salida")}${f("fotos, PDF, enlaces","Llegan a la Bandeja 📥 para elegir destino")}</table>`;
  const tec=`<table class="tabla-c atay">${f("Ctrl+K","✍️ Anotar en Inicio")}${f("Ctrl+F · /","🔎 Buscar en todo")}${atk}${f("1 … 7","Ir a cada sección")}${f("Ctrl+Enter · Ctrl+S","Guardar el formulario abierto")}${f("Esc","Cerrar")}${f("?","Esta ayuda")}</table>`;
  const html=`<p class="small muted">En el celular, al tocar la caja de captura sale una barra sobre el teclado que escribe estos códigos por ti.</p>
    <details open><summary><b>✍️ Caja «¿Qué pasó o qué tienes que hacer?»</b></summary>${cap}</details>
    <details ${pc?"":"open"}><summary><b>📝 Al escribir notas</b></summary>${esc2}</details>
    <details><summary><b>✈️ Telegram</b></summary>${tg}</details>
    <details ${pc?"open":""}><summary><b>⌨ Teclado del computador</b></summary><p class="small">Las letras solas funcionan cuando no estás escribiendo en un campo.</p>${tec}</details>`;
  if($("#dlg").open){let d=$("#ayAt");if(!d){d=document.createElement("dialog");d.id="ayAt";document.body.appendChild(d)}d.innerHTML=`<div class="hd">⌨ Atajos y códigos</div><div class="bd">${html}</div><div class="ft"><button class="b p" id="ayAtC">Entendido</button></div>`;d.showModal();$("#ayAtC").onclick=()=>d.close()}
  else dlg("⌨ Atajos y códigos",html,[["Entendido","p",cerrar]])}

window.addEventListener("load",()=>{
  // formatos nuevos en «/» y en la barra
  if(typeof CMD!=="undefined"){const i=CMD.findIndex(c=>c[0]==="resaltar");for(const c of KB_EXTRA.slice().reverse())if(!CMD.some(x=>x[0]===c[0]))CMD.splice(i+1,0,c)}
  aplicarKB();
  const eA=window.elegirAt;if(typeof eA==="function")window.elegirAt=function(i){const x=AT.items&&AT.items[i],el=AT.el;
    const conSel=el&&el.selectionEnd>el.selectionStart&&AT.ini===el.selectionStart; // desde la barra con texto seleccionado
    if(x&&x.cmd&&x.cmd[4]==="envolver"&&conSel){cerrarAt();envolverSel(el,x.cmd[3],x.cmd[3],"texto");return}
    if(x&&x.cmd&&x.cmd[4]==="enlace"&&el){let s=el.selectionStart,e=el.selectionEnd;if(!conSel){reemplazarToken(el,"");s=e=el.selectionStart}cerrarAt();const sel=el.value.slice(s,e);
      const u=(prompt("Pega el enlace (https://…)","https://")||"").trim();if(!/^https?:\/\/\S+$/.test(u)){el.focus();return}const t=sel||(prompt("Texto que se verá","")||"").trim()||u;
      el.value=el.value.slice(0,s)+`[${t}](${u})`+el.value.slice(e);el.setSelectionRange(s+t.length+u.length+4,s+t.length+u.length+4);el.dispatchEvent(new Event("input",{bubbles:true}));el.focus();return}
    return eA.apply(this,arguments)};
  window.ayudaAtajos=verTodosAtajos;window.ayudaTeclado=verTodosAtajos;
  // caja de Inicio: prefijos que fuerzan el tipo
  const it=window.interpretar;if(typeof it==="function")window.interpretar=function(t){t=String(t||"");const al=minAlarma(t);if(al)t=t.replace(al.txt," ").replace(/\s+/g," ").trim();
    if(!INI.forzar)for(const [rx,tipo] of PREF_TIPO)if(rx.test(t)){INI.forzar=tipo;try{const o=it.call(this,t.replace(rx,""));if(o){o.t=t;if(al)o.alerta=al.min}return o}finally{INI.forzar=""}}
    const o=it.call(this,t);if(o&&al)o.alerta=al.min;return o};
  // alarma: lo que se cree al guardar recibe el aviso
  const conAlarma=(fn,idIn)=>function(){const inp=$("#"+idIn),al=inp?minAlarma(inp.value):null;if(!al)return fn.apply(this,arguments);
    const antes=new Set([...(S.diario||[]).map(x=>x.id),...(S.hogar||[]).map(x=>x.id)]);inp.value=inp.value.replace(al.txt," ").replace(/\s+/g," ").trim();
    const r=fn.apply(this,arguments);const marcar=()=>{let n=0;for(const e of S.diario||[])if(!antes.has(e.id)){e.alertas=[al.min];n++}for(const h of S.hogar||[])if(!antes.has(h.id)){h.avisoMin=al.min;n++}if(n)changed()};marcar();setTimeout(marcar,600);return r};
  if(typeof window.guardarI==="function")window.guardarI=conAlarma(window.guardarI,"iq");
  if(typeof window.guardarQC==="function")window.guardarQC=conAlarma(window.guardarQC,"qc");
  // botón ⌨ arriba
  const h=$("header");if(h&&!$("#btnAtajos")){const ref=$("#btnBuscar")||$("#btnLock");const b=document.createElement("button");b.className="b";b.id="btnAtajos";b.type="button";b.title="Atajos y códigos (?)";b.textContent="⌨";b.onclick=verTodosAtajos;h.insertBefore(b,ref)}
  // Apariencia: elegir botones de la barra
  const ap=window.apariencia;if(typeof ap==="function"){window.apariencia=function(){const r=ap.apply(this,arguments);const box=$("#dlgB .aparien");if(box&&!$("#apKB")){box.insertAdjacentHTML("beforeend",cfgKBHtml());
      box.querySelectorAll("[data-kbk]").forEach(b=>b.onclick=()=>{b.classList.toggle("on");b.classList.toggle("off");const L=[...box.querySelectorAll("[data-kbk].on")].map(x=>x.dataset.kbk);try{localStorage.setItem("memphisKB",JSON.stringify(L))}catch(e){}aplicarKB()})}return r};
    const bt=$("#btnTema");if(bt)bt.onclick=()=>apariencia()}
});
