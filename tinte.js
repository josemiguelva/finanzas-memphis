// Tinte de fondo por módulo: el color de cada sección (Finanzas azul, Salud verde…) se ve muy leve en el fondo.
// Se controla en 🎨 Apariencia con muestras en miniatura. Se guarda solo en este dispositivo (localStorage memphisTinte).
const TN_NIV=[["0","Sin color"],["1","Muy leve"],["2","Leve"],["3","Notorio"]],TN_P={"0":"0%","1":"4%","2":"8%","3":"13%"};
function tnLeer(){try{const v=localStorage.getItem("memphisTinte");return v in TN_P?v:"1"}catch(e){return"1"}}
const TN_MODS=[["ini","Inicio"],["fin","Finanzas"],["dia","Diario"],["sal","Salud"],["bib","Biblioteca"],["hog","Hogar"],["via","Viajes"],["proy","Proyectos"],["cur","Cursos"]];
function tnMods(){try{const o=JSON.parse(localStorage.getItem("memphisTinteMod")||"{}"),r={};TN_MODS.forEach(([k])=>{if(o[k] in TN_P)r[k]=o[k]});return r}catch(e){return{}}}
function tnCard(){try{return localStorage.getItem("memphisTinteCard")!=="0"}catch(e){return true}}
function tnPoner(v){const r=document.documentElement,M=tnMods(),algun=Object.values(M).some(x=>x!=="0");
  if(v==="0"&&!algun)delete r.dataset.tinte;else r.dataset.tinte=v;
  // intensidad propia por módulo: una regla por módulo sobre body (gana a la general de :root)
  let st=document.getElementById("tnModCss");if(!st){st=document.createElement("style");st.id="tnModCss";document.head.appendChild(st)}
  st.textContent=Object.entries(M).map(([k,n])=>`body[data-mod="${k}"]{--tinte:${TN_P[n]}}`).join("\n");if(tnCard())r.dataset.tcard="";else delete r.dataset.tcard}
tnPoner(tnLeer());
function tnPanel(){const box=$("#dlgB .aparien");if(!box||$("#tnBox"))return;const v=tnLeer();
  const M=[["fin","Finanzas"],["dia","Diario"],["sal","Salud"],["bib","Biblioteca"],["hog","Hogar"],["via","Viajes"],["proy","Proyectos"],["cur","Cursos"]];
  const pinta=n=>M.map(([k,l])=>`<div class="tn-m" style="--c:var(--mc-${k});--tp:${TN_P[n]};${tnCard()?`--tc:color-mix(in srgb,var(--mc-${k}) calc(${TN_P[n]} * .55),var(--card))`:""}"><b><i></i>${l}</b><span></span><span></span></div>`).join("");
  const ref=box.querySelector("p.small.muted:last-of-type");
  const h=`<div id="tnBox"><label>Color de fondo de cada módulo</label><div class="tn-opc">${TN_NIV.map(([k,l])=>`<button type="button" class="b ${k===v?"p":""}" data-tn="${k}">${l}</button>`).join("")}</div>
    <label class="tn-chk"><input type="checkbox" id="tnCard" ${tnCard()?"checked":""}> Tarjetas con un toque del color (en vez de blanco puro)</label><div class="tn-prev" id="tnPrev">${pinta(v)}</div>
    <details class="am-det" id="tnModDet" ${Object.keys(tnMods()).length?"open":""}><summary>Intensidad por módulo</summary>${TN_MODS.map(([k,l])=>`<div class="am-fila"><span>${l}</span><select data-tnm="${k}"><option value="">Igual que todos</option>${TN_NIV.map(([n,t])=>`<option value="${n}" ${tnMods()[k]===n?"selected":""}>${t}</option>`).join("")}</select></div>`).join("")}</details><p class="small muted" style="margin-top:0">Así se verá el fondo de cada módulo. Se aplica al instante y solo en este dispositivo.</p></div>`;
  if(ref)ref.insertAdjacentHTML("beforebegin",h);else box.insertAdjacentHTML("beforeend",h);
  box.querySelectorAll("[data-tn]").forEach(b=>b.onclick=()=>{const n=b.dataset.tn;try{localStorage.setItem("memphisTinte",n)}catch(e){}tnPoner(n);
    box.querySelectorAll("[data-tn]").forEach(x=>x.classList.toggle("p",x===b));$("#tnPrev").innerHTML=pinta(n)});
  box.querySelectorAll("[data-tnm]").forEach(se=>se.onchange=()=>{const M=tnMods();if(se.value)M[se.dataset.tnm]=se.value;else delete M[se.dataset.tnm];try{localStorage.setItem("memphisTinteMod",JSON.stringify(M))}catch(e){}tnPoner(tnLeer())});
  $("#tnCard").onchange=e=>{try{localStorage.setItem("memphisTinteCard",e.target.checked?"1":"0")}catch(x){}tnPoner(tnLeer());$("#tnPrev").innerHTML=pinta(tnLeer())}}
window.addEventListener("load",()=>{const ap=window.apariencia;if(typeof ap!=="function")return;
  window.apariencia=function(){const r=ap.apply(this,arguments);tnPanel();return r};const bt=$("#btnTema");if(bt)bt.onclick=()=>apariencia()});
