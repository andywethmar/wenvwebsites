# Office detail pass, room by room

Goal (Andy, 12 Dec 2026): bring every room to the level of the canteen kitchen: real materials (dark oak, marble, brass, leather), fixtures with seams and handles, light where a lamp would be, tables that are laid. One room at a time, commit and deploy after each.

## Rules
- No `rnd()` or `pick()` in new code, and never remove or reorder existing calls that use them: the office is seeded and would shift.
- The overview cuts walls at 1.05 m. Tall detail has to be furniture, not wall decoration (wall pieces go in the `upper` bucket).
- When you put a comment behind a statement in `world.js` or `props*.js`, check that no code follows on the same line: a call that disappears behind `//` shifts the seeded stream. Compare a room you did not touch with the previous build (pixel for pixel) before you commit.
- Read the whole block of a room in `world.js` / `outdoor.js` before adding to it. The terrace once got a second heater on top of the first.
- Room detail goes in `rooms.js` (`buildRooms`), one block per room. The gym is `gym.js`, small jokes are `fun.js`.
- Shared furniture lives at the top of `buildRooms`: `tubChair`, `sofaS` (`sh: .48` where people sit), `drumTable`, `stemTable`, `arcLamp`, `floorLampS`, `pendantS`, `barStool`, `dineTub`, `barCart`, `benchS`, `consoleS`, `olive`, `pouf`, `rugMat`, `slatRaft`, `ceilDisc`, `book`, `stems`, `soft` (smooth rounded box), `latheS`. Marble is `M.marbleW`, `M.marbleWT`, `M.marbleWS`.
- `stone.js` paints marble and mirror glass on a canvas (`stone`, `vein`, `drawMirror`): reuse it, and `latheS` in `rooms.js` for smooth turned shapes (bowls, vases, pots).
- Check each room three ways: overview by day, overview by night, and walk mode (`K.enterWalk()`), where the upper walls and the ceiling are back.
- Keep an eye on `K.stats()`: lights stay at or below 24; triangles were 361k after the canteen and 460k when every room was done. Keep the whole office under 500k: use `k.flute` (8 triangles) for fluting, `soft` with two segments, and no more lathe segments than the size needs.

## Test and ship
1. `cd kantoor-src && npx esbuild entry.js --bundle --minify --outfile=../www/kantoor/kantoor.js`
2. Render in headless Chromium against a page that calls `WVKantoor.start({mode:'portal',...})`: `K.setTime('day')`, `K.advance(sec)`, `K.P.send(id, kind, i)`, `K.P.startLunch()`, set `K.cam`, `K.renderOnce()`.
3. Bump `kantoor.js?v=` in `www/live-office.html` (two places), commit, push, open `https://wenvwebsites.nl/inhoud.php` (it updates at most once per 10 minutes).

## Status
- [x] Canteen: kitchen wall, island, wine wall, dining chairs, laid tables
- [x] Gym: extension behind the game room, the team trains there in breaks
- [x] Reception and lobby: fluted oak desk with marble top and underglow (`props2.js`), lounge with sofa, tub chairs, drum table, arc lamp and rug, brass ampersand, slat raft and plaster disc overhead
- [x] Lounge and bar: marble bar with fluted front, lit shelves and bronze mirror, leather stools, dark oak pool table with brass, mocha sofa group, reading corner, poufs (old sofa, table, stools and beanbags are built and hidden: they draw from the seeded stream)
- [x] Directors' office: marble wall behind the dashboard, desks with fluted fronts on brass feet (`props2.js`), lit bookcases; by the windows a lounge: two leather Chesterfields in an L (`sofaC`), a marble fire table, a club chair, the bar cart, a golf bag by the putting green (the round table and the visitors' chairs are gone)
- [x] Boardroom: dark marble (`M.marbleDT`) let into the table, legs fluted on brass feet (`props2.js`), fourteen cognac tub chairs at the meeting seats, brass rail with globes, screen on a slat wall over a floating console, deep rug
- [x] Work floor: cubicles in walnut, dark oak and deep green felt with brass caps (`props2.js`, `M.teal` is now deep green), deeper red carpet, planters on the spines, slat rafts overhead
- [x] Game room: slat wall with pink and cyan light behind the screen, navy sofa at the play seats, smooth beanbags, brass ring of light over the ping-pong table (`props2.js`: deep blue top, brass legs), lit games case
- [x] Studio: cognac tub chairs at the microphones, warm felt panels (`M.feltB`, `M.feltG` are now sand and mocha), rug, floor lamp, slat raft
- [x] Server room: walnut desk for Bob, a line of cold light along the foot of the racks
- [x] Toilets: warm marble, walnut and brass (in `rooms.js`): book-matched slabs, painted mirror reflections, plaster tray ceiling with cove, frosted windows
- [x] Hall and corridor: marble slabs underfoot (`M.marbleFloor`, repeats every 2.4 m), a border on the runners, benches and console tables along the wall
- [x] Terrace, entrance and parking: soft lounge and warm rug on the terrace, two olive trees in stone pots at the door (the cars were done earlier). Entrance: marble pilasters with globes, a fluted oak header with the lit logo, bronze canopy with light along its edges, a red runner down the ramp, lanterns
- [x] Floors: parquet painted in `wood.js` (no random numbers): walnut lotus marquetry for the directors (`M.floorLotus`), smoked-oak chevron in the lounge, oak herringbone under the lunch tables and in the studio, Versailles panels in the boardroom; marble with small dark stones set in brass in the lobby (`M.marbleLobby`, `drawCabochon`) and a round inlay with the monogram (`drawMedallion`); the kitchen stands on marble slabs, a line of brass between stone and wood. A floor is a box of 12 mm: anything that lies on it starts at y = .012 or higher
- [x] Canteen: Robin is the barista now (`fun.js`) behind a coffee bar where the east counter stood (`rooms.js`): fluted oak, marble top, espresso machine and grinder on a return along the window. Two extra coffee spots at the bar (`SPOTS.coffee`, with their own note). The serving trolley moved to the west wall by the menu board

