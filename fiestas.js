"use strict";
// =====================================================================================================
// Memphis · 🎉 CELEBRACIONES EN INICIO (dic 2026, aprobado por JM). Como los doodles: en las fechas especiales Inicio
// muestra una franja con un dibujo y un mensaje (animada unos segundos la primera vez del día, luego quieta).
//  · Catálogo propio (sin servicios externos) de fechas de Colombia, Chile, México e internacionales; cada una se marca
//    o desmarca en «🎉 Celebraciones». Fechas fijas, n-ésimo día de la semana del mes y Semana Santa (cálculo de Pascua).
//  · Personales: cumpleaños de las personas marcadas en su ficha («🎉 Celebrar en Inicio»), aniversario de matrimonio e
//    inicio de clases de cada semestre de Cursos.
//  · Ajuste sincronizado `fiestas` {on, paises, marcas, personas, aniv}, validado al cargar. «Cerrar por hoy» y «ya se
//    animó hoy» viven solo en este equipo (localStorage).
// =====================================================================================================
const FZ_P=["co","cl","mx"],FZ_PN={co:"Colombia",cl:"Chile",mx:"México",int:"Internacional"};
MIGRAR_EXTRA.push(st=>{const f=st.fiestas&&typeof st.fiestas==="object"?st.fiestas:{};const on=f.on,pa=f.paises,ma=f.marcas,pe=f.personas,an=f.aniv,pr=f.propias;
  const m={};if(ma&&typeof ma==="object")for(const [k,v] of Object.entries(ma).slice(0,300))if(/^[a-z0-9-]{2,24}$/.test(k)&&typeof v==="boolean")m[k]=v;
  st.fiestas={on:on!==false,paises:Array.isArray(pa)?[...new Set(pa.filter(p=>FZ_P.includes(p)))]:FZ_P.slice(),marcas:m,
    personas:Array.isArray(pe)?[...new Set(pe.map(String).filter(x=>/^[A-Za-z0-9_-]{1,64}$/.test(x)))].slice(0,40):[],
    aniv:/^\d{4}-\d{2}-\d{2}$/.test(String(an||""))?String(an):"",
    // celebraciones propias: nombre, fecha, cada año, estilo y mensaje
    propias:(Array.isArray(pr)?pr:[]).filter(x=>x&&typeof x==="object").map(x=>({id:String(x.id||""),nom:String(x.nom||"").trim().slice(0,60),f:String(x.f||""),anual:x.anual!==false,kit:String(x.kit||""),msg:String(x.msg||"").trim().slice(0,80)}))
      .filter(x=>/^[A-Za-z0-9_-]{1,40}$/.test(x.id)&&x.nom&&/^\d{4}-\d{2}-\d{2}$/.test(x.f)).map(x=>({...x,kit:/^[a-z]{2,12}$/.test(x.kit)?x.kit:"cumple"})).slice(0,60)}});
CONFIG_EXTRA.push("fiestas");
// ---------------------------------------------------------------- fechas
const fzIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fzD=(y,m,d)=>new Date(y,m-1,d);
// n-ésimo día de la semana (0 = domingo) del mes; n = -1 → el último
function fzNth(y,m,dow,n){if(n>0){const d=fzD(y,m,1);d.setDate(1+((dow-d.getDay()+7)%7)+7*(n-1));return d}const d=fzD(y,m+1,0);d.setDate(d.getDate()-((d.getDay()-dow+7)%7));return d}
// domingo de Pascua (algoritmo anónimo gregoriano)
function fzPascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return fzD(y,mes,dia)}
const fzMD=(md,md2)=>y=>[[`${y}-${md}`,`${y}-${md2||md}`]];
const fzR=(fn,dias)=>y=>{const d=fn(y),f=new Date(d);f.setDate(f.getDate()+(dias||0));return[[fzIso(d),fzIso(f)]]};
// kits visuales: colores de acento (se mezclan con los del tema), emoji principal y animación
const FZ_K={navidad:["#1f7a4a","#b3261e","🎄","❄","caer"],fuegos:["#2b4c9b","#7b3fa0","🎆","","fuegos"],amor:["#e0446a","#ff8fab","💝","❤","subir"],
  patriaco:["#f2c200","#1e4fa3","🇨🇴","🎉","confeti"],patriacl:["#1e4fa3","#d52b1e","🇨🇱","⭐","confeti"],patriamx:["#1f7a3a","#c8102e","🇲🇽","🎉","confeti"],
  pascua:["#8e6cc0","#f4c95d","🕊","🌷","subir"],madre:["#d9578b","#f4a261","💐","🌸","subir"],padre:["#2e6fae","#5aa469","👔","🎉","confeti"],
  maestro:["#c0392b","#2e86c1","🍎","📚","subir"],nino:["#f39c12","#3498db","🎈","🎈","subir"],primavera:["#e78fb3","#7cc576","🌸","🌸","caer"],
  verano:["#f6b93b","#e55039","☀️","✨","subir"],otono:["#d35400","#a04000","🍂","🍁","caer"],invierno:["#5dade2","#aeb6bf","⛄","❄","caer"],
  mujer:["#8e44ad","#c39bd3","💜","✨","subir"],ciencia:["#16a085","#8e44ad","🔬","🧪","subir"],tierra:["#27ae60","#2e86c1","🌍","🌱","subir"],
  libro:["#a0522d","#d4a373","📚","📖","subir"],verde:["#2ecc71","#27ae60","🌱","🍃","caer"],halloween:["#e67e22","#4a235a","🎃","🦇","subir"],
  muertos:["#f39c12","#8e44ad","💀","🌼","caer"],velitas:["#f5b041","#b9770e","🕯","✨","subir"],cumple:["#e74c3c","#f1c40f","🎂","🎈","subir"],
  aniv:["#c0392b","#f5b7b1","💍","❤","subir"],clases:["#2e86c1","#f1c40f","🎒","✏️","subir"],cafe:["#6f4e37","#c8a27a","☕","✨","subir"],
  reyes:["#b7950b","#7d3c98","👑","⭐","caer"],trabajo:["#c0392b","#7f8c8d","🛠","✨","subir"],paz:["#5dade2","#ffffff","🕊","✨","subir"],
  agua:["#2e86c1","#85c1e9","💧","💧","caer"],salud:["#e74c3c","#58d68d","🩺","✨","subir"],animal:["#a04000","#f5cba7","🐾","🐾","subir"],
  musica:["#8e44ad","#f39c12","🎵","🎶","subir"],foto:["#34495e","#95a5a6","📷","✨","subir"],adn:["#16a085","#2980b9","🧬","✨","subir"],viaje:["#2e86c1","#48c9b0","✈️","☁️","subir"]};
