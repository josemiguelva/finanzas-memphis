"use strict";
// =====================================================================================================
// Memphis · 🏡 HOGAR: bitácora de la casa y la familia, compartida con la pareja (cifrada con la llave de pareja).
// Compras, aseo, arreglos, administración, temporadas, celebraciones, paseos, hijos… con fecha, subactividades,
// responsables, personas, recordatorios por Telegram, repetición, costo enlazado a Finanzas, fotos y 🔒 «solo para mí».
// El catálogo de tipos y actividades es común; cada uno oculta en su equipo lo que no le interesa.
// =====================================================================================================
const HO={vista:"linea",tipo:"",per:"",q:""};
const HO_T0="2026-01-01T00:00:00.000Z";
const HO_BASE=[ // [id, tipo, nombre, icono, subactividades, repetición]
  ["t_compras","","Compras","🛒"],["t_aseo","","Aseo","🧽"],["t_arreglos","","Arreglos y mantenimiento","🔧"],["t_admin","","Administración y servicios","🏢"],
  ["t_temp","","Temporadas y tradiciones","🎄"],["t_cele","","Celebraciones","🎉"],["t_paseo","","Paseos y salidas","🚗"],["t_hijos","","Hijos","🧒"],
  ["t_masc","","Mascotas y plantas","🐾"],["t_pend","","Pendientes de la casa","📋"],["t_otro","","Otro","🏡"],
  ["a_mercado","t_compras","Mercado","🛒",[],null],["a_drogueria","t_compras","Droguería","💊",[],null],["a_ferreteria","t_compras","Ferretería","🔩",[],null],
  ["a_ventanas","t_aseo","Limpiar ventanas","🪟",[],{n:3,u:"m"}],["a_cortinas","t_aseo","Lavar cortinas","🧺",[],{n:6,u:"m"}],["a_nevera","t_aseo","Limpiar la nevera","🧊",[],{n:1,u:"m"}],
  ["a_fumiga","t_aseo","Fumigación","🪳",[],{n:6,u:"m"}],["a_general","t_aseo","Aseo general","🧹",["Cocina","Baños","Pisos","Habitaciones"],null],
  ["a_destape","t_arreglos","Destapar desagüe o baño","🚽",[],null],["a_pintura","t_arreglos","Pintura","🎨",[],null],["a_electro","t_arreglos","Arreglo de electrodoméstico","🔌",[],null],
  ["a_gas","t_arreglos","Revisión del gas","🔥",[],{n:1,u:"a"}],["a_bombillos","t_arreglos","Cambio de bombillos","💡",[],null],
  ["a_cuota","t_admin","Pago de administración","🏢",[],{n:1,u:"m"}],["a_asamblea","t_admin","Asamblea o reunión del conjunto","👥",[],null],["a_servicios","t_admin","Recibos de servicios","🧾",["Agua","Luz","Gas","Internet"],{n:1,u:"m"}],
  ["a_tecnico","t_admin","Visita de técnico","🧰",[],null],
  ["a_arbolito","t_temp","Armar el arbolito","🎄",["Sacar las cajas","Luces","Pesebre","Foto familiar"],{n:1,u:"a"}],["a_quitar_arb","t_temp","Quitar el arbolito","📦",[],{n:1,u:"a"}],
  ["a_novena","t_temp","Novena","⭐",[],{n:1,u:"a"}],["a_halloween","t_temp","Halloween","🎃",[],{n:1,u:"a"}],
  ["a_cumple","t_cele","Cumpleaños","🎂",["Torta","Regalo","Invitados"],null],["a_aniv","t_cele","Aniversario","💞",[],{n:1,u:"a"}],["a_reunion","t_cele","Reunión familiar","🍽️",[],null],
  ["a_finde","t_paseo","Paseo de fin de semana","🚗",[],null],["a_vacas","t_paseo","Vacaciones","🏖️",["Reservas","Maletas","Mascotas/plantas encargadas"],null],["a_parque","t_paseo","Parque o museo","🏞️",[],null],
  ["a_colegio","t_hijos","Colegio","🏫",[],null],["a_reupadres","t_hijos","Reunión de padres","👪",[],null],["a_uniformes","t_hijos","Uniformes y útiles","🎒",[],null],["a_deporte","t_hijos","Deporte o actividad","⚽",[],null],
  ["a_veterinario","t_masc","Veterinario","🐶",[],null],["a_plantas","t_masc","Regar o abonar plantas","🪴",[],{n:1,u:"s"}]];
const HO_MES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const HO_U={d:["día","días"],s:["semana","semanas"],m:["mes","meses"],a:["año","años"]};
// ---------------------------------------------------------------- datos
const huellaHo=x=>JSON.stringify([x.inv,x.act,x.tipo,x.titulo,x.nota,x.fecha,x.hora,x.franja,x.hecho,x.resp,x.personas,x.lugar,x.subs,x.avisar,x.avisoMin,x.rep,x.costo,x.movId,(x.adjuntos||[]).map(a=>a&&(a.titulo||a.desc)?[a.sha||a.url,a.titulo||"",a.desc||""]:(a&&(a.sha||a.url))),x.priv,x.editado])+(x.estado||x.fechaFin?JSON.stringify([x.estado||"",x.fechaFin||"",x.horaFin||""]):"")+(x.amb||(x.hist&&x.hist.length)||x.repDesde||x.subsF?JSON.stringify([x.amb||"",x.hist||[],x.repDesde||"",x.subsF||{}]):"");
const huellaHc=x=>JSON.stringify([x.t,x.cant,x.ok,x.priv,x.editado]);
const huellaHk=x=>JSON.stringify([x.nombre,x.ico,x.tipo,x.subs,x.rep,x.borr,x.editado]);
LISTAS_EXTRA.push({k:"hogar",base:"_baseHo",hf:huellaHo,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))},
  {k:"compras",base:"_baseHc",hf:huellaHc,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))},
  {k:"hogarCat",base:"_baseHk",hf:huellaHk,ord:(a,b)=>String(a.id).localeCompare(String(b.id))});
CONFIG_EXTRA.push("hogarOcultos");
const txtHo=(v,n)=>String(v==null?"":v).slice(0,n);
const listaHo=(v,n,m)=>Array.isArray(v)?[...new Set(v.map(x=>txtHo(x,m||60).trim()).filter(Boolean))].slice(0,n):[];
const repHo=r=>r&&+r.n>0&&HO_U[r.u]?{n:Math.min(999,Math.round(+r.n)),u:r.u}:null;
const fISOok=f=>/^\d{4}-\d\d-\d\d$/.test(String(f||""))?f:"";
function normHo(x){return{id:txtHo(x.id||uid(),40),inv:txtHo(x.inv,40),act:txtHo(x.act,40),tipo:txtHo(x.tipo||"t_otro",40),titulo:txtHo(x.titulo,300),nota:txtHo(x.nota,20000),fecha:fISOok(x.fecha),hora:/^\d\d:\d\d$/.test(x.hora||"")?x.hora:"",franja:/^(madrugada|manana|mediodia|tarde|noche)$/.test(x.franja||"")?x.franja:"",
  hecho:!!x.hecho,hechoEn:txtHo(x.hechoEn,30),resp:listaHo(x.resp,10),personas:listaHo(x.personas,30),lugar:txtHo(x.lugar,200),
  subs:(Array.isArray(x.subs)?x.subs:[]).slice(0,60).map(s=>({id:txtHo(s.id||uid(),40),t:txtHo(s.t,200),ok:!!s.ok,resp:txtHo(s.resp,60)})).filter(s=>s.t),
  avisar:listaHo(x.avisar,6),avisoMin:Number.isFinite(+x.avisoMin)&&x.avisoMin!==""&&x.avisoMin!=null&&+x.avisoMin>=0?Math.min(43200,Math.round(+x.avisoMin)):-1,rep:repHo(x.rep),
  costo:Math.max(0,Math.round(+x.costo||0)),movId:txtHo(x.movId,40),adjuntos:Array.isArray(x.adjuntos)?x.adjuntos.slice(0,60):[],priv:!!x.priv,por:txtHo(x.por,4),quien:txtHo(x.quien,40),
  sig:txtHo(x.sig,40),creado:txtHo(x.creado||new Date().toISOString(),30),editado:txtHo(x.editado,30),...periodoHo(x),...extrasHo(x)}}
