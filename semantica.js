"use strict";
// =====================================================================================================
// Memphis · 🧠 BUSCAR POR SIGNIFICADO. «¿Qué anoté sobre el seminario de enzimas?» encuentra la nota aunque no uses esas
// palabras. Solo cuando lo pides: el texto de tus notas (Diario y Biblioteca; nunca Salud, notas 🔒 ni lo excluido en
// Ajustes › IA) va a tu intermediario, que devuelve una «huella» numérica de cada nota. Las huellas se guardan SOLO en
// este dispositivo (IndexedDB) y la búsqueda se hace aquí. Al buscar de nuevo solo se envían las notas nuevas o cambiadas.
// =====================================================================================================
const SEM={db:null};
function semDB(){if(SEM.db)return SEM.db;SEM.db=new Promise((ok,mal)=>{const r=indexedDB.open("memphisSem",1);r.onupgradeneeded=()=>r.result.createObjectStore("v");r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});return SEM.db}
async function semTodos(){const db=await semDB();return new Promise((ok,mal)=>{const t=db.transaction("v").objectStore("v"),out=new Map();const c=t.openCursor();c.onsuccess=()=>{const k=c.result;if(!k){ok(out);return}out.set(k.key,k.value);k.continue()};c.onerror=()=>mal(c.error)})}
async function semPoner(L){const db=await semDB();return new Promise((ok,mal)=>{const tx=db.transaction("v","readwrite"),st=tx.objectStore("v");for(const [k,v] of L)st.put(v,k);tx.oncomplete=ok;tx.onerror=()=>mal(tx.error)})}
async function semQuitar(keys){if(!keys.length)return;const db=await semDB();return new Promise(ok=>{const tx=db.transaction("v","readwrite"),st=tx.objectStore("v");for(const k of keys)st.delete(k);tx.oncomplete=ok;tx.onerror=ok})}
async function semBorrarTodo(){const db=await semDB();return new Promise(ok=>{const tx=db.transaction("v","readwrite");tx.objectStore("v").clear();tx.oncomplete=ok;tx.onerror=ok})}
const semHash=t=>{let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return(h>>>0).toString(36)+":"+t.length};
function semDocs(){const out=[];const priv=o=>o.priv||(typeof verPriv==="function"&&verPriv(o)===false&&o.priv);
  for(const e of S.diario||[]){if(e.priv||e.oculto)continue;const t=[e.titulo,e.lugar,typeof resumenTexto==="function"?String(e.texto||"").slice(0,2400):e.texto].filter(Boolean).join("\n").trim();if(t.length>=12)out.push({k:"d:"+e.id,t})}
  for(const b of S.biblio||[]){if(b.priv)continue;const t=[b.titulo,(b.autores||[]).join(", "),b.revista,String(b.texto||"").slice(0,2400)].filter(Boolean).join("\n").trim();if(t.length>=12)out.push({k:"b:"+b.id,t})}
  return out}
async function semVectores(textos){const X=S.calext,r=await fetch(X.proxy+"/ia",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({tarea:"vectores",textos})});
  if(r.status===400&&/Texto vacío/.test(await r.clone().text()))throw new Error("Tu intermediario es de una versión anterior: pega el código nuevo (versión 10).");
  if(!r.ok)throw new Error((await r.text()).slice(0,160));const j=await r.json();return(j.v||[]).map(a=>Float32Array.from(a))}
// pone al día las huellas: solo lo nuevo o cambiado. Devuelve el mapa completo.
async function semActualizar(prog){if(!iaPermite())return null;if(!trListo()){alert("Hace falta tu intermediario de Cloudflare con Workers AI.");return null}
  const D=semDocs(),M=await semTodos(),vivas=new Set(D.map(d=>d.k));await semQuitar([...M.keys()].filter(k=>!vivas.has(k)));for(const k of [...M.keys()])if(!vivas.has(k))M.delete(k);
  const falta=D.filter(d=>{const x=M.get(d.k);return!x||x.h!==semHash(d.t)});
  for(let i=0;i<falta.length;i+=32){const L=falta.slice(i,i+32);if(prog)prog(i,falta.length);const V=await semVectores(L.map(d=>d.t));const P=L.map((d,j)=>[d.k,{h:semHash(d.t),v:V[j]}]).filter(p=>p[1].v&&p[1].v.length);await semPoner(P);for(const [k,v] of P)M.set(k,v)}
  return{M,nuevas:falta.length}}
