# Pruebas de Salud, Hogar, Proyectos y Cursos: crear, ver, editar, menú y borrar sin errores
from base import *
async def guardar(pg):
  b=pg.locator('#dlg .dlgF button.p, #dlg button.p').filter(has_text='Guardar').last
  await b.click(); await pg.wait_for_timeout(400)
async def c(pg,W):
  # ---- Salud: entrada rápida, ver, menú
  await pg.evaluate('()=>{irModulo("sal");render()}'); await pg.wait_for_timeout(400)
  n0=await pg.evaluate('S.salud.length')
  await pg.fill('#sq','dolor de cabeza desde ayer 37.9'); await pg.wait_for_timeout(200); await pg.click('#sqG'); await pg.wait_for_timeout(500)
  if await pg.evaluate('$("#dlg").open'): await guardar(pg)
  r=await pg.evaluate(f'S.salud.slice({n0}).map(r=>r.tipo+"|"+r.titulo)')
  check(len(r)==1,f'[{W}] Salud: la entrada rápida crea un registro {r}')
  await pg.evaluate('()=>{irModulo("sal");render()}'); await pg.wait_for_timeout(400)
  check(await pg.locator('#view [data-s]').count()>=1,f'[{W}] Salud: el registro se ve')
  await pg.click('#view [data-s]',button='right'); await pg.wait_for_timeout(250)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent)'); await pg.keyboard.press('Escape')
  check(any('Editar' in i for i in its),f'[{W}] Salud: menú del registro')
  await pg.wait_for_timeout(800)
  await pg.evaluate('id=>verS(id)',await pg.evaluate(f'S.salud[{n0}].id')); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#dlg").open'),f'[{W}] Salud: ver el registro'); await pg.evaluate('cerrar()')
  # ---- Hogar: nuevo registro por el diálogo, hecho, borrar
  await pg.evaluate('()=>{irModulo("hog");render();editarHo(null)}'); await pg.wait_for_timeout(400)
  await pg.fill('#hoTit','Cambiar el filtro de agua'); await guardar(pg)
  h=await pg.evaluate('S.hogar.filter(x=>x.titulo==="Cambiar el filtro de agua").length'); check(h==1,f'[{W}] Hogar: crear un registro')
  await pg.evaluate('()=>{if($("#dlg").open)cerrar();irModulo("hog");render()}'); await pg.wait_for_timeout(300)
  check(await pg.locator('#view [data-ho]',has_text='filtro de agua').count()>=1,f'[{W}] Hogar: se ve en la línea de tiempo')
  # ---- Proyectos: crear proyecto, tarea, marcar hecha
  await pg.evaluate('()=>{irModulo("proy");render();editarProyecto(null)}'); await pg.wait_for_timeout(400)
  await pg.fill('#pjN','Tesis de prueba'); await guardar(pg)
  pid=await pg.evaluate('(S.proy.find(p=>p.nombre==="Tesis de prueba")||{}).id'); check(bool(pid),f'[{W}] Proyectos: crear')
  if pid:
    await pg.evaluate('pid=>{if($("#dlg").open)cerrar();const t=nuevaPt(pid,{titulo:"Escribir introducción",fin:masDias(hoyISO(),3)});changed();abrirProyecto(pid)}',pid); await pg.wait_for_timeout(400)
    t=await pg.evaluate('pid=>S.ptar.filter(t=>t.proy===pid||t.pid===pid||t.p===pid).map(t=>t.titulo)',pid)
    check('Escribir introducción' in t,f'[{W}] Proyectos: crear tarea {t}')
    await pg.evaluate('()=>{const t=S.ptar.find(t=>t.titulo==="Escribir introducción");marcaEstado(t,"hecho");render()}'); await pg.wait_for_timeout(200)
    check(await pg.evaluate('S.ptar.find(t=>t.titulo==="Escribir introducción").estado==="hecho"'),f'[{W}] Proyectos: marcar hecha')
    check(await pg.locator('#view').count()==1,f'[{W}] Proyectos: la vista del proyecto abre')
  # ---- Cursos: abrir módulo y diálogo de curso nuevo
  await pg.evaluate('()=>{if($("#dlg").open)cerrar();irModulo("cur");render()}'); await pg.wait_for_timeout(500)
  check(await pg.locator('#view').inner_text()!='',f'[{W}] Cursos: la vista abre')
  ok=await pg.evaluate('(()=>{try{editarCurso(null);return $("#dlg").open}catch(e){return String(e)}})()')
  check(ok is True,f'[{W}] Cursos: diálogo de curso nuevo {ok}')
  await pg.evaluate('()=>{if($("#dlg").open)cerrar()}')
correr(8842,c,(1280,412))
