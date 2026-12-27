# Intermediario: la clave del Worker se puede pegar (para usar el mismo Worker desde otro perfil de la casa). Datos sintéticos.
from base import *
async def c(pg,W):
  await pg.evaluate('()=>{S.calext=S.calext||{};S.calext.proxy="";S.calext.clave="";irModulo("fin");TAB="cfg";render()}'); await pg.wait_for_timeout(600)
  ok=await pg.evaluate('!!$("#cxK")&&!$("#cxK").readOnly')
  check(ok,f'[{W}] la clave se puede escribir/pegar')
  await pg.evaluate('()=>{$("#cxP").value="https://memphis.prueba.workers.dev";$("#cxK").value="abcdefghijklmnopqrstuvwxyz123456";$("#cxPG").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.calext.clave==="abcdefghijklmnopqrstuvwxyz123456"&&S.calext.proxy==="https://memphis.prueba.workers.dev"&&!$("#cxPT").disabled'),f'[{W}] Guardar toma la clave pegada y habilita Probar')
correr(8977,c,(412,))