// catálogo: [id, nombre, país, kit, mensaje, marcado por omisión, regla(año) → [[inicio, fin], …]]
// banderas dibujadas (los emojis de bandera salen como letras en Windows)
const FZ_BANDERA={patriaco:'<svg viewBox="0 0 30 20" width="1.5em" height="1em" aria-hidden="true"><rect width="30" height="10" fill="#FCD116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#CE1126"/></svg>',
  patriacl:'<svg viewBox="0 0 30 20" width="1.5em" height="1em" aria-hidden="true"><rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#D52B1E"/><rect width="10" height="10" fill="#0039A6"/><path d="M5 2.2l.9 2.7h2.8l-2.3 1.7.9 2.7L5 7.6 2.7 9.3l.9-2.7L1.3 4.9h2.8z" fill="#fff"/></svg>',
  patriamx:'<svg viewBox="0 0 30 20" width="1.5em" height="1em" aria-hidden="true"><rect width="10" height="20" fill="#006847"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE1126"/><circle cx="15" cy="10" r="2.6" fill="#8C5A2B"/></svg>'};
const fzEmo=kit=>FZ_BANDERA[kit]||esc((FZ_K[kit]||FZ_K.cumple)[2]);
const FZ_CAT=[
  ["navidad","Navidad","int","navidad","¡Feliz Navidad{n}!",true,fzMD("12-24","12-25")],
  ["anionuevo","Año Nuevo","int","fuegos","¡Feliz Año Nuevo{n}!",true,y=>[[`${y}-12-30`,`${y}-12-31`],[`${y}-01-01`,`${y}-01-01`]]],
  ["co-novena","Novena de aguinaldos","co","navidad","Novena de aguinaldos · día {dia}",true,fzMD("12-16","12-23")],
  ["co-velitas","Día de las velitas","co","velitas","Noche de velitas ✨",true,fzMD("12-07","12-08")],
  ["reyes","Día de Reyes","int","reyes","Día de Reyes",false,fzMD("01-06")],
  ["inocentes","Día de los Inocentes","int","fuegos","Día de los Inocentes 😄",false,fzMD("12-28")],
  ["valentin","San Valentín","int","amor","Feliz día del amor{n}",true,fzMD("02-14")],
  ["co-amistad","Amor y Amistad","co","amor","Feliz día de Amor y Amistad{n}",true,fzR(y=>fzNth(y,9,6,3),1)],
  ["semanasanta","Semana Santa","int","pascua","Semana Santa",true,y=>{const p=fzPascua(y),r=new Date(p);r.setDate(r.getDate()-7);const s=new Date(p);s.setDate(s.getDate()-1);return[[fzIso(r),fzIso(s)]]}],
  ["pascua","Domingo de Pascua","int","pascua","¡Felices Pascuas{n}!",true,fzR(fzPascua)],
  ["mujer","Día de la Mujer","int","mujer","Día Internacional de la Mujer",true,fzMD("03-08")],
  ["mujerciencia","Mujer y Niña en la Ciencia","int","ciencia","Día de la Mujer y la Niña en la Ciencia 🔬",true,fzMD("02-11")],
  ["tierra","Día de la Tierra","int","tierra","Día de la Tierra 🌍",true,fzMD("04-22")],
  ["libro","Día del Libro","int","libro","Día del Libro 📚",true,fzMD("04-23")],
  ["ambiente","Día del Medio Ambiente","int","verde","Día Mundial del Medio Ambiente",true,fzMD("06-05")],
  ["halloween","Halloween","int","halloween","¡Feliz Halloween! 🎃",true,fzMD("10-31")],
  ["muertos","Día de Muertos","mx","muertos","Día de Muertos 🌼",true,fzMD("11-01","11-02")],
  ["madre","Día de la Madre","co","madre","¡Feliz Día de la Madre!",true,fzR(y=>fzNth(y,5,0,2))],
  ["cl-madre","Día de la Madre","cl","madre","¡Feliz Día de la Madre!",true,fzR(y=>fzNth(y,5,0,2))],
  ["mx-madre","Día de las Madres","mx","madre","¡Feliz Día de las Madres!",true,fzMD("05-10")],
  ["padre","Día del Padre","co","padre","¡Feliz Día del Padre{n}!",true,fzR(y=>fzNth(y,6,0,3))],
  ["cl-padre","Día del Padre","cl","padre","¡Feliz Día del Padre{n}!",true,fzR(y=>fzNth(y,6,0,3))],
  ["mx-padre","Día del Padre","mx","padre","¡Feliz Día del Padre{n}!",true,fzR(y=>fzNth(y,6,0,3))],
  ["maestro","Día del Maestro","co","maestro","¡Feliz Día del Maestro{n}! 🍎",true,fzMD("05-15")],
  ["mx-maestro","Día del Maestro","mx","maestro","¡Feliz Día del Maestro{n}! 🍎",true,fzMD("05-15")],
  ["cl-profesor","Día del Profesor","cl","maestro","¡Feliz Día del Profesor{n}! 🍎",true,fzMD("10-16")],
  ["co-nino","Día del Niño","co","nino","¡Feliz Día del Niño! 🎈",true,fzR(y=>fzNth(y,4,6,-1))],
  ["cl-nino","Día del Niño","cl","nino","¡Feliz Día del Niño! 🎈",true,fzR(y=>fzNth(y,8,0,2))],
  ["mx-nino","Día del Niño","mx","nino","¡Feliz Día del Niño! 🎈",true,fzMD("04-30")],
  ["co-indep","Independencia de Colombia","co","patriaco","¡Feliz 20 de julio!",true,fzMD("07-20")],
  ["co-boyaca","Batalla de Boyacá","co","patriaco","7 de agosto · Batalla de Boyacá",true,fzMD("08-07")],
  ["co-diversidad","Día de la Diversidad","co","tierra","Día de la Diversidad Étnica y Cultural",false,fzMD("10-12")],
  ["cl-patrias","Fiestas Patrias","cl","patriacl","¡Felices Fiestas Patrias!",true,fzMD("09-18","09-19")],
  ["cl-glorias","Glorias Navales","cl","patriacl","Día de las Glorias Navales",false,fzMD("05-21")],
  ["cl-pueblos","Pueblos Indígenas","cl","invierno","Día de los Pueblos Indígenas · We Tripantu",false,fzMD("06-21")],
  ["mx-indep","Independencia de México","mx","patriamx","¡Viva México!",true,fzMD("09-15","09-16")],
  ["mx-revolucion","Revolución Mexicana","mx","patriamx","Día de la Revolución Mexicana",false,fzMD("11-20")],
  ["mx-guadalupe","Virgen de Guadalupe","mx","velitas","12 de diciembre · Guadalupe",false,fzMD("12-12")],
  ["mx-candelaria","La Candelaria","mx","velitas","Día de la Candelaria (¡tamales!)",false,fzMD("02-02")],
  ["mx-puebla","Batalla de Puebla","mx","patriamx","5 de mayo · Batalla de Puebla",false,fzMD("05-05")],
  ["primavera-n","Primavera (norte)","int","primavera","Comienza la primavera en el hemisferio norte 🌸",true,fzMD("03-20")],
  ["verano-n","Verano (norte)","int","verano","Comienza el verano en el hemisferio norte ☀️",true,fzMD("06-21")],
  ["primavera-s","Primavera (sur)","int","primavera","Comienza la primavera en el hemisferio sur 🌸",true,fzMD("09-22")],
  ["verano-s","Verano (sur)","int","verano","Comienza el verano en el hemisferio sur ☀️",true,fzMD("12-21")],
  ["educacion","Día de la Educación","int","clases","Día Internacional de la Educación",false,fzMD("01-24")],
  ["pi","Día de Pi","int","ciencia","Feliz Día de Pi · 3,14159…",false,fzMD("03-14")],
  ["agua","Día del Agua","int","agua","Día Mundial del Agua 💧",false,fzMD("03-22")],
  ["salud","Día de la Salud","int","salud","Día Mundial de la Salud",false,fzMD("04-07")],
  ["adn","Día del ADN","int","adn","Día del ADN 🧬",false,fzMD("04-25")],
  ["trabajo","Día del Trabajo","int","trabajo","Día del Trabajo",false,fzMD("05-01")],
  ["abejas","Día de las Abejas","int","verde","Día Mundial de las Abejas 🐝",false,fzMD("05-20")],
  ["oceanos","Día de los Océanos","int","agua","Día Mundial de los Océanos 🌊",false,fzMD("06-08")],
  ["musica","Día de la Música","int","musica","Día de la Música 🎶",false,fzMD("06-21")],
  ["amistad","Día de la Amistad","int","amor","Día Internacional de la Amistad",false,fzMD("07-30")],
  ["gato","Día del Gato","int","animal","Día Internacional del Gato 🐱",false,fzMD("08-08")],
  ["foto","Día de la Fotografía","int","foto","Día Mundial de la Fotografía 📷",false,fzMD("08-19")],
  ["perro","Día del Perro","int","animal","Día Internacional del Perro 🐶",false,fzMD("08-26")],
  ["microbios","Día de los Microorganismos","int","adn","Día Internacional de los Microorganismos 🦠",false,fzMD("09-17")],
  ["paz","Día de la Paz","int","paz","Día Internacional de la Paz 🕊",false,fzMD("09-21")],
  ["corazon","Día del Corazón","int","salud","Día Mundial del Corazón ❤️",false,fzMD("09-29")],
  ["cafe","Día del Café","int","cafe","Día Internacional del Café ☕",false,fzMD("10-01")],
  ["alimentacion","Día de la Alimentación","int","verde","Día Mundial de la Alimentación",false,fzMD("10-16")],
  ["mol","Día del Mol","int","ciencia","Día del Mol · 6,022 × 10²³ 🧪",false,fzMD("10-23")],
  ["cienciapaz","Ciencia para la Paz","int","ciencia","Día Mundial de la Ciencia para la Paz",false,fzMD("11-10")]
];
const FZ_IDX=Object.fromEntries(FZ_CAT.map(c=>[c[0],c]));
function fzCfg(){return S&&S.fiestas&&typeof S.fiestas==="object"?S.fiestas:{on:true,paises:FZ_P.slice(),marcas:{},personas:[],aniv:""}}
function fzMarcada(c,cfg){const m=cfg.marcas||{};if(c[2]!=="int"&&!(cfg.paises||[]).includes(c[2]))return false;return m[c[0]]===undefined?c[5]:!!m[c[0]]}
function fzEnRango(iso,c){const y=+iso.slice(0,4);for(const yy of[y-1,y])for(const [a,b] of c[6](yy))if(iso>=a&&iso<=b)return[a,b];return null}
function fzNombre(){try{return typeof nombreActivo==="function"&&typeof primerNombre==="function"?primerNombre(nombreActivo()):""}catch(e){return""}}
// lo que hay que celebrar en una fecha: personales primero
function fzHoy(iso,cfg){cfg=cfg||fzCfg();const out=[];if(!S)return out;const md=iso.slice(5),n=fzNombre(),con=n?", "+n:"";
  for(const id of cfg.personas||[]){const f=(S.fichas||[]).find(x=>x.id===id);const c=f&&f.datos&&f.datos.cumple;if(!c||c.slice(5)!==md)continue;
    const y0=+c.slice(0,4),edad=y0>1900?+iso.slice(0,4)-y0:0;out.push({id:"cumple-"+id,kit:"cumple",tit:`¡Hoy cumple ${f.nombre.split(" ")[0]}! 🎂`,sub:edad>0?`${edad} años`:"Cumpleaños",per:1})}
  if(cfg.aniv&&cfg.aniv.slice(5)===md){const a=+iso.slice(0,4)-(+cfg.aniv.slice(0,4));out.push({id:"aniv",kit:"aniv",tit:"¡Feliz aniversario! 💍",sub:a>0?`${a} año${a===1?"":"s"} juntos`:"Aniversario",per:1})}
  for(const x of cfg.propias||[]){if(!(x.anual?x.f.slice(5)===md:x.f===iso))continue;const n2=x.anual?+iso.slice(0,4)-(+x.f.slice(0,4)):0;
    out.push({id:"propia-"+x.id,kit:FZ_K[x.kit]?x.kit:"cumple",tit:x.msg||x.nom,sub:x.msg?x.nom+(n2>0?` · ${n2} año${n2===1?"":"s"}`:""):(n2>0?`${n2} año${n2===1?"":"s"}`:"Celebración propia"),per:1})}
  try{if((cfg.marcas||{}).clases!==false&&typeof C!=="undefined"&&C&&Array.isArray(C.sem))for(const s of C.sem)if(s&&s.ini===iso)out.push({id:"clases-"+(s.id||s.ini),kit:"clases",tit:"¡Hoy comienzan las clases! 🎒",sub:s.nombre||"Nuevo semestre",per:1})}catch(e){}
  for(const c of FZ_CAT){if(!fzMarcada(c,cfg))continue;const r=fzEnRango(iso,c);if(!r)continue;
    const dia=Math.round((new Date(iso)-new Date(r[0]))/864e5)+1;out.push({id:c[0],ini:r[0],kit:c[3],tit:c[4].replace("{n}",con).replace("{dia}",dia),sub:FZ_PN[c[2]]==="Internacional"?c[1]:c[1]+" · "+FZ_PN[c[2]]})}
  const vistos=new Set();return out.filter(x=>{const k=x.tit;if(vistos.has(k))return false;vistos.add(k);return true})}
