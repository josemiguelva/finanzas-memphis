"use strict";
// Memphis · 📍 LUGARES CON COORDENADAS
// · «📍 Estoy aquí»: toma tu posición solo cuando lo tocas (sin rastreo) y la compara con TUS lugares guardados (sin internet).
//   Radio de cada lugar: 30 m por defecto (editable). Si no hay uno cerca, ofrece guardar este sitio con un nombre.
// · Nombre del sitio nuevo: OpenStreetMap (Nominatim) propone uno; se puede apagar en Ajustes › Otros.
// · Fotos: lee la ubicación GPS de los metadatos (EXIF de JPG/HEIC) y sugiere el lugar.
// · Gastos: el lugar queda ligado al movimiento; el próximo gasto en el mismo comercio lo sugiere.
// · Las coordenadas van cifradas con el resto de tus datos; nunca en el archivo semanal sin cifrar.
// · Personas: al sugerir, primero tu familia; el resto con «➕ Otras personas». Un colega que se llama igual que tu hijo
//   ya no aparece cuando escribes solo el nombre.

const LUG_R=30;
MIGRAR_EXTRA.push(st=>{st.lugOSM=st.lugOSM!==false});CONFIG_EXTRA.push("lugOSM");
function distM(a,b){const R=6371000,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lon-a.lon)*t,x=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(x)))}
const lugaresGeo=()=>(S.fichas||[]).filter(f=>f.tipo==="lugar"&&f.datos&&f.datos.geo);
const cercanosA=(p,max)=>lugaresGeo().map(f=>({f,d:Math.round(distM(p,f.datos.geo))})).filter(x=>x.d<=max).sort((a,b)=>a.d-b.d);
// dentro del radio del lugar (con un margen por la precisión del GPS, máx. 25 m)
function lugarEnPunto(p){const x=cercanosA(p,600).find(x=>x.d<=(x.f.datos.geo.r||LUG_R)+Math.min(p.acc||0,25));return x?x:null}
function miPosicion(){return new Promise((ok,no)=>{if(!navigator.geolocation)return no(new Error("Este navegador no entrega la ubicación."));
  navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lon:p.coords.longitude,acc:Math.round(p.coords.accuracy||0)}),
    e=>no(new Error(e.code===1?"Memphis no tiene permiso de ubicación. Actívalo en el candado de la barra de direcciones (Chrome › Permisos › Ubicación).":"No se pudo obtener la ubicación. Revisa que el GPS esté encendido.")),{enableHighAccuracy:true,timeout:20000,maximumAge:0})})}
