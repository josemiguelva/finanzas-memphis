// =====================================================================================================
// Memphis · 🏠 INICIO — agenda de hoy, por atender, resúmenes de cada sección, acciones rápidas y una caja que
// entiende lo que escribes (gasto, actividad, tarea, salud, nota, biblioteca) con tiempos relativos a «ahora».
// Modo 💼 Trabajo / 🏠 Personal / Ambos (por dispositivo) y 👁 ocultar montos.
// =====================================================================================================
"use strict";
const INI={modo:(()=>{try{return localStorage.getItem("memphisModo")||"ambos"}catch(e){return"ambos"}})(),iq:"",forzar:"",proyF:"",apodo:{}};
const MODO_OCULTA={trabajo:["fin","sal"],personal:["cur","proy"],ambos:[]};
function ponModo(m){INI.modo=m;try{localStorage.setItem("memphisModo",m)}catch(e){}document.body.dataset.modo=m;if(MODO_OCULTA[m].includes(MOD))irModulo("ini");else render()}
// ---------------------------------------------------------------- tiempos relativos a «ahora» (minutos y horas)
const NUMP={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,quince:15,veinte:20,treinta:30,cuarenta:40,"cuarenta y cinco":45,cincuenta:50,noventa:90,media:0.5};
const hmDe=d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
function relAhora(txt){const o=String(txt||"");const n=normK(o);let m,d=null,a=-1,b=-1;
  const num=s=>{s=s.trim();if(/^\d+([.,]\d+)?$/.test(s))return+s.replace(",",".");return NUMP[s]??null};
  const RX=/\b(hace|en|dentro de|en unos?|en unas|hace unos?|hace unas)\s+(\d+(?:[.,]\d+)?|un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta y cinco|cuarenta|cincuenta|noventa|media)\s*(minutos?|mins?|m\b|horas?|hrs?|h\b)( y media| y cuarto)?/;
  if((m=n.match(RX))){const q=num(m[2]);if(q!=null){let min=/^h/.test(m[3])?q*60:q;if(m[4]===" y media")min+=30;if(m[4]===" y cuarto")min+=15;if(m[2]==="media"&&/^h/.test(m[3]))min=30;const sg=/^hace/.test(m[1])?-1:1;d=new Date(Date.now()+sg*min*60000);a=m.index;b=m.index+m[0].length}}
  else if((m=n.match(/\b(en|dentro de)\s+(media hora|un cuarto de hora|una hora y media|hora y media)/))){const min={"media hora":30,"un cuarto de hora":15,"una hora y media":90,"hora y media":90}[m[2]];d=new Date(Date.now()+min*60000);a=m.index;b=m.index+m[0].length}
  else if((m=n.match(/\b(ahora mismo|ahorita|ahora|en este momento|en este instante|justo ahora)\b/))){d=new Date();a=m.index;b=m.index+m[0].length}
  if(!d)return null;const resto=(o.slice(0,a)+" "+o.slice(b)).replace(/\s+/g," ").trim();return{fecha:fISO(d),hora:hmDe(d),resto}}
// ---------------------------------------------------------------- dinero: 25 mil, 25 lucas, 25k, $25.000, 1,5 millones
function leerPlata(txt){const n=normK(txt).replace(/\$\s*/g,"$");let m;
  if((m=n.match(/(\$?\d+(?:[.,]\d+)?)\s*(millones|millon|palos|palo|mm|m\b)/)))return{v:Math.round(parseFloat(m[1].replace("$","").replace(",","."))*1e6),txt:m[0]};
  if((m=n.match(/(\$?\d+(?:[.,]\d+)?)\s*(mil|lucas|luca|k|barras|barra)\b/)))return{v:Math.round(parseFloat(m[1].replace("$","").replace(",","."))*1000),txt:m[0]};
  if((m=n.match(/\b(medio palo|media luca)\b/)))return{v:m[1]==="medio palo"?500000:500,txt:m[0]};
  if((m=n.match(/\$\s?(\d{1,3}(?:[.,]\d{3})+|\d+)/)))return{v:+m[1].replace(/[.,]/g,""),txt:m[0]};
  if((m=n.match(/\b(\d{1,3}(?:\.\d{3})+)\b/)))return{v:+m[1].replace(/\./g,""),txt:m[0]};
  if((m=n.match(/\b(\d{4,9})\b/))&&!/^(19|20)\d\d$/.test(m[1]))return{v:+m[1],txt:m[0]};return null}
// ---------------------------------------------------------------- reconocer proyecto, persona y cuenta por contexto
const STOPP=new Set(["proyecto","del","de","la","el","los","las","para","con","por","una","uno","sobre","plan","tesis","grupo","curso"]);
function proyectoEn(txt){const n=" "+normK(txt).replace(/[^\w\s]/g," ")+" ",tok=n.trim().split(/\s+/),P=(S.proy||[]).filter(p=>!["terminado","cancelado"].includes(p.estado));if(!P.length)return{p:null,cand:[]};
  const tras=(n.match(/\bproyecto\s+(?:de\s+|del\s+)?([\w]+(?:\s+[\w]+)?)/)||[])[1]||"";
  const sc=P.map(p=>{const nom=normK(p.nombre).replace(/[^\w\s]/g," ");let s=0;if(n.includes(" "+nom+" "))s+=10;const co=normK(p.corto||"").replace(/[^\w\s]/g," ").trim();if(co&&co.length>=2&&n.includes(" "+co+" "))s+=12;if(p.codigo&&n.includes(normK(p.codigo)))s+=8;if(p.tema&&n.includes(normK(p.tema)))s+=6;
    const pw=nom.split(/\s+/).filter(w=>w.length>=3&&!STOPP.has(w));for(const w of pw){if(tok.includes(w))s+=3;else if(tok.some(t=>t.length>=4&&(w.startsWith(t)||t.startsWith(w.slice(0,5)))))s+=2}
    if(tras){const tw=tras.split(" ")[0];if(tw.length>=3&&pw.some(w=>w.startsWith(tw)||tw.startsWith(w.slice(0,4))))s+=5}return{p,s}}).filter(x=>x.s>=2).sort((a,b)=>b.s-a.s);
  const forz=INI.proyF&&P.find(p=>p.id===INI.proyF);if(forz)return{p:forz,cand:sc.map(x=>x.p)};if(!sc.length)return{p:null,cand:[]};
  const fuerte=sc[0].s>=5||/\bproyecto\b/.test(n)&&sc[0].s>=3;return{p:fuerte&&(!sc[1]||sc[0].s>sc[1].s)?sc[0].p:null,cand:sc.map(x=>x.p)}}
function personasEn(txt){const n=" "+normK(txt).replace(/[.,;:!?()]/g," ")+" ",out=[];
  for(const f of (S.fichas||[]).filter(f=>f.tipo==="persona")){const ks=[f.nombre,f.nombre.split(" ")[0],...(f.alias||[])].map(claveF).filter(k=>k.length>=3);if(ks.some(k=>n.includes(" "+k+" ")||n.includes("@"+k)||n.includes("["+k)))out.push(f)}
  for(const [w,id] of Object.entries(INI.apodo)){const f=(S.fichas||[]).find(x=>x.id===id);if(f&&n.includes(" "+w+" ")&&!out.includes(f))out.push(f)}
  if(typeof porAtajo==="function")for(const m of n.matchAll(/\bmi\s+([a-zñ]+)\b/g)){const L=porAtajo(m[1]);if(L.length===1&&!out.includes(L[0]))out.push(L[0])}return out}
// personas detectadas agrupadas por la palabra que las nombró: «camila» → [Camila A, Camila B] es ambigua
function perDetect(txt){const n=" "+normK(txt).replace(/[.,;:!?()]/g," ").replace(/\s+/g," ")+" ",G=new Map();
  for(const f of (S.fichas||[]).filter(f=>f.tipo==="persona")){const ks=[f.nombre,f.nombre.split(" ")[0],...(f.alias||[])].map(claveF).filter(k=>k.length>=3).sort((a,b)=>b.length-a.length);
    const k=ks.find(k=>n.includes(" "+k+" ")||n.includes("@"+k)||n.includes("["+k));if(!k)continue;if(!G.has(k))G.set(k,[]);G.get(k).push(f)}
  const L=[...G.entries()].map(([k,fichas])=>({k,fichas}));
  // «camila» no cuenta si es parte de un nombre más largo ya encontrado («camila rojas»)
  return L.filter(x=>!L.some(y=>y!==x&&y.k.length>x.k.length&&(" "+y.k+" ").includes(" "+x.k+" ")))}