// ---------------------------------------------------------------- franja en Inicio
const fzLS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return""}};
function fzParticulas(kit,anim){const K=FZ_K[kit]||FZ_K.cumple,p=K[3],mov=K[4];if(!anim||!fzAnimar())return"";let h="";
  if(mov==="fuegos"){for(let i=0;i<5;i++){const x=10+Math.random()*80,y=15+Math.random()*50,c=i%2?"var(--fa)":"var(--fb)";h+=`<span class="fz-fw" style="left:${x}%;top:${y}%;--c:${c};animation-delay:${(i*.55).toFixed(2)}s">${Array.from({length:12},(_,k)=>`<i style="--a:${k*30}deg"></i>`).join("")}</span>`}return h}
  if(mov==="confeti"){for(let i=0;i<22;i++)h+=`<span class="fz-cf" style="left:${Math.random()*100}%;--c:${i%2?"var(--fa)":"var(--fb)"};animation-delay:${(Math.random()*1.6).toFixed(2)}s;--r:${Math.round(Math.random()*360)}deg"></span>`;return h}
  for(let i=0;i<14;i++)h+=`<span class="fz-p fz-${mov}" style="left:${Math.random()*96}%;animation-delay:${(Math.random()*2.2).toFixed(2)}s;font-size:${(.8+Math.random()*.8).toFixed(2)}em">${esc(p)}</span>`;return h}
