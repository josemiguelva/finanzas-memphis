"use strict";
// =====================================================================================================
// Memphis · 📍 UBICACIONES · explorador geográfico de la Agenda (dic 2026, a partir de la propuesta de ChatGPT)
//  · Actividades (lista, mapa, calor, cronología, álbum, estadísticas) y Lugares guardados, con los mismos filtros.
//  · Solo lectura: usa el índice de puntosUbi() (geo2.js), que ya excluye lo privado, oculto y discreto. No guarda nada:
//    filtros, selección e índice viven en memoria y se borran al bloquear.
//  · El mapa solo carga cuando se pide. Los puntos se agrupan según el zoom para no llenar la página de marcadores, hay un
//    solo mapa vivo y se suelta al salir (el mapa anterior se quitó porque bloqueaba la app).
//  · Un registro cuenta una vez por lugar y una vez en el total, tenga los adjuntos que tenga.
// =====================================================================================================
const UX_INI={view:"lista",kind:"act",q:"",per:"todo",desde:"",hasta:"",mod:"",amb:"",pers:"",tema:"",proy:"",fil:false,sel:"",n:40,nDet:20,unidad:"reg",plano:""};
const UX={...UX_INI,idx:null,S:null,map:null,capa:null,ro:null,io:null,ped:0,enc:null,G:[]};
const UX_VIS=[["lista","Lista"],["mapa","Mapa"],["calor","Calor"],["crono","Cronología"],["album","Álbum"],["est","Estadísticas"]];
const UX_MOD={dia:["Agenda","#7F77DD"],fin:["Finanzas","#D85A30"],sal:["Salud","#2E8B57"],hog:["Hogar","#c0577f"],bib:["Biblioteca","#7b4fc4"],proy:["Proyectos","#378ADD"],lug:["Lugar guardado","#8a93a5"]};
const UX_AMB={per:"Personal",tra:"Trabajo",fam:"Familia y hogar"};
const uxCel=()=>innerWidth<900,uxN=(n,s,p)=>`${n.toLocaleString("es-CO")} ${n===1?s:p}`;
const uxFecha=(f,h)=>f?fechaCorta(f)+" "+f.slice(0,4)+(h?" · "+h:""):"Sin fecha";

// ---------------------------------------------------------------- índice en memoria: a qué sitio pertenece cada punto
function uxIndice(){if(UX.idx&&UX.S===S)return UX.idx;const P=puntosUbi(),sit=new Map(),fic=P.filter(p=>p.t==="lug"),porFid=new Map(fic.map(p=>[p.fid,p]));
  const fi=new Map((S.fichas||[]).filter(f=>f.tipo==="lugar").map(f=>[f.id,f]));for(const p of fic)sit.set(p.key,{id:p.key,nom:p.tit,g:p.g,f:fi.get(p.fid)});
  const C=.0009,celda=(a,b)=>a+"|"+b,rej=new Map(),busca=g=>{const a=Math.floor(g.lat/C),b=Math.floor(g.lon/C);let m=null,md=90;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const s of rej.get(celda(a+i,b+j))||[]){const d=distM(g,s.g);if(d<md){m=s;md=d}}return m};
  for(const p of P){if(p.t==="lug"){p.sit=p.key;continue}if(p.fid&&porFid.has(p.fid)){p.sit="f:"+p.fid;continue}
    // dentro del radio de un lugar guardado; si no, se junta con lo que esté a menos de 90 m (solo para mostrar: no cambia coordenadas)
    let mj=null,md=1e9,cerca=null,cd=400;for(const l of fic){if(Math.abs(l.g.lat-p.g.lat)>.006||Math.abs(l.g.lon-p.g.lon)>.02)continue;const d=distM(p.g,l.g),f=fi.get(l.fid),r=Math.max(30,Math.min(600,+(f&&f.datos.geo.r)||30));if(d<=r&&d<md){mj=l;md=d}if(d<cd){cerca=l;cd=d}}
    if(mj){p.sit=mj.key;continue}let s=busca(p.g);
    if(!s){s={id:"g:"+p.g.lat.toFixed(5)+","+p.g.lon.toFixed(5),nom:"",g:p.g,f:null,cerca:cerca?cerca.tit:""};sit.set(s.id,s);const k=celda(Math.floor(p.g.lat/C),Math.floor(p.g.lon/C));rej.has(k)?rej.get(k).push(s):rej.set(k,[s])}
    if(!s.nom&&p.lug&&!/https?:|geo:|^-?\d|\+[2-9CFGHJMPQRVWX]{2,3}\b/i.test(p.lug))s.nom=p.lug;p.sit=s.id}
  for(const s of sit.values())if(!s.nom)s.nom=s.cerca?`Cerca de ${s.cerca}`:"Sitio sin nombre";
  for(const p of P)p.bus=normK([p.tit,p.rt,p.sub,p.lug,sit.get(p.sit).nom,p.mod&&UX_MOD[p.mod][0],...(p.per||[]),...(p.tem||[])].join(" "));
  UX.S=S;return UX.idx={P,sit,act:P.filter(p=>p.t!=="lug"),fic}}
