"use strict";
// Memphis · 📧 CORREOS A MEMPHIS: lo que envías o reenvías (desde cualquier cuenta) a tu dirección «+memphis» de Gmail
// llega a 📥 Por clasificar con su texto y sus adjuntos (cifrados). Todo va directo entre tu navegador y Google:
// permiso gmail.modify (leer y quitar la etiqueta), dura 1 hora y no se guarda. Ni el Worker ni nadie más ve los correos.
const GMI={token:"",exp:0,estado:"",ocupado:false};
DE_BA.correo="📧 Correo";
MIGRAR_EXTRA.push(st=>{const g=st.gmailIn&&typeof st.gmailIn==="object"?st.gmailIn:{};st.gmailIn={cuenta:/^[^\s@]+@[^\s@]+$/.test(String(g.cuenta||""))?String(g.cuenta).slice(0,120):"",etiqueta:String(g.etiqueta||"Memphis").trim().slice(0,60)||"Memphis",ult:/^\d{4}-\d\d-\d\dT/.test(String(g.ult||""))?String(g.ult):"",auto:g.auto===true}});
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
    let n=0,adjN=0,err=0;const nuevos=[];for(const id of ids){st(`Trayendo ${n+1} de ${ids.length}…`);try{
        if((S.bandeja||[]).some(x=>x.id==="gm-"+id)){await gapiG(`messages/${id}/modify`,{method:"POST",body:JSON.stringify({removeLabelIds:[lab.id]})});continue}
        const m=await gapiG(`messages/${id}?format=full`),H={};for(const h of (m.payload&&m.payload.headers)||[])H[h.name.toLowerCase()]=h.value;const P=partesG(m.payload);
        let cuerpo=P.txt.trim()||(P.html?htmlAMd(P.html):"")||m.snippet||"";cuerpo=cuerpo.replace(/\r\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim();
        const files=[];for(const a of P.adj){if(/^image\//.test(a.mime)&&a.tam&&a.tam<8000)continue; // logos y firmas
          try{const d=a.data||(await gapiG(`messages/${id}/attachments/${a.id}`)).data;files.push(new File([b64uBytes(d)],a.nombre,{type:a.mime}));adjN++}catch(e){err++}}
        const de=(H.from||"").replace(/"/g,""),fecha=m.internalDate?new Date(+m.internalDate).toISOString():new Date().toISOString();
        const it=await aBandeja({de:"correo",id:"gm-"+id,titulo:(H.subject||"(sin asunto)").slice(0,300),texto:`✉️ De: ${de}${H.to?`\nPara: ${H.to}`:""}\n\n${cuerpo}`.slice(0,50000),url:`https://mail.google.com/mail/u/0/#all/${m.threadId||id}`,files,fecha});
        if(it){n++;nuevos.push(it)}await gapiG(`messages/${id}/modify`,{method:"POST",body:JSON.stringify({removeLabelIds:[lab.id]})})}catch(e){err++;if(/venció|permiso/.test(e.message))throw e}}
    S.gmailIn.ult=new Date().toISOString();let auto=0;if(S.gmailIn.auto){const L=nuevos.filter(x=>x.correo&&x.correo.area!=="otros"&&(S.bandeja||[]).includes(x));auto=L.length;if(L.length)guardarCorreos(L.map(o=>({o})))}changed();st(`✅ ${n} correo${n===1?"":"s"}${auto?` · ${auto} guardados solos por área`:""} a 📥 Por clasificar${adjN?` · ${adjN} adjuntos`:""}${err?` · ${err} con problemas`:""}`);if(typeof render==="function"&&!document.querySelector("dialog[open]"))render()}
  catch(e){st("✗ "+e.message)}finally{GMI.ocupado=false}}
function tarjetaCorreoIn(){const g=S.gmailIn,al=aliasMemphis(g.cuenta||(S.gmail&&S.gmail.remitente)||"tucorreo@gmail.com");
  return`<div class="card" id="gmInCard"><h2>📧 Enviar correos a Memphis</h2><p class="small">Envía o reenvía, desde cualquier cuenta, a <b>${esc(al)}</b> y el correo llega a 📥 Por clasificar con sus adjuntos. Los traes con «✉️ Traer correos».</p>
   <details class="small"><summary><b>Configurarlo (una vez)</b></summary><ol>
    <li>En Gmail (${esc(g.cuenta||"tu cuenta")}) › ⚙️ › Ver toda la configuración › <b>Filtros y direcciones bloqueadas</b> › Crear un filtro.</li>
    <li>En «Para» escribe <code>${esc(al)}</code> › Crear filtro › marca <b>Saltar Recibidos (archivar)</b> y <b>Aplicar la etiqueta: ${esc(g.etiqueta)}</b> (créala) › Crear filtro.</li>
    <li>En Google Cloud (el mismo proyecto del correo) › Pantalla de consentimiento › <b>Acceso a datos</b>: agrega el permiso <code>gmail.modify</code>. Tu correo y el de tu pareja deben estar como usuarios de prueba.</li>
    <li>Desde la UNAL, Outlook u otra cuenta: reenvía a esa dirección (o crea en esa cuenta una regla de reenvío automático).</li></ol></details>
   <details class="small"><summary><b>Reglas de remitentes</b> (${(S.remitentes||[]).length}) · cómo se clasifican</summary><p class="muted">Memphis reconoce solo la U (y sus dependencias por el nombre: decanaturas, vicerrectorías, Secretaría de Facultad…), la salud (EPS, clínicas, los comercios de Salud del catálogo), la casa (administración, servicios), los comercios del catálogo y los avisos automáticos. Si alguno queda mal, tócalo en Por clasificar y marca «Recordar».</p>
    ${(S.remitentes||[]).map((r,i)=>`<div class="vrow"><span style="flex:1;min-width:0;overflow-wrap:anywhere">${esc(r.patron)}</span><span>${AREAS_C[r.area]||""} · ${esc(r.unidad)}</span><button class="b s" data-rmx="${i}">✕</button></div>`).join("")}</details>
   <div class="g2c"><div><label class="small">Cuenta de Gmail que recibe</label><input id="gmiC" type="email" value="${esc(g.cuenta)}" placeholder="${esc((S.gmail&&S.gmail.remitente)||"tucorreo@gmail.com")}"></div><div><label class="small">Etiqueta</label><input id="gmiE" value="${esc(g.etiqueta)}"></div></div>
   <label class="small"><input type="checkbox" id="gmiAu" ${g.auto?"checked":""}> Al traerlos, <b>guardarlos solos</b> en su área (Biblioteca › 📧 o Salud). Los que no reconozca quedan en 📥 Por clasificar.</label>
   <div class="filters"><button class="b s" id="gmiG">Guardar</button><button class="b s p gmTraer">✉️ Traer correos</button><span class="small gmEstado">${g.ult?"Última vez: "+esc(g.ult.slice(0,16).replace("T"," ")):""}</span></div>
   ${idClienteG()?"":'<p class="small warn">Falta el ID de cliente de Google: pégalo en la tarjeta «✉️ Correo con Gmail» (aquí mismo, en 🔌 Conexiones) y pulsa Guardar.</p>'}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".gmTraer");if(!b)return;e.preventDefault();e.stopPropagation();traerCorreos()},true);
window.addEventListener("load",()=>{
  const vc=window.vClasificar;if(typeof vc==="function")window.vClasificar=function(){const h=vc.apply(this,arguments);if(!S.gmailIn||!idClienteG())return h;return h.replace('<span class="sp"></span>','<span class="sp"></span><button class="b s gmTraer" title="Traer los correos enviados a tu dirección +memphis">✉️ Traer correos</button><span class="small muted gmEstado"></span>')};
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);const s=$("#ajs-con")||$("#ajs-datos");
    if(s&&S&&!$("#gmInCard")){const ref=$("#gmCard");(ref&&ref.parentElement===s?ref:null)?ref.insertAdjacentHTML("afterend",tarjetaCorreoIn()):s.insertAdjacentHTML("beforeend",tarjetaCorreoIn());
      bindGmIn()}return r}});
function bindGmIn(){document.querySelectorAll("[data-rmx]").forEach(x=>x.onclick=()=>{S.remitentes.splice(+x.dataset.rmx,1);changed();$("#gmInCard").outerHTML=tarjetaCorreoIn();bindGmIn()});const b=$("#gmiG");if(b)b.onclick=()=>{const c=$("#gmiC").value.trim();if(c&&!/^[^\s@]+@[^\s@]+$/.test(c)){aviso("Revisa el correo");return}S.gmailIn.cuenta=c;S.gmailIn.etiqueta=$("#gmiE").value.trim()||"Memphis";S.gmailIn.auto=!!($("#gmiAu")&&$("#gmiAu").checked);changed();aviso("Guardado");$("#gmInCard").outerHTML=tarjetaCorreoIn();bindGmIn()}}

// =====================================================================================================
// 📧 CORREOS ORDENADOS: fecha original del reenvío, remitente original y clasificación por área y unidad
// (💼 UNAL y sus dependencias, 🩺 salud, 🏠 casa, 🛒 comercios, 🔔 avisos…), con reglas que tú corriges.
// =====================================================================================================
const AREAS_C={trabajo:"💼 Trabajo",salud:"🩺 Salud",casa:"🏠 Casa",compras:"🛒 Compras",finanzas:"💰 Finanzas",familia:"👨‍👩‍👧 Familia",avisos:"🔔 Avisos",otros:"📧 Otros"};
MIGRAR_EXTRA.push(st=>{st.remitentes=(Array.isArray(st.remitentes)?st.remitentes:[]).filter(r=>r&&String(r.patron||"").trim()).map(r=>({patron:String(r.patron).trim().slice(0,200),area:AREAS_C[r.area]?r.area:"otros",unidad:String(r.unidad||"").trim().slice(0,120)})).slice(0,1000)});
CONFIG_EXTRA.push("remitentes");
// Dependencias de la U (nombres públicos): se reconocen por el nombre del remitente o el asunto.
const UNID_U=[[/vicerrector/i,"Vicerrectoría"],[/\brector[ií]a\b|\brector\b/i,"Rectoría"],[/vicedecan/i,"Vicedecanatura"],[/decan/i,"Decanatura"],[/secretar[ií]a\s+(de\s+)?(la\s+)?facultad/i,"Secretaría de Facultad"],
  [/direcci[oó]n\s+acad[eé]mica/i,"Dirección Académica"],[/coordinaci[oó]n\s+acad[eé]mica/i,"Coordinación Académica"],[/coordinaci[oó]n\s+curricular|direcci[oó]n\s+curricular/i,"Dirección Curricular"],
  [/departamento\s+de\s+qu[ií]mica|direcci[oó]n.*qu[ií]mica/i,"Dirección de Química"],[/bienestar/i,"Bienestar"],[/posgrado/i,"Posgrados"],[/investigaci[oó]n|hermes|dieb/i,"Investigación"],[/biblioteca/i,"Bibliotecas"],[/talento humano|personal acad/i,"Talento Humano"],[/tecnolog[ií]as|soporte|dned/i,"Tecnología"]];
const MESES_ALL={ene:0,enero:0,jan:0,january:0,feb:1,febrero:1,february:1,mar:2,marzo:2,march:2,abr:3,abril:3,apr:3,april:3,may:4,mayo:4,jun:5,junio:5,june:5,jul:6,julio:6,july:6,ago:7,agosto:7,aug:7,august:7,sep:8,sept:8,septiembre:8,setiembre:8,september:8,oct:9,octubre:9,october:9,nov:10,noviembre:10,november:10,dic:11,diciembre:11,dec:11,december:11};
function fechaLibre(t){t=String(t||"").toLowerCase().replace(/ | /g," ");const iso=t.match(/(\d{4})-(\d\d)-(\d\d)[ t](\d\d):(\d\d)/);if(iso)return new Date(+iso[1],+iso[2]-1,+iso[3],+iso[4],+iso[5]);
  const num=t.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);let d=null,m=null,y=null;if(num){d=+num[1];m=+num[2]-1;y=+num[3]}
  else{const a=t.match(/\b(\d{1,2})\s+(?:de\s+)?([a-záéíóú]{3,10})\.?,?\s+(?:de\s+)?(\d{4})/),b=t.match(/\b([a-z]{3,10})\.?\s+(\d{1,2}),?\s+(\d{4})/);
    if(a&&MESES_ALL[a[2].normalize("NFD").replace(/[̀-ͯ]/g,"")]!=null){d=+a[1];m=MESES_ALL[a[2].normalize("NFD").replace(/[̀-ͯ]/g,"")];y=+a[3]}else if(b&&MESES_ALL[b[1]]!=null){d=+b[2];m=MESES_ALL[b[1]];y=+b[3]}}
  if(y==null)return null;const h=t.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(a\.?\s?m\.?|p\.?\s?m\.?|am|pm)?/);let H=0,M=0;if(h){H=+h[1];M=+h[2];const ap=(h[3]||"").replace(/[\s.]/g,"");if(ap==="pm"&&H<12)H+=12;if(ap==="am"&&H===12)H=0}
  const r=new Date(y,m,d,H,M);return isNaN(r)?null:r}
const limpiaAsunto=s=>{let t=String(s||"").trim(),a;do{a=t;t=t.replace(/^(fwd?|rv|re|res|reenv(iar|iado)?|tr|aw|wg)\s*:\s*/i,"")}while(t!==a);return t};
function parseReenvio(cuerpo){const L=String(cuerpo||"").split("\n");let i=L.findIndex(l=>/^-{3,}\s*(forwarded message|mensaje reenviado|original message|mensaje original)\s*-{3,}/i.test(l.trim()));const i0=i;
  if(i<0)i=L.findIndex((l,k)=>/^\*{0,2}(de|from)\*{0,2}\s*:/i.test(l.trim())&&L.slice(k+1,k+9).some(x=>/^\*{0,2}(enviado|sent|date|fecha)\*{0,2}\s*:/i.test(x.trim())));else i++;
  if(i<0)return null;const H={};let k=i;for(;k<Math.min(L.length,i+20);k++){if(!L[k].trim())continue;const m=L[k].replace(/\*\*/g,"").match(/^\s*(de|from|date|fecha|enviado|sent|subject|asunto|to|para|cc)\s*:\s*(.*)$/i);if(!m){if(Object.keys(H).length)break;continue}H[m[1].toLowerCase()]=m[2].trim()}
  const de=H.de||H.from||"";if(!de)return null;const f=fechaLibre(H.date||H.fecha||H.enviado||H.sent||"");const em=(de.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)||[])[0]||"";
  return{de:de.replace(/<[^>]*>/,"").replace(/["*]/g,"").replace(/\[?mailto:[^\]]*\]?/g,"").trim()||em,email:em.toLowerCase(),fecha:f,asunto:H.asunto||H.subject||"",para:H.para||H.to||"",resto:L.slice(k).join("\n").trim(),pre:L.slice(0,i0>=0?i0:Math.max(0,i)).join("\n").trim()}}
function clasificarCorreo(email,nombre,asunto){const e=String(email||"").toLowerCase(),n=String(nombre||""),t=n+" "+(asunto||""),dom=(e.split("@")[1]||"");
  for(const r of S.remitentes||[]){const p=r.patron.toLowerCase();const ok=p.includes("@")?(p.startsWith("@")?e.endsWith(p):e===p):normK(t+" "+e).includes(normK(p));if(ok)return{area:r.area,unidad:r.unidad||n}}
  const per=(S.fichas||[]).find(f=>f.tipo==="persona"&&((f.datos&&f.datos.email)||[]).some(x=>String(x).toLowerCase()===e));
  if(/unisalud|bienestar.*salud|servicio m[eé]dico/i.test(e+" "+n))return{area:"salud",unidad:"Unisalud"};
  if(/(^|\.)unal\.edu\.co$/.test(dom)){const u=UNID_U.find(([rx])=>rx.test(n)||rx.test(asunto||""));return{area:"trabajo",unidad:u?u[1]:per?per.nombre:"UNAL"}}
  if(per)return{area:/famil|hij|espos|pareja|mam|pap/i.test((per.datos&&(per.datos.rel||per.datos.grupo))||"")?"familia":"otros",unidad:per.nombre};
  const c=typeof comercioEnTexto==="function"?(comercioEnTexto(n)||comercioEnTexto(dom.split(".")[0])):null;
  if(c){const k=normK(c.categoria||"");return{area:/salud/.test(k)?"salud":/servicio|casa|hogar|famil|impuesto/.test(k)?"casa":/banco|pago|leasing|interes/.test(k)?"finanzas":"compras",unidad:c.nombre}}
  if(/\b(eps|ips|cl[ií]nica|hospital|laboratorio|cita m[eé]dica|unisalud|compensar|sura|colsanitas|sanitas|droguer[ií]a|vacuna|odontol)/i.test(normK(t)))return{area:"salud",unidad:n||dom};
  if(/\b(administraci[oó]n|conjunto|copropiedad|propiedad horizontal|acueducto|enel|vanti|codensa)\b/i.test(t))return{area:"casa",unidad:n||dom};
  if(/no-?reply|notific|newsletter|bolet[ií]n|info@|noticias|mailer/i.test(e+" "+n))return{area:"avisos",unidad:n||dom};
  return{area:"otros",unidad:n||dom}}
// Al traer: fecha original, remitente original y clasificación
if(typeof aBandeja==="function"){const _aBa=aBandeja;aBandeja=async function(o){if(!o||(o.de!=="correo"&&!parseReenvio(String(o.texto||""))))return _aBa.apply(this,arguments);
  const m=String(o.texto||"").match(/^✉️ De: (.*)\n(?:Para: (.*)\n)?\n([\s\S]*)$/),deH=m?m[1]:"",paraH=m?m[2]||"":"",cuerpo=m?m[3]:o.texto||"";const fw=parseReenvio(cuerpo),recibido=o.fecha||new Date().toISOString();
  const de=fw?fw.de:deH.replace(/<[^>]*>/,"").trim(),email=fw?fw.email:((deH.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)||[])[0]||"").toLowerCase(),fechaO=fw&&fw.fecha?fw.fecha.toISOString():recibido,ext=limpiaAsunto(o.titulo),bang=(ext.match(/^\s*!!\s*(\p{Extended_Pictographic}\uFE0F?)?\s*/u)||[""])[0],asunto=bang+limpiaAsunto(fw&&fw.asunto?fw.asunto:ext.slice(bang.length));
  const cl=clasificarCorreo(email,de,asunto.slice(bang.length)),fO=new Date(fechaO),dias=Math.abs((new Date(recibido)-fO)/864e5);
  const enc=`✉️ De: ${de}${email&&!de.includes(email)?" <"+email+">":""}\n📅 ${fechaLarga(fISO(fO))} ${String(fO.getHours()).padStart(2,"0")}:${String(fO.getMinutes()).padStart(2,"0")}${fw&&dias>=1?` · reenviado el ${fechaLarga(fISO(new Date(recibido)))}`:""}${(fw&&fw.para)||paraH?`\nPara: ${(fw&&fw.para)||paraH}`:""}`;
  const it=await _aBa.call(this,{...o,titulo:asunto||o.titulo,texto:(enc+"\n\n"+(fw&&fw.pre&&fw.pre.length>3?fw.pre+"\n\n---\n\n":"")+(fw?fw.resto:cuerpo)).slice(0,50000),fecha:fechaO});
  if(it){it.correo={de,email,para:((fw&&fw.para)||paraH).slice(0,300),recibido,reenv:!!fw,area:cl.area,unidad:cl.unidad};changed()}return it}}
// ---------------------------------------------------------------- Por clasificar: chips, filtro por área y guardar como correo
const CLA={area:""};
function etiquetaCorreo(x){const c=x.correo;if(!c)return"";const fo=fISO(new Date(x.fecha)),fr=c.recibido?fISO(new Date(c.recibido)):"";
  return`<span class="crc"><button type="button" class="chip crA" data-cra="${esc(x.id)}" title="Cambiar la clasificación">${AREAS_C[c.area]||"📧"} · ${esc(c.unidad||c.de||"")}</button> <span class="small muted">📅 ${esc(fechaCorta(fo))} ${fo.slice(0,4)}${c.reenv&&fr&&fr!==fo?` · reenviado ${esc(fechaCorta(fr))}`:""}</span></span>`}
function reclasificar(id){const x=(S.bandeja||[]).find(y=>y.id===id);if(!x||!x.correo)return;const c=x.correo;
  dlg("📧 Clasificar correo",`<p class="small">De: <b>${esc(c.de)}</b> ${c.email?`&lt;${esc(c.email)}&gt;`:""}</p><div class="chips" id="rcA">${Object.entries(AREAS_C).map(([k,l])=>`<button type="button" class="fchip ${c.area===k?"on":""}" data-a="${k}">${l}</button>`).join("")}</div>
    <label>Unidad, dependencia o comercio</label><input id="rcU" value="${esc(c.unidad)}" style="width:100%" list="rcUL"><datalist id="rcUL">${[...new Set([...UNID_U.map(u=>u[1]),...(S.remitentes||[]).map(r=>r.unidad),...(S.bandeja||[]).map(b=>b.correo&&b.correo.unidad)].filter(Boolean))].map(u=>`<option value="${esc(u)}">`).join("")}</datalist>
    <label class="small"><input type="checkbox" id="rcR" checked> Recordar para ${c.email?`<b>${esc(c.email)}</b>`:"este remitente"}${c.email&&!/gmail|hotmail|outlook|yahoo/.test(c.email)?` <select id="rcQ"><option value="email">solo esta dirección</option><option value="dom">todo @${esc(c.email.split("@")[1])}</option></select>`:""}</label>`,
    [["Cancelar","",cerrar],["Guardar","p",()=>{const a=$("#rcA .on").dataset.a,u=$("#rcU").value.trim();const pat=$("#rcR").checked?(($("#rcQ")&&$("#rcQ").value==="dom")?"@"+c.email.split("@")[1]:c.email||c.de):"";
      for(const b of S.bandeja||[])if(b.correo&&(b===x||(pat&&(pat.startsWith("@")?b.correo.email.endsWith(pat):b.correo.email===pat||b.correo.de===pat)))){b.correo.area=a;b.correo.unidad=u;b.editado=new Date().toISOString()}
      if(pat){S.remitentes=(S.remitentes||[]).filter(r=>r.patron.toLowerCase()!==pat.toLowerCase());S.remitentes.unshift({patron:pat,area:a,unidad:u})}changed();cerrar();render()}]]);
  $("#rcA").querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{$("#rcA").querySelectorAll(".on").forEach(z=>z.classList.remove("on"));b.classList.add("on")})}
async function guardarCorreos(items){const ah=new Date().toISOString();let nB=0,nS=0;
  for(const it of items){const x=it.o;if(!x||!x.correo)continue;const c=x.correo,f=fISO(new Date(x.fecha)),url=x.url||"";
    if(c.area==="salud"){const r={id:uid(),tipo:"nota",titulo:x.titulo||"Correo de salud",texto:x.texto||"",fecha:f,hora:new Date(x.fecha).toTimeString().slice(0,5),fechaFin:"",horaFin:"",personas:[],sintomas:[],lugar:"",medico:"",esp:c.unidad||"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:(x.adjuntos||[]).slice(),enlaces:url?[{url,titulo:"Abrir en Gmail",modo:"titulo",captura:""}]:[],creado:new Date(x.fecha).toISOString(),editado:"",versiones:[]};(S.salud=S.salud||[]).push(r);nS++}
    else{const b={id:uid(),tipo:(x.adjuntos||[]).some(a=>/pdf/.test(a.mime||""))?"pdf":"nota",titulo:x.titulo||"(sin asunto)",texto:x.texto||"",url,doi:"",autores:c.de?[c.de]:[],anio:String(new Date(x.fecha).getFullYear()),revista:"",vol:"",num:"",pags:"",editorial:"",
        etiquetas:[...new Set(["correo",c.unidad].filter(Boolean))].slice(0,10),coleccion:"📧 "+(AREAS_C[c.area]||"Otros").replace(/^\S+\s/,""),estado:"",vence:"",fijado:false,adjuntos:(x.adjuntos||[]).slice(),creado:new Date(x.fecha).toISOString(),editado:"",versiones:[]};
      if(c.area==="trabajo")b.trab=true;(S.biblio=S.biblio||[]).push(b);asegurarFichas("#[correo]"+(c.unidad?" #["+c.unidad+"]":""));nB++}
    quitarBa(x.id)}
  changed();aviso(`📧 ${nB?nB+" a la Biblioteca (📧 por área)":""}${nB&&nS?" · ":""}${nS?nS+" a Salud":""}`)}
window.addEventListener("load",()=>{
  const pc=window.porClasificar;if(typeof pc==="function")window.porClasificar=function(){const L=pc.apply(this,arguments);return CLA.area?L.filter(x=>x.k==="ba"&&x.o.correo&&x.o.correo.area===CLA.area):L};
  const vc=window.vClasificar;if(typeof vc==="function")window.vClasificar=function(){let h=vc.apply(this,arguments);const A=CLA.area;CLA.area="";const cor=porClasificar().filter(x=>x.k==="ba"&&x.o.correo);CLA.area=A;
    if(cor.length){const n={};for(const x of cor)n[x.o.correo.area]=(n[x.o.correo.area]||0)+1;
      h=h.replace(/(<p class="small muted">Lo que llegó[^<]*<\/p>)/,`$1<div class="chips crf"><button class="fchip ${!A?"on":""}" data-cfa="">Todo</button>${Object.keys(AREAS_C).filter(k=>n[k]).map(k=>`<button class="fchip ${A===k?"on":""}" data-cfa="${k}">${AREAS_C[k]} <span class="muted">${n[k]}</span></button>`).join("")}</div>`)}
    if(SELC.size&&[...SELC].some(k=>k.startsWith("ba:")&&(S.bandeja||[]).some(b=>"ba:"+b.id===k&&b.correo)))h=h.replace('<button class="b s p" id="clB">','<button class="b s p" id="clMail" title="Biblioteca › 📧 por área (o Salud), con su fecha original">📧 Guardar correo</button><button class="b s" id="clB">');
    return h};
  const bc=window.bindClasificar;if(typeof bc==="function")window.bindClasificar=function(){const r=bc.apply(this,arguments);
    document.querySelectorAll('[data-cl^="ba:"]').forEach(c=>{const x=(S.bandeja||[]).find(y=>"ba:"+y.id===c.dataset.cl);if(!x||!x.correo)return;const t=c.parentElement.querySelector(".clt");if(t&&!t.querySelector(".crc"))t.insertAdjacentHTML("beforeend",etiquetaCorreo(x))});
    document.querySelectorAll("[data-cra]").forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();reclasificar(b.dataset.cra)});
    document.querySelectorAll("[data-cfa]").forEach(b=>b.onclick=()=>{CLA.area=b.dataset.cfa;SELC.clear();render()});
    const g=$("#clMail");if(g)g.onclick=()=>{const L=porClasificar().filter(x=>SELC.has(claveCl(x))&&x.k==="ba"&&x.o.correo);guardarCorreos(L);SELC.clear();render()};return r};
});

// 📥 Bandeja: los correos se ven como correos (remitente, fecha original, área) y se guardan con un toque
window.addEventListener("load",()=>{if(typeof verBandeja!=="function")return;const vb=verBandeja;verBandeja=function(){const r=vb.apply(this,arguments);
  document.querySelectorAll(".bait[data-ba]").forEach(el=>{const x=(S.bandeja||[]).find(y=>y.id===el.dataset.ba);if(!x||!x.correo)return;el.classList.add("bacor");
    const ih=el.querySelector(".ih");if(ih&&!ih.querySelector(".crc"))ih.insertAdjacentHTML("beforeend"," "+etiquetaCorreo(x));
    const f=el.querySelector(".filters");if(f&&!f.querySelector("[data-bmail]")){f.querySelectorAll(".b.p").forEach(b=>b.classList.remove("p"));const dest=x.correo.area==="salud"?"🩺 Salud":"📚 Biblioteca › 📧 "+(AREAS_C[x.correo.area]||"Otros").replace(/^\S+\s/,"");
      f.insertAdjacentHTML("afterbegin",`<button class="b s p" data-bmail="${esc(x.id)}" title="${esc(dest)}, con su fecha original">📧 Guardar correo</button>`)}});
  document.querySelectorAll("[data-bmail]").forEach(b=>b.onclick=()=>{const x=(S.bandeja||[]).find(y=>y.id===b.dataset.bmail);if(!x)return;const copia=structuredClone(x),nb=(S.biblio||[]).length,ns=(S.salud||[]).length;guardarCorreos([{o:x}]);
    const idB=(S.biblio||[]).slice(nb).map(y=>y.id),idS=(S.salud||[]).slice(ns).map(y=>y.id);verBandeja();
    deshacer("📧 Correo guardado",()=>{S.biblio=S.biblio.filter(y=>!idB.includes(y.id));S.salud=(S.salud||[]).filter(y=>!idS.includes(y.id));(S.bandeja=S.bandeja||[]).push(copia);changed();pintaBadge();verBandeja()})});
  document.querySelectorAll("#dlgB [data-cra]").forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();reclasificar(b.dataset.cra)});return r}});