// fecha de hoy (las pruebas pueden fijarla con window.__fzFecha)
const fzHoyISO=()=>/^\d{4}-\d{2}-\d{2}$/.test(String(window.__fzFecha||""))?window.__fzFecha:hoyISO();
// «ocultar hasta el próximo año»: una marca h<hash>-<año> dentro de `marcas` (formato ya publicado; se sincroniza)
function fzHash(t){let h=5381;for(const c of String(t))h=((h*33)^c.charCodeAt(0))>>>0;return h.toString(36).slice(0,8)}
const fzHk=(id,y)=>"h"+fzHash(id)+"-"+y;
const fzOcultaAno=(id,iso,cfg)=>!!((cfg||fzCfg()).marcas||{})[fzHk(id,iso.slice(0,4))];
// la franja recogida en una línea: por equipo, mientras dure esa celebración
const fzMinK=x=>x.id+"|"+(x.ini||"");
const fzMin=()=>fzLS("memphisFiestaMin").split(",").filter(Boolean);
function fzRecoger(x,si){const hoy=fzHoyISO(),L=fzMin().filter(k=>k!==fzMinK(x)&&(k.split("|")[1]||"")>=String(+hoy.slice(0,4)-1));if(si)L.push(fzMinK(x));fzLS("memphisFiestaMin",L.join(","))}
function fzLista(){const cfg=fzCfg(),hoy=fzHoyISO();if(!cfg.on)return[];return fzHoy(hoy,cfg).filter(x=>!fzOcultaAno(x.id,hoy,cfg))}
function fzPintar(){document.body.classList.toggle("fz-siempre",fzLS("memphisFiestaMov")==="siempre");const box=$("#fzBox");if(!box)return;const L=fzLista(),hoy=fzHoyISO();if(!L.length){box.innerHTML="";return}
  const x=L[0],K=FZ_K[x.kit]||FZ_K.cumple,clave=hoy+"|"+x.id;
  if(fzMin().includes(fzMinK(x))){
    box.innerHTML=`<button type="button" class="fz-linea" id="fzLinea" style="--fa:${K[0]};--fb:${K[1]}" title="${esc(x.tit)} · toca para abrir" aria-label="${esc(x.tit)} · toca para abrir"><span></span></button>`;
    $("#fzLinea").onclick=()=>{fzRecoger(x,false);fzPintar()};return}
  const anim=fzLS("memphisFiestaAnim")!==clave;
  // «ya se animó hoy» se anota cuando la animación estuvo un rato en pantalla (Inicio a veces se dibuja dos veces seguidas)
  if(anim){clearTimeout(window.__fzT);window.__fzT=setTimeout(()=>{if($("#fiesta")){fzLS("memphisFiestaAnim",clave);fzConfeti(x.kit)}},700)}
  const mas=L.slice(1).map(y=>y.tit.replace(/[!¡]/g,"")).slice(0,2);
  box.innerHTML=`<div class="fiesta" id="fiesta" data-fz="${esc(x.id)}" style="--fa:${K[0]};--fb:${K[1]}" role="button" tabindex="0" aria-label="${esc(x.tit)} · abrir"><div class="fz-anim" aria-hidden="true">${fzParticulas(x.kit,anim)}</div>
    <span class="fz-emo" aria-hidden="true">${fzEmo(x.kit)}</span><span class="fz-tx"><b>${esc(x.tit)}</b><small>${esc(x.sub)}${mas.length?" · también: "+esc(mas.join(" · ")):""}</small></span>
    <span class="fz-x" role="button" tabindex="0" title="Recoger (queda una línea para volver a abrirla)" aria-label="Recoger">×</span></div>`;
  const recoger=ev=>{ev.stopPropagation();fzRecoger(x,true);fzPintar()};
  const X=box.querySelector(".fz-x");X.onclick=recoger;X.onkeydown=ev=>{if(ev.key==="Enter")recoger(ev)};
  const F=box.querySelector(".fiesta");F.onclick=()=>fzVer(L);F.onkeydown=ev=>{if(ev.key==="Enter")fzVer(L)}}
