from base import *
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("fin");TAB="inicio";render()}'); await pg.wait_for_timeout(500)
  k=pg.locator('#view .kpi').first
  await k.click(button='right'); await pg.wait_for_timeout(250)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent)')
  check(any('Copiar la cifra' in i for i in its) and any('movimientos' in i for i in its),f'[{W}] menú en las cifras de Finanzas {its}')
  await pg.locator('#ctxMenu .cit',has_text='Ver los movimientos').click(); await pg.wait_for_timeout(400)
  check(await pg.evaluate('MOD==="fin"&&TAB==="mov"'),f'[{W}] «Ver los movimientos» abre Movimientos')
  await pg.wait_for_timeout(800)
  # repetir desde el menú de la tarea
  await pg.evaluate('()=>{S.diario.push({id:"rt1",tipo:"nota",titulo:"",texto:"- [ ] sacar la basura 28/12",fecha:hoyISO(),hora:"",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});changed();irModulo("bib");TB.vista="notas";NU.sec="tareas";render()}'); await pg.wait_for_timeout(500)
  await pg.locator('#nuLs [data-ntk="d:rt1"]').click(button='right'); await pg.wait_for_timeout(250)
  await pg.locator('#ctxMenu .cit',has_text='Repetir').click(); await pg.wait_for_timeout(300)
  await pg.select_option('#rpS',label='Cada lunes'); await pg.click('#cdOK'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('S.diario.find(e=>e.id==="rt1").texto'); check(t=='- [ ] sacar la basura cada lunes 28/12',f'[{W}] «Repetir…» escribe la regla {t!r}')
  await pg.evaluate('marcarTarea(todasTareas().find(x=>x.key==="d:rt1"),true)'); await pg.wait_for_timeout(200)
  t=await pg.evaluate('S.diario.find(e=>e.id==="rt1").texto'); check(t=='- [ ] sacar la basura cada lunes 4/1/2027',f'[{W}] y al marcarla se reprograma {t!r}')
  await pg.wait_for_timeout(800); await pg.locator('#nuLs [data-ntk="d:rt1"]').click(button='right'); await pg.wait_for_timeout(250)
  await pg.locator('#ctxMenu .cit',has_text='Cambiar la repetición').click(); await pg.wait_for_timeout(300)
  await pg.select_option('#rpS',label='No repetir'); await pg.click('#cdOK'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('S.diario.find(e=>e.id==="rt1").texto'); check(t=='- [ ] sacar la basura 4/1/2027',f'[{W}] «No repetir» quita la regla {t!r}')
correr(8859,c,(1280,412))
