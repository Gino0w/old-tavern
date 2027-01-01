/* ENGINE: the rules of the game. Nothing here touches the screen. */

let S;                                     // the current game: gold, items, xp and so on

const ACT = {};                            // every action by its id, with the skill it belongs to
SKILLS.forEach(s=>s.actions.forEach(a=>ACT[a.id]={requires:s.requires,...a,skill:s}));
const ACTIONS = Object.values(ACT);
const skillOf = id=>SKILLS.find(s=>s.id===id);
const outOf = a=>Object.keys(a.out)[0];                     // what an action makes
const makerOf = k=>ACTIONS.find(a=>a.out[k]);               // the first action that makes this item
const plainOf = k=>ITEMS[k]?.of||k;       // a fine sword is still a sword
const sourceOf = k=>{                      // the skill and level you need for an item. Rubbish comes up while fishing
  const a = makerOf(plainOf(k));
  if(WEAR[k]?.cost)return {skill:WEAR[k].skill,lvl:WEAR[k].lvl};               // a robe comes from the grocer, but you need the level to wear it
  return a?{skill:a.skill.id,lvl:a.lvl}:RUBBISH.some(r=>r.out[k])?{skill:'fishing',lvl:1}:null;
};

const WOODS = STORES.wood.items;   // cheapest first
const WOOD_SKILLS = SKILLS.filter(s=>s.actions.some(a=>a.in.wood)).map(s=>s.id);

/* ---------- LEVELS ---------- */
// same shape as Melvor but gentler: up to level 50 the xp per level doubles every 10 levels, after that every 7, just like Melvor
const XP = [0,0];
for(let l=1,s=0;l<120;l++){
  s += Math.floor(l+300*2**(Math.min(l,50)/10+Math.max(0,l-50)/7));
  XP[l+1] = Math.floor(s/4);
}
const MAX_LEVEL = 99;
const xpFor = l=>XP[l];
const totalXp = ()=>SKILLS.reduce((n,s)=>n+(S.xp[s.id]||0),0);
const characterLevel = ()=>{               // your reputation
  const x = totalXp();
  let l = 1;
  while(l<MAX_LEVEL&&x>=xpFor(l+1)*CHARACTER_FACTOR)l++;
  return l;
};
const level = id=>{
  let l = 1;
  while(l<MAX_LEVEL&&(S.xp[id]||0)>=xpFor(l+1))l++;
  return l;
};

/* ---------- UNLOCKS AND QUESTS ---------- */
const open = id=>!UNLOCKS[id]||S.unlocked[id]===true;
const nextUnlock = ()=>UNLOCK_ORDER.find(k=>!S.unlocked[k]);
const openQuests = ()=>QUESTS.filter(q=>!S.claimed[q.id]).slice(0,QUESTS_OPEN);
const questDone = q=>q.progress()>=q.max;
const skillsAt = l=>SKILLS.filter(s=>level(s.id)>=l).length;

/* ---------- POWER: everything that makes you better ---------- */
function power(kind,skill){                // sum of your quests, perks, treasures, treats, plans and furniture
  let n = 0;
  const add = p=>{const v = p[kind]; if(v)n += skill?(v[skill]||0)+(v.all||0):v};
  for(const q of QUESTS)if(S.claimed[q.id])add(q.power);
  for(const s in PERKS){
    if(!PERKS[s].some(p=>p[2][kind]))continue;
    const l = level(s);
    for(const p of PERKS[s])if(l>=p[0])add(p[2]);
  }
  for(const f in S.finds)add(FINDS[f].power);
  for(const x of SETS)if(x.needs.every(f=>S.finds[f]))add(x.power);
  for(const t in S.treat)if(S.treatLeft[t]>0)add(TREATS[S.treat[t]].power);
  for(const p of PLANS)if(S.plans[p.id])add(p.power);
  for(const s in S.room)add(FURNITURE[S.room[s]].power);
  if(S.festivals&&!skill)n += (FESTIVAL.power[kind]||0)*S.festivals;
  return n;
}
const andList = a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]||'';
const pct = x=>Math.round(x*100)+'%';
const POWER_TEXT = {                       // how each kind of power reads
  speed:(x,who)=>`${who} ${pct(x)} faster`,
  yield:(x,who)=>`+${pct(x)} from ${who}`,
  save:(x,who)=>`${pct(x)} chance to keep your ingredients with ${who}`,
  double:(x,who)=>`+${pct(x)} chance of double with ${who}`,
  wood:(x,who)=>`${who} needs ${x} less wood`,
  price:x=>`guests pay ${pct(x)} more`,
  guests:x=>`guests come ${pct(x)} faster`,
  xp:x=>`+${pct(x)} xp on everything`,
  finds:x=>`treasures turn up ${pct(x)} faster`,
  heroes:x=>`${pct(x)} more adventurers stay at the bar`,
  caveGold:x=>`+${pct(x)} gold from the cave`,
  partyPower:x=>`your parties have ${pct(x)} more power`,
  partyHealth:x=>`your parties have ${pct(x)} more health`,
  seat:x=>`${x} more seat in your party`
};
function powerText(p){
  const parts = Object.entries(p).flatMap(([kind,v])=>{
    if(typeof v!=='object')return POWER_TEXT[kind](v);
    const amounts = [...new Set(Object.values(v))];                // skills with the same amount go together
    return amounts.map(x=>POWER_TEXT[kind](x,andList(Object.keys(v).filter(s=>v[s]===x)
      .map(s=>s==='all'?'everything you do':skillOf(s).name.toLowerCase()))));
  });
  const t = andList(parts);
  return t&&t[0].toUpperCase()+t.slice(1);
}
const planText = p=>[powerText(p.power),p.extra&&`When a store is full, he buys what you gather for ${pct(p.extra)} of the price. You learn half as much then, but you never have to stop, also when you are away`,p.keep&&`Guests leave ${p.keep} of your own drink and dish for you instead of ${TREAT_KEEP}, enough for ${p.keep*TREAT_SEC/3600} hours`,
  p.waiting&&`${p.waiting} of each kind of adventurer can wait at the bar`,p.offline&&`Your tavern keeps going for ${p.offline} hours while you are away instead of ${MAX_OFFLINE/3600}`].filter(Boolean).join('. ');
