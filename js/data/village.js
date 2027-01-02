/* GAME DATA: your table, big plans, furniture, the garden, orders and quests */
// YOUR TABLE: you can have one drink and one dish for yourself. They work as long as there is one left in stock.
const TREAT_SEC = 600, TREAT_KEEP = 6;    // how long one lasts, and how many the guests leave for you
const TREATS = {
  berryBeer:  {kind:'drink',power:{speed:{chopping:.1,foraging:.1}}},
  strongBeer: {kind:'drink',power:{speed:{mining:.1,smithing:.1}}},
  herbalBeer: {kind:'drink',power:{xp:.1}},
  wine:       {kind:'drink',power:{price:.1}},
  cider:      {kind:'drink',power:{yield:{chopping:.2,foraging:.2,mining:.2}}},
  port:       {kind:'drink',power:{finds:.5}},
  mead:       {kind:'drink',power:{speed:{all:.1}}},
  goldenAle:  {kind:'drink',power:{xp:.15}},
  roastedMushrooms:{kind:'dish',power:{yield:{foraging:.15}}},
  mushroomSoup:{kind:'dish',power:{yield:{chopping:.15,mining:.15}}},
  herbSoup:   {kind:'dish',power:{save:{brewing:.1,cooking:.1}}},
  applePie:   {kind:'dish',power:{guests:.15}},
  truffleDish:{kind:'dish',power:{xp:.1}},
  honeyCake:  {kind:'dish',power:{double:{all:.1}}},
  saffronStew:{kind:'dish',power:{speed:{brewing:.2,cooking:.2,smithing:.2}}},
  grilledPerch:{kind:'dish',power:{yield:{fishing:.2}}},
  fishSoup:   {kind:'dish',power:{speed:{fishing:.1,foraging:.1}}},
  smokedEel:  {kind:'dish',power:{finds:.25}},
  bakedPike:  {kind:'dish',power:{partyPower:.1}},
  honeySalmon:{kind:'dish',power:{speed:{chopping:.15,foraging:.15,mining:.15,fishing:.15}}},
  sturgeonFeast:{kind:'dish',power:{price:.15}}
};
// BIG PLANS: what you save your gold for. In this order, the next three are on sale. Each one is permanent.
const PLANS_OPEN = 3;
const PLANS = [
  {id:'lantern',name:'A lantern in the window',cost:600,text:'Guests see that you are open, also when you are asleep.',offline:8,power:{}},
  {id:'boy',    name:"The grocer's boy",cost:1200,text:'He comes by with an empty cart and always has time.',extra:.05,power:{}},
  {id:'saw',    name:'Two-man saw',      cost:4000,  text:'You and the smith\'s son fell trees together.',power:{yield:{chopping:.5}}},
  {id:'baskets',name:'Bigger baskets',   cost:6000,  text:'Woven by a guest who could not pay his bill.',power:{yield:{foraging:.5}}},
  {id:'key',    name:'A key for the neighbour',cost:7500,text:'She looks after the fire when you are gone for the day.',offline:12,power:{}},
  {id:'cart',   name:'Mine cart',        cost:9000,  text:'No more sacks on your back.',power:{yield:{mining:.5}}},
  {id:'private',name:'Private cellar',   cost:15000, text:'A small door with a big lock.',keep:72,power:{}},
  {id:'longBar',name:'A longer bar',     cost:30000, text:'Room for six more elbows.',power:{guests:.2}},
  {id:'board',  name:'Notice board',     cost:50000, text:'"Brave people wanted. Good pay, dark cave."',waiting:6,power:{heroes:.5}},
  {id:'bed',    name:'A room under the roof',cost:80000,text:'A helper sleeps there and keeps an eye on things.',offline:24,power:{}},
  {id:'stage',  name:'A small stage',    cost:150000,text:'Music every night. The dancing is optional.',power:{price:.15}},
  {id:'study',  name:'A quiet study',    cost:300000,text:'With all the books the last innkeeper left behind.',power:{xp:.1}},
  {id:'crown',  name:'A golden sign',    cost:750000,text:'The best tavern in the land, and now everybody can see it.',power:{speed:{all:.1},price:.1}}
];
// FESTIVAL: when every plan is done. You can do this again and again, and each time it costs more.
const FESTIVAL = {name:'Village festival',cost:1000000,grow:1.5,text:'The whole village dances until the sun comes up.',power:{xp:.02}};
// FURNITURE: every spot in the taproom has room for one piece, and only the piece that stands there helps you. What you buy stays yours, and swapping is free.
const SPOTS = {wall:'On the wall',fire:'By the fire',middle:'In the middle',window:'By the window',corner:'In the corner'};
const FURNITURE = {
  painting:    {spot:'wall',  name:'Painting of the village',cost:600,  text:'The church is a bit crooked. So is the real one.',power:{price:.05}},
  antlers:     {spot:'wall',  name:'Mossy antlers',          cost:2500, text:'Found, not hunted. The moss is still growing.',power:{speed:{chopping:.08,foraging:.08}}},
  shield:      {spot:'wall',  name:'Dented shield',          cost:10000, text:'Every dent has a story, and every story gets longer.',power:{partyPower:.12}},
  rockingChair:{spot:'fire',  name:'Rocking chair',          cost:500,  text:'It creaks at exactly the right moments.',power:{xp:.04}},
  copperPans:  {spot:'fire',  name:'Rack of copper pans',    cost:3000, text:'You can see your face in them, seven times.',power:{speed:{cooking:.15}}},
  bellows:     {spot:'fire',  name:'Big bellows',            cost:6000, text:'One push and the whole room is warm.',power:{speed:{smithing:.1,brewing:.05}}},
  longTable:   {spot:'middle',name:'Long table',             cost:600,  text:'You always end up next to somebody new.',power:{guests:.12}},
  roundTables: {spot:'middle',name:'Round tables',           cost:8000, text:'With a cloth and a candle. Very chic.',power:{price:.08}},
  cardTable:   {spot:'middle',name:'Card table',             cost:10000, text:'Adventurers never leave while they are losing.',power:{heroes:.25}},
  herbBoxes:   {spot:'window',name:'Boxes of herbs',         cost:1000,  text:'Fresh thyme, all year round.',power:{save:{cooking:.05,brewing:.05}}},
  telescope:   {spot:'window',name:'Brass telescope',        cost:5000, text:'You never know what is lying out there.',power:{finds:.25}},
  desk:        {spot:'window',name:'Writing desk',           cost:20000,text:'You write everything down now. It helps.',power:{xp:.07}},
  cupboard:    {spot:'corner',name:'Tool cupboard',          cost:1000, text:'Everything has its own hook.',power:{yield:{chopping:.15,foraging:.15,mining:.15}}},
  chest:       {spot:'corner',name:'Iron chest',             cost:10000, text:'Parties like to come home to a big, empty chest.',power:{caveGold:.2}},
  clock:       {spot:'corner',name:'Grandfather clock',      cost:30000,text:'It runs a little fast. So do you.',power:{speed:{all:.05}}}
};
// GARDEN: grows by itself, whatever you are doing. sec = how long it grows, n = how much one plot gives, cost = seeds
const GARDEN_LEVEL = 8;                   // foraging level at which it opens
const GARDEN_XP = .25;                    // part of the normal foraging xp you get for what you harvest
const PLOT_COST = [0,0,0,800,5000,25000]; // you start with three plots
const CROPS = {
  berries:  {sec:600,  n:25, cost:5},
  mushrooms:{sec:1200, n:35, cost:10},
  herbs:    {sec:2700, n:60, cost:30},
  grapes:   {sec:7200, n:120,cost:100},
  apples:   {sec:14400,n:200,cost:300},
  saffron:  {sec:28800,n:250,cost:1500}
};
// ORDERS: villagers ask for something you can make. What you make goes to the order first, before guests can buy it.
const ORDERS = 3;                         // how many at the same time
const ORDER_PAYS = 2, ORDER_XP = .5;      // times the normal price, and extra xp as part of what making it gives
const ORDER_WAIT = 4*3600, ORDER_SKIP = 1800;     // seconds until the next one comes, after a finished order and after sending one away
const ORDER_SIZE = {served:[10,15,20],smithed:[3,4,5]};
const VILLAGERS = [
  ['The baker','for a wedding.'],['The miller','for his birthday.'],['The mayor','for important guests.'],['The priest','for after the service.'],
  ['The fisherman','for a long night on the water.'],['The widow next door','for her sons.'],['The tailor','to celebrate a big sale.'],
  ['The gravedigger','and would rather not say why.'],['A travelling merchant','for the road.'],['The schoolteacher','for the harvest feast.']
];
const fishCaught = ()=>skillOf('fishing').actions.reduce((n,a)=>n+(S.made[outOf(a)]||0),0);
// QUESTS: three are open at a time, in this order. Counting starts at the beginning of the game. The power-up is permanent.
const QUESTS_OPEN = 3;
const servedOf = test=>Object.keys(ITEMS).filter(k=>ITEMS[k].price&&test(ITEMS[k])).reduce((n,k)=>n+(S.sold[k]||0),0);
const dishesServed = ()=>servedOf(it=>!it.glass);
const guestsServed = ()=>servedOf(()=>true);               // drinks and dishes
const QUESTS = [
  {id:'warmHearth',  name:'Warm hearth',     text:'Gather 100 firewood.',            max:100,  progress:()=>S.made.firewood||0, reward:'+25% wood from chopping',      power:{yield:{chopping:.25}}},
  {id:'houseSpecial',name:'House special',   text:'Sell 50 berry beers.',            max:50,   progress:()=>S.sold.berryBeer||0,reward:'Brewing is 10% faster',         power:{speed:{brewing:.1}}},
  {id:'forestPantry',name:'Forest pantry',   text:'Gather 100 mushrooms.',           max:100,  progress:()=>S.made.mushrooms||0,reward:'+25% from foraging',            power:{yield:{foraging:.25}}},
  {id:'deepPockets', name:'Deep pockets',    text:'Mine 100 iron ore.',              max:100,  progress:()=>S.made.ironOre||0,  reward:'+25% from mining',              power:{yield:{mining:.25}}},
  {id:'fullBellies', name:'Full bellies',    text:'Serve 50 dishes.',                max:50,   progress:dishesServed,           reward:'Cooking is 10% faster',         power:{speed:{cooking:.1}}},
  {id:'ownGlass',    name:'One for the innkeeper',text:'Take 3 drinks or dishes yourself, under Your table.',max:3,progress:()=>S.stats.treats,reward:'Guests pay 5% more',power:{price:.05}},
  {id:'builtToLast', name:'Built to last',   text:'Buy 5 better tools, from iron on.', max:5,    progress:()=>toolKinds(),      reward:'Chopping and mining are 10% faster',power:{speed:{chopping:.1,mining:.1}}},
  {id:'freshCatch',  name:'Fresh catch',     text:'Catch 100 fish.',                 max:100,  progress:fishCaught,             power:{yield:{fishing:.25}}},
  {id:'tallTales',   name:'Tall tales',      text:'Send 5 parties into the cave.',   max:5,    progress:()=>S.stats.parties,    reward:'+10% gold from the cave',       power:{caveGold:.1}},
  {id:'monsterHunter',name:'Monster hunter', text:'Win 100 fights yourself, under Combat.',max:100,progress:()=>fightsWon(),power:{partyPower:.05}},
  {id:'practice',    name:'Practice makes perfect',text:'Earn 3 stars with one recipe.',max:3,progress:()=>Math.max(...ACTIONS.map(stars)),power:{save:{brewing:.05,cooking:.05}}},
  {id:'oldWords',    name:'Old words',       text:'Cast 100 spells under Magic.',    max:100,  progress:()=>spellsCast(),       power:{xp:.05}},
  {id:'everyCoin',   name:'Worth every coin',text:'Sell 50 apple ciders.',           max:50,   progress:()=>S.sold.cider||0,    reward:'Guests pay 10% more',           power:{price:.1}},
  {id:'oneMoreChair',name:'One more chair',  text:'Clear the last floor of the goblin halls.',     max:15,   progress:()=>S.bestFloor,        reward:'A fourth seat in your party',   power:{seat:1}},
  {id:'talkOfTown',  name:'Talk of the town',text:'Earn 25,000 gold in total.',      max:25000,progress:()=>S.stats.earned,     reward:'+10% xp on everything',         power:{xp:.1}},
  {id:'helpingHand', name:'A helping hand',  text:'Finish 5 orders for the village.', max:5,   progress:()=>S.stats.orders,     power:{xp:.05}},
  {id:'greenThumb',  name:'Green thumb',     text:'Harvest 20 plots in your garden.', max:20,  progress:()=>S.stats.harvests,   power:{yield:{foraging:.1}}},
  {id:'homeSweet',   name:'Home sweet home', text:'Put furniture in all 5 spots of your taproom.',max:Object.keys(SPOTS).length,progress:()=>Object.keys(S.room).length,power:{guests:.05}},
  {id:'curious',     name:'Curious things',  text:'Find 5 treasures.',               max:5,    progress:()=>Object.keys(S.finds).length,power:{finds:.25}},
  {id:'steel',       name:'Hard as steel',   text:'Own a steel axe, pickaxe, pan and kettle.',max:4,progress:()=>['steelAxe','steelPickaxe','steelPan','steelKettle'].filter(hasTool).length,power:{speed:{smithing:.15}}},
  {id:'allRounder',  name:'Jack of all trades',text:'Reach level 40 in 6 skills.',max:6,    progress:()=>skillsAt(40),       power:{xp:.1}},
  {id:'fullHouse',   name:'A full house',    text:'Serve 2,500 drinks and dishes.',  max:2500, progress:guestsServed,           power:{guests:.1}},
  {id:'intoTheDark', name:'Into the dark',   text:'Clear the last floor of the sunken crypt.',     max:30,   progress:()=>S.bestFloor,        power:{partyPower:.15}},
  {id:'sweetAsHoney',name:'Sweet as honey',  text:'Sell 100 meads.',                 max:100,  progress:()=>S.sold.mead||0,     power:{price:.1}},
  {id:'hundredStars',name:'A hundred stars', text:'Earn 100 stars in total.',        max:100,  progress:()=>totalStars(),       power:{speed:{all:.1}}},
  {id:'grandMaster', name:'Master of the house',text:'Reach level 80 in 6 skills.',max:6,   progress:()=>skillsAt(80),       power:{price:.15}},
  {id:'nothingLeft', name:'Nothing left to find',text:'Find every treasure.',        max:TREASURES.length,progress:()=>TREASURES.filter(f=>S.finds[f]).length,power:{xp:.2}}
];