function uxRango(){const h=hoyISO();if(UX.per==="7")return[masDias(h,-6),h];if(UX.per==="30")return[masDias(h,-29),h];if(UX.per==="anio")return[h.slice(0,4)+"-01-01",h.slice(0,4)+"-12-31"];
  if(UX.per==="rango"){let a=UX.desde,b=UX.hasta;if(a&&b&&a>b)[a,b]=[b,a];return[a,b]}return["",""]}
function uxFiltrados(){const I=uxIndice(),q=normK(UX.q).split(/\s+/).filter(Boolean),[a,b]=uxRango(),hay=a||b;
  return I.act.filter(p=>(!hay||(p.f&&(!a||p.f>=a)&&(!b||p.f<=b)))&&(!UX.mod||p.mod===UX.mod)&&(!UX.amb||p.amb===UX.amb)&&(!UX.pers||p.per.includes(UX.pers))&&(!UX.tema||p.tem.includes(UX.tema))&&(!UX.proy||p.proy===UX.proy)&&q.every(w=>p.bus.includes(w)))}
// registros únicos: un registro con cinco fotos en el mismo sitio es una actividad
function uxAgrupar(L){const G=new Map(),I=uxIndice();for(const p of L){let g=G.get(p.sit);if(!g){g={...I.sit.get(p.sit),R:new Map()};G.set(p.sit,g)}const r=g.R.get(p.key);if(r){if(p.a)r.n++;if(r.p.a&&!p.a)r.p=p}else g.R.set(p.key,{p,n:p.a?1:0})}
  return[...G.values()]}
function uxGrupos(L){const I=uxIndice();if(UX.kind==="act")return uxAgrupar(L).sort((a,b)=>b.R.size-a.R.size||a.nom.localeCompare(b.nom));
  const act=new Map(uxAgrupar(I.act).map(g=>[g.id,g])),q=normK(UX.q).split(/\s+/).filter(Boolean);
  return(S.fichas||[]).filter(f=>f.tipo==="lugar"&&!f.priv&&!f.oculto&&q.every(w=>normK([f.nombre,...(f.alias||[]),f.datos&&f.datos.dir].join(" ")).includes(w))).map(f=>{const id="f:"+f.id,g=act.get(id);return g||{id,nom:f.nombre,g:(I.sit.get(id)||{}).g||null,f,R:new Map()}}).sort((a,b)=>a.nom.localeCompare(b.nom))}
const uxUnicos=L=>new Set(L.map(p=>p.key)).size,uxDias=L=>new Set(L.map(p=>p.f).filter(Boolean)).size;
const uxPeso=g=>UX.unidad==="dias"?new Set([...g.R.values()].map(r=>r.p.f).filter(Boolean)).size:g.R.size;
const uxActivos=()=>[UX.per!=="todo",UX.mod,UX.amb,UX.pers,UX.tema,UX.proy].filter(Boolean).length;

// ---------------------------------------------------------------- vista
function vUbi(){const V=$("#view");let c=$("#ux");
  if(!c||!V.contains(c)){uxSoltar();V.innerHTML=`<div id="ux" class="ux"><div class="ux-cab"><h2>📍 Ubicaciones</h2><span class="sp"></span><button class="b p" id="uxMasU" type="button" aria-label="Añadir ubicación">+<span class="ux-pc"> Ubicación</span></button><button class="b" id="uxMas" type="button" title="Más acciones" aria-label="Más acciones">⋯</button></div>
      <div class="ux-bar" id="uxBar"></div><div id="uxFil"></div><div class="ux-res small muted" id="uxRes" role="status"></div><div id="uxC"></div></div>`;uxBarra()}
  $("#uxMasU").onclick=()=>pegarUbicacion(()=>{UX.idx=null;UX.kind="lug";render()});$("#uxMas").onclick=ev=>uxAcciones(ev);uxFiltrosUI();uxPinta()}
