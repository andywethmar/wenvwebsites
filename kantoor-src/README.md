# Live kantoor (3D)

Bron van `www/kantoor/kantoor.js`, gebruikt door `www/live-office.html` (website, zonder werkdetails) en `www/beheer/kantoor.php` (portaal, met echte taken via `kantoor-api.php`).

| Bestand | Wat erin zit |
| --- | --- |
| `engine.js` | Renderer, licht en weer (Vinkeveen), camera, loopmodus, intro, de lus en de API voor de pagina's |
| `kit.js` | Bouwstenen: materialen, low-poly vormen, en het samenvoegen van alles wat stilstaat |
| `materials.js`, `textures.js` | Vloeren, hout, stof, muren en de getekende texturen |
| `props1.js`, `props2.js` | Meubels, planten en lampen; werkplekken, schermen, keuken, spellen, studio |
| `world.js` | Het gebouw: indeling, inrichting per ruimte, zitplaatsen, pauzeplekken en looproutes |
| `outdoor.js` | Straat, gracht, parkeerplaats met de auto's, bomen, terras en de entree |
| `mens.js`, `mensen/` | De mensen: echte menselijke vormen (MakeHuman, CC0). `mensen/` maakt de bestanden, `mens.js` bouwt ze in de browser |
| `inhand.js` | Wat ze vasthouden: beker, glas, telefoon, halters, batje, microfoon, bokshandschoenen |
| `roster.js` | Wie er werken |
| `character.js` | De oude poppetjes: alleen nog als het bestand met mensen niet laadt |
| `people.js` | Gedrag: werken, lopen, pauzes, overleg, lunch, de ronde van de beveiliging |
| `screens.js` | Alles wat oplicht: monitoren, projectbord, dashboard van de directie, scherm in de boardroom |
| `rooms.js`, `gym.js`, `fun.js` | Inrichting per kamer, de gym, en de grappen en huisdieren (regels en stand: `ROOMS.md`) |
| `licht.js` | Het licht: vooraf uitgerekend licht in de kamers lezen, zachte zonneschaduw, de vloer als zachte spiegel in de loopmodus |
| `groen.js` | Sparren met takken en naalden, loofbomen en hagen met blad, en gras en asfalt dat zich niet herhaalt |
| `bake/` | Rekent het licht in de kamers uit (zie hieronder) |
| `gezichten/` | Maakt de beeldjes van iedereen voor het portaal (`www/kantoor/gezichten/`): `python3 gezichten/beeld.py`. Opnieuw draaien als iemand er anders uitziet of als er een gezicht bij komt in `roster.js` (`faces`) |
| `tuin.js`, `padel.js` | De tuin: padelbaan, pad, putting green, jeu de boules, lichtjes en de ballonnen van de eerste dagen van januari; en het spel zelf (bal, rackets, wie waarheen loopt, de stand op het bord) |
| `extras.js` | Leven eromheen, gebouwd na het samenvoegen: vuurwerk boven de plas, ganzen, zwanen, de robotstofzuiger, stoom |

De foto's van Andy en Alex staan als `www/kantoor/andy.jpg` en `alex.jpg` naast het script.

Bouwen:

```bash
npm i
npx esbuild entry.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=../www/kantoor/kantoor.js
```

Het licht opnieuw uitrekenen (nodig als muren, grote meubels of lampen binnen zijn verplaatst; duurt ongeveer 25 minuten op twee kernen). Nodig: een pagina die het kantoor start met `capture: true` en het in `window.K` zet.

```bash
cd bake
python3 export.py '<adres van die pagina>' scene.bin
gcc -O3 -march=native -ffast-math -pthread bake.c -o bake -lm
./bake scene.bin open 1280 480 open && ./bake scene.bin dicht 1280 480 dicht
python3 pack.py . ../../www/kantoor        # maakt licht.jpg en licht-vloer.jpg
```

`open` is het overzicht (dak eraf, muren laag), `dicht` is de loopmodus (muren en plafonds). De getallen van het raster staan in `bake.c`, `pack.py` en `licht.js`: verander ze op alle drie de plekken.
