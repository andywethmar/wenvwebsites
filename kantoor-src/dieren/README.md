# The animals

Charlie and Toby (golden retrievers), the dachshund pup of Daphne, and the cats Koa (tabby) and Carly (tortoiseshell). They follow the photos Andy sent; the photos themselves are not in the repository. Nothing was bought or downloaded: every shape and every picture comes out of these scripts.

1. `dieren.py` says what an animal is made of: soft shapes (`sdf.py`) that flow into each other, and where its joints are. Standing, in metres, nose towards +z.
2. `maak.py` turns that into one closed skin in three levels of detail, unwraps it, and works out which bones every point follows and which way the hair lies.
3. `kleur.py` sets how long the hair is, where there is none, and paints the coat (stripes, patches, tan points). `inpakd.py <name>` puts shape, weights and picture together in `/tmp/di/m/<name>.pkl`.
4. `pakd.py` adds eyes, nails, collar, tongue, teeth, whiskers and the long locks, and writes `dieren.bin` and `dier-<name>.jpg` (and a half size `-k` for phones). Copy those to `www/kantoor/`.

In the office: `../dieren.js` draws them (skin, a coat of shells from `vacht.js`, locks) and moves the bones; `../houding.js` holds the poses and the gaits as lists of numbers; `../huisdieren.js` is what they do all day.

- A pose is a list of numbers. The legs are worked out from where the paws stand, so a paw never slides. To try one: change the numbers in `houding.js`, they glide from one into the next.
- What they do is written as little scripts (generators). `UIT` in `huisdieren.js` says from which pose a pose is reached: from lying to walking always goes through sitting.
- Left and right: the weights of a low leg look at the side of the body first, otherwise the far leg follows the near one (that happened).
- Near by 15,000 triangles and 16 shells, from a few metres 5,000 and 8, far away 1,300 and no coat (`niveau`).