function semCos(a,b){let s=0,na=0,nb=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i]}return s/Math.sqrt(na*nb||1)}
async function buscarSignificado(q,R){R.innerHTML='<p class="small muted">🧠 Preparando… (la primera vez envía tus notas para sacar sus huellas; después solo las nuevas)</p>';
  let r;try{r=await semActualizar((i,n)=>{R.innerHTML=`<p class="small muted">🧠 Leyendo tus notas ${i}/${n}…</p>`})}catch(e){R.innerHTML=`<p class="small neg">${esc(e.message)}</p>`;return}if(!r)return;
  let qv;try{qv=(await semVectores([q]))[0]}catch(e){R.innerHTML=`<p class="small neg">${esc(e.message)}</p>`;return}
  const L=[...r.M].map(([k,x])=>({k,s:semCos(qv,x.v)})).filter(x=>x.s>0.42).sort((a,b)=>b.s-a.s).slice(0,12);
  if(!L.length){R.innerHTML='<p class="small muted">No encontré notas con ese sentido.</p>';return}
  R.innerHTML=`<div class="gres"><div class="gh">🧠 Por significado${r.nuevas?` · ${r.nuevas} nota${r.nuevas>1?"s":""} nueva${r.nuevas>1?"s":""} leída${r.nuevas>1?"s":""}`:""}</div>`+L.map(x=>{const it=typeof itemDe==="function"?itemDe(x.k):null;if(!it)return"";const o=it.o||{};
    return`<a href="#" data-gk="${esc(x.k)}"><span>${x.k[0]==="b"?"📚":o.tipo==="evento"?"📅":"📔"}</span><span style="flex:1;min-width:0"><span class="gt">${esc(o.titulo||resumenTexto(o.texto,70)||"(sin título)")}</span><span class="gs"> · ${esc([o.fecha?fechaCorta(o.fecha):"",Math.round(x.s*100)+"% parecido"].filter(Boolean).join(" · "))}</span></span></a>`}).join("")+"</div>"}
window.addEventListener("load",()=>{
  const ab=window.abrirBusquedaG;if(typeof ab==="function")window.abrirBusquedaG=function(q){const r=ab.apply(this,arguments);try{const cab=document.querySelector("#gbDlg .gbcab");if(cab&&!$("#gbSem")&&typeof iaOn==="function"&&iaOn()){
      cab.insertAdjacentHTML("beforeend",'<button class="b" id="gbSem" title="Buscar por significado (IA): encuentra notas aunque no uses las mismas palabras">🧠</button>');
      $("#gbSem").onclick=()=>{clearTimeout($("#gbQ")._t);const q2=$("#gbQ").value.trim();if(q2.length<3){aviso("Escribe qué buscas, como lo dirías");return}buscarSignificado(q2,$("#gbR"))};
      $("#gbQ").addEventListener("keydown",ev=>{if(ev.key==="Enter"&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault();ev.stopImmediatePropagation();$("#gbSem").click()}},true)}}catch(e){}return r};
  // Ajustes › IA: estado y borrar las huellas de este dispositivo
  const pa=window.pintarAv;if(typeof pa==="function")window.pintarAv=function(){const r=pa.apply(this,arguments);try{const c=$("#iaCard");if(c&&!$("#semBox")){c.insertAdjacentHTML("beforeend",'<div id="semBox" class="small" style="margin-top:8px">🧠 Búsqueda por significado: <span id="semN">…</span> <button class="b s" id="semDel">Borrar huellas de este dispositivo</button></div>');
      semTodos().then(M=>{const n=$("#semN");if(n)n.textContent=M.size?`${M.size} notas preparadas en este dispositivo.`:"aún sin preparar (se prepara la primera vez que buscas con 🧠)."}).catch(()=>{});
      $("#semDel").onclick=async()=>{await semBorrarTodo();$("#semN").textContent="borradas.";aviso("🧠 Huellas borradas")}}}catch(e){}return r};
});
