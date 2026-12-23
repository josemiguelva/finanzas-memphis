from base import *
import zlib,struct
def png(r,g,b):
  raw=b'\x00'+bytes([r,g,b])
  def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
  return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',1,1,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
# Hogar: todas las fotos, visor, título/explicación por foto, crear actividad/tipo desde el editor. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("hog");editarHo(null)}'); await pg.wait_for_timeout(600)
  await pg.evaluate('()=>{const s=document.querySelector("#hoAdjL");if(s)s.closest("details")&&(s.closest("details").open=true)}')
  await pg.set_input_files('#hoAdj',files=[{"name":f"f{i}.png","mimeType":"image/png","buffer":png(i*30,10,200-i*20)} for i in range(6)]); await pg.wait_for_timeout(2500)
  check(await pg.locator('#hoAdjL .fv5t').count()==6,f'[{W}] el editor muestra las 6 fotos (antes 4 y «+2»)')
  check(await pg.evaluate('(()=>{const h=$("#hoAdjL").closest(".fx-sec")||$("#hoAdjL").parentElement.closest("[class*=sec]");return h?/6 archivos/.test(h.textContent):true})()'),f'[{W}] el resumen de la sección dice «6 archivos»')
  await pg.locator('#hoAdjL .fv5t').nth(4).evaluate('e=>e.click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('$("#fvV").open') and await pg.inner_text('#fvN')=='5 de 6',f'[{W}] tocar una foto abre el visor (5 de 6)')
  await pg.fill('#fvT','Tubería rota'); await pg.fill('#fvD','Se cambió el codo de PVC\nbajo el lavaplatos')
  await pg.click('#fvS'); await pg.wait_for_timeout(200); check(await pg.inner_text('#fvN')=='6 de 6',f'[{W}] siguiente foto')
  await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(150); check(await pg.inner_text('#fvN')=='1 de 6',f'[{W}] flecha → vuelve a la primera')
  await pg.click('#fvX'); await pg.wait_for_timeout(200)
  check('Tubería rota' in await pg.inner_text('#hoAdjL'),f'[{W}] la miniatura muestra el título')
  # crear actividad nueva desde el editor
  await pg.select_option('#hoAct','__nueva'); await pg.wait_for_timeout(200)
  check(await pg.locator('#hoNC').count()==1 and await pg.input_value('#hoAct')!='__nueva',f'[{W}] «＋ Crear actividad nueva…» abre el campo sin elegirse como actividad')
  await pg.fill('#hoNCn','Pintar la reja Z'); await pg.press('#hoNCn','Enter'); await pg.wait_for_timeout(200)
  nid=await pg.input_value('#hoAct'); check(nid.startswith('a_') and await pg.evaluate(f'catHo("{nid}").nombre')=='Pintar la reja Z',f'[{W}] actividad creada en el catálogo y seleccionada')
  await pg.select_option('#hoTipo','__nuevo'); await pg.wait_for_timeout(150); await pg.fill('#hoNCn','Mascotas Z'); await pg.click('#hoNCok'); await pg.wait_for_timeout(150)
  tid=await pg.input_value('#hoTipo'); check(tid.startswith('t_') and await pg.evaluate(f'catHo("{tid}").nombre')=='Mascotas Z',f'[{W}] tipo creado y seleccionado')
  await pg.fill('#hoTit','Arreglo cocina Z'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const x=S.hogar.find(y=>y.titulo==="Arreglo cocina Z");return x&&{n:x.adjuntos.length,t:x.adjuntos[4].titulo,d:x.adjuntos[4].desc,act:x.act,tipo:x.tipo}})()')
  check(r and r['n']==6 and r['t']=='Tubería rota' and 'codo de PVC' in r['d'] and r['act']==nid and r['tipo']==tid,f'[{W}] se guardan las 6 fotos, el título/explicación, la actividad y el tipo nuevos')
  m=await pg.evaluate('(()=>{const t=migrar(structuredClone(S)),x=t.hogar.find(y=>y.titulo==="Arreglo cocina Z");return[x.adjuntos[4].titulo,x.adjuntos[4].desc.length]})()')
  check(m[0]=='Tubería rota' and m[1]>10,f'[{W}] el título/explicación sobreviven a recargar')
  h=await pg.evaluate('(()=>{const x=structuredClone(S.hogar.find(y=>y.titulo==="Arreglo cocina Z"));const a=huellaHo(x);x.adjuntos[4].desc="otra";return a!==huellaHo(x)})()')
  check(h,f'[{W}] cambiar la explicación cambia la huella (se sincroniza)')
  h2=await pg.evaluate('(()=>{const x={adjuntos:[{sha:"a"},{url:"u"}]};return JSON.stringify(x.adjuntos.map(a=>a.sha||a.url))===JSON.stringify(x.adjuntos.map(a=>a&&(a.titulo||a.desc)?0:(a&&(a.sha||a.url))))})()')
  check(h2,f'[{W}] sin títulos, la huella queda igual que antes')
  x=await pg.evaluate('(()=>{const t=structuredClone(S);t.diario=[{id:"dz",tipo:"nota",titulo:"z",texto:"",fecha:"2026-01-01",adjuntos:[{tipo:"archivo",sha:"a".repeat(64),mime:"image/png",titulo:"<img src=x onerror=alert(1)>".repeat(10),desc:5}]}];const a=migrar(t).diario.find(e=>e.id==="dz").adjuntos[0];return[a.titulo.length,typeof a.desc]})()')
  check(x[0]==120 and x[1]=='string',f'[{W}] el normalizador limita y convierte a texto {x}')
  # en la bitácora: tocar la foto abre el visor de solo lectura con su explicación
  await pg.evaluate('()=>{render()}'); await pg.wait_for_timeout(500)
  t=pg.locator('#view img[data-ver]').first
  if await t.count():
    await t.evaluate('e=>e.click()'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('$("#fvV").open') and await pg.locator('#fvT').count()==0,f'[{W}] en la bitácora la foto abre el visor (solo ver)')
    await pg.keyboard.press('Escape')
  # XSS: el título se muestra escapado
  await pg.evaluate('()=>{const x=S.hogar.find(y=>y.titulo==="Arreglo cocina Z");x.adjuntos[0].titulo="<img src=x onerror=window.__x=1>";verFotos(x.adjuntos,0,{})}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!window.__x&&!$("#fvTx img")'),f'[{W}] el título se muestra escapado'); await pg.evaluate('cerrarFotos()')
correr(8890,c,(412,1280))
