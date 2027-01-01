# The people of the Live office

Everybody in the office is made from real human shapes: the body, faces, hair and clothes of MakeHuman, released under **CC0 1.0** (public domain; free to use, also commercially, no credit needed). We thank them anyway: Data Collection AB, Joel Palmius, Jonas Hauquier, Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg. The data itself is not in this repository; `maak.sh` fetches it (npm package `ara3d-data`, only its data files are read, none of its code is run).

These scripts run once on a computer and write what the website loads (`www/kantoor/`):

| File | What |
|---|---|
| `mens.bin` | the 17 colleagues: shapes, weights, colours, three levels of detail (gzip) |
| `mens-gezicht.jpg` | a face and a chest for each of them, and the eyes |
| `mens2.bin`, `mens2-gezicht.jpg` | the 16 faces for colleagues hired in the portal (fetched with the first one) |
| `mens-stof.jpg` | light and folds of all cloth, leather and skin (the colour comes from the person) |
| `mens-haar.jpg` | hair: light above, holes below; the last row is for beards |
| `*-k.jpg` | the same pictures at half size, for phones |

The browser side is `../mens.js` (unpacks, builds, shades), the poses are in `../people.js`, what people hold is in `../inhand.js`.

## Changing somebody

Everything about a person is one line in `mensen.py`: age, build, the shape of the face, skin, hair, beard, eyes (`oog`), clothes (`kl`) and their colours, glasses, headphones. Then:

```
./maak.sh deel          # after a change in mensen.py (half a minute)
./maak.sh alles         # after a change in the building blocks (eenheden.py)
cd .. && python3 gezichten/beeld.py   # the portraits for the portal and the team list
```

Rules: everybody wears decent clothes, also in the wellness (a shirt and shorts). Andy has green eyes; Andy and Alex follow their photos on the website.

## The steps

`mhlib.py` shapes a body · `rig.py` turns the arms down and puts it on our twelve bones (hip at .95 m, knee at .52 m for everybody) · `eenheden.py` cuts garments and body parts into building blocks that people share, in three levels of detail · `atlas.py` makes the pictures for cloth and hair · `gezicht.py` + `kaart.py` paint a face · `spullen.py` makes glasses, lanyards, belts, hoods, caps · `persoon.py` dresses one person and keeps skin and shirts under the cloth · `inpak.py` works out how open every point lies and packs the lot.
