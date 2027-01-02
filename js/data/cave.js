/* GAME DATA: expeditions, adventurers, monsters, loot and treasures */
const WEAPON_SPEED = .02;                 // every point of power on your sword makes your own fights this much faster, and a staff your spells
const MY_POWER = l=>2+l/5;                // on an expedition, by your level in combat or magic, without what you wear
const MY_HEALTH = {combat:l=>20+l,magic:l=>20+l/2}, MY_HEAL = {combat:()=>0,magic:l=>1+l/12};       // heal = health the party gets back after every floor
const floorXp = floor=>Math.round((5+3*floor)*(1+(floor-1)/2));         // combat or magic xp for every floor you clear yourself
// EXPEDITION: an adventurer comes by for a favourite drink when your reputation is high enough, and may stay at the bar. You only pay the wage.
// power = less damage per floor, health = how long they last, ore / gold = extra loot, heal = health back per floor
const PARTY_SIZE = 3;            // adventurers per expedition
const HERO_EVERY = 4;            // every so many drinks sold, an adventurer stays. The first one of each kind stays right away
const MAX_WAITING = 3;           // how many of each kind wait at the bar
// DUNGEONS: where a party can go. from, to = the floors of the cave. sec = for every floor. hero = the adventurer level you need
// xp = adventurer xp for every floor. learn = times the combat or magic xp of a floor, kept low because you get it while you do something else. loot = times as much ore, gold = part of the gold. hit = how hard they hit there, compared to the normal damage of a floor. kills = monsters on every floor. odds = one in so many monsters leaves it behind. tiers = how good the metal is you find. trail = times as fast for the legend trail, because short trips fill it slowly
const DUNGEONS = {
  tunnels:{name:'The rat tunnels',  from:1, to:5, sec:120, hero:1, xp:30,  trail:1.3, learn:1,   loot:2, gold:1,  tiers:[0],  kills:6,  odds:{basic:40,rare:200,super:2000,legendary:25000},text:'Dark, narrow and full of teeth. A good place to learn.'},
  halls:  {name:'The goblin halls', from:6, to:15,sec:270, hero:8, xp:110, learn:2,   loot:4, gold:.6, tiers:[0,1],kills:18, odds:{basic:100,rare:250,super:1500,legendary:15000},text:'Torches, drums and a king who does not like visitors.'},
  crypt:  {name:'The sunken crypt', from:16,to:30,sec:720, hero:20,xp:480, learn:1.6, loot:8, gold:.5, hit:.9, tiers:[1,2],kills:50, odds:{basic:300,rare:500,super:2000,legendary:12000},text:'Nobody down here is really asleep.'},
  deep:   {name:"The dragon's deep",from:31,to:45,sec:1920,hero:35,xp:1900,learn:2,   loot:15,gold:.4,tiers:[2,3],kills:130,odds:{basic:800,rare:800,super:2500,legendary:10000},text:'It is warm down there. That is not a good sign.'}
};
// THE LEGEND TRAIL: every monster you fight yourself brings you closer. After this many times the normal luck the trail is full, and the next chest holds a legend
const TRAIL_SURE = 1.5;
const placeSec = id=>DUNGEONS[id].sec/(TEST?60:1);
const placeOf = floor=>Object.keys(DUNGEONS).find(id=>floor<=DUNGEONS[id].to)||'deep';
const FINISH_XP = .5;            // when you clear the last floor: this part of all the xp of that place on top
// DANGER: you can lose. When the health of the party runs out, everything in the bag is gone and you have to recover before you can go again. What you wear is safe
const AMBUSH = .12, AMBUSH_HIT = 2;      // chance on every floor of an ambush: then your power does not help, and they hit this many times as hard
const SCRATCH = .15;             // you never get away with less than this part of the damage, however strong you are
const RETREAT = {0:'Never turn back',.25:'Home at 25% health',.5:'Home at 50% health'};       // what you tell the party before they go
const WOUND_PART = .25, WOUND_MIN = 300;           // how long you recover: part of the whole trip, and at least so many seconds
const GEAR_KINDS = [['sword','steelSword','silversteelSword','moonstoneBlade'],['oakStaff','silverStaff','yewStaff','moonstoneStaff'],['ironArmour','steelArmour','silversteelArmour','moonstoneArmour'],['linenRobe','silverRobe','warmRobe','moonstoneRobe'],['ironHelmet','steelHelmet','silversteelHelmet','moonstoneHelmet'],['silverRing','goldRing','amulet']];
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
const rawDamage = floor=>(6+4*floor)*(DUNGEONS[placeOf(floor)].hit||1);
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
// TREASURES: a small chance while you work. after = how many seconds of that work it takes on average, and it is certain after three times that.
// skill + lvl: the action must be this level or higher. floor: that floor of the cave or deeper, after counts floors. guest: after counts the drinks and dishes you sell.
const FINDS = {
  oldCoin:  {name:'Old coin',         where:{action:'fetchWater'},after:300,   story:'It shines at the bottom of your bucket. Somebody once made a wish here.',power:{xp:.03}},
  owlFeather:{name:'Owl feather',     where:{skill:'chopping',lvl:1},after:2400,story:'Soft, silent and longer than your hand.',power:{speed:{chopping:.05}}},
  clover:   {name:'Four-leaf clover', where:{skill:'foraging',lvl:1},after:2400,story:'You almost stepped on it.',power:{finds:.1}},
  fossil:   {name:'Fossil',           where:{skill:'mining',lvl:1},after:2400,  story:'A small creature, asleep in the stone for a very long time.',power:{yield:{mining:.1}}},
  message:  {name:'Message in a bottle',where:{skill:'fishing',lvl:1},after:2400,story:'"Save me a seat at the bar," it says. There is no name on it.',power:{price:.02}},
  horseshoe:{name:'Old horseshoe',    where:{skill:'smithing',lvl:1},after:1800,story:'It was lying in the ashes of the forge. You nail it above the door.',power:{price:.03}},
  notebook: {name:"Brewer's notebook",where:{skill:'brewing',lvl:5},after:3000, story:'Half the pages are missing, but the other half is very good.',power:{save:{brewing:.05}}},
  spoon:    {name:"Grandmother's spoon",where:{skill:'cooking',lvl:1},after:2400,story:'The handle is worn down by a hundred years of stirring.',power:{speed:{cooking:.05}}},
  lute:     {name:'Forgotten lute',   where:{guest:true},after:1500,             story:'A guest left it under the table and never came back for it.',power:{price:.03}},
  mapLeft:  {name:'Torn map, left half',where:{skill:'mining',lvl:10},after:9000,story:'Tunnels, drawn by a careful hand. The other half is missing.',power:{}},
  mapRight: {name:'Torn map, right half',where:{floor:8},after:40,               story:'Your party found it on a nail, deep in the cave. The other half is missing.',power:{}},
  lantern:  {name:'Miner\'s lantern', where:{floor:12},after:40,                story:'It was still burning. Nobody has been down there for a hundred years.',power:{caveGold:.15}},
  cat:      {name:'Tavern cat',       where:{skill:'chopping',lvl:15},after:14400,story:'She followed you out of the forest and acts as if she owns the place.',power:{price:.03}},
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
  goblins:[['Goblin earring','Not gold. The goblin did not know.',{price:.01}],['Stolen ledger','Somebody wrote down who still has to pay.',{price:.03}],['A very fine hat','Every guest asks where you got it.',{price:.03}]],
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
