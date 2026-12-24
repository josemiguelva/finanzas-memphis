"use strict";
// =====================================================================================================
// Memphis · 🍷 BODEGA (en 🏡 Hogar › Casa): modelo, validación, existencias y avisos.
// Dos colecciones nuevas, compartidas con la pareja como el resto de Casa (menos lo 🔒):
//  · bodega  = fichas de producto (una bebida y su presentación)
//  · bodegaU = existencias: lotes (cant ≥ 1) y unidades separadas de un lote (padre = id del lote, cant = 1)
// Abrir una botella de un lote crea una unidad hija y NO toca el lote: cerradas del lote = cant − hijas. Así dos aperturas
// en equipos distintos antes de sincronizar se cuentan bien. Los contadores se calculan, nunca se guardan.
// No se inventan fechas: vence y elaboración vienen de la etiqueta o de ti; la revisión tras abrir solo se calcula si el
// periodo de conservación está confirmado (por ti o por el fabricante). Nada de esto genera gastos.
// =====================================================================================================
const BO_CAT={vino:["🍷","Vino","Vinos"],cerveza:["🍺","Cerveza","Cervezas"],destilado:["🥃","Destilado","Destilados"],licor:["🍸","Licor","Licores"],otra:["🍶","Otra bebida","Otras"]};
const BO_SUB={vino:["Tinto","Blanco","Rosado","Espumoso","Fortificado","Otro"],cerveza:["Lager","Pilsner","IPA","Ale","Stout","Porter","Trigo","Sour","Otra"],
  destilado:["Whisky","Ron","Gin","Vodka","Tequila","Mezcal","Brandy","Aguardiente","Pisco","Otro"],licor:["Crema","Amaro","Anís","Frutal","Café","Hierbas","Otro"],otra:[]};
const BO_EST={cerrado:["Cerrado","ok"],abierto:["Abierto","warn"],terminado:["Terminado",""],regalado:["Regalado",""],descartado:["Descartado",""]};
const BO_ORIG=["etiqueta","externa","estimado","manual"];
const BO_HIST=["alta","abrir","vol","fin","regalo","descarte","corr","separar","reabrir"];
const boNum=(v,min,max,dec)=>{const n=+String(v==null?"":v).replace(",",".");if(!isFinite(n)||String(v).trim()==="")return 0;const r=dec?Math.round(n*10**dec)/10**dec:Math.round(n);return Math.max(min,Math.min(max,r))};
const boId=v=>/^[A-Za-z0-9_-]{1,64}$/.test(String(v||""))?String(v):"";
function boEsp(cat,e){e=e&&typeof e==="object"&&!Array.isArray(e)?e:{};const o={};const t=(k,n)=>{const v=txtHo(e[k],n);if(v)o[k]=v};const año=new Date().getFullYear();
  if(cat==="vino"){const c=listaHo(e.cepas,12,40);if(c.length)o.cepas=c;const a=boNum(e.anada,0,año+1);if(a>=1900)o.anada=a;t("do",80);t("crianza",80);
    const d=boNum(e.madDesde,0,2200),h=boNum(e.madHasta,0,2200);if(d>=1900)o.madDesde=d;if(h>=1900&&(!o.madDesde||h>=o.madDesde))o.madHasta=h;t("maridaje",500)}
  else if(cat==="cerveza"){t("estilo",60);const i=boNum(e.ibu,0,200);if(i)o.ibu=i;if(["alta","baja","espontanea","mixta"].includes(e.ferm))o.ferm=e.ferm;if(["botella","lata","barril","growler"].includes(e.present))o.present=e.present}
  else if(cat==="destilado"||cat==="licor"){t("tipo",40);t("anejamiento",80);t("barrica",80)}
  return o}
