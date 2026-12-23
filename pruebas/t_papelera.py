from base import *
async def c(pg,W):
  await pg.evaluate('''()=>{S.papelera=[{tipo:"diario",obj:{id:"dX",tipo:"nota",titulo:"Nota borrada",texto:"",fecha:"2026-12-20"},fecha:new Date().toISOString()}];
    S.papelera2=[{id:"hogar|hX|t",tipo:"hogar",fecha:new Date().toISOString(),obj:{id:"hX",titulo:"Arreglo de la ducha"}}];vPapelera()}''')
  await pg.wait_for_timeout(300); t=await pg.inner_text('#dlgB')
  check('Nota borrada' in t and 'Arreglo de la ducha' in t,f'[{W}] la Papelera muestra lo de los dos almacenes')
  n0=await pg.evaluate('(S.hogar||[]).length'); await pg.click('[data-pp2="0"]'); await pg.wait_for_timeout(300)
  check(await pg.evaluate(f'(S.hogar||[]).length==={n0}+1&&S.papelera2.length===0'),f'[{W}] recuperar algo de Hogar lo devuelve a Hogar')
  check(await pg.evaluate('S.historial.some(h=>h.acc==="restauró"&&/ducha/.test(h.titulo))'),f'[{W}] queda en el historial')
  check('Nota borrada' in await pg.inner_text('#dlgB'),f'[{W}] lo del Diario sigue en la Papelera')
correr(8880,c,(1280,))
