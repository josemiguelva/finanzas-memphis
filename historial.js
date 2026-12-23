"use strict";
// =====================================================================================================
// Memphis · 🕘 HISTORIAL DE BORRADOS: qué se borró, cuándo, desde qué dispositivo y quién (tú o tu pareja),
// con «↩ Restaurar». Cubre todos los módulos (los de siempre usan la Papelera; Hogar, Espacios, Casa… la Papelera 2).
// Se sincroniza entre tus dispositivos: si borras en el PC, en el celular ves que fue el PC.
// =====================================================================================================
const HIS={prev:null,por:"",restaurando:false,dias:90};
const HIS_CORE=["mov","venc","rec","diario","salud","biblio"];
const HIS_OTROS=()=>({hogar:typeof normHo==="function"?normHo:null,espItems:typeof normEi==="function"?normEi:null,espacios:typeof normEs==="function"?normEs:null,inventario:typeof normIn==="function"?normIn:null,documentos:typeof normDo==="function"?normDo:null,platos:typeof normPl==="function"?normPl:null});
const HIS_NOM={mov:"💰 Movimiento",venc:"⏰ Vencimiento",rec:"🔁 Recurrente",diario:"📓 Diario",salud:"🩺 Salud",biblio:"📚 Biblioteca",hogar:"🏡 Hogar",espItems:"📂 Espacio",espacios:"📂 Espacio completo",inventario:"🔌 Equipo",documentos:"📄 Documento",platos:"🍽️ Plato"};
LISTAS_EXTRA.push({k:"historial",base:"_baseHi",hf:x=>x.id,ord:(a,b)=>String(a.t).localeCompare(String(b.t))},{k:"papelera2",base:"_basePa2",hf:x=>x.id,ord:(a,b)=>String(a.fecha).localeCompare(String(b.fecha))});
MIGRAR_EXTRA.push(st=>{const lim=new Date(Date.now()-HIS.dias*864e5).toISOString(),N=HIS_OTROS();
  st.historial=(Array.isArray(st.historial)?st.historial:[]).filter(x=>x&&typeof x==="object"&&x.id&&String(x.t)>=lim).map(x=>({id:String(x.id).slice(0,80),t:String(x.t).slice(0,30),acc:x.acc==="restauró"?"restauró":"borró",tipo:String(x.tipo||"").slice(0,20),titulo:String(x.titulo||"").slice(0,160),quien:String(x.quien||"").slice(0,40),disp:String(x.disp||"").slice(0,60),ref:String(x.ref||"").slice(0,120)})).slice(-1500);
  const lim2=new Date(Date.now()-30*864e5).toISOString();
  st.papelera2=(Array.isArray(st.papelera2)?st.papelera2:[]).filter(p=>p&&p.obj&&N[p.tipo]&&String(p.fecha)>=lim2).map(p=>({id:String(p.id||p.tipo+"|"+p.obj.id+"|"+p.fecha).slice(0,120),tipo:p.tipo,fecha:String(p.fecha).slice(0,30),obj:N[p.tipo](p.obj)})).slice(-300)});
