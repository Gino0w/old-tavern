# Ember & Ale Idle

Open `index.html` in a browser to play. Keep the folder together: the page needs the files in `css`, `fonts`, `img` and `js`.

| File | What is in it |
| --- | --- |
| `index.html` | The page and the drawing of the tavern |
| `css/style.css` | Colours and layout |
| `css/fonts.css`, `fonts` | The two fonts and their licenses |
| `js/data/rules.js` | The version, your character, what opens when, and the numbers for adventurers and time |
| `js/data/items.js` | Items, prices, what you wear, the shop, tools and stores |
| `js/data/skills.js` | Skills, recipes, stars, perks and the slow pot |
| `js/data/cave.js` | Expeditions, adventurers, monsters, loot and treasures |
| `js/data/village.js` | Your table, big plans, furniture, the garden, orders and quests |
| `js/changes.js` | The text under What's new in the game. An exact copy of `CHANGELOG.md`, so change both |
| `js/engine.js` | All the rules: xp, selling, water, stores and expeditions, and everything you can buy, sell or choose |
| `js/save.js` | Starting, checking, saving and loading a game |
| `js/art.js`, `img` | The painted pictures of items, gear, monsters, people and places |
| `js/screens/base.js` | What every screen uses: helpers, the menu, the next goal, messages and pop-ups |
| `js/screens/character.js` | Your character, what you wear, and the pop-up to choose a name and a look |
| `js/screens/skills.js` | The screen of a skill, the stores and the slow pot |
| `js/screens/tavern.js` | The home screen, the drawing, stock, equipment, your table and furniture |
| `js/screens/village.js` | The shop, big plans, quests, orders, the garden and the collection |
| `js/screens/expedition.js` | Expeditions and your party |
| `wiki.html`, `css/wiki.css`, `js/wiki.js` | The wiki. It reads the same data as the game, so numbers update by themselves |
| `js/main.js` | The clock, the buttons with their messages, and starting the game. It never changes gold, items or your party itself |
| `tests.html`, `tests` | Open `tests.html` to check the rules and old saves. Green is good, and your own save stays as it is |

The scripts load in this order, because each file uses things from the files above it.

