# The old tavern

Open `index.html` in a browser to play. Keep the folder together: the page needs the files in `css`, `fonts` and `js`.

| File | What is in it |
| --- | --- |
| `index.html` | The page and the drawing of the tavern |
| `css/style.css` | Colours and layout |
| `css/fonts.css`, `fonts` | The two fonts and their licenses |
| `js/data.js` | Items, recipes, prices, quests and unlocks |
| `js/engine.js` | All the rules: xp, guests, water, stores and expeditions, and everything you can buy, sell or choose |
| `js/save.js` | Starting, checking, saving and loading a game |
| `js/art.js` | Drawings of items, gear and adventurers |
| `js/screen.js` | Everything you see on the screen |
| `wiki.html`, `css/wiki.css`, `js/wiki.js` | The wiki. It reads the same data as the game, so numbers update by themselves |
| `js/main.js` | The clock, the buttons with their messages, and starting the game. It never changes gold, items or your party itself |
| `tests.html`, `tests` | Open `tests.html` to check the rules and old saves. Green is good, and your own save stays as it is |

The scripts load in this order, because each file uses things from the files above it.

