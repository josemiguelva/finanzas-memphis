"use strict";
// Memphis · 📧 CORREOS A MEMPHIS: lo que envías o reenvías (desde cualquier cuenta) a tu dirección «+memphis» de Gmail
// llega a 📥 Por clasificar con su texto y sus adjuntos (cifrados). Todo va directo entre tu navegador y Google:
// permiso gmail.modify (leer y quitar la etiqueta), dura 1 hora y no se guarda. Ni el Worker ni nadie más ve los correos.
const GMI={token:"",exp:0,estado:"",ocupado:false};
DE_BA.correo="📧 Correo";
MIGRAR_EXTRA.push(st=>{const g=st.gmailIn&&typeof st.gmailIn==="object"?st.gmailIn:{};st.gmailIn={cuenta:/^[^\s@]+@[^\s@]+$/.test(String(g.cuenta||""))?String(g.cuenta).slice(0,120):"",etiqueta:String(g.etiqueta||"Memphis").trim().slice(0,60)||"Memphis",ult:/^\d{4}-\d\d-\d\dT/.test(String(g.ult||""))?String(g.ult):""}});
CONFIG_EXTRA.push("gmailIn");
const idClienteG=()=>(S.gmail&&S.gmail.clientId)||(S.enlacesCfg&&S.enlacesCfg.gc)||"";
const aliasMemphis=c=>{const m=String(c||"").match(/^([^@+]+)(?:\+[^@]*)?@(.+)$/);return m?`${m[1]}+memphis@${m[2]}`:""};
function permisoLeer(){if(GMI.token&&Date.now()<GMI.exp-60000)return Promise.resolve(GMI.token);
  return new Promise((ok,ko)=>{const cid=idClienteG();if(!cid){ko(new Error("Falta el ID de cliente de Google (Ajustes › Correo con Gmail)."));return}GMI.estado=b64url(crypto.getRandomValues(new Uint8Array(16)));
    const u="https://accounts.google.com/o/oauth2/v2/auth?"+new URLSearchParams({client_id:cid,redirect_uri:redirOAuth(),response_type:"token",scope:"https://www.googleapis.com/auth/gmail.modify",state:GMI.estado,include_granted_scopes:"true",...(S.gmailIn.cuenta?{login_hint:S.gmailIn.cuenta}:{})});
    const w=window.open(u,"memphisGoogle","width=480,height=640");if(!w){ko(new Error("Permite las ventanas emergentes para conectar con Google"));return}
    const fin=(f,v)=>{removeEventListener("message",onm);clearInterval(iv);f(v)};
    const onm=ev=>{if(ev.origin!==location.origin||!ev.data||!ev.data.memphisOAuth||ev.data.state!==GMI.estado)return;if(ev.data.error)return fin(ko,new Error(ev.data.error==="access_denied"?"No diste el permiso en Google":"Google: "+ev.data.error));GMI.token=ev.data.token;GMI.exp=Date.now()+(ev.data.exp||3600)*1000;fin(ok,GMI.token)};
    addEventListener("message",onm);const iv=setInterval(()=>{if(w.closed)setTimeout(()=>{if(!GMI.token||Date.now()>GMI.exp)fin(ko,new Error("Se cerró la ventana de Google"))},600)},800)})}
async function gapiG(ruta,op){const t=await permisoLeer();const r=await fetch("https://gmail.googleapis.com/gmail/v1/users/me/"+ruta,{...(op||{}),headers:{Authorization:"Bearer "+t,...(op&&op.body?{"Content-Type":"application/json"}:{})}});
  if(r.status===401){GMI.token="";throw new Error("El permiso de Google venció: vuelve a intentarlo")}if(r.status===403){const j=await r.json().catch(()=>({}));throw new Error((j.error&&j.error.message)||"Google no dio permiso para leer el correo")}if(!r.ok)throw new Error("Gmail respondió "+r.status);return r.json()}
