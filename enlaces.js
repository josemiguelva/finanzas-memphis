// =====================================================================================================
// Memphis · 📂 ENLAZAR ARCHIVOS de Dropbox y Google Drive (Docs, Sheets, Slides…) — solo el enlace, nunca el archivo.
// · Botón 📂 en los editores y comandos /dropbox y /drive: abre el selector oficial en una página del Worker (fuera de
//   Memphis, para que esos scripts de terceros no toquen tus datos); lo elegido vuelve como [nombre](enlace).
// · Los enlaces pegados a mano también se muestran con un nombre legible en vez de la dirección completa.
// · Al tocarlos se abren en la app de Dropbox o de Google (celular) o en una pestaña nueva (PC).
// =====================================================================================================
"use strict";
CONFIG_EXTRA.push("enlacesCfg");
MIGRAR_EXTRA.push(st=>{const c=st.enlacesCfg&&typeof st.enlacesCfg==="object"?st.enlacesCfg:{};st.enlacesCfg={gc:/^[\w.-]{10,120}\.apps\.googleusercontent\.com$/.test(c.gc||"")?c.gc:"",gk:/^[\w-]{20,60}$/.test(c.gk||"")?c.gk:"",ga:/^\d{4,20}$/.test(c.ga||"")?c.ga:""}});
function infoEnlace(u){let x;try{x=new URL(u)}catch(e){return null}const h=x.hostname.replace(/^www\./,""),p=x.pathname,dec=s=>{try{return decodeURIComponent(s)}catch(e){return s}};
  if(/(^|\.)dropbox\.com$/.test(h)||h==="db.tt"){const m=p.match(/^\/(?:scl\/)?(fi|fo|s|sh)\/[^/]+\/([^/?#]+)/),n=m?dec(m[2]).replace(/\+/g," "):"";const carpeta=m&&(m[1]==="fo"||m[1]==="sh");return{ico:carpeta?"📁":"📦",nombre:n||(carpeta?"Carpeta de Dropbox":"Archivo de Dropbox"),srv:"Dropbox"}}
  if(h==="docs.google.com"){const t=(p.match(/^\/(document|spreadsheets|presentation|forms|drawings)\//)||[])[1];return{ico:{document:"📄",spreadsheets:"📊",presentation:"📽",forms:"📝",drawings:"🖌"}[t]||"📄",nombre:{document:"Documento de Google",spreadsheets:"Hoja de cálculo de Google",presentation:"Presentación de Google",forms:"Formulario de Google",drawings:"Dibujo de Google"}[t]||"Archivo de Google",srv:"Google"}}
  if(h==="drive.google.com"){const carpeta=/\/folders\//.test(p);return{ico:carpeta?"📁":"🗂",nombre:carpeta?"Carpeta de Google Drive":"Archivo de Google Drive",srv:"Google Drive"}}
  if(h==="1drv.ms"||/(^|\.)onedrive\.live\.com$/.test(h)||/\.sharepoint\.com$/.test(h))return{ico:"☁️",nombre:"Archivo de OneDrive",srv:"OneDrive"};return null}
const icoMime=(m,url)=>{const i=infoEnlace(url);if(m==="carpeta"||/folder/.test(m||""))return"📁";if(/document/.test(m||""))return"📄";if(/spreadsheet|excel|csv/.test(m||""))return"📊";if(/presentation|powerpoint/.test(m||""))return"📽";if(/pdf/.test(m||""))return"📕";if(/image/.test(m||""))return"🖼";return i?i.ico:"🔗"};
// ---------------------------------------------------------------- mostrar nombres legibles
window.addEventListener("load",()=>{
  const m0=window.md;if(typeof m0==="function")window.md=function(){const h=String(m0.apply(this,arguments));if(!/<a href="https:\/\//.test(h))return h;
    return h.replace(/<a href="(https:\/\/[^"]+)"([^>]*)>([^<]*)<\/a>/g,(t,href,attrs,txt)=>{const u=href.replace(/&amp;/g,"&"),i=infoEnlace(u);if(!i)return t;const plano=txt.replace(/&amp;/g,"&");
      const crudo=plano===u||plano.endsWith("…")&&u.startsWith(plano.slice(0,-1))||/^https?:\/\//.test(plano);return`<a href="${href}"${attrs} class="lnkf" title="${esc(i.srv)} · ${esc(u.slice(0,120))}">${crudo?`${i.ico} ${esc(i.nombre)}`:/^\p{Extended_Pictographic}/u.test(plano)?txt:`${i.ico} ${txt}`}</a>`})};
  const eh=window.enlacesHtml;if(typeof eh==="function")window.enlacesHtml=function(e){return String(eh.apply(this,arguments)).replace(/<a href="(https:\/\/[^"]+)"([^>]*)>🔗 ([^<]*)<\/a>/g,(t,href,attrs,txt)=>{const u=href.replace(/&amp;/g,"&"),i=infoEnlace(u);if(!i)return t;const crudo=txt.replace(/&amp;/g,"&")===u;return`<a href="${href}"${attrs} class="lnkf">${i.ico} ${crudo?esc(i.nombre):txt}</a>`})};
});
// ---------------------------------------------------------------- pegar un enlace de Dropbox/Drive → [nombre](enlace)
const AREAS_ENL=["deX","bX","seX","fiNo","etDe"];
document.addEventListener("paste",ev=>{const X=ev.target;if(!X||!AREAS_ENL.includes(X.id))return;const t=(ev.clipboardData&&ev.clipboardData.getData("text/plain")||"").trim();if(!/^https:\/\/\S+$/.test(t))return;const i=infoEnlace(t);if(!i)return;
  const antes=X.value.slice(0,X.selectionStart);if(/\]\($|\($/.test(antes))return;ev.preventDefault();ev.stopImmediatePropagation();const sel=X.value.slice(X.selectionStart,X.selectionEnd).trim();
  const nombre=sel||(i.srv==="Dropbox"&&!/^(Archivo|Carpeta) de/.test(i.nombre)?i.nombre:i.nombre),ins=`[${i.ico} ${nombre}](${t})`,p0=X.selectionStart;X.setRangeText(ins,X.selectionStart,X.selectionEnd,"end");
  if(!sel&&/^(Archivo|Carpeta|Documento|Hoja|Presentación|Formulario|Dibujo) de/.test(nombre)){const a=p0+1+i.ico.length+1;X.setSelectionRange(a,a+nombre.length);aviso("Escribe el nombre que quieras ver en vez de «"+nombre+"»")}
  X.dispatchEvent(new Event("input",{bubbles:true}))},true);
// ---------------------------------------------------------------- selector (Dropbox / Google Drive) a través del Worker
const ENLX={t:null,X:null,pos:0,fin:0,hasta:0};
function proxyW(){const c=S&&S.calext;return c&&c.proxy&&c.clave?{p:String(c.proxy).replace(/\/+$/,""),k:c.clave}:null}
function abrirSelector(srv,X){const w=proxyW();if(!w){alert("Para elegir archivos necesitas tu Worker configurado (Ajustes › Conexiones › 🗓️ Calendarios: dirección y clave).");return}
  const ak=(S.dbx&&S.dbx.appKey)||"",g=S.enlacesCfg||{},gc=g.gc||(S.gmail&&S.gmail.clientId)||"";
  if(srv==="dropbox"&&!ak){alert("Conecta primero Dropbox (Ajustes › Datos).");return}if(srv==="google"&&(!gc||!g.gk||!g.ga)){alert("Falta configurar Google Drive: Ajustes › Conexiones › 📂 Enlazar archivos.");if(typeof irAjustes==="function")irAjustes();return}
  const t=u8b64(crypto.getRandomValues(new Uint8Array(18))).replace(/[^\w-]/g,"x");Object.assign(ENLX,{t,X:X||null,pos:X?X.selectionStart:0,fin:X?X.selectionEnd:0,hasta:Date.now()+5*60e3});
  const q=new URLSearchParams({s:srv,t});if(srv==="dropbox")q.set("ak",ak);else{q.set("gc",gc);q.set("gk",g.gk);q.set("ga",g.ga)}
  const v=window.open(w.p+"/picker?"+q,"memphisPicker","width=760,height=720");if(!v)location.href=w.p+"/picker?"+q;aviso("📂 Elige el archivo en la ventana que se abrió…");setTimeout(revisarPick,2500)}
async function revisarPick(){if(!ENLX.t||Date.now()>ENLX.hasta){ENLX.t=null;return}const w=proxyW();if(!w)return;
  try{const r=await fetch(w.p+"/pick/"+ENLX.t,{headers:{"X-Memphis-Clave":w.k}});const j=r.ok?await r.json():null;if(j&&j.listo){const L=j.archivos||[];ENLX.t=null;ponerEnlaces(L);return}}catch(e){}
  setTimeout(revisarPick,document.hidden?4000:1500)}
window.addEventListener("message",ev=>{if(ev.data&&ev.data.memphisPick&&ev.data.memphisPick===ENLX.t)revisarPick()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&ENLX.t)revisarPick()});
function ponerEnlaces(L){if(!L.length){aviso("No se eligió nada");return}const txt=L.map(f=>{const n=(f.nombre||((infoEnlace(f.url)||{}).nombre)||"Archivo").replace(/[[\]]/g,"");return`[${icoMime(f.mime,f.url)} ${n}](${f.url})`}).join("\n");
  const X=ENLX.X&&ENLX.X.isConnected?ENLX.X:(document.activeElement&&AREAS_ENL.includes(document.activeElement.id)?document.activeElement:null);
  if(X){const a=Math.min(ENLX.pos,X.value.length),b=Math.min(ENLX.fin,X.value.length),pre=a&&!/\n$/.test(X.value.slice(0,a))&&L.length>1?"\n":"";X.setRangeText(pre+txt,a,b,"end");X.dispatchEvent(new Event("input",{bubbles:true}));X.focus();aviso(`📂 ${L.length} enlace${L.length>1?"s":""} agregado${L.length>1?"s":""}`)}
  else{navigator.clipboard.writeText(txt).then(()=>aviso("📂 Enlace copiado: pégalo en tu nota"),()=>alert(txt))}}
// botones en las barras de los editores y comandos /dropbox /drive
function botonesSel(){for(const tb of document.querySelectorAll("#dlgB .tb")){if(tb.querySelector(".bSel"))continue;const X=tb.parentElement.querySelector("textarea")||$("#deX")||$("#bX")||$("#seX");if(!X)continue;
  tb.insertAdjacentHTML("beforeend",'<button type="button" class="b s bSel" title="Enlazar un archivo de Dropbox o Google Drive (solo el enlace)">📂</button>');
  tb.querySelector(".bSel").onclick=()=>{const r=tb.querySelector(".bSel").getBoundingClientRect();abrirMenu([["📦","Desde Dropbox",()=>abrirSelector("dropbox",X)],["🗂","Desde Google Drive (Docs, Sheets, Slides…)",()=>abrirSelector("google",X)]],r.left,r.bottom+4,"Enlazar archivo")}}}
new MutationObserver(()=>{if(document.querySelector("#dlg[open] #dlgB .tb"))botonesSel()}).observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener("load",()=>{if(typeof CMD!=="undefined"){CMD.splice(CMD.findIndex(c=>c[0]==="archivo")+1,0,["dropbox","📦","Enlace de Dropbox","","dropbox"],["drive","🗂","Enlace de Google Drive","","drive"])}
  const ea=window.elegirAt;if(typeof ea==="function")window.elegirAt=function(i){const x=AT.items[i];if(x&&x.cmd&&(x.cmd[4]==="dropbox"||x.cmd[4]==="drive")){const el=AT.el;reemplazarToken(el,"");cerrarAt();abrirSelector(x.cmd[4]==="dropbox"?"dropbox":"google",el);return}return ea.apply(this,arguments)};
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);const s=$("#ajs-con");if(s&&S&&!$("#ajEnl")){s.insertAdjacentHTML("beforeend",tarjetaEnl());bindEnl()}return r}});
function tarjetaEnl(){const g=S.enlacesCfg||{},w=proxyW(),dom=w?w.p.replace(/^https:\/\//,""):"(tu Worker)";
  return`<div class="card" id="ajEnl"><h2>📂 Enlazar archivos (Dropbox y Google Drive)</h2><p class="small">En las notas, el botón 📂 (o escribir <code>/dropbox</code>, <code>/drive</code>) abre el selector y pega el <b>enlace con su nombre</b>. El archivo no se copia a Memphis. También puedes pegar enlaces copiados: se ven con su nombre, no con la dirección.</p>
   <details><summary><b>Dropbox</b> ${S.dbx&&S.dbx.appKey?"· usa tu App key":""}</summary><ol class="small"><li>Entra a dropbox.com/developers/apps › tu app › <b>Settings</b>.</li><li>En <b>Chooser / Saver / Embedder domains</b> agrega <code>${esc(dom)}</code> y guarda.</li></ol></details>
   <details><summary><b>Google Drive</b> ${g.gk&&g.ga?"· configurado ✔":""}</summary><ol class="small"><li>En console.cloud.google.com, en el mismo proyecto del correo: <b>APIs y servicios › Biblioteca</b> › activa <b>Google Picker API</b> y <b>Google Drive API</b>.</li>
     <li><b>Credenciales › tu ID de cliente OAuth (Web)</b> › en «Orígenes de JavaScript autorizados» agrega <code>https://${esc(dom)}</code>.</li><li><b>Credenciales › Crear credenciales › Clave de API</b>; restríngela a «Google Picker API» y a sitios web <code>https://${esc(dom)}/*</code>.</li>
     <li>El <b>número del proyecto</b> está en la página principal del proyecto (Información del proyecto). Si la pantalla de consentimiento está «En prueba», agrega los correos de quienes lo usarán como usuarios de prueba.</li></ol>
     <label class="small">ID de cliente OAuth (si es el mismo del correo, déjalo vacío)<input id="enGc" value="${esc(g.gc)}" placeholder="${esc((S.gmail&&S.gmail.clientId)||"….apps.googleusercontent.com")}"></label>
     <div class="ajg"><label class="small">Clave de API<input id="enGk" value="${esc(g.gk)}" autocomplete="off"></label><label class="small">Número del proyecto<input id="enGa" value="${esc(g.ga)}" inputmode="numeric"></label></div><button class="b s p" id="enG">Guardar</button></details></div>`}
function bindEnl(){const b=$("#enG");if(!b)return;b.onclick=()=>{const gc=$("#enGc").value.trim(),gk=$("#enGk").value.trim(),ga=$("#enGa").value.trim();
  if(gc&&!/^[\w.-]{10,120}\.apps\.googleusercontent\.com$/.test(gc)){alert("El ID de cliente termina en .apps.googleusercontent.com");return}if(gk&&!/^[\w-]{20,60}$/.test(gk)){alert("Esa clave de API no parece válida");return}if(ga&&!/^\d{4,20}$/.test(ga)){alert("El número del proyecto son solo dígitos");return}
  S.enlacesCfg={gc,gk,ga};changed();aviso("📂 Google Drive configurado")}}