// la celebración en grande: mensaje, confeti y los dos cierres
function fzVer(L){const x=L[0],K=FZ_K[x.kit]||FZ_K.cumple,hoy=fzHoyISO();
  dlg("Celebración",`<div class="fz-ver" style="--fa:${K[0]};--fb:${K[1]}"><div class="fz-ver-emo">${fzEmo(x.kit)}</div><h2>${esc(x.tit)}</h2><p class="muted">${esc(x.sub)}</p>
    ${L.length>1?`<p class="small">También hoy: ${L.slice(1).map(y=>esc(y.tit)).join(" · ")}</p>`:""}</div>`,
    [["🎉 Celebraciones…","",()=>{cerrar();fzConfig()}],["Cerrar","p",cerrar]]);
  const F=$("#dlgF");if(F)F.insertAdjacentHTML("afterbegin",`<button class="b" id="fzOcA" title="Vuelve a aparecer el año que viene">Ocultar hasta el próximo año</button><button class="b" id="fzOcN" title="La quita de tus celebraciones; puedes volver a marcarla en el panel">No volver a mostrar</button>`);
  $("#fzOcA").onclick=()=>{const cfg=fzCfg(),m={...(cfg.marcas||{})},y=+hoy.slice(0,4);for(const k of Object.keys(m))if(/^h[a-z0-9]{1,8}-\d{4}$/.test(k)&&+k.slice(-4)<y)delete m[k];m[fzHk(x.id,hoy.slice(0,4))]=true;S.fiestas={...cfg,marcas:m};changed();cerrar();aviso("Oculta hasta el próximo año");fzPintar()};
  $("#fzOcN").onclick=()=>{fzNunca(x);cerrar();aviso("No se volverá a mostrar · puedes volver a marcarla en 🎉 Celebraciones");fzPintar()};
  fzConfeti(x.kit,true,true)}
function fzNunca(x){const cfg=fzCfg(),n={...cfg,marcas:{...(cfg.marcas||{})},personas:(cfg.personas||[]).slice(),propias:(cfg.propias||[]).slice()};
  if(x.id.startsWith("cumple-"))n.personas=n.personas.filter(id=>"cumple-"+id!==x.id);
  else if(x.id==="aniv")n.aniv="";
  else if(x.id.startsWith("propia-"))n.propias=n.propias.filter(p=>"propia-"+p.id!==x.id);
  else if(x.id.startsWith("clases-"))n.marcas.clases=false;
  else n.marcas[x.id]=false;
  S.fiestas=n;changed()}