// tareas (súper tareas) — campos opcionales de PRIMER nivel (compat.js solo conserva en versiones viejas lo de primer nivel):
//  amb: ámbito ("per" personal, "tra" trabajo, "proy:<id>"); sin ámbito = Hogar (compartida como siempre). Con ámbito, siempre privada.
//  hist: veces hechas [{f, q quién, n nota breve, ref nota ligada, sub subtarea}].
//  repDesde: "hecha" = la próxima se cuenta desde el día en que se hizo (si falta, desde la fecha prevista, como siempre).
//  subsF: fecha, hora y aviso de cada subtarea {<id de subtarea>: {f, h, av}} (las subtareas siguen igual en subs).
function extrasHo(x){const o={},a=String(x.amb||"");{const et=typeof normEtiquetas==="function"?normEtiquetas(x.etiquetas):[];if(et.length)o.etiquetas=et}if(/^(per|tra|proy:[\w-]{3,40})$/.test(a)){o.amb=a;o.priv=true}
  const H=(Array.isArray(x.hist)?x.hist:[]).filter(h=>h&&typeof h==="object"&&/^\d{4}-\d\d-\d\d(T[\d:.]+Z?)?$/.test(String(h.f||""))).slice(-300).map(h=>{const e={f:String(h.f).slice(0,30)};
    if(h.q)e.q=txtHo(h.q,60);if(h.n)e.n=txtHo(h.n,1000);if(/^[\w-]{3,40}$/.test(String(h.ref||"")))e.ref=String(h.ref);if(/^[\w-]{3,40}$/.test(String(h.sub||"")))e.sub=String(h.sub);return e});
  if(H.length)o.hist=H;if(x.repDesde==="hecha")o.repDesde="hecha";
  if(x.subsF&&typeof x.subsF==="object"&&!Array.isArray(x.subsF)){const F={},ids=new Set((Array.isArray(x.subs)?x.subs:[]).map(s=>String(s&&s.id)));let n=0;for(const [k,v] of Object.entries(x.subsF)){if(n>=60||!/^[\w-]{3,40}$/.test(k)||!ids.has(k)||!v||typeof v!=="object")continue;const f=fISOok(v.f);if(!f)continue;const e={f};
      if(/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v.h||"")))e.h=String(v.h);if(v.av!=null&&v.av!==""&&Number.isFinite(+v.av)&&+v.av>=0)e.av=Math.min(43200,Math.round(+v.av));F[k]=e;n++}if(n)o.subsF=F}
  return o}
// periodo y estado (opcionales, solo se guardan si se usan): estado "curso" = en curso (hecho manda sobre él); fechaFin/horaFin = fin real o previsto.
// lee siempre los tres campos: compat.js devuelve lo que el normalizador no leyó, y así lo inválido no regresa
function periodoHo(x){const o={},est=x.estado,f=fISOok(x.fechaFin),hf=String(x.horaFin||"");if(est==="curso"&&!x.hecho)o.estado="curso";if(f&&(!x.fecha||f>=x.fecha))o.fechaFin=f;if(o.fechaFin&&/^([01]\d|2[0-3]):[0-5]\d$/.test(hf))o.horaFin=hf;return o}
function normHc(x){return{id:txtHo(x.id||uid(),40),t:txtHo(x.t,200),cant:txtHo(x.cant,40),ok:!!x.ok,priv:!!x.priv,por:txtHo(x.por,4),quien:txtHo(x.quien,40),creado:txtHo(x.creado||new Date().toISOString(),30),editado:txtHo(x.editado,30)}}
function normHk(x){return{id:txtHo(x.id,40),tipo:txtHo(x.tipo,40),nombre:txtHo(x.nombre,80),ico:txtHo(x.ico,8),subs:listaHo(x.subs,30,200),rep:repHo(x.rep),borr:!!x.borr,por:txtHo(x.por,4),quien:txtHo(x.quien,40),creado:txtHo(x.creado||HO_T0,30),editado:txtHo(x.editado||HO_T0,30)}}
MIGRAR_EXTRA.push(st=>{st.hogar=(Array.isArray(st.hogar)?st.hogar:[]).filter(x=>x&&typeof x==="object").map(normHo);st.compras=(Array.isArray(st.compras)?st.compras:[]).filter(x=>x&&typeof x==="object").map(normHc).filter(x=>x.t);
  const K=(Array.isArray(st.hogarCat)?st.hogarCat:[]).filter(x=>x&&typeof x==="object"&&x.id).map(normHk),ids=new Set(K.map(x=>x.id));
  for(const [id,tipo,nombre,ico,subs,rep] of HO_BASE)if(!ids.has(id))K.push(normHk({id,tipo,nombre,ico,subs:subs||[],rep:rep||null,creado:HO_T0,editado:HO_T0}));
  st.hogarCat=K;st.hogarOcultos=listaHo(st.hogarOcultos,300,40)});
// ---------------------------------------------------------------- utilidades
const yoHo=()=>(typeof miNombreP==="function"&&miNombreP())||"Yo";
const parHo=()=>!!(S.pareja&&S.pareja.estado==="activo");
const otroHo=()=>parHo()?(S.pareja.otro||"Mi pareja"):"";
const tiposHo=(todos)=>(S.hogarCat||[]).filter(x=>!x.tipo&&!x.borr&&(todos||!(S.hogarOcultos||[]).includes(x.id)));
const actsHo=(tipo,todos)=>(S.hogarCat||[]).filter(x=>x.tipo&&!x.borr&&(!tipo||x.tipo===tipo)&&(todos||!(S.hogarOcultos||[]).includes(x.id)&&!(S.hogarOcultos||[]).includes(x.tipo))).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));
const catHo=id=>(S.hogarCat||[]).find(x=>x.id===id);
const icoHo=x=>(catHo(x.act)||{}).ico||(catHo(x.tipo)||{}).ico||"🏡";
const ocultoHo=x=>{const O=S.hogarOcultos||[];return O.includes(x.act)||O.includes(x.tipo)};
// las tareas personales, de trabajo o de proyecto (con ámbito) no se listan en Hogar
const visiblesHo=()=>(S.hogar||[]).filter(x=>!x.amb&&!ocultoHo(x));
const tocaHo=x=>{x.editado=new Date().toISOString();if(!x.por&&S.pareja)x.por=S.pareja.yo||"";if(!x.quien)x.quien=yoHo()};
const sumaRep=(f,r)=>{const d=dDe(f);if(r.u==="d")d.setDate(d.getDate()+r.n);else if(r.u==="s")d.setDate(d.getDate()+7*r.n);else if(r.u==="m")d.setMonth(d.getMonth()+r.n);else d.setFullYear(d.getFullYear()+r.n);return fISO(d)};
const repTxt=r=>r?`cada ${r.n>1?r.n+" ":""}${HO_U[r.u][r.n>1?1:0]}`:"";
const numHo=v=>{let t=String(v||"").replace(/[$\s]/g,"");if(/^\d{1,3}([.,]\d{3})+$/.test(t))t=t.replace(/[.,]/g,"");else t=t.replace(/\./g,"").replace(",",".");return Math.max(0,Math.round(+t||0))};
const pesosHo=n=>"$"+Math.round(n).toLocaleString("es-CO");
function nombresHo(){const P=[yoHo(),otroHo(),...(S.fichas||[]).filter(f=>f.tipo==="persona").map(f=>f.nombre)].filter(Boolean);return[...new Set(P)]}
// ---------------------------------------------------------------- acciones
function marcarHechoHo(x,ok){const ah=new Date().toISOString();x.hecho=ok;x.hechoEn=ok?ah:"";if(ok&&!x.fecha)x.fecha=hoyISO();tocaHo(x);
  if(ok&&x.rep&&!x.sig){const n=normHo({...structuredClone(x),id:uid(),fecha:sumaRep(x.fecha||hoyISO(),x.rep),hecho:false,hechoEn:"",subs:x.subs.map(s=>({...s,id:uid(),ok:false})),adjuntos:[],movId:"",costo:0,nota:"",sig:"",creado:ah,editado:ah,quien:yoHo()});
    x.sig=n.id;S.hogar.push(n);aviso(`🔁 Siguiente: ${fechaCorta(n.fecha)}`)}}