const tituloHis=(tipo,o)=>String(tipo==="mov"?`${o.fecha||""} · ${o.estab||o.concepto||o.desc||""} · ${typeof fmt==="function"?fmt(o.valor||0):o.valor}`:o.titulo||o.nombre||o.plato||o.t||(o.texto||"").slice(0,80)||"(sin título)").replace(/\s+/g," ").slice(0,160);
const quienSoy=()=>(typeof miNombreP==="function"&&miNombreP())||((typeof PERFIL!=="undefined"&&PERFIL&&typeof nombrePerfil==="function")?nombrePerfil(PERFIL):"")||"Yo";
const dispSoy=()=>{try{return(typeof miDisp==="function"&&miDisp()&&miDisp().nombre)||""}catch(e){return""}};
function fotoListas(){const F={};for(const k of [...HIS_CORE,...Object.keys(HIS_OTROS())]){const m=new Map();for(const x of S[k]||[])if(x&&x.id)m.set(x.id,x);F[k]=m}return F}
function revisarBorrados(){if(!S||HIS.restaurando)return;const ant=HIS.prev,ahora=fotoListas();HIS.prev=ahora;if(!ant)return;
  const muertos=new Set((S.eliminados||[]).slice(-3000).map(e=>e.id)),yaLog=new Set((S.historial||[]).map(h=>h.ref.split("|")[1])),ah=new Date().toISOString(),N=HIS_OTROS();let n=0;
  for(const [k,m] of Object.entries(ant)){const hoy=ahora[k];for(const [id,o] of m){if(hoy.has(id)||!muertos.has(id)||yaLog.has(id))continue;
      const ref=k+"|"+id+"|"+ah;
      if(HIS_CORE.includes(k)){if(!(S.papelera||[]).some(p=>p.tipo===k&&p.obj&&p.obj.id===id))(S.papelera=S.papelera||[]).push({tipo:k,obj:structuredClone(o),fecha:ah})}
      else if(N[k])(S.papelera2=S.papelera2||[]).push({id:ref,tipo:k,fecha:ah,obj:structuredClone(o)});
      (S.historial=S.historial||[]).push({id:"h"+uid(),t:ah,acc:"borró",tipo:k,titulo:tituloHis(k,o),quien:HIS.por||quienSoy(),disp:HIS.por?"(su Memphis)":dispSoy(),ref});n++}}
  if(n&&S.historial.length>1500)S.historial=S.historial.slice(-1500)}
function restaurarHistorial(h){const [k,id]=h.ref.split("|");HIS.restaurando=true;let ok=false;
  try{if(HIS_CORE.includes(k)){const i=(S.papelera||[]).findIndex(p=>p.tipo===k&&p.obj&&p.obj.id===id);if(i>=0){restaurarDePapelera(i,true);ok=true}}
    else{const i=(S.papelera2||[]).findIndex(p=>p.tipo===k&&p.obj.id===id);if(i>=0){const p=S.papelera2[i],y=structuredClone(p.obj);y.id=uid();y.editado=new Date().toISOString();(S[k]=S[k]||[]).push(y);S.papelera2.splice(i,1);ok=true}}
    if(ok){S.historial.push({id:"h"+uid(),t:new Date().toISOString(),acc:"restauró",tipo:k,titulo:h.titulo,quien:quienSoy(),disp:dispSoy(),ref:h.ref});changed();HIS.prev=fotoListas();aviso("↩ Restaurado: "+h.titulo.slice(0,60));render()}
    else aviso("Ya no está en la papelera (pasaron más de 30 días o ya se restauró)")}finally{HIS.restaurando=false}}
