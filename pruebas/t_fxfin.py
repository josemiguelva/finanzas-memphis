from base import *
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("fin");editar(S.mov[0].id)}'); await pg.wait_for_timeout(800)
  check(await pg.evaluate('!!document.querySelector("#dlg.fx-f .fx-valor #eV")'),f'[{W}] el valor queda destacado')
  check(await pg.evaluate('!!document.querySelector(".fx-valor #eMon")'),f'[{W}] la moneda queda junto al valor')
  t=await pg.evaluate('[...document.querySelectorAll("#ed5T [data-e5]")].map(b=>b.textContent.trim())'); check(t[0].startswith('Movimiento') and t[1].startswith('Banco') and t[2].startswith('Soportes'),f'[{W}] pestañas Movimiento · Banco · Soportes {t}')
  sin=await pg.evaluate('[...document.querySelectorAll("#dlgB [id]")].map(e=>e.id).filter(i=>/^(e[A-Z]|adj|lg|ps4|v6|rel|v[A-Z])/.test(i)&&!FXF_TAB[i]&&!/^(eVenc.|eQ.|eMon.)/.test(i))'); check(not sin,f'[{W}] todos los campos conocidos están en el mapa {sin}')
  check(await pg.locator('#eRt').count()==0,f'[{W}] ya no aparece lo tributario (renta)')
  ids=["eF","eH","eV","eC","eP","eT","eE","eK","eTC","eDv","eMon","eCo","eD","eN","eR","adjL","adjT","adjF","adjC","adjU","adjAdd","eVenc"]
  falt=await pg.evaluate(f'{json.dumps(ids)}.filter(i=>!document.getElementById(i))'); check(not falt,f'[{W}] todos los controles siguen {falt}')
  await pg.screenshot(path=f'fx_mov_{W}.png')
  m0=await pg.evaluate('JSON.stringify(S.mov[0])')
  # cambiar de pestaña conserva lo escrito y guardar conserva todo
  check(await pg.evaluate('!!$("#eN").closest(\'[data-e5p="esen"]\')'),f'[{W}] la 💬 nota está en la primera pestaña')
  await pg.fill('#eN','Factura 123'); await pg.click('[data-e5="ban"]'); await pg.click('.fx-sec[data-fx="revision"] summary'); await pg.fill('#eR','revisar esto')
  await pg.screenshot(path=f'fx_ban_{W}.png')
  await pg.click('[data-e5="sop"]'); await pg.screenshot(path=f'fx_sop_{W}.png'); await pg.click('[data-e5="esen"]'); await pg.fill('#eV','12345')
  await pg.click('[data-e5="ban"]'); await pg.click('[data-e5="esen"]'); check(await pg.input_value('#eN')=='Factura 123' and await pg.input_value('#eR')=='revisar esto',f'[{W}] cambiar de pestaña conserva lo escrito')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  m=await pg.evaluate('S.mov[0]'); check(m['nota']=='Factura 123' and m['revisar']=='revisar esto' and m['valor']==12345,f'[{W}] se guarda el registro completo')
  # ingreso: rótulo cambia; vuelve al cambiar
  await pg.evaluate('()=>editar(S.mov[0].id)'); await pg.wait_for_timeout(700)
  await pg.select_option('#eT','Ingreso otro'); await pg.wait_for_timeout(150)
  l=await pg.evaluate('$("#eE").closest("div").querySelector("label").textContent'); check(l=='De quién viene',f'[{W}] rótulo de ingreso «{l}»')
  await pg.select_option('#eT','Gasto débito'); await pg.wait_for_timeout(150)
  l=await pg.evaluate('$("#eE").closest("div").querySelector("label").textContent'); check(l.startswith('Establecimiento'),f'[{W}] rótulo vuelve «{l}»')
  await pg.evaluate('cerrar()')
  # tarjeta: financiación aparece
  await pg.evaluate('()=>{const tc=S.cuentas.find(c=>isTC(c));editar(null);if(tc){$("#eC").value=tc;$("#eC").dispatchEvent(new Event("input",{bubbles:true}))}}'); await pg.wait_for_timeout(700)
  if await pg.evaluate('S.cuentas.some(c=>isTC(c))'):
    check(await pg.evaluate('!document.querySelector(\'.fx-sec[data-fx="financiacion"]\').hidden'),f'[{W}] con tarjeta aparece Financiación')
  await pg.evaluate('cerrar()')
correr(8884,c,(1280,412))

async def c2(pg,W):
  await pg.evaluate('()=>{irModulo("fin");editar(S.mov[0].id)}'); await pg.wait_for_timeout(900)
  h=await pg.evaluate('$("#ed5T").getBoundingClientRect().height'); check(h>=36,f'[{W}] las pestañas se ven completas en el celular ({h:.0f} px)')
  check(await pg.is_visible('[data-e5="ban"]'),f'[{W}] se puede tocar Banco')
correr(8891,c2,(360,412))
