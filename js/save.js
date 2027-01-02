/* SAVE: starting, checking, saving and loading a game */

const SAVE_KEY = TEST?'old-tavern-test':'old-tavern-v2';

function newGame(){
  return {
    v:2, pace:PACE, savedAt:Date.now(), oldAway:false, intro:false,      // pace = which xp table this save uses, oldAway = from before 2.1, when 12 hours away still counted
    me:{name:'',...FIRST_LOOK}, meFound:false,               // your character, and if you have seen the pop-up to make it
    headstart:0, hero:{xp:0,might:0,vigour:0,luck:0}, place:'tunnels', retreat:.25, wound:0, legends:{}, trail:0,           // your adventurer level and its points, and where the party goes
    gold:0, items:{}, xp:{}, sold:{}, made:{}, seen:{},
    active:null, rest:0,                                     // what you are doing, and seconds left
    last:{},                                                 // what you started last, for every skill
    wood:Object.fromEntries(WOOD_SKILLS.map(k=>[k,'firewood'])), heat:{},      // which logs you burn, and what is left of the fire
    store:Object.fromEntries(Object.keys(STORES).map(k=>[k,0])), hearth:1,
    ...Object.fromEntries(Object.keys(GEAR).map(k=>[k,0])), ownTools:true,          // ownTools = from after every tree, ore and fish got its own tool
    gardenFound:false,
    unlocked:{}, claimed:{},
    stats:{tools:0,parties:0,earned:0,treats:0,crumbs:0,orders:0,harvests:0,rack:0},
    done:{}, finds:{}, luck:{}, plans:{}, festivals:0,                   // times made, treasures, how long you have looked, big plans
    treat:{}, treatLeft:{},                                  // what you drink and eat yourself, and seconds left
    pot:{dish:null,rest:0}, potFound:false,                  // what simmers in the slow pot, and seconds left
    furniture:{}, room:{}, roomFound:false,                  // the pieces you own, and which one stands on each spot
    garden:[1,2,3].map(()=>({crop:null,left:0,n:0})), orders:Array.from({length:ORDERS},()=>({item:null,n:0,have:0,who:0,wait:0})),
    wear:{weapon:null,helmet:null,armour:null,cloak:null,jewel:null}, along:false,   // what you wear, and if you go along on expeditions
    waiting:{}, met:{}, toward:{}, party:[], pack:{}, run:null, lastRun:null, bestFloor:0
  };
}
function firstGame(){                      // a new game, or a filled tavern in the test version
  const s = newGame();
  if(!TEST)return s;
  for(const k in UNLOCKS)s.unlocked[k] = true;
  for(const k in HEROES)s.items[HEROES[k].drink] = 30;
  for(const k of SKILLS)s.xp[k.id] = xpFor(40);
  s.hero.xp = heroNeed(22);
  s.made.firewood = 100; s.sold.berryBeer = 45;              // one quest ready to collect, one almost done
  for(const k in STORES)s.store[k] = 4;
  s.waiting = {drifter:2,miner:1,knight:1};
  for(const k in WEAR)s.items[k] = 1;                        // something to try on
  for(const k of STORES.hides.items)s.items[k] = 30;         // to try Crafting at once
  s.items.silverBar = s.items.steelBar = 30;                 // to smith weapons and armour at once
  s.party = [{kind:'me'}]; s.along = true;
  return {...s,intro:true,gold:20000,ironKettle:1,pan:1,steelAxe:1,steelRod:1,steelPickaxe:1,fruitPicker:1};
}

/* ---------- CHECKING ---------- */
const num = (x,d=0)=>Number.isFinite(x)&&x>=0?x:d;           // a valid number, or the default
const whole = x=>Math.floor(num(x));
const checkLoot = x=>({gold:whole(x?.gold),...Object.fromEntries(Object.keys(x||{}).filter(k=>Object.hasOwn(ITEMS,k)).map(k=>[k,whole(x[k])]))});
const checkPack = x=>Object.fromEntries(['drink','dish'].filter(t=>Object.hasOwn(PACK,x?.[t])&&TREATS[x[t]].kind===t).map(t=>[t,x[t]]));
const checkRetreat = x=>typeof x==='number'&&Object.hasOwn(RETREAT,x)?x:.25;
const checkMet = x=>Array.isArray(x)?x.filter(m=>typeof m?.id==='string'&&Object.hasOwn(MEETINGS,m.id)).map(m=>({id:m.id,floor:whole(m.floor),ok:m.ok===true})).slice(0,99):[];
const checkMember = x=>{                    // null when it is nobody. Up to 1.7 a party was a list of names, like 'knight'
  if(x?.kind==='me')return {kind:'me'};
  const id = typeof x==='string'?x:x?.kind==='hero'?x.id:null;
  return typeof id==='string'&&Object.hasOwn(HEROES,id)?hired(id):null;
};
const checkParty = x=>Array.isArray(x)?x.map(checkMember).filter((m,i,all)=>m&&(!isMe(m)||all.findIndex(y=>y&&isMe(y))===i)).slice(0,PARTY_SIZE+1):[];      // you are only one person