function crearGastoHo(x){if(!(x.costo>0)||(x.movId&&(S.mov||[]).some(m=>m.id===x.movId)))return;const ah=new Date().toISOString(),cta=(S.cuentas||[])[0]||"";
  const m={id:uid(),fecha:x.fecha||hoyISO(),cuenta:cta,desc:"",estab:"",concepto:x.titulo,categoria:(catHo(x.tipo)||{}).nombre==="Compras"?"Mercado":"",tipo:typeof tipoParaCuenta==="function"?tipoParaCuenta(cta,"Gasto débito"):"Gasto débito",valor:x.costo,origen:"manual",conciliacion:"",revisar:"",nota:"🏡 Hogar",adjuntos:[],editado:ah};
  (S.mov=S.mov||[]).push(m);x.movId=m.id}
function borrarHo(id){const i=(S.hogar||[]).findIndex(x=>x.id===id);if(i<0)return;const x=S.hogar[i];if(!confirm(`¿Borrar «${x.titulo||"registro"}»${parHo()&&!x.priv?" (también para "+otroHo()+")":""}?`))return;
  const copia=structuredClone(x);S.hogar.splice(i,1);(S.eliminados=S.eliminados||[]).push({id,fecha:new Date().toISOString()});changed();cerrar();render();
  deshacer("🗑 Borrado de Hogar",()=>{S.hogar.push({...copia,id:uid(),editado:new Date().toISOString()});changed();render()})}
// ---------------------------------------------------------------- editor
const HOE={subs:[],resp:[],avisar:[],adj:[]};
function chipsSel(id,todos,sel,lej){const av=n=>typeof avatarN==="function"?avatarN(n,18)+" ":"";return`<div class="opc chsel" id="${id}">${todos.map(n=>`<label class="fchip ${sel.includes(n)?"on":"off"} ${lej&&lej.includes(n)?"lej":""}"><input type="checkbox" value="${esc(n)}" ${sel.includes(n)?"checked":""} hidden>${av(n)}${esc(n)}</label>`).join("")}</div>`}
// quién lo hace: mismas personas y mismo orden que «Personas relacionadas» (familia cercana, luego lejana), sin repetir nombres
function quienesHo(N,sel){if(typeof familiaHo!=="function")return{L:N.slice(0,12),lej:[]};const {c,l}=familiaHo(),k=n=>typeof claveF==="function"?claveF(n):String(n).toLowerCase(),vis=new Set(),L=[];
  for(const n of [...c,...l,...sel])if(n&&!vis.has(k(n))){vis.add(k(n));L.push(n)}return{L,lej:l}}
function leerChips(id){return[...document.querySelectorAll(`#${id} input:checked`)].map(i=>i.value)}
function pintaSubsHo(){const N=nombresHo(),c=$("#hoSubs");if(!c)return;c.innerHTML=HOE.subs.map((s,i)=>`<div class="hosub"><input type="checkbox" data-hsok="${i}" ${s.ok?"checked":""}><input data-hst="${i}" value="${esc(s.t)}"><select data-hsr="${i}"><option value="">—</option>${N.map(n=>`<option ${s.resp===n?"selected":""}>${esc(n)}</option>`).join("")}</select><button class="b s" data-hsx="${i}" title="Quitar">✕</button></div>`).join("");
  c.querySelectorAll("[data-hsok]").forEach(e=>e.onchange=()=>HOE.subs[+e.dataset.hsok].ok=e.checked);c.querySelectorAll("[data-hst]").forEach(e=>e.oninput=()=>HOE.subs[+e.dataset.hst].t=e.value);
  c.querySelectorAll("[data-hsr]").forEach(e=>e.onchange=()=>HOE.subs[+e.dataset.hsr].resp=e.value);c.querySelectorAll("[data-hsx]").forEach(e=>e.onclick=()=>{HOE.subs.splice(+e.dataset.hsx,1);pintaSubsHo()})}
function pintaAdjHo(){const c=$("#hoAdjL");if(!c)return;c.innerHTML=galeria({adjuntos:HOE.adj},{chico:true})+(HOE.adj.length?`<div class="small muted">${HOE.adj.length} archivo(s) <a href="#" id="hoAdjX">quitar todos</a></div>`:"");if(typeof llenarMedia==="function")llenarMedia(c);
  const x=$("#hoAdjX");if(x)x.onclick=ev=>{ev.preventDefault();HOE.adj=[];pintaAdjHo()}}
