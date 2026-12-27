"use strict";
// =====================================================================================================
// Memphis · 🎙️ VOZ A TEXTO, en español.
//  · Dictar: hablas y se escribe donde está el cursor (Chrome/Edge/Samsung Internet; Brave casi siempre lo bloquea).
//    Lo hace el reconocimiento de voz del navegador (en Chrome, los servidores de Google).
//  · Transcribir: una nota de voz ya grabada, reenviada o compartida (WhatsApp, Telegram) se convierte en texto con
//    Whisper en TU intermediario de Cloudflare (cuota diaria gratuita; el audio no se guarda allá).
// =====================================================================================================
const VOZ={rec:null,el:null,btn:null,base:"",ok:false};
const trListo=()=>!!(S&&S.calext&&S.calext.proxy&&S.calext.clave);
const dictadoSoportado=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
const esBrave=()=>!!(navigator.brave&&typeof navigator.brave.isBrave==="function");
function trAuto(){try{return localStorage.getItem("memphisTrAuto")==="1"}catch(e){return false}} // apagado por defecto: todo a pedido

// ---------------------------------------------------------------- dictado en vivo
function pararDictado(){const r=VOZ.rec;VOZ.rec=null;if(r)try{r.stop()}catch(e){}document.querySelectorAll(".btnDictar").forEach(b=>{b.classList.remove("on");b.innerHTML=b.dataset.txt||"🎙️ Dictar"})}
function dictar(el,btn){if(VOZ.rec){pararDictado();return}
  if(!dictadoSoportado()){aviso(esBrave()?"Brave no permite el dictado. Ábrelo en Chrome, o usa «Grabar audio» y luego «📝 Transcribir».":"Este navegador no permite dictar. Usa «Grabar audio» y luego «📝 Transcribir».");return}
  const R=new (window.SpeechRecognition||window.webkitSpeechRecognition)();R.lang="es-CO";R.continuous=true;R.interimResults=true;R.maxAlternatives=1;
  VOZ.rec=R;VOZ.el=el;VOZ.btn=btn;el.focus();let ini=el.selectionStart,fin=el.selectionEnd,prov="";
  const poner=(t,final)=>{const v=el.value;const antes=v.slice(0,ini),despues=v.slice(ini+prov.length+(fin-ini));let x=t;if(antes&&!/\s$/.test(antes)&&x)x=" "+x;
    el.value=antes+x+despues;if(final){ini+=x.length;prov="";fin=ini}else prov=x;el.selectionStart=el.selectionEnd=ini+(final?0:x.length);el.dispatchEvent(new Event("input",{bubbles:true}))};
  R.onresult=ev=>{let fi="",pr="";for(let i=ev.resultIndex;i<ev.results.length;i++){const t=ev.results[i][0].transcript;if(ev.results[i].isFinal)fi+=t;else pr+=t}
    if(fi){prov&&poner("",false);poner(puntuar(fi),true)}if(pr)poner(pr.trim(),false)};
  R.onerror=ev=>{const m={"not-allowed":"No hay permiso para usar el micrófono.","service-not-allowed":esBrave()?"Brave no permite el dictado. Ábrelo en Chrome, o graba y transcribe.":"El navegador no permite el dictado aquí.","network":esBrave()?"Brave no permite el dictado (necesita los servidores de Google). Usa Chrome, o graba y transcribe.":"Sin conexión para dictar.","no-speech":"No te escuché. Intenta de nuevo.","audio-capture":"No encuentro el micrófono."}[ev.error];if(m)aviso("🎙️ "+m);pararDictado()};
  R.onend=()=>{if(VOZ.rec===R){try{R.start()}catch(e){pararDictado()}}}; // Android corta tras un silencio: sigue hasta que toques «Parar»
  try{R.start()}catch(e){aviso("No se pudo iniciar el dictado");VOZ.rec=null;return}
  document.querySelectorAll(".btnDictar").forEach(b=>{if(b===btn){b.classList.add("on");b.innerHTML=(typeof svgI==="function"?svgI("stop"):"●")+'<span class="nuLb"> Parar</span>'}})}