// animaciones: «auto» respeta «reducir movimiento» del teléfono; «siempre» anima igual (solo en este equipo)
const fzReduce=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const fzAnimar=()=>fzLS("memphisFiestaMov")==="siempre"||!fzReduce();
// serpentinas y confeti a pantalla completa (unos 3 s; no bloquea nada)
// forzar: lo pediste tú (tocaste la celebración o «Ver»), así que se anima aunque el sistema pida menos animaciones;
// solo la animación automática al abrir Inicio respeta esa preferencia (Windows: «Efectos de animación»; teléfono: «Reducir animaciones»)
function fzConfeti(kit,avisar,forzar){if(!forzar&&!fzAnimar()){if(avisar&&!window.__fzAvR){window.__fzAvR=1;aviso("Tu dispositivo pide reducir animaciones, por eso no hay confeti automático. Puedes activarlo en 🎉 Celebraciones › Animaciones: siempre.")}return}
  const viejo=document.getElementById("fzCanvas");if(viejo){if(Date.now()-(+viejo.dataset.t||0)<4500)return;viejo.remove()} // uno trabado (la app pasó a segundo plano) no bloquea
  const K=FZ_K[kit]||FZ_K.cumple,col=[K[0],K[1],"#f94144","#f9c74f","#90be6d","#43aa8b","#577590","#f8961e"];
  const cv=document.createElement("canvas");cv.id="fzCanvas";cv.dataset.t=Date.now();cv.setAttribute("aria-hidden","true");
  // las ventanas abiertas van por encima de todo (capa superior): el confeti se dibuja dentro de la última abierta
  const D=[...document.querySelectorAll("dialog[open]")].pop();(D||document.body).appendChild(cv);
  const dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext("2d");if(!g){cv.remove();return}g.scale(dpr,dpr);
  const R=(a,b)=>a+Math.random()*(b-a),P=[];
  for(let i=0;i<Math.min(140,Math.round(W/3));i++)P.push({t:"c",x:R(0,W),y:R(-H*.6,-10),vx:R(-1.2,1.2),vy:R(2.2,4.6),r:R(0,6.3),vr:R(-.2,.2),w:R(5,9),h:R(8,14),c:col[i%col.length]});
  for(let i=0;i<14;i++)P.push({t:"s",x:R(0,W),y:R(-H*.5,-30),vx:R(-.6,.6),vy:R(2,3.4),f:R(0,6),a:R(8,16),l:R(50,90),c:col[(i*3)%col.length]});
  const t0=performance.now(),dur=3200;
  const paso=t=>{const e=t-t0;g.clearRect(0,0,W,H);const al=e>dur-700?Math.max(0,(dur-e)/700):1;g.globalAlpha=al;
    for(const p of P){p.x+=p.vx;p.y+=p.vy;
      if(p.t==="c"){p.r+=p.vr;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));g.restore()}
      else{p.f+=.12;g.strokeStyle=p.c;g.lineWidth=3;g.lineCap="round";g.beginPath();for(let k=0;k<=p.l;k+=4){const yy=p.y-k,xx=p.x+Math.sin(p.f+k/9)*p.a;k?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()}}
    if(e<dur&&cv.isConnected&&document.visibilityState!=="hidden")requestAnimationFrame(paso);else cv.remove()};
  requestAnimationFrame(paso)}