const rewardText = q=>q.reward||powerText(q.power);
const whereText = w=>w.floor?`In the cave, on floor ${w.floor} or deeper`:w.guest?'Something a guest may leave behind'   // where you can find a treasure
  :MONSTER_LOOT[w.action]?`From ${ACT[w.action].name.toLowerCase()}`:w.action?`While you ${ACT[w.action].name.toLowerCase()}`:`${skillOf(w.skill).name}${w.lvl>1?`, with anything from level ${w.lvl} up`:', with anything you do there'}`;
const planOf = key=>PLANS.find(p=>p[key]&&S.plans[p.id])?.[key];
const plansOnSale = ()=>PLANS.filter(p=>!S.plans[p.id]).slice(0,PLANS_OPEN);
const festivalCost = ()=>Math.round(FESTIVAL.cost*FESTIVAL.grow**S.festivals/1000)*1000;
const maxWaiting = ()=>planOf('waiting')||MAX_WAITING;
const maxOffline = ()=>(planOf('offline')||0)*3600||MAX_OFFLINE;
const treatKeep = ()=>planOf('keep')||TREAT_KEEP;

/* ---------- FURNITURE ---------- */
const roomOpen = ()=>open('smithing');         // by then you have enough guests to look for a seat

/* ---------- STARS ---------- */
const getsStars = a=>!a.later&&!Object.keys(a.out).some(k=>GEAR[k]);          // a tool you make only once
const stars = a=>getsStars(a)?STARS.filter(n=>(S.done[a.id]||0)>=n).length:0;
const totalStars = ()=>ACTIONS.reduce((n,a)=>n+stars(a),0);
const maxStars = ()=>ACTIONS.filter(getsStars).length*STARS.length;
const gathers = a=>!Object.keys(a.in).length;               // needs no ingredients

/* ---------- TOOLS ---------- */
const ownedKey = k=>k==='glass'?'glasses':k;                // under which name the save counts it
const owned = k=>S[ownedKey(k)];
const currentTool = g=>TOOL_GROUPS[g].find(k=>owned(k)>0);  // which one you are using now
const missingTool = a=>a.requires&&!currentTool(a.requires);
const isTool = k=>k!=='glass';                              // you need a tool only once
const hasTool = k=>{                       // you have this one, or a better one
  const group = Object.values(TOOL_GROUPS).find(g=>g.includes(k)), best = group?group.findIndex(x=>owned(x)>0):-1;
  return best>=0&&best<=group.indexOf(k);
};
const bucketSize = ()=>GEAR[currentTool('bucket')]?.water||GEAR.smallBucket.water;

/* ---------- WHAT YOU WEAR ---------- */
const WEAR_ORDER = Object.keys(WEAR);
const wearStat = stat=>Object.values(S.wear).reduce((n,k)=>n+(WEAR[k]?.[stat]||0),0);
const canWear = k=>!WEAR[k].skill||open(WEAR[k].skill)&&level(WEAR[k].skill)>=WEAR[k].lvl;
// You are a fighter or a mage. Your weapon decides, or else your armour or robe, or else what you are best at
const myStyle = ()=>WEAR[S.wear.weapon]?.skill||WEAR[S.wear.armour]?.skill||(level('magic')>level('combat')?'magic':'combat');
const weaponFor = skill=>WEAR[S.wear.weapon]?.skill===skill?WEAR[S.wear.weapon].power:0;
const hasRobe = k=>S.items[k]>0||S.wear.armour===k;
function keptForYou(k){                    // of every kind (a sword, a staff, armour) nobody buys the best one, or the best one you can already wear
  if(!open('combat')||!WEAR[k])return 0;
  const {slot,skill} = WEAR[k], kind = WEAR_ORDER.filter(x=>WEAR[x].slot===slot&&WEAR[x].skill===skill), worn = kind.indexOf(S.wear[slot]);
  const better = kind.filter((x,i)=>i>worn&&S.items[x]>0);
  return k===better.at(-1)||k===better.filter(canWear).at(-1)?1:0;
}
// Quality: every one you make can turn out better
const qualityChance = (a,q)=>Math.max(0,QUALITY[q].chance+QUALITY[q].perLevel*(level(a.skill.id)-a.lvl));
function rollQuality(a,k,n){               // gives how many of each: {sword:3,swordFine:1}
  const got = {};
  for(let i=0;i<n;i++){
    const x = Math.random(), master = qualityChance(a,'Master'), id = x<master?k+'Master':x<master+qualityChance(a,'Fine')?k+'Fine':k;
    got[id] = (got[id]||0)+1;
  }
  return got;
}
const fightsWon = ()=>skillOf('combat').actions.reduce((n,a)=>n+(S.done[a.id]||0),0);
const spellsCast = ()=>skillOf('magic').actions.reduce((n,a)=>n+(S.done[a.id]||0),0);
const wearText = k=>{
  const {power:p,health,gold,skill} = WEAR[k];
  return [p&&`+${p} power, and you ${skill==='magic'?'cast spells':'fight'} ${pct(p*WEAPON_SPEED)} faster`,health&&`+${health} health`,gold&&`+${pct(gold)} gold from expeditions you join`].filter(Boolean).join(', ');
};

/* ---------- STOCK AND GOLD ---------- */
const woodsFor = skill=>S.wood[skill]==='any'?WOODS:[S.wood[skill]];         // 'any' burns the cheapest first
const stockOf = (k,skill)=>k==='wood'      // better logs burn longer, so they count for more
  ?woodsFor(skill).reduce((n,h)=>n+(S.items[h]||0)*BURN[h],S.heat[skill]||0):S.items[k]||0;