const ACC={a:"[aáàäâ]",e:"[eéèëê]",i:"[iíìïî]",o:"[oóòöô]",u:"[uúùüû]",n:"[nñ]"};
const reNombre=k=>new RegExp("(^|[^\\p{L}\\p{N}@\\[])("+k.split("").map(c=>ACC[c]||c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("").replace(/ /g,"\\s+")+")(?![\\p{L}\\p{N}\\]])","iu");
// al guardar una nota, actividad o tarea, las personas detectadas quedan como menciones @[…] (así se ligan a su ficha)
function conMenciones(txt,o){let t=String(txt||"");for(const g of o.perG||[]){if(g.quitada||!g.elegidas.length)continue;const re=reNombre(g.k);const m=t.match(re);if(!m)continue;
    const orig=m[2],lab=g.elegidas.map(f=>"@["+(g.elegidas.length===1&&[f.nombre,...(f.alias||[])].find(a=>claveF(a)===g.k)||f.nombre)+"]").join(" y ");
    t=t.replace(re,(x,pre)=>pre+lab)}return t}
function apodoDesconocido(txt){const n=" "+normK(txt)+" ",lug=new Set(lugaresSug(txt,true).map(x=>x.k));const NO=/^(casa|trabajo|oficina|carro|celular|tarjeta|cuenta|esposa|esposo|hijo|hija|mama|papa|jefe|jefa|perro|gato|vida|cabeza|estomago|espalda|garganta|pierna|brazo|muela|diente|ojo|oido|pecho|rodilla|pie|mano|clase|curso|proyecto|tesis|reunion|cita|parte|turno|computador|pc|cuarto|hermano|hermana|abuela|abuelo|tia|tio|suegra|suegro|novia|novio|pareja|mujer|marido|amigo|amiga|plata|almuerzo|desayuno|cena|semana|dia|mes)$/;
  for(const m of n.matchAll(/\b(?:mi|mis|a mi|al|a)\s+([a-zñ]{3,})\s+(?:le|les|tiene|tuvo|esta|amanecio|se|con|fiebre|tos|dolor)/g)){const w=m[1];if(NO.test(w)||/^(la|el|los|las|un|una)$/.test(w)||lug.has(w)||qnConocido(w))continue;if(!(S.fichas||[]).some(f=>[f.nombre,f.nombre.split(" ")[0],...(f.alias||[])].map(claveF).includes(w))&&!INI.apodo[w])return w}
  for(const m of n.matchAll(/\bmi\s+([a-zñ]{3,})\b/g)){const w=m[1];if(NO.test(w)||lug.has(w)||qnConocido(w)||typeof porAtajo==="function"&&porAtajo(w).length)continue;if(!(S.fichas||[]).some(f=>[f.nombre,f.nombre.split(" ")[0],...(f.alias||[])].map(claveF).includes(w))&&!INI.apodo[w])return w}return""}
// ---- ¿Quién es? / ¿Es un lugar?: nombres que Memphis no conoce (en listas «con Ana, Pedro y Sofía» o tras «fuimos a…»)
const QN_LS="memphisNoPreguntar";
function qnNo(){try{return new Set(JSON.parse(localStorage.getItem(QN_LS)||"[]"))}catch(e){return new Set()}}
function qnNoAdd(w){const s=qnNo();s.add(claveF(w));try{localStorage.setItem(QN_LS,JSON.stringify([...s].slice(-500)))}catch(e){}}
function qnConocido(w){const k=claveF(w);if(!k)return true;return(S.fichas||[]).some(f=>[f.nombre,f.nombre.split(" ")[0],...(f.alias||[])].map(claveF).includes(k))||!!INI.apodo[k]||qnNo().has(k)||!!(INI.qnX&&INI.qnX.has(k))}
const QN_MOV=new Set(["fui","fuimos","fue","fueron","vamos","voy","vas","van","ire","iremos","subi","subimos","subir","llegue","llegamos","llegaron","estuve","estuvimos","estuvieron","visite","visitamos","paseamos","viaje","viajamos","ir","regresamos","volvimos","sali","salimos","caminamos"]);
const QN_PREP=new Set(["a","al","en","hasta","por","de"]),QN_ART=new Set(["la","el","los","las","un","una"]);
const qnTok=txt=>String(txt||"").split(/\s+/).filter(Boolean);
const qnMay=t=>/^[A-ZÁÉÍÓÚÑÜ]/.test(t),qnLimpio=t=>t.replace(/^[«"'(¿¡]+|[»"'),.;:!?]+$/g,"");
// tras «fuimos a / estuvimos en…» + palabra con mayúscula → posible lugar (solo=true: devuelve también lugares ya conocidos, para no preguntar «¿quién es?»)
function lugaresSug(txt,solo){const T=qnTok(txt),out=[];
  for(let i=0;i<T.length-2;i++){if(!QN_MOV.has(normK(qnLimpio(T[i]))))continue;let j=i+1;if(!QN_PREP.has(normK(qnLimpio(T[j]))))continue;j++;if(j<T.length&&QN_ART.has(normK(qnLimpio(T[j]))))j++;
    const nm=[];while(j<T.length&&nm.length<3&&qnMay(qnLimpio(T[j]))){const w=qnLimpio(T[j]);nm.push(w);if(/[,.;:!?]$/.test(T[j]))break;j++}
    // dictado sin mayúsculas: una palabra que no sea común ni verbo («fuimos a montserrate»)
    if(!nm.length&&j<T.length){const w=qnLimpio(T[j]),k0=normK(w);if(k0.length>=4&&!QN_COMUN.has(k0)&&!qnVerbo(k0)&&!/\d/.test(k0))nm.push(w)}
    if(!nm.length)continue;const nombre=nm.join(" "),k=claveF(nombre);if(!solo&&(qnConocido(nombre)||qnConocido(nm[0])||(typeof fichaDe==="function"&&fichaDe(nombre,"lugar"))))continue;out.push({w:nombre,k:normK(nm[0]),modo:"lugar"})}return out}
// después de «con»: lista de nombres, escrita («con Ana, Pedro y Sofía») o dictada sin comas ni mayúsculas
// («con ana pedro juan y sofia»): se recorre palabra por palabra; las conocidas confirman que es una lista de personas,
// y las desconocidas dentro de esa lista se preguntan. Sin ninguna conocida, solo se preguntan las que empiezan con mayúscula.
const QN_COMUN=new Set("la el los las lo un una unos unas de del al a en con y e o u ni para por que mi mis su sus tu tus nuestra nuestro nuestras nuestros hoy ayer manana luego despues antes ahora todos todas toda todo familia amigos amigas casa almorzar almuerzo comer cenar cena desayuno pasear paseo caminar subir bajar muy bien mal tambien ademas ellos ellas nosotros nosotras vez rato tarde noche dia carro bus taxi metro mientras cuando donde como porque pero sin sobre entre hasta desde hacia contra segun durante mas menos algo nada nadie alguien otro otra otros otras este esta estos estas ese esa eso esos esas aquel aquella fue fuimos fueron estuvimos estuvo estaban vimos comimos tomamos hicimos dimos rico chevere lindo bonito".split(" "));
const qnVerbo=w=>w.length>4&&/(ar|er|ir|amos|emos|imos|aron|ieron|ando|iendo|ado|ido|aba|ia)$/.test(w);
function qnPartesConocidas(){const K=new Set();for(const f of (S.fichas||[]).filter(f=>f.tipo==="persona"))for(const n of [f.nombre,...(f.alias||[])])for(const w of normK(n).split(/\s+/))if(w.length>=3)K.add(w);for(const w of Object.keys(INI.apodo||{}))K.add(w);return K}
function personasNuevas(txt){const out=[],vist=new Set(),t=String(txt||""),K=qnPartesConocidas(),no=qnNo();
  for(const m of t.matchAll(/(?:^|[\s(])con\s+([^.;:!?\n]{2,200})/gi)){const T=qnTok(m[1].replace(/,/g," , "));const run=[];let conocidas=0;
    // nombres conocidos de varias palabras («Pedrito de los Ángeles») se marcan antes, para que «de los» no corte la lista
    const NT=T.map(x=>normK(qnLimpio(x))),marca=new Set();
    for(const f of (S.fichas||[]).filter(f=>f.tipo==="persona"))for(const fr of [f.nombre,...(f.alias||[])].map(claveF).filter(x=>x.includes(" "))){const P=fr.split(" ");
      for(let a=0;a+P.length<=NT.length;a++)if(P.every((w,b)=>NT[a+b]===w))for(let b=0;b<P.length;b++)marca.add(a+b)}
    for(let i=0;i<T.length;i++){const raw=qnLimpio(T[i]),w=normK(raw);if(!w||w===",")continue;
      if(marca.has(i)){if(!marca.has(i-1))conocidas++;run.push({w:raw,ok:true});continue}if(w==="y"||w==="e")continue;
      if(QN_ART.has(w)&&run.length===0)continue;if(/^(mi|mis|su|sus|tu|tus)$/.test(w)){i++;continue}
      if(K.has(w)){conocidas++;run.push({w:raw,ok:true});continue}
      const may=qnMay(raw);if(QN_COMUN.has(w)||(!may&&qnVerbo(w))||w.length<3||/\d/.test(w))break;
      run.push({w:raw,ok:false,may})}
    // nombres: palabras desconocidas seguidas con mayúscula se juntan («Sofía Pérez»)
    const cand=[];for(let i=0;i<run.length;i++){const x=run[i];if(x.ok)continue;if(!x.may&&!conocidas)continue;let nombre=x.w;
      while(x.may&&run[i+1]&&!run[i+1].ok&&run[i+1].may&&nombre.split(" ").length<3){nombre+=" "+run[++i].w}cand.push(nombre)}
    for(const nombre of cand){const k=claveF(nombre);if(vist.has(k)||no.has(k))continue;vist.add(k);
      if(qnConocido(nombre)||(typeof fichaDe==="function"&&(fichaDe(nombre,"persona")||fichaDe(nombre,"lugar"))))continue;out.push({w:nombre,k,modo:"persona"})}}
  return out.slice(0,4)}
function cuentaEn(txt){const n=normK(txt),C0=S.cuentas||[];const by=k=>C0.find(c=>normK(c).includes(k));
  if(/\b(tarjeta|visa|credito|tc)\b/.test(n))return by("visa")||by("tarjeta")||C0.find(c=>typeof isTC==="function"&&isTC(c))||"";if(/\bnequi\b/.test(n))return by("nequi")||"Nequi";if(/\b(efectivo|cash|billete)\b/.test(n))return by("efectivo")||"Efectivo";
  if(/\b(debito|cuenta)\b/.test(n))return by("debito")||"";for(const c of C0)if(c.length>=4&&n.includes(normK(c)))return c;return""}
function categoriaEn(txt){const n=normK(txt);const hist=[...S.mov].reverse().find(m=>{const e=normK(m.estab||"");return e.length>=4&&n.includes(e)});if(hist)return{cat:hist.categoria||"",estab:hist.estab,cuenta:hist.cuenta};
  const cats=[...new Set(S.mov.map(m=>m.categoria).filter(Boolean))];const pick=re=>cats.find(c=>re.test(normK(c)))||"";
  const R=[[/almuerzo|desayuno|cena|comida|restaurante|cafe|tinto|onces|empanada|pizza|hamburguesa|corrientazo|domicilio|rappi/,/aliment|comida|restaur/],[/mercado|exito|carulla|d1|ara|olimpica|jumbo|supermercado|verdura|fruta/,/mercado|superm|aliment/],
    [/taxi|uber|didi|cabify|bus|transmilenio|sitp|gasolina|parqueadero|peaje|transporte/,/transp|movil/],[/droga|drogueria|farmacia|medic|cita|consulta|examen|odontolog/,/salud|medic/],[/colegio|jardin|libro|curso|matricula|util/,/educ|colegio/],[/netflix|spotify|apple|cine|teatro|concierto/,/entreten|ocio|suscrip/],[/arriendo|luz|agua|gas|internet|claro|etb|movistar|administracion/,/hogar|servicio|vivienda/]];
  for(const [a,b] of R)if(a.test(n)){const c=pick(b);if(c)return{cat:c}}return{}}
// ---------------------------------------------------------------- el intérprete
const RE_GASTO=/\b(gaste|gasto|pague|pago|compre|compro|costo|valio|me cobraron|cobraron|tanquie|tanquee|abone|consigne|transferi|mande|di)\b/;
const RE_SINT=/\b(tos|fiebre|dolor|duele|duelen|gripa|gripe|mareo|nausea|nauseas|vomito|vomitando|diarrea|congest|moco|alergia|brote|rasquina|picazon|fatiga|cansancio|migrana|jaqueca|temperatura|presion|glucosa|sangre|herida|golpe|torcedura|esguince|ronquera|estornud|resfriad|infeccion|inflamad|ardor|calentura|escalofrio|tomo|tomar el|amoxicilina|ibuprofeno|acetaminofen|dolex|pediatra|odontolog|medico|urgencias|vacuna)\b/;
const RE_INF=/^(?:(?:debo|tengo que|hay que|toca|necesito|pendiente:?|tarea:?|recordar|recuerda)\s+)?([a-zñ]+(?:ar|er|ir))(?:le|la|lo|les|las|los|me|se|te)?\b/;
const NO_INF=/^(ayer|hogar|lugar|mujer|ser|ver|par|bar|mar|azucar|alfiler|placer|poder|deber|taller|cancer|mejor|menor|mayor|ir|amor|dolor|calor|color|valor|motor|mar)$/;
const RE_EVENTO=/\b(reunion|cita|clase|almuerzo con|cena con|comite|consejo|seminario|congreso|viaje|vuelo|cumpleanos|fiesta|evento|entrevista|sustentacion|defensa|charla|taller|llamada con|videollamada|meet|zoom)\b/;
function interpretar(t){t=String(t||"").trim();if(!t)return null;const ahora=relAhora(t),base=ahora?ahora.resto:t,n=normK(t);
  let tipo=INI.forzar||"";const plata=leerPlata(t),url=(t.match(/https?:\/\/\S+/)||[])[0]||"",doi=typeof normDOI==="function"?normDOI(t):"";
  if(!tipo){if(url||doi||typeof normPMID==="function"&&(normPMID(t)||normPMC(t)))tipo="biblio";else if(/^\s*-\s*\[\s?\]/.test(t)||/^\s*(tarea|pendiente)\s*:/i.test(n))tipo="tarea";else if(plata&&(RE_GASTO.test(n)||/\b(lucas|luca|mil|k|\$|palos?)\b/.test(n)))tipo="gasto";else if(RE_SINT.test(n)&&!/\b(clase|curso|seminario)\b/.test(n))tipo="salud";
    else{const mi=n.replace(/^\W+/,"").match(RE_INF);if(mi&&!NO_INF.test(mi[1])&&!/^(fui|fue)$/.test(mi[1]))tipo="tarea";else if(RE_EVENTO.test(n))tipo="evento";else if(plata&&plata.v>=1000)tipo="gasto";else tipo="nota"}}
  const modo=tipo==="nota"||tipo==="gasto"?"pasado":tipo==="salud"?(typeof modoTexto==="function"?modoTexto(base,"pasado"):"pasado"):"futuro";
  const r=leerCuando(base,hoyISO(),{modo});let fecha=ahora?ahora.fecha:r.fecha,hora=ahora?ahora.hora:r.hora;if(ahora&&r.hora&&!/\b(en|dentro de|hace)\s/.test(normK(base)))hora=r.hora;
  const per=personasEn(t),pr=tipo==="tarea"||tipo==="evento"||tipo==="nota"?proyectoEn(t):{p:null,cand:[]};
  let titulo=(ahora?(r.titulo||base):(r.titulo||t)).replace(/^\s*-\s*\[\s?\]\s*/,"").replace(/^\s*(tarea|pendiente|nota)\s*:\s*/i,"");
  if(pr.p)titulo=titulo.replace(new RegExp("\\s*(del|de la|para el|para la|en el|en la)?\\s*proyecto\\s+[\\wáéíóúñ-]+(\\s+[\\wáéíóúñ-]+)?\\s*$","i"),"").trim();
  const o={t,tipo,fecha:fecha||"",hora:hora||"",fechaFin:r.fechaFin||"",horaFin:r.horaFin||"",titulo:titulo.replace(/\s+/g," ").trim(),personas:per,proy:pr.p,candP:pr.cand,apodo:apodoDesconocido(t)};
  {INI.perX=INI.perX||new Set();INI.perElige=INI.perElige||{};const G=perDetect(t);
   o.perG=G.map(g=>{const q=INI.perX.has(g.k),e=INI.perElige[g.k],F=g.fichas;const elegidas=q?[]:F.length===1?F:e==="*"?F:F.filter(f=>f.id===e);return{...g,quitada:q,ambigua:F.length>1,elegidas}});
   const fuera=new Set(o.perG.flatMap(g=>g.fichas.filter(f=>!g.elegidas.includes(f)).map(f=>f.id)));o.personas=o.personas.filter(f=>!fuera.has(f.id))}
  {const L=lugaresSug(t),P=personasNuevas(t).filter(x=>!L.some(l=>claveF(l.w)===x.k));o.quien=[...(o.apodo?[{w:o.apodo,k:claveF(o.apodo),modo:"apodo"}]:[]),...P,...L].slice(0,5)}
  if(tipo==="gasto"){o.valor=plata?plata.v:0;o.cuenta=cuentaEn(t);const k=categoriaEn(t);o.categoria=k.cat||"";o.estab=k.estab||"";if(!o.cuenta&&k.cuenta)o.cuenta=k.cuenta;if(!o.cuenta){const cnt={};for(const m of S.mov.slice(-60))if(gastoDe(m)>0)cnt[m.cuenta]=(cnt[m.cuenta]||0)+1;o.cuenta=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0]||"Efectivo"}
    let d=t.replace(plata?new RegExp(plata.txt.replace(/[.*+?^${}()|[\]\\$]/g,"\\$&"),"i"):/^$/,"");d=d.replace(/\b(gast[eé]|pagu[eé]|compr[eé]|me cobraron|cost[oó]|en|de|con tarjeta|con la tarjeta|con nequi|en efectivo|por)\b/gi," ").replace(/\b(hoy|ayer|ahora|anteayer)\b/gi," ").replace(/\s+/g," ").trim();o.concepto=d.slice(0,120);if(!o.estab)o.estab=d.split(/\s+/).slice(0,4).join(" ")}
  if(tipo==="salud"&&typeof leerSalud==="function"){const x=leerSalud(t);o.salud=x;if(!o.personas.length&&x.personas.length)o.personas=x.personas.map(n=>fichaDe(n,"persona")).filter(Boolean)}
  return o}
const TIPOS_I={gasto:["💸","Gasto"],evento:["📅","Actividad"],tarea:["☑️","Tarea"],salud:["🩺","Salud"],nota:["✍️","Nota"],biblio:["📚","Biblioteca"]};
function previewI(){const box=$("#iqP");if(!box)return null;const t=$("#iq").value;INI.iq=t;if(/^\?/.test(t)&&!INI.busca){INI.busca=true;INI.iq=t.slice(1);render();const q=$("#iq");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}return null}if(INI.busca){pintaBusqueda(t);return null}if(!t.trim()){INI.perX=new Set();INI.perElige={};box.innerHTML='<span class="small muted">Escribe como hablas: «gasté 25 lucas almuerzo con tarjeta» · «reunión con la decana mañana 3 pm» · «escribir la intro del paper en 1 hora del proyecto Tesis» · «a Sofi le duele la garganta» · «hace 20 min llamó Ana».</span>';return null}
  const o=interpretar(t);if(!o)return null;const fh=o.fecha?`${o.fecha===hoyISO()?"hoy":fechaCorta(o.fecha)}${o.hora?" "+o.hora:""}`:(o.tipo==="tarea"?"sin fecha":"hoy");
  box.innerHTML=`<div class="filters" style="margin:0;gap:6px">${Object.entries(TIPOS_I).map(([k,[i,l]])=>`<button class="b s ${o.tipo===k?"p":""}" data-ity="${k}">${i} ${l}</button>`).join("")}</div>
   <div class="small" style="margin-top:6px">${TIPOS_I[o.tipo][0]} <b>${esc(o.tipo==="gasto"?(o.estab||o.concepto||"Gasto"):o.titulo||"(sin título)")}</b> · 🕒 ${esc(fh)}${o.fechaFin?" → "+esc(fechaCorta(o.fechaFin)):""}${o.horaFin?"–"+esc(o.horaFin):""}
    ${o.tipo==="gasto"?` · <b>${fmt(o.valor)}</b> · ${esc(o.cuenta||"¿cuenta?")}${o.categoria?" · "+esc(o.categoria):""}`:""}
    ${o.perG&&o.perG.length?"":o.personas.length?" · 👤 "+o.personas.map(f=>esc(f.nombre)).join(", "):""}${o.tipo==="salud"&&o.salud?`${o.salud.sintomas.length?" · "+o.salud.sintomas.map(esc).join(", "):""}${o.salud.temp?" · 🌡 "+o.salud.temp+" °C":""}`:""}
    ${o.proy?` · 🎯 <b>${esc(nomP(o.proy))}</b>`:""}</div>
   ${(o.tipo==="tarea"||o.tipo==="evento")&&(S.proy||[]).length?`<div class="small" style="margin-top:4px">🎯 <select id="iqPr"><option value="">sin proyecto</option>${(S.proy||[]).filter(p=>!["terminado","cancelado"].includes(p.estado)).map(p=>`<option value="${esc(p.id)}" ${o.proy&&o.proy.id===p.id?"selected":""}>${esc(nomP(p))}${!o.proy&&o.candP.includes(p)?" (¿este?)":""}</option>`).join("")}</select></div>`:""}
   ${o.perG&&o.perG.length?`<div class="dchips" style="margin-top:4px">${o.perG.map(g=>g.quitada?`<span class="dchip per off">👤 <s>${esc(g.k)}</s> <a href="#" data-perv="${esc(g.k)}" title="Volver a ligar">↺</a></span>`
      :g.ambigua&&!INI.perElige[g.k]?`<span class="dchip per warn">👤 «${esc(g.k)}»: <select data-pere="${esc(g.k)}"><option value="">¿cuál?</option>${g.fichas.map(f=>`<option value="${esc(f.id)}">${esc(f.nombre)}</option>`).join("")}<option value="*">${g.fichas.length===2?"Las dos":"Todas"}</option></select> <a href="#" data-perx="${esc(g.k)}" title="No ligar">✕</a></span>`
      :`<span class="dchip per">👤 ${g.elegidas.map(f=>esc(f.nombre)).join(" y ")}${g.ambigua?` <a href="#" data-perc="${esc(g.k)}" title="Cambiar">↺</a>`:""} <a href="#" data-perx="${esc(g.k)}" title="No ligar en esta nota">✕</a>${typeof sugPoner==="function"&&!g.ambigua?` <a href="#" data-pern="${esc(g.elegidas.map(f=>f.id).join(","))}" title="No sugerir más a esta persona (con @ sigue disponible)">🚫</a>`:""}</span>`).join("")}</div>`:""}
   ${(o.quien||[]).map((q,i)=>q.modo==="lugar"?`<div class="small warn qn" style="margin-top:4px">📍 ¿«${esc(q.w)}» es un lugar? <button type="button" class="b s" data-qn="${i}" data-qa="+l">Guardar como lugar</button> <button type="button" class="b s" data-qn="${i}" data-qa="+p">Es una persona</button> <button type="button" class="b s" data-qn="${i}" data-qa="no">No preguntar más</button> <button type="button" class="b s" data-qn="${i}" data-qa="x" title="Cerrar">✕</button></div>`
     :`<div class="small warn qn" style="margin-top:4px">¿Quién es «${esc(q.w)}»? <select data-qns="${i}" ${q.modo==="apodo"?'id="iqAp"':""}><option value="">— elegir —</option><option value="+p">➕ Persona nueva: «${esc(q.modo==="apodo"?q.w:q.w)}»</option><option value="+l">📍 Es un lugar: crear «${esc(q.w)}»</option><option value="no">No es nadie: no preguntar más</option><optgroup label="Es otro nombre de…">${(S.fichas||[]).filter(f=>f.tipo==="persona").sort((a,b)=>a.nombre.localeCompare(b.nombre,"es")).map(f=>`<option value="${esc(f.id)}">${esc(f.nombre)}</option>`).join("")}</optgroup></select> <button type="button" class="b s" data-qn="${i}" data-qa="x" title="Cerrar">✕</button></div>`).join("")}`;
  document.querySelectorAll("[data-ity]").forEach(b=>b.onclick=()=>{INI.forzar=b.dataset.ity;previewI()});if($("#iqPr"))$("#iqPr").onchange=()=>{INI.proyF=$("#iqPr").value||"__no";previewI()};
  const qnHaz=(q,a)=>{if(!q||!a)return;const ah=new Date().toISOString(),nom=q.w.charAt(0).toUpperCase()+q.w.slice(1);
    if(a==="x"){(INI.qnX=INI.qnX||new Set()).add(q.k);previewI();return}
    if(a==="no"){qnNoAdd(q.w);aviso(`No volveré a preguntar por «${q.w}»`);previewI();return}
    if(a==="+p"||a==="+l"){const f={id:uid(),nombre:nom,tipo:a==="+p"?"persona":"lugar",alias:[],nota:"",creado:ah,editado:"",datos:{}};(S.fichas=S.fichas||[]).push(f);changed();aviso(a==="+p"?`👤 Persona nueva: ${nom}`:`📍 Lugar nuevo: ${nom}`);previewI();
      // un lugar nuevo: buscarlo en el mapa para guardarlo con su ubicación (se puede guardar solo el nombre)
      if(a==="+l"&&typeof lugBuscar==="function"&&S.lugOSM!==false)lugBuscar(f,()=>previewI());return}
    const f=(S.fichas||[]).find(x=>x.id===a);if(!f)return;f.alias=[...new Set([...(f.alias||[]),q.w])].filter(x=>claveF(x)!==claveF(f.nombre));f.editado=ah;changed();aviso(`«${q.w}» = ${f.nombre}`);previewI()};
  box.querySelectorAll("[data-perx]").forEach(a=>a.onclick=ev=>{ev.preventDefault();INI.perX.add(a.dataset.perx);previewI()});
  box.querySelectorAll("[data-perv]").forEach(a=>a.onclick=ev=>{ev.preventDefault();INI.perX.delete(a.dataset.perv);previewI()});
  box.querySelectorAll("[data-perc]").forEach(a=>a.onclick=ev=>{ev.preventDefault();delete INI.perElige[a.dataset.perc];previewI()});
  box.querySelectorAll("[data-pere]").forEach(se=>se.onchange=()=>{if(se.value){INI.perElige[se.dataset.pere]=se.value;previewI()}});
  box.querySelectorAll("[data-qns]").forEach(se=>se.onchange=()=>qnHaz(o.quien[+se.dataset.qns],se.value));
  box.querySelectorAll("[data-qn]").forEach(b=>b.onclick=()=>qnHaz(o.quien[+b.dataset.qn],b.dataset.qa));return o}
// ↗ con el campo vacío: abre el editor completo de algo nuevo (según el tipo elegido; si no, una nota del Diario)
function abrirGrandeI(){const f=INI.forzar||"";if(f==="evento"&&typeof editarD==="function")return editarD(null,{tipo:"evento"});
  if(f==="biblio"&&typeof editarB==="function")return editarB(null,{tipo:"nota"});if(f==="gasto"&&typeof editar==="function")return editar(null);
  if(typeof editarD==="function")return editarD(null,{tipo:"nota"})}
function guardarI(abrir){if(INI.busca){const a=document.querySelector("#iqP [data-gk]");if(a)a.click();return}const o=previewI();if(!o)return;if(["nota","evento","tarea"].includes(o.tipo)&&o.perG&&o.perG.length){o.t=conMenciones(o.t,o);o.titulo=conMenciones(o.titulo,o)}INI.perX=new Set();INI.perElige={};const ah=new Date().toISOString(),hoy=hoyISO(),pid=INI.proyF==="__no"?"":($("#iqPr")&&$("#iqPr").value)||(o.proy&&o.proy.id)||"";let msg="",abrirFn=null;
  const fin=()=>{$("#iq").value="";INI.forzar="";INI.proyF="";previewI();if(msg)aviso(msg);render();if(abrir&&abrirFn)setTimeout(abrirFn,120)};
  if(o.tipo==="gasto"){if(!o.valor){alert("No encontré el valor. Escribe por ejemplo «25 mil», «25k» o «$25.000».");return}const m={id:uid(),fecha:o.fecha||hoy,cuenta:o.cuenta||"Efectivo",desc:"",estab:typeof normalizarComercio==="function"?normalizarComercio(o.estab||o.concepto):o.estab,concepto:o.concepto,categoria:o.categoria,valor:o.valor,origen:"manual",conciliacion:"",revisar:o.categoria?"":"Anotado rápido: revisa la categoría",nota:o.t,adjuntos:[],editado:ah};
    if(o.hora)m.hora=o.hora;m.tipo=tipoParaCuenta(m.cuenta,"Gasto débito");if(!S.cuentas.includes(m.cuenta))S.cuentas.push(m.cuenta);S.mov.push(m);changed();msg=`💸 ${fmt(m.valor)} · ${m.estab||m.concepto} · ${m.cuenta}`;abrirFn=()=>editar(m.id);return fin()}
  if(o.tipo==="tarea"&&pid){const t=nuevaPt(pid,{titulo:o.titulo,fin:o.fecha||"",hora:o.hora||"",resp:o.personas[0]&&o.personas[0].rel!=="yo"?o.personas[0].nombre:""});const p=S.proy.find(x=>x.id===pid);msg=`☑️ ${t.titulo} · ${nomP(p)}${t.fin?" · "+(t.fin===hoy?"hoy":fechaCorta(t.fin))+(o.hora?" "+o.hora:""):""}`;abrirFn=()=>editarTarea(t.id);return fin()}
  if(o.tipo==="tarea"){const e={id:uid(),tipo:"nota",titulo:"",texto:"- [ ] "+String(o.titulo||"").replace(/^\s*(?:[-*•]\s*)?\[[ xX]?\]\s*/,"")+(o.fecha?` el ${+o.fecha.slice(8)} de ${["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][+o.fecha.slice(5,7)-1]}${o.fecha.slice(0,4)!==hoy.slice(0,4)?" de "+o.fecha.slice(0,4):""}${o.hora?" a las "+o.hora:""}`:""),fecha:hoy,hora:ahoraHM(),horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]};if(pid)e.proy=pid;S.diario.push(e);asegurarFichas(o.t);changed();msg=`☑️ ${o.titulo}${o.fecha?" · "+(o.fecha===hoy?"hoy":fechaCorta(o.fecha))+(o.hora?" "+o.hora:""):""}`;abrirFn=()=>editarD(e.id);return fin()}
  if(o.tipo==="salud"&&typeof guardarQS==="function"){let q=$("#sq"),qp=$("#sqP"),tmp=false;if(!q){tmp=true;document.body.insertAdjacentHTML("beforeend",'<input id="sq" hidden><div id="sqP" hidden></div>');q=$("#sq")}const antes=new Set((S.salud||[]).map(x=>x.id));q.value=o.t;guardarQS();if(tmp){$("#sq").remove();$("#sqP").remove()}const n=(S.salud||[]).find(x=>!antes.has(x.id));
    if(n&&o.personas.length&&!n.personas.length){n.personas=o.personas.map(f=>f.nombre);changed()}msg="";abrirFn=n?()=>verS(n.id):null;return fin()}
  if(o.tipo==="biblio"){capturarBiblio(o.t,{coleccion:sugerirCol(o.t)}).then(b=>{if(!b)return;msg=`📚 ${b.titulo.slice(0,60)}${b.coleccion?" · 📂 "+b.coleccion:""}`;abrirFn=()=>verB(b.id);fin()});return}
  const e={id:uid(),tipo:o.tipo==="evento"?"evento":"nota",titulo:o.tipo==="evento"?o.titulo:"",texto:o.tipo==="evento"?"":o.titulo===o.t?o.t:o.t,fecha:o.fecha||hoy,hora:o.hora||(o.tipo==="nota"?ahoraHM():""),horaFin:o.horaFin||"",fechaFin:o.fechaFin||"",todoDia:false,lugar:typeof lugarEn==="function"&&["nota","evento"].includes(o.tipo)?((lugarEn(o.t)||{}).nombre||""):"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]};
  if(pid)e.proy=pid;S.diario.push(e);asegurarFichas(o.t);changed();msg=`${TIPOS_I[o.tipo][0]} ${o.tipo==="evento"?e.titulo:"Nota"} · ${e.fecha===hoy?"hoy":fechaCorta(e.fecha)}${e.hora?" "+e.hora:""}`;abrirFn=()=>verD(e.id);fin()}
// ---------------------------------------------------------------- portada
function saludo(){const h=new Date().getHours();return h<12?"Buenos días":h<19?"Buenas tardes":"Buenas noches"}
const modoVe=k=>!MODO_OCULTA[INI.modo].includes(k);
function vInicioG(){const v=$("#view"),hoy=hoyISO(),yo=((S.fichas||[]).find(f=>f.tipo==="persona"&&f.datos&&f.datos.rel==="yo")||{}).nombre||"";
  const L=itemsRango(hoy,hoy).filter(x=>!(x.k==="d"&&(x.e.oculto))),ag=L.filter(x=>["d","s","c","cl","pt","ho"].includes(x.k)&&!(x.k==="d"&&x.e.fechaFin&&x.e.fechaFin>x.e.fecha)&&!(x.k==="d"&&x.e.tipo==="nota")),lar=L.filter(x=>x.k==="d"&&x.e.fechaFin&&x.e.fechaFin>x.e.fecha);
  const notas=L.filter(x=>x.k==="d"&&x.e.tipo==="nota");
  const tN=typeof todasTareas==="function"?todasTareas().filter(t=>!t.hecha&&t.fecha&&t.fecha<=hoy):[],tP=modoVe("proy")?(S.ptar||[]).filter(t=>t.fin&&t.fin<hoy&&!["hecho","cancelado"].includes(t.estado)&&t.tipo!=="objetivo"):[];
  const acc=[["nota","✍️ Nota"],["evento","📅 Actividad"],["tarea","☑️ Tarea"],...(modoVe("fin")?[["gasto","💸 Gasto"]]:[]),...(modoVe("sal")?[["salud","🩺 Salud"]]:[]),["biblio","📚 Biblioteca"],...(modoVe("proy")&&(S.proy||[]).length?[["ptarea","🎯 Tarea de proyecto"]]:[]),["cap","📷 Capturar"]];
  v.innerHTML=`<div class="inih"><div><h1 style="margin:0">${saludo()}${yo?", "+esc(yo.split(" ")[0]):""}</h1><div class="small muted">${esc(fechaLarga(hoy))} · ${hmDe(new Date())}</div></div><span class="sp"></span>
    <div class="seg">${[["trabajo","💼 Trabajo"],["personal","🏠 Personal"],["ambos","Ambos"]].map(([k,l])=>`<button data-imodo="${k}" class="${INI.modo===k?"on":""}">${l}</button>`).join("")}</div><button class="b s" id="iDisc" title="Ocultar o mostrar las cifras de dinero">${typeof DISC!=="undefined"&&DISC?"👁 Mostrar montos":"🙈 Ocultar montos"}</button></div>
   <div class="card iqbox ${INI.busca?"busca":""}"><div class="seg iqmodo"><button data-iqm="0" class="${INI.busca?"":"on"}">✍️ Anotar</button><button data-iqm="1" class="${INI.busca?"on":""}">🔎 Buscar en todo</button></div><div class="caprow">${INI.busca?'<span class="iqlupa" aria-hidden="true">🔎</span>':""}<input id="iq" placeholder="${INI.busca?"Buscar en todo Memphis… (personas, lugares, notas, biblioteca, agenda, proyectos, cursos)":"¿Qué pasó o qué tienes que hacer? Escríbelo como lo dirías…"}" autocomplete="off" value="${esc(INI.iq)}">${INI.busca?'<button class="b" id="iqX" title="Salir de la búsqueda (volver a anotar)" aria-label="Salir de la búsqueda">✕</button>':""}<button class="b p bico" id="iqG" title="Guardar (Enter)" aria-label="Guardar">${typeof svgI==="function"?svgI("guardar"):"Guardar"}</button><button class="b" id="iqA" title="Abrir en grande: con texto, lo guarda y lo abre para completarlo; vacío, abre el editor completo" aria-label="Abrir en grande">↗</button></div><div id="iqP" style="margin-top:6px"></div>
    <div class="iacc">${acc.map(([k,l])=>`<button class="b s" data-iac="${k}">${l}</button>`).join("")}</div></div>
   <div class="inig">
    <div><div class="card"><div class="ih"><h2 style="margin:0">📅 Hoy</h2><span class="sp"></span><a href="#" class="small" id="iVerDia">ver agenda ›</a></div>
      ${lar.length?`<div class="franjas">${lar.map(x=>typeof franjaHtml==="function"?franjaHtml(x.e,hoy):"").join("")}</div>`:""}
      ${ag.length?ag.map(tarjetaItem).join(""):'<p class="small muted">Nada agendado hoy.</p>'}</div>
     ${tN.length||tP.length?`<div class="card"><h2>☑️ Tareas de hoy y vencidas <span class="small muted">${tN.length+tP.length}</span></h2>${tN.map(t=>typeof filaTarea==="function"?filaTarea(t):"").join("")}${tP.map(t=>{const p=S.proy.find(x=>x.id===t.proy)||{};return`<div class="vrow small"><input type="checkbox" data-ptok="${esc(t.id)}"><span style="flex:1" class="click" data-ptv="${esc(t.id)}">${PT_TIPOS[t.tipo][0]} ${esc(t.titulo)}${t.hora?" · "+esc(t.hora):""}</span><a href="#" class="chip" data-pr="${esc(p.id)}">${esc(nomP(p).slice(0,24))}</a><span class="neg">${esc(fechaCorta(t.fin))}</span></div>`}).join("")}</div>`:""}
     ${notas.length?`<div class="card"><h2>📓 Notas de hoy</h2>${notas.map(tarjetaItem).join("")}</div>`:""}</div>
    <div>${porAtenderHtml()}</div>
    <div>${resumenesHtml()}<label class="small muted" style="display:block;margin-top:8px"><input type="checkbox" id="iPort" ${(()=>{try{return localStorage.getItem("memphisPortada")!=="ultimo"}catch(e){return true}})()?"checked":""}> Abrir Memphis siempre en 🏠 Inicio</label></div></div>`;
  bindInicio()}
function porAtenderHtml(){const hoy=hoyISO(),it=[];const ba=(S.bandeja||[]).length,cl=typeof porClasificar==="function"?porClasificar().length:ba;
  if(cl)it.push(`<div class="vrow click" data-ir2="clasificar">📥 <span style="flex:1">Por clasificar</span><b>${cl}</b></div>`);
  if(modoVe("fin")){const rv=S.mov.filter(m=>m.revisar).length;if(rv)it.push(`<div class="vrow click" data-ir2="revisar">💰 <span style="flex:1">Movimientos por revisar</span><b>${rv}</b></div>`);
    const pag=[];for(const r of S.rec||[])if(r.activo!==false)for(const f of ocurrencias(r,hoy,masDias(hoy,7)))if(!cubreEn(r,f))pag.push({t:r.nombre,f,v:(vigenteEn(r,f)||{}).monto||0});pag.sort((a,b)=>a.f.localeCompare(b.f));
    if(pag.length)it.push(`<div class="small" style="margin:6px 0 2px"><b>💳 Pagos próximos 7 días</b></div>${pag.slice(0,6).map(p=>`<div class="vrow small"><span style="flex:1">${esc(p.t)}</span><span>${esc(fechaCorta(p.f))}</span><b>${fmt(p.v)}</b></div>`).join("")}`)}
  const ven=[...(S.venc||[]).filter(v=>v.estado!=="cerrado"&&v.vence>=hoy&&v.vence<=masDias(hoy,20)).map(v=>({t:v.titulo,f:v.vence})),...(S.biblio||[]).filter(b=>b.vence&&b.vence>=hoy&&b.vence<=masDias(hoy,30)).map(b=>({t:"🗂️ "+b.titulo,f:b.vence}))];
  if(ven.length)it.push(`<div class="small" style="margin:6px 0 2px"><b>⏰ Vencimientos</b></div>${ven.map(x=>`<div class="vrow small"><span style="flex:1">${esc(x.t)}</span><span>${esc(fechaCorta(x.f))}</span></div>`).join("")}`);
  if(modoVe("cur")&&typeof C!=="undefined"&&C){const sinA=C.ses.filter(s=>!s.cancelada&&s.fecha<=hoy&&s.fecha>=masDias(hoy,-14)&&!C.cur.find(c=>c.id===s.cur&&c.arch)&&!Object.keys(C.asis).some(k=>k.startsWith(s.id+"|")));
    if(sinA.length)it.push(`<div class="vrow click" data-ir2="cursos">✋ <span style="flex:1">Asistencias sin tomar (14 días)</span><b>${sinA.length}</b></div>`)}
  const hoyC=(S.fichas||[]).filter(f=>f.tipo==="persona"&&f.datos&&f.datos.cumple&&typeof proxCumple==="function"&&proxCumple(f.datos.cumple,hoy)<=masDias(hoy,7));
  if(hoyC.length)it.push(`<div class="small" style="margin-top:6px">🎂 ${hoyC.map(f=>`${esc(f.nombre.split(" ")[0])} (${esc(fechaCorta(proxCumple(f.datos.cumple,hoy)))})`).join(", ")}</div>`);
  return`<div class="card"><h2>📌 Por atender</h2>${it.join("")||'<p class="small muted">Todo al día ✔</p>'}</div>`}
function resumenesHtml(){const hoy=hoyISO(),out=[];
  if(modoVe("fin")){const m0=hoy.slice(0,7),d=dDe(hoy);d.setMonth(d.getMonth()-1);const m1=fISO(d).slice(0,7),dia=+hoy.slice(8);const g0=S.mov.filter(m=>m.fecha.startsWith(m0)).reduce((a,m)=>a+gastoDe(m),0),g1=S.mov.filter(m=>m.fecha.startsWith(m1)&&+m.fecha.slice(8)<=dia).reduce((a,m)=>a+gastoDe(m),0);
    out.push(`<div class="card rsm click" data-imod="fin"><div class="ih"><b>💰 Finanzas</b><span class="sp"></span><button class="b s" data-iac="gasto">+ Gasto</button></div><div class="big">${fmt(g0)}</div><div class="small muted">gastado este mes${g1?` · ${g0>g1?"▲":"▼"} ${Math.abs(Math.round((g0-g1)/g1*100))}% vs. mismo día del mes pasado`:""}</div></div>`)}
  if(modoVe("cur")&&typeof C!=="undefined"&&C&&C.cur.length){const prox=C.ses.filter(s=>!s.cancelada&&(s.fecha>hoy||s.fecha===hoy&&s.hora>=hmDe(new Date()))&&!(C.cur.find(c=>c.id===s.cur)||{}).arch).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora))[0];
    let bajaA=0,bajaN=0;for(const c of C.cur.filter(c=>!c.arch))for(const x of insDe(c.id)){const a=asisDe(c.id,x.e.id);if(a.pct!=null&&a.pct<80)bajaA++;const n=calcNotas(c.id,x.e.id);if(n&&n.acum!=null&&n.acum<(n.escala||{aprueba:3}).aprueba)bajaN++}
    out.push(`<div class="card rsm click" data-imod="cur"><b>🎓 Cursos</b>${prox?`<div class="small">Próxima clase: <b>${esc((C.cur.find(c=>c.id===prox.cur)||{}).nombre||"")}</b> · ${prox.fecha===hoy?"hoy":esc(fechaCorta(prox.fecha))} ${esc(prox.hora)}</div>`:""}${bajaA?`<div class="small warn">⚠️ ${bajaA} estudiante${bajaA>1?"s":""} con asistencia bajo 80 %</div>`:""}${bajaN?`<div class="small neg">⚠️ ${bajaN} con acumulada bajo la nota mínima</div>`:""}</div>`)}
  if(modoVe("proy")&&(S.proy||[]).length){const A=(S.proy||[]).filter(p=>p.estado==="activo"),hit=(S.ptar||[]).filter(t=>(t.tipo==="hito"||t.tipo==="entregable")&&t.fin>=hoy&&t.fin<=masDias(hoy,7)&&t.estado!=="hecho");
    out.push(`<div class="card rsm"><div class="ih click" data-imod="proy"><b>🎯 Proyectos</b><span class="sp"></span><span class="small muted">${A.length} activos</span></div>${A.slice(0,4).map(p=>`<div class="vrow small click" data-pr="${esc(p.id)}"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(p.nombre)}">${esc(nomP(p))}</span>${barra(avanceP(p.id)??0,p.color)}<span>${avanceP(p.id)??0}%</span></div>`).join("")}${hit.length?`<div class="small">◆ Esta semana: ${hit.map(t=>esc(t.titulo)).join(", ")}</div>`:""}</div>`)}
  if(modoVe("sal")&&(S.salud||[]).length){const ci=(S.salud||[]).filter(r=>["cita","cirugia","hospital"].includes(r.tipo)&&r.fecha>=hoy).sort((a,b)=>a.fecha.localeCompare(b.fecha)).slice(0,3),med=(S.salud||[]).filter(r=>!r._par).flatMap(r=>(r.meds||[]).filter(m=>medActiva(m,r)).map(m=>({r,m})));
    out.push(`<div class="card rsm click" data-imod="sal"><b>🩺 Salud</b>${ci.map(r=>`<div class="small">📅 ${esc(fechaCorta(r.fecha))} ${esc(r.hora||"")} · ${esc(r.titulo)}</div>`).join("")||'<div class="small muted">Sin citas próximas.</div>'}${med.length?`<div class="small">💊 ${med.slice(0,4).map(({r,m})=>esc(m.n)+(r.personas.length?" ("+esc(r.personas.join(", "))+")":"")).join(" · ")}${med.length>4?" …":""}</div>`:""}</div>`)}
  const pl=(S.biblio||[]).filter(b=>b.estado==="por leer"&&!b.priv);out.push(`<div class="card rsm click" data-imod="bib"><b>📚 Biblioteca</b><div class="small">${pl.length} por leer${(S.biblio||[]).length?` · último: ${esc(([...(S.biblio||[])].filter(b=>!b.priv).sort((a,b)=>b.creado.localeCompare(a.creado))[0]||{}).titulo||"")}`:""}</div></div>`);
  return out.join("")}
function bindInicio(){$("#iPort").onchange=()=>{try{localStorage.setItem("memphisPortada",$("#iPort").checked?"ini":"ultimo")}catch(e){}};document.querySelectorAll("[data-imodo]").forEach(b=>b.onclick=()=>ponModo(b.dataset.imodo));$("#iDisc").onclick=()=>{toggleDisc();render()};
  document.querySelectorAll("[data-iqm]").forEach(b=>b.onclick=()=>{INI.busca=b.dataset.iqm==="1";render();setTimeout(()=>{const q=$("#iq");if(q)q.focus()},30)});if($("#iqX"))$("#iqX").onclick=()=>{INI.busca=false;INI.iq="";render();setTimeout(()=>{const q=$("#iq");if(q)q.focus()},30)};
  const q=$("#iq");q.oninput=()=>{INI.forzar="";INI.proyF="";previewI()};q.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();guardarI(ev.shiftKey)}};$("#iqG").onclick=()=>guardarI(false);$("#iqA").onclick=()=>{if(!INI.busca&&!$("#iq").value.trim()){abrirGrandeI();return}guardarI(true)};previewI();
  document.querySelectorAll("[data-iac]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();const k=b.dataset.iac;
    if(k==="gasto")editar(null);else if(k==="nota")editarD(null,{tipo:"nota",fecha:hoyISO()});else if(k==="evento")editarD(null,{tipo:"evento",fecha:hoyISO()});else if(k==="tarea"){INI.forzar="tarea";q.focus();previewI()}else if(k==="salud"&&typeof editarS==="function")editarS(null);
    else if(k==="biblio"&&typeof editarB==="function")editarB(null);else if(k==="ptarea"){const P=(S.proy||[]).filter(p=>p.estado==="activo");if(P.length===1)editarTarea(null,{proy:P[0].id,tipo:"tarea"});else{INI.forzar="tarea";q.focus();previewI()}}else if(k==="cap"&&typeof verBandeja==="function")verBandeja()});
  document.querySelectorAll("[data-imod]").forEach(c=>c.onclick=ev=>{if(ev.target.closest("[data-iac],[data-pr]"))return;irModulo(c.dataset.imod)});
  document.querySelectorAll("#view [data-pr]").forEach(a=>a.onclick=ev=>{ev.preventDefault();ev.stopPropagation();abrirProyecto(a.dataset.pr)});
  document.querySelectorAll("[data-ir2]").forEach(d=>d.onclick=()=>{const k=d.dataset.ir2;if(k==="clasificar"){TB.vista="clasificar";irModulo("bib")}else if(k==="revisar"){TAB="rev";document.querySelectorAll("#tabs button").forEach(x=>x.classList.toggle("on",x.dataset.t==="rev"));irModulo("fin")}else if(k==="cursos"){CUR.vista="cursos";irModulo("cur")}});
  $("#iVerDia").onclick=ev=>{ev.preventDefault();TD.vista="dia";TD.fecha=hoyISO();irModulo("dia")};
  bindItems($("#view"));if(typeof bindComunesPt==="function")bindComunesPt();if(typeof bindTareas==="function")bindTareas();if(typeof bindFranjas==="function")bindFranjas();
  if(typeof editarSesion==="function"){document.querySelectorAll("#view [data-cls],#view [data-cls2]").forEach(el=>el.onclick=ev=>{if(ev.target.closest("[data-clas]"))return;ev.stopPropagation();editarSesion(el.dataset.cls||el.dataset.cls2)});
    document.querySelectorAll("#view [data-clas]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();const s=C.ses.find(x=>x.id===b.dataset.clas);if(!s)return;CUR.curso=s.cur;CUR.vista="curso";CUR.sub="asis";CUR.ses=s.id;CUR.modoAs="lista";irModulo("cur")})}}
// ---------------------------------------------------------------- 🎓 «Hoy en cursos»
function vHoyCursos(){const hoy=hoyISO(),S0=C.ses.filter(s=>s.fecha===hoy&&!s.cancelada).sort((a,b)=>a.hora.localeCompare(b.hora)),sinA=C.ses.filter(s=>!s.cancelada&&s.fecha<hoy&&s.fecha>=masDias(hoy,-14)&&!Object.keys(C.asis).some(k=>k.startsWith(s.id+"|")));
  const alertas=[];for(const c of C.cur.filter(c=>!c.arch))for(const x of insDe(c.id)){const a=asisDe(c.id,x.e.id),n=calcNotas(c.id,x.e.id);if(a.pct!=null&&a.pct<80)alertas.push({c,x,t:`asistencia ${a.pct}%`});if(n&&n.acum!=null&&n.acum<n.escala.aprueba)alertas.push({c,x,t:`acumulada ${n.acum.toFixed(n.escala.dec??1)}`})}
  const porCal=C.col.filter(x=>x.fecha&&x.fecha<=hoy&&insDe(x.cur).some(y=>!(C.nota[x.id+"|"+y.e.id]||{}).v)).map(x=>({x,c:C.cur.find(c=>c.id===x.cur),f:insDe(x.cur).filter(y=>!(C.nota[x.id+"|"+y.e.id]||{}).v).length})).filter(z=>z.c&&!z.c.arch);
  return`<div class="g2"><div><div class="card"><h2>📅 Clases de hoy</h2>${S0.length?S0.map(s=>{const c=C.cur.find(x=>x.id===s.cur);return`<div class="it evento clase" style="--fc:${c.color||"var(--mod)"}"><div class="ih"><span class="hr2">${esc(s.hora)}${s.horaFin?"–"+esc(s.horaFin):""}</span><b>${esc(c.nombre)}${c.grupo?" · G"+esc(c.grupo):""}</b></div>${s.tema?`<div class="small">${esc(s.tema)}</div>`:""}<div class="filters" style="margin:4px 0 0"><button class="b s p" data-hcA="${esc(s.id)}">✋ Asistencia</button><button class="b s" data-hcB="${esc(s.id)}">📓 Bitácora</button><button class="b s" data-hcN="${esc(c.id)}">📝 Notas</button></div></div>`}).join(""):'<p class="small muted">Hoy no tienes clases.</p>'}</div>
    ${sinA.length?`<div class="card"><h2>✋ Asistencias sin tomar</h2>${sinA.map(s=>{const c=C.cur.find(x=>x.id===s.cur)||{};return`<div class="vrow small click" data-hcA="${esc(s.id)}"><span style="flex:1">${esc(c.nombre||"")}</span><span>${esc(fechaCorta(s.fecha))} ${esc(s.hora)}</span></div>`}).join("")}</div>`:""}</div>
   <div>${porCal.length?`<div class="card"><h2>📝 Por calificar</h2>${porCal.map(z=>`<div class="vrow small click" data-hcN="${esc(z.c.id)}"><span style="flex:1">${esc(z.x.titulo)} · ${esc(z.c.nombre)}</span><span>${z.f} sin nota</span></div>`).join("")}</div>`:""}
    <div class="card"><h2>⚠️ Estudiantes en alerta</h2>${alertas.length?alertas.slice(0,40).map(a=>`<div class="vrow small"><a href="#" data-hcE="${esc(a.x.e.id)}|${esc(a.c.id)}" style="flex:1">${esc(nomEst(a.x.e))}</a><span class="muted">${esc(a.c.nombre.slice(0,24))}</span><span class="neg">${esc(a.t)}</span></div>`).join(""):'<p class="small muted">Nadie en alerta ✔</p>'}</div></div></div>`}
function bindHoyCursos(){document.querySelectorAll("[data-hcA]").forEach(b=>b.onclick=()=>{const s=C.ses.find(x=>x.id===b.dataset.hca);if(!s)return;CUR.curso=s.cur;CUR.vista="curso";CUR.sub="asis";CUR.ses=s.id;CUR.modoAs="uno";render()});
  document.querySelectorAll("[data-hcB]").forEach(b=>b.onclick=()=>editarSesion(b.dataset.hcb));document.querySelectorAll("[data-hcN]").forEach(b=>b.onclick=()=>{CUR.curso=b.dataset.hcn;CUR.vista="curso";CUR.sub="notas";render()});
  document.querySelectorAll("[data-hcE]").forEach(a=>a.onclick=ev=>{ev.preventDefault();const [e,c]=a.dataset.hce.split("|");CUR.est=e;CUR.estCur=c;CUR.vista="estudiante";render()})}
// ---------------------------------------------------------------- enganches
window.addEventListener("load",()=>{document.body.dataset.modo=INI.modo;
  const mods=$("#mods");if(mods&&!mods.querySelector('[data-mod="ini"]'))mods.insertAdjacentHTML("afterbegin",'<button data-mod="ini">🏠 Inicio</button>');
  const ref=$("#tabsP")||$("#tabsC");if(ref&&!$("#tabsI"))ref.insertAdjacentHTML("afterend",'<nav id="tabsI" hidden></nav>');
  // 🏠 Inicio es la portada al abrir
  const portada=(()=>{try{return localStorage.getItem("memphisPortada")||"ini"}catch(e){return"ini"}})();if(portada==="ini"){MOD="ini";document.querySelectorAll("[data-mod]").forEach(b=>b.classList.toggle("on",b.dataset.mod==="ini"));for(const t of ["tabs","tabsD","tabsS","tabsB","tabsC","tabsP"]){const n=$("#"+t);if(n)n.hidden=true}
  for(const c of ["soloFin","soloDia","soloSal","soloBib","soloCur","soloProy"])document.querySelectorAll("."+c).forEach(x=>x.hidden=true)}document.body.classList.toggle("disc",DISC);
  const rn=window.render;window.render=function(){if(MOD==="ini"&&S){document.body.dataset.mod="ini";vInicioG();return}if(MOD==="ini"&&!S)return;return rn.apply(this,arguments)};
  // la agenda respeta el modo
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(){const L=ir.apply(this,arguments);const o=MODO_OCULTA[INI.modo];if(!o.length)return L;const fuera=new Set([...(o.includes("fin")?["m","r"]:[]),...(o.includes("sal")?["s"]:[]),...(o.includes("cur")?["cl"]:[]),...(o.includes("proy")?["pt"]:[])]);return L.filter(x=>!fuera.has(x.k))};
  // «Hoy» en Cursos
  const tc=$("#tabsC");if(tc&&!tc.querySelector('[data-tc="hoy"]'))tc.insertAdjacentHTML("afterbegin",'<button data-tc="hoy">📌 Hoy</button>');
  const vc=window.vCursos;if(typeof vc==="function")window.vCursos=function(){if(C&&CUR.vista==="hoy"){syncTabsC();$("#view").innerHTML=vHoyCursos();bindHoyCursos();document.querySelectorAll("#tabsC button").forEach(b=>b.classList.toggle("on",b.dataset.tc==="hoy"));return}return vc.apply(this,arguments)};
  // Proyectos: indicadores arriba de la lista
  const vl=window.vListaProy;if(typeof vl==="function")window.vListaProy=function(){const h=vl.apply(this,arguments);const T=(S.ptar||[]).filter(t=>!["hecho","cancelado"].includes(t.estado)&&t.tipo!=="objetivo"),hoy=hoyISO();if(!(S.proy||[]).length)return h;
    return`<div class="kpis"><div class="kpi"><div class="l">Proyectos activos</div><div class="v">${(S.proy||[]).filter(p=>p.estado==="activo").length}</div></div><div class="kpi"><div class="l">Pendientes</div><div class="v">${T.length}</div></div><div class="kpi"><div class="l">Vencidas</div><div class="v ${T.filter(t=>t.fin&&t.fin<hoy).length?"neg":""}">${T.filter(t=>t.fin&&t.fin<hoy).length}</div></div><div class="kpi"><div class="l">Hitos esta semana</div><div class="v">${T.filter(t=>(t.tipo==="hito"||t.tipo==="entregable")&&t.fin>=hoy&&t.fin<=masDias(hoy,7)).length}</div></div></div>`+h};
  // Ctrl+K: la caja que entiende, desde cualquier parte
  document.addEventListener("keydown",ev=>{if(!S)return;const enCampo=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||(document.activeElement||{}).isContentEditable,dlgA=$("#dlg")&&$("#dlg").open;
    const k=(ev.key||"").toLowerCase(),ck=(ev.ctrlKey||ev.metaKey)&&k==="k",bus=ck&&ev.shiftKey||(!enCampo&&!dlgA&&ev.key==="/"&&!ev.ctrlKey&&!ev.metaKey);if(!ck&&!bus)return;
    ev.preventDefault();const cambia=INI.busca!==!!bus;INI.busca=!!bus;if(MOD!=="ini")irModulo("ini");else if(cambia)render();setTimeout(()=>{const q=$("#iq");if(q){q.focus();q.select()}},60)});
});