function editarHo(id,pre){const ah=new Date().toISOString(),x0=id?(S.hogar||[]).find(y=>y.id===id):null;if(id&&!x0)return;
  const x=x0?structuredClone(x0):normHo({id:uid(),fecha:hoyISO(),hecho:true,creado:ah,quien:yoHo(),...(pre||{})});
  Object.assign(HOE,{subs:structuredClone(x.subs),adj:(x.adjuntos||[]).slice()});ADJ=HOE.adj;
  const N=nombresHo(),T=tiposHo(true),pareja=parHo();
  const optAct=tiposHo().map(t=>{const A=actsHo(t.id);return A.length?`<optgroup label="${esc(t.ico+" "+t.nombre)}">${A.map(a=>`<option value="${esc(a.id)}" ${x.act===a.id?"selected":""}>${esc(a.ico+" "+a.nombre)}</option>`).join("")}</optgroup>`:""}).join("");
  dlg(x0?"🏡 Editar":"🏡 Nuevo en Hogar",`<div class="grid2">
    <label>Actividad<select id="hoAct"><option value="">— Libre —</option>${optAct}${x.act&&!actsHo().some(a=>a.id===x.act)&&catHo(x.act)?`<option value="${esc(x.act)}" selected>${esc(catHo(x.act).nombre)}</option>`:""}</select></label>
    <label>Tipo<select id="hoTipo">${T.map(t=>`<option value="${esc(t.id)}" ${x.tipo===t.id?"selected":""}>${esc(t.ico+" "+t.nombre)}</option>`).join("")}</select></label></div>
   <label>Qué pasó o qué hay que hacer<input id="hoTit" value="${esc(x.titulo)}" placeholder="Se destapó el baño · Mercado del mes · Armamos el arbolito"></label>
   <div class="grid2"><label>Fecha<input type="date" id="hoF" value="${esc(x.fecha)}"></label><label>Hora<input type="time" id="hoH" value="${esc(x.hora)}"></label></div>
   <label class="small"><input type="checkbox" id="hoOk" ${x.hecho?"checked":""}> ✔ Ya está hecho <span class="muted">(desmárcalo si es algo pendiente o que viene)</span></label>
   <div class="filters" id="hoLugW" style="margin:6px 0"><input id="hoLug" placeholder="📍 Lugar (parque, casa de la abuela…)" value="${esc(x.lugar||"")}" list="hoLugL" style="flex:1"><datalist id="hoLugL">${(S.fichas||[]).filter(f=>f.tipo==="lugar").map(f=>`<option value="${esc(f.nombre)}">`).join("")}</datalist></div>
   <label>Nota<textarea id="hoNota" rows="3" placeholder="Detalles, quién vino, qué se usó…">${esc(x.nota)}</textarea></label>
   <label>Subactividades</label><div id="hoSubs"></div><div class="filters"><input id="hoSubN" placeholder="Agregar subactividad y Enter" style="flex:1"><button class="b s" id="hoSubA">＋</button></div>
   <label>¿Quién lo hace?</label>${(()=>{const Q=quienesHo(N,x.resp);return chipsSel("hoResp",Q.L,x.resp,Q.lej)})()}
   <label>Personas relacionadas <span class="small muted">(separadas por coma)</span><input id="hoPer" list="hoPerL" value="${esc(x.personas.join(", "))}"><datalist id="hoPerL">${N.map(n=>`<option>${esc(n)}</option>`).join("")}</datalist></label>
   <div class="grid2"><label>Recordatorio<select id="hoAv">${[[-1,"Sin aviso"],[0,"A la hora"],[15,"15 min antes"],[60,"1 hora antes"],[180,"3 horas antes"],[1440,"1 día antes"],[4320,"3 días antes"]].map(([v,t])=>`<option value="${v}" ${x.avisoMin===v?"selected":""}>${t}</option>`).join("")}</select></label>
    <label>Repetir<span class="filters" style="margin:0"><select id="hoRepN" style="width:auto">${[...new Set(["",1,2,3,4,5,6,7,10,12,14,15,21,30,...(x.rep?[x.rep.n]:[])])].sort((a,b)=>(a===""?-1:b===""?1:a-b)).map(n=>`<option value="${n}" ${x.rep&&x.rep.n===n?"selected":""}>${n===""?"No":"cada "+n}</option>`).join("")}</select><select id="hoRepU" style="width:auto">${Object.entries(HO_U).map(([k,v])=>`<option value="${k}" ${x.rep&&x.rep.u===k?"selected":""}>${v[1]}</option>`).join("")}</select></span></label></div>
   <div id="hoAvP" class="small">${pareja?`Avisar a: ${chipsSel("hoAvisar",[yoHo(),otroHo()],x.avisar.length?x.avisar:[yoHo()])}`:""}</div>
   <div class="grid2"><label>Costo (opcional)<input id="hoCosto" inputmode="numeric" value="${x.costo||""}" placeholder="0"></label>
    <label class="small" style="align-self:end">${x.movId&&(S.mov||[]).some(m=>m.id===x.movId)?"💸 Ya está en Finanzas":`<input type="checkbox" id="hoGasto"> 💸 Anotarlo también como gasto en Finanzas`}</label></div>
   <label>Fotos y archivos</label><div id="hoAdjL"></div><input type="file" id="hoAdj" multiple>
   ${pareja?`<label class="small"><input type="checkbox" id="hoPriv" ${x.priv?"checked":""}> 🔒 Solo para mí <span class="muted">(no lo ve ${esc(otroHo())}; útil para sorpresas)</span></label>`:""}
   ${x0&&x0.quien?`<p class="small muted">Anotado por ${esc(x0.quien)}${x0.editado?" · "+esc(new Date(x0.editado).toLocaleString("es-CO")):""}</p>`:""}`,
   [...(x0?[["🗑 Borrar","",()=>borrarHo(x0.id)]]:[]),["Cancelar","",cerrar],["Guardar","p",()=>{
      const t=$("#hoTit").value.trim(),act=$("#hoAct").value;if(!t&&!act){aviso("Escribe qué pasó o elige una actividad");return}
      const rn=$("#hoRepN").value,nuevo=normHo({...x,act,tipo:$("#hoTipo").value,titulo:t||(catHo(act)||{}).nombre||"",nota:$("#hoNota").value,fecha:$("#hoF").value,hora:$("#hoH").value,
        resp:leerChips("hoResp"),personas:$("#hoPer").value.split(",").map(s=>s.trim()).filter(Boolean),lugar:$("#hoLug")?(typeof resolverLugar==="function"?resolverLugar($("#hoLug").value.trim()):$("#hoLug").value.trim()):x.lugar,subs:HOE.subs.filter(s=>String(s.t).trim()),
        avisoMin:+$("#hoAv").value,avisar:$("#hoAvisar")?leerChips("hoAvisar"):[yoHo()],rep:rn?{n:+rn,u:$("#hoRepU").value}:null,costo:numHo($("#hoCosto").value),
        adjuntos:HOE.adj,priv:$("#hoPriv")?$("#hoPriv").checked:false});
      const ok=$("#hoOk").checked;tocaHo(nuevo);if($("#hoGasto")&&$("#hoGasto").checked)crearGastoHo(nuevo);
      if(typeof asegurarFichas==="function"&&nuevo.personas.length)asegurarFichas(nuevo.personas.map(p=>"@["+p+"]").join(" "));
      if(x0)Object.assign(x0,nuevo);else S.hogar.push(nuevo);const y=x0||nuevo;if(ok!==y.hecho||(ok&&!x0))marcarHechoHo(y,ok);
      changed();cerrar();if(MOD==="hog")render();aviso(x0?"🏡 Guardado":"🏡 Anotado en Hogar")}]]);
  pintaSubsHo();pintaAdjHo();
  $("#hoAct").onchange=()=>{const a=catHo($("#hoAct").value);if(!a)return;$("#hoTipo").value=a.tipo;if(!$("#hoTit").value.trim())$("#hoTit").value=a.nombre;
    if(a.subs.length&&!HOE.subs.length){HOE.subs=a.subs.map(t=>({id:uid(),t,ok:false,resp:""}));pintaSubsHo()}if(a.rep&&!$("#hoRepN").value){$("#hoRepN").value=String(a.rep.n);$("#hoRepU").value=a.rep.u}};
  const addSub=()=>{const v=$("#hoSubN").value.trim();if(!v)return;HOE.subs.push({id:uid(),t:v,ok:false,resp:""});$("#hoSubN").value="";pintaSubsHo()};
  $("#hoSubA").onclick=addSub;$("#hoSubN").onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();addSub()}};
  document.querySelectorAll("#dlgB .opc").forEach(o=>o.onchange=ev=>{const l=ev.target.closest("label");if(l)l.className="fchip "+(ev.target.checked?"on":"off")});
  $("#hoAdj").onchange=async ev=>{for(const f of ev.target.files){try{HOE.adj.push(await adjDeArchivo(f,$("#hoF").value||hoyISO(),($("#hoTit")||{}).value||""))}catch(e){aviso(String(e.message||e))}}ev.target.value="";pintaAdjHo()}}
// ---------------------------------------------------------------- vistas
function filaHo(x){const t=catHo(x.tipo)||{},sub=x.subs.length?` · ☑️ ${x.subs.filter(s=>s.ok).length}/${x.subs.length}`:"",hoy=hoyISO(),venc=!x.hecho&&x.estado!=="curso"&&x.fecha&&x.fecha<hoy;
  return`<div class="it hoit ${x.hecho?"hecha":""} ${venc?"venc":""}" data-ho="${esc(x.id)}"><div class="ih"><input type="checkbox" data-hok="${esc(x.id)}" ${x.hecho?"checked":""} title="Hecho">
    ${x.hora?`<span class="hr2">${esc(x.hora)}</span>`:x.franja&&typeof FRANJA_TXT!=="undefined"?`<span class="hr2">${esc(FRANJA_TXT[x.franja])}</span>`:""}<b class="click">${icoHo(x)} ${esc(x.titulo||"(sin título)")}</b>${x.priv?" 🔒":""}${x.lugar?` <span class="small muted">· 📍 ${esc(x.lugar)}</span>`:""}<span class="sp"></span>
    ${x.costo?`<span class="small">${pesosHo(x.costo)}</span>`:""}${x.rep?`<span class="chip" title="Se repite">🔁 ${esc(repTxt(x.rep))}</span>`:""}</div>
   <div class="small muted">${esc([t.nombre,x.resp.length?"👤 "+x.resp.join(", "):"",x.personas.length?"con "+x.personas.join(", "):"",x.quien&&parHo()?"anotó "+x.quien:""].filter(Boolean).join(" · "))}${sub}${venc?' · <b class="neg">vencido</b>':""}</div>
   ${x.nota?`<div class="small">${esc(x.nota.slice(0,240))}${x.nota.length>240?"…":""}</div>`:""}${galeria(x,{chico:true})}</div>`}
function filtrosHo(L){const q=normK(HO.q);return L.filter(x=>(!HO.tipo||x.tipo===HO.tipo)&&(!HO.per||x.resp.includes(HO.per)||x.personas.includes(HO.per))&&(!q||normK([x.titulo,x.nota,x.personas.join(" "),x.subs.map(s=>s.t).join(" ")].join(" ")).includes(q)))}
function barraFiltrosHo(){const T=tiposHo(),N=nombresHo();return`<div class="filters hofil"><input id="hoQ" placeholder="🔎 Buscar en Hogar" value="${esc(HO.q)}" style="flex:1;min-width:140px">
  <select id="hoFP"><option value="">Todas las personas</option>${N.map(n=>`<option ${HO.per===n?"selected":""}>${esc(n)}</option>`).join("")}</select></div>
  <div class="opc hotip"><button class="fchip ${!HO.tipo?"on":"off"}" data-hft="">Todo</button>${T.map(t=>`<button class="fchip ${HO.tipo===t.id?"on":"off"}" data-hft="${esc(t.id)}">${esc(t.ico+" "+t.nombre)}</button>`).join("")}</div>`}
