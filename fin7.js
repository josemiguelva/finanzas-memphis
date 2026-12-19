"use strict";
// =====================================================================================================
// Memphis · TABLAS EN EL CELULAR. En pantallas angostas (< 700 px):
//  · tablas de LISTA (Por revisar, Recurrentes, Deudas, Vencimientos, Reglas…) → tarjeta de 2 líneas:
//    nombre… y valor a la derecha; debajo fecha corta, cuenta y tipo; acciones como íconos. Tocar = lo mismo que tocar la fila.
//  · tablas para COMPARAR (Mes a mes y otras con 3+ columnas de cifras) → deslizamiento horizontal con la 1.ª columna fija.
// La tabla original queda intacta (oculta); la tarjeta reenvía los toques a la fila y a sus botones. En el PC no cambia nada.
// =====================================================================================================
const TC7={mq:window.matchMedia("(max-width:700px)"),pend:false};
const TIT7=/^(movimiento|recurrente|cr[eé]dito|concepto|nombre|descripci[oó]n|qu[eé]|comercio|establecimiento|patr[oó]n|texto|t[ií]tulo|art[ií]culo|deuda|compra|categor[ií]a|persona|elemento)/i;
const ICO7=[[/ya est[aá] bien|revisad|^ok$|confirmar/i,"✓"],[/borrar|eliminar|quitar/i,"🗑"],[/editar/i,"✎"],[/ver( el otro)?$/i,"👁"]];
function txt7(el){return(el&&el.textContent||"").replace(/\s+/g," ").trim()}
function fechaC7(s){return s.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,(m,y,mo,d)=>{try{const t=fechaCorta(m);return y===hoyISO().slice(0,4)?t:t+" "+y.slice(2)}catch(e){return m}})}
function cabeceras7(t){const tr=t.querySelector("tr");return tr&&tr.querySelector("th")?[...tr.children].map(th=>txt7(th).replace(/^☐\s*/,"")):null}
function esComparar7(t,H){const filas=[...t.querySelectorAll("tr")].filter(r=>r.querySelector("td"));if(!filas.length)return false;
  if(H&&/^(mes|a[nñ]o|semana|periodo|per[ií]odo)$/i.test(H[0]||""))return true;
  const nN=Math.max(...filas.slice(0,5).map(r=>[...r.children].filter(td=>td.classList.contains("n")||/^[−\-]?\$?[\d.,]+%?$/.test(txt7(td))).length));return nN>=3}
function colTitulo7(H,filas){if(H){const i=H.findIndex(h=>TIT7.test(h));if(i>=0)return i}
  const f=filas[0];if(!f)return 0;const tds=[...f.children];let i=tds.findIndex(td=>td.querySelector("b,strong"));if(i>=0)return i;
  let best=0,bl=-1;tds.forEach((td,k)=>{if(td.classList.contains("n"))return;const L=txt7(td).length;if(L>bl&&!/^\d{4}-\d{2}-\d{2}/.test(txt7(td))){bl=L;best=k}});return best}
function colValor7(H,filas){const f=filas[0];if(!f)return-1;const tds=[...f.children];for(let k=0;k<tds.length;k++)if(tds[k].classList.contains("n")&&/\$|variable/.test(txt7(tds[k])))return k;return tds.findIndex(td=>td.classList.contains("n"))}
function progreso7(tr){const id=tr.dataset.r;if(!id||typeof S==="undefined")return"";const r=(S.rec||[]).find(x=>x.id===id);if(!r||!r.fin||!r.inicio||r.unidad!=="meses")return"";
  try{const tot=Math.max(1,Math.round((mesesEntre(r.inicio,r.fin)+1)/(r.cada||1))),hoy=hoyISO(),pag=Math.max(0,Math.min(tot,Math.round((mesesEntre(r.inicio,hoy)+1)/(r.cada||1)))),p=Math.round(pag/tot*100);
    return`<div class="tc7p"><div class="tbar"><span style="width:${p}%"></span></div><div class="small muted">cuota ${pag} de ${tot} · termina ${esc(fechaC7(r.fin))}</div></div>`}catch(e){return""}}
