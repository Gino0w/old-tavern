/* GAME DATA: items and prices, what you wear, the shop, tools, stores and water */
// price = what a drink or dish sells for. sellPrice = what the grocer gives for the rest.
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
  sword:      {name:'Sword',          icon:['sword','#d9d4e2'],gearPrice:120},
  silverRing: {name:'Silver ring',     icon:['ring','#e4e0ec'],gearPrice:225},
  steelSword: {name:'Steel sword',     icon:['sword','#8fa3bd'],gearPrice:590},
  goldRing:   {name:'Gold ring',       icon:['ring','#ffd27a'],gearPrice:320},
  amulet:     {name:'Moonstone amulet',icon:['amulet','#a9d3e6'],gearPrice:620},
  patchworkCloak: {name:'Patchwork cloak',icon:['cloak','#b08a6a'],gearPrice:40},
  silkCloak:      {name:'Silk cloak',icon:['cloak','#e4e0ec'],gearPrice:205},
  hideCloak:      {name:'Hide cloak',icon:['cloak','#8a5f45'],gearPrice:370},
  trollCloak:     {name:'Troll cloak',icon:['cloak','#6f8a6a'],gearPrice:1050},
  shadowCloak:    {name:'Shadow cloak',icon:['cloak','#6a5a8a'],gearPrice:1800},
  dragonCloak:    {name:'Dragon cloak',icon:['cloak','#c5485e'],gearPrice:1900},
  oakBow:         {name:'Oak bow',icon:['bow','#c79a62'],gearPrice:190},
  chestnutBow:    {name:'Chestnut bow',icon:['bow','#a5603f'],gearPrice:980},
  yewBow:         {name:'Yew bow',icon:['bow','#c5584a'],gearPrice:1840},
  ancientBow:     {name:'Ancient bow',icon:['bow','#6f7a5a'],gearPrice:3130},
  ironArrow:       {name:'Iron arrows',icon:['arrow','#b9b3c4'],sellPrice:1},
  steelArrow:      {name:'Steel arrows',icon:['arrow','#8fa3bd'],sellPrice:2},
  silversteelArrow:{name:'Silversteel arrows',icon:['arrow','#d5e6ef'],sellPrice:3},
  moonstoneArrow:  {name:'Moonstone arrows',icon:['arrow','#8fcbe6'],sellPrice:4},
  ironHelmet:       {name:'Iron helmet',       icon:['helmet','#b9b3c4'],gearPrice:110},
  steelHelmet:      {name:'Steel helmet',      icon:['helmet','#8fa3bd'],gearPrice:360},
  silversteelHelmet:{name:'Silversteel helmet',icon:['helmet','#d5e6ef'],gearPrice:900},
  moonstoneHelmet:  {name:'Moonstone helmet',  icon:['helmet','#8fcbe6'],gearPrice:1150},
  ironArmour:      {name:'Iron armour',      icon:['armour','#b9b3c4'],gearPrice:160},
  steelArmour:     {name:'Steel armour',     icon:['armour','#8fa3bd'],gearPrice:1030},
  silversteelSword:{name:'Silversteel sword',icon:['sword','#d5e6ef'],gearPrice:1370},
  silversteelArmour:{name:'Silversteel armour',icon:['armour','#d5e6ef'],gearPrice:1900},
  moonstoneBlade:  {name:'Moonstone blade',  icon:['sword','#8fcbe6'],gearPrice:1760},
  moonstoneArmour: {name:'Moonstone armour', icon:['armour','#8fcbe6'],gearPrice:2600},
  oakStaff:       {name:'Oak staff',       icon:['staff',['#8f5a3c','#93c265']],gearPrice:125},
  silverStaff:    {name:'Silver staff',    icon:['staff',['#e4e0ec','#d9a7e8']],gearPrice:510},
  yewStaff:       {name:'Yew staff',       icon:['staff',['#c5584a','#ffd27a']],gearPrice:990},
  moonstoneStaff: {name:'Moonstone staff', icon:['staff',['#6f7a5a','#8fcbe6']],gearPrice:1230},
  linenRobe:      {name:'Linen robe',      icon:['robe','#d9c3a5'],gearPrice:115},
  silverRobe:     {name:'Silver robe',     icon:['robe','#b9b3c4'],gearPrice:820},
  warmRobe:       {name:'Warm robe',       icon:['robe','#a14643'],gearPrice:1300},
  moonstoneRobe:  {name:'Moonstone robe',  icon:['robe','#6f9fd0'],gearPrice:1900},
  faintEssence:   {name:'Faint essence',   icon:['essence','#a9b8c4'],sellPrice:4},
  brightEssence:  {name:'Bright essence',  icon:['essence','#ffd27a'],sellPrice:10},
  deepEssence:    {name:'Deep essence',    icon:['essence','#8f8af0'],sellPrice:30},
  starEssence:    {name:'Star essence',    icon:['essence','#e8a7e0'],sellPrice:75},
  smallHide:  {name:'Small hide',     icon:['hide','#b08a6a'],sellPrice:2},
  spiderSilk: {name:'Spider silk',    icon:['silk','#e4e0ec'],sellPrice:5},
  thickHide:  {name:'Thick hide',     icon:['hide','#8a5f45'],sellPrice:14},
  trollHide:  {name:'Troll hide',     icon:['hide','#6f8a6a'],sellPrice:32},
  shadowCloth:{name:'Shadow cloth',   icon:['hide','#6a5a8a'],sellPrice:55},
  dragonHide: {name:'Dragon hide',    icon:['hide','#c5485e'],sellPrice:90},
  water:      {name:'Water',          icon:['drop','#6fb3d9']},
  berryBeer:  {name:'Berry beer',      icon:['mug','#d9566a'], price:15,drink:1},
  strongBeer:   {name:'Strong berry beer',icon:['mug','#93304a'], price:32,drink:1},
  herbalBeer: {name:'Herbal beer',     icon:['mug','#c79a3c'], price:60,drink:1},
  wine:        {name:'Wine',            icon:['wine','#7b2a52'],price:150,drink:1},
  cider:       {name:'Apple cider',      icon:['mug','#e0a83c'], price:210,drink:1},
  port:        {name:'Village port',       icon:['wine','#4d1530'],price:400,drink:1},
  mead:        {name:'Mead',            icon:['mug','#f0c04a'], price:335,drink:1},
  goldenAle:   {name:'Golden ale',      icon:['mug','#ffe08a'], price:400,drink:1},
  roastedMushrooms:  {name:'Roasted mushrooms',icon:['mushroom','#b06b3f'],price:12},
  mushroomSoup:        {name:'Mushroom soup',  icon:['bowl','#d8b48a'], price:22},
  herbSoup: {name:'Herb soup',     icon:['bowl','#8fae5e'], price:40},
  applePie:       {name:'Apple pie',      icon:['applePie','#d99a4e'],price:108},
  truffleDish:     {name:'Truffle dish',  icon:['bowl','#7a5548'], price:125},
  honeyCake:       {name:'Honey cake',    icon:['applePie','#f0aa3e'],price:160},
  saffronStew:     {name:'Saffron stew',  icon:['bowl','#f0c04a'], price:195},
  grilledPerch:    {name:'Grilled perch', icon:['fishDish','#c9a04e'],price:32},
  fishSoup:        {name:'Fish soup',     icon:['bowl','#e8a878'], price:72},
  smokedEel:       {name:'Smoked eel',    icon:['fishDish','#7a5a48'],price:100},
  bakedPike:       {name:'Baked pike',    icon:['fishDish','#8fae5e'],price:130},
  honeySalmon:     {name:'Honey salmon',  icon:['fishDish','#f08a76'],price:185},
  sturgeonFeast:   {name:'Sturgeon feast',icon:['fishDish','#a9b8d4'],price:290}
};
// WEAR: what your character can wear, the weakest first. lvl = the level you need in that skill. gold:.05 = 5% more gold from an expedition
// A bow is for combat too: a bit weaker than a sword, but with more luck in the cave. kind:'bow' = counts apart from the swords, so you keep your best sword and your best bow
// A sword and armour are for combat, a staff and a robe for magic. They do not go together. A helmet goes with both. cost = what the grocer asks for it
const SLOTS = {weapon:'Weapon',helmet:'Helmet',armour:'Armour or robe',cloak:'Cloak',jewel:'Jewel'};
// ARROWS: with a bow on, every fight of your own uses one, the best first, and is this much faster. Without them you just fight on. An expedition uses none
const ARROWS = {moonstoneArrow:.25,silversteelArrow:.2,steelArrow:.15,ironArrow:.1};
const PLAIN_WEAR = {
  sword:           {slot:'weapon',skill:'combat',lvl:1, power:2},
  steelSword:      {slot:'weapon',skill:'combat',lvl:20,power:5},
  silversteelSword:{slot:'weapon',skill:'combat',lvl:40,power:7},
  moonstoneBlade:  {slot:'weapon',skill:'combat',lvl:65,power:10},
  oakBow:          {slot:'weapon',skill:'combat',kind:'bow',lvl:1, power:1,luck:.04},
  chestnutBow:     {slot:'weapon',skill:'combat',kind:'bow',lvl:20,power:4,luck:.07},
  yewBow:          {slot:'weapon',skill:'combat',kind:'bow',lvl:40,power:6,luck:.10},
  ancientBow:      {slot:'weapon',skill:'combat',kind:'bow',lvl:65,power:9,luck:.14},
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
  ironHelmet:       {slot:'helmet',lvl:1,health:6},
  steelHelmet:      {slot:'helmet',lvl:1,health:10},
  silversteelHelmet:{slot:'helmet',lvl:1,health:14},
  moonstoneHelmet:  {slot:'helmet',lvl:1,health:20},
  patchworkCloak:  {slot:'cloak',lvl:1,luck:.02},
  silkCloak:       {slot:'cloak',lvl:1,luck:.04},
  hideCloak:       {slot:'cloak',lvl:1,luck:.06},
  trollCloak:      {slot:'cloak',lvl:1,luck:.08},
  shadowCloak:     {slot:'cloak',lvl:1,luck:.10},
  dragonCloak:     {slot:'cloak',lvl:1,luck:.12},
  silverRing:{slot:'jewel',lvl:1,gold:.05},
  goldRing:  {slot:'jewel',lvl:1,gold:.1},
  amulet:    {slot:'jewel',lvl:1,gold:.15}
};
// QUALITY: what you make to wear (at the smithy or with Crafting) sometimes turns out better. chance = at the level of the recipe, perLevel = more for every level above it
// power, gold and luck come on top, health:.1 = 10% more, price = times the normal price. A masterwork is never better than the plain one of the next metal
const QUALITY = {
  Fine:  {name:'Fine',      rarity:'rare', chance:.05, perLevel:.002, power:1,health:.1, gold:.02,luck:.01,price:1.5},
  Master:{name:'Masterwork',rarity:'super',chance:.002,perLevel:.0002,power:2,health:.25,gold:.05,luck:.02,price:3},
  Legend:{name:'Legendary', rarity:'legendary',cave:true,power:4,health:.6,gold:.1,price:10}
};
// RARITY: how special a piece is, from the first to the last. What you make yourself is one of the first three. A legendary only lies in the cave
const RARITY = {
  basic:    {name:'Basic',     color:'#cdbba6'},
  rare:     {name:'Rare',      color:'#6fb6ef'},
  super:    {name:'Super rare',color:'#c79bff'},
  legendary:{name:'Legendary', color:'#ffb640'}
};
// LEGENDS: every kind but a cloak and a bow has one legend, with its own name and something extra that only works while you wear it
const LEGENDS = {
  sword:['Ratcleaver',{speed:{combat:.05}}], steelSword:['The Last Round',{caveGold:.1}], silversteelSword:['Wolfsbane',{partyPower:.05}], moonstoneBlade:['Moonrender',{partyPower:.1}],
  oakStaff:['Old Root',{speed:{magic:.05}}], silverStaff:['Whisperwood',{finds:.15}], yewStaff:['Stormcaller',{partyPower:.05}], moonstoneStaff:['Star of the Deep',{partyPower:.1}],
  ironArmour:['The Barrel Coat',{partyHealth:.05}], steelArmour:['Gatekeeper',{partyHealth:.05}], silversteelArmour:['Hide of the Pack',{partyHealth:.08}], moonstoneArmour:['Nightwall',{partyHealth:.12}],
  linenRobe:["The Brewer's Robe",{speed:{brewing:.1}}], silverRobe:['Mistweave',{xp:.03}], warmRobe:['Emberwrap',{partyHealth:.08}], moonstoneRobe:['Robe of a Thousand Nights',{xp:.06}],
  ironHelmet:['The Soup Pot',{speed:{cooking:.05}}], steelHelmet:['The Lantern Helm',{speed:{mining:.05}}], silversteelHelmet:['Crown of the Pack',{partyHealth:.05}], moonstoneHelmet:['Crown of the Night',{partyHealth:.08}],
  silverRing:['Lucky Penny',{price:.05}], goldRing:['Ring of the Full House',{price:.08}], amulet:['Heart of the Mountain',{xp:.05}]
};
const WEAR = {};                          // with the better ones in it: sword, swordFine, swordMaster, steelSword and so on. of = the plain one
for(const k in PLAIN_WEAR){
  const w = WEAR[k] = PLAIN_WEAR[k];
  for(const q in QUALITY){
    if(q==='Legend'&&!LEGENDS[k])continue;                // there are no legendary cloaks or bows
    const {name,rarity,power,health,gold,luck,price} = QUALITY[q], it = ITEMS[k], legend = q==='Legend'&&LEGENDS[k];
    WEAR[k+q] = {...w,...(w.power&&{power:w.power+power}),...(w.health&&{health:Math.round(w.health*(1+health))}),...(w.gold&&{gold:+(w.gold+gold).toFixed(2)}),...(w.luck&&{luck:+(w.luck+luck).toFixed(2)}),rarity,...(legend&&{gives:legend[1]}),...(w.cost&&{cost:0})};
    ITEMS[k+q] = {name:legend?legend[0]:name+' '+it.name.toLowerCase(),icon:it.icon,gearPrice:Math.round(it.gearPrice*price),of:k,quality:q};
  }
}
const HEARTH_COST = [75,400];          // cost per upgrade; each one gives +1 drink per brew, for kettle and barrel
// Nothing breaks. You need every tool only once, and every better one costs more.
const SHOP = {                 // what the grocer sells
  kettle:{name:'Old kettle',price:40,text:'For your first beers and cider.'},
  smallBucket:{name:'Small bucket',price:10, water:2,text:'Carries 2 water from the well.'},
  bigBucket:{name:'Big bucket',price:120,water:4,text:'Carries 4 water from the well.'},
  oldPan:  {name:'Old pan',price:90,text:'For your first dishes.',unlock:'brewing'},
  barrel:  {name:'Old barrel',   price:300,text:'For wine.',unlock:'brewing'},
  axe:  {name:'Old axe',price:25,text:'For birch. Firewood needs no axe.'},
  pickaxe:  {name:'Old pickaxe',price:40,text:'For coal and iron ore.',unlock:'mining'},
  basket:  {name:'Old basket',price:25,text:'For mushrooms. Berries need no basket.'},
  rod:  {name:'Old fishing rod',price:35,text:'For roach.',unlock:'fishing'},
  // the better ones. skill and lvl = what you need to be able to use it. You buy them one after the other, see canBuy() in engine.js. fast:.25 = 25% faster
  ironAxe:           {name:'Iron axe',               price:75,    skill:'chopping',lvl:10,fast:.25,text:'For pine. 25% faster chopping of trees'},
  reinforcedAxe:     {name:'Reinforced axe',         price:250,   skill:'chopping',lvl:15,fast:.35,text:'For oak. 35% faster chopping of trees'},
  steelAxe:          {name:'Steel axe',              price:2000,  skill:'chopping',lvl:25,fast:.5, text:'For walnut. 50% faster chopping of trees'},
  silversteelAxe:    {name:'Silversteel axe',        price:12000, skill:'chopping',lvl:40,fast:.55,text:'For chestnut. 55% faster chopping of trees'},
  gildedAxe:         {name:'Gilded axe',             price:45000, skill:'chopping',lvl:55,fast:.6, text:'For yew. 60% faster chopping of trees'},
  moonstoneAxe:      {name:'Moonstone axe',          price:300000,skill:'chopping',lvl:75,fast:.65,text:'For ancient oak. 65% faster chopping of trees'},
  ironPickaxe:       {name:'Iron pickaxe',           price:120,   skill:'mining',  lvl:10,fast:.25,text:'For a rich iron vein. 25% faster mining',unlock:'mining'},
  steelPickaxe:      {name:'Steel pickaxe',          price:3000,  skill:'mining',  lvl:25,fast:.5, text:'For silver ore. 50% faster mining',unlock:'mining'},
  silversteelPickaxe:{name:'Silversteel pickaxe',    price:20000, skill:'mining',  lvl:45,fast:.55,text:'For gold ore. 55% faster mining',unlock:'mining'},
  gildedPickaxe:     {name:'Gilded pickaxe',         price:150000,skill:'mining',  lvl:65,fast:.6, text:'For moonstone. 60% faster mining',unlock:'mining'},
  ironRod:           {name:'Iron fishing rod',       price:60,    skill:'fishing', lvl:5, fast:.25,text:'For perch. 25% faster fishing',unlock:'fishing'},
  reinforcedRod:     {name:'Reinforced fishing rod', price:300,   skill:'fishing', lvl:15,fast:.35,text:'For trout. 35% faster fishing',unlock:'fishing'},
  steelRod:          {name:'Steel fishing rod',      price:2000,  skill:'fishing', lvl:25,fast:.5, text:'For eel. 50% faster fishing',unlock:'fishing'},
  silversteelRod:    {name:'Silversteel fishing rod',price:12000, skill:'fishing', lvl:40,fast:.55,text:'For pike. 55% faster fishing',unlock:'fishing'},
  gildedRod:         {name:'Gilded fishing rod',     price:45000, skill:'fishing', lvl:55,fast:.6, text:'For salmon. 60% faster fishing',unlock:'fishing'},
  moonstoneRod:      {name:'Moonstone fishing rod',  price:300000,skill:'fishing', lvl:75,fast:.65,text:'For sturgeon. 65% faster fishing',unlock:'fishing'},
  sickle:            {name:'Sickle',                 price:75,    skill:'foraging',lvl:10,fast:.05,text:'For herbs. 5% faster foraging, except for berries'},
  grapeShears:       {name:'Grape shears',           price:250,   skill:'foraging',lvl:15,fast:.1, text:'For wild grapes. 10% faster foraging, except for berries'},
  fruitPicker:       {name:'Fruit picker',           price:2000,  skill:'foraging',lvl:25,fast:.15,text:'For wild apples. 15% faster foraging, except for berries'},
  truffleHound:      {name:'Truffle hound',          price:8000,  skill:'foraging',lvl:35,fast:.15,text:'For truffles. 15% faster foraging, except for berries'},
  beeSmoker:         {name:'Bee smoker',             price:35000, skill:'foraging',lvl:50,fast:.2, text:'For wild honey. 20% faster foraging, except for berries'},
  silverTweezers:    {name:'Silver tweezers',        price:150000,skill:'foraging',lvl:65,fast:.2, text:'For saffron. 20% faster foraging, except for berries'},
  pan:               {name:'Iron pan',               price:200,   skill:'cooking', lvl:10,fast:.25,text:'For herb soup. 25% faster cooking',unlock:'cooking'},
  steelPan:          {name:'Steel pan',              price:10000, skill:'cooking', lvl:35,fast:.5, text:'For the truffle dish. 50% faster cooking',unlock:'cooking'},
  silverPan:         {name:'Silver pan',             price:80000, skill:'cooking', lvl:58,fast:.55,text:'For honey salmon. 55% faster cooking',unlock:'cooking'},
  goldenPan:         {name:'Golden pan',             price:300000,skill:'cooking', lvl:78,fast:.6, text:'For the sturgeon feast. 60% faster cooking',unlock:'cooking'},
  ironKettle:        {name:'Iron kettle',            price:200,   skill:'brewing', lvl:10,fast:.25,text:'For herbal beer. 25% faster brewing of beer, cider and mead',unlock:'brewing'},
  steelKettle:       {name:'Steel kettle',           price:10000, skill:'brewing', lvl:35,fast:.5, text:'50% faster brewing of beer, cider and mead',unlock:'brewing'},
  silverKettle:      {name:'Silver kettle',          price:60000, skill:'brewing', lvl:50,fast:.55,text:'For mead. 55% faster brewing of beer, cider and mead',unlock:'brewing'},
  goldenKettle:      {name:'Golden kettle',          price:250000,skill:'brewing', lvl:65,fast:.6, text:'For golden ale. 60% faster brewing of beer, cider and mead',unlock:'brewing'},
  oakBarrel:         {name:'Oak barrel',             price:15000, skill:'brewing', lvl:35,fast:.25,text:'For village port. 25% faster wine and port',unlock:'brewing'},
  ironBucket:        {name:'Iron bucket',            price:350,   skill:'brewing', lvl:15,water:8, text:'Carries 8 water from the well',unlock:'brewing'}
};
const GEAR = SHOP;             // everything you work with comes from the shop
// TOOL EXTRAS: what the better tools can do besides being faster. You keep the extra of every tool before it
// power works like everywhere else. The others happen with a chance, every time you get something with that kind of tool: out = you also get this, gold, times = that many at once
// tell = the message when it happens. Left out for what happens all the time
const TOOL_EXTRAS = {
  steelAxe:          {name:'Kindling',   text:'1 in 4 trees also gives 2 firewood',chance:1/4,out:{firewood:2}},
  silversteelAxe:    {name:'Charcoal',   text:'1 in 4 trees also gives 2 coal',chance:1/4,out:{coal:2}},
  gildedAxe:         {name:'Clean split',text:'10% more chance of double wood',power:{double:{chopping:.1}}},
  moonstoneAxe:      {name:'Hollow tree',text:'1 in 50 trees hides 250 gold',chance:1/50,gold:250,tell:'You found 250 gold in a hollow tree!'},
  steelPickaxe:      {name:'Pure ore',   text:'5% more chance to keep your ingredients with smithing',power:{save:{smithing:.05}}},
  silversteelPickaxe:{name:'Gold dust',  text:'3 gold every time you mine something',chance:1,gold:3},
  gildedPickaxe:     {name:'Hidden gem', text:'1 in 40 times you also find a moonstone',chance:1/40,out:{moonstone:1},tell:'You found a moonstone between the rocks!'},
  fruitPicker:       {name:'Windfall',   text:'1 in 4 times you also find 2 berries',chance:1/4,out:{berries:2}},
  truffleHound:      {name:'Good nose',  text:'1 in 4 times you also find 4 mushrooms',chance:1/4,out:{mushrooms:4}},
  beeSmoker:         {name:'Calm bees',  text:'10% more chance of a double find',power:{double:{foraging:.1}}},
  silverTweezers:    {name:'Steady hand',text:'1 in 40 times you find five at once',chance:1/40,times:5,tell:'You found five at once!'},
  steelKettle:       {name:'Tight lid',  text:'5% more chance to keep your ingredients with brewing',power:{save:{brewing:.05}}},
  goldenKettle:      {name:'Golden drop',text:'5% more chance of a double brew',power:{double:{brewing:.05}}},
  steelPan:          {name:'Nothing burns',text:'5% more chance to keep your ingredients with cooking',power:{save:{cooking:.05}}},
  goldenPan:         {name:'Extra portion',text:'5% more chance of a double dish',power:{double:{cooking:.05}}},
  steelRod:          {name:'Heavy line', text:'Half as much rubbish',rubbish:.5},
  silversteelRod:    {name:'Two hooks',  text:'10% more chance of a double catch',power:{double:{fishing:.1}}},
  gildedRod:         {name:'Lost purse', text:'1 in 40 catches comes with a purse of 150 gold',chance:1/40,gold:150,tell:'You pulled up a purse with 150 gold!'},
  moonstoneRod:      {name:'Full net',   text:'1 in 40 catches is five fish at once',chance:1/40,times:5,tell:'Five fish at once!'}
};
const TOOL_GROUPS = {kettle:['goldenKettle','silverKettle','steelKettle','ironKettle','kettle'],barrel:['oakBarrel','barrel'],axe:['moonstoneAxe','gildedAxe','silversteelAxe','steelAxe','reinforcedAxe','ironAxe','axe'],basket:['silverTweezers','beeSmoker','truffleHound','fruitPicker','grapeShears','sickle','basket'],pickaxe:['gildedPickaxe','silversteelPickaxe','steelPickaxe','ironPickaxe','pickaxe'],pan:['goldenPan','silverPan','steelPan','pan','oldPan'],rod:['moonstoneRod','gildedRod','silversteelRod','steelRod','reinforcedRod','ironRod','rod'],bucket:['ironBucket','bigBucket','smallBucket']};  // best one first
// BURN: how much wood one log counts for in a recipe. What is left of the fire is for the next time
const BURN = {firewood:1,birchLogs:1.25,pineLogs:1.5,oakLogs:1.75,walnutLogs:2,chestnutLogs:2.5,yewLogs:3,ancientLogs:4};
// STORES: every kind of item has its own store, which holds a total for all its items together. Each one is upgraded on its own.
const STORES = {
  wood:   {name:'Wood shed',  items:['firewood','birchLogs','pineLogs','oakLogs','walnutLogs','chestnutLogs','yewLogs','ancientLogs']},
  pantry: {name:'Pantry',     items:['berries','mushrooms','herbs','grapes','apples','truffles','honey','saffron']},
  fish:   {name:'Fish crate', items:['roach','perch','trout','eel','pike','salmon','sturgeon','oldBoot']},
  forge:  {name:'Forge store',items:['coal','ironOre','scrapIron','silverOre','goldOre','moonstone','ironBar','steelBar','silverBar','goldBar']},
  weapons:{name:'Weapon rack',items:Object.keys(WEAR)},
  quiver: {name:'Quiver',     items:['ironArrow','steelArrow','silversteelArrow','moonstoneArrow'],sizes:[{max:500},{max:1000,cost:250},{max:2500,cost:1000},{max:5000,cost:4000},{max:10000,cost:12000}]},
  hides:  {name:'Hide rack',  items:['smallHide','spiderSilk','thickHide','trollHide','shadowCloth','dragonHide']},
  essence:{name:'Essence jars',items:['faintEssence','brightEssence','deepEssence','starEssence']},
  basin:  {name:'Water basin',items:['water']},
  cellar: {name:'Beer cellar',items:['berryBeer','strongBeer','herbalBeer','wine','cider','port','mead','goldenAle']},
  kitchen:{name:'Kitchen shelf',items:['roastedMushrooms','mushroomSoup','herbSoup','applePie','truffleDish','honeyCake','saffronStew','grilledPerch','fishSoup','smokedEel','bakedPike','honeySalmon','sturgeonFeast']}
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
// WATER: beer needs it.