function vLineaHo(){const hoy=hoyISO(),L=filtrosHo(visiblesHo()).filter(x=>x.hecho||(x.fecha&&x.fecha<=hoy)).sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||"")||(b.hora||"").localeCompare(a.hora||""));
  const md=hoy.slice(5),rec=visiblesHo().filter(x=>x.fecha&&x.fecha.slice(5)===md&&x.fecha<hoy.slice(0,4));
  let h=rec.length?`<div class="card recu"><h2>✨ Un día como hoy en casa</h2>${rec.map(x=>`<div class="small click" data-ho="${esc(x.id)}">Hace ${+hoy.slice(0,4)-+x.fecha.slice(0,4)} año(s): ${icoHo(x)} ${esc(x.titulo)}</div>`).join("")}</div>`:"";
  let mes="";for(const x of L.slice(0,400)){const m=(x.fecha||"").slice(0,7);if(m!==mes){mes=m;h+=`<h3 class="homes">${m?esc(HO_MES[+m.slice(5)-1]+" "+m.slice(0,4)):"Sin fecha"}</h3>`}h+=filaHo(x)}
  return h||`<p class="muted">Todavía no hay nada anotado. Toca «＋ Anotar» o escribe <b>/hogar</b> en cualquier nota.</p>`}
function vProxHo(){const hoy=hoyISO(),V=filtrosHo(visiblesHo()),P=V.filter(x=>!x.hecho).sort((a,b)=>(a.fecha||"9999").localeCompare(b.fecha||"9999")||(a.hora||"").localeCompare(b.hora||""));
  const venc=P.filter(x=>x.fecha&&x.fecha<hoy),pr0=P.filter(x=>x.fecha&&x.fecha>=hoy),sin=P.filter(x=>!x.fecha);
  const spl=typeof separarLejosHo==="function"?separarLejosHo(pr0,hoy):{cerca:pr0,lejos:[]},pr=spl.cerca;
  // actividades periódicas: cuándo se hizo por última vez y si ya toca
  const toca=[];for(const a of actsHo()){if(!a.rep)continue;if(V.some(x=>x.act===a.id&&!x.hecho))continue;const ult=V.filter(x=>x.act===a.id&&x.hecho&&x.fecha).sort((p,q)=>q.fecha.localeCompare(p.fecha))[0];if(!ult)continue;
    const sig=sumaRep(ult.fecha,a.rep);if(sig<=masDias(hoy,7))toca.push({a,ult,sig,dias:Math.round((dDe(hoy)-dDe(ult.fecha))/864e5)})}
  const sec=(t,L)=>L.length?`<h3>${t} <span class="small muted">${L.length}</span></h3>${L.map(filaHo).join("")}`:"";
  return(toca.length?`<div class="card"><h3>🔁 Ya toca</h3>${toca.map(o=>`<div class="ih hotoca"><span>${esc(o.a.ico)} <b>${esc(o.a.nombre)}</b> <span class="small muted">· hace ${o.dias} días (${esc(repTxt(o.a.rep))})</span></span><span class="sp"></span><button class="b s" data-hprog="${esc(o.a.id)}">＋ Programar</button><button class="b s" data-hya="${esc(o.a.id)}">✔ Hecho hoy</button></div>`).join("")}</div>`:"")
    +sec("⚠️ Vencidos",venc)+sec("📅 Próximos",pr)+sec("📋 Algún día",sin)+(typeof masAdelanteHo==="function"?masAdelanteHo(spl.lejos,filaHo):"")||`<p class="muted">No hay pendientes. 🎉</p>`}
function vComprasHo(){const C=(S.compras||[]).filter(x=>!x.priv||x.por===(S.pareja&&S.pareja.yo)||!S.pareja),pend=C.filter(x=>!x.ok),ok=C.filter(x=>x.ok);
  const fila=x=>`<div class="ih hoc ${x.ok?"hecha":""}"><input type="checkbox" data-hcok="${esc(x.id)}" ${x.ok?"checked":""}><span class="click" data-hced="${esc(x.id)}">${esc(x.t)}${x.cant?` <span class="muted">· ${esc(x.cant)}</span>`:""}</span>${x.priv?" 🔒":""}<span class="sp"></span>${x.quien&&parHo()?`<span class="small muted">${esc(x.quien)}</span>`:""}<button class="b s" data-hcx="${esc(x.id)}" title="Quitar">✕</button></div>`;
  return`<div class="card"><h2>🛒 Lista de compras ${parHo()?`<span class="small muted">compartida con ${esc(otroHo())}</span>`:""}</h2>
    <div class="filters"><input id="hcN" placeholder="Agregar: leche, huevos, pan (separa con comas)" style="flex:1"><button class="b p" id="hcA">＋</button></div>
    ${pend.map(fila).join("")||'<p class="small muted">La lista está vacía.</p>'}
    ${ok.length?`<h3 class="small muted">En el carrito (${ok.length})</h3>${ok.map(fila).join("")}<div class="filters"><button class="b p" id="hcFin">✔ Compra hecha</button><span class="small muted">Pasa lo marcado a la bitácora como 🛒 de hoy.</span></div>`:""}</div>`}
