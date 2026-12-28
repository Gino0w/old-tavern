/* GAME DATA: add items, recipes, prices and quests here */
// price = what a guest pays. sellPrice = what the grocer gives for it.
const ITEMS = {
  firewood:    {name:'Firewood',            icon:['log','#b5714a'],sellPrice:1},
  birchLogs:        {name:'Birch logs',  icon:['log','#d9c3a5'],sellPrice:2},
  pineLogs:         {name:'Pine logs',  icon:['log','#c98a4e'],sellPrice:4},
  oakLogs:         {name:'Oak logs',   icon:['log','#8f5a3c'],sellPrice:7},
  walnutLogs:     {name:'Walnut logs',icon:['log','#5f3a34'],sellPrice:13},
  berries:      {name:'Berries',          icon:['berry','#c5485e'],sellPrice:1},
  mushrooms: {name:'Mushrooms',     icon:['mushroom','#e8c9a6'],sellPrice:2},
  herbs:     {name:'Herbs',         icon:['herb','#7fae62'],sellPrice:4},
  grapes:     {name:'Grapes',         icon:['berry','#8d5aa8'],sellPrice:7},
  apples:      {name:'Apples',          icon:['apple','#c5485e'],sellPrice:13},
  truffles:    {name:'Truffles',        icon:['truffle','#6b4a3f'],sellPrice:22},
  coal:       {name:'Coal',           icon:['coal','#3d343a'],sellPrice:3},
  ironOre:   {name:'Iron ore',       icon:['ore','#c9764f'], sellPrice:4},
  ironBar:  {name:'Iron bar',      icon:['bar','#b9b3c4'],sellPrice:14},
  sword:      {name:'Sword',          icon:['sword','#d9d4e2'],adventurerPrice:140},
  berryBeer:  {name:'Berry beer',      icon:['mug','#d9566a'], price:15,glass:1},
  strongBeer:   {name:'Strong berry beer',icon:['mug','#93304a'], price:30,glass:1},
  herbalBeer: {name:'Herbal beer',     icon:['mug','#c79a3c'], price:48,glass:1},
  wine:        {name:'Wine',            icon:['wine','#7b2a52'],price:90,glass:1},
  cider:       {name:'Apple cider',      icon:['mug','#e0a83c'], price:125,glass:1},
  port:        {name:'Village port',       icon:['wine','#4d1530'],price:270,glass:1},
  roastedMushrooms:  {name:'Roasted mushrooms',icon:['mushroom','#b06b3f'],price:14},
  mushroomSoup:        {name:'Mushroom soup',  icon:['bowl','#d8b48a'], price:28},
  herbSoup: {name:'Herb soup',     icon:['bowl','#8fae5e'], price:46},
  applePie:       {name:'Apple pie',      icon:['applePie','#d99a4e'],price:110},
  truffleDish:     {name:'Truffle dish',  icon:['bowl','#7a5548'], price:155}
};
// sec = duration, xp = experience, in = consumed, out = produced ('wood' = the logs the player picked for that skill)
const SKILLS = [
  {id:'chopping', name:'Chopping', place:'forest', actions:[
    {id:'firewood',name:'Firewood',lvl:1, sec:3,xp:8, in:{},out:{firewood:1}},
    {id:'birch',    name:'Birch',       lvl:5, sec:4,xp:14, requires:'axe',in:{},out:{birchLogs:1}},
    {id:'pine',     name:'Pine',        lvl:10,sec:5,xp:24,requires:'axe',in:{},out:{pineLogs:1}},
    {id:'oak',     name:'Oak',        lvl:15,sec:6,xp:38,requires:'axe',in:{},out:{oakLogs:1}},
    {id:'walnut',     name:'Walnut',    lvl:25,sec:7,xp:60,requires:'axe',in:{},out:{walnutLogs:1}}]},
  {id:'foraging', name:'Foraging', place:'forest', actions:[
    {id:'berries',  name:'Berries',      lvl:1, sec:3,xp:8, in:{},out:{berries:1}},
    {id:'mushrooms',name:'Mushrooms',  lvl:5, sec:4,xp:14, in:{},out:{mushrooms:1}},
    {id:'herbs',name:'Herbs',      lvl:10,sec:5,xp:24,in:{},out:{herbs:1}},
    {id:'grapes',name:'Wild grapes',lvl:15,sec:6,xp:38,in:{},out:{grapes:1}},
    {id:'apples',name:'Wild apples',lvl:25,sec:7,xp:60,in:{},out:{apples:1}},
    {id:'truffles',name:'Truffles',     lvl:35,sec:8,xp:90,in:{},out:{truffles:1}}]},
  {id:'mining', name:'Mining', place:'cave', requires:'pickaxe', actions:[
    {id:'coal', name:'Coal',     lvl:1, sec:4,xp:13, in:{},out:{coal:1}},
    {id:'ironOre', name:'Iron ore', lvl:3, sec:5,xp:19,in:{},out:{ironOre:1}},
    {id:'ironVein', name:'Rich iron vein',  lvl:10,sec:9,xp:42,in:{},out:{ironOre:3}}]},
  {id:'smithing', name:'Smithing', place:'forge', actions:[
    {id:'ironBar',name:'Smelt iron bar',lvl:1, sec:5, xp:22,in:{ironOre:2,coal:1},out:{ironBar:1}},
    {id:'pan', name:'Pan',               lvl:2, sec:10,xp:48,in:{ironBar:2},out:{pan:1}},
    {id:'ironAxe', name:'Iron axe',           lvl:3, sec:12,xp:64,in:{ironBar:2,wood:1},out:{ironAxe:1}},
    {id:'ironPickaxe', name:'Iron pickaxe',lvl:5, sec:12,xp:83,in:{ironBar:3,wood:1},out:{ironPickaxe:1}},
    {id:'ironKettle',  name:'Iron kettle',     lvl:8, sec:15,xp:128,in:{ironBar:5},out:{ironKettle:1}},
    {id:'sword', name:'Sword',            lvl:12,sec:14,xp:144,in:{ironBar:4,wood:1},out:{sword:1}}]},
  {id:'brewing', name:'Brewing', place:'kettle', requires:'kettle', actions:[
    {id:'berryBeer',name:'Berry beer',      lvl:1, sec:6, xp:22,in:{berries:3,wood:1},out:{berryBeer:1}},
    {id:'strongBeer',name:'Strong berry beer',lvl:5, sec:8, xp:42,in:{berries:6,wood:2},out:{strongBeer:1}},
    {id:'herbalBeer',name:'Herbal beer',     lvl:10,sec:10,xp:70,in:{berries:3,herbs:2,wood:2},out:{herbalBeer:1}},
    {id:'wine',name:'Wine in the old barrel',lvl:15,sec:20,xp:152,requires:'barrel',in:{grapes:5},out:{wine:1}},
    {id:'cider',name:'Apple cider',lvl:25,sec:12,xp:200,in:{apples:4,wood:2},out:{cider:1}},
    {id:'port',name:'Village port', lvl:35,sec:25,xp:380,requires:'barrel',in:{grapes:6,herbs:2},out:{port:1}}]},
  {id:'cooking', name:'Cooking', place:'kitchen', requires:'pan', actions:[
    {id:'roastedMushrooms',name:'Roasted mushrooms',lvl:1, sec:5,xp:22,in:{mushrooms:2,wood:1},out:{roastedMushrooms:2}},
    {id:'mushroomSoup',name:'Mushroom soup',         lvl:5, sec:8,xp:42,in:{mushrooms:4,wood:1},out:{mushroomSoup:2}},
    {id:'herbSoup',name:'Herb soup',            lvl:10,sec:9,xp:70,in:{mushrooms:3,herbs:2,wood:1},out:{herbSoup:2}},
    {id:'applePie',name:'Apple pie',             lvl:25,sec:12,xp:200,in:{apples:3,herbs:1,wood:1},out:{applePie:2}},
    {id:'truffleDish',name:'Truffle dish',         lvl:35,sec:14,xp:300,in:{truffles:2,mushrooms:2,wood:1},out:{truffleDish:2}},
    {id:'beefStew',name:'Beef stew',lvl:15,sec:14,xp:128,in:{},out:{},later:'Coming with the farm'}]}
];
const HEARTH_COST = [75,400];          // cost per upgrade; each one gives +1 drink per brew, for kettle and barrel
const SHOP = {                 // what the grocer sells; uses = how often it can be used, {n} in the text shows that number
  kettle:{name:'Old kettle',price:40, uses:10,text:'Lasts for {n} brews of beer.'},
  glass: {name:'Old glass',  price:5,  uses:5, text:'Lasts for about {n} drinks.'},
  barrel:  {name:'Old barrel',   price:150,uses:15,text:'Lasts for {n} batches of wine.'},
  axe:  {name:'Old axe',price:25,uses:50,text:'Lasts for {n} trees. Firewood needs no axe.'},
  pickaxe:  {name:'Old pickaxe',price:40,uses:25,text:'Lasts for {n} mining actions.',unlock:'mining'}
};
const GEAR = {...SHOP,         // everything that wears out: from the shop and from the smith
  pan:       {name:'Pan',               uses:50, text:'Needed for cooking, lasts {n} dishes'},
  ironAxe:   {name:'Iron axe',           uses:200,text:'25% faster chopping, lasts {n} uses'},
  ironPickaxe:  {name:'Iron pickaxe',uses:200,text:'25% faster mining, lasts {n} uses'},
  ironKettle:{name:'Iron kettle',     uses:50, text:'Lasts {n} brews'}
};
// REPUTATION = the level you get from all your xp together. More reputation: more guests and better adventurers.
const guestSec = rep=>Math.max(3,12-rep*.2);     // seconds between guests: 12 at the start, 3 from reputation 45
// CELLAR: how much of each item fits. An action stops when its item is full.
const CELLAR = [{max:200},{max:400,cost:300},{max:800,cost:1500},{max:1500,cost:6000},{max:3000,cost:25000}];
// EXPEDITION: each adventurer wants a drink and a wage, and only comes by when your reputation is high enough.
// power = less damage per floor, health = how long they last, ore / gold = extra loot, heal = health back per floor
const TEST = new URLSearchParams(location.search).has('test');   // index.html?test = separate save with everything open
const PARTY_SIZE = 3;            // adventurers per expedition
const FLOOR_SEC = TEST?3:10;     // seconds per floor
const HERO_GROWTH = .01, HERO_MAX = 1.3;   // 1% stronger for every reputation above what they ask, up to 30%
const HEROES = {
  drifter: {name:'Drifter', drink:'berryBeer', reputation:5, wage:20, color:'#4f7a8a',power:3, health:20,text:'No fighter, but always thirsty.'},
  miner:   {name:'Miner',   drink:'strongBeer',reputation:15,wage:40, color:'#d3913d',power:4, health:28,ore:.5,text:'Finds 50% more coal and ore.'},
  healer:  {name:'Healer',  drink:'herbalBeer',reputation:18,wage:50, color:'#7fae62',power:3, health:26,heal:4,text:'Heals the party by 4 after every floor.'},
  thief:   {name:'Thief',   drink:'wine',      reputation:24,wage:120,color:'#8d5aa8',power:6, health:30,gold:.5,text:'Brings back 50% more gold.'},
  knight:  {name:'Knight',  drink:'cider',     reputation:32,wage:250,color:'#b9b3c4',power:12,health:60,text:'Strong and hard to scare.'},
  champion:{name:'Champion',drink:'port',      reputation:40,wage:600,color:'#c5485e',power:18,health:90,text:'A living legend. Only drinks the best.'}
};
const MONSTERS = ['Cave rats','Bats','Giant spiders','Goblins'];   // every 5th floor is a boss with a chest
const floorDamage = (floor,power)=>Math.max(2,6+4*floor-power);
const floorGold = floor=>3+4*floor+floor*floor/2;
const floorOre = floor=>1+Math.floor(floor/4);
// QUESTS: three are open at a time, in this order. Counting starts at the beginning of the game. The power-up is permanent.
const QUESTS_OPEN = 3;
const dishesServed = ()=>Object.keys(ITEMS).filter(k=>ITEMS[k].price&&!ITEMS[k].glass).reduce((n,k)=>n+(S.sold[k]||0),0);
const QUESTS = [
  {id:'warmHearth',  name:'Warm hearth',     text:'Gather 100 firewood.',            max:100,  progress:()=>S.made.firewood||0, reward:'+25% wood from chopping',      power:{yield:{chopping:.25}}},
  {id:'houseSpecial',name:'House special',   text:'Sell 50 berry beers.',            max:50,   progress:()=>S.sold.berryBeer||0,reward:'Brewing is 10% faster',         power:{speed:{brewing:.1}}},
  {id:'forestPantry',name:'Forest pantry',   text:'Gather 100 mushrooms.',           max:100,  progress:()=>S.made.mushrooms||0,reward:'+25% from foraging',            power:{yield:{foraging:.25}}},
  {id:'deepPockets', name:'Deep pockets',    text:'Mine 100 iron ore.',              max:100,  progress:()=>S.made.ironOre||0,  reward:'+25% from mining',              power:{yield:{mining:.25}}},
  {id:'fullBellies', name:'Full bellies',    text:'Serve 50 dishes.',                max:50,   progress:dishesServed,           reward:'Cooking is 10% faster',         power:{speed:{cooking:.1}}},
  {id:'builtToLast', name:'Built to last',   text:'Smith 5 tools, pans or kettles.', max:5,    progress:()=>S.stats.tools,      reward:'Tools, pans, kettles and barrels last 25% longer',power:{tools:.25}},
  {id:'tallTales',   name:'Tall tales',      text:'Send 5 parties into the cave.',   max:5,    progress:()=>S.stats.parties,    reward:'+10% gold from the cave',       power:{caveGold:.1}},
  {id:'everyCoin',   name:'Worth every coin',text:'Sell 50 apple ciders.',           max:50,   progress:()=>S.sold.cider||0,    reward:'Guests pay 10% more',           power:{price:.1}},
  {id:'oneMoreChair',name:'One more chair',  text:'Clear floor 15 of the cave.',     max:15,   progress:()=>S.bestFloor,        reward:'A fourth seat in your party',   power:{seat:1}},
  {id:'talkOfTown',  name:'Talk of the town',text:'Earn 25,000 gold in total.',      max:25000,progress:()=>S.stats.earned,     reward:'+10% xp on everything',         power:{xp:.1}}
];
const TOOL_GROUPS = {kettle:['ironKettle','kettle'],barrel:['barrel'],axe:['ironAxe','axe'],pickaxe:['ironPickaxe','pickaxe'],pan:['pan']};  // best one first
// Unlock order: each place only opens once the previous one is open.
const UNLOCKS = {
  foraging:{max:3, progress:()=>level('chopping'),title:'You don\'t know the forest yet',text:'Reach level 3 in chopping.',unit:'level',
    open:'Red among the green',story:'You pull the branches aside and find bushes full of berries. Nobody has picked them in years. You can now forage.'},
  shop:{max:3,progress:()=>level('foraging'),title:'The shop is still closed',text:'Reach level 3 in foraging.',unit:'level',
    open:'The grocer comes knocking',story:'"I haven\'t seen berries like these in ages," says a man with a big basket. He is happy to buy your wood and berries. At the back of his shop he still has an old kettle and a few worn axes.'},
  brewing:{max:1,progress:()=>currentTool('kettle')?1:0,title:'There is no kettle yet',text:'Buy an old kettle in the shop.',unit:'kettle',
    open:'The fire burns again',story:'The kettle hangs over the fire and the tavern smells of smoke and berries. Time for your first beer. Get some glasses too, or nobody can drink it.'},
  mining:{max:8, progress:()=>level('chopping'),title:'The cave is overgrown',text:'Reach level 8 in chopping to clear the entrance.',unit:'level',
    open:'The cave is open',story:'One last blow and the branches fall away. Cold air rushes out to meet you. Coal and iron ore glitter in the walls. The grocer should have an old pickaxe lying around.'},
  smithing:{max:25,progress:()=>S.sold.berryBeer||0,title:'The smith doesn\'t know you yet',text:'Sell 25 berry beers and the smith will come by.',unit:'berry beers sold',
    open:'The smith pulls up a chair',story:'A broad man with soot on his arms empties his glass in one go. "Good beer," he grunts. "Bring me iron ore and coal, and I will teach you to smith. Start with a pan for your kitchen."'},
  cooking:{max:1,progress:()=>S.pan?1:0,title:'The kitchen is empty',text:'Smith a pan at the forge.',unit:'pan',
    open:'The kitchen opens',story:'The pan fits the old stove perfectly. From now on you serve food as well as beer. You can find mushrooms in the forest.'},
  expedition:{max:10,progress:()=>dishesServed(),title:'Nobody dares to go deeper',text:'Serve 10 dishes to your guests.',unit:'dishes served',
    open:'A brave guest speaks up',story:'"What is at the bottom of that cave of yours?" asks a guest with a full stomach. The tavern goes quiet. "Pour me a beer, pay me a few coins and I will go and look. You can keep what I find."'}
};
const UNLOCK_ORDER = Object.keys(UNLOCKS);
const DOUBLE = {skills:['chopping','foraging','mining'],from:5,perLevel:1,max:50}; // chance in % of double yield
const CHARACTER_FACTOR = 3;              // character levels cost this many times the xp of a skill level
const ADVENTURER_SEC = 60;             // seconds between adventurers looking for a sword
const DRINK_SEC = 20;            // how long a guest keeps a glass
const MAX_OFFLINE = 12*3600;     // at most 12 hours of offline progress
