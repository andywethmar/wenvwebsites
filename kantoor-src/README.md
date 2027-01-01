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
| `character.js`, `roster.js` | De poppetjes (één mesh met botten) en wie er werken |
| `people.js` | Gedrag: werken, lopen, pauzes, overleg, lunch, de ronde van de beveiliging |
| `screens.js` | Alles wat oplicht: monitoren, projectbord, dashboard van de directie, scherm in de boardroom |
| `rooms.js`, `gym.js`, `fun.js` | Inrichting per kamer, de gym, en de grappen en huisdieren (regels en stand: `ROOMS.md`) |
| `gezichten/` | Maakt de beeldjes van iedereen voor het portaal (`www/kantoor/gezichten/`): `python3 gezichten/beeld.py`. Opnieuw draaien als iemand er anders uitziet of als er een gezicht bij komt in `roster.js` (`faces`) |
| `extras.js` | Leven eromheen, gebouwd na het samenvoegen: vuurwerk boven de plas, ganzen, zwanen, de robotstofzuiger, stoom |

De foto's van Andy en Alex staan als `www/kantoor/andy.jpg` en `alex.jpg` naast het script.

Bouwen:

```bash
npm i
npx esbuild entry.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=../www/kantoor/kantoor.js
```
