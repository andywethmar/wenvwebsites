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

Andy's head follows his own photo (1 January 2027: 'ik kijk er niet echt meer op'). `portret/` holds the steps; the photo itself is not in the repository.

1. `lm.py` finds 468 points of a face in a picture (MediaPipe face mesh, npm `@mediapipe/face_mesh`, in headless Chromium). `corr.py` does the same on our own heads and so learns which point of the head belongs to which point of a face (`corr.npz`).
2. `fit.py` works out how strong each MakeHuman target has to be, with the camera and the laugh of the photo apart (targets that only change depth are left out: one photo does not show it). `fit_andy.py` adds the outline of head and jaw, read off the photo. `andy_maak.py` runs it, takes the laugh away, sets the size against the body and writes `andy-vorm.npz` (the difference with a plain body).
3. `foto.py` looks up every pixel of the face tile in the photo, `tegel.py` takes the light out, fills the far side from the near side, paints the lips and evens the stubble. `andy_tegel.py` writes `andy-tegel.jpg` (three times the size of a normal tile).
4. In `mensen.py`: `eigen=1` uses both files, `scherp=1` paints a normal face three times as sharp. Such a person gets a picture of their own (`mens-<id>.jpg`, `d.eigen` in `mens.js`); without it the small tile does.

Short hair (`korthaar`) is a set of shells on the scalp (`../vacht.js`, also used for the coats of the animals). Long loose hair (`lokken`) is made lock by lock in `kapsel.py`: from the parting, along the head, over the shoulders.