const uxOpc=(L,v)=>L.map(([k,t])=>`<option value="${esc(k)}"${k===v?" selected":""}>${esc(t)}</option>`).join("");
function uxBarra(){const B=$("#uxBar"),V=UX.kind==="lug"?UX_VIS.slice(0,2):UX_VIS;if(!B)return;
  B.innerHTML=`<div class="seg" role="group" aria-label="Qué ver">${[["act","Actividades"],["lug",'Lugares<span class="ux-pc"> guardados</span>']].map(([k,t])=>`<button type="button" data-uxk="${k}" class="${UX.kind===k?"on":""}" aria-pressed="${UX.kind===k}">${t}</button>`).join("")}</div>
    <div class="seg ux-vis" role="group" aria-label="Ver como">${V.map(([k,t])=>`<button type="button" data-uxv="${k}" class="${UX.view===k?"on":""}" aria-pressed="${UX.view===k}">${t}</button>`).join("")}</div>
    <select id="uxVs" class="ux-vs" aria-label="Ver como">${uxOpc(V,UX.view)}</select>
    <input id="uxQ" type="search" placeholder="${UX.kind==="lug"?"Buscar un lugar…":"Buscar lugar o actividad…"}" aria-label="Buscar" value="${esc(UX.q)}">${UX.kind==="act"?`<button type="button" class="b" id="uxF" aria-controls="uxFil" aria-expanded="${UX.fil}">☷ Filtros${uxActivos()?` (${uxActivos()})`:""}</button>`:""}`;
  const ver=k=>{UX.view=k;UX.n=40;uxBarra();uxFiltrosUI();uxPinta()};
  B.querySelectorAll("[data-uxk]").forEach(b=>b.onclick=()=>{if(UX.kind===b.dataset.uxk)return;UX.kind=b.dataset.uxk;if(UX.kind==="lug"&&!["lista","mapa"].includes(UX.view))UX.view="lista";UX.sel="";UX.enc=null;ver(UX.view)});
  B.querySelectorAll("[data-uxv]").forEach(b=>b.onclick=()=>ver(b.dataset.uxv));$("#uxVs").onchange=e=>ver(e.target.value);
  let t;$("#uxQ").oninput=e=>{clearTimeout(t);t=setTimeout(()=>{if(!S||!$("#uxC"))return;UX.q=e.target.value;UX.n=40;uxPinta()},220)};
  const f=$("#uxF");if(f)f.onclick=()=>{UX.fil=!UX.fil;uxFiltrosUI()}}
function uxFiltrosUI(){const b=$("#uxF"),D=$("#uxFil");if(!D)return;const n=uxActivos();if(b){b.textContent="☷ Filtros"+(n?` (${n})`:"");b.setAttribute("aria-expanded",String(UX.fil))}
  if(UX.kind!=="act"||!UX.fil){D.innerHTML="";return}const A=uxIndice().act,cta=k=>{const m=new Map();for(const p of A)for(const v of [].concat(p[k]))if(v)m.set(v,(m.get(v)||0)+1);return[...m.entries()].sort((x,y)=>y[1]-x[1]).map(x=>x[0])};
  const proy=cta("proy").map(id=>[id,((S.proy||[]).find(p=>p.id===id)||{}).nombre]).filter(x=>x[1]);
  const sel=(k,t,L,todos)=>L.length>1||UX[k]?`<label>${t}<select data-uxs="${k}">${uxOpc([["",todos],...L],UX[k])}</select></label>`:"";
  D.innerHTML=`<div class="card ux-fil"><label>Período<select data-uxs="per">${uxOpc([["todo","Todo"],["7","Últimos 7 días"],["30","Últimos 30 días"],["anio","Este año"],["rango","Entre dos fechas"]],UX.per)}</select></label>
    ${UX.per==="rango"?`<label>Desde<input type="date" data-uxs="desde" value="${esc(UX.desde)}"></label><label>Hasta<input type="date" data-uxs="hasta" value="${esc(UX.hasta)}"></label>`:""}
    ${sel("mod","Módulo",cta("mod").map(k=>[k,UX_MOD[k][0]]),"Todos")}${sel("amb","Ámbito",cta("amb").map(k=>[k,UX_AMB[k]]),"Todos")}${sel("pers","Persona",cta("per").slice(0,200).map(x=>[x,x]),"Todas")}${sel("tema","Etiqueta",cta("tem").slice(0,200).map(x=>[x,x]),"Todas")}${sel("proy","Proyecto",proy,"Todos")}
    ${n?`<button type="button" class="b s" id="uxLimpia">✕ Limpiar</button>`:""}</div>`;
  D.querySelectorAll("[data-uxs]").forEach(e=>e.onchange=()=>{const k=e.dataset.uxs;UX[k]=e.value;UX.n=40;uxFiltrosUI();const x=D.querySelector(`[data-uxs="${k}"]`);if(x)x.focus();uxPinta()});
  const l=$("#uxLimpia");if(l)l.onclick=()=>{uxLimpiar();uxFiltrosUI();uxPinta()}}
