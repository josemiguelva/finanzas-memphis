"use strict";
// =====================================================================================================
// Memphis · 👆 ABRIR CON HUELLA O ROSTRO. Usa una llave de acceso (passkey) del teléfono con la extensión PRF:
// el teléfono entrega un secreto solo después de tu huella/rostro, y con ese secreto se descifra tu clave guardada
// en este equipo. Sin huella no hay secreto, y sin secreto la clave guardada no sirve. Cada 14 días pide la clave.
// =====================================================================================================
const HU={k:()=>"memphisHuella"+(typeof SUF_P!=="undefined"?SUF_P:""),dias:14,usando:false};
const huGet=()=>{try{return JSON.parse(localStorage.getItem(HU.k())||"null")}catch(e){return null}};
const huSet=o=>{try{o?localStorage.setItem(HU.k(),JSON.stringify(o)):localStorage.removeItem(HU.k())}catch(e){}};
const b64u=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const deB64u=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"==".slice(0,(4-s.length%4)%4)),c=>c.charCodeAt(0));
async function huPuede(){try{return!!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
async function huSecreto(credId,salt){const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rpId:location.hostname,allowCredentials:[{type:"public-key",id:deB64u(credId)}],userVerification:"required",timeout:60000,extensions:{prf:{eval:{first:deB64u(salt)}}}}});
  const r=a.getClientExtensionResults(),s=r&&r.prf&&r.prf.results&&r.prf.results.first;if(!s)throw new Error("Este teléfono no entrega el secreto de la llave (PRF)");
  const base=await crypto.subtle.importKey("raw",s,"HKDF",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(16),info:new TextEncoder().encode("memphis-huella")},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function activarHuella(){if(!await huPuede()){aviso("Este equipo no tiene huella o rostro disponible para el navegador");return}
  const k=await pedirClave("Escribe tu clave de Memphis para guardarla protegida con tu huella o rostro.");if(!k)return;try{await abrirSobre((await DB.get("estado"))||SOBRE,k)}catch(e){aviso("Esa no es la clave");return}
  try{const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:"Memphis",id:location.hostname},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:"memphis"+(typeof SUF_P!=="undefined"?SUF_P:""),displayName:"Memphis"},
      pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"preferred"},timeout:60000,extensions:{prf:{}}}});
    // algunos gestores (p. ej. Windows Hello) no avisan «PRF» al crear la llave pero sí entregan el secreto al usarla:
    // en vez de rendirse aquí, se prueba enseguida pidiendo la huella una vez más (huSecreto falla con un aviso claro si no llega)
    const credId=b64u(c.rawId),salt=b64u(crypto.getRandomValues(new Uint8Array(32)));aviso("Ahora confirma con tu huella o rostro…");const key=await huSecreto(credId,salt),iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(k));huSet({credId,salt,iv:b64u(iv),ct:b64u(ct),pw:Date.now()});aviso("👆 Listo: la próxima vez abre con tu huella o rostro");render()}
  catch(e){const sinPrf=/PRF/.test(e&&e.message||"");
    if(sinPrf)avisoHuellaPrf();else aviso("No se activó: "+(e.name==="NotAllowedError"?"cancelado":e.message||e))}}
// el gestor de llaves (Bitwarden, Samsung Pass, Windows Hello sin actualizar…) no entregó el secreto que Memphis necesita
function avisoHuellaPrf(){const and=/Android/i.test(navigator.userAgent),win=/Windows/i.test(navigator.userAgent),ios=/iPhone|iPad/i.test(navigator.userAgent);
  const pasos=and?"Vuelve a intentarlo y, cuando aparezca la ventana para guardar la llave, elige <b>Google</b> (no Bitwarden ni Samsung Pass). Si usas Bitwarden, puedes agregar este sitio a sus «Dominios excluidos» para que no se ofrezca aquí."
    :win?"Si usas Bitwarden en el navegador, agrega este sitio a sus «Dominios excluidos» y vuelve a intentarlo eligiendo <b>Google Password Manager</b> o <b>Windows Hello</b>. Windows Hello necesita Windows 11 con la actualización de febrero de 2026 o posterior y Chrome 147 o más nuevo."
    :ios?"Elige guardar la llave en <b>Contraseñas de Apple</b> (iOS 18 o posterior)."
    :"Vuelve a intentarlo eligiendo guardar la llave en Google o en Contraseñas de Apple.";
  dlg("👆 La huella no se pudo activar",`<p>Tu gestor de llaves guardó la llave, pero no entrega el secreto que Memphis usa para cifrar tu clave (se llama PRF). Tus datos están bien; solo falta guardar la llave en otro lado.</p><p>${pasos}</p><p class="small muted">Puedes borrar la llave «Memphis» que quedó en ese gestor; no se usa.</p>`,[["Entendido","p",()=>cerrar()]])}