function vConfigHo(){const O=new Set(S.hogarOcultos||[]),T=tiposHo(true);
  return`<div class="card"><h2>⚙️ Tipos y actividades</h2><p class="small">Lo que agregues aquí lo verán los dos. Lo que <b>desmarques</b> se oculta <b>solo para ti</b>${parHo()?` (${esc(otroHo())} lo sigue viendo, y ella decide lo suyo en su Memphis)`:""}.</p>
   ${T.map(t=>`<div class="hocfg"><div class="ih"><label><input type="checkbox" data-hvis="${esc(t.id)}" ${O.has(t.id)?"":"checked"}> <b>${esc(t.ico+" "+t.nombre)}</b></label><span class="sp"></span><button class="b s" data-hked="${esc(t.id)}">✏️</button><button class="b s" data-hknew="${esc(t.id)}">＋ Actividad</button></div>
     <div class="opc">${actsHo(t.id,true).map(a=>`<label class="fchip ${O.has(a.id)||O.has(t.id)?"off":"on"}" title="${esc([a.subs.length?a.subs.length+" subactividades":"",repTxt(a.rep)].filter(Boolean).join(" · "))}"><input type="checkbox" data-hvis="${esc(a.id)}" ${O.has(a.id)?"":"checked"} hidden>${esc(a.ico+" "+a.nombre)}</label><button class="b s hoed" data-hked="${esc(a.id)}" title="Editar">✏️</button>`).join("")}</div></div>`).join("")}
   <div class="filters"><button class="b" id="hkTipo">＋ Nuevo tipo</button>${(S.diario||[]).some(e=>/#\[?(casa|hogar|reparaciones|aseo)\b/i.test(e.texto||"")&&!e.hogarId)?`<button class="b" id="hkTraer">📥 Traer del Diario lo marcado #Casa, #Hogar, #Reparaciones o #Aseo</button>`:""}</div></div>`}
function editarCatHo(id,tipo){const x0=id?catHo(id):null,esTipo=x0?!x0.tipo:!tipo;const x=x0?structuredClone(x0):normHk({id:(tipo?"a_":"t_")+uid(),tipo:tipo||"",nombre:"",ico:tipo?"":"🏡",creado:new Date().toISOString()});
  dlg(esTipo?(x0?"Editar tipo":"Nuevo tipo"):(x0?"Editar actividad":"Nueva actividad"),`<div class="grid2"><label>Ícono<input id="hkI" value="${esc(x.ico)}" maxlength="4" style="width:70px"></label><label>Nombre<input id="hkN" value="${esc(x.nombre)}"></label></div>
    ${esTipo?"":`<label>Tipo<select id="hkT">${tiposHo(true).map(t=>`<option value="${esc(t.id)}" ${x.tipo===t.id?"selected":""}>${esc(t.ico+" "+t.nombre)}</option>`).join("")}</select></label>
    <label>Subactividades de siempre <span class="small muted">(una por línea)</span><textarea id="hkS" rows="3">${esc(x.subs.join("\n"))}</textarea></label>
    <label>Se repite<span class="filters" style="margin:0"><select id="hkRN" style="width:auto">${["",1,2,3,4,6,12].map(n=>`<option value="${n}" ${x.rep&&x.rep.n===n?"selected":""}>${n===""?"No":"cada "+n}</option>`).join("")}</select><select id="hkRU" style="width:auto">${Object.entries(HO_U).map(([k,v])=>`<option value="${k}" ${x.rep&&x.rep.u===k?"selected":""}>${v[1]}</option>`).join("")}</select></span></label>`}
    <p class="small muted">${parHo()?"Los cambios se comparten con "+esc(otroHo())+".":""}</p>`,
    [...(x0?[["🗑 Quitar para los dos","",()=>{if(!confirm("¿Quitarlo del catálogo para los dos? Lo ya anotado no se borra."))return;x0.borr=true;tocaHo(x0);changed();cerrar();render()}]]:[]),["Cancelar","",cerrar],["Guardar","p",()=>{const n=$("#hkN").value.trim();if(!n)return;
      Object.assign(x,{nombre:n,ico:$("#hkI").value.trim()||(esTipo?"🏡":"•")});if(!esTipo){x.tipo=$("#hkT").value;x.subs=$("#hkS").value.split("\n").map(s=>s.trim()).filter(Boolean);x.rep=$("#hkRN").value?{n:+$("#hkRN").value,u:$("#hkRU").value}:null}
      tocaHo(x);if(x0)Object.assign(x0,normHk(x));else S.hogarCat.push(normHk(x));changed();cerrar();render()}]])}
function traerDiarioHo(){const L=(S.diario||[]).filter(e=>/#\[?(casa|hogar|reparaciones|aseo)\b/i.test(e.texto||"")&&!e.hogarId&&!e.priv);if(!L.length)return;
  if(!confirm(`¿Copiar ${L.length} nota(s) del Diario a Hogar${parHo()?" (las verá "+otroHo()+")":""}? Tus notas del Diario quedan igual.`))return;const ah=new Date().toISOString();
  for(const e of L){const tx=String(e.texto||""),tipo=/#\[?reparaciones/i.test(tx)?"t_arreglos":/#\[?aseo/i.test(tx)?"t_aseo":"t_otro";
    const x=normHo({titulo:e.titulo||tx.replace(/#\[[^\]]*\]|#\w+/g,"").trim().split("\n")[0].slice(0,120),nota:tx.replace(/#\[(casa|hogar|reparaciones|aseo|capacities)\]/gi,"").trim(),tipo,fecha:e.fecha,hora:e.hora||"",hecho:true,adjuntos:(e.adjuntos||[]).slice(),creado:ah,quien:yoHo()});
    tocaHo(x);S.hogar.push(x);e.hogarId=x.id;e.editado=ah}changed();render();aviso(`🏡 ${L.length} notas copiadas a Hogar`)}
function vHogar(){const v=$("#view");document.querySelectorAll("#tabsH button").forEach(b=>b.classList.toggle("on",b.dataset.th===HO.vista));
  const nc=(S.compras||[]).filter(x=>!x.ok).length,np=visiblesHo().filter(x=>!x.hecho&&x.fecha&&x.fecha<=hoyISO()).length;
  const b=$("#tabsH [data-th=compras]");if(b)b.textContent="🛒 Compras"+(nc?" ("+nc+")":"");const b2=$("#tabsH [data-th=prox]");if(b2)b2.textContent="📌 Próximo"+(np?" ("+np+")":"");
  const cab=`<div class="filters hocab"><button class="b p" id="hoNuevo">＋ Anotar</button>${parHo()?`<span class="small muted">🤝 Compartido con ${esc(otroHo())}</span>`:`<span class="small muted">Para compartirlo, empareja con tu pareja en Ajustes › 🤝</span>`}</div>`;
  if(HO.vista==="esp"&&typeof vEspacios==="function"){v.innerHTML=vEspacios();bindEspacios();return}
  if(HO.vista==="casa"&&typeof vCasa==="function"){v.innerHTML=vCasa();bindCasa();return}
  v.innerHTML=cab+(HO.vista==="compras"?vComprasHo():HO.vista==="cfg"?vConfigHo():barraFiltrosHo()+(HO.vista==="prox"?vProxHo():vLineaHo()));bindHogar()}
function bindHogar(){const v=$("#view");$("#hoNuevo").onclick=()=>editarHo(null,HO.vista==="prox"?{hecho:false,fecha:""}:{});
  v.querySelectorAll("[data-ho]").forEach(el=>el.onclick=ev=>{if(ev.target.closest("input,button,a,img"))return;editarHo(el.dataset.ho)});
  v.querySelectorAll("[data-hok]").forEach(c=>c.onchange=()=>{const x=S.hogar.find(y=>y.id===c.dataset.hok);if(!x)return;marcarHechoHo(x,c.checked);changed();render()});
  const q=$("#hoQ");if(q)q.oninput=()=>{HO.q=q.value;clearTimeout(HO.tq);HO.tq=setTimeout(()=>{render();const n=$("#hoQ");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  const fp=$("#hoFP");if(fp)fp.onchange=()=>{HO.per=fp.value;render()};v.querySelectorAll("[data-hft]").forEach(b=>b.onclick=()=>{HO.tipo=b.dataset.hft;render()});
  v.querySelectorAll("[data-hprog]").forEach(b=>b.onclick=()=>{const a=catHo(b.dataset.hprog);editarHo(null,{act:a.id,tipo:a.tipo,titulo:a.nombre,hecho:false,fecha:hoyISO(),rep:a.rep,subs:a.subs.map(t=>({t}))})});
  v.querySelectorAll("[data-hya]").forEach(b=>b.onclick=()=>{const a=catHo(b.dataset.hya),x=normHo({act:a.id,tipo:a.tipo,titulo:a.nombre,fecha:hoyISO(),hecho:false,rep:a.rep,creado:new Date().toISOString()});tocaHo(x);S.hogar.push(x);marcarHechoHo(x,true);changed();render()});
  // compras
  const add=()=>{const n=$("#hcN");const L=n.value.split(/[,\n]/).map(s=>s.trim()).filter(Boolean);if(!L.length)return;const ah=new Date().toISOString();for(const t of L){const m=t.match(/^(.*?)\s+[x×]\s*(\d+\S*)$/i)||t.match(/^(\d+\S*)\s+(.+)$/);
      const it=normHc(m?(/^\d/.test(m[1])?{t:m[2],cant:m[1]}:{t:m[1],cant:m[2]}):{t});it.creado=ah;tocaHo(it);S.compras.push(it)}n.value="";changed();render();const nn=$("#hcN");if(nn)nn.focus()};
  if($("#hcA")){$("#hcA").onclick=add;$("#hcN").onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();add()}}}
  v.querySelectorAll("[data-hcok]").forEach(c=>c.onchange=()=>{const x=S.compras.find(y=>y.id===c.dataset.hcok);if(x){x.ok=c.checked;tocaHo(x);changed();render()}});
  v.querySelectorAll("[data-hcx]").forEach(b=>b.onclick=()=>{const i=S.compras.findIndex(y=>y.id===b.dataset.hcx);if(i<0)return;const c=S.compras[i];S.compras.splice(i,1);(S.eliminados=S.eliminados||[]).push({id:c.id,fecha:new Date().toISOString()});changed();render();deshacer("Quitado de la lista",()=>{S.compras.push({...c,id:uid(),editado:new Date().toISOString()});changed();render()})});
  v.querySelectorAll("[data-hced]").forEach(s=>s.onclick=()=>{const x=S.compras.find(y=>y.id===s.dataset.hced);if(!x)return;const t=prompt("Producto (y cantidad después de una coma):",x.t+(x.cant?", "+x.cant:""));if(t==null)return;const [a,...b]=t.split(",");x.t=a.trim()||x.t;x.cant=b.join(",").trim();tocaHo(x);changed();render()});
  if($("#hcFin"))$("#hcFin").onclick=()=>{const K=S.compras.filter(x=>x.ok);if(!K.length)return;const ah=new Date().toISOString(),y=normHo({act:"a_mercado",tipo:"t_compras",titulo:"Compras",nota:K.map(x=>"• "+x.t+(x.cant?" ("+x.cant+")":"")).join("\n"),fecha:hoyISO(),hecho:true,creado:ah,quien:yoHo()});
    tocaHo(y);S.hogar.push(y);const ids=new Set(K.map(x=>x.id));S.compras=S.compras.filter(x=>!ids.has(x.id));for(const id of ids)(S.eliminados=S.eliminados||[]).push({id,fecha:ah});changed();render();editarHo(y.id)};
  // configuración
  v.querySelectorAll("[data-hvis]").forEach(c=>c.onchange=()=>{const O=new Set(S.hogarOcultos||[]);if(c.checked)O.delete(c.dataset.hvis);else O.add(c.dataset.hvis);S.hogarOcultos=[...O];changed();render()});
  v.querySelectorAll("[data-hked]").forEach(b=>b.onclick=()=>editarCatHo(b.dataset.hked));v.querySelectorAll("[data-hknew]").forEach(b=>b.onclick=()=>editarCatHo(null,b.dataset.hknew));
  if($("#hkTipo"))$("#hkTipo").onclick=()=>editarCatHo(null,"");if($("#hkTraer"))$("#hkTraer").onclick=traerDiarioHo;
  if(typeof llenarMedia==="function")llenarMedia(v);v.querySelectorAll("[data-ver]").forEach(i=>i.onclick=ev=>{ev.stopPropagation();const a=buscaEntradaAdj(i.dataset.ver);if(a&&typeof abrirAdj==="function")abrirAdj(a)})}
// ---------------------------------------------------------------- compartir con la pareja (/pareja/<id>/hogar.json, cifrado)
async function hoCifrar(o){const k=await llavePar(),iv=crypto.getRandomValues(new Uint8Array(12));return JSON.stringify({v:1,iv:u8b64(iv),ct:u8b64(new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(S.pareja.pid+"|hogar")},k,enc.encode(JSON.stringify(o)))))})}
async function hoDescifrar(t){const o=JSON.parse(t),k=await llavePar();return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64u8(o.iv),additionalData:enc.encode(S.pareja.pid+"|hogar")},k,b64u8(o.ct))))}
const HO_LIS={hogar:normHo,compras:normHc,hogarCat:normHk};
async function syncHogar(){const P=S.pareja;if(!P||P.estado!=="activo")return false;P.ho=P.ho||{vistos:{}};const V=P.ho.vistos;for(const k in HO_LIS)V[k]=V[k]||{};
  const ruta=`/pareja/${P.pid}/hogar.json`,yo=P.yo;let cambio=false;const marca=x=>String(x.editado||x.creado||"");
  for(let intento=0;intento<3;intento++){let R={},rev=null;const meta=await dbxMeta(ruta);if(meta){const d=await dbxDown(ruta);if(d){R=await hoDescifrar(dec.decode(d.bytes));rev=d.rev||meta.rev}}
    const ahora=new Date().toISOString(),out={};
    for(const [k,norm] of Object.entries(HO_LIS)){S[k]=S[k]||[];const RL=(R[k]&&R[k].items)||[],RB=(R[k]&&R[k].borr)||[],borr=new Map(RB.map(b=>[b.id,b])),vis=V[k];
      for(const [id,b] of borr){if(b.por===yo||b.ret)continue;const i=S[k].findIndex(x=>x.id===id);if(i>=0&&marca(S[k][i])<=b.t&&!S[k][i].priv){S[k].splice(i,1);(S.eliminados=S.eliminados||[]).push({id,fecha:ahora});cambio=true}delete vis[id]}
      for(const r0 of RL){const r=norm(r0);const b=borr.get(r.id);if(b&&!b.ret&&b.t>=marca(r))continue;const i=S[k].findIndex(x=>x.id===r.id);
        if(i<0){if(r.id in vis&&marca(r)<=vis[r.id])continue;S[k].push(r);vis[r.id]=marca(r);cambio=true;continue}
        if(S[k][i].priv)continue;if(k==="espItems"){const vp={...(S[k][i].vistoPor||{}),...(r.vistoPor||{})};if(JSON.stringify(vp)!==JSON.stringify(S[k][i].vistoPor||{})&&marca(r)<=marca(S[k][i])){S[k][i].vistoPor=vp;cambio=true}r.vistoPor={...vp}}
        if(marca(r)>marca(S[k][i])){S[k][i]=r;vis[r.id]=marca(r);cambio=true}}
      for(const id of Object.keys(vis))if(!S[k].some(x=>x.id===id)){if(!borr.has(id))RB.push({id,t:ahora,por:yo});delete vis[id]}
      const o={items:[],borr:RB.filter(b=>b.t>new Date(Date.now()-365*864e5).toISOString()).slice(-5000)};
      for(const x of S[k]){if(x.priv||(k==="espItems"&&typeof espDe==="function"&&(espDe(x.espacio)||{}).priv)){if(x.id in vis){o.borr.push({id:x.id,t:ahora,por:yo,ret:true});delete vis[x.id]}continue}if(k==="hogarCat"&&marca(x)===HO_T0)continue;const {_par,...lim}=x;o.items.push(lim);vis[x.id]=marca(x)}
      const vivo=new Map(o.items.map(x=>[x.id,marca(x)]));o.borr=o.borr.filter(b=>{const t=vivo.get(b.id);return t==null||t<=b.t});out[k]=o}
    const firma=o=>JSON.stringify(Object.keys(HO_LIS).map(k=>[((o[k]||{}).items||[]).map(x=>x.id+marca(x)).sort(),((o[k]||{}).borr||[]).length]));
    if(meta&&firma(R)===firma(out))break;
    try{await dbxUp(ruta,await hoCifrar(out),rev?{".tag":"update",update:rev}:{".tag":"add"});break}catch(e){if(e.message==="DBX_409"&&intento<2)continue;throw e}}
  await subirAdjHo();if(cambio){changed();if(MOD==="hog"&&!document.querySelector("dialog[open]"))render()}return cambio}