const uxLimpiar=()=>Object.assign(UX,{per:"todo",desde:"",hasta:"",mod:"",amb:"",pers:"",tema:"",proy:"",n:40});
function uxPinta(){const C=$("#uxC");if(!C||!S)return;const L=UX.kind==="act"?uxFiltrados():[],G=uxGrupos(L);UX.G=G;UX.L=L;if(UX.sel&&!G.some(g=>g.id===UX.sel))UX.sel="";
  $("#uxRes").textContent=UX.kind==="lug"?uxN(G.length,"lugar guardado","lugares guardados"):`${uxN(uxUnicos(L),"registro","registros")} en ${uxN(G.length,"lugar","lugares")}${UX.q||uxActivos()?" con estos filtros":""}`;
  const mapa=UX.view==="mapa"||UX.view==="calor";if(!mapa)uxSoltar();
  if(!mapa||!G.length){if(!G.length){uxSoltar();C.innerHTML=`<div class="card ux-vacio"><p>${UX.kind==="lug"?(UX.q?"Ningún lugar coincide con la búsqueda.":"Todavía no tienes lugares guardados. Usa «+ Ubicación» para añadir el primero."):UX.q||uxActivos()?"Nada con ubicación coincide con estos filtros.":"Nada con ubicación todavía. Las notas con lugar, los gastos ligados a un lugar y las fotos con GPS aparecen aquí."}</p>${UX.kind==="act"&&(UX.q||uxActivos())?'<button type="button" class="b" id="uxVl">Quitar filtros y búsqueda</button>':""}</div>`;const v=$("#uxVl");if(v)v.onclick=()=>{uxLimpiar();UX.q="";uxBarra();uxFiltrosUI();uxPinta()};return}}
  if(mapa)return uxVistaMapa(G);
  if(UX.view==="lista"){C.innerHTML=`<div class="ux-dos"><div class="card ux-lis" id="uxLis">${uxListaHtml(G)}</div><div class="card ux-det" id="uxDet"></div></div>`;uxBindLista(C);uxDetalle();return}
  if(UX.view==="crono")return uxCrono(L);if(UX.view==="album")return uxAlbum(L);uxEstad(L,G)}

// ---------------------------------------------------------------- lista de lugares y ficha
function uxListaHtml(G){const M=G.slice(0,UX.n);return M.map(g=>{const ms=new Map();for(const r of g.R.values())ms.set(r.p.mod,(ms.get(r.p.mod)||0)+1);const u=[...g.R.values()].map(r=>r.p.f).filter(Boolean).sort().pop();
    return`<button type="button" class="ux-fila${UX.sel===g.id?" on":""}" data-uxl="${esc(g.id)}"${UX.sel===g.id?' aria-current="true"':""}><span class="ux-nom"><b>${esc(g.nom)}</b><span class="small muted">${g.R.size?[...ms].sort((a,b)=>b[1]-a[1]).map(([m,n])=>`${UX_MOD[m][0]} ${n}`).join(" · ")+(u?" · último "+esc(uxFecha(u)):""):g.g?"Sin actividades":"Sin ubicación"}</span></span><span class="ux-cta">${g.R.size||""}</span></button>`}).join("")
    +(G.length>UX.n?`<button type="button" class="b" id="uxMasL">Ver más (${G.length-UX.n})</button>`:"")}
function uxBindLista(R){R.querySelectorAll("[data-uxl]").forEach(b=>b.onclick=()=>uxElegir(b.dataset.uxl));const m=R.querySelector("#uxMasL");if(m)m.onclick=()=>{const de=UX.n;UX.n+=80;const c=m.parentElement;c.innerHTML=uxListaHtml(UX.G);uxBindLista(c);const f=c.querySelectorAll("[data-uxl]")[de];if(f)f.focus()}}
function uxElegir(id){UX.sel=id;UX.nDet=20;document.querySelectorAll("#ux [data-uxl]").forEach(b=>{const on=b.dataset.uxl===id;b.classList.toggle("on",on);if(on){b.setAttribute("aria-current","true");b.scrollIntoView({block:"nearest"})}else b.removeAttribute("aria-current")});
  const g=UX.G.find(x=>x.id===id);if(!g)return;uxMarcaSel();if(uxCel()){dlg(g.nom,`<div id="uxDetD"></div>`,[["Cerrar","p",cerrar]]);uxDetEn($("#uxDetD"),g,false)}else uxDetalle(true)}
