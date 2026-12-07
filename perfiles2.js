"use strict";
// Memphis · 👨‍👩‍👧 PERSONAS Y ENLACES
// 1) Hogar ofrece primero la familia (cercana y luego lejana); el resto en «＋ Otra persona» plegado.
// 2) 📷 Foto de perfil en las fichas: se ve en Personas, Salud, Hogar, Colegio… (una sola ficha por persona en toda la app).
// 3) 🔗 Enlaces con vista previa (Google Fotos, Dropbox, Drive, YouTube, web). Sin nada extra: íconos y miniaturas de Dropbox
//    y YouTube; con tu Worker de Cloudflare (opcional): título, descripción e imagen de cualquier enlace, y «📥 guardar copia».

// ------------------------------------------------------------------ 1) familia primero
const gradoFam=f=>{if(!f||f.tipo!=="persona")return 0;const d=f.datos||{},r=String(d.rel||"").toLowerCase();
  if(/^yo$|pareja|espos|novi|hij|padre|madre|pap[aá]|mam[aá]|herman|abuel|niet/.test(r)||d.grupo==="familia cercana")return 1;
  if(/t[ií][oa]\b|t[ií]os|prim|sobrin|cuñad|suegr|yerno|nuera|padrin|madrin|ahijad|bisabuel|familia/.test(r)||d.grupo==="familia")return 2;return 0};
