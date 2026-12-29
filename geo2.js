"use strict";
// =====================================================================================================
// Memphis · 🗺️ UBICACIÓN EN TODA LA APP (sobre «📍 Lugares con coordenadas» de lugares3.js)
//  · Pegar o buscar una ubicación en cualquier formato: coordenadas (decimales o grados), enlaces de Google Maps (también
//    los cortos maps.app.goo.gl, vía tu intermediario), Plus Codes, geo:, Waze, Apple Maps o una dirección escrita.
//  · «Abrir en Google Maps / Waze / Cómo llegar» en lo que tenga lugar (menú del clic derecho).
//  · Vista 🗺️ Mapa en la Agenda: lugares, diario, gastos, salud, hogar y fotos; modos 📷 Álbum y 📔 Diario por mapa, con ruta.
//  · Fotos: al subir fotos con GPS pregunta si añadir sus ubicaciones al mapa; también busca en las fotos ya guardadas.
//  Mapa: OpenStreetMap (sin cuenta, sin costo). Leaflet va dentro de Memphis y se carga solo al abrir el mapa.
// =====================================================================================================
const OLC_A="23456789CFGHJMPQRVWX";
function olcDecodificar(code){code=code.toUpperCase().replace(/0+\+?/,"");const p=code.indexOf("+");const d=code.replace("+","");if(p!==8||d.length<10)return null;
  let lat=-90,lon=-180,res=20;for(let i=0;i<10;i+=2){const a=OLC_A.indexOf(d[i]),b=OLC_A.indexOf(d[i+1]);if(a<0||b<0)return null;lat+=a*res;lon+=b*res;if(i<8)res/=20}
  let rl=res,rn=res;if(d.length>10){const g=OLC_A.indexOf(d[10]);if(g>=0){rl=res/5;rn=res/4;lat+=Math.floor(g/4)*rl;lon+=(g%4)*rn}}return{lat:lat+rl/2,lon:lon+rn/2}}
function olcCodificar(lat,lon){lat=Math.min(89.9999,Math.max(-90,lat))+90;lon=((lon+180)%360+360)%360;let s="",res=20;for(let i=0;i<5;i++){const a=Math.floor(lat/res),b=Math.floor(lon/res);s+=OLC_A[a]+OLC_A[b];lat-=a*res;lon-=b*res;res/=20;if(i===3)s+="+"}return s.slice(0,8)+"+"+s.slice(9)}
function olcRecuperar(corto,ref){const p=corto.indexOf("+");const pad=8-p;if(pad<=0)return olcDecodificar(corto);const pre=olcCodificar(ref.lat,ref.lon).replace("+","").slice(0,pad);const full=(pre+corto.replace("+","")).replace(/^(.{8})/,"$1+");
  const r=olcDecodificar(full);if(!r)return null;const res=Math.pow(20,2-pad/2),h=res/2;if(r.lat-ref.lat>h)r.lat-=res;else if(ref.lat-r.lat>h)r.lat+=res;if(r.lon-ref.lon>h)r.lon-=res;else if(ref.lon-r.lon>h)r.lon+=res;return r}
