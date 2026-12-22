from base import *
import base64
import os,io,zipfile,struct,zlib,tempfile
def _zip():
  txt='''20/11/26, 8:01 - Los mensajes y las llamadas están cifrados de extremo a extremo.
20/11/26, 8:02 - Ana Pérez: Hola! cómo vas
20/11/26, 8:03 - JM: Bien, en el laboratorio
con dos líneas
21/12/26, 9:15 - Ana Pérez: IMG-20261221-WA0001.jpg (archivo adjunto)
21/12/26, 9:16 - Ana Pérez: PTT-20261221-WA0002.opus (archivo adjunto)
22/12/26, 14:30 - JM: <Multimedia omitido>
22/12/26, 14:31 - JM: nos vemos el viernes
'''
  raw=b''.join(b'\x00'+b'\xff\x00\x00'*60 for _ in range(60));c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
  png=b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',60,60,8,2,0,0,0))+c(b'IDAT',zlib.compress(raw))+c(b'IEND',b'')
  p=os.path.join(tempfile.gettempdir(),'wa_prueba.zip')
  with zipfile.ZipFile(p,'w') as z:
    z.writestr('Chat de WhatsApp con Ana Pérez.txt',txt);z.writestr('IMG-20261221-WA0001.jpg',png);z.writestr('PTT-20261221-WA0002.opus',b'OggS'+b'\x00'*3000)
  return p
ZIP=_zip()
async def c(pg,W):
  async def tr(route): await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='{"text":"te llamo en la tarde"}')
  await pg.route('https://prueba.workers.dev/transcribir**',tr)
  await pg.evaluate('()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://prueba.workers.dev",clave:"k".repeat(32)});changed()}')
  p=await pg.evaluate('parseWA(`[22/12/26, 10:15:32] Ana: hola desde iPhone\\n[22/12/26, 10:16:01] Ana: \\u200e<adjunto: 00000012-PHOTO-2026-12-22.jpg>\\n[22/12/26, 10:17:00] JM: listo`)')
  check(p and len(p)==3 and p[1]['adj']==['00000012-PHOTO-2026-12-22.jpg'] and p[0]['f']=='2026-12-22',f'[{W}] lee el formato de iPhone')
  p=await pg.evaluate('parseWA("12/22/26, 3:15 PM - Ann: hi\\n12/23/26, 9:00 AM - Me: ok")')
  check(p and p[0]['f']=='2026-12-22' and p[0]['h']=='15:15',f'[{W}] lee formato en inglés (mes/día, AM/PM) {p and p[0]}')
  # compartir el .zip desde WhatsApp → va al importador
  b64=base64.b64encode(open(ZIP,'rb').read()).decode()
  await pg.evaluate('async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));aBandeja({de:"compartido",texto:"",files:[new File([u],"Chat de WhatsApp con Ana Pérez.zip",{type:"application/zip"})]})}',b64)
  await pg.wait_for_timeout(800)
  check(await pg.evaluate('$("#ctxDlg")&&$("#ctxDlg").open&&$("#waN").value==="Ana Pérez"'),f'[{W}] compartir el exporte abre el importador con el nombre del chat')
  await pg.fill('#waD','2026-11-01'); await pg.check('#waT'); await pg.click('#cdOK'); await pg.wait_for_timeout(2500)
  N=await pg.evaluate('S.biblio.filter(x=>x.coleccion==="WhatsApp").map(x=>({t:x.titulo,n:x.adjuntos.length,tx:x.texto}))')
  check(len(N)==2 and {n['t'] for n in N}=={'💬 Ana Pérez · nov 2026','💬 Ana Pérez · dic 2026'},f'[{W}] una nota por mes {[n["t"] for n in N]}')
  dic=[n for n in N if 'dic' in n['t']][0]
  check(dic['n']==2 and '> 🎙️ te llamo en la tarde' in dic['tx'] and '**JM** 14:31 · nos vemos el viernes' in dic['tx'] and '### ' in dic['tx'],f'[{W}] mensajes por día, adjuntos y nota de voz transcrita')
  nov=[n for n in N if 'nov' in n['t']][0]
  check('con dos líneas' in nov['tx'] and 'cifrados' in nov['tx'],f'[{W}] mensajes de varias líneas y avisos del sistema')
  check(await pg.evaluate('MOD==="bib"&&NU.lib==="WhatsApp"'),f'[{W}] abre la libreta WhatsApp')
  # reimportar no duplica
  await pg.evaluate('async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));importarWA([new File([u],"Chat de WhatsApp con Ana Pérez.zip")])}',b64); await pg.wait_for_timeout(700)
  await pg.fill('#waD','2026-11-01'); await pg.click('#cdOK'); await pg.wait_for_timeout(1500)
  n=await pg.evaluate('[S.biblio.filter(x=>x.coleccion==="WhatsApp").length,S.biblio.find(x=>x.titulo==="💬 Ana Pérez · dic 2026").adjuntos.length]')
  check(n==[2,2],f'[{W}] reimportar actualiza sin duplicar {n}')
  # un archivo cualquiera compartido sigue yendo a la Bandeja
  r=await pg.evaluate('async()=>{const r=await aBandeja({de:"compartido",texto:"",files:[new File(["hola mundo"],"lista.txt",{type:"text/plain"})]});return !(r&&r.wa)}')
  check(r,f'[{W}] un .txt que no es de WhatsApp va a la Bandeja')
correr(8839,c,(1280,))
