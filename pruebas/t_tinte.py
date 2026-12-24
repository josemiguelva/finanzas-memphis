from base import *
# Tinte de fondo por módulo y confeti al tocar aunque el sistema pida menos animaciones. Datos sintéticos.
async def c(pg,W):
  bg=lambda: pg.evaluate('getComputedStyle(document.body).backgroundColor')
  await pg.evaluate('()=>{irModulo("fin");render()}'); await pg.wait_for_timeout(300); f1=await bg()
  await pg.evaluate('()=>{irModulo("sal");render()}'); await pg.wait_for_timeout(300); s1=await bg()
  check(f1!=s1,f'[{W}] por defecto (muy leve) Finanzas y Salud tienen fondo distinto {f1} {s1}')
  await pg.evaluate('()=>apariencia()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.querySelectorAll("#tnPrev .tn-m").length')==8,f'[{W}] Apariencia muestra las 8 miniaturas')
  await pg.evaluate('()=>document.querySelector("[data-tn=\'0\']").click()'); await pg.wait_for_timeout(300)
  s0=await bg(); check(s0!=s1 and await pg.evaluate('localStorage.getItem("memphisTinte")')=="0",f'[{W}] «Sin color» quita el tinte al instante')
  await pg.evaluate('()=>document.querySelector("[data-tn=\'3\']").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.documentElement.dataset.tinte')=="3",f'[{W}] «Notorio» se aplica')
  await pg.evaluate('()=>{document.querySelector("[data-tn=\'1\']").click();cerrar()}')
  # confeti con reducción de movimiento: al tocar sí aparece
  await pg.emulate_media(reduced_motion="reduce")
  await pg.evaluate('()=>{window.__fzFecha="2026-12-24";localStorage.removeItem("memphisFiestaMov");localStorage.removeItem("memphisFiestaMin");irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>$("#fiesta").click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('!!document.getElementById("fzCanvas")'),f'[{W}] con «reducir animaciones» (Windows), tocar la celebración muestra el confeti')
  await pg.evaluate('()=>cerrar()'); await pg.emulate_media(reduced_motion="no-preference")
correr(8963,c,(412,1280))
