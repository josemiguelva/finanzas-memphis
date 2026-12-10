"use strict";
// Memphis · 🧭 DISEÑO ADAPTABLE (v3): en celular, barra inferior fija (4 secciones + «Más») y encabezado de una fila;
// en tablet y computador, barra lateral. Sin zoom accidental. Los emojis se conservan.
const UI3={prim:4};
function clasificarMods(){const m=$("#mods");if(!m)return;const T=[...m.querySelectorAll("button[data-mod]")];
  // ocultos por el modo Trabajo/Personal: se miden sin la clase .sec
  T.forEach(b=>b.classList.remove("sec"));const V=T.filter(b=>!b.hidden&&getComputedStyle(b).display!=="none");
  const mas=$("#modsMas"),hay=V.length>UI3.prim+1;V.forEach((b,i)=>b.classList.toggle("sec",hay&&i>=UI3.prim));if(mas){mas.hidden=!hay;
    const act=V.find(b=>b.classList.contains("on"));const enMas=!!(act&&act.classList.contains("sec"));mas.classList.toggle("on",enMas);
    mas.querySelector(".mi").textContent=enMas?(act.querySelector(".mi")||{}).textContent||"⋯":"⋯";mas.querySelector(".ml").textContent=enMas?(act.querySelector(".ml")||{}).textContent||"Más":"Más"}}
function abrirMas(){const m=$("#mods");if(!m)return;let sh=$("#masSheet");if(sh){sh.remove();return}
  const L=[...m.querySelectorAll("button[data-mod].sec")];sh=document.createElement("div");sh.id="masSheet";
  sh.innerHTML=`<div class="msfondo"></div><div class="mspanel" role="menu"><div class="msgrid">${L.map(b=>`<button type="button" data-ir="${esc(b.dataset.mod)}" class="${b.classList.contains("on")?"on":""}"><span class="mi">${esc((b.querySelector(".mi")||{}).textContent||"")}</span><span class="ml">${esc((b.querySelector(".ml")||{}).textContent||b.textContent)}</span></button>`).join("")}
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