function uxDetalle(foco){const D=$("#uxDet");if(!D)return;const g=UX.G.find(x=>x.id===UX.sel);if(!g){D.innerHTML='<p class="small muted">Elige un lugar para ver sus registros.</p>';return}uxDetEn(D,g,true);if(foco)D.scrollTop=0}
function uxDetEn(D,g,conTit){const R=[...g.R.values()].sort((a,b)=>(b.p.f||"").localeCompare(a.p.f||"")||(b.p.h||"").localeCompare(a.p.h||""));
  D.innerHTML=`${conTit?`<h3>${esc(g.nom)}</h3>`:""}<p class="small muted">${uxN(R.length,"registro","registros")}${g.f&&g.f.datos&&g.f.datos.dir?" · "+esc(g.f.datos.dir):""}</p>
    <div class="ux-acc">${g.f?`<button type="button" class="b s" data-uxa="ficha">✏️ Ficha del lugar</button>`:`<button type="button" class="b s" data-uxa="guardar">📍 Guardar como lugar</button>`}${g.g?`<details class="ux-ab"><summary class="b s">Abrir en…</summary><div class="small">${enlacesGeo(g.g,g.f?g.nom:"")}<br><button type="button" class="b s" data-uxa="copiar">📋 Copiar coordenadas</button> <span class="muted">${esc(coordTxt(g.g))}</span></div></details>`:`<button type="button" class="b s" data-uxa="buscar">🔎 Buscar su ubicación</button>`}</div>
    ${R.slice(0,UX.nDet).map((r,i)=>`<button type="button" class="ux-reg" data-uxr="${i}"><span class="ux-pt" style="--c:${UX_MOD[r.p.mod][1]}"></span><span><b>${esc(r.p.rt)}</b><span class="small muted">${esc([UX_MOD[r.p.mod][0],uxFecha(r.p.f,r.p.h),r.n?uxN(r.n,"archivo","archivos"):"",r.p.t==="gasto"?r.p.sub:""].filter(Boolean).join(" · "))}</span></span></button>`).join("")||'<p class="small muted">Sin actividades en este lugar.</p>'}${R.length>UX.nDet?`<button type="button" class="b" data-uxa="mas">Ver más (${R.length-UX.nDet})</button>`:""}`;
  D.querySelectorAll("[data-uxr]").forEach(b=>b.onclick=()=>uxAbrir(R[+b.dataset.uxr].p));
  const A={ficha:()=>{if(uxCel())cerrar();editarLugar(g.f)},guardar:()=>{const p={...g.g};if(uxCel())cerrar();elegirLugarPara(p,()=>{UX.idx=null;UX.sel="";render()},"foto");const d=$("#lugDlg");if(d&&d.open){d.querySelector(".hd").textContent="📍 Guardar este sitio";const t=d.querySelector(".bd p").firstChild;if(t&&t.nodeType===3)t.nodeValue="Coordenadas "+coordTxt(p)+" · "}},buscar:()=>{if(uxCel())cerrar();lugBuscar(g.f,()=>{UX.idx=null;render()})},
    copiar:()=>{const c=coordTxt(g.g);Promise.resolve(navigator.clipboard&&navigator.clipboard.writeText(c)).then(()=>aviso("📋 Coordenadas copiadas")).catch(()=>prompt("Coordenadas",c))},mas:()=>{UX.nDet+=60;uxDetEn(D,g,conTit)}};
  D.querySelectorAll("[data-uxa]").forEach(b=>b.onclick=()=>A[b.dataset.uxa]())}
function uxAbrir(p){if($("#dlg").open)cerrar();try{p.abrir()}catch(e){console.warn(e);aviso("No se pudo abrir ese registro")}}

// ---------------------------------------------------------------- cronología, álbum y estadísticas
function uxCrono(L){const V=new Set(),R=[];for(const p of L){const k=p.key+"|"+p.sit+"|"+p.f;if(V.has(k))continue;V.add(k);R.push(p)}const I=uxIndice();let d=null,h="";
  for(const [i,p] of R.slice(0,UX.n).entries()){if(p.f!==d){d=p.f;h+=`<h3>${esc(p.f?fechaLarga(p.f):"Sin fecha")}</h3>`}h+=`<button type="button" class="ux-reg" data-uxr="${i}"><span class="ux-hr">${esc(p.h||"—")}</span><span><b>${esc(p.rt)}</b><span class="small muted">${esc(I.sit.get(p.sit).nom)} · ${UX_MOD[p.mod][0]}${p.h?"":" · sin hora"}</span></span></button>`}
  const C=$("#uxC");C.innerHTML=`<div class="card ux-crono">${h}${R.length>UX.n?`<button type="button" class="b" id="uxMasC">Ver más (${R.length-UX.n})</button>`:""}</div>`;
  C.querySelectorAll("[data-uxr]").forEach(b=>b.onclick=()=>uxAbrir(R[+b.dataset.uxr]));const m=$("#uxMasC");if(m)m.onclick=()=>{UX.n+=80;uxCrono(L)}}
