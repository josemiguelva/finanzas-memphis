"use strict";
// =====================================================================================================
// Memphis · 🎨 AMBIENTES Y COLORES PROPIOS (solo en este dispositivo: localStorage memphisAmb y memphisCol)
// - Galería de ambientes inspirados en paletas reconocibles (sin nombres, logos ni personajes) y en paisajes.
// - Colores propios: botones, fondo y el color de cada módulo, con paleta o selector libre.
// - Contraste automático: al elegir un ambiente o un color, Memphis ajusta letras, botones, íconos y avisos
//   para que nada se pierda (texto ≥ 7:1 o 4,5:1, íconos ≥ 3:1). No toca los datos ni se sincroniza.
// =====================================================================================================
const AM_MODS=["ini","fin","dia","sal","bib","hog","via","proy","cur"];
const AM_NOM={ini:"Inicio",fin:"Finanzas",dia:"Diario",sal:"Salud",bib:"Biblioteca",hog:"Hogar",via:"Viajes",proy:"Proyectos",cur:"Cursos"};
const AM_MC_CLARO=["#5f6b7d","#3b78b5","#b07a1e","#1f8f7d","#7b5cc4","#c0577f","#2a8aa3","#c2643f","#4f5fb8"];
const AM_MC_OSCURO=["#a9b3c4","#8bb8e6","#e9b860","#6fd0bf","#bba6f0","#ef9bbb","#6cc3d8","#f0a580","#a3adf0"];
const AM_ESTRELLAS="radial-gradient(1.3px 1.3px at 12% 18%,#ffffffcc 50%,transparent 52%),radial-gradient(1px 1px at 68% 32%,#ffffffaa 50%,transparent 52%),radial-gradient(1.6px 1.6px at 42% 76%,#ffffffbb 50%,transparent 52%),radial-gradient(1px 1px at 86% 64%,#ffffff99 50%,transparent 52%),radial-gradient(1.2px 1.2px at 24% 52%,#ffffff88 50%,transparent 52%),radial-gradient(1px 1px at 56% 8%,#ffffffaa 50%,transparent 52%)";
// [id, nombre, grupo, oscuro, bg, card, ink, mut, line, chip, pri, mc(9) | null, decoración | ""]
const AMB=[
  ["galaxia","Galaxia lejana","Pantalla",1,"#07080b","#121419","#f2f2f0","#a8acb5","#2a2e36","#1b1e24","#ffe81f",["#c9ccd3","#4fa3ff","#ffe81f","#3ddc84","#b388ff","#ff5a52","#f5a524","#ff7a45","#8ab4f8"],AM_ESTRELLAS+"; background-size:340px 340px"],
  ["magia","Castillo de magia","Pantalla",1,"#15100c","#221a14","#f1e6cf","#bfae8e","#3a2e22","#2c2219","#d4af37",["#c8b48a","#d4af37","#e0a24a","#5fae7a","#c9a0dc","#d0574a","#6f9fd8","#e07b3c","#b8a1e0"],"radial-gradient(ellipse at 50% -10%,#d4af3726,transparent 60%)"],
  ["reinos","Reinos antiguos","Pantalla",0,"#efe6cf","#faf5e6","#2f2618","#6e5f45","#dccfae","#ece2c6","#3f5d3a",["#6e5f45","#3f5d3a","#a67c2e","#4f7a5a","#6b4f8a","#8c3b2e","#2f6b7a","#9a5a2a","#4b5d8a"],"radial-gradient(ellipse at 50% 40%,transparent 55%,#8a6a3a1f 100%)"],
  ["explorador","Explorador","Pantalla",0,"#ede0c4","#f8f0dc","#2e2216","#6f5b43","#d9c7a1","#e9dbbb","#7a4a24",["#6f5b43","#7a4a24","#b5822b","#5d7a3e","#7b4f6e","#a3362a","#2e6a80","#b0582a","#4f5a85"],"linear-gradient(180deg,#c9a46a22 0,transparent 220px)"],
  ["robots","Metal y robots","Pantalla",1,"#101317","#1b2027","#e9edf2","#a4adb9","#2e3540","#242a33","#e53935",["#b8c1cc","#3d8bff","#ffb300","#26c6a6","#a78bfa","#ef5350","#29b6f6","#ff7043","#7e9cff"],"linear-gradient(135deg,#ffffff06 25%,transparent 25%,transparent 50%,#ffffff06 50%,#ffffff06 75%,transparent 75%); background-size:28px 28px"],
  ["lazos","Rosa con lazos","Pantalla",0,"#fff0f5","#ffffff","#3a2330","#8a6276","#f6d3e0","#ffe3ee","#e0115f",["#b07a95","#e0115f","#d99a00","#2bb3a0","#a66ad8","#ff5c8a","#4aa3df","#ff7f50","#7c83e6"],"radial-gradient(circle at 90% 6%,#ff8fb133,transparent 30%),radial-gradient(circle at 8% 96%,#ff8fb126,transparent 28%)"],
  ["codigo","Código verde","Pantalla",1,"#030805","#0b140e","#c8ffd8","#6fbf85","#16301f","#0f1f15","#00e05a",["#7fbf95","#00e05a","#b6ff3b","#00d1b2","#7dffb2","#ffd166","#4cc9f0","#ff9f43","#a0ffcf"],"linear-gradient(180deg,#00e05a0d 0,transparent 40%)"],
  ["neon","Neón de los 80","Pantalla",1,"#0b0608","#170d11","#f4e9ec","#b9a3aa","#33202a","#1f1217","#ff2d3d",["#c9b3ba","#4cc9f0","#ffbe0b","#2ee59d","#c77dff","#ff2d3d","#48bfe3","#ff7b00","#8093f1"],"radial-gradient(ellipse at 50% 0,#ff2d3d22,transparent 55%)"],
  ["mando","Puente de mando","Pantalla",1,"#05070d","#10141e","#e8ecf5","#9aa4b8","#262d3d","#171c28","#f2c14e",["#c0c7d6","#3d9bff","#f2c14e","#3fd0c9","#b48cff","#e8453c","#5aa9e6","#ff8a3d","#8f9cff"],AM_ESTRELLAS+"; background-size:420px 420px"],
  ["hielo","Reino de hielo","Pantalla",0,"#eef6fc","#ffffff","#1b2a3a","#5a6f85","#d3e6f4","#e2f0fa","#2f7fc1",["#6b7f95","#2f7fc1","#c08a1e","#1f9e9a","#8a6ad8","#d46aa0","#3aa0c8","#d9773c","#5b6fd6"],"radial-gradient(ellipse at 50% -20%,#bfe3ff66,transparent 60%)"],
  ["biolum","Bosque luminoso","Pantalla",1,"#04121a","#0b1f2a","#e2f6ff","#8fb7c7","#173544","#0f2835","#22d3ee",["#94b8c8","#38bdf8","#fbbf24","#34d399","#c084fc","#f472b6","#2dd4bf","#fb923c","#818cf8"],"radial-gradient(circle at 15% 85%,#22d3ee1f,transparent 35%),radial-gradient(circle at 85% 20%,#c084fc1a,transparent 30%)"],
  ["soleado","Cielo y amarillo","Pantalla",0,"#fff6cc","#ffffff","#2b2a1f","#6b6650","#f0e3a0","#fff0b3","#1f6fd1",["#7a7458","#1f6fd1","#c98f00","#2a9d6f","#8a5cd6","#e05a8a","#2b9bd6","#e46b2c","#5a63d6"],"linear-gradient(180deg,#8ec5ff33 0,transparent 200px)"],
  ["lago","Lago del sur","Paisajes",0,"#eaf1f2","#fbfdfd","#1c2b33","#536873","#d2e0e3","#e1ecee","#1f5f8b",["#5e7480","#1f5f8b","#b07a1e","#2e7d5b","#6a5fb0","#b5566f","#2a8aa3","#c0643f","#4f5fb8"],"linear-gradient(180deg,#a9d0e866 0,transparent 230px),linear-gradient(0deg,#2e7d5b1f 0,transparent 200px)"],
  ["bosque","Bosque templado","Paisajes",0,"#edf2ea","#fbfdf9","#1f2a1d","#586a54","#d6e1d0","#e3ecdd","#2e5e3e",null,"linear-gradient(0deg,#2e5e3e24 0,transparent 260px)"],
  ["atardecer","Atardecer","Paisajes",0,"#fbefe6","#fffaf6","#33221c","#7a5f53","#f0d9c9","#f8e4d6","#c2502e",null,"linear-gradient(180deg,#f7a66b55 0,#c89adf22 180px,transparent 300px)"],
  ["amanecer","Amanecer","Paisajes",0,"#f4f1f7","#fffdfd","#252338","#625e78","#e2dcea","#ece7f3","#5b6fb5",null,"linear-gradient(180deg,#ffc9a855 0,#b9d4f533 170px,transparent 290px)"],
  ["nocturno","Lago de noche","Paisajes",1,"#0b1626","#13223a","#e6eef9","#9fb2cc","#22344f","#1a2b45","#f2c66d",null,AM_ESTRELLAS+"; background-size:380px 380px"],
  ["montana","Montaña y nieve","Paisajes",0,"#eef1f4","#ffffff","#1f2730","#5d6a78","#dde3ea","#e7ecf1","#3d5a73",null,"linear-gradient(180deg,#dfe9f5aa 0,transparent 200px)"],
  ["desierto","Desierto florido","Paisajes",0,"#f6ebdf","#fffaf3","#33241a","#7a6150","#ead7c3","#f2e2d1","#b4532a",["#7a6150","#b4532a","#b98a1c","#4f8a5b","#8a5aa8","#c2477f","#2f7f94","#c96a2c","#5562a8"],"linear-gradient(0deg,#c2477f14 0,transparent 160px)"],
  ["oceano","Océano","Paisajes",0,"#e8f3f6","#fbfeff","#12303b","#4d6e7a","#cfe5ec","#dcedf2","#0e6e8c",null,"linear-gradient(180deg,#7fc8de44 0,transparent 260px)"]
].map(a=>({id:a[0],nombre:a[1],grupo:a[2],os:!!a[3],bg:a[4],card:a[5],ink:a[6],mut:a[7],line:a[8],chip:a[9],pri:a[10],mc:a[11]||(a[3]?AM_MC_OSCURO:AM_MC_CLARO),deco:a[12]||""}));
const AM_PAL=["#1f4e78","#3b78b5","#0e6e8c","#2a8aa3","#1f8f7d","#2e7d5b","#5d7a3e","#b07a1e","#d4af37","#ffe81f","#c2643f","#b4532a","#a3362a","#e53935","#c0577f","#e0115f","#7b5cc4","#4f5fb8","#3b4350","#6b5440"];
const AM_FONDOS=["#f6f7f9","#f7f3ec","#efe6cf","#fff0f5","#eef6fc","#eaf1f2","#edf2ea","#fbefe6","#f4f1f7","#fff6cc","#14171c","#07080b","#15100c","#0b1626","#101317","#04121a"];
const AM_PROPS=["--bg","--card","--ink","--mut","--line","--chip","--pri","--pri2","--onpri","--ok","--bad","--warn","--amb-deco",...AM_MODS.map(m=>"--mc-"+m)];
const AM={aj:[]};