const geoValido=p=>p&&isFinite(p.lat)&&isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180&&!(p.lat===0&&p.lon===0);
function refGeo(){try{const f=(S.fichas||[]).find(x=>x.tipo==="lugar"&&x.datos&&x.datos.geo);if(f)return f.datos.geo}catch(e){}return{lat:4.65,lon:-74.08}}
// cualquier texto → {lat,lon,nombre?} · {corto:url} · {dir:texto} · null
function leerUbicacion(t){t=String(t||"").trim();if(!t)return null;let m,nombre="";
  if(m=t.match(/\/maps\/place\/([^/@?]+)/))try{nombre=decodeURIComponent(m[1].replace(/\+/g," "))}catch(e){}
  if(/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|waze\.com\/ul\/)/i.test(t)&&!/[@=]-?\d+\.\d+/.test(t))return{corto:t.split(/\s/)[0]};
  // OpenStreetMap (?mlat=…&mlon=… o #map=z/lat/lon) y coordenadas con coma decimal («4,6375; -74,0832»)
  if(m=t.match(/[?&]mlat=(-?\d+\.\d+)&mlon=(-?\d+\.\d+)/i)||t.match(/openstreetmap\.org\/[^\s]*#map=\d+\/(-?\d+\.\d+)\/(-?\d+\.\d+)/i)){const p={lat:+m[1],lon:+m[2],nombre};if(geoValido(p))return p}
  if(m=t.match(/^(-?\d{1,2}),(\d{3,})\s*[;\s]\s*(-?\d{1,3}),(\d{3,})$/)){const p={lat:+(m[1]+"."+m[2]),lon:+(m[3]+"."+m[4]),nombre};if(geoValido(p))return p}
  const pares=[/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,/@(-?\d+\.\d+),(-?\d+\.\d+)/,/[?&](?:q|query|ll|destination|daddr|center|sll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i,/^geo:(-?\d+\.\d+),(-?\d+\.\d+)/i,/(?:^|[^\d.])(-?\d{1,2}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})(?![\d.])/];
  for(const r of pares){if(m=t.match(r)){const p={lat:+m[1],lon:+m[2],nombre};if(geoValido(p))return p}}
  if(m=t.match(/(\d{1,2})\s*[°º]\s*(\d{1,2})\s*['′’]\s*(?:([\d.,]+)\s*["″”]?)?\s*([NS])[\s,;]*(\d{1,3})\s*[°º]\s*(\d{1,2})\s*['′’]\s*(?:([\d.,]+)\s*["″”]?)?\s*([EOW])/i)){
    const g=(d,mi,s)=>+d+(+mi)/60+(+(String(s||0).replace(",",".")))/3600;let lat=g(m[1],m[2],m[3]),lon=g(m[5],m[6],m[7]);if(/S/i.test(m[4]))lat=-lat;if(/[OW]/i.test(m[8]))lon=-lon;const p={lat,lon,nombre};if(geoValido(p))return p}
  if(m=t.match(/(-?\d{1,2}[.,]\d+)\s*°?\s*([NS])[\s,;]+(-?\d{1,3}[.,]\d+)\s*°?\s*([EOW])/i)){let lat=+m[1].replace(",","."),lon=+m[3].replace(",",".");if(/S/i.test(m[2]))lat=-Math.abs(lat);if(/[OW]/i.test(m[4]))lon=-Math.abs(lon);const p={lat,lon,nombre};if(geoValido(p))return p}
  if(m=t.match(/\b([23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3})\b/i)){const p=olcDecodificar(m[1]);if(geoValido(p))return{...p,nombre}}
  if(m=t.match(/\b([23456789CFGHJMPQRVWX]{4,6}\+[23456789CFGHJMPQRVWX]{2,3})\b/i)){const p=olcRecuperar(m[1].toUpperCase(),refGeo());if(geoValido(p))return{...p,nombre:nombre||t.replace(m[1],"").trim()}}
  if(/^https?:/i.test(t))return null;return t.length>=4?{dir:t}:null}
async function resolverCorto(url){const X=S&&S.calext;if(!X||!X.proxy||!X.clave)throw new Error("Para leer enlaces cortos (maps.app.goo.gl) hace falta tu intermediario de Cloudflare. Abre el enlace y copia las coordenadas, o pega el enlace largo.");
  const r=await fetch(X.proxy+"/geo/resolver?u="+encodeURIComponent(url),{headers:{"X-Memphis-Clave":X.clave}});if(r.status===404)throw new Error("Tu intermediario es de una versión anterior: pega el código nuevo (versión 11).");if(!r.ok)throw new Error((await r.text()).slice(0,150));
  const j=await r.json();if(j.lat!=null)return{lat:j.lat,lon:j.lon,nombre:(leerUbicacion(j.url)||{}).nombre||""};const p=leerUbicacion(j.url||"");if(p&&p.lat!=null)return p;throw new Error("No encontré coordenadas en ese enlace")}
async function buscarDireccion(q){if(S&&S.lugOSM===false)throw new Error("La búsqueda de direcciones está apagada (Ajustes › Otros › OpenStreetMap).");const ref=refGeo();
  const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&accept-language=es&q=${encodeURIComponent(q)}&viewbox=${ref.lon-3},${ref.lat+3},${ref.lon+3},${ref.lat-3}`);if(!r.ok)throw new Error("El buscador de direcciones no respondió");
  return(await r.json()).map(x=>({lat:+x.lat,lon:+x.lon,nombre:x.name||String(x.display_name||"").split(",")[0],dir:x.display_name||""})).filter(geoValido)}
const urlGoogle=g=>`https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lon}`,urlRuta=g=>`https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lon}`,urlWaze=g=>`https://waze.com/ul?ll=${g.lat},${g.lon}&navigate=yes`;
// diálogo: pegar o buscar → nombrar → guardar como lugar
function pegarUbicacion(cb){dlgLugar("📍 Pegar o buscar una ubicación",`<p class="small muted" style="margin-top:0">Pega un enlace de Google Maps o Waze, coordenadas (4.6097, -74.0817 · 4°36'35"N 74°4'54"W), un Plus Code o escribe una dirección.</p>
    <div style="display:flex;gap:6px"><input id="gpQ" style="flex:1" placeholder="Pega o escribe aquí…" autocomplete="off"><button class="b p" id="gpB" type="button">Buscar</button></div><div id="gpR" style="margin-top:8px"></div>`,()=>{
    const Q=$("#gpQ"),R=$("#gpR");Q.focus();
    const elegir=async p=>{let n=p.nombre||"",d=p.dir||"";if(!n&&typeof nombreOSM==="function"){R.innerHTML='<p class="small muted">Buscando el nombre del sitio…</p>';try{const o=await nombreOSM(p);if(o){n=o.nombre||"";d=o.dir||d}}catch(e){}}
      R.innerHTML=`<p class="small">📍 ${p.lat.toFixed(6)}, ${p.lon.toFixed(6)} · <a href="${urlGoogle(p)}" target="_blank" rel="noopener">ver en el mapa</a></p><label>Nombre del lugar<input id="gpN" value="${esc(n)}" style="width:100%"></label>${d?`<p class="small muted">${esc(d)}</p>`:""}<div style="text-align:right;margin-top:8px"><button class="b p" id="gpG" type="button">Guardar lugar</button></div>`;
      $("#gpN").focus();$("#gpG").onclick=()=>{const nom=$("#gpN").value.trim();if(!nom){aviso("Ponle un nombre al lugar");return}const f=guardarLugarGeo(nom,{lat:p.lat,lon:p.lon},d);if(!f)return;$("#lugDlg").close();changed();aviso(`📍 ${nom} guardado`);if(cb)cb(f)}};
    const ir=async()=>{const t=Q.value.trim();if(!t)return;let p=leerUbicacion(t);R.innerHTML='<p class="small muted">Buscando…</p>';
      try{if(p&&p.corto)p=await resolverCorto(p.corto);if(p&&p.lat!=null)return elegir(p);
        const L=await buscarDireccion(p&&p.dir||t);if(!L.length){R.innerHTML='<p class="small">No encontré esa dirección. Prueba con la ciudad («… , Bogotá») o pega el enlace de Google Maps.</p>';return}
        R.innerHTML=L.map((x,i)=>`<button class="b s gpL" data-i="${i}" type="button" style="display:block;width:100%;text-align:left;margin:4px 0"><b>${esc(x.nombre)}</b><br><span class="small muted">${esc(x.dir.slice(0,120))}</span></button>`).join("");
        R.querySelectorAll(".gpL").forEach(b=>b.onclick=()=>elegir(L[+b.dataset.i]))}catch(e){R.innerHTML=`<p class="small neg">${esc(e.message)}</p>`}};
    $("#gpB").onclick=ir;Q.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();ir()}};Q.addEventListener("paste",()=>setTimeout(()=>{if(leerUbicacion(Q.value)&&leerUbicacion(Q.value).lat!=null)ir()},30))})}
// ubicación de cualquier cosa
function fichaLugar(nombre){nombre=String(nombre||"").trim();if(!nombre)return null;const n=nombre.toLowerCase();return(S.fichas||[]).find(f=>f.tipo==="lugar"&&f.datos&&f.datos.geo&&(f.nombre.toLowerCase()===n||(f.alias||[]).some(a=>String(a).toLowerCase()===n)))||null}
function geoDe(o,tipo){if(!o)return null;try{if(tipo==="m"){const f=typeof lugarDeMov==="function"?lugarDeMov(o.id):null;if(f&&f.datos&&f.datos.geo)return{...f.datos.geo,nombre:f.nombre}}
  if(tipo==="f"&&o.datos&&o.datos.geo)return{...o.datos.geo,nombre:o.nombre};const f=fichaLugar(o.lugar);if(f&&f.datos&&geoValido(f.datos.geo))return{...f.datos.geo,nombre:f.nombre};const a=(o.adjuntos||[]).find(x=>x.geo&&geoValido(x.geo));if(a)return{...a.geo,nombre:"foto"};const p=o.lugar&&leerUbicacion(o.lugar);if(p&&p.lat!=null)return p;
    const t=geoDeTexto(o.texto);if(t)return{...t,nombre:t.nombre||o.lugar||""}}catch(e){}return null}
// ubicación escrita dentro de un texto (p. ej. el «📍 Ubicación» que deja el audio rápido): enlaces de mapas, geo: o Plus Code
function geoDeTexto(tx){tx=String(tx||"");if(!tx)return null;const U=tx.match(/(?:https?:\/\/[^\s)\]>]*(?:openstreetmap\.org|google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|waze\.com|maps\.apple\.com)[^\s)\]>]*|geo:-?\d[^\s)\]>]*)/gi)||[];
  for(const u of U){const p=leerUbicacion(u);if(p&&p.lat!=null&&geoValido(p))return p}return null}