async function subirAdjHo(){const P=S.pareja;if(!P||typeof bytesAdj!=="function")return;P.com=P.com||{rev:"",vistos:{}};P.com.adj=P.com.adj||{};let n=0;
  for(const x of [...(S.hogar||[]),...(S.espItems||[]),...(S.inventario||[]),...(S.documentos||[]),...(S.bodega||[])]){if(x.priv)continue;for(const a of x.adjuntos||[]){if(!a.sha||a.tipo==="enlace"||P.com.adj[a.sha]||n>=15)continue;
    try{const p=await bytesAdj(a,{silencio:true}),kp=await llavePar(),iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode("padj|"+a.sha)},kp,p)),buf=new Uint8Array(12+ct.length);buf.set(iv);buf.set(ct,12);
      await dbxUp(`/pareja/${P.pid}/adj/${a.sha}.fmp`,buf,{".tag":"overwrite"});P.com.adj[a.sha]=1;n++}catch(e){}}}if(n)changed()}
// ---------------------------------------------------------------- enganches
window.addEventListener("load",()=>{
  if(typeof MODS_OPC!=="undefined"&&!MODS_OPC.some(m=>m[0]==="hog"))MODS_OPC.push(["hog","🏡 Hogar"]);if(typeof MODK!=="undefined"&&!MODK.includes("hog"))MODK.push("hog");
  const mods=$("#mods");if(mods&&!mods.querySelector('[data-mod="hog"]')){const b=mods.querySelector('[data-mod="bib"]');const h='<button data-mod="hog">🏡 Hogar</button>';if(b)b.insertAdjacentHTML("afterend",h);else mods.insertAdjacentHTML("beforeend",h)}
  const ref=$("#tabsB");if(ref&&!$("#tabsH"))ref.insertAdjacentHTML("afterend",'<nav id="tabsH" hidden><button data-th="linea" class="on">🕒 Línea de tiempo</button><button data-th="prox">📌 Próximo</button><button data-th="compras">🛒 Compras</button><button data-th="esp">📂 Espacios</button><button data-th="casa">🧰 Casa</button><button data-th="cfg">⚙️ Actividades</button></nav>');
  $("#tabsH").onclick=ev=>{const b=ev.target.closest("button");if(!b)return;HO.vista=b.dataset.th;render()};
  const im=window.irModulo;if(typeof im==="function")window.irModulo=function(m){const r=im.apply(this,arguments);const t=$("#tabsH");if(t)t.hidden=m!=="hog";return r};
  const rn=window.render;render=function(){if(typeof MOD!=="undefined"&&MOD==="hog"&&S){document.body.dataset.mod="hog";const t=$("#tabsH");if(t)t.hidden=false;["tabs","tabsD","tabsS","tabsB","tabsC","tabsP"].forEach(k=>{const n=$("#"+k);if(n)n.hidden=true});vHogar();return}return rn.apply(this,arguments)};
  try{if(localStorage.getItem("memphisMod")==="hog")MOD="hog"}catch(e){}
  // sincronización con la pareja
  if(typeof syncPar==="function"){const sp=syncPar;syncPar=async function(forzar){await sp(forzar);const P=S&&S.pareja;if(!P||P.estado!=="activo"||PAR.ocupadoH||navigator.onLine===false)return;if(!forzar&&Date.now()-(PAR.ultH||0)<90e3)return;PAR.ocupadoH=true;PAR.ultH=Date.now();
    try{await syncHogar();if(typeof okPar==="function")okPar("hogar")}catch(e){if(typeof errPar==="function")errPar("hogar",e)}finally{PAR.ocupadoH=false}}}
  // agenda del Diario
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(desde,hasta){const L=ir.apply(this,arguments);if(S&&TD.filtros.hogar!==false){for(const x of visiblesHo())if(x.fecha&&x.fecha<=hasta&&(x.fechaFin&&x.fechaFin>x.fecha?x.fechaFin:x.fecha)>=desde)L.push({k:"ho",fecha:x.fecha,hora:x.hora||"",h:x});L.sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.hora||"").localeCompare(b.hora||""))}return L};
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){if(x&&x.k==="ho"){const h=x.h;return`<div class="it hoag ${h.hecho?"hecha":""}" data-hoag="${esc(h.id)}"><div class="ih">${h.hora?`<span class="hr2">${esc(h.hora)}</span>`:""}<b class="click">${icoHo(h)} ${esc(h.titulo)}</b><span class="sp"></span><span class="chip">🏡 Hogar</span></div>${h.resp.length?`<div class="small muted">👤 ${esc(h.resp.join(", "))}</div>`:""}</div>`}return ti.apply(this,arguments)};
  const bd=window.bindDiario;if(typeof bd==="function")window.bindDiario=function(){const r=bd.apply(this,arguments);document.querySelectorAll("#view [data-hoag]").forEach(el=>el.onclick=ev=>{ev.stopPropagation();editarHo(el.dataset.hoag)});return r};
  // avisos por Telegram
  const la=window.listaAvisos;if(typeof la==="function")window.listaAvisos=function(){const out=la.apply(this,arguments);try{const yo=yoHo(),disc=S.avisos&&S.avisos.discreto,lim=Date.now()+8*864e5;
    for(const x of visiblesHo()){if(x.hecho||!x.fecha||x.avisoMin<0)continue;if(x.avisar.length&&!x.avisar.includes(yo))continue;const t=new Date(x.fecha+"T"+(x.hora||"08:00")+":00").getTime()-x.avisoMin*60000;if(t<Date.now()-36e5||t>lim)continue;
      out.push({id:("ho"+x.id).replace(/[^\w-]/g,"_").slice(0,80),t,txt:disc?"🏡 Tienes algo de la casa.":`🏡 ${x.titulo}${x.hora?" — "+x.hora:""}${x.resp.length?" · "+x.resp.join(", "):""}${x.subs.length?"\n"+x.subs.filter(s=>!s.ok).map(s=>"☐ "+s.t).join("\n"):""}`})}}catch(e){}return out};
  // /hogar en cualquier nota
  const is=window.itemsSlash;if(typeof is==="function")window.itemsSlash=function(q){const r=is.apply(this,arguments);const n=normK(q||"");if(n&&!("hogar".startsWith(n)||"casa".startsWith(n)||"compras".startsWith(n)))return r;
    return[...r,{g:"Hogar",ico:"🏡",t:"Anotar en Hogar",sub:"/hogar",cmd:["hogar","🏡","Anotar en Hogar","","hogar"]},{g:"Hogar",ico:"🛒",t:"Lista de compras",sub:"/compras",cmd:["compras","🛒","Lista de compras","","compras"]}]};
  const ea=window.elegirAt;if(typeof ea==="function")window.elegirAt=function(i){const x=AT.items[i];if(x&&x.cmd&&(x.cmd[4]==="hogar"||x.cmd[4]==="compras")){const el=AT.el;if(typeof reemplazarToken==="function")reemplazarToken(el,"");if(typeof cerrarAt==="function")cerrarAt();
      if(x.cmd[4]==="compras"){HO.vista="compras";if(document.querySelector("dialog[open]"))cerrar();irModulo("hog")}else{const txt=String(el.value||"").trim();editarHo(null,{titulo:txt.split("\n")[0].slice(0,200),nota:txt.split("\n").slice(1).join("\n")})}return}return ea.apply(this,arguments)};
  // «hogar: …» o «🛒 …» por Telegram o la captura rápida
  if(typeof aBandeja==="function"){const ab=aBandeja;aBandeja=async function(o){const t=String(o&&o.texto||"").trim(),m=t.match(/^(?:hogar|casa|🏡)\s*[:：-]\s*([\s\S]+)$/i),c=t.match(/^(?:🛒|compras?|comprar)\s*[:：-]?\s+([\s\S]+)$/i);
    if(S&&(m||c)){const ah=new Date().toISOString();if(c){const L=c[1].split(/[,\n]/).map(s=>s.trim()).filter(Boolean);for(const p of L){const it=normHc({t:p,creado:ah});tocaHo(it);S.compras.push(it)}changed();aviso(`🛒 ${L.length} a la lista de compras`);return{id:"hc",hogar:true}}
      const body=m[1].trim(),x=normHo({titulo:body.split("\n")[0].slice(0,200),nota:body.split("\n").slice(1).join("\n"),tipo:/destap|arregl|daño|dañ[oó]|pint|técnico|gotera|lavadora|nevera/i.test(body)?"t_arreglos":/limpi|aseo|lav[eaó]/i.test(body)?"t_aseo":/compr|mercado/i.test(body)?"t_compras":"t_otro",fecha:(o.fecha||ah).slice(0,10),hecho:true,creado:ah});tocaHo(x);S.hogar.push(x);changed();aviso("🏡 Anotado en Hogar");return{id:x.id,hogar:true}}
    return ab.apply(this,arguments)}}
  // Diario: pasar una nota a Hogar (menú del clic derecho)
  if(typeof accionesD==="function"){const ad=accionesD;accionesD=function(e){const A=ad.apply(this,arguments);if(e&&!e.hogarId){const i=A.findIndex(it=>it==="—");A.splice(i<0?A.length:i,0,["🏡","Copiar a Hogar",()=>{const x=normHo({titulo:e.titulo||String(e.texto||"").split("\n")[0].slice(0,120),nota:e.texto||"",fecha:e.fecha,hora:e.hora||"",hecho:true,adjuntos:(e.adjuntos||[]).slice(),creado:new Date().toISOString()});tocaHo(x);S.hogar.push(x);e.hogarId=x.id;e.editado=x.editado;changed();editarHo(x.id)}])}return A}}
});
// Inicio: tarjeta de la casa
window.addEventListener("load",()=>{const vi=window.vInicio;if(typeof vi!=="function")return;window.vInicio=function(){const r=vi.apply(this,arguments);try{if(!S||$("#hoIni"))return r;const hoy=hoyISO(),P=visiblesHo().filter(x=>!x.hecho&&x.fecha&&x.fecha<=masDias(hoy,2)).sort((a,b)=>a.fecha.localeCompare(b.fecha)),nc=(S.compras||[]).filter(x=>!x.ok).length;
  if(!P.length&&!nc)return r;const v=$("#view");if(!v)return r;const d=document.createElement("div");d.innerHTML=`<div class="card rsm" id="hoIni"><div class="ih click" data-hoir="prox"><b>🏡 Hogar</b><span class="sp"></span><span class="small muted">${P.length?P.length+" por hacer":""}${nc?" · 🛒 "+nc+" en la lista":""}</span></div>
    ${P.slice(0,4).map(x=>`<div class="small click" data-hoed="${esc(x.id)}">${x.fecha<hoy&&x.estado!=="curso"?'<b class="neg">vencido</b> ':""}${esc(fechaCorta(x.fecha))} · ${icoHo(x)} ${esc(x.titulo)}</div>`).join("")}</div>`;
  const c=d.firstElementChild,ref=v.querySelector(".card.rsm");if(ref)ref.before(c);else v.appendChild(c);
  c.querySelector("[data-hoir]").onclick=()=>{HO.vista=nc&&!P.length?"compras":"prox";irModulo("hog")};c.querySelectorAll("[data-hoed]").forEach(s=>s.onclick=()=>editarHo(s.dataset.hoed))}catch(e){}return r}});
