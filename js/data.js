/* GAME DATA: add items, recipes, prices and quests here */
const VERSION = '2.1';                  // the same number is in version.json, so an open game sees that there is a newer one
// price = what a guest pays. sellPrice = what the grocer gives for it.
const ITEMS = {
  firewood:    {name:'Firewood',            icon:['log','#b5714a'],sellPrice:1},
  birchLogs:        {name:'Birch logs',  icon:['log','#d9c3a5'],sellPrice:2},
  pineLogs:         {name:'Pine logs',  icon:['log','#c98a4e'],sellPrice:4},
  oakLogs:         {name:'Oak logs',   icon:['log','#8f5a3c'],sellPrice:7},
  walnutLogs:     {name:'Walnut logs',icon:['log','#5f3a34'],sellPrice:13},
  chestnutLogs:   {name:'Chestnut logs',icon:['log','#a8643f'],sellPrice:20},
  yewLogs:        {name:'Yew logs',icon:['log','#c5584a'],sellPrice:32},
  ancientLogs:    {name:'Ancient oak logs',icon:['log','#6f7a5a'],sellPrice:55},
  berries:      {name:'Berries',          icon:['berry','#c5485e'],sellPrice:1},
  mushrooms: {name:'Mushrooms',     icon:['mushroom','#e8c9a6'],sellPrice:2},
  herbs:     {name:'Herbs',         icon:['herb','#7fae62'],sellPrice:4},
  grapes:     {name:'Grapes',         icon:['berry','#8d5aa8'],sellPrice:7},
  apples:      {name:'Apples',          icon:['apple','#c5485e'],sellPrice:13},
  truffles:    {name:'Truffles',        icon:['truffle','#6b4a3f'],sellPrice:22},
  honey:       {name:'Honey',           icon:['honey','#f0aa3e'],sellPrice:34},
  saffron:     {name:'Saffron',         icon:['flower','#a77fd0'],sellPrice:60},
  roach:       {name:'Roach',           icon:['fish','#a9b8c4'],sellPrice:2},
  perch:       {name:'Perch',           icon:['fish','#9fae5a'],sellPrice:4},
  trout:       {name:'Trout',           icon:['fish','#d99a7a'],sellPrice:8},
  eel:         {name:'Eel',             icon:['eel','#6f7a5a'],sellPrice:14},
  pike:        {name:'Pike',            icon:['fish','#6f9a6a'],sellPrice:22},
  salmon:      {name:'Salmon',          icon:['fish','#f08a76'],sellPrice:36},
  sturgeon:    {name:'Sturgeon',        icon:['fish','#7f8fa6'],sellPrice:62},
  oldBoot:     {name:'Old boot',        icon:['boot','#8a5a44'],sellPrice:5},
  scrapIron:   {name:'Scrap iron',      icon:['scrap','#a8735a'],sellPrice:3},
  coal:       {name:'Coal',           icon:['coal','#3d343a'],sellPrice:3},
  ironOre:   {name:'Iron ore',       icon:['ore','#c9764f'], sellPrice:4},
  ironBar:  {name:'Iron bar',      icon:['bar','#b9b3c4'],sellPrice:14},
  silverOre:  {name:'Silver ore',      icon:['ore','#e4e0ec'],sellPrice:12},
  goldOre:    {name:'Gold ore',        icon:['ore','#ffd27a'],sellPrice:30},
  moonstone:  {name:'Moonstone',       icon:['gem','#a9d3e6'],sellPrice:75},
  steelBar:   {name:'Steel bar',       icon:['bar','#7f8fa6'],sellPrice:45},
  silverBar:  {name:'Silver bar',      icon:['bar','#e4e0ec'],sellPrice:35},
  goldBar:    {name:'Gold bar',        icon:['bar','#ffd27a'],sellPrice:90},
  sword:      {name:'Sword',          icon:['sword','#d9d4e2'],adventurerPrice:140},
  silverRing: {name:'Silver ring',     icon:['ring','#e4e0ec'],adventurerPrice:190},
  steelSword: {name:'Steel sword',     icon:['sword','#8fa3bd'],adventurerPrice:580},
  goldRing:   {name:'Gold ring',       icon:['ring','#ffd27a'],adventurerPrice:400},
  amulet:     {name:'Moonstone amulet',icon:['amulet','#a9d3e6'],adventurerPrice:700},
  ironArmour:      {name:'Iron armour',      icon:['armour','#b9b3c4'],adventurerPrice:160},
  steelArmour:     {name:'Steel armour',     icon:['armour','#8fa3bd'],adventurerPrice:880},
  silversteelSword:{name:'Silversteel sword',icon:['sword','#d5e6ef'],adventurerPrice:920},
  silversteelArmour:{name:'Silversteel armour',icon:['armour','#d5e6ef'],adventurerPrice:1150},
  moonstoneBlade:  {name:'Moonstone blade',  icon:['sword','#8fcbe6'],adventurerPrice:1200},
  moonstoneArmour: {name:'Moonstone armour', icon:['armour','#8fcbe6'],adventurerPrice:1450},
  oakStaff:       {name:'Oak staff',       icon:['staff',['#8f5a3c','#93c265']],adventurerPrice:100},
  silverStaff:    {name:'Silver staff',    icon:['staff',['#e4e0ec','#d9a7e8']],adventurerPrice:340},
  yewStaff:       {name:'Yew staff',       icon:['staff',['#c5584a','#ffd27a']],adventurerPrice:470},
  moonstoneStaff: {name:'Moonstone staff', icon:['staff',['#6f7a5a','#8fcbe6']],adventurerPrice:640},
  linenRobe:      {name:'Linen robe',      icon:['robe','#d9c3a5']},
  silverRobe:     {name:'Silver robe',     icon:['robe','#b9b3c4']},
  warmRobe:       {name:'Warm robe',       icon:['robe','#a14643']},
  moonstoneRobe:  {name:'Moonstone robe',  icon:['robe','#6f9fd0']},
  faintEssence:   {name:'Faint essence',   icon:['essence','#a9b8c4'],sellPrice:4},
  brightEssence:  {name:'Bright essence',  icon:['essence','#ffd27a'],sellPrice:10},
  deepEssence:    {name:'Deep essence',    icon:['essence','#8f8af0'],sellPrice:26},
  starEssence:    {name:'Star essence',    icon:['essence','#e8a7e0'],sellPrice:65},
  smallHide:  {name:'Small hide',     icon:['hide','#b08a6a'],sellPrice:2},
  spiderSilk: {name:'Spider silk',    icon:['silk','#e4e0ec'],sellPrice:5},
  thickHide:  {name:'Thick hide',     icon:['hide','#8a5f45'],sellPrice:10},
  trollHide:  {name:'Troll hide',     icon:['hide','#6f8a6a'],sellPrice:20},
  shadowCloth:{name:'Shadow cloth',   icon:['hide','#6a5a8a'],sellPrice:32},
  dragonHide: {name:'Dragon hide',    icon:['hide','#c5485e'],sellPrice:50},
  water:      {name:'Water',          icon:['drop','#6fb3d9']},
  berryBeer:  {name:'Berry beer',      icon:['mug','#d9566a'], price:15,glass:1},
  strongBeer:   {name:'Strong berry beer',icon:['mug','#93304a'], price:30,glass:1},
  herbalBeer: {name:'Herbal beer',     icon:['mug','#c79a3c'], price:48,glass:1},
  wine:        {name:'Wine',            icon:['wine','#7b2a52'],price:90,glass:1},
  cider:       {name:'Apple cider',      icon:['mug','#e0a83c'], price:125,glass:1},
  port:        {name:'Village port',       icon:['wine','#4d1530'],price:270,glass:1},
  mead:        {name:'Mead',            icon:['mug','#f0c04a'], price:230,glass:1},
  goldenAle:   {name:'Golden ale',      icon:['mug','#ffe08a'], price:330,glass:1},
  roastedMushrooms:  {name:'Roasted mushrooms',icon:['mushroom','#b06b3f'],price:14},
  mushroomSoup:        {name:'Mushroom soup',  icon:['bowl','#d8b48a'], price:28},
  herbSoup: {name:'Herb soup',     icon:['bowl','#8fae5e'], price:46},
  applePie:       {name:'Apple pie',      icon:['applePie','#d99a4e'],price:110},
  truffleDish:     {name:'Truffle dish',  icon:['bowl','#7a5548'], price:155},
  honeyCake:       {name:'Honey cake',    icon:['applePie','#f0aa3e'],price:230},
  saffronStew:     {name:'Saffron stew',  icon:['bowl','#f0c04a'], price:300},
  grilledPerch:    {name:'Grilled perch', icon:['fishDish','#c9a04e'],price:38},
  fishSoup:        {name:'Fish soup',     icon:['bowl','#e8a878'], price:75},
  smokedEel:       {name:'Smoked eel',    icon:['fishDish','#7a5a48'],price:132},
  bakedPike:       {name:'Baked pike',    icon:['fishDish','#8fae5e'],price:190},
  honeySalmon:     {name:'Honey salmon',  icon:['fishDish','#f08a76'],price:265},
  sturgeonFeast:   {name:'Sturgeon feast',icon:['fishDish','#a9b8d4'],price:380}
};
// sec = duration, xp = experience, in = consumed, out = produced ('wood' = the logs the player picked for that skill)
const SKILLS = [
  {id:'chopping', name:'Chopping', place:'forest', actions:[
    {id:'firewood',name:'Firewood',lvl:1, sec:3,xp:8, in:{},out:{firewood:1}},
    {id:'birch',    name:'Birch',       lvl:5, sec:4,xp:14, requires:'axe',in:{},out:{birchLogs:1}},
    {id:'pine',     name:'Pine',        lvl:10,sec:5,xp:24,requires:'axe',in:{},out:{pineLogs:1}},
    {id:'oak',     name:'Oak',        lvl:15,sec:6,xp:38,requires:'axe',in:{},out:{oakLogs:1}},
    {id:'walnut',     name:'Walnut',    lvl:25,sec:7,xp:60,requires:'axe',in:{},out:{walnutLogs:1}},
    {id:'chestnut',name:'Chestnut',lvl:40,sec:8,xp:85,requires:'axe',in:{},out:{chestnutLogs:1}},
    {id:'yew',     name:'Yew',     lvl:55,sec:9,xp:115,requires:'axe',in:{},out:{yewLogs:1}},
    {id:'ancientOak',name:'Ancient oak',lvl:75,sec:10,xp:155,requires:'axe',in:{},out:{ancientLogs:1}}]},
  {id:'foraging', name:'Foraging', place:'forest', actions:[
    {id:'berries',  name:'Berries',      lvl:1, sec:3,xp:8, in:{},out:{berries:1}},
    {id:'mushrooms',name:'Mushrooms',  lvl:5, sec:4,xp:14, in:{},out:{mushrooms:1}},
    {id:'herbs',name:'Herbs',      lvl:10,sec:5,xp:24,in:{},out:{herbs:1}},
    {id:'grapes',name:'Wild grapes',lvl:15,sec:6,xp:38,in:{},out:{grapes:1}},
    {id:'apples',name:'Wild apples',lvl:25,sec:7,xp:60,in:{},out:{apples:1}},
    {id:'truffles',name:'Truffles',     lvl:35,sec:8,xp:90,in:{},out:{truffles:1}},
    {id:'honey',name:'Wild honey',lvl:50,sec:9,xp:112,in:{},out:{honey:1}},
    {id:'saffron',name:'Saffron',lvl:65,sec:10,xp:145,in:{},out:{saffron:1}}]},
  {id:'fishing', name:'Fishing', place:'lake', requires:'rod', actions:[       // now and then you pull up rubbish instead, see RUBBISH
    {id:'roach',   name:'Roach',   lvl:1, sec:4, xp:11, in:{},out:{roach:1}},
    {id:'perch',   name:'Perch',   lvl:5, sec:5, xp:18, in:{},out:{perch:1}},
    {id:'trout',   name:'Trout',   lvl:15,sec:6, xp:38, in:{},out:{trout:1}},
    {id:'eel',     name:'Eel',     lvl:25,sec:7, xp:60, in:{},out:{eel:1}},
    {id:'pike',    name:'Pike',    lvl:40,sec:8, xp:85, in:{},out:{pike:1}},
    {id:'salmon',  name:'Salmon',  lvl:55,sec:9, xp:115,in:{},out:{salmon:1}},
    {id:'sturgeon',name:'Sturgeon',lvl:75,sec:10,xp:155,in:{},out:{sturgeon:1}}]},
  {id:'mining', name:'Mining', place:'cave', requires:'pickaxe', actions:[
    {id:'coal', name:'Coal',     lvl:1, sec:4,xp:13, in:{},out:{coal:1}},
    {id:'ironOre', name:'Iron ore', lvl:3, sec:5,xp:19,in:{},out:{ironOre:1}},
    {id:'ironVein', name:'Rich iron vein',  lvl:10,sec:9,xp:42,in:{},out:{ironOre:3}},
    {id:'silverOre',name:'Silver ore',lvl:25,sec:7,xp:62,in:{},out:{silverOre:1}},
    {id:'goldOre',name:'Gold ore',lvl:45,sec:9,xp:100,in:{},out:{goldOre:1}},
    {id:'moonstone',name:'Moonstone',lvl:65,sec:11,xp:155,in:{},out:{moonstone:1}}]},
  {id:'smithing', name:'Smithing', place:'forge', actions:[
    {id:'ironBar',name:'Smelt iron bar',lvl:1, sec:5, xp:22,in:{ironOre:2,coal:1},out:{ironBar:1}},
    {id:'meltScrap',name:'Melt scrap iron',lvl:1, sec:5, xp:18,in:{scrapIron:3},out:{ironBar:1}},
    {id:'pan', name:'Iron pan',               lvl:2, sec:10,xp:48,in:{ironBar:2},out:{pan:1}},
    {id:'ironAxe', name:'Iron axe',           lvl:3, sec:12,xp:64,in:{ironBar:2,wood:1},out:{ironAxe:1}},
    {id:'ironPickaxe', name:'Iron pickaxe',lvl:5, sec:12,xp:83,in:{ironBar:3,wood:1},out:{ironPickaxe:1}},
    {id:'ironBucket',  name:'Iron bucket',     lvl:6, sec:12,xp:95,in:{ironBar:3},out:{ironBucket:1}},
    {id:'ironRod',  name:'Iron fishing rod',     lvl:7, sec:12,xp:105,in:{ironBar:3,wood:1},out:{ironRod:1}},
    {id:'ironKettle',  name:'Iron kettle',     lvl:8, sec:15,xp:128,in:{ironBar:5},out:{ironKettle:1}},
    {id:'sword', name:'Sword',            lvl:12,sec:14,xp:144,in:{ironBar:4,wood:1},out:{sword:1}},
    {id:'ironArmour',name:'Iron armour',lvl:14,sec:16,xp:168,in:{ironBar:5},out:{ironArmour:1}},
    {id:'oakStaff',name:'Oak staff',lvl:12,sec:15,xp:160,in:{oakLogs:3,ironBar:1},out:{oakStaff:1}},
    {id:'steelBar',name:'Forge steel bar',lvl:20,sec:8,xp:88,in:{ironBar:2,coal:3},out:{steelBar:1}},
    {id:'silverBar',name:'Smelt silver bar',lvl:25,sec:8,xp:96,in:{silverOre:2,coal:1},out:{silverBar:1}},
    {id:'silverRing',name:'Silver ring',lvl:28,sec:10,xp:135,in:{silverBar:2},out:{silverRing:1}},
    {id:'steelAxe',name:'Steel axe',lvl:30,sec:15,xp:220,in:{steelBar:4,wood:2},out:{steelAxe:1}},
    {id:'steelPickaxe',name:'Steel pickaxe',lvl:33,sec:15,xp:240,in:{steelBar:5,wood:2},out:{steelPickaxe:1}},
    {id:'steelRod',name:'Steel fishing rod',lvl:35,sec:15,xp:250,in:{steelBar:5,wood:2},out:{steelRod:1}},
    {id:'steelPan',name:'Steel pan',lvl:36,sec:15,xp:260,in:{steelBar:6},out:{steelPan:1}},
    {id:'steelSword',name:'Steel sword',lvl:38,sec:16,xp:260,in:{steelBar:3,wood:1},out:{steelSword:1}},
    {id:'steelKettle',name:'Steel kettle',lvl:40,sec:18,xp:280,in:{steelBar:8},out:{steelKettle:1}},
    {id:'silverStaff',name:'Silver staff',lvl:40,sec:16,xp:270,in:{chestnutLogs:3,silverBar:3},out:{silverStaff:1}},
    {id:'steelArmour',name:'Steel armour',lvl:42,sec:18,xp:290,in:{steelBar:5},out:{steelArmour:1}},
    {id:'goldBar',name:'Smelt gold bar',lvl:45,sec:10,xp:145,in:{goldOre:2,coal:1},out:{goldBar:1}},
    {id:'goldRing',name:'Gold ring',lvl:48,sec:12,xp:190,in:{goldBar:1},out:{goldRing:1}},
    {id:'silversteelSword',name:'Silversteel sword',lvl:52,sec:16,xp:265,in:{steelBar:3,silverBar:3,wood:1},out:{silversteelSword:1}},
    {id:'yewStaff',name:'Yew staff',lvl:53,sec:16,xp:268,in:{yewLogs:4,silverBar:4},out:{yewStaff:1}},
    {id:'silversteelArmour',name:'Silversteel armour',lvl:55,sec:18,xp:305,in:{steelBar:4,silverBar:4},out:{silversteelArmour:1}},
    {id:'amulet',name:'Moonstone amulet',lvl:65,sec:16,xp:300,in:{moonstone:1,goldBar:1},out:{amulet:1}},
    {id:'moonstoneBlade',name:'Moonstone blade',lvl:70,sec:18,xp:350,in:{moonstone:2,steelBar:3,wood:1},out:{moonstoneBlade:1}},
    {id:'moonstoneStaff',name:'Moonstone staff',lvl:72,sec:18,xp:360,in:{ancientLogs:4,moonstone:2,goldBar:1},out:{moonstoneStaff:1}},
    {id:'moonstoneArmour',name:'Moonstone armour',lvl:75,sec:20,xp:400,in:{moonstone:3,steelBar:4},out:{moonstoneArmour:1}}]},
  {id:'brewing', name:'Brewing', place:'kettle', requires:'kettle', actions:[
    {id:'fetchWater',name:'Fetch water',lvl:1, sec:4, xp:4,place:'well',requires:'bucket',in:{},out:{water:1}},   // how much depends on your bucket
    {id:'berryBeer',name:'Berry beer',      lvl:1, sec:6, xp:22,in:{water:1,berries:3,wood:1},out:{berryBeer:1}},
    {id:'strongBeer',name:'Strong berry beer',lvl:5, sec:8, xp:42,in:{water:2,berries:6,wood:2},out:{strongBeer:1}},
    {id:'herbalBeer',name:'Herbal beer',     lvl:10,sec:10,xp:70,in:{water:2,berries:3,herbs:2,wood:2},out:{herbalBeer:1}},
    {id:'wine',name:'Wine in the old barrel',lvl:15,sec:20,xp:152,requires:'barrel',in:{grapes:5},out:{wine:1}},
    {id:'cider',name:'Apple cider',lvl:25,sec:12,xp:200,in:{water:2,apples:4,wood:2},out:{cider:1}},
    {id:'port',name:'Village port', lvl:35,sec:25,xp:380,requires:'barrel',in:{grapes:6,herbs:2},out:{port:1}},
    {id:'mead',name:'Mead',lvl:50,sec:14,xp:255,in:{water:2,honey:3,wood:2},out:{mead:1}},
    {id:'goldenAle',name:'Golden ale',lvl:65,sec:16,xp:360,in:{water:3,saffron:1,apples:2,herbs:1,wood:2},out:{goldenAle:1}}]},
  {id:'cooking', name:'Cooking', place:'kitchen', requires:'pan', actions:[
    {id:'roastedMushrooms',name:'Roasted mushrooms',lvl:1, sec:5,xp:22,in:{mushrooms:2,wood:1},out:{roastedMushrooms:2}},
    {id:'mushroomSoup',name:'Mushroom soup',         lvl:5, sec:8,xp:42,in:{mushrooms:4,wood:1},out:{mushroomSoup:2}},
    {id:'grilledPerch',name:'Grilled perch',lvl:8,sec:9,xp:58,in:{perch:3,wood:1},out:{grilledPerch:2}},
    {id:'herbSoup',name:'Herb soup',            lvl:10,sec:9,xp:70,in:{mushrooms:3,herbs:2,wood:1},out:{herbSoup:2}},
    {id:'fishSoup',name:'Fish soup',lvl:18,sec:11,xp:135,in:{trout:2,roach:2,herbs:1,wood:1},out:{fishSoup:2}},
    {id:'applePie',name:'Apple pie',             lvl:25,sec:12,xp:200,in:{apples:3,herbs:1,wood:1},out:{applePie:2}},
    {id:'smokedEel',name:'Smoked eel',lvl:30,sec:13,xp:245,in:{eel:3,wood:2},out:{smokedEel:2}},
    {id:'truffleDish',name:'Truffle dish',         lvl:35,sec:14,xp:300,in:{truffles:2,mushrooms:2,wood:1},out:{truffleDish:2}},
    {id:'bakedPike',name:'Baked pike',lvl:42,sec:14,xp:315,in:{pike:2,herbs:2,wood:1},out:{bakedPike:2}},
    {id:'honeyCake',name:'Honey cake',lvl:50,sec:15,xp:340,in:{honey:2,apples:2,wood:1},out:{honeyCake:2}},
    {id:'honeySalmon',name:'Honey salmon',lvl:58,sec:15,xp:385,in:{salmon:2,honey:1,wood:1},out:{honeySalmon:2}},
    {id:'saffronStew',name:'Saffron stew',lvl:65,sec:16,xp:440,in:{saffron:1,truffles:1,mushrooms:2,wood:1},out:{saffronStew:2}},
    {id:'sturgeonFeast',name:'Sturgeon feast',lvl:78,sec:18,xp:560,in:{sturgeon:2,saffron:1,wood:2},out:{sturgeonFeast:2}},
    {id:'beefStew',name:'Beef stew',lvl:15,sec:14,xp:128,in:{},out:{},later:'Coming with the farm'}]},
  {id:'combat', name:'Combat', place:'cave', trains:true, actions:[       // gold = what a monster has on it. What it leaves behind goes to the hide rack
    {id:'caveRats',    name:'Cave rats',    lvl:1, sec:6, xp:20, gold:2, in:{},out:{smallHide:1}},
    {id:'bats',        name:'Bats',         lvl:5, sec:7, xp:31, gold:3, in:{},out:{smallHide:1}},
    {id:'giantSpiders',name:'Giant spiders',lvl:10,sec:8, xp:48, gold:5, in:{},out:{spiderSilk:1}},
    {id:'goblins',     name:'Goblins',      lvl:20,sec:10,xp:88, gold:9, in:{},out:{thickHide:1}},
    {id:'wolves',      name:'Wolves',       lvl:30,sec:11,xp:125,gold:14,in:{},out:{thickHide:1}},
    {id:'caveTrolls',  name:'Cave trolls',  lvl:45,sec:12,xp:170,gold:22,in:{},out:{trollHide:1}},
    {id:'wraiths',     name:'Wraiths',      lvl:60,sec:13,xp:215,gold:32,in:{},out:{shadowCloth:1}},
    {id:'dragonWhelps',name:'Dragon whelps',lvl:75,sec:14,xp:272,gold:45,in:{},out:{dragonHide:1}}]},
  {id:'magic', name:'Magic', place:'clearing', trains:true, actions:[      // trains: you can always go on, also when the store is full
    {id:'spark',       name:'Spark',        lvl:1, sec:6, xp:20, in:{},out:{faintEssence:1}},
    {id:'candlelight', name:'Candlelight',  lvl:5, sec:7, xp:31, in:{},out:{faintEssence:1}},
    {id:'frost',       name:'Frost',        lvl:10,sec:8, xp:48, in:{},out:{brightEssence:1}},
    {id:'healingLight',name:'Healing light',lvl:20,sec:10,xp:88, in:{},out:{brightEssence:1}},
    {id:'lightning',   name:'Lightning',    lvl:30,sec:11,xp:125,in:{},out:{deepEssence:1}},
    {id:'stoneSkin',   name:'Stone skin',   lvl:45,sec:12,xp:170,in:{},out:{deepEssence:1}},
    {id:'storm',       name:'Storm',        lvl:60,sec:13,xp:215,in:{},out:{starEssence:1}},
    {id:'starfall',    name:'Starfall',     lvl:75,sec:14,xp:272,in:{},out:{starEssence:1}}]}
];
// WEAR: what your character can wear, the weakest first. lvl = the level you need in that skill. gold:.05 = 5% more gold from an expedition
// A sword and armour are for combat, a staff and a robe for magic. They do not go together. cost = what the grocer asks for it
const SLOTS = {weapon:'Weapon',armour:'Armour or robe',jewel:'Jewel'};
const PLAIN_WEAR = {
  sword:           {slot:'weapon',skill:'combat',lvl:1, power:2},
  steelSword:      {slot:'weapon',skill:'combat',lvl:20,power:5},
  silversteelSword:{slot:'weapon',skill:'combat',lvl:40,power:7},
  moonstoneBlade:  {slot:'weapon',skill:'combat',lvl:65,power:10},
  oakStaff:        {slot:'weapon',skill:'magic',lvl:1, power:2},
  silverStaff:     {slot:'weapon',skill:'magic',lvl:20,power:5},
  yewStaff:        {slot:'weapon',skill:'magic',lvl:40,power:7},
  moonstoneStaff:  {slot:'weapon',skill:'magic',lvl:65,power:10},
  ironArmour:       {slot:'armour',skill:'combat',lvl:5, health:10},
  steelArmour:      {slot:'armour',skill:'combat',lvl:20,health:25},
  silversteelArmour:{slot:'armour',skill:'combat',lvl:40,health:35},
  moonstoneArmour:  {slot:'armour',skill:'combat',lvl:65,health:50},
  linenRobe:        {slot:'armour',skill:'magic',lvl:5, health:5, cost:150},
  silverRobe:       {slot:'armour',skill:'magic',lvl:20,health:12,cost:1500},
  warmRobe:         {slot:'armour',skill:'magic',lvl:40,health:17,cost:6000},
  moonstoneRobe:    {slot:'armour',skill:'magic',lvl:65,health:25,cost:20000},
  silverRing:{slot:'jewel',lvl:1,gold:.05},
  goldRing:  {slot:'jewel',lvl:1,gold:.1},
  amulet:    {slot:'jewel',lvl:1,gold:.15}
};
// QUALITY: what the smith makes for you to wear sometimes turns out better. chance = at the level of the recipe, perLevel = more for every level above it
// power and gold come on top, health:.1 = 10% more, price = times the normal price. A masterwork is never better than the plain one of the next metal
const QUALITY = {
  Fine:  {name:'Fine',      rarity:'rare', chance:.05, perLevel:.002, power:1,health:.1, gold:.02,price:1.5},
  Master:{name:'Masterwork',rarity:'super',chance:.002,perLevel:.0002,power:2,health:.25,gold:.05,price:3},
  Legend:{name:'Legendary', rarity:'legendary',cave:true,power:4,health:.6,gold:.1,price:10}
};
// RARITY: how special a piece is, from the first to the last. The smith makes the first three. A legendary only lies in the cave
const RARITY = {
  basic:    {name:'Basic',     color:'#cdbba6'},
  rare:     {name:'Rare',      color:'#6fb6ef'},
  super:    {name:'Super rare',color:'#c79bff'},
  legendary:{name:'Legendary', color:'#ffb640'}
};
// LEGENDS: every kind has one legend, with its own name and something extra that only works while you wear it
const LEGENDS = {
  sword:['Ratcleaver',{speed:{combat:.05}}], steelSword:['The Last Round',{caveGold:.1}], silversteelSword:['Wolfsbane',{partyPower:.05}], moonstoneBlade:['Moonrender',{partyPower:.1}],
  oakStaff:['Old Root',{speed:{magic:.05}}], silverStaff:['Whisperwood',{finds:.15}], yewStaff:['Stormcaller',{partyPower:.05}], moonstoneStaff:['Star of the Deep',{partyPower:.1}],
  ironArmour:['The Barrel Coat',{partyHealth:.05}], steelArmour:['Gatekeeper',{partyHealth:.05}], silversteelArmour:['Hide of the Pack',{partyHealth:.08}], moonstoneArmour:['Nightwall',{partyHealth:.12}],
  linenRobe:["The Brewer's Robe",{speed:{brewing:.1}}], silverRobe:['Mistweave',{xp:.03}], warmRobe:['Emberwrap',{partyHealth:.08}], moonstoneRobe:['Robe of a Thousand Nights',{xp:.06}],
  silverRing:['Lucky Penny',{price:.05}], goldRing:['Ring of the Full House',{guests:.1}], amulet:['Heart of the Mountain',{xp:.05}]
};
const WEAR = {};                          // with the better ones in it: sword, swordFine, swordMaster, steelSword and so on. of = the plain one
for(const k in PLAIN_WEAR){
  const w = WEAR[k] = PLAIN_WEAR[k];
  for(const q in QUALITY){
    const {name,rarity,power,health,gold,price} = QUALITY[q], it = ITEMS[k], legend = q==='Legend'&&LEGENDS[k];
    WEAR[k+q] = {...w,...(w.power&&{power:w.power+power}),...(w.health&&{health:Math.round(w.health*(1+health))}),...(w.gold&&{gold:+(w.gold+gold).toFixed(2)}),rarity,...(legend&&{gives:legend[1]}),...(w.cost&&{cost:0,found:true})};
    ITEMS[k+q] = {name:legend?legend[0]:name+' '+it.name.toLowerCase(),icon:it.icon,adventurerPrice:Math.round((it.adventurerPrice||w.cost/10)*price),of:k,quality:q};
  }
}
const WEAPON_SPEED = .02;                 // every point of power on your sword makes your own fights this much faster, and a staff your spells
const MY_POWER = l=>2+l/5;                // on an expedition, by your level in combat or magic, without what you wear
const MY_HEALTH = {combat:l=>20+l,magic:l=>20+l/2}, MY_HEAL = {combat:()=>0,magic:l=>1+l/12};       // heal = health the party gets back after every floor
const floorXp = floor=>Math.round((5+3*floor)*(1+(floor-1)/2));         // combat or magic xp for every floor you clear yourself
// RUBBISH: what you sometimes pull out of the water instead of a fish. Less often with every fishing level.
const RUBBISH_CHANCE = {start:.25,perLevel:.0025,min:.05};
const RUBBISH = [
  {out:{firewood:2}, text:'You pull up driftwood. It goes on the woodpile.'},
  {out:{scrapIron:1},text:'You pull up scrap iron. The smith can melt it.'},
  {out:{oldBoot:1},  text:'You pull up an old boot. The grocer still pays something for it.'}
];
const HEARTH_COST = [75,400];          // cost per upgrade; each one gives +1 drink per brew, for kettle and barrel
// Nothing breaks. You need every tool only once, and the smith makes a better one. Glasses are the exception: more glasses serve more guests.
const SHOP = {                 // what the grocer sells
  kettle:{name:'Old kettle',price:40,text:'For brewing beer and cider.'},
  glass: {name:'Old glass',  price:10,text:'Every guest with a drink needs a clean one.'},
  smallBucket:{name:'Small bucket',price:10, water:2,text:'Carries 2 water from the well.'},
  bigBucket:{name:'Big bucket',price:120,water:4,text:'Carries 4 water from the well.'},
  oldPan:  {name:'Old pan',price:90,text:'For cooking.',unlock:'brewing'},
  barrel:  {name:'Old barrel',   price:300,text:'For wine and port.',unlock:'brewing'},
  axe:  {name:'Old axe',price:25,text:'For chopping trees. Firewood needs no axe.'},
  pickaxe:  {name:'Old pickaxe',price:40,text:'For mining in the cave.',unlock:'mining'},
  rod:  {name:'Old fishing rod',price:35,text:'For fishing in the pond.',unlock:'fishing'}
};
const GEAR = {...SHOP,         // everything you work with: from the shop and from the smith. fast:.25 = 25% faster
  pan:       {name:'Iron pan',           fast:.25,text:'25% faster cooking'},
  ironAxe:   {name:'Iron axe',           fast:.25,text:'25% faster chopping of trees'},
  ironPickaxe:  {name:'Iron pickaxe',fast:.25,text:'25% faster mining'},
  ironRod:   {name:'Iron fishing rod',   fast:.25,text:'25% faster fishing'},
  ironKettle:{name:'Iron kettle',     fast:.25,text:'25% faster brewing of beer, cider and mead'},
  ironBucket:{name:'Iron bucket',     water:8,text:'Carries 8 water from the well'},
  steelPan:    {name:'Steel pan',    fast:.5,text:'50% faster cooking'},
  steelAxe:    {name:'Steel axe',    fast:.5,text:'50% faster chopping of trees'},
  steelPickaxe:{name:'Steel pickaxe',fast:.5,text:'50% faster mining'},
  steelRod:    {name:'Steel fishing rod',fast:.5,text:'50% faster fishing'},
  steelKettle: {name:'Steel kettle', fast:.5,text:'50% faster brewing of beer, cider and mead'}
};
// REPUTATION = the level you get from all your xp together. More reputation: more guests and better adventurers.
const guestSec = rep=>Math.max(3,12-rep*.2);     // seconds between guests: 12 at the start, 3 from reputation 45
// BURN: how much wood one log counts for in a recipe. What is left of the fire is for the next time
const BURN = {firewood:1,birchLogs:1.25,pineLogs:1.5,oakLogs:1.75,walnutLogs:2,chestnutLogs:2.5,yewLogs:3,ancientLogs:4};
// STORES: every kind of item has its own store, which holds a total for all its items together. Each one is upgraded on its own.
const STORES = {
  wood:   {name:'Wood shed',  items:['firewood','birchLogs','pineLogs','oakLogs','walnutLogs','chestnutLogs','yewLogs','ancientLogs']},
  pantry: {name:'Pantry',     items:['berries','mushrooms','herbs','grapes','apples','truffles','honey','saffron']},
  fish:   {name:'Fish crate', items:['roach','perch','trout','eel','pike','salmon','sturgeon','oldBoot']},
  forge:  {name:'Forge store',items:['coal','ironOre','scrapIron','silverOre','goldOre','moonstone','ironBar','steelBar','silverBar','goldBar']},
  weapons:{name:'Weapon rack',items:Object.keys(WEAR)},
  hides:  {name:'Hide rack',  items:['smallHide','spiderSilk','thickHide','trollHide','shadowCloth','dragonHide']},
  essence:{name:'Essence jars',items:['faintEssence','brightEssence','deepEssence','starEssence']},
  basin:  {name:'Water basin',items:['water']},
  cellar: {name:'Beer cellar',items:['berryBeer','strongBeer','herbalBeer','wine','cider','port','mead','goldenAle']},
  kitchen:{name:'Kitchen shelf',items:['roastedMushrooms','mushroomSoup','herbSoup','applePie','truffleDish','honeyCake','saffronStew','grilledPerch','fishSoup','smokedEel','bakedPike','honeySalmon','sturgeonFeast']},
  rack:   {name:'Glass rack', items:[],sizes:[{max:2},{max:4,cost:40},{max:6,cost:150},{max:8,cost:600},{max:12,cost:3000}]}   // for glasses
};
// Small steps first, bigger ones later. The same for every store without its own sizes.
const STORE_SIZE = [{max:50},{max:75,cost:40},{max:125,cost:100},{max:200,cost:250},{max:350,cost:700},{max:600,cost:2000},{max:1000,cost:6000},{max:2000,cost:15000},{max:4000,cost:35000}];
// What the tavern gets when you have done this many store upgrades in total
const TAVERN_EXTRAS = [
  {from:3, id:'lanterns',text:'Two lanterns now light the door of your tavern.'},
  {from:8, id:'flowers', text:'There are flowers under the windows of your tavern.'},
  {from:15,id:'flags',   text:'Colourful flags hang along the roof of your tavern.'},
  {from:25,id:'vane',    text:'A golden rooster shines on the roof of your tavern.'}
];
// WATER: beer needs it, and every used glass is rinsed with it.
const RINSE_WATER = 1;
// EXPEDITION: an adventurer comes by for a favourite drink when your reputation is high enough, and may stay at the bar. You only pay the wage.
// power = less damage per floor, health = how long they last, ore / gold = extra loot, heal = health back per floor
const TEST = new URLSearchParams(location.search).has('test');   // index.html?test = separate save with everything open
const PARTY_SIZE = 3;            // adventurers per expedition
const HERO_EVERY = 4;            // every so many drinks sold, an adventurer stays. The first one of each kind stays right away
const MAX_WAITING = 3;           // how many of each kind wait at the bar
// DUNGEONS: where a party can go. from, to = the floors of the cave. sec = for every floor. hero = the adventurer level you need
// xp = adventurer xp for every floor. loot = times as much ore, gold = part of the gold. kills = monsters on every floor. odds = one in so many monsters leaves it behind. tiers = how good the metal is you find
const DUNGEONS = {
  tunnels:{name:'The rat tunnels',  from:1, to:5, sec:120, hero:1, xp:30,  loot:2, gold:1,  tiers:[0],  kills:6,  odds:{basic:40,rare:200,super:2000,legendary:25000},text:'Dark, narrow and full of teeth. A good place to learn.'},
  halls:  {name:'The goblin halls', from:6, to:15,sec:270, hero:8, xp:110, loot:4, gold:.6, tiers:[0,1],kills:18, odds:{basic:100,rare:250,super:1500,legendary:15000},text:'Torches, drums and a king who does not like visitors.'},
  crypt:  {name:'The sunken crypt', from:16,to:30,sec:720, hero:20,xp:480, loot:8, gold:.5, tiers:[1,2],kills:50, odds:{basic:300,rare:500,super:2000,legendary:12000},text:'Nobody down here is really asleep.'},
  deep:   {name:"The dragon's deep",from:31,to:45,sec:1920,hero:35,xp:1900,loot:15,gold:.4,tiers:[2,3],kills:130,odds:{basic:800,rare:800,super:2500,legendary:10000},text:'It is warm down there. That is not a good sign.'}
};
// THE LEGEND TRAIL: every monster you fight yourself brings you closer. After this many times the normal luck the trail is full, and the next chest holds a legend
const TRAIL_SURE = 2;
const placeSec = id=>DUNGEONS[id].sec/(TEST?60:1);
const placeOf = floor=>Object.keys(DUNGEONS).find(id=>floor<=DUNGEONS[id].to)||'deep';
const FINISH_XP = .5;            // when you clear the last floor: this part of all the xp of that place on top
// DANGER: you can lose. When the health of the party runs out, everything in the bag is gone and you have to recover before you can go again. What you wear is safe
const AMBUSH = .12, AMBUSH_HIT = 2;      // chance on every floor of an ambush: then your power does not help, and they hit this many times as hard
const SCRATCH = .15;             // you never get away with less than this part of the damage, however strong you are
const RETREAT = {0:'Never turn back',.25:'Home at 25% health',.5:'Home at 50% health'};       // what you tell the party before they go
const WOUND_PART = .25, WOUND_MIN = 300;           // how long you recover: part of the whole trip, and at least so many seconds
const GEAR_KINDS = [['sword','steelSword','silversteelSword','moonstoneBlade'],['oakStaff','silverStaff','yewStaff','moonstoneStaff'],['ironArmour','steelArmour','silversteelArmour','moonstoneArmour'],['linenRobe','silverRobe','warmRobe','moonstoneRobe'],['silverRing','goldRing','amulet']];
// ADVENTURER LEVEL: you only earn it by going along. Every level gives a point for one of these
const heroNeed = l=>Math.round(12*(l-1)**2.6);      // all the xp together for a level
const TRAITS = {
  might: {name:'Might', each:.5, text:n=>`+${n*.5} power`},
  vigour:{name:'Vigour',each:3,  text:n=>`+${n*3} health`},
  luck:  {name:'Luck',  each:.02,text:n=>`${Math.round(n*2)}% more chance of something rare`}
};
const RESET_COST = 50;           // gold for every level, to spend your points again
const HERO_GROWTH = .01, HERO_MAX = 1.3;   // 1% stronger for every reputation above what they ask, up to 30%
const HEROES = {
  drifter: {name:'Drifter', drink:'berryBeer', reputation:5, wage:20, color:'#4f7a8a',power:3, health:20,text:'No fighter, but always thirsty.'},
  miner:   {name:'Miner',   drink:'strongBeer',reputation:15,wage:40, color:'#d3913d',power:4, health:28,ore:.5,can:'ore',text:'Finds 50% more coal and ore, and always knows what to do with a rich vein.'},
  healer:  {name:'Healer',  drink:'herbalBeer',reputation:18,wage:50, color:'#7fae62',power:3, health:26,heal:4,text:'Heals the party by 4 after every floor.'},
  thief:   {name:'Thief',   drink:'wine',      reputation:24,wage:120,color:'#8d5aa8',power:6, health:30,gold:.5,text:'Brings back 50% more gold.'},
  knight:  {name:'Knight',  drink:'cider',     reputation:32,wage:250,color:'#b9b3c4',power:12,health:60,text:'Strong and hard to scare.'},
  champion:{name:'Champion',drink:'port',      reputation:40,wage:600,color:'#c5485e',power:18,health:90,text:'A living legend. Only drinks the best.'}
};
const MONSTERS = [['Cave rats','Bats','Giant spiders','Goblins'],['Goblins','Wolves','Giant spiders','Cave trolls'],['Cave trolls','Wraiths','Wolves','Shadows'],['Dragon whelps','Wraiths','Shadows','Stone giants']];     // every ten floors others
const BOSSES = ['The cave troll','The goblin king','The wraith lord','The old dragon'];      // every 5th floor is a boss with a chest
const deepOf = (list,floor)=>list[Math.min(list.length-1,Math.floor((floor-1)/10))];
const rawDamage = floor=>6+4*floor;
const floorDamage = (floor,power)=>Math.max(2,SCRATCH*rawDamage(floor),rawDamage(floor)-power);
const floorGold = floor=>(3+4*floor+floor*floor/2)*(1+(floor-1)/5);
const floorOre = floor=>1+Math.floor(floor/4);
// CAVE_LOOT: what lies in the cave, and from which floor. Every floor gives one of these, and one more for every 8 floors
const CAVE_LOOT = {coal:1,ironOre:1,silverOre:8,goldOre:14,moonstone:20};
const lootOn = floor=>Object.keys(CAVE_LOOT).filter(k=>floor>=CAVE_LOOT[k]);
const lootTimes = floor=>1+Math.floor(floor/8);
// MEETINGS: after every third floor there is something on the way that asks for a skill. You need the level and have to be there yourself, or bring somebody who can do it.
// loot = what it gives, heal = part of the health the party gets back
const MEET_EVERY = 3, MEET_XP = 5;        // xp for every level it asks
const meetLevel = floor=>Math.min(90,floor*2);
const MEETINGS = {
  ore:  {skill:'mining',  name:'A rich vein of ore',  done:'mined it',loot:f=>Object.fromEntries(lootOn(f).slice(-2).map(k=>[k,2+lootTimes(f)]))},
  runes:{skill:'magic',   name:'A door with runes',   done:'opened it and found a chest',loot:f=>({gold:Math.round(floorGold(f))})},
  tree: {skill:'chopping',name:'A fallen tree',       done:'chopped it up',loot:f=>({[skillOf('chopping').actions.filter(a=>a.lvl<=meetLevel(f)).map(outOf).at(-1)]:5*(1+lootTimes(f))})},
  camp: {skill:'cooking', name:'A dry spot for a camp',done:'cooked something warm',heal:.15}
};
// PACK: what the party can take along, one for everybody. .1 = 10%, heal = extra health back after every floor
const PACK = {
  berryBeer:{power:.05}, strongBeer:{power:.08}, herbalBeer:{heal:1}, wine:{gold:.1}, cider:{power:.12}, port:{gold:.2}, mead:{heal:3}, goldenAle:{power:.2},
  roastedMushrooms:{health:.05}, mushroomSoup:{health:.08}, herbSoup:{health:.11}, applePie:{health:.16}, truffleDish:{health:.2}, honeyCake:{health:.24}, saffronStew:{health:.3},
  grilledPerch:{health:.1}, fishSoup:{health:.14}, smokedEel:{health:.18}, bakedPike:{health:.22}, honeySalmon:{health:.27}, sturgeonFeast:{health:.32}
};
// POWER: what perks, treasures, treats, plans and quests give. .1 = 10%. Everything adds up, see power() in engine.js. The text is made from it.
//   per skill (or all): speed, yield (more from gathering), save (chance to keep the ingredients), double (chance of double), wood (less wood per recipe)
//   for everything: price, guests, xp, finds, heroes, caveGold, partyPower, partyHealth, seat
// STARS: make a recipe often and it earns stars. Each star makes that recipe faster, and two of them give something extra.
const STARS = [25,100,250,500,1000];     // how many times you have to make it
const STAR_SPEED = .04, STAR_SAVE = {from:3,chance:.1}, STAR_DOUBLE = {from:5,chance:.1};      // what you gather has no ingredients: there 3 stars also give double
// PERKS: a skill helps the other skills at these levels
const PERKS = {
  chopping:[[20,'Dry logs',{wood:{brewing:1}}],[40,'A steady fire',{speed:{cooking:.1}}],[60,'Charcoal',{speed:{smithing:.1}}],[80,'A warm hall',{guests:.1}],[99,'Friend of the forest',{xp:.1}]],
  foraging:[[20,'Fresh from the bush',{save:{brewing:.1}}],[40,'Kitchen herbs',{save:{cooking:.1}}],[60,'A sharp eye',{finds:.25}],[80,'Rare spices',{price:.1}],[99,'Nothing goes unseen',{finds:.5}]],
  fishing:[[20,'Quiet hands',{finds:.1}],[40,'Fresh from the water',{save:{cooking:.1}}],[60,'Up before the sun',{speed:{chopping:.1,foraging:.1}}],[80,'Fish on the menu',{guests:.1}],[99,'Master angler',{price:.1}]],
  mining:[[20,'Clean ore',{save:{smithing:.1}}],[40,'Knows the tunnels',{caveGold:.2}],[60,'Whetstones',{speed:{chopping:.1,foraging:.1}}],[80,'Gold fever',{caveGold:.25}],[99,'Heart of the mountain',{speed:{all:.1}}]],
  smithing:[[20,'Sharp edges',{speed:{chopping:.1,mining:.1}}],[40,'Proper armour',{partyHealth:.2}],[60,'Copper pipes',{speed:{brewing:.1}}],[80,'Fine blades',{partyPower:.2}],[99,'Master smith',{speed:{all:.1}}]],
  brewing:[[20,'A good name',{price:.05}],[40,'Word gets around',{heroes:.5}],[60,'Refreshed',{speed:{foraging:.1,mining:.1,fishing:.1}}],[80,'Famous beer',{guests:.1}],[99,'Master brewer',{price:.15}]],
  cooking:[[20,'Packed lunch',{partyHealth:.15}],[40,'A full stomach',{yield:{chopping:.1,foraging:.1,mining:.1,fishing:.1}}],[60,'Hearty meals',{partyPower:.15}],[80,'A table for two',{price:.1}],[99,'Master chef',{double:{all:.1}}]],
  combat:[[20,'Thick skin',{partyHealth:.1}],[40,'Stories at the bar',{guests:.1}],[60,'Knows where to look',{caveGold:.2}],[80,'Living legend',{heroes:.25}],[99,'Master fighter',{speed:{all:.1}}]],
  magic:[[20,'Warm hands',{save:{brewing:.05,cooking:.05}}],[40,'Shielding words',{partyHealth:.1}],[60,'Enchanted hearth',{speed:{brewing:.1,cooking:.1}}],[80,'Words of power',{partyPower:.15}],[99,'Archmage',{xp:.1}]]
};
// TREASURES: a small chance while you work. after = how many seconds of that work it takes on average, and it is certain after three times that.
// skill + lvl: the action must be this level or higher. floor: that floor of the cave or deeper, after counts floors. guest: after counts guests.
const FINDS = {
  oldCoin:  {name:'Old coin',         where:{action:'fetchWater'},after:300,   story:'It shines at the bottom of your bucket. Somebody once made a wish here.',power:{xp:.03}},
  owlFeather:{name:'Owl feather',     where:{skill:'chopping',lvl:1},after:2400,story:'Soft, silent and longer than your hand.',power:{speed:{chopping:.05}}},
  clover:   {name:'Four-leaf clover', where:{skill:'foraging',lvl:1},after:2400,story:'You almost stepped on it.',power:{finds:.1}},
  fossil:   {name:'Fossil',           where:{skill:'mining',lvl:1},after:2400,  story:'A small creature, asleep in the stone for a very long time.',power:{yield:{mining:.1}}},
  message:  {name:'Message in a bottle',where:{skill:'fishing',lvl:1},after:2400,story:'"Save me a seat at the bar," it says. There is no name on it.',power:{guests:.03}},
  horseshoe:{name:'Old horseshoe',    where:{skill:'smithing',lvl:1},after:1800,story:'It was lying in the ashes of the forge. You nail it above the door.',power:{price:.03}},
  notebook: {name:"Brewer's notebook",where:{skill:'brewing',lvl:5},after:3000, story:'Half the pages are missing, but the other half is very good.',power:{save:{brewing:.05}}},
  spoon:    {name:"Grandmother's spoon",where:{skill:'cooking',lvl:1},after:2400,story:'The handle is worn down by a hundred years of stirring.',power:{speed:{cooking:.05}}},
  lute:     {name:'Forgotten lute',   where:{guest:true},after:1500,             story:'A guest left it under the table and never came back for it.',power:{guests:.05}},
  mapLeft:  {name:'Torn map, left half',where:{skill:'mining',lvl:10},after:9000,story:'Tunnels, drawn by a careful hand. The other half is missing.',power:{}},
  mapRight: {name:'Torn map, right half',where:{floor:8},after:40,               story:'Your party found it on a nail, deep in the cave. The other half is missing.',power:{}},
  lantern:  {name:'Miner\'s lantern', where:{floor:12},after:40,                story:'It was still burning. Nobody has been down there for a hundred years.',power:{caveGold:.15}},
  cat:      {name:'Tavern cat',       where:{skill:'chopping',lvl:15},after:14400,story:'She followed you out of the forest and acts as if she owns the place.',power:{guests:.05}},
  recipe:   {name:'Family recipe',    where:{skill:'foraging',lvl:15},after:14400,story:'Folded up small, in a tin box under a hedge.',power:{save:{cooking:.1}}},
  crystal:  {name:'Singing crystal',  where:{skill:'mining',lvl:25},after:18000, story:'It hums very softly when you work.',power:{xp:.05}},
  goldenHook:{name:'Golden fish hook',where:{skill:'fishing',lvl:25},after:18000,story:'It was still stuck in a very old, very proud pike.',power:{speed:{fishing:.15}}},
  hammer:   {name:"Master's hammer",  where:{skill:'smithing',lvl:20},after:14400,story:'The smith goes quiet when he sees it. "That was my teacher\'s."',power:{speed:{smithing:.15}}},
  goldenTap:{name:'Golden tap',       where:{skill:'brewing',lvl:25},after:18000,story:'It was painted black. Somebody was hiding it.',power:{price:.05}},
  pepperMill:{name:'Silver pepper mill',where:{skill:'cooking',lvl:25},after:18000,story:'It turned up behind the stove. It still works.',power:{double:{cooking:.1}}},
  trollTooth:{name:'Troll tooth',     where:{floor:15},after:40,                story:'As big as a mug. Your party tells the story every night.',power:{partyPower:.1}},
  dragonScale:{name:'Dragon scale',   where:{floor:25},after:30,                story:'It is still warm.',power:{partyHealth:.2}},
  deepCrown:{name:'Crown of the deep king',where:{floor:35},after:15,           story:'Too big for any head you know. You would rather not know whose it was.',power:{partyPower:.1,caveGold:.2}}
};
// MONSTER_LOOT: what a monster rarely leaves behind, from uncommon to very rare. [name, story, power]. You find each one once, just like a treasure
const LOOT_CHANCE = [100,500,2000];       // one in so many fights
const MONSTER_LOOT = {
  caveRats:[['Gnawed coin','There are tiny teeth marks all around the edge.',{price:.01}],['Tail of the rat king','Longer than you are.',{speed:{combat:.03}}],['Crown of crumbs','Very small, very stale, and worn with pride.',{xp:.02}]],
  bats:[['Leather wing','Thin enough to read through.',{speed:{combat:.02}}],['Echo stone','Say something, and it answers a moment later.',{finds:.05}],['Night eye','You see a little better in the dark since you found it.',{speed:{magic:.05}}]],
  giantSpiders:[['Venom gland','Better not on the kitchen table.',{partyPower:.02}],['Silver thread','It does not break, whatever you hang on it.',{save:{smithing:.05}}],['Eye of the weaver','It has seen every corner of the cave.',{finds:.1}]],
  goblins:[['Goblin earring','Not gold. The goblin did not know.',{price:.01}],['Stolen ledger','Somebody wrote down who still has to pay.',{price:.03}],['A very fine hat','Every guest asks where you got it.',{guests:.05}]],
  wolves:[['Wolf fang','You wear it on a string.',{partyPower:.02}],['Winter coat','Warm, heavy and only a little smelly.',{partyHealth:.05}],['Howling horn','Blow it, and somebody brave comes running.',{heroes:.2}]],
  caveTrolls:[['Troll toenail','As hard as a shield, and about as big.',{partyHealth:.02}],['Heart of stone','It beats once a day.',{partyHealth:.05}],['Bridge toll','A sack of old coins. Everybody had to pay.',{caveGold:.1}]],
  wraiths:[['Cold candle','It gives light, but no warmth.',{speed:{magic:.02}}],['Whispering veil','It knows a few very old recipes.',{save:{brewing:.05,cooking:.05}}],['Soul lantern','Something in there is still curious.',{xp:.03}]],
  dragonWhelps:[['Dragon eggshell','Still warm on the inside.',{caveGold:.03}],['Ember that never dies','The smith wants to hold it all day.',{speed:{smithing:.1}}],['Dragon heart','You put it above the fire, and the whole tavern feels braver.',{partyPower:.1,partyHealth:.1}]]
};
for(const {id,sec} of SKILLS.find(s=>s.id==='combat').actions)MONSTER_LOOT[id].forEach(([name,story,power],i)=>{
  FINDS[id+(i+1)] = {name,story,power,where:{action:id},after:LOOT_CHANCE[i]*sec,monster:id,rare:i};
});
const TREASURES = Object.keys(FINDS).filter(f=>!FINDS[f].monster);       // without what the monsters leave behind
const FIND_SURE = 3;                      // certain after this many times the average
const SETS = [{id:'map',name:'The whole map',needs:['mapLeft','mapRight'],power:{caveGold:.25,partyPower:.1}}];     // extra when you have all of these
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
const FULL_XP = .05;                      // part of the xp while your store is full and the grocer's boy takes everything
const PRACTICE_XP = .015;                 // and without him: you keep practising, but there is nowhere to put what you gather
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
// SLOW POT: a second dish that cooks by itself, whatever you are doing. It uses your stock, and waits when something runs out or the shelf is full
const POT_LEVEL = 8;                      // cooking level at which you get it
const POT_SLOW = 5, POT_XP = .5;          // times as slow as cooking it yourself, and part of the normal xp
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
  {id:'builtToLast', name:'Built to last',   text:'Smith 5 iron or steel tools.', max:5,    progress:()=>S.stats.tools,      reward:'Chopping and mining are 10% faster',power:{speed:{chopping:.1,mining:.1}}},
  {id:'freshCatch',  name:'Fresh catch',     text:'Catch 100 fish.',                 max:100,  progress:fishCaught,             power:{yield:{fishing:.25}}},
  {id:'tallTales',   name:'Tall tales',      text:'Send 5 parties into the cave.',   max:5,    progress:()=>S.stats.parties,    reward:'+10% gold from the cave',       power:{caveGold:.1}},
  {id:'monsterHunter',name:'Monster hunter', text:'Win 100 fights yourself, under Combat.',max:100,progress:()=>fightsWon(),power:{partyPower:.05}},
  {id:'practice',    name:'Practice makes perfect',text:'Earn 3 stars with one recipe.',max:3,progress:()=>Math.max(...ACTIONS.map(stars)),power:{save:{brewing:.05,cooking:.05}}},
  {id:'oldWords',    name:'Old words',       text:'Cast 100 spells under Magic.',    max:100,  progress:()=>spellsCast(),       power:{xp:.05}},
  {id:'everyCoin',   name:'Worth every coin',text:'Sell 50 apple ciders.',           max:50,   progress:()=>S.sold.cider||0,    reward:'Guests pay 10% more',           power:{price:.1}},
  {id:'oneMoreChair',name:'One more chair',  text:'Clear floor 15 of the cave.',     max:15,   progress:()=>S.bestFloor,        reward:'A fourth seat in your party',   power:{seat:1}},
  {id:'talkOfTown',  name:'Talk of the town',text:'Earn 25,000 gold in total.',      max:25000,progress:()=>S.stats.earned,     reward:'+10% xp on everything',         power:{xp:.1}},
  {id:'helpingHand', name:'A helping hand',  text:'Finish 5 orders for the village.', max:5,   progress:()=>S.stats.orders,     power:{xp:.05}},
  {id:'greenThumb',  name:'Green thumb',     text:'Harvest 20 plots in your garden.', max:20,  progress:()=>S.stats.harvests,   power:{yield:{foraging:.1}}},
  {id:'homeSweet',   name:'Home sweet home', text:'Put furniture in all 5 spots of your taproom.',max:Object.keys(SPOTS).length,progress:()=>Object.keys(S.room).length,power:{guests:.05}},
  {id:'curious',     name:'Curious things',  text:'Find 5 treasures.',               max:5,    progress:()=>Object.keys(S.finds).length,power:{finds:.25}},
  {id:'steel',       name:'Hard as steel',   text:'Smith a steel axe, pickaxe, pan and kettle.',max:4,progress:()=>['steelAxe','steelPickaxe','steelPan','steelKettle'].filter(k=>S[k]).length,power:{speed:{smithing:.15}}},
  {id:'allRounder',  name:'Jack of all trades',text:'Reach level 40 in 6 skills.',max:6,    progress:()=>skillsAt(40),       power:{xp:.1}},
  {id:'fullHouse',   name:'A full house',    text:'Serve 2,500 drinks and dishes.',  max:2500, progress:guestsServed,           power:{guests:.1}},
  {id:'intoTheDark', name:'Into the dark',   text:'Clear floor 30 of the cave.',     max:30,   progress:()=>S.bestFloor,        power:{partyPower:.15}},
  {id:'sweetAsHoney',name:'Sweet as honey',  text:'Sell 100 meads.',                 max:100,  progress:()=>S.sold.mead||0,     power:{price:.1}},
  {id:'hundredStars',name:'A hundred stars', text:'Earn 100 stars in total.',        max:100,  progress:()=>totalStars(),       power:{speed:{all:.1}}},
  {id:'grandMaster', name:'Master of the house',text:'Reach level 80 in 6 skills.',max:6,   progress:()=>skillsAt(80),       power:{price:.15}},
  {id:'nothingLeft', name:'Nothing left to find',text:'Find every treasure.',        max:TREASURES.length,progress:()=>TREASURES.filter(f=>S.finds[f]).length,power:{xp:.2}}
];
const TOOL_GROUPS = {kettle:['steelKettle','ironKettle','kettle'],barrel:['barrel'],axe:['steelAxe','ironAxe','axe'],pickaxe:['steelPickaxe','ironPickaxe','pickaxe'],pan:['steelPan','pan','oldPan'],rod:['steelRod','ironRod','rod'],bucket:['ironBucket','bigBucket','smallBucket']};  // best one first
// Unlock order: each place only opens once the previous one is open.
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
    open:'Why stay behind the bar?',story:'If guests dare to go into the cave, so do you. You roll up your sleeves and pick up a stick. Fight monsters under Combat, and go along on expeditions for free. The smith can make you a sword and armour, and you put them on under Character.'}
};
const UNLOCK_ORDER = Object.keys(UNLOCKS);
const DOUBLE = {skills:['chopping','foraging','mining','fishing'],from:5,perLevel:1,max:50}; // chance in % of double yield
const CHARACTER_FACTOR = 3;              // character levels cost this many times the xp of a skill level
const ADVENTURER_SEC = 60;             // seconds between adventurers looking for a sword, at the start
const buyerSec = rep=>Math.max(15,ADVENTURER_SEC-rep*.75);      // faster with more reputation: 15 from reputation 60
const GROCER_PAYS = .4;                // part of the normal price, when you sell all your spare weapons at once
const DRINK_SEC = 20;            // how long a guest keeps a glass
const MAX_OFFLINE = 4*3600;      // at most 4 hours of offline progress. Big plans with offline make it longer
const OLD_OFFLINE = 12*3600;     // what it was up to 2.0. An old save still gets this once, for the time it was already away
