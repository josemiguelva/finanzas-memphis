from base import *
# Huella: si la llave no avisa PRF al crearla, se prueba igual; si no entrega el secreto, aviso con pasos. Autenticador sintético (CDP).
async def c(pg,W):
  cdp=await pg.context.new_cdp_session(pg); await cdp.send("WebAuthn.enable")
  async def probar(prf):
    r=await cdp.send("WebAuthn.addVirtualAuthenticator",{"options":{"protocol":"ctap2","ctap2Version":"ctap2_1","transport":"internal","hasResidentKey":True,"hasUserVerification":True,"isUserVerified":True,"hasPrf":prf,"automaticPresenceSimulation":True}})
    await pg.evaluate('()=>{huSet(null);window.pedirClave=async()=>window.__clave;window.abrirSobre=async()=>true}')
    await pg.evaluate('()=>{window.__clave="clave-sintetica";return activarHuella()}'); await pg.wait_for_timeout(500)
    await cdp.send("WebAuthn.removeVirtualAuthenticator",{"authenticatorId":r["authenticatorId"]})
  await probar(True)
  check(await pg.evaluate('!!huGet()'),f'[{W}] con un gestor que entrega PRF, la huella se activa')
  await probar(False)
  check(await pg.evaluate('!huGet()&&$("#dlg").open&&$("#dlgH").textContent.includes("huella")&&$("#dlgB").textContent.includes("PRF")'),f'[{W}] sin PRF no se activa y explica qué hacer')
  await pg.evaluate('()=>{cerrar();huSet(null)}')
correr(8948,c,(412,))
