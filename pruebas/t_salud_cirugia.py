# Salud: tipos nuevos «🏥 Cirugía / procedimiento» y «🛏️ Hospitalización» (aprobados dic 2026): se eligen, muestran
# los campos de médico, lugar, fecha de fin, medicamentos e incapacidad, se guardan y sobreviven a la carga. Sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('()=>{irModulo("sal");editarS(null)}'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('()=>[...document.querySelectorAll("#dlgB [data-stp]")].map(b=>b.textContent.trim())')
  check(any('Cirugía' in x for x in t) and any('Hospitalización' in x for x in t),f'[{W}] el editor ofrece Cirugía y Hospitalización {t}')
  await pg.evaluate('()=>document.querySelector("#dlgB [data-stp=cirugia]").click()'); await pg.wait_for_timeout(200)
  v=await pg.evaluate('()=>({med:!!$("#seMed")&&$("#seMed").offsetParent!==null||!!($("#seMed")&&$("#seMed").closest("details")),ff:!!$("#seFF"),on:document.querySelector("#dlgB [data-stp=cirugia]").classList.contains("on")})')
  check(v['on'] and v['med'] and v['ff'],f'[{W}] Cirugía muestra médico y fecha de fin {v}')
  await pg.evaluate('()=>{$("#seT").value="Cirugía de menisco";if($("#seMed"))$("#seMed").value="Dra. Ana";if($("#seEsp"))$("#seEsp").value="Ortopedia"}')
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent.trim()==="Guardar").click()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('()=>{const x=S.salud.find(y=>y.titulo==="Cirugía de menisco");return x&&{t:x.tipo,m:x.medico,e:x.esp}}')
  check(r and r['t']=='cirugia' and r['m']=='Dra. Ana' and r['e']=='Ortopedia',f'[{W}] se guarda como cirugía con su médico {r}')
  # sobrevive al normalizador
  r=await pg.evaluate('''()=>{const st=JSON.parse(JSON.stringify(S));st.salud.push(Object.assign({},st.salud.find(y=>y.titulo==="Cirugía de menisco"),{id:"hz9",tipo:"hospital",titulo:"Hospitalizado 3 días"}));const out=migrar(st)||st;
     return out.salud.filter(y=>["Cirugía de menisco","Hospitalizado 3 días"].includes(y.titulo)).map(y=>y.tipo)}''')
  check(sorted(r)==['cirugia','hospital'],f'[{W}] los tipos nuevos se conservan al cargar {r}')
  # el texto libre los reconoce
  r=await pg.evaluate('()=>[leerSalud("me operaron de apendicitis ayer").tipo,leerSalud("Ana estuvo hospitalizada en la clínica").tipo]')
  check(r==['cirugia','hospital'],f'[{W}] escribir «me operaron» o «hospitalizada» elige el tipo {r}')
  # aparecen como próximas en Salud si son futuras
  await pg.evaluate('()=>{const x=S.salud.find(y=>y.titulo==="Cirugía de menisco");x.fecha=masDias(hoyISO(),5);render()}'); await pg.wait_for_timeout(300)
  check('Cirugía de menisco' in await pg.evaluate('()=>$("#view").innerText'),f'[{W}] una cirugía futura sale entre lo próximo')
correr(9004,c)