const enPapelera=h=>{const [k,id]=h.ref.split("|");return HIS_CORE.includes(k)?(S.papelera||[]).some(p=>p.tipo===k&&p.obj&&p.obj.id===id):(S.papelera2||[]).some(p=>p.tipo===k&&p.obj.id===id)};
function verHistorial(){const pinta=()=>{const q=normK(($("#hiQ")||{}).value||""),f=($("#hiF")||{}).value||"",L=(S.historial||[]).slice().reverse().filter(h=>(!f||h.acc===f||(f==="otro"&&h.disp!==dispSoy()))&&(!q||normK(h.titulo+" "+h.quien+" "+h.disp+" "+(HIS_NOM[h.tipo]||"")).includes(q)));
    $("#hiL").innerHTML=L.length?L.slice(0,300).map(h=>{const t=new Date(h.t);return`<div class="it hirow"><div class="ih"><span>${h.acc==="borró"?"🗑":"↩"} <b>${esc(h.titulo)}</b></span><span class="sp"></span>${h.acc==="borró"&&enPapelera(h)?`<button class="b s" data-hire="${esc(h.id)}">↩ Restaurar</button>`:""}</div>
      <div class="small muted">${esc(HIS_NOM[h.tipo]||h.tipo)} · ${h.acc} <b>${esc(h.quien)}</b>${h.disp?" desde "+esc(h.disp):""} · ${esc(t.toLocaleDateString("es-CO",{day:"numeric",month:"short"}))} ${esc(t.toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit"}))}${h.disp===dispSoy()?" (este dispositivo)":""}</div></div>`}).join(""):'<p class="muted">Nada en el historial con esos filtros.</p>';
    document.querySelectorAll("[data-hire]").forEach(b=>b.onclick=()=>{const h=S.historial.find(x=>x.id===b.dataset.hire);if(h){restaurarHistorial(h);pinta()}})};
  dlg("🕘 Historial de borrados",`<p class="small">Lo borrado en cualquiera de tus dispositivos (y lo que tu pareja borre de lo compartido) en los últimos ${HIS.dias} días. Se puede restaurar hasta 30 días después.</p>
   <div class="filters"><input id="hiQ" placeholder="🔎 Buscar" style="flex:1"><select id="hiF"><option value="">Todo</option><option value="borró">Borrados</option><option value="restauró">Restaurados</option><option value="otro">Desde otros dispositivos</option></select></div><div id="hiL"></div>`,
   [["🗑 Papelera","",()=>{cerrar();vPapelera()}],["Cerrar","p",cerrar]]);$("#hiQ").oninput=pinta;$("#hiF").onchange=pinta;pinta()}
// aviso cuando llega de otro dispositivo algo borrado
function avisarBorradosRemotos(){if(!S)return;let vistos;try{vistos=new Set(JSON.parse(localStorage.getItem("memphisHisVisto")||"[]"))}catch(e){vistos=new Set()}const yo=dispSoy();
  const N=(S.historial||[]).filter(h=>h.acc==="borró"&&h.disp&&h.disp!==yo&&!vistos.has(h.id)&&Date.now()-Date.parse(h.t)<7*864e5);
  if(!vistos.size){try{localStorage.setItem("memphisHisVisto",JSON.stringify((S.historial||[]).map(h=>h.id).slice(-1500)))}catch(e){}return}
  if(!N.length)return;for(const h of N)vistos.add(h.id);try{localStorage.setItem("memphisHisVisto",JSON.stringify([...vistos].slice(-1500)))}catch(e){}
  const d=$("#deshacer")||document.createElement("div");d.id="deshacer";if(!d.parentNode)document.body.appendChild(d);
  d.innerHTML=`<span>🗑 ${N.length===1?`«${esc(N[0].titulo.slice(0,40))}» se borró`:N.length+" cosas se borraron"} desde ${esc(N[0].disp||N[0].quien)}</span><button class="b s">Ver</button>`;d.classList.add("on");clearTimeout(d._t);
  d.querySelector("button").onclick=()=>{d.classList.remove("on");verHistorial()};d._t=setTimeout(()=>d.classList.remove("on"),12000)}
