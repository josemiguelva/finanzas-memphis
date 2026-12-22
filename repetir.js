"use strict";
// =====================================================================================================
// Memphis · 🔁 TAREAS QUE SE REPITEN. Escribe la tarea como hablas: «- [ ] sacar la basura cada lunes», «- [ ] pagar el
// arriendo el 5 de cada mes», «- [ ] regar las matas cada 3 días», «- [ ] backup cada semana». Al marcarla hecha
// (desde donde sea: Agenda, Notas, Tareas, la notificación…) vuelve a quedar pendiente con la fecha de la próxima vez.
// =====================================================================================================
const DSEM={domingo:0,lunes:1,martes:2,miercoles:3,"miércoles":3,jueves:4,viernes:5,sabado:6,"sábado":6};
const RE_REP=/\b(?:cada|todos los|todas las)\s+(?:(\d{1,2})\s+)?(d[ií]as?|semanas?|mes(?:es)?|años?|lunes|martes|mi[ée]rcoles|jueves|viernes|s[áa]bados?|domingos?)\b|\bel\s+(\d{1,2})\s+de\s+cada\s+mes\b|\b(diario|semanal|mensual|anual)(?:mente)?\b/i;
function reglaRep(t){const m=String(t||"").match(RE_REP);if(!m)return null;
  if(m[3])return{tipo:"diaMes",n:+m[3]};if(m[4]){const k=m[4].toLowerCase();return{tipo:k.startsWith("diar")?"d":k.startsWith("sem")?"s":k.startsWith("men")?"m":"a",n:1}}
  const n=+(m[1]||1),u0=m[2].toLowerCase(),u=/^(lunes|martes|mi[ée]rcoles|jueves|viernes)$/.test(u0)?u0:u0.replace(/s$/,"").replace("í","i");
  if(u==="dia")return{tipo:"d",n};if(u==="semana")return{tipo:"s",n};if(u==="mes"||u==="mese")return{tipo:"m",n};if(u==="año"||u==="ano")return{tipo:"a",n};
  const w=DSEM[u.normalize("NFD").replace(/[\u0300-\u036f]/g,"")]??DSEM[u];return w==null?null:{tipo:"sem",w}}
