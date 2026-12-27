from base import *
# Libretas y etiquetas unificadas: la vista Notas muestra todo lo de la Biblioteca (notas, videos, web, PDF…) y las notas de la Agenda,
# con filtro por tipo; las libretas (con sublibretas) son las mismas en Biblioteca y Notas. Datos sintéticos.
B='''(id,tipo,titulo,o)=>Object.assign({id,tipo,titulo,texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[],coleccion:"",estado:"",vence:"",fijado:false,adjuntos:[],creado:"2026-12-20T10:00:00.000Z",editado:"2026-12-20T10:00:00.000Z"},o||{})'''
async def c(pg,W):
  await pg.evaluate('()=>{const B='+B+''';S.biblio=(S.biblio||[]).filter(x=>!/^zl/.test(x.id));S.diario=S.diario.filter(e=>!/^zl/.test(e.id));S.colecciones=(S.colecciones||[]).filter(c=>!/^Zl/.test(c));
    S.biblio.push(B("zl1","nota","Zl nota de clase",{coleccion:"Zltrabajo/UNAL",texto:"apuntes"}),B("zl2","enlace","Zl video de enzimas",{url:"https://www.youtube.com/watch?v=abc",etiquetas:["zlbioquimica"]}),
      B("zl3","pdf","Zl programa del curso",{coleccion:"Zltrabajo"}),B("zl4","enlace","Zl página de recetas",{url:"https://ejemplo.com/receta"}));
    S.diario.push({id:"zl5",tipo:"nota",titulo:"Zl nota del día",texto:"Repasar #zlbioquimica",fecha:"2026-12-21",hora:"09:00",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:"2026-12-21T14:00:00Z",editado:"",fijado:false,versiones:[],coleccion:"Zlpersonal"});
    changed();irModulo("bib");TB.vista="notas";NU.sec="todas";NU.cls="";NU.q="zl";render()}''')
  await pg.wait_for_timeout(800)
  t=await pg.evaluate('($("#nuLs")||{}).textContent||""')
  check(all(x in t for x in ["Zl nota de clase","Zl video de enzimas","Zl programa del curso","Zl página de recetas","Zl nota del día"]),f'[{W}] «Notas» muestra todo: notas, videos, páginas, PDF y notas de la Agenda')
  for cls,si,no in (("redes","Zl video de enzimas","Zl página de recetas"),("web","Zl página de recetas","Zl video de enzimas"),("doc","Zl programa del curso","Zl nota de clase"),("notas","Zl nota del día","Zl video de enzimas")):
    await pg.select_option('#nuCls',cls); await pg.wait_for_timeout(300)
    t=await pg.evaluate('$("#nuLs").textContent')
    check(si in t and no not in t,f'[{W}] filtro «{cls}» muestra {si} y no {no}')
  await pg.select_option('#nuCls',''); await pg.evaluate('()=>{NU.q="";refrescarListaNU()}'); await pg.wait_for_timeout(300)
  lat=await pg.evaluate('$("#nuS").textContent')
  check('Zltrabajo' in lat and 'UNAL' in lat and 'Zlpersonal' in lat,f'[{W}] libretas con sublibretas, vengan de la Biblioteca o de la Agenda')
  n=await pg.evaluate('(()=>{const b=[...document.querySelectorAll("#nuS [data-ns=etq]")].find(x=>x.dataset.nv==="zlbioquimica");return b?b.textContent:""})()')
  check('2' in n,f'[{W}] la etiqueta junta el video (Biblioteca) y la nota de la Agenda ({n!r})')
  # nueva libreta vacía desde Notas → existe también en Biblioteca › Libretas
  await pg.evaluate('()=>renombrarLibNU("")'); await pg.wait_for_timeout(300); await pg.fill('#nuLN','Zlvideos/Cocina')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button.p")].pop().click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('S.colecciones.includes("Zlvideos/Cocina")&&/Cocina/.test($("#nuS").textContent)'),f'[{W}] una libreta nueva queda creada aunque esté vacía')
  await pg.evaluate('()=>{TB.vista="colecciones";render()}'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('$("#view").textContent')
  check('Libretas' in t and 'Zlvideos/Cocina' in t and 'Zltrabajo' in t,f'[{W}] Biblioteca › Libretas muestra las mismas libretas')
  check(await pg.evaluate('/Libretas/.test($("#tabsB").textContent)&&!/Colecci/.test($("#tabsB").textContent)'),f'[{W}] la pestaña se llama «Libretas»')
  # renombrar «Zltrabajo» → «Zldocencia»: la sublibreta y la libreta vacía lo siguen
  await pg.evaluate('()=>renombrarCol("Zltrabajo","Zldocencia")'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('[S.biblio.find(x=>x.id==="zl1").coleccion,S.biblio.find(x=>x.id==="zl3").coleccion]')
  check(r==["Zldocencia/UNAL","Zldocencia"],f'[{W}] renombrar una libreta mueve también sus sublibretas {r}')
  # ficha de la Biblioteca → «Abrir en Notas»
  await pg.evaluate('()=>{TB.vista="todo";render();verB("zl2")}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('!!document.querySelector("#dlgF [data-nuab]")'),f'[{W}] la ficha de la Biblioteca tiene «Abrir en Notas»')
  await pg.evaluate('()=>document.querySelector("#dlgF [data-nuab]").click()'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('TB.vista==="notas"&&NU.id==="zl2"'),f'[{W}] y abre la misma nota en la vista de libretas')
  # editor de la Biblioteca: el campo se llama Libreta
  await pg.evaluate('()=>editarB("zl1")'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('/Libreta/.test($("#bC").placeholder)'),f'[{W}] el editor de la Biblioteca dice «Libreta»')
  await pg.evaluate('()=>{cerrar();S.biblio=S.biblio.filter(x=>!/^zl/.test(x.id));S.diario=S.diario.filter(e=>!/^zl/.test(e.id));S.colecciones=(S.colecciones||[]).filter(c=>!/^Zl/.test(c));NU.id=null;NU.ses=null;changed();irModulo("ini")}')
correr(8955,c,(1280,412))