// enlaces para abrir un punto en la app de mapas que tengas: geo: abre el selector del celular (Google Maps, Waze, OsmAnd…)
const urlGeoURI=(g,n)=>`geo:${g.lat},${g.lon}?q=${g.lat},${g.lon}${n?"("+encodeURIComponent(n)+")":""}`;
function enlacesGeo(g,n){const mov=/Android|iPhone|iPad/i.test(navigator.userAgent||"");
  return[mov&&/Android/i.test(navigator.userAgent||"")?`<a href="${urlGeoURI(g,n)}">📲 Abrir con…</a>`:"",`<a href="${urlGoogle(g)}" target="_blank" rel="noopener">Google Maps</a>`,`<a href="${urlWaze(g)}" target="_blank" rel="noopener">Waze</a>`,
    `<a href="${urlOSM(g)}" target="_blank" rel="noopener">OpenStreetMap</a>`,/iPhone|iPad|Mac/i.test(navigator.userAgent||"")?`<a href="${urlApple(g)}" target="_blank" rel="noopener">Apple Maps</a>`:""].filter(Boolean).join(" · ")}
const coordTxt=g=>`${(+g.lat).toFixed(6)}, ${(+g.lon).toFixed(6)}`;
// Diario: debajo de «Lugar» se ve dónde queda y se guarda la ubicación de forma universal (lugar con lat/lon decimales)
function geoNotaUI(arg){const e=typeof arg==="string"?(S.diario||[]).find(x=>x.id===arg):arg,w=$("#deLw"),inp=$("#deL");if(!w||!inp)return;const v=$("#deGeo");if(v)v.remove();
  const g0=e?(geoDeTexto(e.texto)||(()=>{const a=(e.adjuntos||[]).find(x=>x.geo&&geoValido(x.geo));return a?a.geo:null})()):null;
  const box=document.createElement("div");box.id="deGeo";box.className="small";box.style.cssText="margin:0 0 8px;flex-basis:100%;width:100%";w.appendChild(box);
  const lugarN=n=>{n=String(n||"").trim().toLowerCase();return n?(S.fichas||[]).find(f=>f.tipo==="lugar"&&(String(f.nombre).toLowerCase()===n||(f.alias||[]).some(a=>String(a).toLowerCase()===n)))||null:null};
  const pinta=()=>{const nom=inp.value.trim(),f=lugarN(nom),fg=f&&f.datos&&geoValido(f.datos.geo)?f.datos.geo:null,g=g0||(geoDeTexto($("#deX")&&$("#deX").value));let h="";
    if(fg)h=`📍 <b>${esc(f.nombre)}</b>: ${coordTxt(fg)} · ${enlacesGeo(fg,f.nombre)}`;
    else if(f&&g)h=`📍 Ubicación grabada: ${coordTxt(g)} · ${enlacesGeo(g)}<br>⚠️ «${esc(f.nombre)}» aún no tiene ubicación. <button type="button" class="b s" data-dg="fijar">Guardar estas coordenadas en «${esc(f.nombre)}»</button>`;
    else if(g)h=`📍 Ubicación grabada: ${coordTxt(g)} · ${enlacesGeo(g)} <button type="button" class="b s" data-dg="nuevo">Guardar como lugar</button>`;
    else if(f)h=`⚠️ «${esc(f.nombre)}» no tiene ubicación. <button type="button" class="b s" data-dg="pegar">📋 Pegar enlace, coordenadas o Plus Code</button>`;
    else if(nom&&!leerUbicacion(nom))h=`«${esc(nom)}» no es un lugar guardado. <button type="button" class="b s" data-dg="pegar">📍 Guardarlo con su ubicación</button>`;
    else if(nom){const p=leerUbicacion(nom);if(p&&p.lat!=null)h=`📍 ${coordTxt(p)} · ${enlacesGeo(p)} <button type="button" class="b s" data-dg="nuevoP">Guardar como lugar</button>`}
    box.innerHTML=h;box.hidden=!h;
    const b=box.querySelector("[data-dg]");if(!b)return;if(!box.dataset.ab){box.dataset.ab="1";setTimeout(()=>{const d=box.closest("details");if(d)d.open=true},50)}b.onclick=()=>{const k=b.dataset.dg,ok=f2=>{if(f2)ponerLugarEnForm(f2);pinta()};
      if(k==="fijar"){f.datos=normDatosP({...(f.datos||{}),geo:{lat:+(+g.lat).toFixed(6),lon:+(+g.lon).toFixed(6),r:(f.datos&&f.datos.geo&&f.datos.geo.r)||30}});f.editado=new Date().toISOString();changed();aviso(`📍 «${f.nombre}» ya tiene su ubicación`);pinta();return}
      if(k==="nuevo"||k==="nuevoP"){const p=k==="nuevo"?g:leerUbicacion(nom);if(typeof elegirLugarPara==="function")elegirLugarPara(p,ok,"nota");return}
      pegarUbicacion(ok);const sug=nom;let n=0;const t=setInterval(()=>{const x=$("#gpN");if(x){if(!x.value&&sug)x.value=sug;clearInterval(t)}else if(++n>300||!$("#lugDlg")||!$("#lugDlg").open&&n>5)clearInterval(t)},200)}};
  inp.addEventListener("input",pinta);inp.addEventListener("change",pinta);pinta()}