function burn(n,skill){                    // puts logs on the fire until it is warm enough
  let heat = S.heat[skill]||0;
  for(const h of woodsFor(skill))while(heat<n&&S.items[h]>0){S.items[h]--; heat += BURN[h]}
  S.heat[skill] = Math.max(0,heat-n);
}
function take(k,n,skill){
  if(k==='wood')burn(n,skill);
  else S.items[k] = Math.max(0,(S.items[k]||0)-n);
}
const storeOf = k=>Object.keys(STORES).find(s=>STORES[s].items.includes(k));      // undefined for tools
const sizesOf = s=>STORES[s].sizes||STORE_SIZE;
const storeMax = s=>sizesOf(s)[S.store[s]].max;
const nextSize = s=>sizesOf(s)[S.store[s]+1];                // undefined when it can not grow any more
const roomForGlasses = ()=>Math.max(0,storeMax('rack')-S.glasses);
const storeUsed = s=>s==='rack'?S.glasses:STORES[s].items.reduce((n,k)=>n+(S.items[k]||0),0);
const storeFull = s=>storeUsed(s)>=storeMax(s);
const storeUpgrades = ()=>Object.keys(STORES).reduce((n,s)=>n+S.store[s],0);
const earn = n=>{S.gold += n; S.stats.earned += n};
const priceOf = k=>Math.round(ITEMS[k].price*(1+power('price')));
const paidFor = k=>ITEMS[k].price?priceOf(k):ITEMS[k].adventurerPrice;       // what a guest or adventurer really pays

/* ---------- ACTIONS ---------- */
const toolSpeed = a=>a.requires?GEAR[currentTool(a.requires)]?.fast||0:0;
const duration = a=>a.sec/(1+toolSpeed(a)+stars(a)*STAR_SPEED+power('speed',a.skill.id)+(a.skill.trains?weaponFor(a.skill.id)*WEAPON_SPEED:0));       // all speed adds up
const ingredients = a=>{                   // what it really costs you, with less wood when you have the perk
  const less = a.in.wood&&power('wood',a.skill.id);
  if(!less)return a.in;
  const {wood,...rest} = a.in;
  return wood>less?{...rest,wood:wood-less}:rest;
};
const saveChance = a=>gathers(a)?0:power('save',a.skill.id)+(stars(a)>=STAR_SAVE.from?STAR_SAVE.chance:0);
const xpOf = a=>Math.round(a.xp*(1+power('xp')));
const bonus = a=>a.skill.id==='brewing'&&!a.out.water?S.hearth-1:0;       // a bigger hearth helps every drink, also from the barrel
const amountOf = (a,k)=>k==='water'?bucketSize():a.out[k]+bonus(a);        // how much one action makes
const withChance = n=>Math.floor(n+Math.random());          // 1.25 gives 1, and one time in four 2
const doubleChance = a=>{                  // each level above the action's requirement adds chance
  if(!getsStars(a)||a.out.water)return 0;
  const l = level(a.skill.id), s = stars(a);
  const base = DOUBLE.skills.includes(a.skill.id)&&l>=DOUBLE.from?Math.min(DOUBLE.max,(l-a.lvl)*DOUBLE.perLevel):0;
  const extra = power('double',a.skill.id)+(s>=STAR_DOUBLE.from?STAR_DOUBLE.chance:0)+(gathers(a)&&s>=STAR_SAVE.from?STAR_SAVE.chance:0);
  return Math.round(base+extra*100);
};
const rubbishChance = ()=>Math.max(RUBBISH_CHANCE.min,RUBBISH_CHANCE.start-(level('fishing')-1)*RUBBISH_CHANCE.perLevel);
const pullUpRubbish = a=>a.skill.id==='fishing'&&Math.random()<rubbishChance()?pick(RUBBISH):null;        // null = a real fish
const soldAsExtra = a=>gathers(a)&&planOf('extra')&&ITEMS[outOf(a)]?.sellPrice;       // the grocer's boy takes what does not fit
const isFull = a=>{                       // what a recipe uses up from the same store makes room first
  if(a.skill.trains||soldAsExtra(a)||orderFor(outOf(a)))return false;         // you can always fight or cast a spell, and leave behind what does not fit
  const s = storeOf(outOf(a));
  if(!s)return false;
  const freed = Object.entries(ingredients(a)).reduce((n,[k,q])=>n+(STORES[s].items.includes(k)?q:0),0);
  return storeUsed(s)-freed>=storeMax(s);
};
const alreadyHave = a=>Object.keys(a.out).some(k=>GEAR[k]&&hasTool(k));             // one is enough
const hasIngredients = a=>Object.entries(ingredients(a)).every(([k,n])=>stockOf(k,a.skill.id)>=n);
const canMake = a=>!missingTool(a)&&!alreadyHave(a)&&!isFull(a)&&hasIngredients(a);
function stopReason(a){
  const out = outOf(a), name = (ITEMS[out]?.name||a.name).toLowerCase();
  if(alreadyHave(a))return `you have ${/^[aeiou]/.test(name)?'an':'a'} ${name}`;
  if(isFull(a))return `your ${STORES[storeOf(out)].name.toLowerCase()} is full`;
  if(missingTool(a))return `you need a ${a.requires}`;
  if(a.in.water&&(S.items.water||0)<a.in.water)return `out of water for ${name}`;
  return `out of ingredients for ${name}`;
}
function stopAction(a,ev){
  S.active = null;
  ev.stopped = stopReason(a);
}
function gainXp(skill,n,ev){               // every bit of xp comes in here, so a new level or perk is always noticed
  const before = level(skill), repBefore = characterLevel();
  S.xp[skill] = (S.xp[skill]||0)+Math.round(n);
  const after = level(skill);
  if(after>before){
    ev.levels[skill] = after;
    for(const p of PERKS[skill])if(before<p[0]&&after>=p[0])ev.perks.push([skill,p]);
  }
  if(characterLevel()>repBefore)ev.charLevel = characterLevel();
}
function makeOnce(a,ev,learned=1){         // uses the ingredients and gives what it makes. learned = part of the xp you get. Gives true when it was double
  const skill = a.skill.id;
  const rubbish = pullUpRubbish(a), out = rubbish?rubbish.out:a.out;
  const times = !rubbish&&Math.random()*100<doubleChance(a)?2:1;
  const cost = ingredients(a), kept = Math.random()<saveChance(a);
  if(kept)ev.kept++;
  else for(const k in cost)take(k,cost[k],skill);
  if(rubbish)ev.rubbish = rubbish;
  for(const k in out){
    let n = rubbish?out[k]:withChance(amountOf(a,k)*times*(1+power('yield',skill)));
    const s = storeOf(k);
    if(s&&gathers(a)){                     // you leave behind what does not fit, or sell it
      const room = Math.max(0,storeMax(s)-storeUsed(s)), extra = Math.max(0,n-room);
      if(extra&&soldAsExtra(a)){
        S.stats.crumbs += extra*ITEMS[k].sellPrice*planOf('extra');               // half coins are saved up
        const gold = Math.floor(S.stats.crumbs);
        S.stats.crumbs -= gold;
        earn(gold);
        ev.extra += extra; ev.extraGold += gold;
        if(!room&&!rubbish&&!a.skill.trains)learned *= FULL_XP;
      }
      n -= extra;
    }
    if(GEAR[k]){
      S[ownedKey(k)] += n;
      S.stats.tools += n;
      ev.made[k] = (ev.made[k]||0)+n;
    }else for(const [x,m] of Object.entries(WEAR[k]?rollQuality(a,k,n):{[k]:n})){
      S.items[x] = (S.items[x]||0)+m-giveToOrder(x,m,ev);
      S.made[x] = (S.made[x]||0)+m;
      ev.made[x] = (ev.made[x]||0)+m;
      if(x!==k)for(let i=0;i<m;i++)ev.better.push(x);
    }
  }
  if(a.gold){earn(a.gold); ev.fightGold += a.gold}
  const had = stars(a);
  S.done[a.id] = (S.done[a.id]||0)+1;
  if(stars(a)>had)ev.stars[a.id] = stars(a);
  gainXp(skill,xpOf(a)*learned,ev);
  return times>1;
}
function finishAction(a,ev){               // what you are doing yourself
  if(!canMake(a)){stopAction(a,ev);return}
  if(makeOnce(a,ev))ev.doubled++;
  look(w=>w.action===a.id||w.skill===a.skill.id&&a.lvl>=w.lvl,a.sec,ev);
  S.rest = duration(a);
  if(!canMake(a))stopAction(a,ev);
}