function uxAlbum(L){const F=L.filter(p=>p.a),I=uxIndice(),C=$("#uxC"),M=F.slice(0,UX.n);if(UX.io){UX.io.disconnect();UX.io=null}
  if(!F.length){C.innerHTML=`<div class="card ux-vacio"><p>No hay fotos ni audios con ubicación${UX.q||uxActivos()?" con estos filtros":""}.</p><button type="button" class="b" id="uxGps">📷 Buscar GPS en mis fotos</button></div>`;$("#uxGps").onclick=()=>escanearFotosUbi();return}
  const S1=new Map();M.forEach((p,i)=>{S1.has(p.sit)?S1.get(p.sit).push(i):S1.set(p.sit,[i])});
  C.innerHTML=[...S1].map(([id,X])=>`<section class="card"><h3>${esc(I.sit.get(id).nom)}</h3><div class="ux-alb">${X.map(i=>{const p=M[i],au=/^audio\//.test(p.a.mime||"");return`<figure><button type="button" class="ux-mini" data-uxm="${i}" aria-label="${esc((au?"Audio: ":"Ver foto: ")+p.tit)}">${au?"🎙️":""}</button><figcaption><button type="button" class="ux-lk" data-uxr="${i}">${esc(p.rt)}</button><span class="small muted">${esc(uxFecha(p.f,p.h))}</span></figcaption></figure>`}).join("")}</div></section>`).join("")+(F.length>UX.n?`<button type="button" class="b" id="uxMasA">Ver más (${F.length-UX.n})</button>`:"");
  const fotos=M.filter(p=>esImg(p.a)).map(p=>p.a);C.querySelectorAll("[data-uxr]").forEach(b=>b.onclick=()=>uxAbrir(M[+b.dataset.uxr]));
  C.querySelectorAll("[data-uxm]").forEach(b=>b.onclick=()=>{const p=M[+b.dataset.uxm];if(esImg(p.a)&&typeof verFotos==="function")verFotos(fotos,fotos.indexOf(p.a));else uxAbrir(p)});
  // la foto se descifra (o se baja de Dropbox) solo cuando su recuadro se ve
  UX.io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){UX.io&&UX.io.unobserve(e.target);const el=e.target,p=M[+el.dataset.uxm];if(!p||!esImg(p.a)||!p.a.sha)continue;urlAdj(p.a).then(u=>{if(el.isConnected)el.style.backgroundImage=`url("${u}")`}).catch(()=>{if(el.isConnected)el.textContent="No disponible en este equipo"})}},{rootMargin:"150px"});
  C.querySelectorAll("[data-uxm]").forEach(b=>UX.io.observe(b));const m=$("#uxMasA");if(m)m.onclick=()=>{UX.n+=40;uxAlbum(L)}}
function uxEstad(L,G){const n=uxUnicos(L),ms=new Map(),ult=new Map();for(const p of L)if(!ult.has(p.key)){ult.set(p.key,1);ms.set(p.mod,(ms.get(p.mod)||0)+1)}
  const f=L.map(p=>p.f).filter(Boolean).sort(),bar=(t,v,mx,c,id)=>`<${id?`button type="button" data-uxl="${esc(id)}"`:"div"} class="ux-b"><span>${esc(t)}</span><span class="ux-bb"><i style="width:${Math.max(2,v/mx*100)}%;background:${c}"></i></span><b>${v}</b></${id?"button":"div"}>`,M=[...ms].sort((a,b)=>b[1]-a[1]),T=G.slice(0,10);
  const C=$("#uxC");C.innerHTML=`<div class="ux-dos par"><section class="card"><h3>Por módulo</h3>${M.map(([m,v])=>bar(UX_MOD[m][0],v,M[0][1],UX_MOD[m][1])).join("")}</section><section class="card"><h3>Lugares con más registros</h3>${T.map(g=>bar(g.nom,g.R.size,T[0].R.size,"var(--mod)",g.id)).join("")}</section></div>
    <p class="small muted">${uxN(n,"registro único","registros únicos")} en ${uxN(uxDias(L),"día","días")} distintos${f.length?`, entre ${esc(uxFecha(f[0]))} y ${esc(uxFecha(f[f.length-1]))}`:""}. Un registro con fotos en varios sitios cuenta en cada uno, pero una sola vez en el total.</p>`;
  C.querySelectorAll("[data-uxl]").forEach(b=>b.onclick=()=>{UX.view=uxCel()?UX.view:"lista";const id=b.dataset.uxl;if(!uxCel()){UX.sel=id;uxBarra();uxPinta()}uxElegir(id)})}

// ---------------------------------------------------------------- mapa y calor (Leaflet local; las teselas, solo si se aceptan)
function uxVistaMapa(G){const C=$("#uxC"),cal=UX.view==="calor";
  if(!UX.plano&&S.lugOSM!==false){uxSoltar();C.innerHTML=`<div class="card ux-vacio"><h3>Abrir el mapa</h3><p>El fondo del mapa viene de OpenStreetMap, que verá tu dirección IP y la zona que mires. Tus registros no salen de este equipo.</p><div class="ux-acc"><button type="button" class="b p" data-uxp="osm">Abrir el mapa</button><button type="button" class="b" data-uxp="no">Solo los puntos, sin fondo</button></div></div>`;
    C.querySelectorAll("[data-uxp]").forEach(b=>b.onclick=()=>{UX.plano=b.dataset.uxp;uxPinta()});return}
  if(!$("#uxMapa")){uxSoltar();C.innerHTML=`<div class="ux-dos mapa"><div class="card ux-mapa"><div id="uxMapa" role="region" aria-label="Mapa"></div><div class="ux-pie"><button type="button" class="b s" id="uxTodo">Ver todo</button><span id="uxLey"></span></div></div><div class="ux-lado"><div class="card ux-det" id="uxDet"></div><div class="card ux-lis" id="uxLis"></div></div></div>`;$("#uxTodo").onclick=()=>uxEncuadre()}
  $("#uxLis").innerHTML=uxListaHtml(G);uxBindLista($("#uxLis"));uxDetalle();
  $("#uxLey").innerHTML=cal?`<select id="uxU" aria-label="Qué mide el calor">${uxOpc([["reg","Registros"],["dias","Días con actividad"]],UX.unidad)}</select> <span class="small muted">menos</span><span class="ux-grad" aria-hidden="true"></span><span class="small muted">más</span>`:`<span class="small muted" id="uxNota">${UX.plano==="osm"?"":"Sin fondo de mapa"}</span>`;
  const u=$("#uxU");if(u)u.onchange=()=>{UX.unidad=u.value;uxCapas()};uxMontar()}