const sumaMes=(f,n,dia)=>{const [y,m]=f.split("-").map(Number),d=new Date(y,m-1+n,1),ult=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(Math.min(dia||+f.slice(8),ult)).padStart(2,"0")}`};
// próxima fecha estrictamente después de hoy (y de la fecha que tenía)
function proximaRep(r,venc){const hoy=hoyISO();let f=venc&&venc>hoy?venc:hoy;const avanza=x=>r.tipo==="d"?masDias(x,r.n):r.tipo==="s"?masDias(x,7*r.n):r.tipo==="m"?sumaMes(x,r.n):r.tipo==="a"?sumaMes(x,12*r.n):x;
  if(r.tipo==="sem"){let x=masDias(f,1);while(new Date(x+"T12:00").getDay()!==r.w)x=masDias(x,1);return x}
  if(r.tipo==="diaMes"){let x=sumaMes(f.slice(0,8)+"01",0,r.n);while(x<=f)x=sumaMes(x,1,r.n);return x}
  let x=venc||hoy;do{x=avanza(x)}while(x<=hoy);return x}
// fecha escrita como d/m (o d/m/aaaa) dentro del texto
function fechaDM(t){const m=String(t||"").match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);if(!m)return"";let y=m[3]?(m[3].length===2?"20"+m[3]:m[3]):hoyISO().slice(0,4);const f=`${y}-${String(+m[2]).padStart(2,"0")}-${String(+m[1]).padStart(2,"0")}`;return isNaN(new Date(f+"T12:00"))?"":f}
const dmTxt=f=>{const [y,m,d]=f.split("-");return`${+d}/${+m}${y!==hoyISO().slice(0,4)?"/"+y:""}`};
// toma una línea «- [x] …» con repetición y la deja «- [ ] …» con la fecha nueva
function reprogramarLinea(l){const m=l.match(RE_TAREA);if(!m||m[2]===" ")return null;const r=reglaRep(m[4]);if(!r)return null;const f=proximaRep(r,fechaDM(m[4]));
  let t=m[4].replace(/\s*\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/,"").replace(/\s*\(hecha [^)]*\)/,"").replace(/\s+$/,"");
  return{linea:m[1]+" "+m[3]+t+" "+dmTxt(f),f}}
let REP_EN=false;
const RE_HECHA_REP=/^\s*[-*]\s+\[[xX]\]\s.*(?:\bcada\b|todos los|todas las|diari|semanal|mensual|anual)/im;
function revisarRepetidas(){if(REP_EN||!S)return 0;if(![...(S.diario||[]),...(S.biblio||[]),...(S.salud||[])].some(o=>o.texto&&RE_HECHA_REP.test(o.texto)))return 0;REP_EN=true;let n=0,ult="";try{const T=typeof todasTareas==="function"?todasTareas():[];
  for(const t of T){if(!t.hecha||!RE_REP.test(t.texto))continue;const L=String(t.o.texto).split("\n"),r=reprogramarLinea(L[t.linea]);if(!r)continue;L[t.linea]=r.linea;t.o.texto=L.join("\n");t.o.editado=new Date().toISOString();n++;ult=r.f;
    if(typeof NU!=="undefined"&&NU.id===t.o.id&&$("#nuX")){$("#nuX").value=t.o.texto;try{pintarLeerNU()}catch(e){}}}}finally{REP_EN=false}
  if(n)setTimeout(()=>aviso(`🔁 ${n===1?"Tarea repetida":n+" tareas repetidas"}: la próxima vez es el ${fechaCorta(ult)}`),50);return n}
// las casillas de las tarjetas (Agenda, Inicio) marcan la tarea ahí mismo, sin abrir la entrada
document.addEventListener("click",ev=>{const c=ev.target.closest&&ev.target.closest('#view [data-d] input[data-tarea]');if(c)ev.stopPropagation()},true);
document.addEventListener("change",ev=>{const c=ev.target.closest&&ev.target.closest('#view [data-d] input[data-tarea]');if(!c||c.closest("#dlg"))return;const card=c.closest("[data-d]"),e=(S.diario||[]).find(x=>x.id===card.dataset.d);if(!e)return;
  const L=String(e.texto).split("\n"),i=+c.dataset.tarea;if(!RE_TAREA.test(L[i]||""))return;L[i]=L[i].replace(RE_TAREA,(_,a,b,cc,d)=>a+(c.checked?"x":" ")+cc+d);guardarVersion(e,e.titulo,L.join("\n"));changed();if(c.checked&&!RE_REP.test(L[i]))aviso("✔ Hecha");setTimeout(()=>{try{render()}catch(x){}},250)},true);
// «🔁 Repetir…» en el menú de una tarea: escribe la regla en la línea (o la quita)
async function elegirRepeticion(t){const o=t.o||(typeof itemDe==="function"&&(itemDe(t.key)||{}).o);if(!o)return;const L=String(o.texto||"").split("\n"),l=L[t.linea];if(l==null||!RE_TAREA.test(l))return;
  const f=t.fecha||fechaDM(l)||hoyISO(),dS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"][new Date(f+"T12:00").getDay()],dM=+f.slice(8);
  const ops=[["cada día","Cada día"],["cada semana","Cada semana"],["cada "+dS,"Cada "+dS],["cada 2 semanas","Cada 2 semanas"],["el "+dM+" de cada mes","El "+dM+" de cada mes"],["cada mes","Cada mes"],["cada año","Cada año"],["","No repetir"]];
  const ya=(l.match(RE_REP)||[""])[0];
  const v=await ctxDlg("🔁 Repetir la tarea",`<p class="small muted" style="margin-top:0">Al marcarla hecha vuelve a quedar pendiente con la próxima fecha.${ya?` Ahora: <b>${esc(ya)}</b>.`:""}</p><select id="rpS" style="width:100%;margin-bottom:8px">${ops.map(([k,t2],i)=>`<option value="${i}" ${ya&&ya.toLowerCase()===k?"selected":""}>${esc(t2)}</option>`).join("")}</select><label class="iaP">Otra: <input id="rpO" placeholder="cada 3 días, cada 2 meses…" style="flex:1"></label>`,"Guardar");
  if(!v)return;let fr=String(v.rpO||"").trim();if(!fr){const i=+v.rpS;if(!(i>=0&&i<ops.length))return;fr=ops[i][0]}
  if(fr&&!reglaRep(fr)){aviso("No entendí esa repetición. Ejemplos: «cada 3 días», «cada 2 meses», «el 15 de cada mes»");return}
  let n=l.replace(RE_REP,"").replace(/\s{2,}/g," ").replace(/\s+$/,"");if(fr){if(!fechaDM(n))n+=" "+dmTxt(f);n=n.replace(/(\s\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s*$/," "+fr+"$1")}
  L[t.linea]=n;if(typeof guardarVersion==="function")guardarVersion(o,o.titulo,L.join("\n"));else o.texto=L.join("\n");o.editado=new Date().toISOString();changed();render();aviso(fr?"🔁 Se repite "+fr:"Ya no se repite")}
window.addEventListener("load",()=>{
  const aT=window.accionesTk;if(typeof aT==="function")window.accionesTk=function(x,el){const A=aT.apply(this,arguments);try{A.splice(Math.min(2,A.length),0,["🔁",RE_REP.test(x.texto||"")?"Cambiar la repetición…":"Repetir…",()=>elegirRepeticion(x)])}catch(e){}return A};
  // en una tarea que se repite, la fecha que cuenta es la escrita (d/m), no el día de la semana de «cada lunes»
  const tt=window.todasTareas;if(typeof tt==="function")window.todasTareas=function(){const L=tt.apply(this,arguments);for(const t of L){if(!RE_REP.test(t.texto))continue;const f=fechaDM(t.texto);if(f)t.fecha=f;else{const r=reglaRep(t.texto);if(r&&!t.fecha)t.fecha=r.tipo==="sem"||r.tipo==="diaMes"?proximaRep(r,masDias(hoyISO(),-1)):hoyISO()}t.repite=true}return L};
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){const r=ch.apply(this,arguments);try{if(!REP_EN&&revisarRepetidas()){ch.apply(this,arguments);setTimeout(()=>{try{render()}catch(e){}},60)}}catch(e){}return r};
});
