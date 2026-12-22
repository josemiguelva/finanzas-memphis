# frases reales por la entrada rápida del Inicio, para tener datos variados en las capturas
FRASES=["reunión con la decana mañana 3 pm en el edificio 451","gasté 25 lucas almuerzo con tarjeta","hoy salí al parque con @Ana, día tranquilo {amarillo:muy bien}",
"- [ ] llamar al taller el viernes 9:00","pagar la luz el 28","cita médica odontología el 29 a las 10","comprar pilas y leche","- [ ] revisar tesis de estudiante mañana",
"evento seminario de bioquímica jueves 2 pm","Tanqueé 80000 en la Terpel","nota: ideas para el curso de enzimas","fiebre 38.5 y tos desde ayer"]
async def poblar(pg):
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  for f in FRASES:
    try:
      await pg.fill('#iq',f); await pg.wait_for_timeout(250); await pg.press('#iq','Enter'); await pg.wait_for_timeout(500)
      if await pg.evaluate('$("#dlg").open'):
        b=pg.locator('#dlg button.p').first
        if await b.count(): await b.click(); await pg.wait_for_timeout(300)
        if await pg.evaluate('$("#dlg").open'): await pg.evaluate('cerrar()')
    except Exception as e: print('poblar',f,e)
  await pg.evaluate('()=>{irModulo("ini");render()}')