const urlApple=g=>`https://maps.apple.com/?q=${g.lat},${g.lon}&ll=${g.lat},${g.lon}`,urlOSM=g=>`https://www.openstreetmap.org/?mlat=${g.lat}&mlon=${g.lon}#map=17/${g.lat}/${g.lon}`;
// Dic 2026: la vista 🗺️ Mapa dentro de Memphis se quitó (llegó a bloquear la app). Los lugares se abren en la app de mapas que prefieras.
function accionesGeo(g){return g?["—",...(/Android/i.test(navigator.userAgent||"")?[["📲","Abrir con… (Google Maps, Waze…)",()=>{location.href=urlGeoURI(g,g.nombre||"")}]]:[]),["📋","Copiar coordenadas",()=>{try{navigator.clipboard.writeText(coordTxt(g));aviso("📋 Coordenadas copiadas")}catch(e){prompt("Coordenadas",coordTxt(g))}}],["🍎","Abrir en Apple Maps",()=>window.open(urlApple(g),"_blank","noopener")],["🗺️","Abrir en OpenStreetMap",()=>window.open(urlOSM(g),"_blank","noopener")],["📍","Abrir en Google Maps",()=>window.open(urlGoogle(g),"_blank","noopener")],["🧭","Cómo llegar (Google Maps)",()=>window.open(urlRuta(g),"_blank","noopener")],["🚗","Cómo llegar (Waze)",()=>window.open(urlWaze(g),"_blank","noopener")]]:[]}

// ---------------------------------------------------------------- fotos: ubicación al subir y en las ya guardadas
const GEO_PEND=new WeakMap();let GEO_COLA=[],GEO_T=0;
const fotoGeoModo=()=>{try{return localStorage.getItem("memphisFotoGeo")||"preguntar"}catch(e){return"preguntar"}};
function encolarFotoGeo(a,g){GEO_PEND.set(a,g);GEO_COLA.push(a);clearTimeout(GEO_T);GEO_T=setTimeout(preguntarFotosGeo,900)}
async function preguntarFotosGeo(){const L=GEO_COLA.filter(a=>GEO_PEND.has(a)&&!a.geo);GEO_COLA=[];if(!L.length)return;const modo=fotoGeoModo();if(modo==="nunca")return;
  let si=modo==="siempre";if(!si){const v=await ctxDlg("📍 Ubicación de tus fotos",`<p>${L.length===1?"Esta foto tiene":"Estas "+L.length+" fotos tienen"} la ubicación donde se tomaron.</p><p class="small muted">¿Añadirla al mapa? Así puedes ver tus paseos y tu diario en 🗺️ Mapa. La ubicación queda cifrada con tus datos.</p><label class="iaP"><input type="checkbox" id="fgS"> Hacerlo siempre sin preguntar</label>`,"Añadir al mapa");
    if(!v)return;si=true;if(v.fgS)try{localStorage.setItem("memphisFotoGeo","siempre")}catch(e){}}
  for(const a of L){const g=GEO_PEND.get(a);a.geo={lat:+g.lat.toFixed(6),lon:+g.lon.toFixed(6)}}changed();aviso(`📍 ${L.length} ${L.length===1?"foto añadida":"fotos añadidas"} al mapa`)}
