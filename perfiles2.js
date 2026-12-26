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

// ------------------------------------------------------------------ 4) una sola opción por persona (apodos y variantes)
const fichaRel=re=>(S.fichas||[]).find(f=>f.tipo==="persona"&&re.test(String((f.datos||{}).rel||"").toLowerCase()));
const fichaYo=()=>fichaRel(/^yo$/),fichaPar=()=>fichaRel(/pareja|espos|novi/);
// tu nombre en la app (p. ej. «JM») y el de tu pareja quedan como «otros nombres» de sus fichas
function aliasYoPar(){let n=0;const par=[[fichaYo(),typeof yoHo==="function"?yoHo():""],[fichaPar(),typeof otroHo==="function"?otroHo():""]];
  for(const [f,nm] of par){if(!f||!nm||/^(yo|mi pareja)$/i.test(nm))continue;if(claveF(nm)===claveF(f.nombre)||(f.alias||[]).some(a=>claveF(a)===claveF(nm)))continue;
    const otra=(S.fichas||[]).find(x=>x!==f&&x.tipo==="persona"&&(claveF(x.nombre)===claveF(nm)||(x.alias||[]).some(a=>claveF(a)===claveF(nm))));if(otra)continue;
    f.alias=[...(f.alias||[]),nm];f.editado=new Date().toISOString();n++}if(n)changed();return n}
function canonP(n){if(!n)return n;const f=typeof fichaDe==="function"?fichaDe(n,"persona"):null;if(f)return f.nombre;
  if(/^yo$/i.test(n)||(typeof yoHo==="function"&&claveF(n)===claveF(yoHo()))){const y=fichaYo();if(y)return y.nombre}
  if(typeof otroHo==="function"&&otroHo()&&claveF(n)===claveF(otroHo())){const p=fichaPar();if(p)return p.nombre}return n}
const unicosP=L=>{const vis=new Set(),o=[];for(const n of L){const c=canonP(n);if(c&&!vis.has(claveF(c))){vis.add(claveF(c));o.push(c)}}return o};
// ¿dos fichas parecen la misma persona? (una contiene a la otra, o iniciales: «JM» ~ «José Miguel …»)
const palabrasN=n=>normK(n).replace(/[^a-z0-9ñ ]/g," ").split(/\s+/).filter(w=>w.length>0);
function parecidas(a,b){const A=palabrasN(a),B=palabrasN(b);if(!A.length||!B.length)return false;const [c,l]=A.length<=B.length?[A,B]:[B,A];
  if(c.length&&c.every(w=>l.includes(w))&&c.join(" ")!==l.join(" "))return true;
  const ini=l.map(w=>w[0]).join(""),corto=c.join("");return corto.length>=2&&corto.length<=4&&c.length===1&&ini.startsWith(corto)}
CONFIG_EXTRA.push("noDupP");
MIGRAR_EXTRA.push(st=>{st.noDupP=(Array.isArray(st.noDupP)?st.noDupP:[]).map(String).filter(x=>/^[\w-]{3,40}\|[\w-]{3,40}$/.test(x)).slice(-300)});
function posiblesRepetidos(){const P=(S.fichas||[]).filter(f=>f.tipo==="persona"),no=new Set(S.noDupP||[]),out=[];
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],k=[a.id,b.id].sort().join("|");if(no.has(k))continue;
    const na=[a.nombre,...(a.alias||[])],nb=[b.nombre,...(b.alias||[])];if(na.some(x=>nb.some(y=>claveF(x)===claveF(y)||parecidas(x,y)))||mismoContacto(a,b))out.push([a,b,k])}return out.slice(0,60)}
// mismo correo o mismo teléfono (últimos 10 dígitos) → probablemente la misma persona
function mismoContacto(a,b){const A=datosP(a),B=datosP(b),tel=x=>(x||[]).map(t=>String(t).replace(/\D/g,"").slice(-10)).filter(t=>t.length>=7),em=x=>(x||[]).map(e=>String(e).trim().toLowerCase()).filter(Boolean);
  const t1=tel(A.tel),t2=new Set(tel(B.tel)),e1=em(A.email),e2=new Set(em(B.email));return t1.some(t=>t2.has(t))||e1.some(e=>e2.has(e))}