async function abrirConHuella(){const h=huGet();if(!h||HU.usando)return;HU.usando=true;const E=$("#uE");
  try{const key=await huSecreto(h.credId,h.salt),pw=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:deB64u(h.iv)},key,deB64u(h.ct)));$("#uK").value=pw;HU.desdeHuella=true;$("#uF").requestSubmit();
    setTimeout(()=>{if(!S&&$("#uE")&&$("#uE").textContent.trim()){huSet(null);$("#uE").textContent="La huella tenía guardada una clave anterior. Escribe tu clave y vuelve a activar la huella en Ajustes."}},6000)}
  catch(e){if(E)E.textContent=e.name==="NotAllowedError"?"Cancelado. Puedes escribir tu clave.":"No se pudo con la huella: escribe tu clave. ("+(e.message||e)+")"}finally{HU.usando=false}}
window.addEventListener("load",()=>{
  const poner=()=>{try{const h=huGet(),f=$("#uF");if(h&&f&&!f.dataset.hu){f.dataset.hu=1;const vencida=Date.now()-(h.pw||0)>HU.dias*864e5;
      $("#uF").insertAdjacentHTML("afterbegin",vencida?`<p class="small muted">👆 Por seguridad, cada ${HU.dias} días se pide la clave. Después vuelves a usar la huella.</p>`:`<button class="b p grande" id="uHu" type="button" style="width:100%;margin-bottom:10px">👆 Abrir con huella o rostro</button>`);
      const b=$("#uHu");if(b){b.onclick=abrirConHuella;setTimeout(abrirConHuella,250)}
      $("#uF").addEventListener("submit",()=>{if(!HU.desdeHuella){const x=huGet();if(x){x.pwPend=true;huSet(x)}}HU.desdeHuella=false},true)}}catch(e){}};
  poner();new MutationObserver(poner).observe($("#view")||document.body,{childList:true});
  const dz=window.desbloqueado;if(typeof dz==="function")window.desbloqueado=function(){const r=dz.apply(this,arguments);const h=huGet();if(h&&h.pwPend){h.pw=Date.now();delete h.pwPend;huSet(h)}return r};
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);(async()=>{try{const s=$("#ajs-disp");if(!s||$("#ajHu"))return;const h=huGet();let ok=await huPuede();if(ok&&!h){try{const c=PublicKeyCredential.getClientCapabilities?await PublicKeyCredential.getClientCapabilities():null;ok=!!(c&&(c["extension:prf"]||c.prf))}catch(e){ok=false}}if(!h&&!ok)return; // sin PRF: se usa «Recordar en este dispositivo» con huella, que ya existe
      if($("#ajHu"))return;
      s.insertAdjacentHTML("beforeend",`<div class="card" id="ajHu"><h2>👆 Abrir con huella o rostro</h2><p class="small">${h?"✅ Activado en este equipo. Cada "+HU.dias+" días se pide la clave.":ok?"Tu clave queda guardada en este equipo, cifrada con un secreto que el teléfono solo entrega tras tu huella o rostro.":"Este equipo no ofrece huella o rostro al navegador."}</p>
        <div class="filters">${h?`<button class="b s" id="huOff">Desactivar</button>`:ok?`<button class="b p" id="huOn">Activar</button>`:""}</div></div>`);
      const on=$("#huOn");if(on)on.onclick=activarHuella;const off=$("#huOff");if(off)off.onclick=()=>{huSet(null);aviso("Desactivado");render()}}catch(e){}})();return r}});
