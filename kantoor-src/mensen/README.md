# The people of the Live office

Everybody in the office is made from real human shapes: the body, faces, hair and clothes of MakeHuman, released under **CC0 1.0** (public domain; free to use, also commercially, no credit needed). We thank them anyway: Data Collection AB, Joel Palmius, Jonas Hauquier, Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg. The data itself is not in this repository; `maak.sh` fetches it (npm package `ara3d-data`, only its data files are read, none of its code is run).

These scripts run once on a computer and write what the website loads (`www/kantoor/`):

| File | What |
|---|---|
| `mens.bin` | the 17 colleagues: shapes, weights, colours, three levels of detail (gzip) |
| `mens-gezicht.jpg` | a face and a chest for each of them, and the eyes |
| `mens2.bin`, `mens2-gezicht.jpg` | the 16 faces for colleagues hired in the portal (fetched with the first one) |
| `mens-stof.jpg` | light and folds of all cloth, leather and skin (the colour comes from the person) |
| `mens-andy.jpg`, `mens-sophie.jpg` | a sharper face of their own for Andy and Daphne |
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

## A face from a photo

Andy's head follows his own photos (1 January 2027: 'ik kijk er niet echt meer op'). `portret/` holds the steps; the photos themselves are not in the repository. What made the difference: **keep the laugh of the photo**. The first version took the laugh away and painted the lips; then nobody recognised him.

1. `lm.py` finds 468 points of a face in a picture (MediaPipe face mesh, npm `@mediapipe/face_mesh`, in headless Chromium). `corr.py` does the same on our own heads and so learns which point of the head belongs to which point of a face (`corr.npz`).
2. `fit.py` works out how strong each MakeHuman target has to be for one photo, `veel.py` for several at once: one shape, and for every photo its own camera and expression. `andy4.py` does that for three photos (three quarters, straight on, the other side), with the outline of head and jaw read off each of them; where hair covers the skull the outline lies a few millimetres inside it. `rond.py` takes the corners off the top of the skull.
3. `foto.py` looks up every pixel of the face tile in the first photo (`andy3_ruw.py`). `andy3_tegel.py` evens the light of the studio a little, fills the far side from the near side, reads the hairline from the photo, draws the short sides, and cuts out the teeth. The teeth are a sheet of 17 by 6 points behind the lips (`lus.py` finds the edge of the lips), with the piece of photo on it.
4. `andy3_vorm.py` puts the head on his own body and writes `andy-vorm.npz` (the difference with a plain body, and the teeth). `andy-tegel.jpg` is the face picture, three times the size of a normal tile; `andy-haar.npz` says how thick the hair stands.
5. In `mensen.py`: `eigen=1` uses these files, `haarfoto` the map of the hair, `lach=0` because the laugh is in the shape already, `mimiek` how strong blinking, talking and laughing still are. `scherp=1` paints a normal face three times as sharp. Such a person gets a picture of their own (`mens-<id>.jpg`, `d.eigen` in `mens.js`); without it the small tile does.

Daphne's head follows three photos too; she agreed to it (1 January 2027). None of them was made for this (pursed lips, a laugh in black and white, a laugh seen from below), so the road was a little different:

1. `corrf.py`: the points of a face looked up again on our women's heads (`corrf.npz`; set `CORR` to use it). With the map made on the men everything sat a few millimetres off.
2. `daph_basis.py` starts from the calm head her figure already had, and `daph4.py` lets the three photos move it only where they say so. Starting from a plain head gave the right front and an ugly side: three photos from the front know nothing about depth.
3. `daph_vorm.py`: what the photos have in common, a smaller version of her laugh with the folds smoothed, both sides alike, a fuller upper lip, and drawn teeth. `meet_d.py` runs the same detector on a render from the same angle and puts the proportions next to those of the photos: eyes, brows, nose, mouth, jaw.
4. `daph_tegel.py`: the colours of the photo straight on with the light of the day taken out, the far side from the near side, the shade of the pursed mouth smoothed away, brows drawn hair by hair in the shape of the photo, and a soft hairline.
5. `wimpers=1` in `mensen.py`: lashes along both lids, which go down with a blink (`mens.js`). `oogbeeld`: an eye of her own, with the shadow of the lid over it: that took the stare away.

The other women have the lashes too (`wimpers=0` switches them off), fuller brows whose inner ends lie a little higher (so nobody looks angry), a slimmer jaw, and every eye in the office is drawn by `oogbeeld` now. `draadweg` takes single long hairs out of a hair model: they looked like wire. The colour of the lashes stands behind the sixteen colours of `SLOT` (`wimperkleur`).

His glasses are a thing of their own (`../montuur.js`, `montuur=dict(kl, dek, glas)` in `mensen.py`): a clear beige frame cut from a sheet, arms with a wire inside, and light blue lenses in two passes (first the tint, then the shine). `persoon.py` measures on his own head where the lenses and the arms go. He always wears them, also in the gym. His suit follows a photo too: black, black shirt, small white buttons (`pareltjes`); `boordje` in `spullen.py` is the shirt collar round the neck.

`portret/stoppel.py` draws the stubble, the sideburns and the fade: thousands of hairs of 2 to 3 mm, each one a short line. How full the hair of the head is stands in `andy-haar.npz` (`d`), and the shells follow it: length, number and colour go down together, so there is no edge. Near the hairline the scalp has finer triangles.

Short hair (`korthaar`) is a set of shells on the scalp (`../vacht.js`, also used for the coats of the animals); `pluk` makes it stand in tufts. Long loose hair (`lokken`) is one flowing sheet per side of the head (`sluier.py`): from the parting over the head, in front of the shoulder and behind it, kept clear of skin and clothes, with waves and ridges in it, loose locks over it, and edges and ends where the hairs thin out (cell 10 of the hair sheet). It uses its own normals, so the waves catch the light. `kapsel.py` is the older version, lock by lock.

A hand has two shapes: closed (`greep`) and round a glass or a mug (`glas`, `glasgreep` in `inpak.py`). The glass stands in the closed hand, along its axis, and tilts with the arm when somebody drinks.

Real people stay decently dressed, whatever somebody asks for, and a face is only copied from a photo when that person agrees.
