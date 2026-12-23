from base import *
from poblar import poblar
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  check(await pg.locator('#iqG svg.ic').count()==1 and 'Guardar' not in await pg.inner_text('#iqG'),f'[{W}] Inicio: guardar es un ícono')
  d=pg.locator('.iqbox .btnDictar')
  check(await d.count()==1 and await d.locator('svg').count()==1 and 'Dictar' not in (await d.inner_text()),f'[{W}] Inicio: micrófono como ícono')
  await pg.fill('#iq','hoy fui al parque'); await pg.click('#iqG'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('S.diario.some(e=>/fui al parque/.test(e.texto))'),f'[{W}] el botón ícono sigue guardando')
  await pg.evaluate('()=>{TD.vista="dia";irModulo("dia");render()}'); await pg.wait_for_timeout(400)
  check(await pg.locator('#dNota').count()==1,f'[{W}] Agenda: sin caja de anotar; ＋ para nota completa (pedido del dueño)')
  await pg.evaluate('()=>{S.diario.push({id:"gc1",tipo:"evento",titulo:"Reunión de Google",texto:"",fecha:hoyISO(),hora:"15:00",franja:"",horaFin:"16:00",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[],gcal:{uid:"x",desc:"",cal:"",visto:""}});changed();render()}'); await pg.wait_for_timeout(300)
  check('Toca para anotar' not in await pg.inner_text('#view'),f'[{W}] Agenda: sin el texto «Toca para anotar…»')
  await pg.screenshot(path=f'/tmp/cap_{W}.png')
correr(8850,c,(1280,412))