// lee SIEMPRE todos los campos (compat.js devuelve los no leídos y lo inválido regresaría)
const normBo=x=>{const E=x.esp,C=x.conserv,CA=x.cata,EN=x.enlaces,OR=x.origen,ean=String(x.ean==null?"":x.ean).replace(/\D/g,""),cat=BO_CAT[x.cat]?x.cat:"otra",c=C&&typeof C==="object"?C:{};
  const orig={};if(OR&&typeof OR==="object"&&!Array.isArray(OR))for(const [k,v] of Object.entries(OR))if(/^[a-z]{1,20}$/i.test(k)&&BO_ORIG.includes(v)&&Object.keys(orig).length<40)orig[k]=v;
  return{id:txtHo(x.id||uid(),40),nombre:txtHo(x.nombre,120),cat,sub:BO_SUB[cat].includes(x.sub)?x.sub:"",marca:txtHo(x.marca,80),fabricante:txtHo(x.fabricante,120),pais:txtHo(x.pais,60),region:txtHo(x.region,80),
    ml:boNum(x.ml,0,20000),abv:boNum(x.abv,0,100,1),ean:ean.length>=6&&ean.length<=14?ean:"",desc:txtHo(x.desc,2000),ingred:txtHo(x.ingred,1000),esp:boEsp(cat,E),
    conserv:{refrig:!!c.refrig,cierre:txtHo(c.cierre,60),diasAbierto:boNum(c.diasAbierto,0,3650),fuente:["usuario","fabricante"].includes(c.fuente)?c.fuente:""},
    val:boNum(x.val,0,5),fav:!!x.fav,deseo:!!x.deseo,notas:txtHo(x.notas,5000),
    cata:(Array.isArray(CA)?CA:[]).filter(e=>e&&typeof e==="object").slice(-100).map(e=>({fecha:fISOok(e.fecha),texto:txtHo(e.texto,2000),val:boNum(e.val,0,5)})).filter(e=>e.texto||e.val),
    enlaces:(Array.isArray(EN)?EN:[]).filter(e=>e&&/^https?:\/\/\S+$/i.test(String(e.url||""))).slice(0,20).map(e=>({url:String(e.url).slice(0,500),t:txtHo(e.t,120)})),
    adjuntos:Array.isArray(x.adjuntos)?x.adjuntos.slice(0,40):[],origen:orig,...comun(x)}};
const normBu=x=>{const H=x.hist,D=x.div,cant=Math.max(1,boNum(x.cant,1,999)),padre=boId(x.padre),est=BO_EST[x.estado]?x.estado:"cerrado",ml=boNum(x.ml,0,20000),rest=boNum(x.restante,0,20000);
  const o={id:txtHo(x.id||uid(),40),prod:boId(x.prod),cant:padre?1:cant,padre,ml,estado:est==="abierto"&&!padre&&cant>1?"cerrado":est,compra:fISOok(x.compra),tienda:txtHo(x.tienda,120),precio:Math.max(0,Math.round(+x.precio||0)),
    lote:txtHo(x.lote,60),elab:fISOok(x.elab),vence:fISOok(x.vence),venceTipo:x.venceTipo==="caduca"?"caduca":"preferente",ubic:txtHo(x.ubic,80),abierto:fISOok(x.abierto),revisar:fISOok(x.revisar),descartar:fISOok(x.descartar),fin:fISOok(x.fin),movId:boId(x.movId),
    hist:(Array.isArray(H)?H:[]).filter(h=>h&&typeof h==="object").slice(-200).map(h=>({t:txtHo(h.t,30),a:BO_HIST.includes(h.a)?h.a:"corr",d:txtHo(h.d,200)})),...comun(x)};
  if(o.estado==="abierto")o.restante=rest;
  if(D&&typeof D==="object"&&/^[A-Z]{3}$/.test(String(D.mon||""))&&+D.v>0&&+D.tasa>0)o.div={mon:D.mon,v:Math.round(+D.v*100)/100,tasa:Math.round(+D.tasa*10000)/10000};
  return o};
const huellaBo=x=>JSON.stringify([x.nombre,x.cat,x.sub,x.marca,x.fabricante,x.pais,x.region,x.ml,x.abv,x.ean,x.desc,x.ingred,x.esp,x.conserv,x.val,x.fav,x.deseo,x.notas,x.cata,x.enlaces,(x.adjuntos||[]).map(a=>a&&(a.titulo||a.desc)?[a.sha||a.url,a.titulo||"",a.desc||""]:(a&&(a.sha||a.url))),x.origen,x.priv,x.editado]);
const huellaBu=x=>JSON.stringify([x.prod,x.cant,x.padre,x.ml,x.estado,x.restante,x.compra,x.tienda,x.precio,x.div,x.lote,x.elab,x.vence,x.venceTipo,x.ubic,x.abierto,x.revisar,x.descartar,x.fin,x.movId,x.hist,x.priv,x.editado]);
LISTAS_EXTRA.push({k:"bodega",base:"_baseBo",hf:huellaBo,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))},{k:"bodegaU",base:"_baseBu",hf:huellaBu,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))});
MIGRAR_EXTRA.push(st=>{st.bodega=(Array.isArray(st.bodega)?st.bodega:[]).filter(x=>x&&typeof x==="object").map(normBo);
  // la capacidad de una unidad abierta no puede superar la de su ficha
  const P=new Map(st.bodega.map(p=>[p.id,p]));st.bodegaU=(Array.isArray(st.bodegaU)?st.bodegaU:[]).filter(x=>x&&typeof x==="object").map(normBu).map(u=>{const cap=u.ml||(P.get(u.prod)||{}).ml||0;if(u.estado==="abierto"&&cap&&u.restante>cap)u.restante=cap;return u})});