async function uxMontar(){if(UX.map){uxCapas();return}const box=$("#uxMapa"),ped=++UX.ped;box.innerHTML='<p class="small muted ux-esp">Abriendo el mapa…</p>';
  try{await cargarLeaflet()}catch(e){if(ped===UX.ped&&box.isConnected){box.innerHTML='<div class="ux-esp"><p>No se pudo abrir el mapa. La lista sigue funcionando.</p><button type="button" class="b" id="uxRe">Reintentar</button></div>';$("#uxRe").onclick=()=>uxMontar()}return}
  if(ped!==UX.ped||!box.isConnected||!S||UX.map)return;box.innerHTML="";const LF=window.L,quieto=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const m=UX.map=LF.map(box,{maxZoom:19,minZoom:2,zoomAnimation:!quieto,fadeAnimation:!quieto,markerZoomAnimation:!quieto});m.attributionControl.setPrefix(false);
  // OpenStreetMap exige saber qué sitio pide las teselas; se envía solo el origen (sin ruta ni datos)
  if(UX.plano==="osm"&&S.lugOSM!==false){const t=LF.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,referrerPolicy:"origin",attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});let av=false;t.on("tileerror",()=>{const n=$("#uxNota");if(n&&!av){av=true;n.textContent="El fondo del mapa no cargó; los puntos sí"}});t.addTo(m)}
  UX.capa=LF.layerGroup().addTo(m);if(UX.enc)m.setView(UX.enc.c,UX.enc.z,{animate:false});else uxEncuadre(false);
  m.on("moveend",()=>{if(UX.map!==m)return;UX.enc={c:m.getCenter(),z:m.getZoom()};uxCapas()});
  let raf=0;UX.ro=new ResizeObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(UX.map===m)m.invalidateSize({animate:false})})});UX.ro.observe(box);uxCapas()}
function uxEncuadre(anim){const m=UX.map,P=UX.G.filter(g=>g.g);if(!m)return;if(!P.length){const r=refGeo();m.setView([r.lat,r.lon],12,{animate:false});return}
  m.fitBounds(window.L.latLngBounds(P.map(g=>[g.g.lat,g.g.lon])).pad(.12),{maxZoom:16,animate:anim!==false})}
