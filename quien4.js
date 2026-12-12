"use strict";
// Memphis · 👥 Hogar: «¿Quién lo hace?» y «Personas relacionadas» en un solo selector.
// Un toque: «con» (involucrada); dos toques: «hace» (responsable, 👤); tres: se quita.
// Se guarda igual que antes: «hace» → responsables (resp) y «con» → personas relacionadas.

const QH={st:new Map(),orden:[],lej:new Set()};
function claveQ(n){return typeof claveF==="function"?claveF(n):String(n).toLowerCase().trim()}
function pintarQH(){const box=$("#qhChips");if(!box)return;
  box.innerHTML=QH.orden.map(n=>{const s=QH.st.get(n)||0;return`<button type="button" class="fchip qh s${s} ${QH.lej.has(n)&&!s?"lej":""}" data-qh="${esc(n)}" aria-pressed="${s?"true":"false"}">${s===2?'<span class="qhh">👤</span>':""}${typeof avatarN==="function"?avatarN(n,18)+" ":""}${esc(n)}</button>`}).join("")+`<button type="button" class="fchip qhmas" id="qhOtra">＋ Otra persona</button>`;
  const hace=QH.orden.filter(n=>QH.st.get(n)===2),con=QH.orden.filter(n=>QH.st.get(n)===1);
  $("#qhRes").innerHTML=hace.length||con.length?`${hace.length?`<b>👤 Hace:</b> ${esc(hace.join(", "))}`:""}${hace.length&&con.length?" · ":""}${con.length?`<b>Con:</b> ${esc(con.join(", "))}`:""}`:"Nadie marcado";
  box.querySelectorAll("[data-qh]").forEach(b=>b.onclick=()=>{const n=b.dataset.qh;QH.st.set(n,((QH.st.get(n)||0)+1)%3);volcarQH();pintarQH()});
  $("#qhOtra").onclick=()=>{const v=(prompt("Nombre de la persona")||"").trim();if(!v)return;const k=claveQ(v),ya=QH.orden.find(n=>claveQ(n)===k);const n=ya||v;if(!ya)QH.orden.push(n);QH.st.set(n,Math.max(1,QH.st.get(n)||0));volcarQH();pintarQH()}}
// pasa el estado a los campos que lee el guardado (#hoResp y #hoPer)
function volcarQH(){const r=$("#hoResp"),p=$("#hoPer");if(!r||!p)return;const hace=QH.orden.filter(n=>QH.st.get(n)===2),con=QH.orden.filter(n=>QH.st.get(n)===1);
  for(const i of r.querySelectorAll("input"))i.checked=hace.includes(i.value);
  for(const n of hace)if(![...r.querySelectorAll("input")].some(i=>i.value===n))r.insertAdjacentHTML("beforeend",`<input type="checkbox" value="${esc(n)}" checked hidden>`);
  p.value=con.join(", ");p.dispatchEvent(new Event("change",{bubbles:true}))}
function unirQuienHo(){const r=$("#hoResp"),p=$("#hoPer");if(!r||!p||$("#qhBox"))return;
  const resp=leerChips("hoResp"),per=String(p.value||"").split(",").map(s=>s.trim()).filter(Boolean);
  const F=typeof familiaHo==="function"?familiaHo():{c:[],l:[]};QH.st=new Map();QH.orden=[];QH.lej=new Set(F.l||[]);
  const add=n=>{if(!n)return null;const k=claveQ(n),ya=QH.orden.find(x=>claveQ(x)===k);if(ya)return ya;QH.orden.push(n);return n};
  for(const n of [...(F.c||[]),...(F.l||[])])add(n);
  for(const n of per){const m=add(n);if(m)QH.st.set(m,1)}for(const n of resp){const m=add(n);if(m)QH.st.set(m,2)}
  // esconde los dos bloques de antes
  const labR=[...document.querySelectorAll("#dlgB label")].find(l=>/Quién lo hace/.test(l.textContent));if(labR)labR.hidden=true;r.hidden=true;
  const fam=document.querySelector("#dlgB .famsel");const blo=fam?fam.closest("div:not(.famsel)"):null;if(blo&&blo!==$("#dlgB"))blo.hidden=true;else if(fam)fam.hidden=true;
  const ancla=labR||r;ancla.insertAdjacentHTML("beforebegin",`<div id="qhBox"><label style="margin-bottom:2px">Personas</label><div class="small muted qhayuda">Un toque: <b>con</b> · dos: <b>👤 hace</b> · tres: quitar</div><div class="opc qhfila" id="qhChips"></div><div class="small qhres" id="qhRes"></div></div>`);
  pintarQH();volcarQH()}

window.addEventListener("load",()=>{
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(){const r=eh.apply(this,arguments);try{unirQuienHo()}catch(e){console.warn(e)}return r};
});
