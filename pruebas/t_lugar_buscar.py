from base import *
import json
# Lugar nuevo desde Inicio: se busca por nombre (OpenStreetMap simulado) y se guarda con su ubicación. Datos sintéticos.
RES=[{"lat":"4.6058","lon":"-74.0556","name":"Cerro Prueba","display_name":"Cerro Prueba, Ciudad Ficticia, País"},{"lat":"48.85","lon":"2.29","name":"Cerro Prueba Lejano","display_name":"Cerro Prueba, Otro País"}]
async def c(pg,W):
  pedidos=[]
  async def ruta(route):
    pedidos.append(route.request.url);await route.fulfill(status=200,content_type="application/json",body=json.dumps(RES),headers={"Access-Control-Allow-Origin":"*"})
  await pg.route("https://nominatim.openstreetmap.org/**",ruta)
  await pg.evaluate('()=>{S.lugOSM=true;S.fichas=(S.fichas||[]).filter(f=>f.nombre!=="Cerro Prueba");irModulo("ini");render();const q=$("#iq");q.value="fuimos a Cerro Prueba con alguien";previewI()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>document.querySelector("[data-qa=\'+l\']").click()'); await pg.wait_for_timeout(800)
  check(len(pedidos)==1 and "Cerro%20Prueba" in pedidos[0],f'[{W}] al guardar el lugar lo busca por su nombre (y solo envía el nombre)')
  check(await pg.evaluate('$("#dlg").open&&document.querySelectorAll("[data-lbi]").length')==2,f'[{W}] muestra los resultados para elegir')
  await pg.evaluate('()=>document.querySelector("[data-lbi=\'0\']").click()'); await pg.wait_for_timeout(300)
  g=await pg.evaluate('JSON.stringify((S.fichas.find(f=>f.nombre==="Cerro Prueba").datos||{}).geo||null)')
  check('"lat":4.6058' in g,f'[{W}] el lugar queda con su ubicación {g}')
  # ficha sin ubicación: botón 🔎
  await pg.evaluate('()=>{const ah=new Date().toISOString();S.fichas.push({id:"zlb1",nombre:"Torre Ficticia",tipo:"lugar",alias:[],nota:"",creado:ah,editado:"",datos:{}});TD.vista="fichas";TD.ficha="zlb1";irModulo("dia")}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#lbFichaB")'),f'[{W}] la ficha de un lugar sin ubicación ofrece «Buscar en el mapa»')
  await pg.evaluate('()=>$("#lbFichaB").click()'); await pg.wait_for_timeout(600)
  await pg.evaluate('()=>{const b=[...document.querySelectorAll("#dlgF button")].find(x=>/solo el nombre/.test(x.textContent));b.click()}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!$("#dlg").open&&!(S.fichas.find(f=>f.id==="zlb1").datos||{}).geo'),f'[{W}] «Guardar solo el nombre» cierra sin cambiar nada')
  # apagado en Ajustes: no busca
  pedidos.clear();await pg.evaluate('()=>{S.lugOSM=false;irModulo("ini");render();const q=$("#iq");q.value="fuimos a Lomita Inventada";previewI()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const b=document.querySelector("[data-qa=\'+l\']");if(b)b.click()}'); await pg.wait_for_timeout(500)
  check(len(pedidos)==0,f'[{W}] con OpenStreetMap apagado no se envía nada')
  await pg.evaluate('()=>{S.lugOSM=true;S.fichas=S.fichas.filter(f=>!["Cerro Prueba","Torre Ficticia","Lomita Inventada"].includes(f.nombre));TD.ficha="";TD.vista="";$("#iq").value="";irModulo("ini")}')
correr(8933,c,(412,))