// ---------- color: lectura, mezcla y contraste (WCAG)
function amRGB(c){c=String(c||"").trim();let m=c.match(/^#([0-9a-f]{3,8})$/i);
  if(m){let h=m[1];if(h.length<6)h=h.split("").map(x=>x+x).join("");return[0,2,4].map(i=>parseInt(h.substr(i,2),16))}
  m=c.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i);if(m)return[+m[1],+m[2],+m[3]].map(Math.round);
  m=c.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);if(m)return[m[1],m[2],m[3]].map(v=>Math.round(v*255));
  if(!c)return null;const e=document.createElement("i");e.style.color=c;if(!e.style.color)return null;document.body.appendChild(e);const v=getComputedStyle(e).color;e.remove();return v.includes("(")&&!/var\(/.test(v)?amRGB(v):null}
const amHex=r=>"#"+r.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const amMix=(a,b,t)=>{const A=amRGB(a),B=amRGB(b);return A&&B?amHex(A.map((v,i)=>v+(B[i]-v)*t)):a};
function amLum(c){const r=amRGB(c);if(!r)return.5;const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r[0])+.7152*f(r[1])+.0722*f(r[2])}
const amRatio=(a,b)=>{const x=amLum(a),y=amLum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function amHSL(c){const x=amRGB(c);if(!x)return null;const [R,G,B]=x.map(v=>v/255),mx=Math.max(R,G,B),mn=Math.min(R,G,B),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===R?(G-B)/d+(G<B?6:0):mx===G?(B-R)/d+2:(R-G)/d+4;h/=6}return[h,s,l]}
function amDeHSL(h,s,l){const f=(p,q,t)=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};if(!s)return amHex([l,l,l].map(v=>v*255));
  const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return amHex([f(p,q,h+1/3),f(p,q,h),f(p,q,h-1/3)].map(v=>v*255))}
