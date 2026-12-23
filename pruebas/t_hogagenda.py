from base import *
# Las actividades de Hogar salen en la agenda del Inicio y en la franja semanal. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{const ah=new Date().toISOString();S.hogar=S.hogar||[];S.hogar.push(normHo({id:"hz1",titulo:"Arreglo agenda Z",fecha:hoyISO(),hora:"18:30",hecho:false,creado:ah,editado:ah,quien:yoHo()}));changed();irModulo("ini");render()}')
  await pg.wait_for_timeout(700)
  t=await pg.inner_text('#view'); check('Arreglo agenda Z' in t,f'[{W}] la actividad de Hogar sale en el Inicio')
  d=await pg.evaluate('itemsDia(hoyISO()).some(x=>x.k==="ho"&&x.h.titulo==="Arreglo agenda Z")'); check(d,f'[{W}] y en la franja semanal (itemsDia)')
  await pg.evaluate('()=>{irModulo("dia");TD.vista="dia";TD.fecha=hoyISO();render()}'); await pg.wait_for_timeout(500)
  check('Arreglo agenda Z' in await pg.inner_text('#view'),f'[{W}] y en el Diario (Día)')
correr(8894,c,(412,1280))
