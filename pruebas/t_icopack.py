from base import *
from poblar import poblar
async def c(pg,W):
  await poblar(pg)
  await pg.evaluate('()=>{TD.vista="dia";irModulo("dia");render()}'); await pg.wait_for_timeout(600)
  n=await pg.evaluate('document.querySelectorAll(".icow svg").length'); check(n>8,f'[{W}] Lucide: emojis de botones y pestañas pasan a íconos ({n})')
  tabs=await pg.evaluate('[...document.querySelectorAll("#view button")].slice(0,6).map(b=>b.textContent.trim())')
  check(not any(t.startswith('📅') or t.startswith('🔎') for t in tabs),f'[{W}] pestañas sin emoji {tabs}')
  # el contenido escrito por la persona no se toca
  await pg.evaluate('()=>{S.diario.push({id:"emo1",tipo:"nota",titulo:"",texto:"📅 mi emoji propio",fecha:hoyISO(),hora:"09:00",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});changed();render()}'); await pg.wait_for_timeout(400)
  check('📅 mi emoji propio' in await pg.inner_text('#view [data-d="emo1"]'),f'[{W}] el texto de las notas conserva sus emojis')
  # menú contextual
  await pg.click('#view [data-d="emo1"]',button='right'); await pg.wait_for_timeout(300)
  m=await pg.evaluate('document.querySelectorAll("#ctxMenu .cico svg").length'); check(m>=3,f'[{W}] el menú usa íconos ({m})')
  await pg.keyboard.press('Escape')
  # cambiar a Phosphor desde Ajustes
  await pg.evaluate('()=>{const d=document.createElement("div");d.className="aparien";$("#dlgB")?0:0;dlg("Apariencia","<div class=\\"aparien\\"></div>",[["Cerrar","",cerrar]])}'); await pg.wait_for_timeout(1200)
  check(await pg.locator('#icoCard [data-icok]').count()==6,f'[{W}] Ajustes › Apariencia ofrece 6 opciones de íconos')
  pv=await pg.evaluate('document.querySelectorAll("[data-icoprev=phosphor] svg").length'); check(pv==8,f'[{W}] vista previa de cada paquete ({pv})')
  await pg.click('[data-icok="phosphor"]'); await pg.wait_for_timeout(1500)
  await pg.fill('#uK',PASS); await pg.click('#uOK'); await pg.wait_for_timeout(3500)
  await pg.evaluate('()=>{if($("#dlg").open)cerrar();TD.vista="dia";irModulo("dia");render()}'); await pg.wait_for_timeout(800)
  vb=await pg.evaluate('[...new Set([...document.querySelectorAll(".icow svg")].map(s=>s.getAttribute("viewBox")))]')
  check('0 0 256 256' in vb,f'[{W}] con Phosphor los íconos cambian {vb}')
  nav=await pg.evaluate('document.querySelectorAll("#mods svg svg[viewBox=\\"0 0 256 256\\"]").length'); check(nav>=3,f'[{W}] la barra de abajo también usa Phosphor ({nav})')
  await pg.evaluate('localStorage.setItem("memphisIconos","lucide")')
correr(8851,c,(1280,412))