// perfiles de salud con un nombre parecido a una ficha (p. ej. «Ana» y la ficha «Ana Pérez»)
function perfilesParecidos(){const no=new Set(S.noDupP||[]),F=(S.fichas||[]).filter(f=>f.tipo==="persona"),out=[];
  for(const p of S.perfilesSalud||[]){if(!p||!p.id||!p.nombre||fichaDe(p.nombre,"persona"))continue;for(const f of F){const k=[f.id,p.id].sort().join("|");if(no.has(k))continue;
    if([f.nombre,...(f.alias||[])].some(x=>parecidas(x,p.nombre)))out.push([f,p,k])}}return out.slice(0,30)}
// aviso compacto (para Compartir con mi pareja y Ajustes): pares que parecen la misma persona, con Unir / No son
function repetidosHtml(){const R=posiblesRepetidos(),Q=perfilesParecidos();if(!R.length&&!Q.length)return"";
  return`<div class="card alerta rep-mini"><b>👥 Parecen la misma persona (${R.length+Q.length})</b><p class="small" style="margin:2px 0 4px">Únelas para que aparezcan una sola vez aquí y en toda la app; el otro nombre sigue funcionando como apodo (también en las menciones con @).</p>
   ${R.map(([a,b,k])=>{const [g,f]=pesoF(a)>=pesoF(b)?[a,b]:[b,a];return`<div class="filters" style="align-items:center"><b>${esc(g.nombre)}</b> ↔ <b>${esc(f.nombre)}</b><span class="sp"></span><button class="b s p" data-pun="${esc(g.id)}|${esc(f.id)}">Unir en «${esc(g.nombre)}»</button><button class="b s" data-pun="${esc(f.id)}|${esc(g.id)}">en «${esc(f.nombre)}»</button><button class="b s" data-pno="${esc(k)}">No son</button></div>`}).join("")}
   ${Q.map(([f,p,k])=>`<div class="filters" style="align-items:center"><b>${esc(f.nombre)}</b> ↔ <b>${esc(p.nombre)}</b> <span class="small muted">(perfil de salud)</span><span class="sp"></span><button class="b s p" data-pal="${esc(f.id)}" data-paln="${esc(p.nombre)}">Es la misma</button><button class="b s" data-pno="${esc(k)}">No son</button></div>`).join("")}</div>`}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-pal]");if(!b)return;ev.preventDefault();ev.stopPropagation();const f=(S.fichas||[]).find(x=>x.id===b.dataset.pal),n=b.dataset.paln;if(!f||!n)return;
  if(!confirm(`¿«${n}» (perfil de salud) es la misma persona que «${f.nombre}»? «${n}» queda como otro nombre de ${f.nombre}; no se borra nada.`))return;
  f.alias=[...new Set([...(f.alias||[]),n])].filter(a=>claveF(a)!==claveF(f.nombre));f.editado=new Date().toISOString();changed();render();
  deshacer(`«${n}» unido a ${f.nombre}`,()=>{f.alias=(f.alias||[]).filter(a=>claveF(a)!==claveF(n));f.editado=new Date().toISOString();changed();render()})},true);
