# Importar un SMS pegado no lo une con un cobro del mismo valor de otro día (ventana ±1 día para SMS); en la vista previa,
# las coincidencias dudosas (varios días y descripción distinta) quedan por defecto como «Anotar como nuevo» y se puede
# elegir. Solo datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('''()=>{const M=(id,f,est,o)=>Object.assign({id,fecha:f,valor:40000,cuenta:S.cuentas[0],tipo:"Gasto débito",desc:"",estab:est,categoria:"Suscripciones",concepto:est,nota:"",revisar:"",adjuntos:[],origen:"manual",conciliacion:""},o||{});
     S.mov.push(M("sm1","2026-12-24","Google Play"))}''')
  # ---------- SMS del 28 con el mismo valor: no se une con el del 24
  r=await pg.evaluate('''()=>{const rows=parseTexto("Bancolombia: Compraste COP40.000,00 en GOOGLE *PLAY con tu T.Cred *1234, el 28/12/2026 a las 10:15.",S.cuentas[0]);
     previsualizar(rows,"texto pegado");return {n:rows.length,f:rows[0]&&rows[0].fecha,acc:PREV.map(p=>p.acc)}}''')
  check(r['n']==1 and r['f']=='2026-12-28' and r['acc']==['nuevo'],f'[{W}] el SMS del 28 no se une con el cobro del 24 {r}')
  await pg.evaluate('()=>cerrar()')
  # ---------- SMS del 24 sí se une (mismo día)
  r=await pg.evaluate('''()=>{const rows=parseTexto("Bancolombia: Compraste COP40.000,00 en GOOGLE *PLAY con tu T.Cred *1234, el 24/12/2026 a las 10:15.",S.cuentas[0]);previsualizar(rows,"texto pegado");
     const p=PREV[0];return {acc:p.acc,con:p.con&&p.con.id,dudosa:p.dudosa,sel:(document.querySelector("[data-pc='0']")||{}).value}}''')
  check(r['acc']=='conc' and r['con']=='sm1' and not r['dudosa'] and r['sel']=='unir',f'[{W}] el SMS del mismo día sí propone unir {r}')
  await pg.evaluate('()=>cerrar()')
  # ---------- extracto (no SMS): 4 días y descripción distinta → dudosa, por defecto nuevo; elegir unir funciona
  r=await pg.evaluate('''()=>{const m=nuevo({fecha:"2026-12-28",cuenta:S.cuentas[0],desc:"PAGO PSE EMPRESA X",valor:40000,entra:false});previsualizar([m],"extracto");const p=PREV[0];
     return {acc:p.acc,dudosa:p.dudosa,dd:p.dd,sel:document.querySelector("[data-pc='0']").value,txt:document.querySelector("#dlgB tr[data-acc=conc]").innerText}}''')
  check(r['acc']=='conc' and r['dudosa'] and r['dd']==4 and r['sel']=='nuevo' and 'revisa' in r['txt'],f'[{W}] coincidencia dudosa: avisa y por defecto anota como nuevo {r}')
  n0=await pg.evaluate('()=>S.mov.length')
  await pg.evaluate('()=>{window.alert=()=>{};[...$("#dlgF").querySelectorAll("button")].find(b=>/Importar/.test(b.textContent)).click()}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({n:S.mov.length,orig:S.mov.some(m=>m.id==="sm1")})')
  check(r['n']==n0+1 and r['orig'],f'[{W}] «Anotar como nuevo» no toca el cobro anterior {r}')
  # misma descripción con 4 días (p. ej. tarjeta de crédito): propone unir
  r=await pg.evaluate('''()=>{const m=nuevo({fecha:"2026-12-28",cuenta:S.cuentas[0],desc:"GOOGLE PLAY YOUTUBE",valor:40000,entra:false});S.mov.push(Object.assign({},S.mov.find(x=>x.id==="sm1"),{id:"sm2"}));previsualizar([m],"extracto");const p=PREV[0];return {acc:p.acc,dudosa:p.dudosa,sel:(document.querySelector("[data-pc='0']")||{}).value}}''')
  check(r['acc']=='conc' and not r['dudosa'] and r['sel']=='unir',f'[{W}] con descripción parecida sí propone unir aunque haya días de diferencia {r}')
  await pg.evaluate('()=>cerrar()')
  check(await pg.evaluate('()=>txtParecido("COMPRA GOOGLE *PLAY","Google Play")&&!txtParecido("PAGO PSE EMPRESA X","Google Play")'),f'[{W}] el parecido de textos funciona')
  # ---------- unir y deshacer: al momento (aviso) y después (desde el movimiento)
  await pg.evaluate('''()=>{S.mov.push({id:"sm3",fecha:"2026-12-15",valor:55000,cuenta:S.cuentas[0],tipo:"Gasto débito",desc:"",estab:"Ferretería Sintética",categoria:"Hogar",concepto:"Taladro",nota:"mi nota",revisar:"",adjuntos:[],origen:"manual",conciliacion:""});
     S.venc=S.venc||[];S.venc.push({id:"sv3",tipo:"Garantía",titulo:"Taladro",comercio:"Ferretería Sintética",valor:55000,inicio:"2026-12-15",meses:12,vence:"2027-12-15",avisar:30,movId:"sm3",nota:"",estado:"activo",adjuntos:[],editado:""})}''')
  imp='()=>{window.alert=()=>{};const m=nuevo({fecha:"2026-12-15",cuenta:S.cuentas[0],desc:"COMPRA FERRETERIA SINTETICA",valor:55000,entra:false});window.__bid=m.id;previsualizar([m],"extracto");[...$("#dlgF").querySelectorAll("button")].find(b=>/Importar/.test(b.textContent)).click()}'
  await pg.evaluate(imp); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({orig:S.mov.some(m=>m.id==="sm3"),banco:(S.mov.find(m=>m.id===window.__bid)||{}).conciliacion,g:S.venc.find(v=>v.id==="sv3").movId===window.__bid,toast:$("#deshacer")&&$("#deshacer").classList.contains("on")})')
  check(not r['orig'] and r['banco']=='conciliado' and r['g'] and r['toast'],f'[{W}] unir pasa la garantía y ofrece deshacer {r}')
  await pg.evaluate('()=>$("#deshacer button").click()'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('()=>({orig:S.mov.some(m=>m.id==="sm3"),banco:S.mov.some(m=>m.id===window.__bid),g:S.venc.find(v=>v.id==="sv3").movId})')
  check(r['orig'] and not r['banco'] and r['g']=='sm3',f'[{W}] «Deshacer» deja todo como antes {r}')
  # unir otra vez y separar después desde el movimiento
  await pg.evaluate(imp); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{irModulo("fin");editar(window.__bid)}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>!!$("#dlgF .v6Sep")'),f'[{W}] el movimiento unido tiene «↩️ Deshacer unión»')
  await pg.evaluate('()=>{const c=window.confirm;window.confirm=()=>true;$("#dlgF .v6Sep").click();window.confirm=c}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>{const y=S.mov.find(m=>m.concepto==="Taladro"&&m.origen==="manual");const b=S.mov.find(m=>m.id===window.__bid);return {y:!!y,nota:y&&y.nota,g:y&&S.venc.find(v=>v.id==="sv3").movId===y.id,b:b&&b.conciliacion,bc:b&&b.concepto}}')
  check(r['y'] and r['nota']=='mi nota' and r['g'] and r['b']=='solo_banco' and not r['bc'],f'[{W}] «Deshacer unión» devuelve tu anotación con su garantía y deja el del banco aparte {r}')
  # ---------- notificación (Telegram/Bandeja) tomada como el mismo cobro: se puede anotar aparte
  r=await pg.evaluate('''()=>{const n0=S.mov.length;anotarNotifs([{fecha:"2026-12-24",valor:40000,desc:"COMPRA GOOGLE *PLAY",entra:false,cuenta:S.cuentas[0],banco:"Bancolombia"}],"mensaje");
     const t=$("#deshacer").innerText;$("#deshacer button").click();return {n0,n1:S.mov.length,t}}''')
  check('no se duplicó' in r['t'] and 'No es el mismo' in r['t'] and r['n1']==r['n0']+1,f'[{W}] «No es el mismo: anotarlo» lo anota aparte {r}')
correr(9003,c)
