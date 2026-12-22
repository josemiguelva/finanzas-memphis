from base import *
async def c(pg,W):
  await pg.evaluate("""()=>{const h=hoyISO();S.diario.push({id:"evc",tipo:"evento",titulo:"Reunión de prueba",texto:"",fecha:h,hora:"17:00",horaFin:"18:00",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});changed();irModulo("dia");render()}""")
  await pg.wait_for_timeout(500)
  await pg.click('#view [data-d="evc"]',button='right'); await pg.wait_for_timeout(300)
  check(await pg.locator('#ctxMenu').count()==1,f'[{W}] abre el menú con clic derecho')
  await pg.evaluate('()=>{const m=$("#ctxMenu");m.style.maxHeight="160px"}')
  box=await pg.locator('#ctxMenu').bounding_box(); await pg.mouse.move(box['x']+20,box['y']+40); await pg.mouse.wheel(0,120); await pg.wait_for_timeout(300)
  check(await pg.locator('#ctxMenu').count()==1 and await pg.evaluate('$("#ctxMenu").scrollTop')>0,f'[{W}] la rueda desplaza el menú sin cerrarlo')
  for _ in range(6): await pg.keyboard.press('ArrowDown')
  await pg.wait_for_timeout(300); check(await pg.locator('#ctxMenu').count()==1 and await pg.locator('#ctxMenu .cit.on').count()==1,f'[{W}] las flechas recorren el menú sin cerrarlo')
  await pg.mouse.move(5,500); await pg.evaluate('window.scrollBy(0,200);document.scrollingElement.dispatchEvent(new Event("scroll"))'); await pg.wait_for_timeout(300)
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200); check(await pg.locator('#ctxMenu').count()==0,f'[{W}] Escape lo cierra')
correr(8815,c,(1280,))
