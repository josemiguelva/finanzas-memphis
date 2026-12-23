from base import *
# Viajes › personas: en el celular no se muestran todos los contactos al entrar; al escribir solo coinciden.
# Teléfono/correo opcionales crean o completan la persona y la ligan. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate(r'''()=>{const om=window.matchMedia.bind(window);window.matchMedia=q=>/coarse/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:om(q);
    const ah=new Date().toISOString();for(let i=0;i<30;i++)S.fichas.push({id:"vp"+i,nombre:"Contacto Viaje "+i,tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:normDatosP({})});
    S.fichas.push({id:"vpz",nombre:"Zoila Única",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:normDatosP({})});changed();irModulo("via");editarGrupo(null)}''')
  await pg.wait_for_timeout(600)
  await pg.click('#vgPn'); await pg.wait_for_timeout(200)
  n=await pg.locator('.ldd button').count(); vis=await pg.locator('.ldd:not([hidden])').count()
  check(vis==0 or n==0,f'[{W}] al entrar al campo no aparece la lista de contactos ({n})')
  await pg.type('#vgPn','zoi'); await pg.wait_for_timeout(250)
  t=await pg.locator('.ldd button').all_inner_texts()
  check(t==['Zoila Única'],f'[{W}] al escribir solo aparece la coincidencia ({t})')
  box=await pg.evaluate('(()=>{const p=document.querySelector(".ldd"),i=$("#vgPn");return p&&i?p.getBoundingClientRect().top>=i.getBoundingClientRect().bottom-2:false})()')
  check(box,f'[{W}] las sugerencias van debajo del campo, no apretadas al lado')
  await pg.fill('#vgPn','Persona Nueva Viaje'); await pg.click('#vgPxA'); await pg.fill('#vgTel','3001234567'); await pg.fill('#vgMail','nueva@example.invalid'); await pg.click('#vgPa'); await pg.wait_for_timeout(200)
  f=await pg.evaluate('(()=>{const f=S.fichas.find(x=>x.nombre==="Persona Nueva Viaje");return f?{tel:f.datos.tel,email:f.datos.email,ligada:!!document.querySelector(`#vgP [data-f="${f.id}"]`)}:null})()')
  check(f and f['tel']==['3001234567'] and f['email']==['nueva@example.invalid'] and f['ligada'],f'[{W}] teléfono y correo crean la persona y la ligan ({f})')
  await pg.evaluate('cerrar()')
  u=await pg.evaluate('(()=>{let u="";const o=window.open;window.open=x=>{u=x;return null};const g={id:"gz",nombre:"Paseo Z",personas:[{id:"p1",n:"Persona Nueva Viaje",ficha:S.fichas.find(x=>x.nombre==="Persona Nueva Viaje").id}],comp:{id:"abc",k:"k1"}};cpWa(g,telDe(g.personas[0]),"Persona Nueva Viaje");window.open=o;return u})()')
  check(u.startswith('https://wa.me/573001234567?text=') and 'Paseo%20Z' in u,f'[{W}] WhatsApp se abre con el número (+57) y el enlace del plan')
  h=await pg.evaluate('(()=>{const g={id:"gz",nombre:"Paseo Z",personas:[{id:"p1",n:"Persona Nueva Viaje",ficha:S.fichas.find(x=>x.nombre==="Persona Nueva Viaje").id}],comp:{id:"abc",k:"k1"}};return cpWaHtml(g)})()')
  check('data-cpwa="0"' in h and 'cpWaN' in h,f'[{W}] en Compartir aparece el botón 💬 de esa persona y «otro número»')
correr(8890,c,(412,))
