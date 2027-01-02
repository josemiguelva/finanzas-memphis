# Ene 2027: administrar etiquetas de todos los módulos (orden A→Z/Z→A/uso, «Parecen la misma», unir varias,
# renombrar y quitar en todos los módulos con deshacer) y Biblioteca con más órdenes y filtros. Datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO(),ah=new Date().toISOString();localStorage.removeItem("memphisEtqOrden");localStorage.removeItem("memphisEtqNoSon");ADM.orden="az";ADM.sel=new Set();ADM.q="";
    S.biblio=S.biblio||[];const B=(id,o)=>S.biblio.push(Object.assign({id,tipo:"nota",titulo:"B "+id,texto:"",autores:[],anio:"",revista:"",editorial:"",coleccion:"",estado:"",etiquetas:[],adjuntos:[],creado:ah,editado:"",fijado:false,versiones:[]},o));
    B("zb1",{titulo:"Alfa",etiquetas:["familia"],adjuntos:[{tipo:"archivo",nombre:"a.pdf",mime:"application/pdf",tam:9*1048576}],pags:"1-20",creado:"2026-01-01T00:00:00Z"});
    B("zb2",{titulo:"Beta",etiquetas:["famlia"],adjuntos:[{tipo:"archivo",nombre:"b.jpg",mime:"image/jpeg",tam:200000}],pags:"5",creado:"2026-06-01T00:00:00Z"});
    B("zb3",{titulo:"Gamma",etiquetas:["recetas"],creado:"2026-03-01T00:00:00Z",fijado:false});
    S.salud.push({id:"zs9",tipo:"nota",titulo:"S",texto:"",fecha:h,personas:[],sintomas:[],meds:[],vacunas:[],medidas:{},adjuntos:[],enlaces:[],etiquetas:["Familias"]});
    S.mov.push({id:"zm9",fecha:h,cuenta:S.cuentas[0],desc:"x",estab:"",concepto:"x",categoria:"",tipo:"Gasto débito",valor:1,origen:"manual",nota:"",adjuntos:[],etiquetas:["familia","receta"]});
    S.hogar=S.hogar||[];S.hogar.push(normHo({id:"zh9",titulo:"H",fecha:h,hecho:false,creado:ah,etiquetas:["Recetas"]}));changed();
    irModulo("bib");TB.vista="etiquetas";render()}''')
  await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>[...document.querySelectorAll("#view .admr [data-betq]")].map(a=>a.dataset.betq)')
  check(r==sorted(r,key=lambda x:x.lower()) and 'famlia' in r and 'Familias' in r,f'[{W}] las etiquetas de todos los módulos se ven en orden alfabético por defecto {r}')
  t=await pg.evaluate('()=>[...document.querySelectorAll("#view .admr")].find(x=>x.querySelector("[data-betq=familia]")).textContent')
  check('📚' in t and '💰' in t,f'[{W}] cada etiqueta muestra en qué módulos está {t.strip()[:60]!r}')
  await pg.evaluate('()=>{const o=$("#admO");o.value="za";o.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(300)
  r2=await pg.evaluate('()=>[...document.querySelectorAll("#view .admr [data-betq]")].map(a=>a.dataset.betq)')
  check(r2==list(reversed(sorted(r2,key=lambda x:x.lower()))),f'[{W}] Z → A invierte el orden {r2}')
  await pg.evaluate('()=>{const o=$("#admO");o.value="az";o.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>($("#view .etqPar")||{}).textContent||""')
  check('famlia' in t and 'Familias' in t and 'receta' in t,f'[{W}] «Parecen la misma» sugiere errores de escritura y singular/plural')
  # unir varias en una, en todos los módulos
  await pg.evaluate('()=>{for(const n of ["famlia","Familias"]){const c=document.querySelector(`#view [data-asel="${n}"]`);c.checked=true;c.dispatchEvent(new Event("change"))}}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>$("#admUnir").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const i=$("#admN");i.value="familia";[...$("#dlgF").querySelectorAll("button")].pop().click()}'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>({b:S.biblio.find(x=>x.id==="zb2").etiquetas,s:S.salud.find(x=>x.id==="zs9").etiquetas,l:usoEtq().map(x=>x.nombre)})')
  check(r['b']==['familia'] and r['s']==['familia'] and 'famlia' not in r['l'] and 'Familias' not in r['l'],f'[{W}] «Unir en una» junta las etiquetas en Biblioteca y Salud {r}')
  await pg.evaluate('()=>$("#deshacer button")&&$("#deshacer button").click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({b:S.biblio.find(x=>x.id==="zb2").etiquetas,s:S.salud.find(x=>x.id==="zs9").etiquetas})')
  check(r['b']==['famlia'] and r['s']==['Familias'],f'[{W}] «Deshacer» devuelve todo como estaba {r}')
  # renombrar desde la sugerencia y quitar de todo
  await pg.evaluate('()=>{renombrarEtq("receta","recetas")}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({m:S.mov.find(x=>x.id==="zm9").etiquetas,h:S.hogar.find(x=>x.id==="zh9").etiquetas})')
  check('recetas' in r['m'] and 'receta' not in r['m'],f'[{W}] renombrar cambia también Movimientos {r}')
  await pg.evaluate('()=>{window.confirm=()=>true;quitarEtq("Recetas")}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({m:S.mov.find(x=>x.id==="zm9").etiquetas,h:S.hogar.find(x=>x.id==="zh9").etiquetas,b:S.biblio.find(x=>x.id==="zb3").etiquetas})')
  check(r['m']==['familia'] and r['h'] is None and r['b']==[],f'[{W}] quitar una etiqueta la quita de todos los módulos {r}')
  # «No son»
  await pg.evaluate('()=>{render()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{const b=document.querySelector("#view [data-apno]");b&&b.click()}'); await pg.wait_for_timeout(300)
  n=await pg.evaluate('()=>JSON.parse(localStorage.getItem("memphisEtqNoSon")||"[]").length')
  check(n>=1,f'[{W}] «No son» deja de sugerir ese par ({n})')
  # enlace desde el editor
  await pg.evaluate('()=>{editarS("zs9")}'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>document.querySelector("#dlgB .etqAdm").click()'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>({mod:MOD,v:TB.vista,dlg:$("#dlg").open})')
  check(r['mod']=='bib' and r['v']=='etiquetas' and not r['dlg'],f'[{W}] «· administrar» en el editor abre el administrador de etiquetas {r}')
  # ---------- Biblioteca: ordenar y filtrar
  await pg.evaluate('()=>{TB.vista="todo";TB.q="";TB.tipo="";TB.etq="";TB.col="";TB.estado="";TB.mas="";BV.pc="lista";BV.cel="lista";BV.orden="reciente";BV.desc=false;render()}'); await pg.wait_for_timeout(400)
  ops=await pg.evaluate('()=>[...$("#bvO").options].map(o=>o.value)')
  check(all(k in ops for k in ['tam','narch','pags','editado','vence','revista','largo','titulo']),f'[{W}] la Biblioteca ofrece ordenar por tamaño, archivos, páginas, editado, vence… {ops}')
  async def orden(k,desc=False):
    await pg.evaluate(f'()=>{{BV.orden="{k}";BV.desc={str(desc).lower()};render()}}'); await pg.wait_for_timeout(250)
    return await pg.evaluate('()=>filtrarB().filter(x=>["zb1","zb2","zb3"].includes(x.id)).length?ordenarB(filtrarB()).filter(x=>["zb1","zb2","zb3"].includes(x.id)).map(x=>x.titulo):[]')
  check(await orden('tam')==['Alfa','Beta','Gamma'],f'[{W}] ordenar por tamaño: el más grande primero')
  check(await orden('tam',True)==['Gamma','Beta','Alfa'],f'[{W}] ↕ invierte: el más pequeño primero')
  check(await orden('titulo')==['Alfa','Beta','Gamma'] and await orden('titulo',True)==['Gamma','Beta','Alfa'],f'[{W}] título A → Z y Z → A')
  check(await orden('pags')==['Alfa','Beta','Gamma'],f'[{W}] ordenar por páginas (rango «1-20» cuenta 20)')
  await orden('tam'); t=await pg.evaluate('()=>[...document.querySelectorAll("#view .bvDato")].map(x=>x.textContent).join(" ")')
  check('9.0 MB' in t or '9 MB' in t,f'[{W}] al ordenar por tamaño se ve el tamaño en cada fila {t[:60]!r}')
  ok=await pg.evaluate('()=>!!$("#bvDir")&&!!$("#bFx")')
  check(ok,f'[{W}] están el botón ↕ y «Más filtros…»')
  for k,esp in [('pdf',['Alfa']),('img',['Beta']),('sinarch',['Gamma']),('grande',['Alfa']),('sinetq',['Gamma'])]:
    r=await pg.evaluate(f'()=>{{TB.mas="{k}";const L=filtrarB().filter(x=>["zb1","zb2","zb3"].includes(x.id)).map(x=>x.titulo).sort();TB.mas="";return L}}')
    check(r==esp,f'[{W}] filtro «{k}» → {r}')
  await pg.evaluate('()=>{BV.orden="reciente";BV.desc=false;render()}')
correr(9052,c)