/* ---------- SLOW POT ---------- */
const potOpen = ()=>open('cooking')&&level('cooking')>=POT_LEVEL;
const potAction = ()=>ACT[S.pot.dish];     // undefined when the pot is empty
const potTime = a=>duration(a)*POT_SLOW;
const potCooks = ()=>{const a = potAction(); return !!a&&canMake(a)};             // when not, it waits and goes on by itself later
function finishPot(ev){
  const a = potAction();
  makeOnce(a,ev,POT_XP);
  ev.pot++;
  S.pot.rest = potTime(a);
}

/* ---------- TREASURES ---------- */
function look(here,amount,ev){             // amount = how much work it was: seconds, floors or guests
  for(const f in FINDS){
    if(S.finds[f]||!here(FINDS[f].where))continue;
    S.luck[f] = (S.luck[f]||0)+amount*(1+power('finds'));
    if(Math.random()>=amount*(1+power('finds'))/FINDS[f].after&&S.luck[f]<FINDS[f].after*FIND_SURE)continue;
    S.finds[f] = true;
    delete S.luck[f];
    ev.finds.push(f);
  }
}

/* ---------- GARDEN ---------- */
const gardenOpen = ()=>open('shop')&&(level('foraging')>=GARDEN_LEVEL||S.garden.length>3||S.stats.harvests>0);
const cropLevel = k=>makerOf(k).lvl;
const cropOpen = k=>level('foraging')>=cropLevel(k);
const plotReady = p=>!!p.crop&&p.left<=0;
const plotsReady = ()=>S.garden.filter(plotReady).length;
function growGarden(sec,ev){
  for(const p of S.garden){
    if(!p.crop||p.left<=0)continue;
    p.left = Math.max(0,p.left-sec);
    if(!p.left)ev.grown++;
  }
}
function plant(p,k){                       // true when it worked
  if(p.crop||!CROPS[k]||!cropOpen(k)||S.gold<CROPS[k].cost)return false;
  S.gold -= CROPS[k].cost;
  p.crop = k; p.left = CROPS[k].sec; p.n = CROPS[k].n;
  return true;
}
function harvest(p,ev){                     // what does not fit stays on the plot. Gives how much you took
  if(!plotReady(p))return 0;
  const k = p.crop, n = Math.min(p.n,Math.max(0,storeMax('pantry')-storeUsed('pantry')));
  if(!n)return 0;
  S.items[k] = (S.items[k]||0)+n;
  S.made[k] = (S.made[k]||0)+n;
  gainXp('foraging',n*GARDEN_XP*makerOf(k).xp*(1+power('xp')),ev);
  p.n -= n;
  if(!p.n){p.crop = null; S.stats.harvests++}
  return n;
}

