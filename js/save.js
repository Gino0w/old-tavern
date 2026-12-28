/* SAVE: starting, checking, saving and loading a game */

const SAVE_KEY = TEST?'old-tavern-test':'old-tavern-v2';

function newGame(){
  return {
    v:2, savedAt:Date.now(), intro:false,
    gold:0, items:{}, xp:{}, sold:{}, made:{}, seen:{},
    active:null, rest:0,                                     // what you are doing, and seconds left
    wood:Object.fromEntries(WOOD_SKILLS.map(k=>[k,'firewood'])),
    guest:guestSec(1), adventurerIn:ADVENTURER_SEC,          // seconds until the next one
    cellar:0, hearth:1,
    kettle:0, ironKettle:0, barrel:0, glasses:0, pan:0, axe:0, ironAxe:0, pickaxe:0, ironPickaxe:0,
    glassesInUse:[],
    wear:Object.fromEntries(Object.keys(GEAR).map(k=>[k,0])),
    unlocked:{}, claimed:{},
    stats:{tools:0,parties:0,earned:0},
    party:[], run:null, lastRun:null, bestFloor:0
  };
}
function firstGame(){                      // a new game, or a filled tavern in the test version
  const s = newGame();
  if(!TEST)return s;
  for(const k in UNLOCKS)s.unlocked[k] = true;
  for(const k in HEROES)s.items[HEROES[k].drink] = 30;
  for(const k of SKILLS)s.xp[k.id] = 11000;
  s.made.firewood = 100; s.sold.berryBeer = 45;              // one quest ready to collect, one almost done
  return {...s,intro:true,gold:10000,kettle:1,glasses:3,pan:1};
}

/* ---------- CHECKING ---------- */
const num = (x,d=0)=>Number.isFinite(x)&&x>=0?x:d;           // a valid number, or the default
const whole = x=>Math.floor(num(x));
const checkLoot = x=>({gold:whole(x?.gold),coal:whole(x?.coal),ironOre:whole(x?.ironOre)});
const checkParty = x=>Array.isArray(x)?x.filter(k=>Object.hasOwn(HEROES,k)).slice(0,PARTY_SIZE+1):[];

function restore(d){                       // turns any save into a valid one
  const s = newGame();
  if(!d||typeof d!=='object')return s;
  s.gold = whole(d.gold);
  s.savedAt = Math.min(num(d.savedAt,Date.now()),Date.now());
  s.intro = d.intro===true;

  // items, xp and gear
  for(const k in ITEMS){
    s.items[k] = whole(d.items?.[k]);
    s.sold[k] = whole(d.sold?.[k]);
    s.made[k] = d.made?whole(d.made[k]):s.items[k]+s.sold[k];     // older saves get credit for what they can still show
    if(s.items[k]||s.sold[k]||d.seen?.[k])s.seen[k] = true;
  }
  for(const k of SKILLS)s.xp[k.id] = num(d.xp?.[k.id]);
  for(const k in GEAR){
    s[ownedKey(k)] = whole(d[ownedKey(k)]);
    s.wear[k] = Math.min(whole(d.wear?.[k]),Math.round(GEAR[k].uses*1.25)-1);
  }
  for(const k of WOOD_SKILLS){
    const w = d.wood?.[k];
    if(w==='any'||WOODS.includes(w))s.wood[k] = w;
  }

  // the tavern
  s.hearth = Math.min(Math.max(1,whole(d.hearth)),HEARTH_COST.length+1);
  s.cellar = Math.min(whole(d.cellar),CELLAR.length-1);
  s.guest = Math.min(num(d.guest,guestSec(1)),guestSec(1));
  s.adventurerIn = Math.min(num(d.adventurerIn,ADVENTURER_SEC),ADVENTURER_SEC);
  if(Array.isArray(d.glassesInUse))s.glassesInUse = d.glassesInUse.map(x=>Math.min(num(x),DRINK_SEC)).slice(0,s.glasses);

  // unlocks and quests
  for(const k in UNLOCKS)s.unlocked[k] = d.unlocked?.[k]===true;
  for(const q of QUESTS)if(d.claimed?.[q.id]===true)s.claimed[q.id] = true;
  s.stats = d.stats
    ?{tools:whole(d.stats.tools),parties:whole(d.stats.parties),earned:whole(d.stats.earned)}
    :{tools:s.pan+s.ironAxe+s.ironPickaxe+s.ironKettle,parties:d.lastRun||d.run?1:0,earned:s.gold};

  // the expedition
  s.party = checkParty(d.party);
  s.bestFloor = whole(d.bestFloor);
  const party = checkParty(d.run?.party);
  if(party.length)s.run = {
    party,
    paid:whole(d.run.paid),
    floor:Math.max(1,whole(d.run.floor)),
    health:Math.min(num(d.run.health,1),9999),
    rest:Math.min(num(d.run.rest,FLOOR_SEC),FLOOR_SEC),
    loot:checkLoot(d.run.loot)
  };
  if(d.lastRun)s.lastRun = {
    paid:whole(d.lastRun.paid),
    floors:whole(d.lastRun.floors),
    record:d.lastRun.record===true,
    loot:checkLoot(d.lastRun.loot)
  };

  // what you were doing
  if(Object.hasOwn(ACT,d.active)&&!ACT[d.active].later){
    s.active = d.active;
    s.rest = Math.min(num(d.rest,ACT[d.active].sec),ACT[d.active].sec);
  }
  return s;
}

/* ---------- IN THIS BROWSER ---------- */
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch{}}
function load(){try{return JSON.parse(localStorage.getItem(SAVE_KEY))}catch{return null}}
try{localStorage.removeItem('oude-taverne-v1')}catch{}        // drop the save of the old Dutch version

/* ---------- SAVE CODE ---------- */
const toCode = s=>btoa(JSON.stringify(s));
function fromCode(code){                   // gives a valid game, or null when the code is wrong
  try{
    const d = JSON.parse(atob(code.trim()));
    return d?.v===2?restore(d):null;
  }catch{return null}
}
