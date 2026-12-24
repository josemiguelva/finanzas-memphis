from base import *
# Tareas en Inicio: el texto largo usa el ancho disponible (no una columna de pocas letras). Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO();S.diario=S.diario||[];S.diario.push({id:"dTF1",fecha:h,tipo:"nota",titulo:"",texto:"- [ ] Recordarme y avisarme ahora salir para entregar los regalos de prueba sintética el "+h+" a las 17:24",etiquetas:[],adjuntos:[]});irModulo("ini");render()}'''); await pg.wait_for_timeout(600)
  r=await pg.evaluate('''(()=>{const f=[...document.querySelectorAll(".tarea-f")].find(x=>x.textContent.includes("Recordarme"));if(!f)return null;const t=f.querySelector(".tt").getBoundingClientRect(),c=f.getBoundingClientRect();return [Math.round(t.width),Math.round(c.width),Math.round(t.height)]})()''')
  check(r is not None,f'[{W}] la tarea aparece en Inicio')
  if r: check((r[0]>=r[1]*0.75 if W<700 else r[0]>=r[1]*0.45) and r[2]<200,f'[{W}] el texto usa casi todo el ancho ({r[0]} de {r[1]} px, alto {r[2]} px)')
  await pg.screenshot(path=f'/home/claude/scratch/tf_{W}.png')
correr(8961,c,(412,1280))