/* ---------- ORDERS ---------- */
const ordersOpen = ()=>open('brewing')&&open('cooking');
const orderDone = o=>!!o.item&&o.have>=o.n;
const orderFor = k=>S.orders.find(o=>o.item===k&&o.have<o.n);
const orderAction = o=>makerOf(o.item);
const orderGold = o=>Math.round(o.n*paidFor(o.item)*ORDER_PAYS);
const orderXp = o=>{const a = orderAction(o); return Math.round(o.n/a.out[o.item]*xpOf(a)*ORDER_XP)};
const pick = a=>a[Math.floor(Math.random()*a.length)];
function newOrder(o){                      // something you can make now, mostly your better recipes
  const can = ACTIONS.filter(a=>{
    const k = outOf(a), it = ITEMS[k];
    return !a.later&&(it?.price||it?.adventurerPrice)&&open(a.skill.id)&&level(a.skill.id)>=a.lvl&&!missingTool(a)&&!S.orders.some(x=>x.item===k);
  }).sort((a,b)=>a.lvl-b.lvl).slice(-6);
  if(!can.length)return;
  o.item = outOf(pick(can));
  o.n = pick(ORDER_SIZE[ITEMS[o.item].price?'served':'smithed']);
  o.have = 0;
  o.who = Math.floor(Math.random()*VILLAGERS.length);
}
function giveToOrder(k,n,ev){              // gives how many went to an order
  const o = orderFor(k);
  if(!o)return 0;
  const give = Math.min(n,o.n-o.have);
  o.have += give;
  S.sold[k] = (S.sold[k]||0)+give;
  if(orderDone(o)&&ev)ev.orders.push(k);
  return give;
}
function finishOrder(o,ev){                 // pays, and gives {gold,xp}. Gives null when it is not ready
  if(!orderDone(o))return null;
  const gold = orderGold(o), xp = orderXp(o), skill = orderAction(o).skill.id;
  earn(gold);
  gainXp(skill,xp,ev);
  S.stats.orders++;
  o.item = null; o.wait = ORDER_WAIT;
  return {gold,xp,skill};
}
function waitForOrders(sec){
  if(!ordersOpen())return;
  for(const o of S.orders){
    if(o.item)continue;
    o.wait = Math.max(0,o.wait-sec);
    if(!o.wait)newOrder(o);
  }
}

/* ---------- YOUR TABLE ---------- */
const treatStock = k=>S.keep[k]?Infinity:(Object.values(S.treat).includes(k)?treatKeep():0)+(Object.values(S.pack).includes(k)?partySize():0);       // guests leave this many for you and your party
function takeTreats(ev){                   // the next one, when the last one is finished
  for(const t in S.treat){
    const k = S.treat[t];
    if(S.treatLeft[t]>0||!S.items[k])continue;
    S.items[k]--;
    S.treatLeft[t] = TREAT_SEC;
    S.stats.treats++;
    ev.treats++;
  }
}

/* ---------- GUESTS ---------- */
const guestTime = ()=>guestSec(characterLevel())/(1+power('guests'));
function sellOne(k,ev){
  const p = paidFor(k);
  S.items[k]--;
  S.sold[k] = (S.sold[k]||0)+1;
  earn(p);
  ev.sold++;
  ev.gold += p;
  ev.lastSold = k;
}
const cleanGlasses = ()=>S.glasses-S.glassesInUse.length-S.dirty;
function guest(ev){                        // picks something at random; a drink needs a clean glass
  const cleanGlass = cleanGlasses()>0;
  const choices = Object.keys(ITEMS).filter(k=>ITEMS[k].price&&S.items[k]>treatStock(k)&&(!ITEMS[k].glass||cleanGlass));
  if(!choices.length)return;
  const k = choices[Math.floor(Math.random()*choices.length)];
  if(ITEMS[k].glass)S.glassesInUse.push(DRINK_SEC);
  sellOne(k,ev);
  adventurerStays(k,ev);
  look(w=>w.guest,1,ev);
}
const heroEvery = ()=>Math.max(1,HERO_EVERY/(1+power('heroes')));                // may be 2.7: what is left over counts for the next one
const drinksToGo = k=>S.met[k]?Math.max(1,Math.ceil(heroEvery()-(S.toward[k]||0)-1e-9)):1;        // how many more you have to sell
function adventurerStays(drink,ev){         // whoever bought this drink may be an adventurer looking for work
  const k = Object.keys(HEROES).find(h=>HEROES[h].drink===drink);
  if(!k||!open('expedition')||!heroKnown(k)||(S.waiting[k]||0)>=maxWaiting())return;
  S.toward[k] = (S.toward[k]||0)+1;
  if(S.met[k]&&S.toward[k]<heroEvery()-1e-9)return;
  S.toward[k] = S.met[k]?Math.max(0,S.toward[k]-heroEvery()):0;
  S.met[k] = true;
  S.waiting[k] = (S.waiting[k]||0)+1;
  ev.arrived[k] = (ev.arrived[k]||0)+1;
}
const WEAPONS = Object.keys(ITEMS).filter(k=>ITEMS[k].adventurerPrice).sort((a,b)=>ITEMS[b].adventurerPrice-ITEMS[a].adventurerPrice);
function adventurer(ev){                   // buys the best thing the smith has made
  const k = WEAPONS.find(k=>S.items[k]>keptForYou(k));
  if(k)sellOne(k,ev);
}
const buyerTime = ()=>buyerSec(characterLevel());
const spareToSell = ()=>STORES.weapons.items.map(k=>[k,Math.max(0,(S.items[k]||0)-keptForYou(k))]).filter(([k,n])=>n&&ITEMS[k].adventurerPrice);
const spareGold = list=>Math.floor(list.reduce((n,[k,m])=>n+m*ITEMS[k].adventurerPrice,0)*GROCER_PAYS);
function returnGlasses(step,ev){
  const before = S.glassesInUse.length;
  S.glassesInUse = S.glassesInUse.map(x=>x-step).filter(x=>x>1e-9);
  const returned = before-S.glassesInUse.length;
  ev.cleaned += returned;
  S.dirty += returned;
}
function rinseGlasses(ev){                 // happens by itself, as long as there is water
  const n = Math.min(S.dirty,Math.floor((S.items.water||0)/RINSE_WATER));
  S.dirty -= n;
  S.items.water -= n*RINSE_WATER;
  ev.cleaned += n;
}

