# FamLife
A little town for the family. Make a person, earn Sprinkles, save up, decorate, visit each other live, leave rubber chickens.

- `src/iso.js` drawing tools · `src/items.js` furniture, pets, walls and prices · `src/place.js` rooms, Main Street, family projects · `src/people.js` people
- `src/game.js` the game · `src/net.js` saving (Famville, or practice mode in one browser)
- `build.py` packs it all into `index.html` · `test/play.js` plays it with pretend players and checks every save against the rules · `test/touch.js` drags furniture around by finger on two phone shapes · `test/use.js` sits, lies and taps on everything (SEATS=0,15 runs part of it) · `test/style.js` checks the catalog, closet, makeover and special pets · `test/pets.js`, `test/life.js` (visits, games, trading, fishing) and `test/four.js` (four players at once)
- `src/town.js` show homes, fish, moves and stickers · `src/petcare.js` pet clothes, food and toys
- `src/style.js` patterns, trims and colors · `src/more.js` second furniture catalog · `src/pets.js` pet poses and the special pets
- Add `?practice` to the link to look around without signing in

To add furniture, add one line to `src/items.js`. Never rename an item id: saved rooms use them (`sofa_1` is a sofa in color 1).