// ---------------------------------------------------------------- ajustes
function fzConfig(prev){const cfg=JSON.parse(JSON.stringify(fzCfg())),hoy=fzHoyISO();
  const grupos=["co","cl","mx","int"].map(p=>{const L=FZ_CAT.filter(c=>c[2]===p);return`<details class="fz-g"${p==="int"?"":" open"}><summary>${esc(FZ_PN[p])} <span class="muted small">(${L.filter(c=>fzMarcada(c,{...cfg,paises:FZ_P})).length}/${L.length})</span></summary>${L.map(c=>{const r=c[6](+hoy.slice(0,4))[0][0];return`<label class="fz-op"><input type="checkbox" data-fzm="${c[0]}" ${(cfg.marcas[c[0]]===undefined?c[5]:cfg.marcas[c[0]])?"checked":""}> <span>${fzEmo(c[3])} ${esc(c[1])}</span><small class="muted">${esc(typeof fechaCorta==="function"?fechaCorta(r):r)}</small><button type="button" class="b s fz-pr" data-fzp="${c[0]}" title="Ver cómo se ve">Ver</button></label>`}).join("")}</details>`}).join("");
  const per=(cfg.personas||[]).map(id=>(S.fichas||[]).find(f=>f.id===id)).filter(Boolean);
  dlg("🎉 Celebraciones en Inicio",`<label class="fz-op" style="font-weight:600"><input type="checkbox" id="fzOn" ${cfg.on?"checked":""}> Mostrar celebraciones en Inicio</label>
    <p class="small muted">En las fechas que marques, Inicio muestra un dibujo y un mensaje; se mueve unos segundos la primera vez del día. Todo se arma aquí mismo, sin servicios externos.</p>
    <div class="small" style="margin:8px 0 4px"><b>Animaciones</b> <span class="muted">· en este equipo</span></div>
    <div class="fz-pa"><label class="fz-op"><input type="radio" name="fzMov" value="auto" ${fzLS("memphisFiestaMov")!=="siempre"?"checked":""}> Automático</label><label class="fz-op"><input type="radio" name="fzMov" value="siempre" ${fzLS("memphisFiestaMov")==="siempre"?"checked":""}> Siempre</label></div>
    <p class="small muted" style="margin:2px 0 6px">${fzReduce()?"Este equipo pide reducir animaciones (accesibilidad o ahorro de batería): en «Automático» no hay confeti.":"En «Automático» se respeta si el teléfono pide reducir animaciones."}</p>
    <div class="small" style="margin:8px 0 4px"><b>Países</b></div><div class="fz-pa">${FZ_P.map(p=>`<label class="fz-op"><input type="checkbox" data-fzpa="${p}" ${cfg.paises.includes(p)?"checked":""}> ${esc(FZ_PN[p])}</label>`).join("")}</div>
    <div class="small" style="margin:10px 0 4px"><b>Personales</b></div>
    <label class="small" for="fzAniv">💍 Aniversario de matrimonio</label><input type="date" id="fzAniv" value="${esc(cfg.aniv)}">
    <p class="small muted" style="margin:6px 0">🎂 Cumpleaños: ${per.length?per.map(f=>esc(f.nombre)).join(", "):"ninguno aún"}. Se marcan en la ficha de cada persona («🎉 Celebrar en Inicio»).</p>
    <label class="fz-op small"><input type="checkbox" id="fzCl" ${(cfg.marcas||{}).clases===false?"":"checked"}> 🎒 Inicio de clases (el primer día de cada semestre de Cursos)</label>
    <div class="small" style="margin:10px 0 4px"><b>Mis celebraciones</b></div><div id="fzPro"></div>
    <div id="fzNueva" class="fz-nueva" hidden><input id="fzNn" placeholder="Nombre (ej.: Aniversario del grupo)" maxlength="60"><div class="fz-fila"><input type="date" id="fzNf"><label class="small fz-op"><input type="checkbox" id="fzNa" checked> Cada año</label></div>
      <div class="fz-fila"><select id="fzNk">${Object.entries(FZ_KN).map(([k,n])=>`<option value="${k}">${esc((FZ_K[k]||[])[2]||"")} ${esc(n)}</option>`).join("")}</select></div><input id="fzNm" placeholder="Mensaje (opcional, ej.: ¡Feliz aniversario, equipo!)" maxlength="80">
      <div class="fz-fila"><button type="button" class="b" id="fzNc">Cancelar</button><button type="button" class="b p" id="fzNg">Añadir</button></div></div>
    <button type="button" class="b" id="fzNb">＋ Añadir una celebración</button>
    <div class="small" style="margin:10px 0 4px"><b>Fechas</b> <span class="muted">· marca las que quieres ver</span></div>${grupos}`,
    [["Cancelar","",cerrar],["Guardar","p",()=>{const f=fzCfg();const n={on:$("#fzOn").checked,paises:FZ_P.filter(p=>$(`[data-fzpa="${p}"]`).checked),marcas:{},personas:(f.personas||[]).slice(),aniv:$("#fzAniv").value||""};
      const y=+fzHoyISO().slice(0,4);for(const [k,v] of Object.entries(f.marcas||{}))if(/^h[a-z0-9]{1,8}-\d{4}$/.test(k)&&+k.slice(-4)>=y)n.marcas[k]=v; // conserva «oculta hasta el próximo año»
      if(!$("#fzCl").checked)n.marcas.clases=false;
      document.querySelectorAll("[data-fzm]").forEach(c=>{const d=FZ_IDX[c.dataset.fzm];if(d&&c.checked!==d[5])n.marcas[c.dataset.fzm]=c.checked});
      const mv=document.querySelector("input[name=fzMov]:checked");if(mv)fzLS("memphisFiestaMov",mv.value);
      n.propias=FZP.slice();S.fiestas=n;changed();cerrar();aviso("🎉 Celebraciones guardadas");if(MOD==="ini")render()}]]);
  FZP=(cfg.propias||[]).map(x=>({...x}));fzPintarPropias();
  $("#fzNb").onclick=()=>{$("#fzNueva").hidden=false;$("#fzNb").hidden=true;$("#fzNn").focus()};
  $("#fzNc").onclick=()=>{$("#fzNueva").hidden=true;$("#fzNb").hidden=false};
  $("#fzNg").onclick=()=>{const nom=$("#fzNn").value.trim(),f=$("#fzNf").value;if(!nom||!/^\d{4}-\d{2}-\d{2}$/.test(f)){aviso("Escribe un nombre y elige la fecha");return}
    FZP.push({id:(typeof uid==="function"?uid():Date.now().toString(36)).replace(/[^A-Za-z0-9_-]/g,"").slice(0,40)||("p"+Date.now()),nom:nom.slice(0,60),f,anual:$("#fzNa").checked,kit:$("#fzNk").value,msg:$("#fzNm").value.trim().slice(0,80)});
    ["#fzNn","#fzNf","#fzNm"].forEach(s=>$(s).value="");$("#fzNueva").hidden=true;$("#fzNb").hidden=false;fzPintarPropias()};
  document.querySelectorAll("[data-fzp]").forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fzVistaPrevia(b.dataset.fzp)})}
