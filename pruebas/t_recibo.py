from base import *
import base64,struct,zlib
def png():
  raw=b''.join(b'\x00'+b'\xff\xff\xff'*80 for _ in range(120));c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
  return b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',80,120,8,2,0,0,0))+c(b'IDAT',zlib.compress(raw))+c(b'IEND',b'')
async def c(pg,W):
  llamadas=[]
  async def rt(route):
    b=route.request.post_data_json;llamadas.append(b['tarea'])
    await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='{"comercio":"Panadería La Espiga","fecha":"2026-12-21","total":18500,"moneda":"COP","categoria":"Mercado"}')
  await pg.route('https://prueba.workers.dev/ia',rt)
  await pg.evaluate('()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://prueba.workers.dev",clave:"k".repeat(32)});S.ia={on:true,excl:["sal"]};window.leerTextoImagen=async()=>"SUPERMERCADO PRUEBA\\nTOTAL $ 7.300\\n20/12/2026";changed()}')
  b64=base64.b64encode(png()).decode()
  n0=await pg.evaluate('S.mov.length')
  await pg.evaluate('async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));await reciboAGasto(new File([u],"recibo.png",{type:"image/png"}),{abrir:false})}',b64)
  m=await pg.evaluate(f'S.mov.slice({n0}).map(m=>[m.estab,Math.abs(m.valor),m.fecha,m.categoria,m.nota])')
  check(llamadas==['recibo'] and m and m[0][0]=='Panadería La Espiga' and m[0][1]==18500 and m[0][2]=='2026-12-21' and m[0][3]=='Mercado' and 'con IA' in m[0][4],f'[{W}] recibo leído con IA {m}')
  # Finanzas excluida: no se envía; usa el lector del equipo
  await pg.evaluate('()=>{S.ia={on:true,excl:["sal","fin"]};changed()}')
  n1=await pg.evaluate('S.mov.length')
  await pg.evaluate('async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));await reciboAGasto(new File([u],"recibo2.png",{type:"image/png"}),{abrir:false})}',b64)
  m=await pg.evaluate(f'S.mov.slice({n1}).map(m=>[m.estab,Math.abs(m.valor)])')
  check(llamadas==['recibo'] and m and m[0][1]==7300,f'[{W}] con Finanzas excluida no se envía y lee en el equipo {m}')
correr(8843,c,(1280,))
