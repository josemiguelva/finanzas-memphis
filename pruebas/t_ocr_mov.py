from base import *
# OCR en un movimiento: lo leído queda a la vista (qué se llenó, el texto completo, añadir a la nota o copiar).
# El motor de lectura se simula con un texto sintético; no se descarga Tesseract.
TXT="SUPERMERCADO ZETA PRUEBA\\nNIT 900.123.456-7\\nFecha 20/12/2026\\nArroz 1 kg  $ 5.600\\nTOTAL $ 45.600"
async def c(pg,W):
  await pg.evaluate('(t)=>{window.bytesAdj=async()=>new Uint8Array([1,2,3]);window.leerTextoImagen=async()=>t;window.confirm=()=>false;irModulo("fin");editar(null);ADJ.push({id:"zo1",tipo:"archivo",mime:"image/jpeg",nombre:"factura.jpg",titulo:"factura"});(window.pintaAdj||(()=>{}))();ponerBotonOCR()}',TXT.replace('\\n','\n'))
  await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!$("#ocrB")'),f'[{W}] el movimiento ofrece «Leer texto»')
  await pg.evaluate('()=>$("#ocrB").click()'); await pg.wait_for_timeout(500)
  st=await pg.evaluate('({box:!!$("#ocrRes"),txt:($(".ocrTxt")||{}).textContent||"",res:($("#ocrRes")||{}).textContent||"",v:$("#eV").value,n:$("#eN").value,e:($("#eE")||{}).value||""})')
  check(st['box'] and 'TOTAL $ 45.600' in st['txt'],f'[{W}] el texto leído se muestra completo')
  check('45.600' in st['res'] and 'Llené' in st['res'] and 'NIT' in st['res'],f'[{W}] dice qué llenó ({st["res"][:120]})')
  check(st['v'].replace('.','').replace(',','').endswith('45600') and '900.123.456-7' in st['n'],f'[{W}] valor y NIT en sus campos ({st["v"]}, {st["n"]})')
  check('fecha de la factura: 2026-12-20' in st['res'],f'[{W}] la fecha no aceptada queda mencionada')
  await pg.evaluate('()=>$("#ocrNota").click()'); await pg.wait_for_timeout(200)
  n=await pg.evaluate('$("#eN").value')
  check('Texto de la factura: SUPERMERCADO ZETA PRUEBA · NIT' in n and len(n)<=2000 and '\n' not in n,f'[{W}] «Añadir a la nota» lo agrega en una línea ({n[:80]})')
  await pg.evaluate('()=>cerrar()')
correr(8978,c,(1280,412))