async function buscarGeoEnFotos(prog){const L=todosAdj().filter(([,a])=>/^image\//.test(a.mime||"")&&!a.geo&&!a.sinGeo);let n=0,k=0;const hall=[];
  for(const [,a] of L){k++;if(prog&&k%5===1)prog(k,L.length);try{const b=await bytesAdj(a,{silencio:true});if(!b)continue;const g=gpsDeBytes(b.subarray(0,Math.min(b.length,512*1024)))||(b.length>512*1024?gpsDeBytes(b.subarray(b.length-512*1024)):null);if(g&&geoValido(g)){hall.push([a,g]);n++}}catch(e){}}
  return hall}

// ---------------------------------------------------------------- vista 🗺️ Mapa (en la Agenda)
const MAPA={mapa:null,capas:null,modo:"todo",desde:"",hasta:"",tipos:{lugar:1,diario:1,mov:1,salud:1,hogar:1,foto:1},ruta:false,foco:null};
const MAPA_COL={lugar:"#7b5cc4",diario:"#7F77DD",evento:"#1D9E75",mov:"#D85A30",salud:"#2E8B57",hogar:"#c0577f",foto:"#378ADD"};
let LF_P=null;function cargarLeaflet(){if(window.L&&L.map)return Promise.resolve();if(LF_P)return LF_P;LF_P=new Promise((ok,mal)=>{const c=document.createElement("link");c.rel="stylesheet";c.href="vendor/leaflet/leaflet.css";const css=new Promise(r=>{c.onload=c.onerror=r});document.head.appendChild(c);
  const s=document.createElement("script");s.src="vendor/leaflet/leaflet.js";s.onload=()=>css.then(ok);s.onerror=()=>{LF_P=null;c.remove();s.remove();mal(new Error("No se pudo cargar el mapa"))};document.head.appendChild(s)});return LF_P}
function puntosMapa(){const P=[],en=f=>(!MAPA.desde||!f||f>=MAPA.desde)&&(!MAPA.hasta||!f||f<=MAPA.hasta),T=MAPA.tipos,modo=MAPA.modo;
  if(modo==="todo"&&T.lugar)for(const f of S.fichas||[])if(f.tipo==="lugar"&&f.datos&&f.datos.geo)P.push({t:"lugar",g:f.datos.geo,tit:f.nombre,sub:(f.datos.dir||""),key:"f:"+f.id});
  if(modo!=="album"&&(T.diario||modo==="diario"))for(const e of S.diario||[]){if(e.oculto||e.priv||!en(e.fecha))continue;const g=geoDe(e,"d");if(g)P.push({t:e.tipo==="evento"?"evento":"diario",g,tit:e.titulo||resumenTexto(e.texto,60)||"(nota)",sub:fechaCorta(e.fecha)+(e.hora?" "+e.hora:"")+(g.nombre&&g.nombre!=="foto"?" · "+g.nombre:""),key:"d:"+e.id,f:e.fecha+(e.hora||"")})}
  if(modo==="todo"&&T.mov)for(const m of S.mov||[]){if(!en(m.fecha))continue;const g=geoDe(m,"m");if(g)P.push({t:"mov",g,tit:(m.estab||m.desc||"Gasto")+" · "+fmt(Math.abs(m.valor||0)),sub:fechaCorta(m.fecha)+(g.nombre?" · "+g.nombre:""),key:"m:"+m.id,f:m.fecha+(m.hora||"")})}
  if(modo==="todo"&&T.salud&&!(typeof iaExcl==="function"&&false))for(const r of S.salud||[]){if(!en(r.fecha))continue;const g=geoDe(r,"s");if(g)P.push({t:"salud",g,tit:r.titulo||"Salud",sub:fechaCorta(r.fecha),key:"s:"+r.id,f:r.fecha})}
  if(modo==="todo"&&T.hogar)for(const h of S.hogar||[]){if(!en(h.fecha))continue;const g=geoDe(h,"h");if(g)P.push({t:"hogar",g,tit:h.titulo||"Hogar",sub:fechaCorta(h.fecha),key:"",f:h.fecha})}
  if(modo==="album"||(modo==="diario"||T.foto))for(const [o,a] of todosAdj()){if(!a.geo||o.priv)continue;const f=(a.tom||a.fechaDoc||o.fecha||"").slice(0,10);if(!en(f))continue;P.push({t:"foto",g:a.geo,tit:a.original||"Foto",sub:f?fechaCorta(f)+(a.tom&&a.tom.length>=16?" "+a.tom.slice(11,16):""):"",a,key:o.tipo!==undefined&&(S.diario||[]).includes(o)?"d:"+o.id:"",f:a.tom||f})}
  return P}
function vMapa(){const d=MAPA;return`<div class="dnav"><h2 class="dtit">🗺️ Mapa</h2><span class="sp"></span><div class="seg">${[["todo","Todo"],["album","📷 Álbum"],["diario","📔 Diario"]].map(([k,t])=>`<button data-mmodo="${k}" class="${d.modo===k?"on":""}">${t}</button>`).join("")}</div></div>
  <div class="mapaBar"><label class="small">Desde <input type="date" id="mpD" value="${d.desde}"></label><label class="small">Hasta <input type="date" id="mpH" value="${d.hasta}"></label>
    <div class="mpRap">${[["7","7 días"],["30","30 días"],["365","1 año"],["","Todo"]].map(([k,t])=>`<button class="b s" data-mpr="${k}">${t}</button>`).join("")}</div>
    ${d.modo==="todo"?`<div class="mpTipos">${[["lugar","📍 Lugares"],["diario","📓 Diario"],["mov","🧾 Gastos"],["salud","🩺 Salud"],["hogar","🏠 Hogar"],["foto","📷 Fotos"]].map(([k,t])=>`<button class="fchip ${d.tipos[k]?"on":""}" data-mpt="${k}">${t}</button>`).join("")}</div>`:""}
    <label class="small iaP" style="margin:0"><input type="checkbox" id="mpRuta" ${d.ruta?"checked":""}> Ruta en orden de tiempo</label></div>
  <div id="mapaW"><div id="mapaL" role="region" aria-label="Mapa"></div></div><div id="mapaTira"></div>
  <div class="small muted" id="mapaInfo"></div><div class="mapaAcc"><button class="b s" id="mpBus">📷 Buscar ubicación en fotos ya guardadas</button> <button class="b s" id="mpNuevo">📍 Añadir un lugar</button> <span class="small muted">Mapa © OpenStreetMap</span></div>`}
async function pintarMapa(){const box=$("#mapaL");if(!box)return;try{await cargarLeaflet()}catch(e){box.innerHTML=`<p class="small neg" style="padding:12px">${esc(e.message)}</p>`;return}
  if(MAPA.mapa){try{MAPA.mapa.remove()}catch(e){}MAPA.mapa=null}const m=L.map(box,{zoomControl:true,attributionControl:true});MAPA.mapa=m;
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(m);
  const P=puntosMapa(),G=L.featureGroup().addTo(m);$("#mapaInfo").textContent=P.length?`${P.length} ${P.length===1?"punto":"puntos"} en el mapa`:"No hay nada con ubicación en ese rango. Usa «📍 Aquí» o «🔎 Pegar ubicación» al anotar, o añade las ubicaciones de tus fotos.";
  for(const p of P){let mk;if(p.t==="foto"){mk=L.marker([p.g.lat,p.g.lon],{icon:L.divIcon({className:"mpFoto",html:'<span class="mpFi"></span>',iconSize:[42,42],iconAnchor:[21,21]})});
      urlAdj(p.a).then(u=>{const el=mk.getElement();if(u&&el){const s=el.querySelector(".mpFi");if(s)s.style.backgroundImage=`url("${u}")`;p.u=u}}).catch(()=>{})}
    else mk=L.circleMarker([p.g.lat,p.g.lon],{radius:p.t==="lugar"?7:6,color:"#fff",weight:2,fillColor:MAPA_COL[p.t]||"#666",fillOpacity:.95});
    mk.bindPopup(()=>{const d=document.createElement("div");d.className="mpPop";d.innerHTML=`${p.t==="foto"&&p.u?`<img src="${p.u}" alt="">`:""}<b>${esc(p.tit)}</b><div class="small muted">${esc(p.sub||"")}</div><div class="mpPa">${p.key?`<button class="b s" data-mpk="${esc(p.key)}">Abrir</button>`:""}<a class="b s" href="${urlRuta(p.g)}" target="_blank" rel="noopener">Cómo llegar</a></div>`;
      const b=d.querySelector("[data-mpk]");if(b)b.onclick=()=>{const k=b.dataset.mpk;if(k[0]==="f"){const f=(S.fichas||[]).find(x=>x.id===k.slice(2));if(f&&typeof editarFicha==="function")editarFicha(f)}else if(k[0]==="d")editarD(k.slice(2));else if(typeof abrirItem==="function")abrirItem(k)};return d});mk.addTo(G);p.mk=mk}
  if(MAPA.ruta||MAPA.modo==="album"){const R=P.filter(p=>p.f&&p.t!=="lugar").sort((a,b)=>String(a.f).localeCompare(String(b.f)));if(R.length>1)L.polyline(R.map(p=>[p.g.lat,p.g.lon]),{color:"#378ADD",weight:3,opacity:.6,dashArray:"6 6"}).addTo(m)}
  if(MAPA.foco){m.setView([MAPA.foco.lat,MAPA.foco.lon],16);MAPA.foco=null}else if(P.length)m.fitBounds(G.getBounds().pad(.15),{maxZoom:16});else{const r=refGeo();m.setView([r.lat,r.lon],12)}
  setTimeout(()=>m.invalidateSize(),120);
  const tira=$("#mapaTira");if(tira){const F=P.filter(p=>p.t==="foto").sort((a,b)=>String(a.f).localeCompare(String(b.f)));tira.innerHTML=MAPA.modo==="album"&&F.length?F.slice(0,300).map((p,i)=>`<button class="mpT" data-mpi="${i}" title="${esc(p.sub)}"></button>`).join(""):"";
    tira.querySelectorAll(".mpT").forEach(b=>{const p=F[+b.dataset.mpi];urlAdj(p.a).then(u=>{if(u)b.style.backgroundImage=`url("${u}")`}).catch(()=>{});b.onclick=()=>{m.setView([p.g.lat,p.g.lon],17);p.mk.openPopup()}})}}
function bindMapa(){const V=$("#view");V.querySelectorAll("[data-mmodo]").forEach(b=>b.onclick=()=>{MAPA.modo=b.dataset.mmodo;render()});
  V.querySelectorAll("[data-mpt]").forEach(b=>b.onclick=()=>{const k=b.dataset.mpt;MAPA.tipos[k]=MAPA.tipos[k]?0:1;b.classList.toggle("on");pintarMapa()});
  V.querySelectorAll("[data-mpr]").forEach(b=>b.onclick=()=>{const k=b.dataset.mpr;MAPA.desde=k?masDias(hoyISO(),-+k):"";MAPA.hasta=k?hoyISO():"";$("#mpD").value=MAPA.desde;$("#mpH").value=MAPA.hasta;pintarMapa()});
  $("#mpD").onchange=e=>{MAPA.desde=e.target.value;pintarMapa()};$("#mpH").onchange=e=>{MAPA.hasta=e.target.value;pintarMapa()};$("#mpRuta").onchange=e=>{MAPA.ruta=e.target.checked;pintarMapa()};
  $("#mpNuevo").onclick=()=>pegarUbicacion(()=>pintarMapa());
  $("#mpBus").onclick=async()=>{const b=$("#mpBus");b.disabled=true;try{const H=await buscarGeoEnFotos((k,n)=>{b.textContent=`📷 Revisando fotos ${k}/${n}…`});b.textContent="📷 Buscar ubicación en fotos ya guardadas";
      if(!H.length){aviso("No encontré ubicación en tus fotos guardadas (muchas apps la quitan al compartir o al comprimir)");return}
      const v=await ctxDlg("📍 Ubicación de tus fotos",`<p>Encontré la ubicación en <b>${H.length}</b> ${H.length===1?"foto":"fotos"} ya guardadas.</p><p class="small muted">¿Añadirlas al mapa?</p>`,"Añadir al mapa");if(!v)return;
      for(const [a,g] of H)a.geo={lat:+g.lat.toFixed(6),lon:+g.lon.toFixed(6)};changed();aviso(`📍 ${H.length} fotos añadidas al mapa`);pintarMapa()}finally{b.disabled=false}};
  pintarMapa()}

window.addEventListener("load",()=>{
  // pestaña 🗺️ Mapa en la Agenda
  // (quitada) pestaña 🗺️ Mapa: si alguna vista vieja la pide, se vuelve a la lista
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){if(TD.vista==="mapa")TD.vista="dia";return vd.apply(this,arguments)};
  // «🔎» junto a cada «📍 Aquí»: pegar o buscar
  const pb=window.ponerBotonAqui;if(typeof pb==="function")window.ponerBotonAqui=function(sel,id){const r=pb.apply(this,arguments);try{const a=$("#"+id);if(a&&!$("#"+id+"P")){a.insertAdjacentHTML("afterend",`<button type="button" class="b s lgAqui" id="${id}P" title="Buscar una dirección o un sitio (OpenStreetMap), o pegar un enlace de mapas, coordenadas o Plus Code">🔎 Buscar</button>`);$("#"+id+"P").onclick=()=>pegarUbicacion(f=>ponerLugarEnForm(f))}}catch(e){}return r};
  // menús: abrir en mapas
  for(const [fn,t] of [["accionesD","d"],["accionesM","m"],["accionesS","s"],["accionesHo","h"],["accionesF","f"]]){const o=window[fn];if(typeof o==="function")window[fn]=function(x){const A=o.apply(this,arguments);try{const g=geoDe(x,t);if(g)A.push(...accionesGeo(g))}catch(e){}return A}}
  // fotos con GPS al subirlas (editor de la Agenda/Salud/Finanzas y el resto de caminos que usan adjDeArchivo)
  const aa=window.adjuntarArchivos;if(typeof aa==="function")window.adjuntarArchivos=async function(files){const G=new Map();try{for(const f of files||[]){const g=typeof gpsDeArchivo==="function"?await gpsDeArchivo(f):null;if(g&&geoValido(g))G.set(f.name,g)}}catch(e){}
    const antes=new Set((typeof ADJ!=="undefined"?ADJ:[]).map(a=>a.sha));const r=await aa.apply(this,arguments);try{if(G.size&&fotoGeoModo()!=="nunca")for(const a of ADJ||[])if(!antes.has(a.sha)&&G.has(a.original)&&!a.geo)encolarFotoGeo(a,G.get(a.original))}catch(e){}return r};
  const ad=window.adjDeArchivo;if(typeof ad==="function")window.adjDeArchivo=async function(f){let g=null;try{if(typeof gpsDeArchivo==="function")g=await gpsDeArchivo(f)}catch(e){}const a=await ad.apply(this,arguments);try{if(g&&geoValido(g)&&a&&!a.geo&&fotoGeoModo()!=="nunca")encolarFotoGeo(a,g)}catch(e){}return a};
});
// ---------------------------------------------------------------- buscar por nombre un lugar que no tiene ubicación
// Solo envía a OpenStreetMap el nombre buscado, y solo cuando la persona lo pide (Guardar como lugar, o el botón 🔎 de la ficha).
async function lugBuscar(f,alTerminar){if(!f)return;const fin=()=>{try{alTerminar&&alTerminar()}catch(e){}};
  dlg(`📍 ¿Cuál es «${f.nombre}»?`,`<p class="small muted" id="lbE">Buscando «${esc(f.nombre)}» en OpenStreetMap…</p><div id="lbR"></div>
    <div style="display:flex;gap:6px;margin-top:8px"><input id="lbQ" style="flex:1" value="${esc(f.nombre)}" placeholder="Otro nombre o dirección"><button class="b s" id="lbB" type="button">Buscar</button></div>`,[["Guardar solo el nombre","",()=>{cerrar();fin()}]]);
  const pinta=async q=>{const E=$("#lbE"),R=$("#lbR");if(!E||!R)return;E.textContent=`Buscando «${q}»…`;R.innerHTML="";
    try{const L=(await buscarDireccion(q)).slice(0,5);if(!$("#lbR"))return;
      if(!L.length){E.textContent="No encontré ese sitio. Prueba con otro nombre o agrega la ciudad (p. ej. «Monserrate Bogotá»).";return}
      E.textContent="Toca el correcto:";R.innerHTML=L.map((x,i)=>`<button type="button" class="b" data-lbi="${i}" style="display:block;width:100%;text-align:left;margin:4px 0"><b>${esc(x.nombre)}</b><br><span class="small muted">${esc(x.dir)}</span></button>`).join("");
      R.querySelectorAll("[data-lbi]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.lbi];const g={lat:+x.lat.toFixed(6),lon:+x.lon.toFixed(6),r:typeof LUG_R!=="undefined"?LUG_R:30};
        f.datos=normDatosP({...(f.datos||{}),geo:g,dir:x.dir||""});f.editado=new Date().toISOString();changed();cerrar();aviso(`📍 ${f.nombre} quedó con su ubicación`);fin()})}
    catch(e){const E2=$("#lbE");if(E2)E2.textContent=(e&&e.message)||"No se pudo buscar ahora (¿sin internet?)."}};
  $("#lbB").onclick=()=>pinta($("#lbQ").value.trim()||f.nombre);$("#lbQ").onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();$("#lbB").click()}};pinta(f.nombre)}