// 2.0 and 2.2 made the levels longer. An old save keeps every level, and how far it was on the way to the next one
const levelFor = (x,need)=>{let l = 1; while(l<MAX_LEVEL&&x>=need(l+1))l++; return l};
function newPace(x,factor=1,was=OLD_XP){   // factor = for reputation, which costs more than a skill
  const old = l=>was[l]*factor, now = l=>XP[l]*factor, l = levelFor(x,old);
  if(l>=MAX_LEVEL)return now(l)+Math.round(x-old(l));
  const size = now(l+1)-now(l);
  return now(l)+Math.min(size-1,Math.ceil((x-old(l))/(old(l+1)-old(l))*size));         // never a level for free
}
// The skills can grow more than your reputation should, so the headstart can be below 0
const headstartFor = (total,is,was=OLD_XP)=>newPace(total,CHARACTER_FACTOR,was)-is;
const CELLAR_WAS = [0,2,4,5,7];             // the old cellar, turned into a level for every store
const beforeTheGarden = d=>d?.unlocked?.shop===true&&!d.garden;                       // a save from before update 1.3
const beforeTheStars = d=>d?.unlocked?.foraging===true&&!d.done;                      // a save from before update 1.2
const beforeTheWell = d=>d?.unlocked?.brewing===true&&d.items?.water===undefined;    // a save from before there was water
// For a short while you could smith spare tools and had a rack for them. You get the full price for what you still had
const SPARE_TOOLS = {pan:40,ironAxe:50,ironPickaxe:65,ironBucket:60,ironRod:65,ironKettle:95,reinforcedAxe:165,reinforcedRod:170,
  steelPickaxe:425,steelAxe:380,steelRod:430,steelPan:450,steelKettle:580,
  silversteelAxe:770,silversteelRod:775,silversteelPickaxe:780,gildedAxe:1180,gildedRod:1185,gildedPickaxe:1190,moonstoneAxe:1300,moonstoneRod:1310};
