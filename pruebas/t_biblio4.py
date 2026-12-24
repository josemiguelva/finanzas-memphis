from base import *
# 📚 Biblioteca 4: editor de notas con el formato moderno, sin perder funciones. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{window.__dl=[];window.__ac=true;window.confirm=m=>{window.__dl.push(String(m));return window.__ac}}')
  await pg.evaluate('()=>{irModulo("bib");render();editarB(null,{tipo:"nota"})}'); await pg.wait_for_timeout(700)
  check('Nueva nota' in await pg.inner_text('#dlgH') and 'Biblioteca · Nota' in await pg.inner_text('#b4Ctx'),f'[{W}] encabezado «Nueva nota» con contexto')
  h=await pg.evaluate('document.querySelector("#dlgB .b4-tipos").getBoundingClientRect().height'); check(h<70,f'[{W}] los 9 tipos van en una fila compacta ({round(h)} px)')
  await pg.locator('#dlgB [data-btp="referencia"]').click(); await pg.wait_for_timeout(150)
  check('Referencia' in await pg.inner_text('#b4Ctx') and await pg.locator('#bA').is_visible() and await pg.get_attribute('#dlgB [data-btp="referencia"]','aria-checked')=='true',f'[{W}] al cambiar el tipo cambia el contexto y aparecen sus campos (autores)')
  await pg.locator('#dlgB [data-btp="nota"]').click()
  check(await pg.locator('label.b4-tit #bT').count()==1,f'[{W}] el título tiene su etiqueta')
  if W>=760: check(await pg.locator('#dlgB .b4-tb [data-mk="**"]').is_visible() and await pg.locator('#bWk').is_visible(),f'[{W}] en el PC la barra de formato muestra Negrita y [[ ]]')
  else: check(not await pg.locator('#dlgB .b4-tb [data-mk="**"]').is_visible() and await pg.locator('#bWk').is_visible(),f'[{W}] en el celular se respeta la barra única sobre el teclado (sin Negrita arriba)')
  check(await pg.locator('#dlgB details.fx-sec[open]').count()==0,f'[{W}] las secciones empiezan cerradas')
  last=await pg.evaluate('(()=>{const B=document.querySelector("#dlgB");const k=[...B.children].filter(e=>!e.hidden&&getComputedStyle(e).display!=="none");return k[k.length-1].className})()'); check('b4-priv' in last,f'[{W}] «privada» queda al final')
  # escribir con formato sigue funcionando
  await pg.fill('#bT','Nota B4 Z'); await pg.fill('#bX','hola'); await pg.evaluate('()=>{const x=$("#bX");x.setSelectionRange(0,4)}'); await pg.evaluate('()=>document.querySelector("#dlgB [data-mk=\'**\']").click()')
  check('**hola**' in await pg.input_value('#bX'),f'[{W}] Negrita sigue aplicando el formato')
  # cambios sin guardar
  await pg.evaluate('()=>{window.__ac=false;window.__dl=[]}'); await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent.trim()==="Cancelar").click()'); await pg.wait_for_timeout(250)
  check(await pg.evaluate('$("#dlg").open') and any('sin guardar' in m for m in await pg.evaluate('window.__dl')),f'[{W}] Cancelar con cambios pregunta antes de descartar')
  await pg.evaluate('()=>{window.__ac=true}')
  # guardar con privada
  check(await pg.locator('.b4-priv #dePriv').count()==1 and await pg.locator('#dePriv').is_enabled(),f'[{W}] la casilla privada (#dePriv) sigue en el formulario, al final')
  await pg.evaluate('()=>document.querySelector("#dlgF button.p").click()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const x=(S.biblio||[]).find(y=>y.titulo==="Nota B4 Z");return x?[x.texto]:null})()')
  check(r and '**hola**' in r[0],f'[{W}] la nota se guarda con su texto {r}')
  # editar: Guardar cambios y papelera discreta
  nid=await pg.evaluate('(S.biblio||[]).find(y=>y.titulo==="Nota B4 Z").id'); await pg.evaluate(f'()=>editarB("{nid}")'); await pg.wait_for_timeout(500)
  check('Editar nota' in await pg.inner_text('#dlgH') and 'Guardar cambios' in await pg.inner_text('#dlgF') and await pg.get_attribute('#dlgF .ho6-del','aria-label')=='Borrar nota',f'[{W}] editar: «Guardar cambios» y 🗑 con nombre accesible')
  await pg.evaluate('()=>{window.__dl=[]}'); await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent.trim()==="Cancelar").click()'); await pg.wait_for_timeout(250)
  check(not await pg.evaluate('$("#dlg").open') and not await pg.evaluate('window.__dl.length'),f'[{W}] sin cambios cierra sin preguntar')
  # el aviso de Hogar sigue funcionando (las dos protecciones conviven)
  await pg.evaluate('()=>{irModulo("hog");editarHo(null)}'); await pg.wait_for_timeout(600); await pg.fill('#hoTit','Cambio Z'); await pg.evaluate('()=>{window.__ac=false;window.__dl=[]}')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent.trim()==="Cancelar").click()'); await pg.wait_for_timeout(250)
  check(await pg.evaluate('$("#dlg").open') and any('actividad' in m for m in await pg.evaluate('window.__dl')),f'[{W}] el aviso de Hogar sigue activo'); await pg.evaluate('()=>{window.__ac=true;cerrar()}')
correr(8994,c,(412,1280))