/* ---------- EXPEDITION ---------- */
const waitingTotal = ()=>Object.values(S.waiting).reduce((n,x)=>n+x,0);
const partySize = ()=>PARTY_SIZE+power('seat');
const heroKnown = k=>characterLevel()>=HEROES[k].reputation;
const heroGrowth = k=>Math.min(HERO_MAX,Math.max(1,1+(characterLevel()-HEROES[k].reputation)*HERO_GROWTH));
// Somebody in a party is {kind, ...what that kind needs}: a hired adventurer, {kind:'hero',id:'knight'}, or you, {kind:'me'}
const hired = id=>({kind:'hero',id});
const isMe = m=>m.kind==='me';
const MEMBER_KINDS = {
  me:()=>{
    const style = myStyle(), l = level(style);
    return {name:S.me.name||'You',look:S.me,style,power:Math.round(MY_POWER(l)+wearStat('power')),health:Math.round(MY_HEALTH[style](l)+wearStat('health')),heal:Math.round(MY_HEAL[style](l)),gold:wearStat('gold')};
  },
  hero:({id})=>{
    const h = HEROES[id], growth = heroGrowth(id);
    return {...h,art:id,power:Math.round(h.power*growth),health:Math.round(h.health*growth)};
  }
};
// The only place that knows what somebody in a party looks like and can do. art and color are for the drawing. Only who asks a wage gets one
const member = m=>({wage:0,power:0,health:0,ore:0,gold:0,heal:0,...MEMBER_KINDS[m.kind](m)});
const partyWage = party=>party.reduce((n,m)=>n+member(m).wage,0);
const partyStat = (party,stat,pack={})=>{  // pack = what they eat and drink on the way
  const sum = party.reduce((n,m)=>n+member(m)[stat],0), extra = Object.values(pack).reduce((n,k)=>n+(PACK[k][stat]||0),0);
  return stat==='power'?Math.round(sum*(1+power('partyPower')+extra)):stat==='health'?Math.round(sum*(1+power('partyHealth')+extra)):sum+extra;
};
const runStat = stat=>partyStat(S.run.party,stat,S.run.pack);
const packFor = party=>Object.fromEntries(Object.entries(S.pack).filter(([,k])=>party.length&&S.items[k]>=party.length));       // one for everybody, or they go without
const packText = k=>Object.entries(PACK[k]).map(([stat,x])=>stat==='heal'?`+${x} health after every floor`:`+${pct(x)} ${stat}`).join(', ');
const isBoss = floor=>floor%5===0;
const monsterOn = floor=>{const list = deepOf(MONSTERS,floor); return isBoss(floor)?deepOf(BOSSES,floor):list[floor%list.length]};
const addLoot = (k,n)=>{S.run.loot[k] = (S.run.loot[k]||0)+n};
const bringsGold = ()=>(1+runStat('gold'))*(1+power('caveGold'));
function finishFloor(ev){                  // one floor of the expedition is over
  const r = S.run, f = r.floor, luck = ()=>.8+Math.random()*.4;
  ev.floor = true;
  r.health -= Math.round(floorDamage(f,runStat('power'))*luck());
  if(r.health<=0){endRun(ev);return}
  const chest = isBoss(f)?f*10*Math.random():0;
  addLoot('gold',Math.round((floorGold(f)+chest)*luck()*bringsGold()));
  for(let i=0;i<lootTimes(f);i++){          // what lies deeper is there in small amounts at first
    const k = pick(lootOn(f));
    addLoot(k,Math.floor(floorOre(f-CAVE_LOOT[k])*(1+runStat('ore'))+Math.random()));
  }
  r.health = Math.min(runStat('health'),r.health+runStat('heal'));
  if(f%MEET_EVERY===0)meet(ev);
  look(w=>w.floor&&f>=w.floor,1,ev);
  if(r.party.some(isMe))gainXp(myStyle(),floorXp(f)*(1+power('xp')),ev);
  r.floor++;
  r.rest = floorSec(r.floor);
}
function meet(ev){                         // something on the way that asks for a skill
  const r = S.run, f = r.floor, id = pick(Object.keys(MEETINGS)), m = MEETINGS[id];
  const you = r.party.some(isMe)&&open(m.skill)&&level(m.skill)>=meetLevel(f), ok = you||r.party.some(x=>HEROES[x.id]?.can===id);
  r.met.push({id,floor:f,ok});
  if(!ok)return;
  const loot = m.loot?.(f)||{};
  for(const k in loot)addLoot(k,k==='gold'?Math.round(loot[k]*bringsGold()):loot[k]);
  if(m.heal)r.health = Math.min(runStat('health'),r.health+Math.round(runStat('health')*m.heal));
  if(you)gainXp(m.skill,meetLevel(f)*MEET_XP*(1+power('xp')),ev);
}
function endRun(ev){                       // they flee home, or you call them back. You keep everything they found
  const r = S.run, floors = r.floor-1;
  earn(r.loot.gold);
  for(const k in r.loot)if(k!=='gold')S.items[k] = (S.items[k]||0)+r.loot[k];
  S.lastRun = {floors,paid:r.paid,loot:r.loot,met:r.met,record:floors>S.bestFloor};
  S.bestFloor = Math.max(S.bestFloor,floors);
  S.run = null;
  ev.run = S.lastRun;
}