let FZP=[];
// nombres de los estilos para elegir en «Mis celebraciones»
const FZ_KN={cumple:"Globos y pastel",aniv:"Corazones (aniversario)",amor:"Amor",fuegos:"Fuegos artificiales",patriaco:"Confeti",navidad:"Nieve",clases:"Clases",ciencia:"Ciencia",adn:"Biología",libro:"Libros",tierra:"Naturaleza",verde:"Plantas",cafe:"Café",musica:"Música",animal:"Mascotas",foto:"Fotografía",velitas:"Velitas",primavera:"Flores",verano:"Sol",maestro:"Maestro",nino:"Niños",madre:"Ramo de flores",padre:"Celebración",paz:"Paz",salud:"Salud",viaje:"Viaje"};
function fzPintarPropias(){const box=$("#fzPro");if(!box)return;
  box.innerHTML=FZP.length?FZP.map((x,i)=>`<div class="fz-op"><span>${fzEmo(x.kit)} ${esc(x.nom)}</span><small class="muted">${esc(typeof fechaCorta==="function"?fechaCorta(x.f):x.f)}${x.anual?" · cada año":""}</small><button type="button" class="b s" data-fzpv="${i}">Ver</button><button type="button" class="b s" data-fzpq="${i}" aria-label="Quitar">✕</button></div>`).join(""):'<p class="small muted" style="margin:0">Ninguna aún.</p>';
  box.querySelectorAll("[data-fzpq]").forEach(b=>b.onclick=()=>{FZP.splice(+b.dataset.fzpq,1);fzPintarPropias()});
  box.querySelectorAll("[data-fzpv]").forEach(b=>b.onclick=()=>{const x=FZP[+b.dataset.fzpv];fzVistaPrevia(null,{kit:x.kit,tit:x.msg||x.nom,sub:x.nom})})}
function fzVistaPrevia(id,propia){if(propia){const K=FZ_K[propia.kit]||FZ_K.cumple;const w=document.createElement("div");w.className="fz-prev";
    w.innerHTML=`<div class="fiesta" style="--fa:${K[0]};--fb:${K[1]}"><div class="fz-anim" aria-hidden="true">${fzParticulas(propia.kit,true)}</div><span class="fz-emo">${fzEmo(propia.kit)}</span><span class="fz-tx"><b>${esc(propia.tit)}</b><small>${esc(propia.sub)} · vista previa</small></span></div>`;
    const D=$("#dlgB");if(!D)return;const v=D.querySelector(".fz-prev");if(v)v.remove();D.prepend(w);w.scrollIntoView({block:"nearest"});fzConfeti(propia.kit,false,true);setTimeout(()=>{if(w.isConnected)w.remove()},7000);return}
  const c=FZ_IDX[id];if(!c)return;const K=FZ_K[c[3]];const w=document.createElement("div");w.className="fz-prev";
  w.innerHTML=`<div class="fiesta" style="--fa:${K[0]};--fb:${K[1]}"><div class="fz-anim" aria-hidden="true">${fzParticulas(c[3],true)}</div><span class="fz-emo">${fzEmo(c[3])}</span><span class="fz-tx"><b>${esc(c[4].replace("{n}",fzNombre()?", "+fzNombre():"").replace("{dia}","1"))}</b><small>${esc(c[1])} · vista previa</small></span></div>`;
  const D=$("#dlgB");if(!D)return;const v=D.querySelector(".fz-prev");if(v)v.remove();D.prepend(w);w.scrollIntoView({block:"nearest"});fzConfeti(c[3],false,true);setTimeout(()=>{if(w.isConnected)w.remove()},7000)}
// interruptor en la ficha de la persona
function fzFicha(f){if(!f||!f.id)return;const c=$("#pCum");if(!c||$("#fzCel"))return;const lab=c.closest("label")||c;
  lab.insertAdjacentHTML("afterend",`<label class="small fz-cel"><input type="checkbox" id="fzCel" ${(fzCfg().personas||[]).includes(f.id)?"checked":""}> 🎉 Celebrar en Inicio</label>`);
  $("#fzCel").onchange=ev=>{const cfg=fzCfg(),L=new Set(cfg.personas||[]);ev.target.checked?L.add(f.id):L.delete(f.id);S.fiestas={...cfg,personas:[...L].slice(0,40)};changed();
    aviso(ev.target.checked?"🎉 Su cumpleaños se celebrará en Inicio":"Ya no se celebrará en Inicio")}}
window.addEventListener("load",()=>{
  const o=window.vInicioG;if(typeof o==="function")window.vInicioG=function(){const r=o.apply(this,arguments);try{const h=document.querySelector("#view .inih>div");if(h&&!$("#fzBox")){h.insertAdjacentHTML("beforeend",'<div id="fzBox" class="fz-box"></div>');fzPintar()}
    // los semestres de Cursos se cargan aparte: una vez, sin bloquear
    if(typeof C!=="undefined"&&!C&&typeof cargarCursos==="function"&&!window.__fzCur){window.__fzCur=1;cargarCursos().then(()=>{if($("#fzBox"))fzPintar()}).catch(()=>{})}}catch(e){console.warn("fiestas",e)}return r};
  const vC=window.vCasa;if(typeof vC==="function")window.vCasa=function(){const r=vC.apply(this,arguments);return typeof r==="string"?r.replace('<div class="opc essub">',`<div class="opc essub"><button class="fchip off fz-hog" data-fzhog="1" title="Celebraciones en Inicio: fechas, cumpleaños y las tuyas">🎉 Celebraciones</button>`):r};
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-fzhog]");if(b){ev.preventDefault();ev.stopPropagation();fzConfig()}},true);
  const eP=window.editarPersona;if(typeof eP==="function")window.editarPersona=function(f){const r=eP.apply(this,arguments);setTimeout(()=>fzFicha(f),0);return r};
  const ap=window.apariencia;if(typeof ap==="function")window.apariencia=function(){const r=ap.apply(this,arguments);try{const box=$("#dlgB .aparien");if(box&&!$("#fzAp")){box.insertAdjacentHTML("beforeend",'<div class="card" id="fzAp"><h2>🎉 Celebraciones en Inicio</h2><p class="small muted">Navidad, Año Nuevo, fechas patrias, cumpleaños… como los doodles.</p><button class="b" id="fzApB">Elegir fechas</button></div>');$("#fzApB").onclick=()=>{cerrar();fzConfig()}}}catch(e){}return r};
});