// «punto», «coma», «nueva línea»… dichos en voz alta
function puntuar(t){t=" "+String(t||"").trim()+" ";const R=[[/\s+punto y aparte\s+/gi,".\n"],[/\s+(nueva l[ií]nea|punto y aparte|salto de l[ií]nea)\s+/gi,"\n"],[/\s+punto y coma\s+/gi,"; "],[/\s+dos puntos\s+/gi,": "],[/\s+coma\s+/gi,", "],[/\s+punto\s+/gi,". "],[/\s+signo de interrogaci[oó]n\s+/gi,"? "],[/\s+(abre|cierra) par[eé]ntesis\s+/gi,m=>/abre/i.test(m)?" (":") "]];
  for(const [r,s] of R)t=t.replace(r,s);t=t.replace(/[ \t]+/g," ").replace(/ ([.,;:?)])/g,"$1").trim();return t.replace(/(^|[.?!]\s+|\n)([a-záéíóúñ])/g,(m,a,b)=>a+b.toUpperCase())}
function botonDictar(ancla,el,donde){if(!ancla||!el||ancla.parentElement&&ancla.parentElement.querySelector(".btnDictar"))return;if(!dictadoSoportado()&&!esBrave())return;
  const b=document.createElement("button");b.type="button";b.className="b s btnDictar";b.dataset.txt=(typeof svgI==="function"?svgI("mic"):"🎙️")+(el&&/#(iq|qc|sq)\b/.test(String(el))?"":"<span class=\"nuLb\"> Dictar</span>");b.classList.add("bico");b.setAttribute("aria-label","Dictar");b.innerHTML=b.dataset.txt;b.title="Dictar: hablas y se escribe (di «punto», «coma», «nueva línea»)";
  b.onclick=ev=>{ev.preventDefault();dictar(typeof el==="function"?el():el,b)};ancla[donde||"before"](b)}

// ---------------------------------------------------------------- transcribir un audio guardado
async function transcribirBytes(bytes,mime){if(typeof iaOn==="function"&&!iaOn())throw new Error("La IA está apagada (Ajustes › ✨ IA).");if(!trListo())throw new Error("Para transcribir hace falta tu intermediario de Cloudflare (Ajustes › Conexiones), con Workers AI activado.");
  const X=S.calext,mod=(()=>{try{return localStorage.getItem("memphisTrModelo")||"nova3"}catch(e){return"nova3"}})(),r=await fetch(X.proxy+"/transcribir?lang=es"+(mod==="nova3"?"&modelo=nova3":""),{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":mime||"audio/webm"},body:bytes});
  if(r.status===501)throw new Error("Falta activar Workers AI en tu intermediario: en Cloudflare, Worker › Configuración › Vinculaciones › Agregar › Workers AI, con el nombre AI. Y actualiza el código del Worker a la versión 7.");
  if(r.status===404)throw new Error("Tu intermediario es de una versión anterior: pega el código nuevo (versión 7) y agrega la vinculación Workers AI con el nombre AI.");
  if(!r.ok)throw new Error((await r.text()).slice(0,200)||"No se pudo transcribir");const j=await r.json();return String(j.text||"").trim()}
// dónde vive el audio: editor abierto (ADJ), nota de Notas o una entrada del Diario en pantalla
function dueñoAudio(au){const sha=au.dataset.mini;if(au.closest("#adjL")&&typeof ADJ!=="undefined"){const a=ADJ.find(x=>x.sha===sha);if(a)return{a,campo:$("#deX")||$("#seX")||$("#bX")}}
  if(au.closest("#nuAdj")&&typeof nuObj==="function"&&NU.id){const x=nuObj(NU.id),a=x&&(x.adjuntos||[]).find(y=>y.sha===sha);if(a)return{a,obj:x,campo:$("#nuX")}}
  const c=au.closest("[data-d]");if(c){const e=(S.diario||[]).find(x=>x.id===c.dataset.d),a=e&&(e.adjuntos||[]).find(y=>y.sha===sha);if(a)return{a,obj:e}}
  for(const k of ["diario","biblio","salud","hogar","mov"])for(const o of S[k]||[]){const a=(o.adjuntos||[]).find(y=>y.sha===sha);if(a)return{a,obj:o}}return null}
function modDe(d){if(d.campo&&d.campo.id==="seX")return"sal";const o=d.obj&&(d.obj.__t||d.obj);if(o&&(S.salud||[]).includes(o))return"sal";if(o&&(S.mov||[]).includes(o))return"fin";if(!d.campo&&!o&&typeof MOD!=="undefined")return MOD;return""}
function textoDueño(d){if(d.campo&&document.body.contains(d.campo))return d.campo.value;const o=d.obj;return o?String(o.texto||o.nota||""):""}
function ponerTranscripcion(d,t){const bloque="> 🎙️ "+t.replace(/\n+/g," ");
  if(d.campo&&document.body.contains(d.campo)){const X=d.campo,v=X.value;X.value=v.replace(/\s*$/,"")+(v.trim()?"\n\n":"")+bloque+"\n";X.dispatchEvent(new Event("input",{bubbles:true}));if(X.id==="nuX"&&typeof guardarNU==="function")guardarNU();return}
  if(d.obj){const k="texto" in d.obj?"texto":"nota" in d.obj?"nota":"texto";d.obj[k]=String(d.obj[k]||"").replace(/\s*$/,"")+(String(d.obj[k]||"").trim()?"\n\n":"")+bloque;d.obj.editado=new Date().toISOString();changed();render()}}
async function transcribirAudio(au,btn){const d=dueñoAudio(au);if(!d){aviso("No encontré ese audio");return}if(typeof iaPermite==="function"&&!iaPermite(modDe(d)))return;
  if(btn){btn.disabled=true;btn.textContent="⏳ Transcribiendo…"}
  try{const b=await bytesAdj(d.a);const t=await transcribirBytes(b,d.a.mime);if(!t){aviso("No se entendió nada en el audio");return}d.a.trans=1;ponerTranscripcion(d,t);aviso("📝 Transcrito")}
  catch(e){alert(e.message)}finally{if(btn&&document.body.contains(btn)){btn.disabled=false;btn.textContent="📝 Transcribir"}}}
function decorarAudios(raiz){(raiz||document).querySelectorAll("audio[data-mini]").forEach(au=>{const p=au.parentElement;if(!p||p.querySelector(".btnTr"))return;
  const b=document.createElement("button");b.type="button";b.className="b s btnTr";b.textContent="📝 Transcribir";b.title="Convertir esta nota de voz en texto";b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();transcribirAudio(au,b)};au.after(b);
  if(typeof proponerDeTexto==="function"){const c=document.createElement("button");c.type="button";c.className="b s btnTr btnIAt";c.textContent="✨ Tareas";c.title="Sacar tareas, eventos y gastos del texto de esta nota (IA)";
    c.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const d=dueñoAudio(au);if(!d)return;if(typeof iaPermite==="function"&&!iaPermite(modDe(d)))return;proponerDeTexto(textoDueño(d))};b.after(c)}})}

// ---------------------------------------------------------------- enganches
window.addEventListener("load",()=>{
  new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==="AUDIO"||n.querySelector&&n.querySelector("audio[data-mini]"))decorarAudios(n.tagName==="AUDIO"?n.parentElement:n)}
    const nx=$("#nuX"),eh=document.querySelector("#nuE .nuEh #nuLeer");if(nx&&eh)botonDictar(eh,()=>$("#nuX"));const da=$("#deAu");if(da&&$("#deX"))botonDictar(da,()=>$("#deX"),"after");
    const iq=$("#iqG")||document.querySelector(".iqbox button.p");if(iq&&$("#iq"))botonDictar(iq,()=>$("#iq"));const qg=$("#qcG");if(qg&&$("#qc"))botonDictar(qg,()=>$("#qc"))}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener("close",ev=>{if(ev.target&&ev.target.id==="dlg")pararDictado()},true);
  // después de grabar en el editor: transcribe solo (si el intermediario lo permite)
  const ad=window.adjuntarArchivos;if(typeof ad==="function")window.adjuntarArchivos=async function(files){const antes=new Set((typeof ADJ!=="undefined"?ADJ:[]).map(a=>a.sha));const r=await ad.apply(this,arguments);
    try{const nuevos=(ADJ||[]).filter(a=>!antes.has(a.sha)&&/^audio\//.test(a.mime||"")&&/^audio_\d/.test(a.original||a.nombre||""));
      if(nuevos.length&&trListo()&&trAuto()&&$("#deX"))for(const a of nuevos){aviso("📝 Transcribiendo la nota de voz…");try{const t=await transcribirBytes(await bytesAdj(a),a.mime);if(t){a.trans=1;ponerTranscripcion({a,campo:$("#deX")},t)}}catch(e){aviso(e.message.slice(0,120))}}}catch(e){}return r};
});