// Up to 2.3 guests bought by themselves, and needed glasses and a rack to keep them in. You get back what you paid for those
const GLASS_COST = 10, RACK_COST = [40,150,600,3000];
const beforeSelling = d=>d?.unlocked?.brewing===true&&d.glasses!==undefined;
const beforeSellingGear = d=>d?.unlocked?.smithing===true&&d.adventurerIn!==undefined;       // up to 2.4 adventurers bought what you made to wear, all by themselves
const glassRefund = d=>whole(d.glasses)*GLASS_COST+RACK_COST.slice(0,whole(d.store?.rack)).reduce((n,x)=>n+x,0);
function restore(d){                       // turns any save into a valid one
  const s = newGame();
  if(!d||typeof d!=='object')return s;
  s.gold = whole(d.gold);
  s.savedAt = Math.min(num(d.savedAt,Date.now()),Date.now());
  s.intro = d.intro===true;
  s.oldAway = d.oldAway!==false;
  s.me = {name:cleanName(d.me?.name),...checkLook(d.me)};       // saves from before 1.8 get the look the innkeeper always had
  s.meFound = d.meFound===true;

  // items, xp and gear
  for(const k in ITEMS){
    s.items[k] = whole(d.items?.[k]);
    s.sold[k] = whole(d.sold?.[k]);
    s.made[k] = d.made?whole(d.made[k]):s.items[k]+s.sold[k];     // older saves get credit for what they can still show
    if(s.items[k]||s.sold[k]||d.seen?.[k])s.seen[k] = true;
  }
  const was = Object.hasOwn(PACES,d.pace)?PACES[d.pace]:d.pace>PACE?XP:OLD_XP, sameTable = was===XP, before = SKILLS.map(k=>whole(d.xp?.[k.id]));
  SKILLS.forEach((k,i)=>s.xp[k.id] = sameTable?before[i]:newPace(before[i],1,was));
  const sum = list=>list.reduce((n,x)=>n+x,0);
  const saved = Number.isFinite(d.headstart)?Math.max(-sum(before),Math.floor(d.headstart)):0;         // your reputation never goes below nothing
  s.headstart = sameTable?saved:headstartFor(sum(before)+(was===OLD_XP?0:saved),sum(Object.values(s.xp)),was);
  for(const k in GEAR){
    s[k] = whole(d[k]);
    if(s[k]>1){                 // from when tools still broke: you keep one and get gold for the rest
      s.gold += (s[k]-1)*SHOP[k].price;
      s[k] = 1;
    }
  }
  const noKitchenLocks = d.silverKettle===undefined;        // from before some drinks and dishes needed a better kettle, barrel or pan
  for(const g in TOOL_GROUPS)if(d.ownTools!==true||noKitchenLocks&&['kettle','barrel','pan'].includes(g)){         // from before: you get the tool for the best thing you could already do, so nothing closes again
    if(!TOOL_GROUPS[g].some(k=>s[k]))continue;
    const best = ACTIONS.filter(a=>a.requires===g&&a.tool&&(levelFor(s.xp[a.skill.id],xpFor)>=a.lvl||d.done?.[a.id]>0)).map(a=>TOOL_GROUPS[g].indexOf(a.tool));
    if(best.length&&!TOOL_GROUPS[g].slice(0,Math.min(...best)+1).some(k=>s[k]))s[TOOL_GROUPS[g][Math.min(...best)]] = 1;
  }
  if(d.basket===undefined){                                 // from before foraging had tools: everybody could do without, so you get what you need for free
    const can = skillOf('foraging').actions.filter(a=>a.requires&&(levelFor(s.xp.foraging,xpFor)>=a.lvl||d.done?.[a.id]>0)).map(a=>TOOL_GROUPS.basket.indexOf(toolFor(a)));
    if(can.length)s[TOOL_GROUPS.basket[Math.min(...can)]] = 1;
  }
  for(const k in SPARE_TOOLS)s.gold += whole(d.items?.[k])*SPARE_TOOLS[k];
  s.gold += STORE_SIZE.slice(1,1+whole(d.store?.tools)).reduce((n,x)=>n+x.cost,0);
  s.gold += glassRefund(d);
  for(const k of WOOD_SKILLS){
    const w = d.wood?.[k];
    if(w==='any'||WOODS.includes(w))s.wood[k] = w;
    if(num(d.heat?.[k]))s.heat[k] = Math.min(d.heat[k],Math.max(...Object.values(BURN)));
  }

  // the tavern
  s.hearth = Math.min(Math.max(1,whole(d.hearth)),HEARTH_COST.length+1);
  for(const k in STORES)s.store[k] = Math.min(whole(d.store?d.store[k]:CELLAR_WAS[Math.min(whole(d.cellar),4)]),(STORES[k].sizes||STORE_SIZE).length-1);
  if(d.store&&d.store.weapons===undefined)s.store.weapons = s.store.forge;       // up to 1.8 weapons were in the forge store, so the new rack is just as big
  if(beforeTheWell(d)){                    // a bucket and a full basin, so nothing you were doing stops
    s.smallBucket = 1;
    s.items.water = STORE_SIZE[0].max;
  }
  s.items.water = Math.min(s.items.water,STORE_SIZE[s.store.basin].max);
  if(s.items.water)s.seen.water = true;
  s.gardenFound = d.gardenFound===true;

  // unlocks and quests
  for(const k in UNLOCKS)s.unlocked[k] = d.unlocked?.[k]===true;
  for(const q of QUESTS)if(d.claimed?.[q.id]===true)s.claimed[q.id] = true;
  s.stats = d.stats
    ?{tools:whole(d.stats.tools),parties:whole(d.stats.parties),earned:whole(d.stats.earned)}
    :{tools:s.pan+s.ironAxe+s.ironPickaxe+s.ironKettle,parties:d.lastRun||d.run?1:0,earned:s.gold};

  s.stats.rack = Math.min(whole(d.store?.rack)||whole(d.stats?.rack),RACK_COST.length);
  s.stats.treats = whole(d.stats?.treats);
  s.stats.crumbs = Math.min(num(d.stats?.crumbs),1);

  s.stats.orders = whole(d.stats?.orders);
  s.stats.harvests = whole(d.stats?.harvests);

  // the garden and the orders
  if(Array.isArray(d.garden))s.garden = Array.from({length:Math.min(Math.max(3,d.garden.length),PLOT_COST.length)},(_,i)=>{
    const p = d.garden[i], c = Object.hasOwn(CROPS,p?.crop)&&CROPS[p.crop];
    return c&&whole(p.n)?{crop:p.crop,left:Math.min(num(p.left),c.sec),n:Math.min(whole(p.n),c.n)}:{crop:null,left:0,n:0};
  });
  if(Array.isArray(d.orders))s.orders = s.orders.map((o,i)=>{
    const x = d.orders[i], it = Object.hasOwn(ITEMS,x?.item)&&ITEMS[x.item], n = Math.min(whole(x?.n),50);
    return it&&(it.price||it.gearPrice)&&makerOf(x.item)&&n?{item:x.item,n,have:Math.min(whole(x.have),n),who:whole(x.who)%VILLAGERS.length,wait:0}:{...o,wait:Math.min(num(x?.wait),ORDER_WAIT)};
  });

  // stars, treasures, plans and your own table
  for(const id in ACT){
    const a = ACT[id], out = outOf(a);
    if(!getsStars(a))continue;
    const first = makerOf(out)===a, each = (a.out[out]||1)*(a.skill.id==='brewing'?s.hearth:1);
    s.done[id] = d.done?whole(d.done[id]):first&&out!=='water'?Math.floor((s.made[out]||0)/each):0;    // from before the stars: counted from what you made
  }
  for(const f in FINDS){
    if(d.finds?.[f]===true)s.finds[f] = true;
    else if(num(d.luck?.[f]))s.luck[f] = num(d.luck[f]);
  }
  for(const p of PLANS)if(d.plans?.[p.id]===true)s.plans[p.id] = true;
  s.festivals = Math.min(whole(d.festivals),60);
  for(const t of ['drink','dish']){
    const k = d.treat?.[t];
    if(!Object.hasOwn(TREATS,k)||TREATS[k].kind!==t)continue;
    s.treat[t] = k;
    s.treatLeft[t] = Math.min(num(d.treatLeft?.[t]),TREAT_SEC*Math.max(...PLANS.map(p=>p.treats||1)));
  }

  // the furniture
  s.roomFound = d.roomFound===true;
  for(const f in FURNITURE)if(d.furniture?.[f]===true)s.furniture[f] = true;
  for(const k in SPOTS){
    const f = d.room?.[k];
    if(s.furniture[f]===true&&FURNITURE[f].spot===k)s.room[k] = f;
  }

  // the slow pot
  s.potFound = d.potFound===true;
  const dish = Object.hasOwn(ACT,d.pot?.dish)&&ACT[d.pot.dish];
  if(dish&&dish.skill.id==='cooking'&&!dish.later)s.pot = {dish:dish.id,rest:Math.min(num(d.pot.rest,dish.sec*POT_SLOW),dish.sec*POT_SLOW)};

  // what you wear, and the expedition
  for(const slot in SLOTS)if(Object.hasOwn(WEAR,d.wear?.[slot])&&WEAR[d.wear[slot]].slot===slot)s.wear[slot] = d.wear[slot];
  if(!goTogether(s.wear.weapon,s.wear.armour)){s.items[s.wear.armour]++; s.wear.armour = null}
  s.along = d.along===true;
  for(const k in HEROES){
    s.waiting[k] = Math.min(whole(d.waiting?.[k]),Math.max(...PLANS.map(p=>p.waiting||0))+PARTY_SIZE+1);
    if(d.met?.[k]===true||s.waiting[k])s.met[k] = true;
    s.toward[k] = Math.min(num(d.toward?.[k]),HERO_EVERY);
  }
  s.party = checkParty(d.party);
  s.pack = checkPack(d.pack);
  s.bestFloor = whole(d.bestFloor);
  s.retreat = checkRetreat(d.retreat);
  for(const k in WEAR)if(rarityOf(k)==='legendary'){
    const n = Math.max(whole(d.legends?.[k]),s.items[k]+(Object.values(s.wear).includes(k)?1:0));
    if(n)s.legends[k] = n;
  }
  s.trail = Math.min(1,num(d.trail));
  s.wound = Math.min(num(d.wound),woundTime('deep'));
  s.hero.xp = d.hero?whole(d.hero.xp):heroNeed(DUNGEONS[placeOf(Math.max(1,s.bestFloor))].hero);      // who was deep in the cave already, may go back there
  let left = levelFor(s.hero.xp,heroNeed)-1;
  for(const t in TRAITS){s.hero[t] = Math.min(left,whole(d.hero?.[t])); left -= s.hero[t]}
  if(Object.hasOwn(DUNGEONS,d.place)&&s.hero.xp>=heroNeed(DUNGEONS[d.place].hero))s.place = d.place;
  const party = checkParty(d.run?.party);
  const runFloor = Math.max(1,whole(d.run?.floor)), runPlace = Object.hasOwn(DUNGEONS,d.run?.place)?d.run.place:placeOf(runFloor), {from,to} = DUNGEONS[runPlace];
  if(party.length)s.run = {
    party,
    paid:whole(d.run.paid), place:runPlace,
    floor:Math.min(to,Math.max(from,runFloor)),
    health:Math.min(num(d.run.health,1),9999),
    rest:Math.min(num(d.run.rest,placeSec(runPlace)),placeSec(runPlace)), retreat:checkRetreat(d.run.retreat),
    loot:checkLoot(d.run.loot), pack:checkPack(d.run.pack), met:checkMet(d.run.met)
  };
  if(d.lastRun)s.lastRun = {
    place:Object.hasOwn(DUNGEONS,d.lastRun.place)?d.lastRun.place:null, done:d.lastRun.done===true, lost:d.lastRun.lost===true, back:d.lastRun.back===true,
    paid:whole(d.lastRun.paid),
    floors:whole(d.lastRun.floors),
    record:d.lastRun.record===true,
    loot:checkLoot(d.lastRun.loot), met:checkMet(d.lastRun.met)
  };

  // what you were doing
  if(Object.hasOwn(ACT,d.active)&&!ACT[d.active].later){
    s.active = d.active;
    s.rest = Math.min(num(d.rest,ACT[d.active].sec),ACT[d.active].sec);
  }
  const canBeLast = (skill,id)=>Object.hasOwn(ACT,id)&&ACT[id].skill===skill&&getsStars(ACT[id]);
  for(const k of SKILLS){                  // saves from before 1.7.2: what you are doing now, or else the highest level you ever made
    const id = d.last?d.last[k.id]:canBeLast(k,s.active)?s.active:k.actions.filter(a=>s.done[a.id]).sort((a,b)=>b.lvl-a.lvl)[0]?.id;
    if(canBeLast(k,id))s.last[k.id] = id;
  }
  return s;
}

