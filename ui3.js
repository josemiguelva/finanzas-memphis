"use strict";
// Memphis · 🧭 DISEÑO ADAPTABLE (v3): en celular, barra inferior fija (4 secciones + «Más») y encabezado de una fila;
// en tablet y computador, barra lateral. Sin zoom accidental. Los emojis se conservan.
const UI3={prim:4};
function clasificarMods(){const m=$("#mods");if(!m)return;const T=[...m.querySelectorAll("button[data-mod]")];
  // ocultos por el modo Trabajo/Personal: se miden sin la clase .sec
  T.forEach(b=>b.classList.remove("sec"));const V=T.filter(b=>!b.hidden&&getComputedStyle(b).display!=="none");
  const mas=$("#modsMas"),hay=V.length>UI3.prim+1;V.forEach((b,i)=>b.classList.toggle("sec",hay&&i>=UI3.prim));if(mas){mas.hidden=!hay;
    const act=V.find(b=>b.classList.contains("on"));const enMas=!!(act&&act.classList.contains("sec"));mas.classList.toggle("on",enMas);
    {const mi=mas.querySelector(".mi"),nv=enMas?((act.querySelector(".mi")||{}).innerHTML||"⋯"):(mas.dataset.ico||"⋯");if(mi.innerHTML!==nv)mi.innerHTML=nv}{const ml=mas.querySelector(".ml"),nv=enMas?(act.querySelector(".ml")||{}).textContent||"Más":"Más";if(ml.textContent!==nv)ml.textContent=nv}}}
function abrirMas(){const m=$("#mods");if(!m)return;let sh=$("#masSheet");if(sh){sh.remove();return}
  const L=[...m.querySelectorAll("button[data-mod].sec")];sh=document.createElement("div");sh.id="masSheet";
  sh.innerHTML=`<div class="msfondo"></div><div class="mspanel" role="menu"><div class="msgrid">${L.map(b=>`<button type="button" data-ir="${esc(b.dataset.mod)}" class="${b.classList.contains("on")?"on":""}"><span class="mi">${(b.querySelector(".mi")||{}).innerHTML||""}</span><span class="ml">${esc((b.querySelector(".ml")||{}).textContent||b.textContent)}</span></button>`).join("")}
    <button type="button" data-acc="tema"><span class="mi">🎨</span><span class="ml">Apariencia</span></button><button type="button" data-acc="aj"><span class="mi">⚙️</span><span class="ml">Ajustes</span></button></div></div>`;
  document.body.appendChild(sh);requestAnimationFrame(()=>sh.classList.add("on"));
  const cerrarS=()=>{sh.classList.remove("on");setTimeout(()=>sh.remove(),180)};
  sh.onclick=ev=>{const b=ev.target.closest("button");if(!b){cerrarS();return}cerrarS();if(b.dataset.ir)irModulo(b.dataset.ir);else if(b.dataset.acc==="tema"){const t=$("#btnTema");if(t)t.click()}else if(b.dataset.acc==="aj"){const a=$("#btnAj");if(a)a.click()}}}
function prepararNav(){const m=$("#mods");if(!m)return;if(m.parentElement!==document.body){document.body.insertBefore(m,document.body.firstChild)}m.classList.add("navx");
  if(!m.querySelector(".sbrand"))m.insertAdjacentHTML("afterbegin",'<div class="sbrand">Memphis</div>');
  let mas=$("#modsMas");if(!mas){m.insertAdjacentHTML("beforeend",'<button id="modsMas" type="button" aria-label="Más secciones"><span class="mi">⋯</span><span class="ml">Más</span></button>');mas=$("#modsMas");mas.addEventListener("click",ev=>{ev.stopPropagation();abrirMas()})}
  if(m.lastElementChild!==mas)m.appendChild(mas);clasificarMods()}
// estado de guardado como punto de color (el texto queda en el título y se muestra al tocarlo)
function puntoSt(){const st=$("#st");if(!st)return;const t=st.textContent.trim();st.title=t;st.dataset.e=/error|no se|falla|sin conexi|❌|⚠/i.test(t)?"bad":/guardando|sincronizando|subiendo|…$/i.test(t)?"warn":"ok"}
window.addEventListener("load",()=>{
  document.body.classList.add("ui3");
  setTimeout(()=>{prepararNav();puntoSt()},0);
  const m=$("#mods");if(m)new MutationObserver(()=>{clearTimeout(UI3.t);UI3.t=setTimeout(()=>{prepararNav()},30)}).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"]});
  new MutationObserver(()=>clasificarMods()).observe(document.body,{attributes:true,attributeFilter:["data-modo","data-mod"]});
  const st=$("#st");if(st){new MutationObserver(puntoSt).observe(st,{childList:true,characterData:true,subtree:true});st.addEventListener("click",()=>{if(innerWidth<768&&st.textContent.trim())aviso(st.textContent.trim())})}
  addEventListener("resize",()=>clasificarMods());
  // el doble toque no amplía; el pellizco tampoco (meta viewport). Si un navegador lo ignora, se anula el gesto
  document.addEventListener("gesturestart",ev=>ev.preventDefault(),{passive:false});
});
// Etapa 2: la ayuda de «¿Qué pasó…?» y del Diario queda plegada en una línea en el celular
function marcarAyudas(){[["#iq","#iqP"],["#qc","#qcP"]].forEach(([i,p])=>{const e=$(p),inp=$(i);if(!e)return;const vacio=!inp||!inp.value.trim();e.classList.toggle("ayudaP",vacio&&!(typeof INI!=="undefined"&&INI.busca&&p==="#iqP"));if(!vacio)e.classList.remove("abierta")})}
window.addEventListener("load",()=>{
  const v=$("#view");if(v)new MutationObserver(()=>{clearTimeout(UI3.a);UI3.a=setTimeout(marcarAyudas,20)}).observe(v,{childList:true,subtree:true});
  document.addEventListener("input",ev=>{if(ev.target&&(ev.target.id==="iq"||ev.target.id==="qc"))setTimeout(marcarAyudas,0)});
  document.addEventListener("click",ev=>{const a=ev.target.closest&&ev.target.closest(".ayudaP");if(a)a.classList.toggle("abierta")});
});