// viveza: s = suave (menos saturado, más claro en temas claros / más apagado en oscuros), i = intensa (más saturado)
function amLeerViv(){try{const v=localStorage.getItem("memphisViv");return v==="s"||v==="i"?v:"n"}catch(e){return"n"}}
function amViv(c,v){v=v||amLeerViv();if(v==="n")return c;const x=amHSL(c);if(!x)return c;let [h,s,l]=x;
  if(v==="s"){s*=.55;l=l+(.62-l)*.25}else{s=Math.min(1,s*1.35+.05)}return amDeHSL(h,s,Math.max(0,Math.min(1,l)))}
const amDecoOn=()=>{try{return localStorage.getItem("memphisAmbDeco")!=="0"}catch(e){return true}};
// acerca fg a negro o blanco (lo que más contraste dé con bg) hasta llegar a min
function amAjusta(fg,bg,min){if(!amRGB(fg)||!amRGB(bg)||amRatio(fg,bg)>=min)return fg;const hacia=amLum(bg)>.35?"#000000":"#ffffff";
  for(let t=.06;t<=1.001;t+=.06){const c=amMix(fg,hacia,t);if(amRatio(c,bg)>=min)return c}return hacia}

// ---------- guardado (solo este dispositivo)
function amLeer(){try{const v=localStorage.getItem("memphisAmb")||"";return AMB.some(a=>a.id===v)?v:""}catch(e){return""}}
function amCol(){try{const o=JSON.parse(localStorage.getItem("memphisCol")||"{}"),ok=c=>typeof c==="string"&&/^#[0-9a-f]{6}$/i.test(c)?c:"";
  const mc={};AM_MODS.forEach(m=>{const v=ok(o.mc&&o.mc[m]);if(v)mc[m]=v});return{pri:ok(o.pri),bg:ok(o.bg),mc}}catch(e){return{pri:"",bg:"",mc:{}}}}