function familiaHo(){const yo=typeof yoHo==="function"?yoHo():"",ot=typeof otroHo==="function"?otroHo():"",F=(S.fichas||[]).filter(f=>f.tipo==="persona");
  const vis=new Set(),add=(L,n)=>{if(n&&!vis.has(claveF(n))){vis.add(claveF(n));L.push(n)}},c=[],l=[];
  add(c,yo);add(c,ot);for(const f of F.filter(f=>gradoFam(f)===1).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es")))add(c,f.nombre);
  for(const f of F.filter(f=>gradoFam(f)===2).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es")))add(l,f.nombre);return{c,l}}
function chipsFamilia(sel,inp){const {c,l}=familiaHo(),S0=new Set((sel||[]).map(claveF)),otros=(sel||[]).filter(n=>!c.concat(l).some(x=>claveF(x)===claveF(n)));
  const ch=(n,cls)=>`<button type="button" class="fchip ${S0.has(claveF(n))?"on":"off"} ${cls||""}" data-pfam="${esc(n)}">${avatarN(n,18)} ${esc(n)}</button>`;
  return`<div class="famsel" data-inp="${inp}"><div class="opc">${c.map(n=>ch(n)).join("")}</div>${l.length?`<div class="opc lejana">${l.map(n=>ch(n,"lej")).join("")}</div>`:""}
    <div class="opc">${otros.map(n=>ch(n)).join("")}</div><details class="small"><summary>＋ Otra persona…</summary><div class="filters"><input class="pfOtra" list="pfAll" placeholder="Buscar o escribir un nombre" style="flex:1"><button type="button" class="b s pfOtraA">Agregar</button></div>
    <datalist id="pfAll">${(S.fichas||[]).filter(f=>f.tipo==="persona").map(f=>`<option>${esc(f.nombre)}</option>`).join("")}</datalist></details></div>`}
function bindFamilia(box){const inp=$("#"+box.dataset.inp);const sync=()=>{inp.value=[...box.querySelectorAll("[data-pfam].on")].map(b=>b.dataset.pfam).join(", ")};
  box.onclick=ev=>{const b=ev.target.closest("[data-pfam]");if(b){b.classList.toggle("on");b.classList.toggle("off");sync();llenarAvatares(box)}
    if(ev.target.closest(".pfOtraA")){const i=box.querySelector(".pfOtra"),n=i.value.trim();if(!n)return;if(![...box.querySelectorAll("[data-pfam]")].some(x=>claveF(x.dataset.pfam)===claveF(n)))box.querySelectorAll(".opc")[box.querySelectorAll(".opc").length-1].insertAdjacentHTML("beforeend",`<button type="button" class="fchip on" data-pfam="${esc(n)}">${avatarN(n,18)} ${esc(n)}</button>`);
      else box.querySelectorAll("[data-pfam]").forEach(x=>{if(claveF(x.dataset.pfam)===claveF(n)){x.classList.add("on");x.classList.remove("off")}});i.value="";sync();llenarAvatares(box)}};
  const i=box.querySelector(".pfOtra");if(i)i.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();box.querySelector(".pfOtraA").click()}};llenarAvatares(box)}

// ------------------------------------------------------------------ 2) foto de perfil
function normFotoF(a){if(!a||typeof a!=="object"||!/^[0-9a-f]{64}$/.test(String(a.sha||"")))return undefined;
  return{tipo:"archivo",sha:a.sha,ruta:/^adjuntos\/(\d{4}\/\d{2}\/)?[\w.\-]+\.fma$/.test(String(a.ruta||""))?a.ruta:"",mime:/^image\/(jpeg|png|webp)$/.test(a.mime)?a.mime:"image/jpeg",tam:Math.abs(+a.tam)||0,nombre:String(a.nombre||"foto.jpg").slice(0,120),original:String(a.original||"").slice(0,120),savedAt:String(a.savedAt||""),enCarpeta:!!a.enCarpeta}}
const inicialesN=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]||"").join("").toUpperCase()||"?";
const colorN=n=>{let h=0;for(const c of String(n||""))h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 45% 55%)`};
function avatarF(f,px){px=px||28;const n=f?f.nombre:"?";if(f&&f.foto&&f.foto.sha)return`<img class="av" data-av="${f.foto.sha}" alt="" style="width:${px}px;height:${px}px">`;
  return`<span class="av ini" style="width:${px}px;height:${px}px;font-size:${Math.round(px*.42)}px;background:${colorN(n)}">${esc(inicialesN(n))}</span>`}
function avatarN(n,px){const f=typeof fichaDe==="function"?fichaDe(n,"persona"):null;return f?avatarF(f,px):avatarF({nombre:n},px)}
let AVQ=0;
async function llenarAvatares(root){for(const im of (root||document).querySelectorAll("img[data-av]:not([data-ok])")){im.dataset.ok="1";
  const f=(S.fichas||[]).find(x=>x.foto&&x.foto.sha===im.dataset.av);if(!f)continue;try{im.src=await urlAdj(f.foto)}catch(e){im.replaceWith(Object.assign(document.createElement("span"),{className:"av ini",textContent:inicialesN(f.nombre)}))}}}
async function fotoCuadrada(file){let blob=file;if(/hei[cf]/i.test(file.type||"")||/\.hei[cf]$/i.test(file.name||""))blob=await heicAJpeg(new Uint8Array(await file.arrayBuffer()),1200);
  const bmp=await createImageBitmap(blob),l=Math.min(bmp.width,bmp.height),c=document.createElement("canvas");c.width=c.height=320;
  c.getContext("2d").drawImage(bmp,(bmp.width-l)/2,(bmp.height-l)/2.4,l,l,0,0,320,320);return await new Promise(ok=>c.toBlob(ok,"image/jpeg",0.86))}
async function guardarFotoFicha(f,file){const b=await fotoCuadrada(file),bytes=new Uint8Array(await b.arrayBuffer()),sha=await sha256(bytes);
  const a={tipo:"archivo",sha,mime:"image/jpeg",tam:bytes.length,original:file.name,nombre:`perfil-${sufijoAdj(f.nombre)}.jpg`,savedAt:new Date().toISOString(),tipoDoc:"Foto",fechaDoc:hoyISO()};a.ruta=rutaAdj({},a);
  await guardarAdj(a,bytes);f.foto=normFotoF(a);f.editado=new Date().toISOString();changed()}
function pedirFotoFicha(f,listo){const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=async()=>{const fl=i.files[0];if(!fl)return;try{status("Guardando foto…");await guardarFotoFicha(f,fl);aviso("📷 Foto de perfil guardada");if(listo)listo()}catch(e){alert("No se pudo usar esa foto: "+(e.message||e))}finally{status("")}};i.click()}

// ------------------------------------------------------------------ 3) enlaces
CONFIG_EXTRA.push("prevWorker");
MIGRAR_EXTRA.push(st=>{st.prevWorker=/^https:\/\/[a-z0-9.-]+\.workers\.dev\/?$/i.test(String(st.prevWorker||""))?String(st.prevWorker).replace(/\/$/,""):""});
const SERVICIOS=[[/photos\.app\.goo\.gl|photos\.google\.com|lh\d\.googleusercontent\.com/i,"🖼️","Google Fotos"],[/dropbox\.com|dropboxusercontent\.com/i,"📦","Dropbox"],[/drive\.google\.com|docs\.google\.com/i,"📁","Google Drive"],
  [/youtube\.com|youtu\.be/i,"▶️","YouTube"],[/1drv\.ms|onedrive\.live\.com|sharepoint\.com/i,"☁️","OneDrive"],[/instagram\.com/i,"📸","Instagram"],[/facebook\.com|fb\.watch/i,"📘","Facebook"],[/maps\.app\.goo\.gl|google\.[a-z.]+\/maps/i,"📍","Mapa"],[/\.(jpe?g|png|webp|gif)(\?|$)/i,"🖼️","Imagen"],[/\.pdf(\?|$)/i,"📄","PDF"]];
function servicioL(u){for(const [re,ico,n] of SERVICIOS)if(re.test(u))return{ico,n};return{ico:"🌐",n:(String(u).match(/^https?:\/\/(?:www\.)?([^/]+)/i)||["","web"])[1]}}
function miniDirecta(u){let m=String(u).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/i);if(m)return`https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`;
  if(/dropbox\.com\/(?:s|scl\/fi)\/.+\.(jpe?g|png|webp|gif)(\?|$)/i.test(u)){const x=new URL(u);x.searchParams.delete("dl");x.searchParams.set("raw","1");return x.toString()}return""}
const LPK="memphisPrev";const lprev=()=>{try{return JSON.parse(localStorage.getItem(LPK)||"{}")}catch(e){return{}}};
function lprevSet(u,o){try{const c=lprev();c[u]={...o,f:hoyISO()};const k=Object.keys(c);if(k.length>600)for(const x of k.sort((a,b)=>(c[a].f||"").localeCompare(c[b].f||"")).slice(0,k.length-600))delete c[x];localStorage.setItem(LPK,JSON.stringify(c))}catch(e){}}
const PREVQ=new Map();
async function prevDe(u){const c=lprev()[u];if(c)return c;const W=S&&S.prevWorker;if(!W)return null;if(PREVQ.has(u))return PREVQ.get(u);
  const p=(async()=>{const r=await fetch(W+"/meta?u="+encodeURIComponent(u));if(!r.ok)return null;const j=await r.json();const o={t:String(j.t||"").slice(0,200),d:String(j.d||"").slice(0,300),s:String(j.s||"").slice(0,80),img:0};
      if(j.img){try{const ri=await fetch(W+"/img?u="+encodeURIComponent(j.img));if(ri.ok&&/^image\//.test(ri.headers.get("content-type")||"")){const b=await ri.blob();if(b.size<6e6){await DB.set("lprev:"+hashTxt(u),b);o.img=1}}}catch(e){}}
      lprevSet(u,o);return o})().catch(()=>null).finally(()=>PREVQ.delete(u));PREVQ.set(u,p);return p}
function tarjetaEnlace(u,titulo,opt){opt=opt||{};const s=servicioL(u),md=miniDirecta(u),c=lprev()[u]||{},t=titulo||c.t||"";
  return`<a class="lcard ${opt.chico?"chico":""}" href="${esc(u)}" target="_blank" rel="noopener noreferrer" data-lcard="${esc(u)}"><span class="lth">${md?`<img src="${esc(md)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:c.img?`<img data-lprev="${esc(u)}" alt="">`:`<span class="lico">${s.ico}</span>`}</span>
    <span class="ltx"><b>${esc(t||s.n)}</b><span class="small muted">${s.ico} ${esc(s.n)}${c.s&&c.s!==s.n?" · "+esc(c.s):""}</span>${c.d&&!opt.chico?`<span class="small">${esc(c.d.slice(0,140))}</span>`:""}</span></a>`}
