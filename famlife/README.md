# FamLife
A little town for the family. Make a person, earn Sprinkles, save up, decorate, visit each other live, leave rubber chickens.

- `src/iso.js` drawing tools · `src/items.js` furniture, pets, walls and prices · `src/place.js` rooms, Main Street, family projects · `src/people.js` people
- `src/game.js` the game · `src/net.js` saving (Famville, or practice mode in one browser)
- `build.py` packs it all into `index.html` · `test/play.js` plays it with pretend players and checks every save against the rules · `test/touch.js` drags furniture around by finger on two phone shapes · `test/use.js` sits, lies and taps on everything
- Add `?practice` to the link to look around without signing in

To add furniture, add one line to `src/items.js`. Never rename an item id: saved rooms use them (`sofa_1` is a sofa in color 1).