function amGuardarCol(C){try{localStorage.setItem("memphisCol",JSON.stringify(C))}catch(e){}}

// ---------- aplicar
function amAplicar(){const r=document.documentElement,id=amLeer(),C=amCol(),A=AMB.find(a=>a.id===id);
  AM_PROPS.forEach(p=>r.style.removeProperty(p));delete r.dataset.amb;delete r.dataset.amc;AM.aj=[];
  let t="auto";try{t=localStorage.getItem("memphisTema")||"auto"}catch(e){}
  if(t==="auto")delete r.dataset.tema;else r.dataset.tema=t;
  const viv=amLeerViv(),hay=A||C.pri||C.bg||Object.keys(C.mc).length||viv!=="n";if(!hay)return;
  const cs=getComputedStyle(r),g=p=>cs.getPropertyValue(p).trim();
  const V={bg:g("--bg"),card:g("--card"),ink:g("--ink"),mut:g("--mut"),line:g("--line"),chip:g("--chip"),pri:g("--pri"),ok:g("--ok"),bad:g("--bad"),warn:g("--warn")};
  const MC={};AM_MODS.forEach(m=>MC[m]=g("--mc-"+m)||"#5f6b7d");
  let oscuro=amLum(V.bg)<.2;
  if(A){Object.assign(V,{bg:A.bg,card:A.card,ink:A.ink,mut:A.mut,line:A.line,chip:A.chip,pri:A.pri});AM_MODS.forEach((m,i)=>MC[m]=A.mc[i]);oscuro=A.os;r.dataset.amb=A.id}
  if(C.bg){const b=C.bg;oscuro=amLum(b)<.2;V.bg=b;
    // sugerencia automática: tarjetas, letras, líneas y botones grises a partir del fondo elegido
    if(oscuro)Object.assign(V,{card:amMix(b,"#ffffff",.07),ink:"#eef1f5",mut:amMix(b,"#ffffff",.64),line:amMix(b,"#ffffff",.15),chip:amMix(b,"#ffffff",.1)});
    else Object.assign(V,{card:amMix(b,"#ffffff",.72),ink:amMix(b,"#000000",.86),mut:amMix(b,"#000000",.56),line:amMix(b,"#000000",.1),chip:amMix(b,"#000000",.045)});
    if(!A)AM_MODS.forEach((m,i)=>MC[m]=(oscuro?AM_MC_OSCURO:AM_MC_CLARO)[i])}
  if(C.pri)V.pri=C.pri;AM_MODS.forEach(m=>{if(C.mc[m])MC[m]=C.mc[m]});
  if(viv!=="n"){V.pri=amViv(V.pri,viv);AM_MODS.forEach(m=>MC[m]=amViv(MC[m],viv))}
  r.dataset.tema=oscuro?"oscuro":"claro";r.dataset.amc="";
  // contraste automático
  const fija=(k,nombre,fondo,min)=>{const n=amAjusta(V[k],fondo,min);if(n!==V[k]){AM.aj.push(nombre);V[k]=n}};
  fija("ink","letras",V.card,7);fija("mut","textos secundarios",V.card,4.5);fija("pri","botones",V.card,4.5);
  if(!oscuro&&amRatio(V.pri,V.bg)<4.5)fija("pri","botones",V.bg,4.5);
  if(oscuro){V.ok=V.ok&&amLum(V.ok)>.2?V.ok:"#5cc28a";V.bad=V.bad&&amLum(V.bad)>.2?V.bad:"#ff8a80";V.warn=V.warn&&amLum(V.warn)>.2?V.warn:"#f0b54a"}
  ["ok","bad","warn"].forEach(k=>{if(V[k])V[k]=amAjusta(V[k],V.card,4.5)});
  if(amRatio(V.chip,V.card)<1.08)V.chip=amMix(V.chip,oscuro?"#ffffff":"#000000",.06);
  if(amRatio(V.line,V.card)<1.2)V.line=amMix(V.card,oscuro?"#ffffff":"#000000",oscuro?.16:.12);
  AM_MODS.forEach(m=>{const n=amAjusta(MC[m],V.card,3);if(n!==MC[m]){AM.aj.push(AM_NOM[m]);MC[m]=n}});
  const onpri=amRatio("#ffffff",V.pri)>=amRatio("#111418",V.pri)?"#ffffff":"#111418";
  const pri2=amMix(V.pri,oscuro?"#ffffff":"#000000",.16);
  const set=(p,v)=>{if(v)r.style.setProperty(p,v)};
  ["bg","card","ink","mut","line","chip","pri","ok","bad","warn"].forEach(k=>set("--"+k,V[k]));set("--pri2",pri2);set("--onpri",onpri);
  AM_MODS.forEach(m=>set("--mc-"+m,MC[m]));
  if(A&&A.deco&&amDecoOn()){const [img,size]=A.deco.split("; background-size:");set("--amb-deco",img);if(size)r.style.setProperty("--amb-deco-size",size);else r.style.removeProperty("--amb-deco-size")}
  else r.style.removeProperty("--amb-deco-size");
  AM.aj=[...new Set(AM.aj)]}
