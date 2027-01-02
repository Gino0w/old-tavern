/* GAME DATA: skills and recipes, stars, perks and the slow pot */
// tool = the one you need at least, a better one is fine too. Without it the simplest one of its kind will do (requires)
// sec = duration, xp = experience, in = consumed, out = produced ('wood' = the logs the player picked for that skill)
const SKILLS = [
  {id:'chopping', name:'Chopping', place:'forest', actions:[
    {id:'firewood',name:'Firewood',lvl:1, sec:3,xp:8, in:{},out:{firewood:1}},
    {id:'birch',    name:'Birch',       lvl:5, sec:4,xp:14, requires:'axe',in:{},out:{birchLogs:1}},
    {id:'pine',     name:'Pine',        lvl:10,sec:5,xp:24,requires:'axe',tool:'ironAxe',in:{},out:{pineLogs:1}},
    {id:'oak',     name:'Oak',        lvl:15,sec:6,xp:38,requires:'axe',tool:'reinforcedAxe',in:{},out:{oakLogs:1}},
    {id:'walnut',     name:'Walnut',    lvl:25,sec:7,xp:56,requires:'axe',tool:'steelAxe',in:{},out:{walnutLogs:1}},
    {id:'chestnut',name:'Chestnut',lvl:40,sec:8,xp:70,requires:'axe',tool:'silversteelAxe',in:{},out:{chestnutLogs:1}},
    {id:'yew',     name:'Yew',     lvl:55,sec:9,xp:84,requires:'axe',tool:'gildedAxe',in:{},out:{yewLogs:1}},
    {id:'ancientOak',name:'Ancient oak',lvl:75,sec:10,xp:97,requires:'axe',tool:'moonstoneAxe',in:{},out:{ancientLogs:1}}]},
  {id:'foraging', name:'Foraging', place:'forest', actions:[
    {id:'berries',  name:'Berries',      lvl:1, sec:3,xp:8, in:{},out:{berries:1}},
    {id:'mushrooms',name:'Mushrooms',  lvl:5, sec:4,xp:12,requires:'basket',in:{},out:{mushrooms:1}},
    {id:'herbs',name:'Herbs',      lvl:10,sec:5,xp:21,requires:'basket',tool:'sickle',in:{},out:{herbs:1}},
    {id:'grapes',name:'Wild grapes',lvl:15,sec:6,xp:33,requires:'basket',tool:'grapeShears',in:{},out:{grapes:1}},
    {id:'apples',name:'Wild apples',lvl:25,sec:7,xp:52,requires:'basket',tool:'fruitPicker',in:{},out:{apples:1}},
    {id:'truffles',name:'Truffles',     lvl:35,sec:8,xp:78,requires:'basket',tool:'truffleHound',in:{},out:{truffles:1}},
    {id:'honey',name:'Wild honey',lvl:50,sec:9,xp:92,requires:'basket',tool:'beeSmoker',in:{},out:{honey:1}},
    {id:'saffron',name:'Saffron',lvl:65,sec:10,xp:116,requires:'basket',tool:'silverTweezers',in:{},out:{saffron:1}}]},
  {id:'fishing', name:'Fishing', place:'lake', requires:'rod', actions:[       // now and then you pull up rubbish instead, see RUBBISH
    {id:'roach',   name:'Roach',   lvl:1, sec:4, xp:11, in:{},out:{roach:1}},
    {id:'perch',   name:'Perch',   lvl:5, sec:5, xp:18, tool:'ironRod',in:{},out:{perch:1}},
    {id:'trout',   name:'Trout',   lvl:15,sec:6, xp:38, tool:'reinforcedRod',in:{},out:{trout:1}},
    {id:'eel',     name:'Eel',     lvl:25,sec:7, xp:56, tool:'steelRod',in:{},out:{eel:1}},
    {id:'pike',    name:'Pike',    lvl:40,sec:8, xp:70, tool:'silversteelRod',in:{},out:{pike:1}},
    {id:'salmon',  name:'Salmon',  lvl:55,sec:9, xp:86,tool:'gildedRod',in:{},out:{salmon:1}},
    {id:'sturgeon',name:'Sturgeon',lvl:75,sec:10,xp:105,tool:'moonstoneRod',in:{},out:{sturgeon:1}}]},
  {id:'mining', name:'Mining', place:'cave', requires:'pickaxe', actions:[
    {id:'coal', name:'Coal',     lvl:1, sec:4,xp:13, in:{},out:{coal:1}},
    {id:'ironOre', name:'Iron ore', lvl:3, sec:5,xp:19,in:{},out:{ironOre:1}},
    {id:'ironVein', name:'Rich iron vein',  lvl:10,sec:9,xp:42,tool:'ironPickaxe',in:{},out:{ironOre:3}},
    {id:'silverOre',name:'Silver ore',lvl:25,sec:7,xp:57,tool:'steelPickaxe',in:{},out:{silverOre:1}},
    {id:'goldOre',name:'Gold ore',lvl:45,sec:9,xp:81,tool:'silversteelPickaxe',in:{},out:{goldOre:1}},
    {id:'moonstone',name:'Moonstone',lvl:65,sec:11,xp:106,tool:'gildedPickaxe',in:{},out:{moonstone:1}}]},
  {id:'smithing', name:'Smithing', place:'forge', actions:[
    {id:'ironBar',name:'Smelt iron bar',lvl:1, sec:5, xp:22,in:{ironOre:2,coal:1},out:{ironBar:1}},
    {id:'meltScrap',name:'Melt scrap iron',lvl:1, sec:5, xp:18,in:{scrapIron:3},out:{ironBar:1}},
    {id:'sword', name:'Sword',            lvl:5, sec:14,xp:95,in:{ironBar:4,wood:1},out:{sword:1}},
    {id:'ironHelmet',name:'Iron helmet',lvl:8,sec:14,xp:115,in:{ironBar:3},out:{ironHelmet:1}},
    {id:'ironArmour',name:'Iron armour',lvl:10,sec:16,xp:135,in:{ironBar:5},out:{ironArmour:1}},
    {id:'oakStaff',name:'Oak staff',lvl:12,sec:15,xp:115,in:{oakLogs:3,ironBar:1},out:{oakStaff:1}},
    {id:'steelBar',name:'Forge steel bar',lvl:20,sec:8,xp:80,in:{ironBar:2,coal:3},out:{steelBar:1}},
    {id:'steelHelmet',name:'Steel helmet',lvl:22,sec:14,xp:145,in:{steelBar:2},out:{steelHelmet:1}},
    {id:'silverBar',name:'Smelt silver bar',lvl:25,sec:8,xp:70,in:{silverOre:2,coal:1},out:{silverBar:1}},
    {id:'silverRing',name:'Silver ring',lvl:28,sec:10,xp:65,in:{silverBar:2},out:{silverRing:1}},
    {id:'steelSword',name:'Steel sword',lvl:30,sec:16,xp:230,in:{steelBar:3,wood:1},out:{steelSword:1}},
    {id:'steelArmour',name:'Steel armour',lvl:35,sec:18,xp:385,in:{steelBar:5},out:{steelArmour:1}},
    {id:'silverStaff',name:'Silver staff',lvl:40,sec:16,xp:280,in:{chestnutLogs:3,silverBar:3},out:{silverStaff:1}},
    {id:'goldBar',name:'Smelt gold bar',lvl:45,sec:10,xp:95,in:{goldOre:2,coal:1},out:{goldBar:1}},
    {id:'goldRing',name:'Gold ring',lvl:48,sec:12,xp:110,in:{goldBar:1},out:{goldRing:1}},
    {id:'silversteelHelmet',name:'Silversteel helmet',lvl:50,sec:15,xp:365,in:{steelBar:2,silverBar:2},out:{silversteelHelmet:1}},
    {id:'silversteelSword',name:'Silversteel sword',lvl:52,sec:16,xp:525,in:{steelBar:3,silverBar:3,wood:1},out:{silversteelSword:1}},
    {id:'yewStaff',name:'Yew staff',lvl:53,sec:16,xp:445,in:{yewLogs:4,silverBar:4},out:{yewStaff:1}},
    {id:'silversteelArmour',name:'Silversteel armour',lvl:55,sec:18,xp:640,in:{steelBar:4,silverBar:4},out:{silversteelArmour:1}},
    {id:'amulet',name:'Moonstone amulet',lvl:65,sec:16,xp:195,in:{moonstone:1,goldBar:1},out:{amulet:1}},
    {id:'moonstoneHelmet',name:'Moonstone helmet',lvl:68,sec:16,xp:395,in:{moonstone:1,steelBar:2},out:{moonstoneHelmet:1}},
    {id:'moonstoneBlade',name:'Moonstone blade',lvl:70,sec:18,xp:580,in:{moonstone:2,steelBar:3,wood:1},out:{moonstoneBlade:1}},
    {id:'moonstoneStaff',name:'Moonstone staff',lvl:72,sec:18,xp:475,in:{ancientLogs:4,moonstone:2,goldBar:1},out:{moonstoneStaff:1}},
    {id:'moonstoneArmour',name:'Moonstone armour',lvl:75,sec:20,xp:800,in:{moonstone:3,steelBar:4},out:{moonstoneArmour:1}}]},
  {id:'brewing', name:'Brewing', place:'kettle', requires:'kettle', actions:[
    {id:'fetchWater',name:'Fetch water',lvl:1, sec:4, xp:4,place:'well',requires:'bucket',in:{},out:{water:1}},   // how much depends on your bucket
    {id:'berryBeer',name:'Berry beer',      lvl:1, sec:6, xp:22,in:{water:1,berries:3,wood:1},out:{berryBeer:1}},
    {id:'strongBeer',name:'Strong berry beer',lvl:5, sec:8, xp:42,in:{water:2,berries:6,wood:2},out:{strongBeer:1}},
    {id:'herbalBeer',name:'Herbal beer',     lvl:10,sec:10,xp:70,tool:'ironKettle',in:{water:2,berries:3,herbs:2,wood:2},out:{herbalBeer:1}},
    {id:'wine',name:'Wine in the old barrel',lvl:15,sec:20,xp:152,requires:'barrel',in:{grapes:5},out:{wine:1}},
    {id:'cider',name:'Apple cider',lvl:25,sec:12,xp:190,in:{water:2,apples:4,wood:2},out:{cider:1}},
    {id:'port',name:'Village port', lvl:35,sec:25,xp:361,requires:'barrel',tool:'oakBarrel',in:{grapes:6,herbs:2},out:{port:1}},
    {id:'mead',name:'Mead',lvl:50,sec:14,xp:242,tool:'silverKettle',in:{water:2,honey:3,wood:2},out:{mead:1}},
    {id:'goldenAle',name:'Golden ale',lvl:65,sec:16,xp:342,tool:'goldenKettle',in:{water:3,saffron:1,apples:2,herbs:1,wood:2},out:{goldenAle:1}}]},
  {id:'cooking', name:'Cooking', place:'kitchen', requires:'pan', actions:[
    {id:'roastedMushrooms',name:'Roasted mushrooms',lvl:1, sec:5,xp:22,in:{mushrooms:2,wood:1},out:{roastedMushrooms:2}},
    {id:'mushroomSoup',name:'Mushroom soup',         lvl:5, sec:8,xp:42,in:{mushrooms:4,wood:1},out:{mushroomSoup:2}},
    {id:'grilledPerch',name:'Grilled perch',lvl:8,sec:9,xp:58,in:{perch:3,wood:1},out:{grilledPerch:2}},
    {id:'herbSoup',name:'Herb soup',            lvl:10,sec:9,xp:70,tool:'pan',in:{mushrooms:3,herbs:2,wood:1},out:{herbSoup:2}},
    {id:'fishSoup',name:'Fish soup',lvl:18,sec:11,xp:135,in:{trout:2,roach:2,herbs:1,wood:1},out:{fishSoup:2}},
    {id:'applePie',name:'Apple pie',             lvl:25,sec:12,xp:135,in:{apples:3,herbs:1,wood:1},out:{applePie:2}},
    {id:'smokedEel',name:'Smoked eel',lvl:30,sec:13,xp:160,in:{eel:3,wood:2},out:{smokedEel:2}},
    {id:'truffleDish',name:'Truffle dish',         lvl:35,sec:14,xp:190,tool:'steelPan',in:{truffles:2,mushrooms:2,wood:1},out:{truffleDish:2}},
    {id:'bakedPike',name:'Baked pike',lvl:42,sec:14,xp:205,in:{pike:3,herbs:2,wood:1},out:{bakedPike:2}},
    {id:'honeyCake',name:'Honey cake',lvl:50,sec:15,xp:220,in:{honey:2,apples:2,wood:1},out:{honeyCake:2}},
    {id:'honeySalmon',name:'Honey salmon',lvl:58,sec:15,xp:245,tool:'silverPan',in:{salmon:2,honey:1,wood:1},out:{honeySalmon:2}},
    {id:'saffronStew',name:'Saffron stew',lvl:65,sec:16,xp:275,in:{saffron:1,truffles:1,mushrooms:2,wood:1},out:{saffronStew:2}},
    {id:'sturgeonFeast',name:'Sturgeon feast',lvl:78,sec:18,xp:345,tool:'goldenPan',in:{sturgeon:2,saffron:1,wood:2},out:{sturgeonFeast:2}},
    {id:'beefStew',name:'Beef stew',lvl:15,sec:14,xp:128,in:{},out:{},later:'Coming with the farm'}]},
  {id:'combat', name:'Combat', place:'cave', trains:true, actions:[       // gold = what a monster has on it. What it leaves behind goes to the hide rack
    {id:'caveRats',    name:'Cave rats',    lvl:1, sec:6, xp:20, gold:2, in:{},out:{smallHide:1}},
    {id:'bats',        name:'Bats',         lvl:5, sec:7, xp:31, gold:3, in:{},out:{smallHide:1}},
    {id:'giantSpiders',name:'Giant spiders',lvl:10,sec:8, xp:48, gold:5, in:{},out:{spiderSilk:1}},
    {id:'goblins',     name:'Goblins',      lvl:20,sec:10,xp:88, gold:10, in:{},out:{thickHide:1}},
    {id:'wolves',      name:'Wolves',       lvl:30,sec:11,xp:115,gold:26,in:{},out:{thickHide:1}},
    {id:'caveTrolls',  name:'Cave trolls',  lvl:45,sec:12,xp:145,gold:30,in:{},out:{trollHide:1}},
    {id:'wraiths',     name:'Wraiths',      lvl:60,sec:13,xp:170,gold:48,in:{},out:{shadowCloth:1}},
    {id:'dragonWhelps',name:'Dragon whelps',lvl:75,sec:14,xp:200,gold:68,in:{},out:{dragonHide:1}}]},
  {id:'magic', name:'Magic', place:'clearing', trains:true, actions:[      // trains: you can always go on, also when the store is full
    {id:'spark',       name:'Spark',        lvl:1, sec:6, xp:20, in:{},out:{faintEssence:1}},
    {id:'candlelight', name:'Candlelight',  lvl:5, sec:7, xp:31, in:{},out:{faintEssence:2}},
    {id:'frost',       name:'Frost',        lvl:10,sec:8, xp:48, in:{},out:{brightEssence:1}},
    {id:'healingLight',name:'Healing light',lvl:20,sec:10,xp:88, in:{},out:{brightEssence:2}},
    {id:'lightning',   name:'Lightning',    lvl:30,sec:11,xp:115,in:{},out:{deepEssence:1}},
    {id:'stoneSkin',   name:'Stone skin',   lvl:45,sec:12,xp:145,in:{},out:{deepEssence:2}},
    {id:'storm',       name:'Storm',        lvl:60,sec:13,xp:170,in:{},out:{starEssence:1}},
    {id:'starfall',    name:'Starfall',     lvl:75,sec:14,xp:200,in:{},out:{starEssence:2}}]},
  {id:'crafting', name:'Crafting', place:'tannery', actions:[       // cloaks, robes, bows and arrows, from what monsters leave behind and from logs
    {id:'patchworkCloak',name:'Patchwork cloak',lvl:1, sec:10,xp:75, in:{smallHide:6},out:{patchworkCloak:1}},
    {id:'linenRobe',     name:'Linen robe',     lvl:8, sec:12,xp:145,in:{spiderSilk:6},out:{linenRobe:1}},
    {id:'ironArrow',     name:'Iron arrows',    lvl:12,sec:10,xp:50, in:{birchLogs:1,ironBar:1},out:{ironArrow:50}},
    {id:'silkCloak',     name:'Silk cloak',     lvl:15,sec:14,xp:275,in:{spiderSilk:8},out:{silkCloak:1}},
    {id:'oakBow',        name:'Oak bow',        lvl:18,sec:14,xp:225,in:{oakLogs:4,spiderSilk:3},out:{oakBow:1}},
    {id:'hideCloak',     name:'Hide cloak',     lvl:25,sec:14,xp:380,in:{thickHide:6},out:{hideCloak:1}},
    {id:'steelArrow',    name:'Steel arrows',   lvl:30,sec:11,xp:150,in:{walnutLogs:1,steelBar:1},out:{steelArrow:50}},
    {id:'silverRobe',    name:'Silver robe',    lvl:35,sec:16,xp:660,in:{spiderSilk:8,silverBar:2},out:{silverRobe:1}},
    {id:'chestnutBow',   name:'Chestnut bow',   lvl:42,sec:16,xp:645,in:{chestnutLogs:5,spiderSilk:4,steelBar:1},out:{chestnutBow:1}},
    {id:'warmRobe',      name:'Warm robe',      lvl:48,sec:16,xp:900,in:{thickHide:8,spiderSilk:4},out:{warmRobe:1}},
    {id:'silversteelArrow',name:'Silversteel arrows',lvl:52,sec:12,xp:265,in:{walnutLogs:1,steelBar:1,silverBar:1},out:{silversteelArrow:50}},
    {id:'trollCloak',    name:'Troll cloak',    lvl:55,sec:17,xp:700,in:{trollHide:6},out:{trollCloak:1}},
    {id:'yewBow',        name:'Yew bow',        lvl:58,sec:17,xp:960,in:{yewLogs:6,spiderSilk:5,silverBar:2},out:{yewBow:1}},
    {id:'moonstoneRobe', name:'Moonstone robe', lvl:68,sec:18,xp:880,in:{shadowCloth:5,moonstone:2},out:{moonstoneRobe:1}},
    {id:'shadowCloak',   name:'Shadow cloak',   lvl:72,sec:18,xp:795,in:{shadowCloth:5},out:{shadowCloak:1}},
    {id:'moonstoneArrow',name:'Moonstone arrows',lvl:74,sec:13,xp:430,in:{yewLogs:1,moonstone:3,steelBar:1},out:{moonstoneArrow:50}},
    {id:'ancientBow',    name:'Ancient bow',    lvl:78,sec:20,xp:1090,in:{ancientLogs:6,spiderSilk:6,moonstone:2},out:{ancientBow:1}},
    {id:'dragonCloak',   name:'Dragon cloak',   lvl:80,sec:20,xp:955,in:{dragonHide:5},out:{dragonCloak:1}}]}
];
// RUBBISH: what you sometimes pull out of the water instead of a fish. Less often with every fishing level.
const RUBBISH_CHANCE = {start:.25,perLevel:.0025,min:.05};
const RUBBISH = [
  {out:{firewood:2}, text:'You pull up driftwood. It goes on the woodpile.'},
  {out:{scrapIron:1},text:'You pull up scrap iron. The smith can melt it.'},
  {out:{oldBoot:1},  text:'You pull up an old boot. The grocer still pays something for it.'}
];
const DOUBLE = {skills:['chopping','foraging','mining','fishing'],from:5,perLevel:1,max:50}; // chance in % of double yield
const FULL_XP = .05;                      // part of the xp while your store is full and the grocer's boy takes everything
const PRACTICE_XP = .015;                 // and without him: you keep practising, but there is nowhere to put what you gather
// POWER: what perks, treasures, treats, plans and quests give. .1 = 10%. Everything adds up, see power() in engine.js. The text is made from it.
//   per skill (or all): speed, yield (more from gathering), save (chance to keep the ingredients), double (chance of double), wood (less wood per recipe)
//   for everything: price, xp, finds, heroes, caveGold, partyPower, partyHealth, seat
// STARS: make a recipe often and it earns stars. Each star makes that recipe faster, and two of them give something extra.
const STARS = [25,100,250,500,1000];     // how many times you have to make it
const STAR_SPEED = .04, STAR_SAVE = {from:3,chance:.1}, STAR_DOUBLE = {from:5,chance:.1};      // what you gather has no ingredients: there 3 stars also give double
// PERKS: a skill helps the other skills at these levels
const PERKS = {
  chopping:[[20,'Dry logs',{wood:{brewing:1}}],[40,'A steady fire',{speed:{cooking:.1}}],[60,'Charcoal',{speed:{smithing:.1}}],[80,'A warm hall',{price:.05}],[99,'Friend of the forest',{xp:.1}]],
  foraging:[[20,'Fresh from the bush',{save:{brewing:.1}}],[40,'Kitchen herbs',{save:{cooking:.1}}],[60,'A sharp eye',{finds:.25}],[80,'Rare spices',{price:.1}],[99,'Nothing goes unseen',{finds:.5}]],
  fishing:[[20,'Quiet hands',{finds:.1}],[40,'Fresh from the water',{save:{cooking:.1}}],[60,'Up before the sun',{speed:{chopping:.1,foraging:.1}}],[80,'Fish on the menu',{price:.05}],[99,'Master angler',{price:.1}]],
  mining:[[20,'Clean ore',{save:{smithing:.1}}],[40,'Knows the tunnels',{caveGold:.2}],[60,'Whetstones',{speed:{chopping:.1,foraging:.1}}],[80,'Gold fever',{caveGold:.25}],[99,'Heart of the mountain',{speed:{all:.1}}]],
  smithing:[[20,'Sharp edges',{speed:{chopping:.1,mining:.1}}],[40,'Proper armour',{partyHealth:.2}],[60,'Copper pipes',{speed:{brewing:.1}}],[80,'Fine blades',{partyPower:.2}],[99,'Master smith',{speed:{all:.1}}]],
  brewing:[[20,'A good name',{price:.05}],[40,'Word gets around',{heroes:.5}],[60,'Refreshed',{speed:{foraging:.1,mining:.1,fishing:.1}}],[80,'Famous beer',{price:.05}],[99,'Master brewer',{price:.15}]],
  cooking:[[20,'Packed lunch',{partyHealth:.15}],[40,'A full stomach',{yield:{chopping:.1,foraging:.1,mining:.1,fishing:.1}}],[60,'Hearty meals',{partyPower:.15}],[80,'A table for two',{price:.1}],[99,'Master chef',{double:{all:.1}}]],
  combat:[[20,'Thick skin',{partyHealth:.1}],[40,'Stories at the bar',{price:.05}],[60,'Knows where to look',{caveGold:.2}],[80,'Living legend',{heroes:.25}],[99,'Master fighter',{speed:{all:.1}}]],
  magic:[[20,'Warm hands',{save:{brewing:.05,cooking:.05}}],[40,'Shielding words',{partyHealth:.1}],[60,'Enchanted hearth',{speed:{brewing:.1,cooking:.1}}],[80,'Words of power',{partyPower:.15}],[99,'Archmage',{xp:.1}]],
  crafting:[[20,'Sturdy gloves',{speed:{smithing:.05,mining:.05}}],[40,'Well dressed',{price:.05}],[60,'Deep pockets',{yield:{chopping:.1,foraging:.1,mining:.1,fishing:.1}}],[80,'Made to measure',{price:.1}],[99,'Master tailor',{speed:{all:.1}}]]
};
// SLOW POT: a second dish that cooks by itself, whatever you are doing. It uses your stock, and waits when something runs out or the shelf is full
const POT_LEVEL = 8;                      // cooking level at which you get it
const POT_SLOW = 5, POT_XP = .5;          // times as slow as cooking it yourself, and part of the normal xp