async function nombreOSM(p){if(!S||S.lugOSM===false)return null;try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${p.lat.toFixed(6)}&lon=${p.lon.toFixed(6)}&zoom=18&addressdetails=1&accept-language=es`);
  if(!r.ok)return null;const j=await r.json(),a=j.address||{};const via=[a.road,a.house_number].filter(Boolean).join(" "),barrio=a.neighbourhood||a.suburb||"",ciudad=a.city||a.town||a.village||"";
  const nom=j.name||a.amenity||a.shop||a.tourism||a.leisure||a.office||a.building||"";return{nombre:String(nom||[via,barrio].filter(Boolean).join(", ")).slice(0,120),dir:[via,barrio,ciudad].filter(Boolean).join(", ").slice(0,300)}}catch(e){return null}}
function guardarLugarGeo(nombre,p,dir){nombre=String(nombre||"").trim();if(!nombre)return null;let f=typeof fichaDe==="function"?fichaDe(nombre,"lugar"):null;
  const geo={lat:+p.lat.toFixed(6),lon:+p.lon.toFixed(6),r:LUG_R};
  if(f){f.datos=normDatosP({...(f.datos||{}),geo,dir:(f.datos&&f.datos.dir)||dir||""});f.editado=new Date().toISOString()}
  else{f={id:uid(),nombre,tipo:"lugar",alias:[],nota:"",creado:new Date().toISOString(),editado:"",datos:normDatosP({geo,dir:dir||""})};(S.fichas=S.fichas||[]).push(f)}
  changed();return f}
const urlMapa=g=>`https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lon}`;
// ventanita propia (encima del formulario abierto)
function dlgLugar(titulo,html,bind){let d=$("#lugDlg");if(!d){d=document.createElement("dialog");d.id="lugDlg";document.body.appendChild(d)}
  d.innerHTML=`<div class="hd">${titulo}</div><div class="bd">${html}</div><div class="ft"><button class="b" id="lgC">Cancelar</button></div>`;d.showModal();$("#lgC").onclick=()=>d.close();bind(d,()=>d.close())}
// elegir o crear el lugar para un punto; cb(ficha)
async function elegirLugarPara(p,cb,origen){const C=cercanosA(p,400);
  dlgLugar(`📍 ${origen==="foto"?"Lugar de la foto":"¿Dónde estás?"}`,`<p class="small muted">${origen==="foto"?"Ubicación guardada en la foto":"Precisión del GPS: ±"+(p.acc||"?")+" m"} · <a href="${urlMapa(p)}" target="_blank" rel="noopener">ver en el mapa</a></p>
    ${C.length?`<div class="small"><b>Tus lugares cerca</b></div>${C.slice(0,6).map(x=>`<button class="b lgit" data-lg="${esc(x.f.id)}">📍 ${esc(x.f.nombre)} <span class="small muted">· ${x.d} m</span></button>`).join("")}`:""}
    <div class="small" style="margin-top:10px"><b>＋ Guardar este sitio como lugar nuevo</b></div><input id="lgN" placeholder="Nombre: Casa, Consultorio Dra. …, Museo del Oro" style="width:100%"><div class="small muted" id="lgS">${S.lugOSM!==false?"Buscando el nombre en OpenStreetMap…":""}</div>
    <div class="filters" style="margin-top:6px"><button class="b p" id="lgOk">Guardar y usar</button></div>`,(d,fin)=>{
    let dir="";d.querySelectorAll("[data-lg]").forEach(b=>b.onclick=()=>{const f=(S.fichas||[]).find(x=>x.id===b.dataset.lg);fin();if(f)cb(f)});
    $("#lgOk").onclick=()=>{const n=$("#lgN").value.trim();if(!n){$("#lgN").focus();return}const f=guardarLugarGeo(n,p,dir);fin();if(f){aviso(`📍 «${f.nombre}» guardado con sus coordenadas`);cb(f)}};
    if(S.lugOSM!==false)nombreOSM(p).then(o=>{const s=$("#lgS");if(!s)return;if(o&&o.nombre){const i=$("#lgN");if(i&&!i.value)i.value=o.nombre;dir=o.dir||"";s.textContent="Sugerido por OpenStreetMap"+(o.dir?" · "+o.dir:"")}else s.textContent=""});
    setTimeout(()=>{const i=$("#lgN");if(i&&!C.length)i.focus()},80)})}
// «Estoy aquí»: si estás dentro de un lugar tuyo lo usa de una; si no, te deja elegir o crear
async function estoyAqui(cb){aviso("📍 Buscando tu ubicación…");let p;try{p=await miPosicion()}catch(e){alert(e.message);return}
  const x=lugarEnPunto(p);if(x){aviso(`📍 ${x.f.nombre} · ${x.d} m`);cb(x.f,p);return}elegirLugarPara(p,f=>cb(f,p))}
// aplicar el lugar al formulario abierto
function ponerLugarEnForm(f){const d=$("#deL")||$("#seL")||$("#hoLug");if(d){d.value=f.nombre;d.dispatchEvent(new Event("input",{bubbles:true}));d.dispatchEvent(new Event("change",{bubbles:true}));if(typeof ED!=="undefined"&&ED&&d.id==="deL")ED.lugar=f.nombre;return true}
  if($("#eE")&&LUGM.dlg){ligarLugarMov(f);return true}return false}
const btnAqui=id=>`<button type="button" class="b s lgAqui" id="${id}" title="Estoy aquí: usar mi ubicación">📍 Aquí</button>`;
function ponerBotonAqui(sel,id){const i=$(sel);if(!i||$("#"+id))return;i.insertAdjacentHTML("afterend",btnAqui(id));$("#"+id).onclick=()=>estoyAqui(f=>{ponerLugarEnForm(f)})}

// ---------- gastos: el lugar como vínculo; sugerencia por comercio ----------
const LUGM={dlg:false,id:null,antes:null,pend:null};
function lugarDeMov(id){if(!id||typeof ligados!=="function")return null;const L=ligados("m:"+id)||[];for(const x of L){const k=x.key||x;const m=String(k).match(/^f:(.+)$/);if(m){const f=(S.fichas||[]).find(y=>y.id===m[1]&&y.tipo==="lugar");if(f)return f}}return null}
function lugarDeComercio(est){est=normK(est||"");if(!est)return null;const M=(S.mov||[]).filter(m=>normK(m.estab||"")===est).sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||""));for(const m of M.slice(0,30)){const f=lugarDeMov(m.id);if(f)return f}return null}
function ligarLugarMov(f){if(LUGM.id&&(S.mov||[]).some(m=>m.id===LUGM.id)){ligar("m:"+LUGM.id,"f:"+f.id);aviso(`📍 Gasto ligado a ${f.nombre}`)}else{LUGM.pend=f.id;aviso(`📍 ${f.nombre}: se liga al guardar`)}pintarLugarMov()}
function pintarLugarMov(){const c=$("#lgMov");if(!c)return;const f=LUGM.id?lugarDeMov(LUGM.id):null,pend=LUGM.pend&&(S.fichas||[]).find(x=>x.id===LUGM.pend);const est=$("#eE")?$("#eE").value:"";const sug=!f&&!pend?lugarDeComercio(est):null;
  c.innerHTML=f||pend?`<span class="chip">📍 ${esc((f||pend).nombre)}</span>`:sug?`<button type="button" class="b s" id="lgSug">📍 ¿${esc(sug.nombre)}? (como la última vez)</button>`:"";
  const b=$("#lgSug");if(b)b.onclick=()=>ligarLugarMov(sug)}

// ---------- fotos: ubicación GPS de los metadatos ----------
function gpsDeTiff(b,t){const dv=new DataView(b.buffer,b.byteOffset,b.length),le=b[t]===0x49&&b[t+1]===0x49;if(!le&&!(b[t]===0x4d&&b[t+1]===0x4d))return null;
  const u16=o=>dv.getUint16(t+o,le),u32=o=>dv.getUint32(t+o,le);if(u16(2)!==42)return null;const i0=u32(4),n=u16(i0);let g=0;
  for(let k=0;k<n&&k<400;k++){const e=i0+2+k*12;if(u16(e)===0x8825){g=u32(e+8);break}}if(!g)return null;const m=u16(g),T={};
  for(let k=0;k<m&&k<64;k++){const e=g+2+k*12,tag=u16(e),type=u16(e+2),cnt=u32(e+4);
    if(tag===1||tag===3)T[tag]=String.fromCharCode(b[t+e+8]);else if((tag===2||tag===4)&&type===5&&cnt===3){const o=u32(e+8),rat=j=>{const a=u32(o+j*8),c=u32(o+j*8+4);return c?a/c:0};T[tag]=rat(0)+rat(1)/60+rat(2)/3600}}
  if(T[2]==null||T[4]==null)return null;const lat=T[2]*(T[1]==="S"?-1:1),lon=T[4]*(T[3]==="W"?-1:1);if((!lat&&!lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;return{lat,lon,acc:15}}
function gpsDeBytes(b){for(let i=0;i<b.length-14;i++)if(b[i]===0x45&&b[i+1]===0x78&&b[i+2]===0x69&&b[i+3]===0x66&&b[i+4]===0&&b[i+5]===0){try{const r=gpsDeTiff(b,i+6);if(r)return r}catch(e){}}return null}
async function gpsDeArchivo(f){try{if(!/^image\//.test(f.type||"")&&!/\.(jpe?g|heic|heif|tiff?)$/i.test(f.name||""))return null;const T=512*1024,sz=f.size||0;
  let r=gpsDeBytes(new Uint8Array(await f.slice(0,Math.min(sz,T)).arrayBuffer()));if(!r&&sz>T)r=gpsDeBytes(new Uint8Array(await f.slice(Math.max(T,sz-T),sz).arrayBuffer()));return r}catch(e){return null}}
function lugarDeFoto(p){const lleno=($("#deL")&&$("#deL").value.trim())||($("#seL")&&$("#seL").value.trim())||($("#hoLug")&&$("#hoLug").value.trim())||(LUGM.dlg&&LUGM.id&&lugarDeMov(LUGM.id));if(lleno)return;
  const x=lugarEnPunto(p);if(x){if(ponerLugarEnForm(x.f))aviso(`📍 Lugar tomado de la foto: ${x.f.nombre}`);return}
  if($("#deL")||$("#seL")||$("#hoLug")||($("#eE")&&LUGM.dlg))elegirLugarPara(p,f=>ponerLugarEnForm(f),"foto")}

// ---------- personas: primero la familia ----------
const esFamP=f=>typeof esFamiliaF==="function"?esFamiliaF(f):/^yo$|pareja|espos|hij|padre|madre|herman/.test(String((f.datos||{}).rel||"").toLowerCase());
let AT_OTROS=false;

window.addEventListener("load",()=>{
  // @: familia primero; «➕ Otras personas» abre el resto
  const ia=window.itemsArroba;if(typeof ia==="function")window.itemsArroba=function(q,solo){const R=ia.apply(this,arguments);if(AT_OTROS)return R;
    const P=R.filter(x=>x.g==="Personas"&&x.key&&x.key.startsWith("f:")),fam=P.filter(x=>{const f=(S.fichas||[]).find(y=>"f:"+y.id===x.key);return f&&esFamP(f)}),otros=P.filter(x=>!fam.includes(x));
    if(!fam.length||!otros.length)return R;const out=R.filter(x=>!otros.includes(x)),i=out.lastIndexOf(fam[fam.length-1]);out.splice(i+1,0,{g:"Personas",ico:"➕",t:`Otras personas (${otros.length})`,otrosP:true,key:"",p:0});return out};
  const eA=window.elegirAt;if(typeof eA==="function")window.elegirAt=function(i){const x=AT.items&&AT.items[i];if(x&&x.otrosP){AT_OTROS=true;const el=AT.el;if(el){el.focus();evaluarAt(el)}return}return eA.apply(this,arguments)};
  const cA=window.cerrarAt;if(typeof cA==="function")window.cerrarAt=function(){AT_OTROS=false;return cA.apply(this,arguments)};
  // nombres en el texto: si alguien de tu familia se llama igual, no se sugiere al tocayo
  const pe=window.personasEn;if(typeof pe==="function")window.personasEn=function(txt){const L=pe.apply(this,arguments);if(L.length<2)return L;const n=" "+normK(txt).replace(/[.,;:!?()]/g," ")+" ";
    const pri=f=>claveF(String(f.nombre).split(" ")[0]),explicito=f=>[f.nombre,...(f.alias||[])].map(claveF).some(k=>k.length>=3&&k!==pri(f)&&(n.includes(" "+k+" ")||n.includes("["+k)||n.includes("@"+k)));
    // con el nombre completo de alguien gana esa persona; con solo el nombre de pila, tu familia
    return L.filter(f=>{const tocayos=L.filter(g=>g!==f&&pri(g)===pri(f));if(!tocayos.length||explicito(f))return true;if(tocayos.some(explicito))return false;return esFamP(f)||!tocayos.some(esFamP)})};
  // capturas: botón «📍 Aquí» en la barra sobre el teclado
  if(typeof CTX_BTN!=="undefined"&&!CTX_BTN.some(x=>x[1]==="aqui")){CTX_BTN.splice(4,0,["📍","aqui","Estoy aquí","Aquí"]);if(typeof CTX_QC!=="undefined")CTX_QC.splice(4,0,"aqui")}
  const aC=window.accionCtx;if(typeof aC==="function")window.accionCtx=function(el,k){if(k==="aqui"){estoyAqui(f=>{if(typeof alFinal==="function")alFinal(el,"en "+f.nombre)});return}return aC.apply(this,arguments)};
  // formularios del Diario y de Salud
  // el lugar también en las notas (antes solo se veía en actividades): se saca del bloque de actividad
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(){const arguments0=arguments[0],r=ed.apply(this,arguments);setTimeout(()=>{const i=$("#deL");if(i&&!$("#deLw")){const w=document.createElement("div");w.id="deLw";w.className="filters";w.style.margin="6px 0";const bl=i.closest(".evo");if(bl)bl.parentNode.insertBefore(w,bl);w.appendChild(i);const dl=$("#deLL");if(dl)w.appendChild(dl);i.style.flex="1"}ponerBotonAqui("#deL","lgAqD");try{if(typeof geoNotaUI==="function")geoNotaUI(arguments0)}catch(e){console.warn(e)}},0);return r};
  const es=window.editarS;if(typeof es==="function")window.editarS=function(){const r=es.apply(this,arguments);setTimeout(()=>ponerBotonAqui("#seL","lgAqS"),0);return r};
  // gastos
  const em=window.editar;if(typeof em==="function")window.editar=function(id){LUGM.dlg=false;LUGM.pend=null;LUGM.id=id||null;LUGM.antes=new Set((S.mov||[]).map(m=>m.id));const r=em.apply(this,arguments);
    setTimeout(()=>{const e=$("#eE");if(!e||$("#lgMovB"))return;LUGM.dlg=true;e.insertAdjacentHTML("afterend",`<div class="filters" style="margin:4px 0">${btnAqui("lgMovB")}<span id="lgMov"></span></div>`);
      $("#lgMovB").onclick=()=>estoyAqui(f=>ligarLugarMov(f));if(typeof pegarUbicacion==="function"&&!$("#lgMovP")){$("#lgMovB").insertAdjacentHTML("afterend",`<button type="button" class="b s lgAqui" id="lgMovP" title="Buscar una dirección o un sitio, o pegar un enlace de mapas, coordenadas o Plus Code">🔎 Buscar</button>`);$("#lgMovP").onclick=()=>pegarUbicacion(f=>ligarLugarMov(f))}e.addEventListener("change",pintarLugarMov);pintarLugarMov()},0);return r};
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){const r=ch.apply(this,arguments);if(LUGM.pend&&LUGM.antes){const nuevos=(S.mov||[]).filter(m=>!LUGM.antes.has(m.id));
      if(nuevos.length){const fid=LUGM.pend;LUGM.pend=null;for(const m of nuevos.slice(0,1))ligar("m:"+m.id,"f:"+fid)}}return r};
  // fotos adjuntas: ubicación de los metadatos
  const aa=window.adjuntarArchivos;if(typeof aa==="function")window.adjuntarArchivos=async function(files){let g=null;for(const f of [...(files||[])]){g=await gpsDeArchivo(f);if(g)break}const r=await aa.apply(this,arguments);if(g)setTimeout(()=>lugarDeFoto(g),150);return r};
  // Ajustes › Otros
  new MutationObserver(()=>{if(!S||$("#lugCfg"))return;const an=$("#rsemCfg")||[...document.querySelectorAll("#view .card h2")].find(h=>/Vista previa de enlaces/.test(h.textContent));if(!an)return;const c=an.closest?an.closest(".card")||an:an;
    c.insertAdjacentHTML("afterend",`<div class="card" id="lugCfg"><h2>📍 Lugares</h2><p class="small">${lugaresGeo().length} lugar(es) con coordenadas. «📍 Aquí» toma tu ubicación solo cuando lo tocas y la compara con tus lugares (radio de ${LUG_R} m, se cambia en cada lugar).</p>
      <label><input type="checkbox" id="lugOsm" ${S.lugOSM!==false?"checked":""}> Proponer el nombre de un sitio nuevo con OpenStreetMap (envía esa coordenada a OpenStreetMap)</label></div>`);$("#lugOsm").onchange=ev=>{S.lugOSM=ev.target.checked;changed()}}).observe($("#view"),{childList:true,subtree:true});
});