Object.assign(HO_LIS,{bodega:normBo,bodegaU:normBu});

// ---------------------------------------------------------------- existencias (calculadas)
const boProd=id=>(S.bodega||[]).find(p=>p.id===id)||null;
const boUnis=pid=>(S.bodegaU||[]).filter(u=>u.prod===pid);
const boHijas=(lote,L)=>(L||S.bodegaU||[]).filter(u=>u.padre===lote.id);
const boCap=u=>u.ml||(boProd(u.prod)||{}).ml||0;
const boActiva=e=>e==="cerrado"||e==="abierto";
// cerradas que quedan en un lote (sin contar las unidades que ya se separaron de él)
const boCerradasLote=(l,L)=>l.padre||l.estado!=="cerrado"?(l.padre&&l.estado==="cerrado"?1:0):Math.max(0,l.cant-boHijas(l,L).length);
function boConteo(pid){const L=pid?boUnis(pid):(S.bodegaU||[]);let cerr=0,abie=0,term=0,rev=0;const hoy=hoyISO();
  for(const u of L){if(!u.padre){cerr+=boCerradasLote(u,L);if(u.estado==="abierto")abie++;else if(!boActiva(u.estado))term+=Math.max(0,u.cant-boHijas(u,L).length)}else{if(u.estado==="cerrado")cerr++;else if(u.estado==="abierto")abie++;else term++}
    if(boRevisar(u,hoy,L))rev++}
  return{cerr,abie,term,act:cerr+abie,rev}}
// ¿pide atención? (revisión tras abrir vencida, vencimiento en 30 días, descarte en 7, casi vacía)
function boRevisar(u,hoy,L){hoy=hoy||hoyISO();if(!boActiva(u.estado))return"";if(!u.padre&&u.estado==="cerrado"&&boCerradasLote(u,L)<=0)return"";
  if(u.descartar&&u.descartar<=masDias(hoy,7))return u.descartar<=hoy?"Descartar":"Descartar pronto";
  if(u.estado==="abierto"&&u.revisar&&u.revisar<=hoy)return"Revisar";
  if(u.vence&&u.vence<=masDias(hoy,30))return u.vence<hoy?(u.venceTipo==="caduca"?"Vencida":"Pasó la fecha preferente"):(u.venceTipo==="caduca"?"Vence pronto":"Consumir pronto");
  if(u.estado==="abierto"){const c=boCap(u);if(c&&u.restante<=c*0.1)return"Casi vacía"}return""}
// revisión tras abrir: solo con un periodo confirmado
const boRevCalc=(p,abierto)=>p&&p.conserv&&p.conserv.diasAbierto>0&&p.conserv.fuente&&abierto?masDias(abierto,p.conserv.diasAbierto):"";
const boAhora=()=>new Date().toISOString();
function boHist(u,a,d){u.hist=[...(u.hist||[]),{t:boAhora(),a,d:String(d||"").slice(0,200)}].slice(-200)}
function boGuardar(...regs){const ah=boAhora();for(const r of regs){r.editado=ah;if(typeof tocaHo==="function")tocaHo(r)}changed()}
// ---------------------------------------------------------------- operaciones (validadas; nunca generan gastos)
function boAbrir(u){const p=boProd(u.prod),hoy=hoyISO();if(!u)return null;
  if(u.padre||u.cant===1){if(u.estado!=="cerrado"||(!u.padre&&boCerradasLote(u)<=0))return null;u.estado="abierto";u.abierto=hoy;u.restante=boCap(u)||0;u.revisar=u.revisar||boRevCalc(p,hoy);boHist(u,"abrir","Abierta");boGuardar(u);return u}
  if(u.estado!=="cerrado"||boCerradasLote(u)<=0)return null;
  const n=normBu({prod:u.prod,cant:1,padre:u.id,ml:u.ml,estado:"abierto",abierto:hoy,restante:boCap(u)||0,compra:u.compra,tienda:u.tienda,precio:u.precio,div:u.div,lote:u.lote,elab:u.elab,vence:u.vence,venceTipo:u.venceTipo,ubic:u.ubic,revisar:boRevCalc(p,hoy),priv:u.priv,quien:yoHo(),creado:boAhora()});
  boHist(n,"abrir","Abierta, separada del lote"+(u.lote?" "+u.lote:""));(S.bodegaU=S.bodegaU||[]).push(n);boGuardar(n);return n}