- [x] Wellness (x 4..14, z -23.4..-17, east of the gym; door in the gym's east wall): pool, whirlpool, sauna cabin, daybeds, towel shelf, shower (`rooms.js`). No people spots yet. `ctexMat`'s 4th argument is an emissive intensity (a number): a colour string there turns the whole frame black
- [x] Changing room (x -14..-8, z -23.4..-17, behind the toilets; door at the north end of the gym's west wall, x = -8, z -23.05..-21.95): three rain showers in marble and glass with brass fittings, walnut lockers along the west wall, a cognac leather bench, a vanity with two stone bowls on the gym side, tall mirror and console on the south wall, plaster tray ceiling with cove (`rooms.js`). Route nodes `gyNW`, `gyND`, `crD`, `crI`, `crC`; two shower spots in `SPOTS.gym` (act `hide`, `shower: 1`): the person disappears and the glass mists over. The treadmills and the kettlebell rack in the gym moved a little to free the door
- [x] Pets in `fun.js`: Koa, Carly, Charlie, Toby and the dachshund rest at their own spot and now and then walk a round (`pets` and the `ctx.TICK` hook at the end of the pet block). Each has a rest model (sitting or lying) and a walking model (`kat(..., { rig: 1 })` for cats, `hond()` for dogs) with legs that swing from the hip, a wagging tail and a head that looks around; `rigBake` merges each moving part into one mesh. Charlie takes his tennis ball out of the bed and carries it. At 'P' in a route a cat sits down and a dog stands still. Times come from `hs()`, never from `rnd()`
- [x] Robin the barista is back in `fun.js`: commit d31c9a4 (pets) had removed the whole block by accident
- [x] Vinkeveense Plassen behind the office (`outdoor.js`): the lawn stops at the quay, open water with a rippling normal map to the horizon, legakkers with willows and reed, a far shore with roofs, a sloop and a sailing boat under way and one at anchor (moved by `ctx.TICK`). The trees that stood across the old canal are built and dropped for the seeded stream
- [x] The far side of the lake is a zuwe with villas (Andy, 13 Dec: 'alsof we op de Baambrugse Zuwe zitten'): nine villas in that style but our own designs, white facades, dark zinc mansard roofs (`mansard` geometry) with dormers, black frames, a glass orangery, some with a round glass bay or a lower side wing, terraces with pools, sunken lounges with a fire table, hedges, cypresses, jetties with sloops. Windows, garden lights, pools and fires light up at night (`vwin`, `vlamp`, `vpool`, `vfire`, set in engine.js next to `hwin`). The two remaining legakkers lie at the far ends. Across the road the same zuwe: four villas facing the office (`villa(x, i, 1)` built in a group turned round, gravel drive between lit pillars, low hedge; no pool or jetty), in place of the old brick houses
- [x] Daphne restyled (Andy, 13 Dec): long wavy honey-blonde hair with golden lengths (`hs: 'longwavy'`, `hl` for the highlight colour), a long black dress with thin gold straps (`wear: 'dress'`: bare arms, straight neckline, a midi skirt from the hips with bare legs and black heels below it), a fine gold necklace, bracelets (`bracelet`) and earrings (`earring`), tanned skin, no glasses and no sunglasses (she is at the office). A style, not a portrait of a real person
- [x] The road is quiet (Andy, 13 Dec): the three cars parked on the road are gone; one car drives past every two to four minutes, alternating lanes (`outdoor.js`, moved by `ctx.TICK`). car() draws no random numbers, so leaving those calls out is safe
- [x] 13 Dec, Andy's notes: Andy's jacket reads clearly now (`open: 1`: a wide white shirt front and lapels built in strips that follow the chest; a flat quad sank behind the chest bulge) and he wears a chunky watch (`watch`: steel bracelet, gold bezel, dark blue dial, no brand). Daphne has more jewellery (`rings`, `tennis`, `bracelets2`, `diamonds`). The walking goldens have a capsule body, a deep chest, a long muzzle, smaller hanging ears and a level feathered tail (they looked like poodles), and warmer golden coats. Name tags are compact (name and dot only); a tap opens them (`a.tagOpen`, class `open`), hovering or following shows them too (kantoor.css)
- [x] Charlie is an English cream golden (Andy sent his photo): almost white coat, a touch of gold on the ears, brown nose, dark harness, in the bed and walking. Ping-pong is never played alone: whoever picks it brings a free colleague to the other end (`pongMate`) or plays something else; when one stops the other stops too, and the first to arrive waits for the other
- [x] The team uses the wellness in breaks (`SPOTS.wellness`, nodes `wG1` to `wS` from the gym door): two swim in the pool (standing in the water to the shoulders, breaststroke arms), two in the whirlpool (arms on the rim), two in the sauna, three lie on the daybeds with a phone. The cold plunge outside is not used yet
- [x] The team boat is a long luxury tender for twenty (Andy's photo, 13 Dec): cream hull open at the top with an inner lining, a thick rope fender, chrome line, sand flexiteek deck, a U lounge in quilted cream leather with sand piping, two teak tables, a console with a cream wheel, quilted sunpads on bow and stern, a swim platform with steps and a ladder. It lies along the end of the jetty, moored to both posts
- [x] Borrel with karaoke in the lounge (`people.js` `startBorrel`, `SPOTS.borrel` in `world.js`): one sings at the karaoke mic, one sings along with a drink, four at the bar, four in a circle, two on the sofa. Automatic Thursday and Friday 16:30 to 18:30 (Amsterdam time), on the website every 5 to 8 minutes for 85 seconds, and from the portal button 'Borrel met karaoke'
- [x] Interviews in the studio (`people.js` `record`, `SPOTS.studio`): a director and a colleague in the tub chairs, a third behind the camera, ON AIR lights red (`rooms.js`). Every 25 to 50 minutes in the portal, every 3 to 5 minutes on the website, and from the portal button 'Interview opnemen'

## Open work (handover, 13 December 2026)

Andy's wishes that are not built yet, in the order to pick them up. He has given standing approval to improve the office, commit, push and deploy without asking.

1. ~~Changing room~~ done 13 December (see Status).
2. **Life in the new rooms.** ~~Pets~~ and ~~wellness~~ done 13 December (see Status). Still open: the cold plunge: add spots (swim, whirlpool, sauna, daybed, plunge) and route nodes from the gym door (x = 4, z -18.75..-17.65) and the east door (x = 14, z -21.15..-20.05).
3. **Clothing**: clearer jackets (Andy: a jacket with a shirt under it should read well) and loafers, more detail in the figures (`character.js`).
4. **Dogs**: more detail in coat and head; Andy finds them too simple. The cats were redone with painted coats and were accepted.

Smaller points:
- The daybeds in the wellness stand against the wall on the office side and were never checked in a render.
- Triangles are at 495k after the changing room (was 511k before it): the furniture kept only for the seeded stream is now taken out with `k.drop()` instead of being shrunk (it no longer gets merged and drawn), `cbox` with a chamfer of 6 mm or less is a plain box, and the wellness got a plaster ceiling for walk mode (the sky showed there). Speed was measured on Andy's PC at 466k (112 fps), not since, and never on phone or iPad.
- The executive assistant is called Daphne now; her id is still `sophie` everywhere (seats, API, roster). The scheduled task is still named "Sophie ochtendmail" and its mail text was not checked.
- Christmas campaign is live (`www/kerst/`, bar on the homepage, tasks per agent in `www/beheer/werkwijze.php`). Ads and Instagram are Andy's; remove the bar and the campaign paragraph after 26 December.

Lessons from this session:
- `people.js` has no `PI`: write `Math.PI`. An error in `pose()` breaks every frame, so run a long `K.advance()` with every activity (see the stress test idea: start a borrel, an interview and lunch in a loop) before pushing.
- Never call `rnd()` at build time in new code in `people.js` either: everything people draw after it (clothes, timers) shifts.
- Moving parts: build them with `k.dynamic()`, then `k.bake()` each part, so a pet is five or six draw calls instead of sixty. Moving things are not in `K.stats().tris` (that counts only the merged statics, 475k now); `drawn` after a real frame is the honest number.
- To compare two builds pixel for pixel, freeze `Math.random`, `Date` and `performance.now` in the test page and turn off snow (`K.setFestive(false)`, `K.setWeather('clear')`): otherwise two renders of the same build already differ.
- Furniture kept only for the seeded stream: build it, then `k.drop(o)`. Never leave it out.
- `ctexMat(w, h, draw, emissive, rough)`: `emissive` is a number. A colour string there makes the whole frame black.
- Never `open(path, 'w')` in the same expression that can still fail: it empties the file first. Compute the new text, then write.
- A group made with `grp()` is added to the scene; to put it inside another group, keep the returned group and `add` it yourself.