const lugSinGeo=f=>f&&f.tipo==="lugar"&&!((f.datos||{}).geo&&isFinite((f.datos.geo||{}).lat));
window.addEventListener("load",()=>{
  // ficha de un lugar sin ubicación: botón para buscarlo
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){const r=vd.apply(this,arguments);try{if(typeof TD!=="undefined"&&TD.vista==="fichas"&&TD.ficha){const f=(S.fichas||[]).find(x=>x.id===TD.ficha);
    if(lugSinGeo(f)&&!$("#lbFicha")){const c=document.querySelector("#view .card");if(c){c.insertAdjacentHTML("afterbegin",`<div class="small warn" id="lbFicha" style="margin-bottom:6px">📍 Este lugar no tiene ubicación. <button type="button" class="b s" id="lbFichaB">🔎 Buscar «${esc(f.nombre)}» en el mapa</button></div>`);$("#lbFichaB").onclick=()=>lugBuscar(f,()=>render())}}}}catch(e){console.warn(e)}return r}});

// ---------------------------------------------------------------- 📍 UBICACIONES: índice de todo lo que tiene ubicación
// Única fuente de lista, mapa, calor, cronología, álbum, estadísticas y KML (la vista está en ubicaciones.js). Se calcula en
// memoria a partir de los registros; nunca se guarda. PRIVACIDAD: el registro se filtra ANTES de leer su título, fecha, GPS
// o adjuntos. Quedan fuera los privados (aunque estén abiertos con el PIN), los ocultos, los discretos, los de Hogar
// marcados 🔒 y los módulos escondidos por el modo Trabajo/Personal o el perfil. Solo se leen las colecciones de esta lista.
const ubiVisible=(o,mod)=>!!o&&!o.priv&&!o.oculto&&!o.disc&&!(typeof modoVe==="function"&&typeof INI!=="undefined"&&INI.modo&&MODO_OCULTA[INI.modo]&&!modoVe(mod));
function puntosUbi(){const P=[],ok=g=>g&&geoValido(g);if(!S)return P;
  const F=(S.fichas||[]).filter(f=>f.tipo==="lugar"&&!f.priv&&!f.oculto),porId=new Map(),porNom=new Map();
  for(const f of F){const g=f.datos&&f.datos.geo;if(!ok(g))continue;porId.set("f:"+f.id,f);for(const n of [f.nombre,...(f.alias||[])]){const k=String(n||"").trim().toLowerCase();if(k&&!porNom.has(k))porNom.set(k,f)}
    P.push({t:"lug",mod:"lug",key:"f:"+f.id,fid:f.id,ico:"📍",tit:f.nombre,rt:f.nombre,f:"",h:"",g:{lat:+g.lat,lon:+g.lon},sub:"",abrir:()=>editarLugar(f)})}
  // lugar ligado a cada gasto, en una sola pasada por los vínculos
  const lugMov=new Map();for(const v of S.vinculos||[]){if(v.no)continue;const [m,l]=String(v.a).startsWith("m:")?[v.a,v.b]:[v.b,v.a];if(String(m).startsWith("m:")&&porId.has(l)&&!lugMov.has(m))lugMov.set(m,porId.get(l))}
  // precedencia (la misma de geoDe): lugar guardado → ubicación escrita en «Lugar» → enlace de mapas en el texto; el GPS de cada adjunto va aparte
  const donde=o=>{const n=String(o.lugar||"").trim(),f=n&&porNom.get(n.toLowerCase());if(f)return{g:f.datos.geo,fid:f.id};let p=n?leerUbicacion(n):null;if(!(p&&p.lat!=null&&ok(p)))p=geoDeTexto(o.texto);return p&&ok(p)?{g:p,fid:""}:null};
  const men=t=>{try{return menciones(t)}catch(e){return[]}};
  const pon=(o,mod,k,ico,tit,fecha,hora,opt)=>{const key=k+":"+o.id,A=(o.adjuntos||[]).filter(a=>a&&ok(a.geo)),d=opt.donde!==undefined?opt.donde:donde(o);if(!d&&!A.length)return;
    const M=men((o.titulo||"")+" "+(o.texto||o.nota||"")),uni=L=>[...new Set(L.filter(Boolean))],base={mod,key,rico:ico,rt:tit,h:hora||"",lug:String(o.lugar||"").slice(0,120),amb:opt.amb||"per",per:uni([...(o.personas||[]),...M.filter(m=>m.tipo==="persona").map(m=>m.nombre)]),tem:uni([...(Array.isArray(o.etiquetas)?o.etiquetas:[]),...M.filter(m=>m.tipo==="tema").map(m=>m.nombre)]),proy:o.proy||"",abrir:opt.abrir};
    if(d)P.push({...base,t:opt.t,ico,tit,f:fecha||"",g:{lat:+d.g.lat,lon:+d.g.lon},fid:d.fid,sub:opt.sub||""});
    for(const a of A){const au=/^audio\//.test(a.mime||""),tm=/^\d{4}-\d\d-\d\dT/.test(a.tom||"")?a.tom:"";P.push({...base,t:"foto",ico:au?"🎙️":"📷",tit:a.titulo||a.original||a.nombre||(au?"Audio":"Foto"),f:tm.slice(0,10)||fecha||(a.savedAt||"").slice(0,10),h:tm?tm.slice(11,16):hora||"",g:{lat:+a.geo.lat,lon:+a.geo.lon},fid:"",sub:tit,a})}};
  const txt1=e=>e.titulo||String(e.texto||"").replace(/[#>*_\[\]()]/g,"").slice(0,60)||"Nota",trab=e=>typeof efTrab==="function"&&efTrab(e)?"tra":"per";
  for(const e of S.diario||[])if(ubiVisible(e,"dia"))pon(e,"dia","d",e.tipo==="evento"?"📅":"📓",txt1(e),e.fecha,e.todoDia?"":e.hora,{t:"nota",sub:e.lugar,amb:trab(e),abrir:()=>(typeof verD==="function"?verD(e.id):editarD(e.id))});
  for(const r of S.salud||[])if(ubiVisible(r,"sal"))pon(r,"sal","s","🩺",r.titulo||"Registro de salud",r.fecha,r.hora,{t:"nota",sub:r.lugar,abrir:()=>verS(r.id)});
  for(const m of S.mov||[])if(ubiVisible(m,"fin")){const f=lugMov.get("m:"+m.id);pon(m,"fin","m","💰",m.estab||m.concepto||m.desc||"Gasto",m.fecha,m.hora,{t:"gasto",sub:fmt(m.valor),donde:f?{g:f.datos.geo,fid:f.id}:donde(m),abrir:()=>editar(m.id)})}
  for(const v of S.venc||[])if(ubiVisible(v,"fin"))pon(v,"fin","v","⏰",v.titulo||v.tipo||"Vencimiento",v.inicio||v.vence,"",{t:"nota",donde:null,abrir:()=>editarV(v.id)});
  for(const h of typeof visiblesHo==="function"?visiblesHo():S.hogar||[])if(ubiVisible(h,"hog"))pon(h,"hog","ho","🏠",h.titulo||"Hogar",h.fecha||(h.hechoEn||"").slice(0,10),h.hora,{t:"nota",sub:h.lugar,amb:"fam",abrir:()=>editarHo(h.id)});
  for(const x of S.inventario||[])if(ubiVisible(x,"hog"))pon(x,"hog","in","📦",x.nombre||"Inventario",x.compra,"",{t:"nota",donde:null,amb:"fam",abrir:()=>editarInv(x.id)});
  {const E=new Map((S.espacios||[]).map(e=>[e.id,e]));for(const x of S.espItems||[]){const e=E.get(x.espacio);if(ubiVisible(x,"hog")&&e&&!e.priv)pon(x,"hog","ei","📂",x.titulo||e.nombre,x.fecha||(x.creado||"").slice(0,10),x.hora,{t:"nota",donde:null,amb:"fam",abrir:()=>editarEi(x.id)})}}
  for(const b of S.biblio||[])if(ubiVisible(b,"bib"))pon(b,"bib","b","📚",txt1(b),(b.creado||"").slice(0,10),"",{t:"nota",donde:null,amb:b.trab===true?"tra":"per",abrir:()=>verB(b.id)});
  for(const p of S.proy||[])if(ubiVisible(p,"proy"))pon({...p,proy:p.id},"proy","p","🎯",p.nombre||"Proyecto",p.inicio,"",{t:"nota",donde:null,amb:"tra",abrir:()=>abrirProyecto(p.id)});
  return P.sort((a,b)=>(b.f||"").localeCompare(a.f||"")||(b.h||"").localeCompare(a.h||""))}
// entrada de siempre: abre el explorador de la Agenda
function verUbicaciones(){try{if($("#dlg").open)cerrar()}catch(e){}TD.vista="ubi";if(MOD!=="dia")irModulo("dia");else render()}
function exportarKML(L){if(!L.length){aviso("No hay ubicaciones para exportar");return}const x=s=>String(s||"").replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&apos;"}[c]));
  const k=`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Memphis · ubicaciones</name>\n${L.map(p=>`<Placemark><name>${x(p.ico+" "+p.tit)}</name><description>${x([p.f,p.sub].filter(Boolean).join(" · "))}</description><Point><coordinates>${(+p.g.lon).toFixed(6)},${(+p.g.lat).toFixed(6)},0</coordinates></Point></Placemark>`).join("\n")}\n</Document></kml>`;
  if(!confirm(`Se descargará un archivo con ${L.length} ubicaciones SIN cifrar (para abrir en Google Earth, My Maps u OsmAnd). ¿Continuar?`))return;
  descargar(new Blob([k],{type:"application/vnd.google-earth.kml+xml"}),`memphis-ubicaciones-${hoyISO()}.kml`)}
window.addEventListener("load",()=>{const poner=()=>{const n=document.getElementById("tabsD");if(!n||n.querySelector(".ubiB"))return;const b=document.createElement("button");b.type="button";b.className="ubiB";b.dataset.tv="ubi";b.textContent="📍 Ubicaciones";if(typeof TD!=="undefined"&&TD.vista==="ubi")b.classList.add("on");
    const md=n.querySelector(".mdOpt,.mshModH");if(md)n.insertBefore(b,md);else n.appendChild(b)};
  const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);try{poner()}catch(e){}return x};poner()});

// revisa las fotos ya guardadas (descarga cada una para leer su GPS): solo cuando lo pides
async function escanearFotosUbi(){const n0=todosAdj().filter(([,a])=>/^image\//.test(a.mime||"")&&!a.geo&&!a.sinGeo).length;if(!n0){aviso("No hay fotos sin revisar");return}
  if(!confirm(`Voy a revisar ${n0} foto(s) para leer su ubicación GPS. Puede tardar si están en Dropbox. ¿Seguir?`))return;
  let H=[];try{H=await buscarGeoEnFotos((k,n)=>aviso(`📷 Revisando fotos ${k}/${n}…`))}catch(e){aviso("No se pudo revisar: "+(e.message||e));return}
  for(const [a,g] of H)a.geo={lat:+g.lat.toFixed(6),lon:+g.lon.toFixed(6)};if(H.length)changed();aviso(H.length?`📍 ${H.length} foto(s) con ubicación`:"Ninguna de esas fotos tenía GPS");if(H.length&&typeof UX!=="undefined"){UX.kind="act";UX.view="album"}verUbicaciones()}
