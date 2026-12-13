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
- [x] Pets in `fun.js` (smooth spheres inside that block): Koa (tabby, cushion on the work floor), Carly (tortoiseshell, walking), Charlie (golden, lying in a leather bed behind the small sofa), Toby (golden, behind Alex), the dachshund puppy with Daphne. All static for now. Triangles are at 507k: trim before adding more