const pesoF=f=>(f.foto?3:0)+((f.datos||{}).rel?2:0)+Object.keys(f.datos||{}).length*0.1+(f.alias||[]).length*0.2+(f.nombre.split(" ").length>1?1:0);
function unirFichasDirecto(g,f){g.alias=[...new Set([...(g.alias||[]),f.nombre,...(f.alias||[])])].filter(a=>claveF(a)!==claveF(g.nombre));
  const a=datosP(f),b=datosP(g),m={...a,...b};for(const k of ["tel","email"])m[k]=[...new Set([...(a[k]||[]),...(b[k]||[])])];m.extra=[...(b.extra||[]),...(a.extra||[]).filter(x=>!(b.extra||[]).some(y=>y.k===x.k))];g.datos=normDatosP(m);
  if(!g.foto&&f.foto)g.foto=f.foto;if(f.nota)g.nota=[g.nota,f.nota].filter(Boolean).join("\n\n");for(const v of S.vinculos||[]){if(v.a==="f:"+f.id)v.a="f:"+g.id;if(v.b==="f:"+f.id)v.b="f:"+g.id}
  S.fichas=S.fichas.filter(x=>x!==f);(S.eliminados=S.eliminados||[]).push({id:f.id,fecha:new Date().toISOString()});g.editado=new Date().toISOString();if(typeof TD!=="undefined"&&TD.ficha===f.id)TD.ficha=g.id;changed()}
function tarjetaRepetidos(){const R=posiblesRepetidos();if(!R.length)return"";
  return`<div class="card alerta" id="pRep"><h2>👥 ¿Son la misma persona? (${R.length})</h2><p class="small">Si es la misma, únelas: queda un solo nombre para elegir en toda la app y el otro sigue reconociéndose como apodo. Si alguna está compartida con tu pareja, se une también en su app.</p>
   ${R.map(([a,b,k])=>{const [g,f]=pesoF(a)>=pesoF(b)?[a,b]:[b,a];return`<div class="filters" style="align-items:center;border-top:1px solid var(--line,#ddd);padding-top:4px">${avatarF(g,24)} <b>${esc(g.nombre)}</b> ↔ ${avatarF(f,24)} <b>${esc(f.nombre)}</b><span class="sp"></span>
     <button class="b s p" data-pun="${esc(g.id)}|${esc(f.id)}">Unir en «${esc(g.nombre)}»</button><button class="b s" data-pun="${esc(f.id)}|${esc(g.id)}">en «${esc(f.nombre)}»</button><button class="b s" data-pno="${esc(k)}">No son</button></div>`}).join("")}</div>`}
document.addEventListener("click",ev=>{const u=ev.target.closest&&ev.target.closest("[data-pun]"),n=ev.target.closest&&ev.target.closest("[data-pno]");if(!u&&!n)return;ev.preventDefault();ev.stopPropagation();
  if(n){(S.noDupP=S.noDupP||[]).push(n.dataset.pno);changed();render();return}
  const [gi,fi]=u.dataset.pun.split("|"),g=S.fichas.find(x=>x.id===gi),f=S.fichas.find(x=>x.id===fi);if(!g||!f)return;
  if(!confirm(`¿Unir «${f.nombre}» dentro de «${g.nombre}»? Queda «${g.nombre}» y «${f.nombre}» pasa a ser otro nombre (apodo).`))return;
  const copia=structuredClone(f);unirFichasDirecto(g,f);render();deshacer(`🔀 Unidas en «${g.nombre}»`,()=>{S.fichas.push({...copia,id:uid(),editado:new Date().toISOString()});g.alias=(g.alias||[]).filter(a=>![copia.nombre,...(copia.alias||[])].some(x=>claveF(x)===claveF(a)));changed();render()})},true);
window.addEventListener("load",()=>{
  // elegir personas: siempre un solo nombre por persona
  const fh=familiaHo;familiaHo=function(){try{aliasYoPar()}catch(e){}const r=fh.apply(this,arguments),c=unicosP(r.c),l=unicosP(r.l).filter(n=>!c.some(x=>claveF(x)===claveF(n)));return{c,l}};
  if(typeof famSalud==="function"){const fs=famSalud;famSalud=function(){return unicosP(fs.apply(this,arguments))}}
  if(typeof listaPersonasHtml==="function"){const lp=listaPersonasHtml;listaPersonasHtml=function(){try{aliasYoPar()}catch(e){}return repetidosHtml()+lp.apply(this,arguments)}}});