const b64uBytes=s=>{s=String(s||"").replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const b64uTxt=s=>new TextDecoder("utf-8").decode(b64uBytes(s));
function partesG(p,out){out=out||{txt:"",html:"",adj:[]};if(!p)return out;const mt=String(p.mimeType||"").toLowerCase(),fn=p.filename||"";
  if(fn&&p.body&&(p.body.attachmentId||p.body.data))out.adj.push({nombre:fn,mime:mt||"application/octet-stream",id:p.body.attachmentId||"",data:p.body.data||"",tam:p.body.size||0});
  else if(mt==="text/plain"&&p.body&&p.body.data)out.txt+=(out.txt?"\n\n":"")+b64uTxt(p.body.data);
  else if(mt==="text/html"&&p.body&&p.body.data)out.html+=b64uTxt(p.body.data);
  for(const q of p.parts||[])partesG(q,out);return out}
async function traerCorreos(){if(GMI.ocupado)return;GMI.ocupado=true;const E=document.querySelectorAll(".gmEstado");const st=t=>E.forEach(e=>e.textContent=t);
  try{st("Conectando con Google…");const et=S.gmailIn.etiqueta||"Memphis";const L=(await gapiG("labels")).labels||[];let lab=L.find(l=>normK(l.name)===normK(et));
    if(!lab){lab=await gapiG("labels",{method:"POST",body:JSON.stringify({name:et,labelListVisibility:"labelShow",messageListVisibility:"show"})});st(`Creé la etiqueta «${et}» en tu Gmail. Aún no hay correos.`);GMI.ocupado=false;return}
    const ids=[];let pt="";do{const r=await gapiG(`messages?labelIds=${encodeURIComponent(lab.id)}&maxResults=100${pt?"&pageToken="+pt:""}`);for(const m of r.messages||[])ids.push(m.id);pt=r.nextPageToken||""}while(pt&&ids.length<500);
    if(!ids.length){st("No hay correos nuevos con la etiqueta «"+et+"».");GMI.ocupado=false;return}
    let n=0,adjN=0,err=0;for(const id of ids){st(`Trayendo ${n+1} de ${ids.length}…`);try{
        if((S.bandeja||[]).some(x=>x.id==="gm-"+id)){await gapiG(`messages/${id}/modify`,{method:"POST",body:JSON.stringify({removeLabelIds:[lab.id]})});continue}
        const m=await gapiG(`messages/${id}?format=full`),H={};for(const h of (m.payload&&m.payload.headers)||[])H[h.name.toLowerCase()]=h.value;const P=partesG(m.payload);
        let cuerpo=P.txt.trim()||(P.html?htmlAMd(P.html):"")||m.snippet||"";cuerpo=cuerpo.replace(/\r\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim();
        const files=[];for(const a of P.adj){if(/^image\//.test(a.mime)&&a.tam&&a.tam<8000)continue; // logos y firmas
          try{const d=a.data||(await gapiG(`messages/${id}/attachments/${a.id}`)).data;files.push(new File([b64uBytes(d)],a.nombre,{type:a.mime}));adjN++}catch(e){err++}}
        const de=(H.from||"").replace(/"/g,""),fecha=m.internalDate?new Date(+m.internalDate).toISOString():new Date().toISOString();
        const it=await aBandeja({de:"correo",id:"gm-"+id,titulo:(H.subject||"(sin asunto)").slice(0,300),texto:`✉️ De: ${de}${H.to?`\nPara: ${H.to}`:""}\n\n${cuerpo}`.slice(0,50000),url:`https://mail.google.com/mail/u/0/#all/${m.threadId||id}`,files,fecha});
        if(it){n++}await gapiG(`messages/${id}/modify`,{method:"POST",body:JSON.stringify({removeLabelIds:[lab.id]})})}catch(e){err++;if(/venció|permiso/.test(e.message))throw e}}
    S.gmailIn.ult=new Date().toISOString();changed();st(`✅ ${n} correo${n===1?"":"s"} a 📥 Por clasificar${adjN?` · ${adjN} adjuntos`:""}${err?` · ${err} con problemas`:""}`);if(typeof render==="function"&&!document.querySelector("dialog[open]"))render()}
  catch(e){st("✗ "+e.message)}finally{GMI.ocupado=false}}
function tarjetaCorreoIn(){const g=S.gmailIn,al=aliasMemphis(g.cuenta||(S.gmail&&S.gmail.remitente)||"tucorreo@gmail.com");
  return`<div class="card" id="gmInCard"><h2>📧 Enviar correos a Memphis</h2><p class="small">Envía o reenvía, desde cualquier cuenta, a <b>${esc(al)}</b> y el correo llega a 📥 Por clasificar con sus adjuntos. Los traes con «✉️ Traer correos».</p>
   <details class="small"><summary><b>Configurarlo (una vez)</b></summary><ol>
    <li>En Gmail (${esc(g.cuenta||"tu cuenta")}) › ⚙️ › Ver toda la configuración › <b>Filtros y direcciones bloqueadas</b> › Crear un filtro.</li>
    <li>En «Para» escribe <code>${esc(al)}</code> › Crear filtro › marca <b>Saltar Recibidos (archivar)</b> y <b>Aplicar la etiqueta: ${esc(g.etiqueta)}</b> (créala) › Crear filtro.</li>
    <li>En Google Cloud (el mismo proyecto del correo) › Pantalla de consentimiento › <b>Acceso a datos</b>: agrega el permiso <code>gmail.modify</code>. Tu correo y el de tu pareja deben estar como usuarios de prueba.</li>
    <li>Desde la UNAL, Outlook u otra cuenta: reenvía a esa dirección (o crea en esa cuenta una regla de reenvío automático).</li></ol></details>
   <div class="g2c"><div><label class="small">Cuenta de Gmail que recibe</label><input id="gmiC" type="email" value="${esc(g.cuenta)}" placeholder="${esc((S.gmail&&S.gmail.remitente)||"tucorreo@gmail.com")}"></div><div><label class="small">Etiqueta</label><input id="gmiE" value="${esc(g.etiqueta)}"></div></div>
   <div class="filters"><button class="b s" id="gmiG">Guardar</button><button class="b s p gmTraer">✉️ Traer correos</button><span class="small gmEstado">${g.ult?"Última vez: "+esc(g.ult.slice(0,16).replace("T"," ")):""}</span></div>
   ${idClienteG()?"":'<p class="small warn">Falta el ID de cliente de Google: ponlo en la tarjeta «✉️ Correo con Gmail».</p>'}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".gmTraer");if(!b)return;e.preventDefault();e.stopPropagation();traerCorreos()},true);
window.addEventListener("load",()=>{
  const vc=window.vClasificar;if(typeof vc==="function")window.vClasificar=function(){const h=vc.apply(this,arguments);if(!S.gmailIn||!idClienteG())return h;return h.replace('<span class="sp"></span>','<span class="sp"></span><button class="b s gmTraer" title="Traer los correos enviados a tu dirección +memphis">✉️ Traer correos</button><span class="small muted gmEstado"></span>')};
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);const s=$("#ajs-con")||$("#ajs-datos");
    if(s&&S&&!$("#gmInCard")){const ref=$("#gmCard");(ref&&ref.parentElement===s?ref:null)?ref.insertAdjacentHTML("afterend",tarjetaCorreoIn()):s.insertAdjacentHTML("beforeend",tarjetaCorreoIn());
      bindGmIn()}return r}});
function bindGmIn(){const b=$("#gmiG");if(b)b.onclick=()=>{const c=$("#gmiC").value.trim();if(c&&!/^[^\s@]+@[^\s@]+$/.test(c)){aviso("Revisa el correo");return}S.gmailIn.cuenta=c;S.gmailIn.etiqueta=$("#gmiE").value.trim()||"Memphis";changed();aviso("Guardado");$("#gmInCard").outerHTML=tarjetaCorreoIn();bindGmIn()}}
