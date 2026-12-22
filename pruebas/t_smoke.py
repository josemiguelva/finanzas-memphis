from base import *
async def c(pg,W):
  check(await pg.evaluate('S.biblio.length')==5,f'[{W}] datos cargados')
correr(8801,c,(412,))
