from base import *
async def c(pg,W):
  movil=W<800
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=S.fichas||[];S.fichas.push({id:"fp1",nombre:"Ana Prueba",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{}});changed();irModulo("bib");TB.vista="notas";render()}''')
  await pg.wait_for_timeout(400)
  await pg.click('#nuLs .nuR:has-text("Viaje")'); await pg.wait_for_timeout(300)
  check(await pg.locator('#nuPer').count()==1 and await pg.locator('#nuRelW #relBox').count()==1,f'[{W}] personas y relacionado en la nota')
  await pg.click('#nuPer [data-ps="fp1"]') if await pg.locator('#nuPer [data-ps="fp1"]').count() else None
  if not await pg.evaluate('ligados("b:b3").some(v=>v.key==="f:fp1")'):
    await pg.fill('#nuPer .ps4q','Ana'); await pg.wait_for_timeout(150); await pg.click('#nuPer .ps4s [data-ps="fp1"]')
  await pg.wait_for_timeout(200)
  check(await pg.evaluate('ligados("b:b3").some(v=>v.key==="f:fp1")'),f'[{W}] persona ligada a la nota')
  check('Ana Prueba' in await pg.inner_text('#nuRelW #relBox'),f'[{W}] aparece en Relacionado')
  # abrir y cerrar otra ventana no rompe el panel
  await pg.evaluate('editar("m1")'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!document.querySelector("#dlgB #relBox")&&document.querySelector("#dlgB #relBox").dataset.key==="m:m1"'),f'[{W}] la ventana tiene su propio Relacionado')
  await pg.evaluate('cerrar()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.querySelectorAll("#relBox").length===1&&$("#relBox").dataset.key==="b:b3"'),f'[{W}] al cerrar vuelve el de la nota')
  # mover de libreta
  if not movil:
    await pg.locator('#nuLs .nuR:has-text("Viaje")').drag_to(pg.locator('#nuS [data-ns="lib"][data-nv="Trabajo/UNAL"]')); await pg.wait_for_timeout(300)
    r=await pg.evaluate('S.biblio.find(x=>x.id==="b3").coleccion'); check(r=='Trabajo/UNAL',f'[{W}] arrastrar a una libreta ({r})')
    await pg.locator('#nuLs .nuR:has-text("Viaje")').drag_to(pg.locator('#nuS [data-ns="sinlib"]')); await pg.wait_for_timeout(300)
    r=await pg.evaluate('S.biblio.find(x=>x.id==="b3").coleccion'); check(r=='',f'[{W}] arrastrar a «Sin libreta» ({r})')
  await pg.click('#nuMas'); await pg.wait_for_timeout(150); await pg.click('[data-nm=mov]'); await pg.wait_for_timeout(150)
  await pg.click('[data-nmv="Trabajo"]'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('[S.biblio.find(x=>x.id==="b3").coleccion,$("#nuLib").value]'); check(r==['Trabajo','Trabajo'],f'[{W}] mover desde el menú {r}')
  await pg.screenshot(path=f'notas2_{W}.png',full_page=False)
correr(8804,c,(1280,412))