function tarjetas7(t){const H=cabeceras7(t),filas=[...t.querySelectorAll("tr")].filter(r=>r.querySelector("td")&&r.children.length>1);
  if(!filas.length){const solos=[...t.querySelectorAll("tr")].filter(r=>r.querySelector("td"));if(!solos.length||!H)return;const box=document.createElement("div");box.className="tc7l";box.innerHTML=solos.map(r=>`<p class="small muted" style="margin:2px 0">${esc(txt7(r))}</p>`).join("");t.dataset.tc7="1";t.classList.add("tc7oc");const w=t.closest(".tw,.tabla,.tablaw")||t;w.after(box);if(w!==t)w.classList.add("tc7oc");return}
  if(esComparar7(t,H)){t.classList.add("tc7cmp");t.dataset.tc7="cmp";return}
  const iT=colTitulo7(H,filas),iV=colValor7(H,filas),box=document.createElement("div");box.className="tc7l";
  filas.forEach(tr=>{const tds=[...tr.children],c=document.createElement("div");c.className="tc7"+(tr.classList.contains("click")||tr.dataset.id||tr.dataset.r||tr.onclick?" click":"")+(tr.hidden?" hid":"");
    const tdT=tds[iT],tdV=iV>=0?tds[iV]:null;const tb=tdT&&(tdT.querySelector("b,strong")||null);let tit=tb?txt7(tb):"";
    if(!tit&&tdT){const cl=tdT.cloneNode(true);cl.querySelectorAll("input,button,select,.small,.muted,div").forEach(x=>x.remove());tit=txt7(cl)||txt7(tdT)}
    const sub=tdT?[...tdT.querySelectorAll(".small,.muted,div")].map(txt7).filter(x=>x&&x!==tit).join(" · "):"";
    const val=tdV?(()=>{const cl=tdV.cloneNode(true);cl.querySelectorAll("button,input,select,.chip").forEach(x=>x.remove());return txt7(cl)})():"";
    const chips=[...tr.querySelectorAll(".chip,.est,.tag")].filter(x=>!x.closest("button")).slice(0,2).map(x=>`<span class="chip ${esc([...x.classList].filter(k=>k!=="chip").join(" "))}">${esc(txt7(x))}</span>`).join("");
    const meta=tds.map((td,k)=>{if(k===iT||k===iV)return"";const cl=td.cloneNode(true);cl.querySelectorAll("input,button,select,.chip,.est").forEach(x=>x.remove());let s=txt7(cl);if(!s||s==="—")return"";const h=H&&H[k]||"",dt=/^\d{4}-\d{2}-\d{2}/.test(s),mo=/^\$|^−?\$/.test(s);if(h&&h.length<=16&&((dt&&!/^fecha$/i.test(h))||mo))s=h+" "+s;return fechaC7(s)}).filter(Boolean);
    const chk=tr.querySelector('input[type=checkbox]');
    c.innerHTML=`${chk?`<input type="checkbox" class="tc7c" ${chk.checked?"checked":""} aria-label="Marcar">`:""}<div class="tc7b"><div class="tc7t"><span class="tc7n">${esc(tit||"—")}</span>${val?`<b class="tc7v ${tdV&&tdV.querySelector(".neg,.pos")?(tdV.querySelector(".neg")?"neg":"pos"):(/neg|pos/.exec(tdV&&tdV.className||"")||[""])[0]}">${esc(val)}</b>`:""}</div>
      <div class="tc7m small muted">${esc([...meta,sub].filter(Boolean).join(" · "))}</div>${progreso7(tr)}<div class="tc7a">${chips}</div></div>`;
    const acc=c.querySelector(".tc7a");
    [...tr.querySelectorAll("button,a.b,select")].forEach(b=>{if(b.tagName==="SELECT"){return}const l=txt7(b),ic=(ICO7.find(([re])=>re.test(l))||[])[1];const p=document.createElement("button");p.type="button";p.className="b s tc7x"+(ic?" ico":"")+(b.classList.contains("p")?" p":"");p.textContent=ic||l;p.title=l;p.setAttribute("aria-label",l);
      p.onclick=e=>{e.stopPropagation();b.click();setTimeout(()=>refrescar7(),30)};acc.appendChild(p)});
    if(!acc.children.length)acc.remove();else if(!chips&&[...acc.children].every(x=>x.classList.contains("ico"))){acc.className="tc7r";c.appendChild(acc)}
    if(chk){const pc=c.querySelector(".tc7c");pc.onclick=e=>{e.stopPropagation();chk.click();pc.checked=chk.checked};new MutationObserver(()=>{pc.checked=chk.checked}).observe(chk,{attributes:true});chk.addEventListener("change",()=>{pc.checked=chk.checked})}
    c.addEventListener("click",e=>{if(e.target.closest("button,input,a"))return;const td=tr.children[iT]||tr;td.dispatchEvent(new MouseEvent("click",{bubbles:true}))});
    new MutationObserver(()=>{c.classList.toggle("hid",tr.hidden)}).observe(tr,{attributes:true,attributeFilter:["hidden"]});
    box.appendChild(c)});
  t.dataset.tc7="1";t.classList.add("tc7oc");const w=t.closest(".tw,.tabla,.tablaw")||t;w.after(box);if(w!==t)w.classList.add("tc7oc")}
function refrescar7(){if(TC7.pend)return;TC7.pend=true;requestAnimationFrame(()=>{TC7.pend=false;const V=$("#view");if(!V)return;const movil=TC7.mq.matches;
  if(!movil){V.querySelectorAll(".tc7l").forEach(x=>x.remove());V.querySelectorAll(".tc7oc").forEach(x=>x.classList.remove("tc7oc"));V.querySelectorAll("table[data-tc7]").forEach(t=>{delete t.dataset.tc7;t.classList.remove("tc7cmp")});return}
  V.querySelectorAll("table:not([data-tc7])").forEach(t=>{try{if(t.closest(".tc7l,dialog")||getComputedStyle(t).display==="none"||(t.closest(".tw,.tabla,.tablaw")&&getComputedStyle(t.closest(".tw,.tabla,.tablaw")).display==="none"))return;tarjetas7(t)}catch(e){console.warn(e)}})})}
window.addEventListener("load",()=>{const V=$("#view");if(!V)return;
  new MutationObserver(ms=>{if(ms.every(m=>[...m.addedNodes].every(n=>n.nodeType!==1||n.classList&&n.classList.contains("tc7l"))))return;refrescar7()}).observe(V,{childList:true,subtree:true});
  TC7.mq.addEventListener("change",()=>{refrescar7();if(!TC7.mq.matches&&typeof render==="function")render()});refrescar7()});
