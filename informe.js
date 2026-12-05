"use strict";
// =====================================================================================================
// Memphis · 📑 INFORME DE ACTIVIDADES: reúne en un borrador ordenado por fecha lo del Diario, la agenda, los correos
// guardados, la Biblioteca, los ⭐ importantes y los espacios compartidos de un periodo y un tema (p. ej. «Bienestar»).
// Sale como documento de Word (.doc), PDF (imprimir) o texto para copiar. Nunca incluye lo privado ni lo de Salud.
// =====================================================================================================
const INF={desde:"",hasta:"",q:"",fu:{dia:true,eve:true,cor:true,bib:true,esp:true},solo:false,agr:"mes"};
const infTxt=s=>String(s||"").replace(/#\[([^\]]+)\]/g,"#$1").replace(/@\[([^\]]+)\]/g,"$1").replace(/\*\*|__/g,"").trim();
function itemsInforme(){const T=INF.q.split(",").map(s=>normK(s.trim())).filter(Boolean),dentro=f=>f&&f>=INF.desde&&f<=INF.hasta,coincide=(...c)=>!T.length||T.some(t=>normK(c.join(" ")).includes(t)),out=[];
  if(INF.fu.dia||INF.fu.eve)for(const e of S.diario||[]){if(e.priv||!dentro(e.fecha))continue;const ev=e.tipo==="evento";if(ev?!INF.fu.eve:!INF.fu.dia)continue;if(INF.solo&&!e.hito)continue;
    if(!coincide(e.titulo,e.texto,e.lugar))continue;out.push({f:e.fecha,h:e.hora||"",tipo:ev?"📅 Evento":"📓 Nota",t:infTxt(e.titulo)||infTxt(e.texto).split("\n")[0].slice(0,140),d:ev?[e.lugar,e.fechaFin&&e.fechaFin!==e.fecha?"hasta "+e.fechaFin:""].filter(Boolean).join(" · "):infTxt(e.texto).slice(0,600),n:(e.adjuntos||[]).length,hito:!!e.hito})}
  for(const x of S.biblio||[]){if(x.priv)continue;const f=diaLocal(x.creado||"");if(!dentro(f))continue;const cor=/^📧/.test(x.coleccion||"")||(x.etiquetas||[]).includes("correo");if(cor?!INF.fu.cor:!INF.fu.bib)continue;if(INF.solo&&!x.hito)continue;
    if(!coincide(x.titulo,x.texto,(x.etiquetas||[]).join(" "),x.coleccion))continue;out.push({f,h:"",tipo:cor?"📧 Correo":"📚 Documento",t:infTxt(x.titulo),d:infTxt(x.texto).slice(0,400),n:(x.adjuntos||[]).length,hito:!!x.hito,col:x.coleccion})}
  if(INF.fu.esp)for(const x of S.espItems||[]){const e=(S.espacios||[]).find(y=>y.id===x.espacio);if(!e||x.priv||e.priv)continue;const f=x.fecha||diaLocal(x.creado||"");if(!dentro(f))continue;if(INF.solo&&x.clase!=="hito")continue;
    if(!coincide(x.titulo,x.texto,e.nombre,(x.etiquetas||[]).join(" ")))continue;out.push({f,h:x.hora||"",tipo:e.ico+" "+e.nombre,t:infTxt(x.titulo),d:infTxt(x.texto).slice(0,400),n:(x.adjuntos||[]).length,hito:x.clase==="hito"})}
  return out.sort((a,b)=>a.f.localeCompare(b.f)||a.h.localeCompare(b.h))}
function htmlInforme(L,titulo){const grupos={};for(const x of L){const k=INF.agr==="tipo"?x.tipo:HO_MES[+x.f.slice(5,7)-1]+" "+x.f.slice(0,4);(grupos[k]=grupos[k]||[]).push(x)}
  const cuenta={};for(const x of L)cuenta[x.tipo]=(cuenta[x.tipo]||0)+1;
  return`<h1>${esc(titulo)}</h1><p><b>Periodo:</b> ${esc(INF.desde)} a ${esc(INF.hasta)}${INF.q?` · <b>Tema:</b> ${esc(INF.q)}`:""}</p>
   <p><b>Resumen:</b> ${L.length} registros${Object.keys(cuenta).length?" — "+Object.entries(cuenta).map(([k,v])=>`${esc(k.replace(/^\S+\s/,""))}: ${v}`).join(" · "):""}${L.some(x=>x.hito)?` · ⭐ hitos: ${L.filter(x=>x.hito).length}`:""}</p>
   ${Object.entries(grupos).map(([g,X])=>`<h2>${esc(g)}</h2><ul>${X.map(x=>`<li><b>${esc(x.f)}${x.h?" "+esc(x.h):""}</b> — ${x.hito?"⭐ ":""}${esc(x.t||"(sin título)")} <i>(${esc(x.tipo.replace(/^\S+\s/,""))})</i>${x.d&&x.d!==x.t?`<br><span>${esc(x.d.slice(0,400))}${x.d.length>400?"…":""}</span>`:""}${x.n?` <i>[${x.n} adjunto${x.n>1?"s":""}]</i>`:""}</li>`).join("")}</ul>`).join("")}
   <p style="color:#888;font-size:9pt">Borrador generado por Memphis el ${esc(new Date().toLocaleDateString("es-CO"))}. Revisar y completar antes de enviar.</p>`}
function abrirInforme(){const h=hoyISO();if(!INF.desde){INF.desde=h.slice(0,4)+"-01-01";INF.hasta=h}
  const F=[["dia","📓 Notas del Diario"],["eve","📅 Eventos de la agenda"],["cor","📧 Correos guardados"],["bib","📚 Biblioteca"],["esp","📂 Espacios compartidos"]];
  dlg("📑 Informe de actividades",`<div class="grid2"><label>Desde<input type="date" id="infD" value="${esc(INF.desde)}"></label><label>Hasta<input type="date" id="infH" value="${esc(INF.hasta)}"></label></div>
   <div class="filters">${[["Este año",h.slice(0,4)+"-01-01",h],["Semestre 1",h.slice(0,4)+"-01-01",h.slice(0,4)+"-06-30"],["Semestre 2",h.slice(0,4)+"-07-01",h.slice(0,4)+"-12-31"],["Año pasado",(+h.slice(0,4)-1)+"-01-01",(+h.slice(0,4)-1)+"-12-31"]].map(([t,a,b])=>`<button class="b s" data-infr="${a}|${b}">${t}</button>`).join("")}</div>
   <label>Tema <span class="small muted">(palabras o etiquetas, separadas por coma; vacío = todo)</span><input id="infQ" value="${esc(INF.q)}" placeholder="bienestar, comunicaciones"></label>
   <div class="opc">${F.map(([k,t])=>`<label class="small"><input type="checkbox" data-inff="${k}" ${INF.fu[k]?"checked":""}> ${t}</label>`).join(" ")}</div>
   <label class="small"><input type="checkbox" id="infS" ${INF.solo?"checked":""}> Solo lo marcado ⭐ importante</label>
   <label class="small">Ordenar por <select id="infA"><option value="mes" ${INF.agr==="mes"?"selected":""}>mes</option><option value="tipo" ${INF.agr==="tipo"?"selected":""}>tipo</option></select></label>
   <div id="infPrev" class="infprev"></div>`,[["Cerrar","",cerrar],["📋 Copiar","",()=>exportarInforme("copiar")],["🖨 PDF","",()=>exportarInforme("pdf")],["⬇ Word","p",()=>exportarInforme("word")]]);
  $("#dlg").classList.add("ancho");
  const leer=()=>{INF.desde=$("#infD").value;INF.hasta=$("#infH").value;INF.q=$("#infQ").value;INF.solo=$("#infS").checked;INF.agr=$("#infA").value;document.querySelectorAll("[data-inff]").forEach(c=>INF.fu[c.dataset.inff]=c.checked);
    const L=itemsInforme();$("#infPrev").innerHTML=`<p class="small muted">${L.length} registro(s). Vista previa:</p>`+htmlInforme(L.slice(0,300),tituloInf())};
  document.querySelectorAll("#dlgB input,#dlgB select").forEach(i=>i.addEventListener("input",()=>{clearTimeout(INF.t);INF.t=setTimeout(leer,250)}));
  document.querySelectorAll("[data-infr]").forEach(b=>b.onclick=()=>{const [a,c]=b.dataset.infr.split("|");$("#infD").value=a;$("#infH").value=c;leer()});leer()}
const tituloInf=()=>"Informe de actividades"+(INF.q?" — "+INF.q.split(",")[0].trim().replace(/^./,c=>c.toUpperCase()):"");
function exportarInforme(modo){const L=itemsInforme();if(!L.length){aviso("No hay registros con esos filtros");return}const cuerpo=htmlInforme(L,tituloInf());
  const doc=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(tituloInf())}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;max-width:780px;margin:24px auto;line-height:1.35}h1{font-size:18pt}h2{font-size:13pt;margin-top:16pt;border-bottom:1px solid #ccc}li{margin:4pt 0}span{color:#333}</style></head><body>${cuerpo}</body></html>`;
  if(modo==="copiar"){const t=L.map(x=>`${x.f}${x.h?" "+x.h:""} — ${x.hito?"⭐ ":""}${x.t}${x.d&&x.d!==x.t?"\n   "+x.d.replace(/\n/g," ").slice(0,300):""}`).join("\n");navigator.clipboard.writeText(tituloInf()+"\n"+INF.desde+" a "+INF.hasta+"\n\n"+t).then(()=>aviso("📋 Copiado"),()=>aviso("No se pudo copiar"));return}
  const nombre=tituloInf().replace(/[^\wáéíóúñ -]/gi,"").replace(/\s+/g,"_")+"_"+INF.desde+"_"+INF.hasta;
  if(modo==="word"){const b=new Blob(["﻿"+doc],{type:"application/msword"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nombre+".doc";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);aviso("⬇ Informe descargado: ábrelo con Word o Google Docs");return}
  const w=window.open("","_blank");if(!w){aviso("Permite las ventanas emergentes para imprimir");return}w.document.open();w.document.write(doc);w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},400)}
window.addEventListener("load",()=>{const t=$("#tabsD");if(t&&!$("#infBtn")){t.insertAdjacentHTML("beforeend",'<button id="infBtn" type="button" title="Informe de actividades">📑 Informe</button>');$("#infBtn").onclick=ev=>{ev.stopPropagation();abrirInforme()}}
  const bb=$("#tabsB");if(bb&&!$("#infBtnB")){bb.insertAdjacentHTML("beforeend",'<button id="infBtnB" type="button" title="Informe de actividades">📑 Informe</button>');$("#infBtnB").onclick=ev=>{ev.stopPropagation();abrirInforme()}}});