// agrupa en pantalla: los sitios que caen en la misma casilla de 56 px se muestran como uno
function uxCapas(){const m=UX.map;if(!m||!UX.capa)return;const LF=window.L,cal=UX.view==="calor",z=m.getZoom(),B=m.getBounds().pad(.25),K=new Map();
  for(const g of UX.G){if(!g.g||cal&&!g.R.size)continue;const ll=LF.latLng(g.g.lat,g.g.lon);if(!B.contains(ll))continue;const p=m.project(ll,z),k=Math.floor(p.x/56)+"|"+Math.floor(p.y/56),c=K.get(k);if(c){c.G.push(g);c.x+=p.x;c.y+=p.y}else K.set(k,{G:[g],x:p.x,y:p.y})}
  // las casillas vecinas cuyos centros quedarían encimados se unen
  const CL=[];for(const c of [...K.values()].sort((a,b)=>b.G.length-a.G.length)){const x=c.x/c.G.length,y=c.y/c.G.length,o=CL.find(d=>Math.hypot(d.x/d.G.length-x,d.y/d.G.length-y)<40);if(o){o.G.push(...c.G);o.x+=c.x;o.y+=c.y}else CL.push(c)}
  const act=document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#uxMapa .ux-mk"),foco=act&&act.dataset.ids;UX.capa.clearLayers();
  // en «días», un mismo día en dos sitios del grupo cuenta una vez
  const peso=c=>{if(UX.unidad==="dias"&&cal)return new Set(c.G.flatMap(g=>[...g.R.values()].map(r=>r.p.f)).filter(Boolean)).size;return new Set(c.G.flatMap(g=>[...g.R.keys()])).size};let mx=1;for(const c of CL){c.n=peso(c);mx=Math.max(mx,c.n)}
  for(const c of CL){const uno=c.G.length===1?c.G[0]:null,pos=uno?LF.latLng(uno.g.lat,uno.g.lon):m.unproject([c.x/c.G.length,c.y/c.G.length],z),t=c.n/mx,ids=c.G.map(g=>g.id).join(" ").slice(0,400);
    const cs=new Map();for(const g of c.G)for(const r of g.R.values())cs.set(r.p.mod,(cs.get(r.p.mod)||0)+1);const mod=[...cs].sort((a,b)=>b[1]-a[1])[0],col=cs.size===1||mod&&mod[1]>c.n/2?UX_MOD[mod[0]][1]:UX_MOD.lug[1];
    const s=cal?Math.round(44+56*Math.sqrt(t)):c.G.length>1?38:32,tit=(uno?uno.nom:c.G.length+" lugares")+", "+uxN(c.n,cal&&UX.unidad==="dias"?"día":"registro",cal&&UX.unidad==="dias"?"días":"registros");
    const mk=LF.marker(pos,{keyboard:true,title:tit,alt:tit,icon:LF.divIcon({className:"ux-mk"+(cal?" cal":"")+(c.G.length>1?" gr":"")+(c.G.some(g=>g.id===UX.sel)?" on":""),iconSize:[s,s],html:`<span style="--c:${col};--k:${Math.round(t*100)}%">${c.n||""}</span>`})});
    mk.on("click",()=>{if(uno)return uxElegir(uno.id);const b=LF.latLngBounds(c.G.map(g=>[g.g.lat,g.g.lon]));if(z>=18||b.getNorthEast().distanceTo(b.getSouthWest())<25){dlg(uxN(c.G.length,"lugar","lugares")+" en este punto",c.G.map(g=>`<button type="button" class="ux-fila" data-uxg="${esc(g.id)}"><span class="ux-nom"><b>${esc(g.nom)}</b></span><span class="ux-cta">${g.R.size||""}</span></button>`).join(""),[["Cerrar","p",cerrar]]);$("#dlgB").querySelectorAll("[data-uxg]").forEach(x=>x.onclick=()=>{cerrar();uxElegir(x.dataset.uxg)});return}m.fitBounds(b.pad(.3),{maxZoom:18})});
    mk.addTo(UX.capa);const el=mk.getElement();if(el){el.dataset.ids=ids;el.setAttribute("aria-label",tit);if(foco===ids)el.focus({preventScroll:true})}}}
function uxMarcaSel(){if(UX.map)uxCapas()}
// suelta mapa, observadores y miniaturas pendientes
function uxSoltar(){UX.ped++;if(UX.ro){UX.ro.disconnect();UX.ro=null}if(UX.io){UX.io.disconnect();UX.io=null}if(UX.map){const m=UX.map;UX.map=null;UX.capa=null;try{m.off();m.remove()}catch(e){}}}

// ---------------------------------------------------------------- más acciones
function uxAcciones(){const lug=UX.kind==="lug",filtro=!!(UX.q||uxActivos());
  dlg("Más acciones",`<div class="ux-menu"><button type="button" class="b" data-uxx="gps">📷 Buscar GPS en mis fotos</button><button type="button" class="b" data-uxx="kml">📤 Exportar KML ${filtro||lug?"de lo que se ve":"de todo"}</button>${UX.plano?`<button type="button" class="b" data-uxx="plano">${UX.plano==="osm"?"Quitar el fondo del mapa":"Poner el fondo del mapa"}</button>`:""}</div>
    <p class="small muted">Las notas privadas, ocultas y discretas, y lo marcado 🔒 en Hogar, no aparecen aquí ni en el archivo KML.</p>`,[["Cerrar","p",cerrar]]);
  const A={gps:()=>{cerrar();escanearFotosUbi()},kml:()=>{const I=uxIndice();let L;if(lug){const v=new Set(UX.G.map(g=>g.id));L=I.fic.filter(p=>v.has(p.key))}else L=filtro?uxFiltrados():I.P;cerrar();exportarKML(L)},plano:()=>{cerrar();UX.plano=UX.plano==="osm"?"no":"osm";uxSoltar();const c=$("#uxMapa");if(c)$("#uxC").innerHTML="";uxPinta()}};
  $("#dlgB").querySelectorAll("[data-uxx]").forEach(b=>b.onclick=()=>A[b.dataset.uxx]())}

window.addEventListener("load",()=>{
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){if(TD.vista==="ubi"){if(!TD.fecha)TD.fecha=hoyISO();UX.idx=null;vUbi();if(typeof syncTabsD==="function")syncTabsD();return}return vd.apply(this,arguments)};
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){UX.idx=null;return ch.apply(this,arguments)};
  // al salir de la vista se suelta el mapa y el índice
  const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);if(!$("#ux")&&(UX.map||UX.idx||UX.io)){uxSoltar();UX.idx=null;UX.G=[];UX.L=[]}return x};
  // al bloquear o cambiar de perfil no queda nada en memoria
  const li=window.limpiarUI;if(typeof li==="function")window.limpiarUI=function(){uxSoltar();Object.assign(UX,UX_INI,{idx:null,S:null,enc:null,G:[],L:[]});return li.apply(this,arguments)};});