async function llenarEnlaces(root){for(const el of (root||document).querySelectorAll("[data-lcard]:not([data-lok])")){el.dataset.lok="1";const u=el.dataset.lcard;
  if(!lprev()[u]&&S&&S.prevWorker&&!miniDirecta(u)){const o=await prevDe(u);if(o){const tmp=document.createElement("div");tmp.innerHTML=tarjetaEnlace(u,el.querySelector(".ltx b").textContent!==servicioL(u).n?el.querySelector(".ltx b").textContent:"",{chico:el.classList.contains("chico")});const n=tmp.firstElementChild;n.dataset.lok="1";el.replaceWith(n);await ponerImgPrev(n);continue}}
  await ponerImgPrev(el)}}
async function ponerImgPrev(el){const im=el.querySelector("img[data-lprev]");if(!im)return;try{const b=await DB.get("lprev:"+hashTxt(im.dataset.lprev));if(b){const x=URL.createObjectURL(b);BLOBS.push(x);im.src=x}}catch(e){}}
function adjEnlace(u,titulo){u=String(u||"").trim();if(!/^https?:\/\/\S+$/i.test(u))return null;return{tipo:"enlace",url:u,nombre:titulo||servicioL(u).n,tipoDoc:"Enlace",fechaDoc:hoyISO(),savedAt:new Date().toISOString(),codigo:typeof hashTxt==="function"?hashTxt(u):""}}
async function copiaDeEnlace(u){const W=S&&S.prevWorker;let b=null;const md=miniDirecta(u);
  if(W){const o=await prevDe(u);if(o&&o.img)b=await DB.get("lprev:"+hashTxt(u));if(!b){const r=await fetch(W+"/img?u="+encodeURIComponent(md||u));if(r.ok&&/^image\//.test(r.headers.get("content-type")||""))b=await r.blob()}}
  if(!b)throw new Error(W?"Ese enlace no tiene una imagen pública para copiar.":"Para guardar copias de enlaces hace falta el Worker (Ajustes › Otros › Vista previa de enlaces).");
  return new File([b],(servicioL(u).n+"-"+hoyISO()+".jpg").replace(/\s+/g,"-"),{type:b.type||"image/jpeg"})}
// en los editores de Hogar y Espacios: «🔗 Agregar enlace»
function cajaEnlace(fileSel,arr,repinta){const fi=$(fileSel);if(!fi||fi.parentElement.querySelector(".lnkadd"))return;
  fi.insertAdjacentHTML("afterend",`<div class="filters lnkadd"><input class="lnkU" placeholder="🔗 Pegar enlace (Google Fotos, Dropbox, Drive, web…)" style="flex:1;min-width:180px"><input class="lnkT" placeholder="Título (opcional)" style="width:140px"><button type="button" class="b s lnkA">Agregar</button>${S.prevWorker?`<button type="button" class="b s lnkC" title="Guardar una copia de la imagen dentro de Memphis">📥 Copia</button>`:""}</div>`);
  const box=fi.parentElement.querySelector(".lnkadd"),U=box.querySelector(".lnkU"),T=box.querySelector(".lnkT");
  box.querySelector(".lnkA").onclick=()=>{const a=adjEnlace(U.value,T.value.trim());if(!a){alert("Pega un enlace que empiece con https://");return}arr().push(a);U.value="";T.value="";repinta();if(S.prevWorker)prevDe(a.url).then(()=>repinta())};
  const C=box.querySelector(".lnkC");if(C)C.onclick=async()=>{const u=U.value.trim();if(!/^https?:\/\//i.test(u)){alert("Pega primero el enlace");return}try{status("Copiando imagen…");const f=await copiaDeEnlace(u);
    const dt=new DataTransfer();dt.items.add(f);fi.files=dt.files;fi.dispatchEvent(new Event("change"));const a=adjEnlace(u,T.value.trim());if(a)arr().push(a);U.value="";T.value=""}catch(e){alert(e.message||e)}finally{status("")}};
  U.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();box.querySelector(".lnkA").click()}}}

// ------------------------------------------------------------------ enganches
window.addEventListener("load",()=>{
  // Hogar: familia primero
  if(typeof nombresHo==="function"){nombresHo=function(){const {c,l}=familiaHo();return[...c,...l]}}
  const eh=editarHo;editarHo=function(){const r=eh.apply(this,arguments);try{const p=$("#hoPer");if(p&&!document.querySelector(".famsel")){p.type="hidden";const lab=p.closest("label");
      const h=chipsFamilia(p.value.split(",").map(x=>x.trim()).filter(Boolean),"hoPer");if(lab){lab.insertAdjacentHTML("afterend",`<div><label>Personas relacionadas</label>${h}</div>`);lab.hidden=true;lab.after(p)}bindFamilia(document.querySelector(".famsel"))}
    cajaEnlace("#hoAdj",()=>HOE.adj,()=>pintaAdjHo())}catch(e){console.warn(e)}return r};
  const ee=editarEi;editarEi=function(){const r=ee.apply(this,arguments);try{cajaEnlace("#eiAdj",()=>EIE.adj,()=>$("#eiAdj").dispatchEvent(new Event("change")))}catch(e){console.warn(e)}return r};
  // galería: también los enlaces, como tarjetas
  const g0=galeria;galeria=function(e,o){const h=g0.apply(this,arguments),L=((e&&e.adjuntos)||[]).filter(a=>a.tipo==="enlace"&&a.url);if(!L.length)return h;
    return h+`<div class="lcards">${L.map(a=>tarjetaEnlace(a.url,a.nombre&&a.nombre!==servicioL(a.url).n?a.nombre:"",{chico:o&&o.chico})).join("")}</div>`};
  // Diario y Salud: enlaces como tarjetas
  if(typeof enlacesHtml==="function"){enlacesHtml=function(e){return(e.enlaces||[]).map(l=>{const cap=l.captura&&(e.adjuntos||[]).find(a=>a.sha===l.captura);
    return`<div class="lnk">${tarjetaEnlace(l.url,l.titulo)}${cap?`<img class="cap" data-mini="${cap.sha}" data-ver="${cap.sha}" alt="captura">`:""}</div>`}).join("")}}
  // fotos de perfil: todas las copias (Dropbox, otros equipos) y la pareja
  const ta=todosAdj;todosAdj=function(){const o=ta.apply(this,arguments);for(const f of S.fichas||[])if(f.foto&&f.foto.sha)o.push([f,f.foto]);return o};
  // ficha de persona: foto en el editor y en la vista
  const ep=editarPersona;editarPersona=function(f){const r=ep.apply(this,arguments);try{const n=$("#fiN");if(f&&n&&!$("#fiFoto")){n.insertAdjacentHTML("beforebegin",`<div class="filters" id="fiFoto" style="align-items:center">${avatarF(f,56)}<button type="button" class="b s" id="fiFotoB">📷 ${f.foto?"Cambiar":"Poner"} foto</button>${f.foto?`<button type="button" class="b s" id="fiFotoX">Quitar</button>`:""}</div>`);
      llenarAvatares($("#fiFoto"));$("#fiFotoB").onclick=()=>pedirFotoFicha(f,()=>{const fr=$("#fiFoto");if(fr){fr.querySelector(".av").outerHTML=avatarF(f,56);llenarAvatares(fr)}});
      if($("#fiFotoX"))$("#fiFotoX").onclick=()=>{delete f.foto;f.editado=new Date().toISOString();changed();$("#fiFoto").querySelector(".av").outerHTML=avatarF(f,56)}}}catch(e){console.warn(e)}return r};
  const rn=render;render=function(){const r=rn.apply(this,arguments);try{const v=$("#view");
      v.querySelectorAll("h2").forEach(h=>{if(h.dataset.avok||!/^👤 @/.test(h.textContent))return;const id=TD&&TD.ficha,f=(S.fichas||[]).find(x=>x.id===id);if(!f)return;h.dataset.avok=1;h.innerHTML=`<span class="avclick" title="Cambiar foto">${avatarF(f,44)}</span> @${esc(f.nombre)}`;h.querySelector(".avclick").onclick=()=>pedirFotoFicha(f,()=>render())});
      llenarAvatares(v);llenarEnlaces(v)}catch(e){}return r};
  new MutationObserver(()=>{clearTimeout(AVQ);AVQ=setTimeout(()=>{llenarAvatares(document);llenarEnlaces(document)},60)}).observe(document.body,{childList:true,subtree:true});
  // ajustes: Worker de vistas previas
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-otros");if(s&&!$("#ajPrev")){s.hidden=false;s.insertAdjacentHTML("beforeend",`<div class="card" id="ajPrev"><h2>🔗 Vista previa de enlaces</h2>
      <p class="small">Sin nada extra: íconos para Google Fotos, Dropbox, Drive, YouTube…, y miniaturas de fotos de Dropbox y videos de YouTube. Con tu propio <b>Worker de Cloudflare</b> (gratis): título, descripción e imagen de cualquier enlace (también álbumes compartidos de Google Fotos) y «📥 Copia» para guardar la imagen dentro de Memphis.</p>
      <div class="filters"><input id="pwU" placeholder="https://memphis-enlaces.TU-USUARIO.workers.dev" value="${esc(S.prevWorker||"")}" style="flex:1;min-width:220px"><button class="b s" id="pwG">Guardar</button><button class="b s" id="pwP">Probar</button></div><div class="small muted" id="pwE"></div></div>`);
      $("#pwG").onclick=()=>{const v=$("#pwU").value.trim().replace(/\/$/,"");if(v&&!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(v)){alert("Debe ser una dirección https://….workers.dev");return}S.prevWorker=v;changed();aviso(v?"Worker guardado":"Worker quitado")};
      $("#pwP").onclick=async()=>{const v=$("#pwU").value.trim().replace(/\/$/,"");$("#pwE").textContent="Probando…";try{let ok=null,ult="";for(const u of ["https://example.com/","https://www.wikipedia.org/","https://github.com/"]){try{const r=await fetch(v+"/meta?u="+encodeURIComponent(u));const j=await r.json().catch(()=>({}));if(r.ok&&j.t){ok=j.t;break}ult=`${r.status}${j.error?": "+j.error:j.uso?": el Worker responde, pero la dirección no llega a /meta":""}`}catch(e){ult=String(e.message||e)}}
        $("#pwE").textContent=ok?`✅ Funciona: «${ok}»`:`❌ Respondió, pero sin datos (${ult}). Revisa que pegaste el código completo y tocaste «Deploy».`}catch(e){$("#pwE").textContent="❌ No responde: revisa la dirección y que el Worker esté publicado"}}}}catch(e){}return r}});