try{amAplicar()}catch(e){}

// ---------- panel en 🎨 Apariencia
function amMini(a){const dot=i=>`<i style="background:${amViv(a.mc[i])}"></i>`;
  return`<button type="button" class="am-it ${amLeer()===a.id?"on":""}" data-amb="${a.id}" title="${a.nombre}" style="--b:${a.bg};--c:${a.card};--p:${amViv(a.pri)};--k:${a.ink};${a.deco&&amDecoOn()?`--d:${a.deco.split("; background-size:")[0]}`:""}">
    <span class="am-sc"><span class="am-cd"><b></b><span>${dot(1)}${dot(2)}${dot(3)}${dot(4)}</span></span></span><span class="am-nm">${a.nombre}</span></button>`}
function amSw(lista,attr,sel){return lista.map(c=>`<button type="button" class="am-sw ${sel===c?"on":""}" ${attr}="${c}" style="background:${c}" title="${c}"></button>`).join("")+
  `<label class="am-sw am-lib" title="Elegir otro color"><input type="color" ${attr}-lib value="${sel||"#888888"}">＋</label>`}
function amPanel(){const box=$("#dlgB .aparien");if(!box||$("#amBox"))return;const C=amCol(),id=amLeer();
  const grupos=["Pantalla","Paisajes"].map(gr=>`<div class="am-gt">${gr==="Pantalla"?"Ambientes de cine y series":"Paisajes"}</div><div class="am-gal">${AMB.filter(a=>a.grupo===gr).map(amMini).join("")}</div>`).join("");
  const h=`<div id="amBox"><label>Ambiente</label><p class="small muted" style="margin:0 0 4px">Cambia fondo, tarjetas, botones y el color de cada módulo. Memphis ajusta solo los colores para que todo se lea.</p>
    <button type="button" class="b ${id?"":"p"}" data-amb="">Sin ambiente (usar el tema de arriba)</button>
    <div class="am-fila"><span>Viveza</span><div class="am-pal">${[["s","Suave"],["n","Normal"],["i","Intensa"]].map(([k,l])=>`<button type="button" class="b ${amLeerViv()===k?"p":""}" data-viv="${k}">${l}</button>`).join("")}</div></div>
    <label class="tn-chk"><input type="checkbox" id="amDeco" ${amDecoOn()?"checked":""}> Decoración de fondo (estrellas, cielo, luz…)</label>${grupos}
    <details class="am-det" ${C.pri||C.bg||Object.keys(C.mc).length?"open":""}><summary>Mis colores</summary>
      <div class="am-fila"><span>Botones</span><div class="am-pal">${amSw(AM_PAL,"data-cpri",C.pri)}</div></div>
      <div class="am-fila"><span>Fondo</span><div class="am-pal">${amSw(AM_FONDOS,"data-cbg",C.bg)}</div></div>
      <div class="am-fila"><span>Módulos</span><div class="am-mods">${AM_MODS.map(m=>`<button type="button" class="am-mod ${AM.mSel===m?"on":""}" data-cmod="${m}"><i style="background:var(--mc-${m})"></i>${AM_NOM[m]}</button>`).join("")}</div></div>
      <div class="am-pal" id="amModPal" ${AM.mSel?"":"hidden"}>${AM.mSel?amSw(AM_PAL,"data-cmc",C.mc[AM.mSel]):""}</div>
      <p class="small muted" id="amAj" style="margin:6px 0 0">${AM.aj.length?"Ajusté automáticamente para que se lean: "+AM.aj.join(", ")+".":"Todos los colores se leen bien."}</p>
      <button type="button" class="b" id="amRest" style="margin-top:6px">Restaurar mis colores</button></details></div>`;
  const opc=box.querySelector(".opc");if(opc)opc.insertAdjacentHTML("afterend",h);else box.insertAdjacentHTML("afterbegin",h);
  const re=()=>{const d=$("#amBox");if(d)d.remove();amPanel();const n=$("#amBox");if(n&&AM.scroll!=null){const b=$("#dlgB");if(b)b.scrollTop=AM.scroll}};
  const guardaY=(fn)=>{const b=$("#dlgB");AM.scroll=b?b.scrollTop:null;fn();amAplicar();re()};
  box.querySelectorAll("#amBox [data-amb]").forEach(b=>b.onclick=()=>guardaY(()=>{try{localStorage.setItem("memphisAmb",b.dataset.amb)}catch(e){}}));
  box.querySelectorAll("[data-viv]").forEach(b=>b.onclick=()=>guardaY(()=>{try{localStorage.setItem("memphisViv",b.dataset.viv)}catch(e){}}));
  const dc=$("#amDeco");if(dc)dc.onchange=()=>guardaY(()=>{try{localStorage.setItem("memphisAmbDeco",dc.checked?"1":"0")}catch(e){}});
  const pon=(k,v,m)=>guardaY(()=>{const C2=amCol();if(k==="mc"){if(v)C2.mc[m]=v;else delete C2.mc[m]}else C2[k]=v;amGuardarCol(C2)});
  box.querySelectorAll("[data-cpri]").forEach(b=>b.onclick=()=>pon("pri",b.dataset.cpri===C.pri?"":b.dataset.cpri));
  box.querySelectorAll("[data-cbg]").forEach(b=>b.onclick=()=>pon("bg",b.dataset.cbg===C.bg?"":b.dataset.cbg));
  box.querySelectorAll("[data-cmc]").forEach(b=>b.onclick=()=>pon("mc",b.dataset.cmc===C.mc[AM.mSel]?"":b.dataset.cmc,AM.mSel));
  const lib=(sel,k)=>{const i=box.querySelector(sel);if(i)i.onchange=()=>pon(k,i.value.toLowerCase(),AM.mSel)};
  lib("[data-cpri-lib]","pri");lib("[data-cbg-lib]","bg");lib("[data-cmc-lib]","mc");
  box.querySelectorAll("[data-cmod]").forEach(b=>b.onclick=()=>{const b2=$("#dlgB");AM.scroll=b2?b2.scrollTop:null;AM.mSel=AM.mSel===b.dataset.cmod?"":b.dataset.cmod;re()});
  const rs=$("#amRest");if(rs)rs.onclick=()=>guardaY(()=>{try{localStorage.removeItem("memphisCol")}catch(e){}AM.mSel=""});
  // elegir un tema clásico (Automático, Claro, Oscuro…) quita el ambiente
  box.querySelectorAll("[data-ap-t]").forEach(b=>b.addEventListener("click",()=>{try{localStorage.setItem("memphisAmb","")}catch(e){}setTimeout(amAplicar,0)},true))}
window.addEventListener("load",()=>{const ap=window.apariencia;if(typeof ap!=="function")return;
  window.apariencia=function(){const r=ap.apply(this,arguments);try{amPanel()}catch(e){console.error(e)}return r};const bt=$("#btnTema");if(bt)bt.onclick=()=>apariencia();amAplicar()});