window.addEventListener("load",()=>{
  {const ch=changed;changed=function(){try{revisarBorrados()}catch(e){}return ch.apply(this,arguments)}}
  const dz=window.desbloqueado;if(typeof dz==="function")window.desbloqueado=function(){const r=dz.apply(this,arguments);setTimeout(()=>{HIS.prev=S?fotoListas():null;avisarBorradosRemotos()},800);return r};
  if(typeof syncHogar==="function"){const sh=syncHogar;syncHogar=async function(){HIS.por=(typeof otroHo==="function"&&otroHo())||"Tu pareja";try{return await sh.apply(this,arguments)}finally{HIS.por=""}}}
  if(typeof dbxSync==="function"){const ds=dbxSync;dbxSync=async function(){const r=await ds.apply(this,arguments);try{HIS.prev=fotoListas();avisarBorradosRemotos()}catch(e){}return r}}
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-datos");if(s&&!$("#ajHis")){const n=(S.historial||[]).filter(h=>h.acc==="borró"&&Date.now()-Date.parse(h.t)<7*864e5).length;
      s.insertAdjacentHTML("afterbegin",`<div class="card" id="ajHis"><h2>🕘 Historial de borrados</h2><p class="small">Qué se borró, cuándo, desde qué dispositivo y quién; con ↩ Restaurar (hasta 30 días).${n?` Esta semana: <b>${n}</b>.`:""}</p><div class="filters"><button class="b p" id="hisVer">🕘 Ver historial</button><button class="b s" id="hisPap">🗑 Papelera</button></div></div>`);
      $("#hisVer").onclick=verHistorial;$("#hisPap").onclick=vPapelera}}catch(e){}return r}});
// ---------------------------------------------------------------- 🗑 UNA SOLA PAPELERA en pantalla
// Ajustes › Papelera mostraba solo S.papelera; lo borrado en Hogar, Casa, Espacios… queda en S.papelera2.
// La vista ahora lista y restaura de las dos. Los dos almacenes siguen igual por dentro (sin migrar datos).
function restaurarPap2(i){const p=(S.papelera2||[])[i];if(!p)return;HIS.restaurando=true;try{const y=structuredClone(p.obj);y.id=uid();y.editado=new Date().toISOString();(S[p.tipo]=S[p.tipo]||[]).push(y);S.papelera2.splice(i,1);
    const t=tituloHis(p.tipo,p.obj);(S.historial=S.historial||[]).push({id:"h"+uid(),t:new Date().toISOString(),acc:"restauró",tipo:p.tipo,titulo:t,quien:quienSoy(),disp:dispSoy(),ref:p.id||p.tipo+"|"+p.obj.id});changed();HIS.prev=fotoListas();aviso("↩ Restaurado: "+t.slice(0,60))}finally{HIS.restaurando=false}}
window.addEventListener("load",()=>{const vp=window.vPapelera;if(typeof vp!=="function")return;
  vPapelera=function(){const r=vp.apply(this,arguments);try{const P2=(S.papelera2||[]).map((p,i)=>({p,i})).sort((a,b)=>String(b.p.fecha).localeCompare(String(a.p.fecha)));if(!P2.length)return r;const B=$("#dlgB");if(!B)return r;
      const filas=P2.map(({p,i})=>`<tr><td class="small">${esc(String(p.fecha).slice(0,16).replace("T"," "))}</td><td>${esc(HIS_NOM[p.tipo]||p.tipo)}: ${esc(tituloHis(p.tipo,p.obj))}</td><td><button class="b s" data-pp2="${i}">Recuperar</button></td></tr>`).join("");
      const tb=B.querySelector(".tw table");if(tb)tb.insertAdjacentHTML("beforeend",filas);else B.innerHTML=`<div class="tw"><table><tr><th>Borrado</th><th>Qué</th><th></th></tr>${filas}</table></div>`;
      B.querySelectorAll("[data-pp2]").forEach(b=>b.onclick=()=>{restaurarPap2(+b.dataset.pp2);vPapelera()});
      const F=$("#dlgF"),vac=F&&[...F.querySelectorAll("button")].find(b=>/Vaciar papelera/.test(b.textContent));
      const vaciarTodo=()=>{if(!confirm("¿Vaciar la papelera? No se puede deshacer."))return;S.papelera=[];S.papelera2=[];changed();cerrar()};
      if(vac){const n=vac.cloneNode(true);vac.replaceWith(n);n.onclick=vaciarTodo}else if(F){F.insertAdjacentHTML("afterbegin",'<button class="b" type="button" id="pp2Vac">Vaciar papelera</button>');$("#pp2Vac").onclick=vaciarTodo}}catch(e){console.warn(e)}return r}});