/* ---------- IN THIS BROWSER ---------- */
// Only one tab may play, or they save over each other. The tab that opened last writes its own number down, and the others stop.
const TAB_KEY = SAVE_KEY+'-tab', TAB_ID = Date.now().toString(36)+Math.random().toString(36).slice(2);
let saveProblem = null;                    // 'elsewhere' = another tab is playing now, 'failed' = this browser does not let us save
function claimSave(){try{localStorage.setItem(TAB_KEY,TAB_ID)}catch{}}
function playedElsewhere(){
  try{const t = localStorage.getItem(TAB_KEY); if(t&&t!==TAB_ID)saveProblem = 'elsewhere'}catch{}
  return saveProblem==='elsewhere';
}
function save(){                           // true when it worked
  if(playedElsewhere())return false;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(S)); saveProblem = null}
  catch{saveProblem = 'failed'}
  return !saveProblem;
}
let brokenSave = false;                    // there was a save, but nobody can read it
function load(){                           // a save that is damaged is put aside, so the new game does not wipe it out
  let text = null;
  try{
    text = localStorage.getItem(SAVE_KEY);
    const d = JSON.parse(text);
    if(!text||d&&typeof d==='object')return d;
  }catch{}
  if(text){
    brokenSave = true;
    try{localStorage.setItem(SAVE_KEY+'-broken',text)}catch{}
  }
  return null;
}
try{localStorage.removeItem('oude-taverne-v1')}catch{}        // drop the save of the old Dutch version

/* ---------- SAVE CODE ---------- */
// btoa only knows simple letters, so a name like Łukasz is written as \u0141ukasz. JSON.parse turns it back
const toCode = s=>btoa(JSON.stringify(s).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')));
function fromCode(code){                   // gives a valid game, or null when the code is wrong
  try{
    const d = JSON.parse(atob(code.trim()));
    return d?.v===2?restore(d):null;
  }catch{return null}
}
