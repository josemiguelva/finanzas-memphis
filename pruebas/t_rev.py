from base import *
from poblar import poblar
async def c(pg,W):
  await poblar(pg)
  await pg.evaluate('()=>{S.diario.push({id:"tv1",tipo:"nota",titulo:"",texto:"- [ ] enviar informe 15/12",fecha:"2026-12-14",hora:"09:00",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:"2026-12-14T14:00:00.000Z",editado:"",fijado:false,versiones:[]},{id:"tv2",tipo:"nota",titulo:"",texto:"- [ ] pagar matrícula 18/12",fecha:"2026-12-14",hora:"09:00",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:"2026-12-14T14:00:00.000Z",editado:"",fijado:false,versiones:[]});localStorage.removeItem("memphisRevSem");changed();irModulo("ini");render()}')
  await pg.wait_for_timeout(500)
  # 22 dic 2026 es martes: no toca la tarjeta, pero hay enlace
  check(await pg.locator('#rsLink').count()==1 and await pg.locator('#rsCard').count()==0,f'[{W}] martes: enlace a la revisión, sin tarjeta')
  await pg.click('#rsLink'); await pg.wait_for_timeout(400)
  txt=await pg.evaluate('$("#dlgB").innerText')
  check('Tareas vencidas' in txt and 'enviar informe' in txt and 'Próximos 7 días' in txt and 'Cita médica' in txt and 'La semana en plata' in txt and 'Por ordenar' in txt,f'[{W}] la revisión muestra los cuatro bloques')
  await pg.locator('.rsF',has_text='enviar informe').locator('[data-rsh]').click(); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.diario.find(e=>e.id==="tv1").texto.startsWith("- [x]")'),f'[{W}] «Hecha» marca la tarea')
  await pg.locator('.rsF',has_text='pagar matrícula').locator('[data-rsm]').click(); await pg.wait_for_timeout(200)
  await pg.fill('#rsD','2026-12-27'); await pg.click('#cdOK'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('S.diario.find(e=>e.id==="tv2").texto'); check(t=='- [ ] pagar matrícula 27/12',f'[{W}] «Mover» cambia la fecha de la tarea {t!r}')
  await pg.locator('#dlg button',has_text='Terminé').click(); await pg.wait_for_timeout(300)
  check(await pg.evaluate('localStorage.getItem("memphisRevSem")===hoyISO()'),f'[{W}] queda registrada la revisión')
correr(8840,c,(1280,412))
# domingo: aparece la tarjeta
async def d(pg,W):
  await pg.evaluate('()=>{localStorage.removeItem("memphisRevSem");irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  check(await pg.locator('#rsCard').count()==1,f'[{W}] domingo: tarjeta en el Inicio')
  await pg.click('#rsGo'); await pg.wait_for_timeout(300); check(await pg.evaluate('$("#dlg").open'),f'[{W}] «Empezar» abre la revisión')
correr(8841,d,(412,),fecha='2026-12-27T10:00:00-05:00')