// separar una unidad cerrada (por ejemplo, para regalarla o anotarle algo propio)
function boSeparar(u,estado){if(!u||u.padre||u.estado!=="cerrado"||boCerradasLote(u)<=0)return null;const hoy=hoyISO(),fin=estado&&estado!=="cerrado";
  const n=normBu({prod:u.prod,cant:1,padre:u.id,ml:u.ml,estado:estado||"cerrado",compra:u.compra,tienda:u.tienda,precio:u.precio,div:u.div,lote:u.lote,elab:u.elab,vence:u.vence,venceTipo:u.venceTipo,ubic:u.ubic,fin:fin?hoy:"",priv:u.priv,quien:yoHo(),creado:boAhora()});
  boHist(n,estado==="regalado"?"regalo":estado==="descartado"?"descarte":estado==="terminado"?"fin":"separar",estado==="regalado"?"Regalada":estado==="descartado"?"Descartada":estado==="terminado"?"Terminada":"Separada del lote");
  (S.bodegaU=S.bodegaU||[]).push(n);boGuardar(n);return n}
function boVolumen(u,ml){if(!u||u.estado!=="abierto")return false;const c=boCap(u),v=Math.max(0,Math.min(c||20000,Math.round(+ml||0)));if(v===u.restante)return false;u.restante=v;boHist(u,"vol",`${v} ml${c?" ("+Math.round(v/c*100)+" %)":""}`);boGuardar(u);return true}
function boCerrarUnidad(u,estado){if(!u||!["terminado","regalado","descartado"].includes(estado))return false;
  if(!u.padre&&u.cant>1)return!!boSeparar(u,estado); // en un lote: solo una unidad
  if(!boActiva(u.estado))return false; // no se termina dos veces
  u.estado=estado;u.fin=hoyISO();delete u.restante;boHist(u,estado==="regalado"?"regalo":estado==="descartado"?"descarte":"fin",BO_EST[estado][0]);boGuardar(u);return true}
function boReabrir(u){if(!u||boActiva(u.estado))return false;u.estado=u.abierto?"abierto":"cerrado";u.fin="";if(u.estado==="abierto")u.restante=u.restante||0;boHist(u,"reabrir","Corrección: vuelve a "+BO_EST[u.estado][0].toLowerCase());boGuardar(u);return true}

// ---------------------------------------------------------------- avisos (claves fijas: reprogramar no duplica; al terminar desaparecen)
window.addEventListener("load",()=>{
  const la=window.listaAvisos;if(typeof la==="function")window.listaAvisos=function(){const out=la.apply(this,arguments);try{const disc=S.avisos&&S.avisos.discreto,lim=Date.now()+8*864e5;
    const pon=(id,f,txt)=>{const t=new Date(f+"T09:00:00").getTime();if(t>=Date.now()-36e5&&t<=lim)out.push({id:id.replace(/[^\w-]/g,"_").slice(0,80),t,txt:disc?"🍷 Tienes algo por revisar en la bodega.":txt})};
    const L=S.bodegaU||[];for(const u of L){if(!boActiva(u.estado)||(!u.padre&&u.estado==="cerrado"&&boCerradasLote(u,L)<=0))continue;const p=boProd(u.prod);if(!p)continue;const n=p.nombre;
      if(u.vence)for(const d of [30,7,0])pon(`bo${u.id}_v${d}`,masDias(u.vence,-d),`🍷 ${n}: ${u.venceTipo==="caduca"?"vence":"consumo preferente"} ${d?"en "+d+" días":"hoy"} (${u.vence})`);
      if(u.estado==="abierto"&&u.revisar)pon(`bo${u.id}_r`,u.revisar,`🍷 ${n}: revisar la botella abierta (abierta el ${u.abierto||"?"})`);
      if(u.descartar)pon(`bo${u.id}_d`,u.descartar,`🍷 ${n}: fecha de descarte`)}}catch(e){}return out};
});
