/* GAME DATA: the version, your character, what opens when, and the numbers for guests and time */
const VERSION = '2.3.3';                  // the same number is in version.json, so an open game sees that there is a newer one
const TEST = new URLSearchParams(location.search).has('test');   // index.html?test = separate save with everything open
// YOUR CHARACTER: what you can choose. Each option is [name, colour]; without a colour it is a shape that art.js draws.
const NAME_MAX = 16;
const LOOKS = {
  skin:     {name:'Skin',options:{pale:['Pale','#fad9c1'],peach:['Peach','#f2b58f'],tan:['Tan','#d99a6c'],olive:['Olive','#b98555'],brown:['Brown','#8d5a3b'],dark:['Dark','#5f3a2a']}},
  hair:     {name:'Hair',options:{short:['Short'],long:['Long'],tail:['Ponytail'],bun:['Bun'],curls:['Curls'],bald:['Bald']}},
  hairColor:{name:'Hair colour',options:{black:['Black','#2b2024'],brown:['Brown','#7a3b2e'],chestnut:['Chestnut','#a8643f'],red:['Red','#c8553a'],blond:['Blond','#e6b95c'],grey:['Grey','#b9b3c4']}},
  beard:    {name:'Beard',options:{full:['Beard'],moustache:['Moustache'],none:['No beard']}},
  clothes:  {name:'Apron',options:{red:['Red','#c5485e'],orange:['Orange','#d3813d'],green:['Green','#5f8f52'],blue:['Blue','#4f7a9a'],purple:['Purple','#8d5aa8'],dark:['Dark','#4a3a4c']}}
};
const FIRST_LOOK = {skin:'peach',hair:'short',hairColor:'brown',beard:'full',clothes:'red'};     // the innkeeper from before you could choose
// Unlock order: each place only opens once the previous one is open.
const UNLOCKS = {
  foraging:{max:3, progress:()=>level('chopping'),title:'You don\'t know the forest yet',text:'Reach level 3 in chopping.',unit:'level',
    open:'Red among the green',story:'You pull the branches aside and find bushes full of berries. Nobody has picked them in years. You can now forage.'},
  shop:{max:3,progress:()=>level('foraging'),title:'The shop is still closed',text:'Reach level 3 in foraging.',unit:'level',
    open:'The grocer comes knocking',story:'"I haven\'t seen berries like these in ages," says a man with a big basket. He is happy to buy your wood and berries. At the back of his shop he still has an old kettle and a few worn axes.'},
  brewing:{max:1,progress:()=>currentTool('kettle')?1:0,title:'There is no kettle yet',text:'Buy an old kettle in the shop.',unit:'kettle',
    open:'The fire burns again',story:'The kettle hangs over the fire and the tavern smells of smoke and berries. Time for your first beer. There is an old well in front of the tavern, so get a bucket for water. And some glasses, or nobody can drink it.'},
  cooking:{max:1,progress:()=>currentTool('pan')?1:0,title:'The kitchen is empty',text:'Buy an old pan in the shop.',unit:'pan',
    open:'The kitchen opens',story:'The old pan is bent, but it fits the stove. From now on you serve food as well as beer. You find mushrooms in the forest from foraging level 5.'},
  fishing:{max:8,progress:()=>level('foraging'),title:'You hear water somewhere',text:'Reach level 8 in foraging to find the pond.',unit:'level',
    open:'A pond behind the reeds',story:'You push the reeds aside and there it is: a quiet pond, right next to the tavern. A fish jumps. The grocer has an old fishing rod for sale. Not everything you pull up will be a fish, but the smith and the grocer can use the rest.'},
  mining:{max:12,progress:()=>level('chopping'),title:'The cave is overgrown',text:'Reach level 12 in chopping to clear the entrance.',unit:'level',
    open:'The cave is open',story:'One last blow and the branches fall away. Cold air rushes out to meet you. Coal and iron ore glitter in the walls. The grocer should have an old pickaxe lying around.'},
  smithing:{max:60,progress:()=>guestsServed(),title:'The smith doesn\'t know you yet',text:'Serve 60 drinks or dishes and the smith will come by.',unit:'served',
    open:'The smith pulls up a chair',story:'A broad man with soot on his arms empties his glass in one go. "Good beer," he grunts. "Bring me iron ore and coal, and I will teach you to smith. Start with a better pan for your kitchen."'},
  magic:{max:12,progress:()=>characterLevel(),title:'You cannot read the old signs yet',text:'Reach reputation 12.',unit:'reputation',
    open:'A book behind the barrels',story:'It fell behind the barrels a long time ago. The cover is cracked, but the pages are warm to the touch. You read the first line out loud, and a spark jumps from your fingers. You can now practise Magic. The smith can make you a staff, and the grocer knows somebody who sews robes.'},
  expedition:{max:12,progress:()=>level('smithing'),title:'Nobody dares to go deeper',text:'Reach level 12 in smithing, so nobody has to go unarmed.',unit:'level',
    open:'A brave guest speaks up',story:'"What is at the bottom of that cave of yours?" asks a guest with a full stomach. The tavern goes quiet. "Pay me a few coins and I will go and look. You can keep what I find." Word gets around. Sell the drinks adventurers like, and they stay at the bar until you need them.'},
  combat:{max:1,progress:()=>open('expedition')?1:0,title:'You are not a fighter yet',text:'Open the expeditions.',unit:'opened',
    open:'Why stay behind the bar?',story:'If guests dare to go into the cave, so do you. You roll up your sleeves and pick up a stick. Fight monsters under Combat, and go along on expeditions for free. The smith can make you a sword and armour, and you put them on under Character.'},
  crafting:{max:10,progress:()=>level('combat'),title:'Nobody here can work with hides',text:'Reach level 10 in combat.',unit:'level',
    open:'The tanner unrolls her knives',story:'"You are throwing these away?" A woman with a leather apron holds up one of your hides. She sits down by the fire, takes out a needle and shows you the first stitch. You can now make cloaks and robes under Crafting. Wear a cloak under Character, and you find rare things more often.'}
};
const UNLOCK_ORDER = Object.keys(UNLOCKS);
const CHARACTER_FACTOR = 3;              // character levels cost this many times the xp of a skill level
// REPUTATION = the level you get from all your xp together. More reputation: more guests and better adventurers.
const guestSec = rep=>Math.max(3,12-rep*.2);     // seconds between guests: 12 at the start, 3 from reputation 45
const ADVENTURER_SEC = 60;             // seconds between adventurers looking for a sword, at the start
const buyerSec = rep=>Math.max(15,ADVENTURER_SEC-rep*.75);      // faster with more reputation: 15 from reputation 60
const GROCER_PAYS = .4;                // part of the normal price, when you sell all your spare weapons at once
const DRINK_SEC = 20;            // how long a guest keeps a glass
const MAX_OFFLINE = 4*3600;      // at most 4 hours of offline progress. Big plans with offline make it longer
const OLD_OFFLINE = 12*3600;     // what it was up to 2.0. An old save still gets this once, for the time it was already away