/* ---------- YOUR CHARACTER ---------- */
// Only plain text: the signs that mean something in HTML are left out, so a name is safe on every screen, also from a save code of somebody else
const cleanName = x=>typeof x==='string'?[...x.replace(/[<>&"]|\p{C}/gu,'').replace(/\s+/g,' ').trim()].slice(0,NAME_MAX).join('').trim():'';
const checkLook = x=>Object.fromEntries(Object.keys(LOOKS).map(part=>[part,typeof x?.[part]==='string'&&Object.hasOwn(LOOKS[part].options,x[part])?x[part]:FIRST_LOOK[part]]));

/* ---------- WHAT YOU CHOOSE ---------- */
// Everything you can do yourself. Each rule checks if it is allowed, and only then changes your game.
// It gives back what happened, or null (or 0) when it is not allowed. Then nothing has changed.
function pay(cost){                        // true when you had enough
  if(!(S.gold>=cost))return false;
  S.gold -= cost;
  return true;
}
function openNextPlace(){                  // gives the id of the place that opens
  const k = nextUnlock(), u = UNLOCKS[k];
  if(!u||u.progress()<u.max)return null;
  S.unlocked[k] = true;
  if(k==='combat')joinParty();
  return k;
}

// your character
function changeMe(x){                      // gives your character. It needs a name
  const name = cleanName(x?.name);
  if(!name)return null;
  S.me = {name,...checkLook(x)};
  return S.me;
}

function wearItem(k){                      // what you wore there goes back to your stock, and so does what does not go with it
  const w = Object.hasOwn(WEAR,k)&&WEAR[k];
  if(!w||!open('combat')||!canWear(k)||!S.items[k]||S.wear[w.slot]===k)return null;
  S.items[k]--;
  takeOff(w.slot);
  S.wear[w.slot] = k;
  if(w.skill)for(const slot in SLOTS)if(!goTogether(S.wear[slot],k))takeOff(slot);
  return k;
}
const goTogether = (a,b)=>!WEAR[a]?.skill||!WEAR[b]?.skill||WEAR[a].skill===WEAR[b].skill;       // a sword and a robe do not
function buyRobe(k){                       // gives what you paid. One of each is enough
  const cost = Object.hasOwn(WEAR,k)&&WEAR[k].cost;
  if(!cost||!open('shop')||!open(WEAR[k].skill)||hasRobe(k)||!pay(cost))return null;
  S.items[k] = (S.items[k]||0)+1;
  return cost;
}
function takeOff(slot){                    // gives what you took off
  const k = S.wear[slot];
  if(!k)return null;
  S.items[k] = (S.items[k]||0)+1;
  S.wear[slot] = null;
  return k;
}

// your work
function beginAction(id){
  const a = ACT[id];
  if(!a||a.later||!open(a.skill.id)||level(a.skill.id)<a.lvl||!canMake(a))return null;
  S.active = id;
  if(getsStars(a))S.last[a.skill.id] = id;                   // for the button on the Tavern screen. Not for tools, you make those only once
  S.rest = duration(a);
  return a;
}
function endAction(){S.active = null}
function chooseWood(skill,k){              // which wood you burn there
  if(!WOOD_SKILLS.includes(skill)||k!=='any'&&!WOODS.includes(k))return null;
  S.wood[skill] = k;
  return k;
}
function putInPot(id){                     // the same dish again takes it out
  const a = ACT[id], on = S.pot.dish===id;
  if(!a||!on&&(!potOpen()||a.later||a.skill.id!=='cooking'||level('cooking')<a.lvl))return null;
  S.pot = on?{dish:null,rest:0}:{dish:id,rest:potTime(a)};
  return S.pot;
}
function keepItem(k){                      // guests no longer buy this drink or dish. The same one again puts it back on sale
  if(!Object.hasOwn(ITEMS,k)||!ITEMS[k].price)return null;
  if(S.keep[k])delete S.keep[k];
  else S.keep[k] = true;
  return S.keep;
}
function putOnTable(k){                    // your own drink or dish. The same one again takes it away
  if(!TREATS[k])return null;
  const t = TREATS[k].kind, on = S.treat[t]===k;
  S.treatLeft[t] = 0;
  if(on)delete S.treat[t];
  else S.treat[t] = k;
  return S.treat;
}

// the shop, the stores and the tavern
function buyItem(k,n=1){                   // gives {n,cost}. You need a tool only once, and never get more glasses than fit
  if(!SHOP[k]||!(n>0)||(isTool(k)?hasTool(k):!roomForGlasses()))return null;
  const qty = isTool(k)?1:Math.min(n,roomForGlasses()), cost = SHOP[k].price*qty;
  if(!pay(cost))return null;
  S[ownedKey(k)] += qty;
  return {n:qty,cost};
}
function sellItem(k,n){                    // gives how much gold you got
  if(!ITEMS[k]?.sellPrice||!(n>0)||(S.items[k]||0)<n)return 0;
  const gold = n*ITEMS[k].sellPrice;
  S.items[k] -= n;
  earn(gold);
  return gold;
}
function sellSpare(){                      // everything from the weapon rack you do not need, to the grocer. Gives {n,gold}
  const list = spareToSell(), gold = spareGold(list), n = list.reduce((sum,[,m])=>sum+m,0);
  if(!n||!open('shop'))return null;
  for(const [k,m] of list){S.items[k] -= m; S.sold[k] = (S.sold[k]||0)+m}
  earn(gold);
  return {n,gold};
}
function growStore(s){                     // gives the new size
  const next = STORES[s]&&nextSize(s);
  if(!next||!pay(next.cost))return null;
  S.store[s]++;
  return next;
}
function growHearth(){                     // gives the new size
  const cost = HEARTH_COST[S.hearth-1];
  if(!cost||!pay(cost))return null;
  return ++S.hearth;
}
function claimReward(id){                  // gives the quest
  const q = openQuests().find(q=>q.id===id);
  if(!q||!questDone(q))return null;
  S.claimed[id] = true;
  return q;
}
function payForPlan(id){                   // gives the plan. The festival only comes when you have them all
  const plan = plansOnSale().find(p=>p.id===id);
  if(plan){
    if(!pay(plan.cost))return null;
    S.plans[id] = true;
    return plan;
  }
  if(id!=='festival'||plansOnSale().length||!pay(festivalCost()))return null;
  S.festivals++;
  return FESTIVAL;
}
function placeFurniture(f){                // gives {bought}. You pay only the first time
  const x = FURNITURE[f];
  if(!roomOpen()||!x||S.room[x.spot]===f)return null;
  const bought = !S.furniture[f];
  if(bought&&!pay(x.cost))return null;
  S.furniture[f] = true;
  S.room[x.spot] = f;
  return {bought};
}

// the garden and the orders
function harvestGarden(ev){                // gives how much you took
  return S.garden.reduce((n,p)=>n+harvest(p,ev),0);
}
function plantGarden(k){                   // gives how many plots you planted
  return S.garden.filter(p=>plant(p,k)).length;
}
function digPlot(){                        // gives the new plot
  const cost = PLOT_COST[S.garden.length];
  if(!cost||!pay(cost))return null;
  const p = {crop:null,left:0,n:0};
  S.garden.push(p);
  return p;
}
function setAside(i){                      // what you already have goes to an order. Gives how many
  const k = S.orders[i]?.item, have = S.items[k]||0;
  if(!k||!have)return 0;
  const n = giveToOrder(k,have);
  S.items[k] = have-n;
  return n;
}
function refuseOrder(i){                   // what you already set aside comes back. Gives how many
  const o = S.orders[i];
  if(!o?.item||orderDone(o))return null;
  const back = o.have;
  S.items[o.item] = (S.items[o.item]||0)+back;
  S.sold[o.item] = (S.sold[o.item]||0)-back;
  o.item = null; o.wait = ORDER_SKIP;
  return back;
}

// your party
function hire(k){                          // gives your party
  if(!HEROES[k]||S.run||!heroKnown(k)||!S.waiting[k]||S.party.length>=partySize()||!pay(HEROES[k].wage))return null;
  S.waiting[k]--;
  S.party.push(hired(k));
  return S.party;
}
function joinParty(){                      // you go along yourself, for free. You keep doing that until you say otherwise
  if(!open('combat')||S.party.some(isMe)||S.party.length>=partySize())return null;
  S.party.unshift({kind:'me'});
  S.along = true;
  return S.party;
}
function sendBack(i){                      // an adventurer goes back to the bar, and you get the gold back. Gives who it was
  if(S.run||!S.party[i])return null;
  const m = S.party.splice(i,1)[0];
  if(m.kind==='hero')S.waiting[m.id] = (S.waiting[m.id]||0)+1;
  if(isMe(m))S.along = false;
  S.gold += member(m).wage;
  return m;
}
function startRun(){                       // into the cave
  if(S.run||!S.party.length)return null;
  const party = S.party, pack = packFor(party);
  for(const t in pack)S.items[pack[t]] -= party.length;
  S.stats.parties++;
  S.run = {party,paid:partyWage(party),floor:1,health:partyStat(party,'health',pack),rest:floorSec(1),loot:{gold:0},pack,met:[]};
  S.party = S.along?[{kind:'me'}]:[];
  return S.run;
}
function choosePack(k){                    // a drink or a dish for the party. The same one again takes it out
  if(!Object.hasOwn(PACK,k)||!open('expedition'))return null;
  const t = TREATS[k].kind;
  if(S.pack[t]===k)delete S.pack[t];
  else S.pack[t] = k;
  return S.pack;
}
function callBack(ev){                     // they come home now, with what they have. Gives the expedition
  if(!S.run)return null;
  endRun(ev);
  return S.lastRun;
}

/* ---------- TIME ---------- */
const newEvents = ()=>({made:{},arrived:{},levels:{},sold:0,gold:0,stopped:null,lastSold:null,cleaned:0,doubled:0,kept:0,treats:0,grown:0,pot:0,orders:[],extra:0,extraGold:0,stars:{},better:[],perks:[],finds:[],charLevel:0,floor:false,run:null,rubbish:null,fightGold:0});
// Jumps from one event to the next, so it works for 0.1 seconds and for 12 hours offline.
// Returns everything that happened.
function simulate(sec){
  const ev = newEvents();
  growGarden(sec,ev);
  waitForOrders(sec);
  while(sec>1e-9){
    takeTreats(ev);
    const pot = potCooks();
    const step = Math.min(sec,pot?S.pot.rest:Infinity,...Object.keys(S.treat).map(t=>S.treatLeft[t]).filter(x=>x>0),S.guest,S.adventurerIn,S.active?S.rest:Infinity,S.run?S.run.rest:Infinity,...S.glassesInUse);
    sec -= step;
    S.guest -= step;
    S.adventurerIn -= step;
    if(S.active)S.rest -= step;
    if(S.run)S.run.rest -= step;
    if(pot)S.pot.rest = Math.max(0,S.pot.rest-step);
    for(const t in S.treatLeft)S.treatLeft[t] = S.treatLeft[t]-step>1e-9?S.treatLeft[t]-step:0;
    if(S.glassesInUse.length)returnGlasses(step,ev);
    if(S.active&&S.rest<=1e-9)finishAction(ACT[S.active],ev);
    if(pot&&S.pot.rest<=1e-9&&potCooks())finishPot(ev);
    if(S.dirty&&S.items.water)rinseGlasses(ev);
    if(S.run&&S.run.rest<=1e-9)finishFloor(ev);
    if(S.guest<=1e-9){S.guest = guestTime(); guest(ev)}
    if(S.adventurerIn<=1e-9){S.adventurerIn = buyerTime(); adventurer(ev)}
  }
  return ev;
}
