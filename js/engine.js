/* ENGINE: the rules of the game. Nothing here touches the screen. */

let S;                                     // the current game: gold, items, xp and so on

const ACT = {};                            // every action by its id, with the skill it belongs to
SKILLS.forEach(s=>s.actions.forEach(a=>ACT[a.id]={requires:s.requires,...a,skill:s}));

const WOODS = ['firewood','birchLogs','pineLogs','oakLogs','walnutLogs'];   // cheapest first
const WOOD_SKILLS = SKILLS.filter(s=>s.actions.some(a=>a.in.wood)).map(s=>s.id);

/* ---------- LEVELS ---------- */
// same shape as Melvor but gentler: xp per level doubles every 10 levels instead of every 7
const XP = [0,0];
for(let l=1,s=0;l<120;l++){
  s += Math.floor(l+300*2**(l/10));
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
const power = (kind,skill)=>QUESTS.reduce((n,q)=>{          // sum of your power-ups
  const v = S.claimed[q.id]&&q.power[kind];
  if(!v)return n;
  return n+(skill?v[skill]||0:v);
},0);

/* ---------- TOOLS ---------- */
const ownedKey = k=>k==='glass'?'glasses':k;                // under which name the save counts it
const owned = k=>S[ownedKey(k)];
const currentTool = g=>TOOL_GROUPS[g].find(k=>owned(k)>0);  // which one you are using now
const missingTool = a=>a.requires&&!currentTool(a.requires);
const usesOf = k=>k==='glass'?GEAR[k].uses:Math.round(GEAR[k].uses*(1+power('tools')));
const gearText = k=>GEAR[k].text.replace('{n}',usesOf(k));  // with your power-ups counted in
function wear(k,ev){                       // after enough uses, one breaks
  if(++S.wear[k]<usesOf(k))return;
  S.wear[k] = 0;
  S[ownedKey(k)] = Math.max(0,owned(k)-1);
  ev.broken[k] = (ev.broken[k]||0)+1;
}

/* ---------- STOCK AND GOLD ---------- */
const woodsFor = skill=>S.wood[skill]==='any'?WOODS:[S.wood[skill]];         // 'any' burns the cheapest first
const itemsFor = (k,skill)=>k==='wood'?woodsFor(skill):[k];
const stockOf = (k,skill)=>itemsFor(k,skill).reduce((n,h)=>n+(S.items[h]||0),0);
function take(k,n,skill){
  for(const h of itemsFor(k,skill)){
    const have = S.items[h]||0, q = Math.min(n,have);
    S.items[h] = have-q;
    n -= q;
  }
}
const cellarMax = ()=>CELLAR[S.cellar].max;
const earn = n=>{S.gold += n; S.stats.earned += n};
const priceOf = k=>Math.round(ITEMS[k].price*(1+power('price')));
const paidFor = k=>ITEMS[k].price?priceOf(k):ITEMS[k].adventurerPrice;       // what a guest or adventurer really pays

/* ---------- ACTIONS ---------- */
const isFaster = a=>(a.requires==='axe'&&S.ironAxe)||(a.skill.id==='mining'&&S.ironPickaxe);
const duration = a=>(isFaster(a)?a.sec/1.25:a.sec)*(1-power('speed',a.skill.id));
const xpOf = a=>Math.round(a.xp*(1+power('xp')));
const bonus = a=>a.skill.id==='brewing'?S.hearth-1:0;       // a bigger hearth helps every drink, also from the barrel
const withChance = n=>Math.floor(n+Math.random());          // 1.25 gives 1, and one time in four 2
const doubleChance = a=>{                  // each level above the action's requirement adds chance
  const l = level(a.skill.id);
  if(!DOUBLE.skills.includes(a.skill.id)||l<DOUBLE.from)return 0;
  return Math.min(DOUBLE.max,(l-a.lvl)*DOUBLE.perLevel);
};
const isFull = a=>Object.keys(a.out).some(k=>ITEMS[k]&&(S.items[k]||0)>=cellarMax());
const hasIngredients = a=>Object.entries(a.in).every(([k,n])=>stockOf(k,a.skill.id)>=n);
const canMake = a=>!missingTool(a)&&!isFull(a)&&hasIngredients(a);
function stopReason(a){
  const out = Object.keys(a.out)[0], name = (ITEMS[out]?.name||a.name).toLowerCase();
  if(isFull(a))return `your cellar is full of ${name}`;
  if(missingTool(a))return `your ${a.requires} broke`;
  return `out of ingredients for ${name}`;
}
function stopAction(a,ev){
  S.active = null;
  ev.stopped = stopReason(a);
}
function finishAction(a,ev){
  if(!canMake(a)){stopAction(a,ev);return}
  const skill = a.skill.id, before = level(skill), repBefore = characterLevel();
  const times = Math.random()*100<doubleChance(a)?2:1;
  if(times>1)ev.doubled++;
  for(const k in a.in)take(k,a.in[k],skill);
  for(const k in a.out){
    const n = withChance((a.out[k]+bonus(a))*times*(1+power('yield',skill)));
    if(GEAR[k]){
      S[ownedKey(k)] += n;
      S.stats.tools += n;
    }else{
      S.items[k] = (S.items[k]||0)+n;
      S.made[k] = (S.made[k]||0)+n;
    }
    ev.made[k] = (ev.made[k]||0)+n;
  }
  S.xp[skill] = (S.xp[skill]||0)+xpOf(a);
  if(a.requires)wear(currentTool(a.requires),ev);
  if(level(skill)>before)ev.levels[skill] = level(skill);
  if(characterLevel()>repBefore)ev.charLevel = characterLevel();
  S.rest = duration(a);
  if(!canMake(a))stopAction(a,ev);
}

/* ---------- GUESTS ---------- */
function sellOne(k,ev){
  const p = paidFor(k);
  S.items[k]--;
  S.sold[k] = (S.sold[k]||0)+1;
  earn(p);
  ev.sold++;
  ev.gold += p;
  ev.lastSold = k;
}
function guest(ev){                        // picks something at random; a drink needs a clean glass
  const cleanGlass = S.glassesInUse.length<S.glasses;
  const choices = Object.keys(ITEMS).filter(k=>ITEMS[k].price&&S.items[k]>0&&(!ITEMS[k].glass||cleanGlass));
  if(!choices.length)return;
  const k = choices[Math.floor(Math.random()*choices.length)];
  if(ITEMS[k].glass)S.glassesInUse.push(DRINK_SEC);
  sellOne(k,ev);
}
function adventurer(ev){
  if(S.items.sword)sellOne('sword',ev);
}
function returnGlasses(step,ev){
  const before = S.glassesInUse.length;
  S.glassesInUse = S.glassesInUse.map(x=>x-step).filter(x=>x>1e-9);
  const returned = before-S.glassesInUse.length;
  ev.cleaned += returned;
  for(let i=0;i<returned;i++)wear('glass',ev);
}

/* ---------- EXPEDITION ---------- */
const partySize = ()=>PARTY_SIZE+power('seat');
const partyWage = party=>party.reduce((n,k)=>n+HEROES[k].wage,0);
const heroKnown = k=>characterLevel()>=HEROES[k].reputation;
const heroGrowth = k=>Math.min(HERO_MAX,Math.max(1,1+(characterLevel()-HEROES[k].reputation)*HERO_GROWTH));
const heroStat = (k,stat)=>['power','health'].includes(stat)?Math.round(HEROES[k][stat]*heroGrowth(k)):HEROES[k][stat]||0;
const partyStat = (party,stat)=>party.reduce((n,k)=>n+heroStat(k,stat),0);
const isBoss = floor=>floor%5===0;
function finishFloor(ev){                  // one floor of the expedition is over
  const r = S.run, f = r.floor, luck = ()=>.8+Math.random()*.4;
  ev.floor = true;
  r.health -= Math.round(floorDamage(f,partyStat(r.party,'power'))*luck());
  if(r.health<=0){endRun(ev);return}
  const chest = isBoss(f)?f*10*Math.random():0;
  r.loot.gold += Math.round((floorGold(f)+chest)*luck()*(1+partyStat(r.party,'gold'))*(1+power('caveGold')));
  const found = Math.random()<.5?'coal':'ironOre';
  r.loot[found] += Math.floor(floorOre(f)*(1+partyStat(r.party,'ore'))+Math.random());
  r.health = Math.min(partyStat(r.party,'health'),r.health+partyStat(r.party,'heal'));
  r.floor++;
  r.rest = FLOOR_SEC;
}
function endRun(ev){                       // they flee home, you keep everything they found
  const r = S.run, floors = r.floor-1;
  earn(r.loot.gold);
  for(const k of ['coal','ironOre'])S.items[k] = (S.items[k]||0)+r.loot[k];
  S.lastRun = {floors,paid:r.paid,loot:r.loot,record:floors>S.bestFloor};
  S.bestFloor = Math.max(S.bestFloor,floors);
  S.run = null;
  ev.run = S.lastRun;
}

/* ---------- TIME ---------- */
// Jumps from one event to the next, so it works for 0.1 seconds and for 12 hours offline.
// Returns everything that happened.
function simulate(sec){
  const ev = {made:{},levels:{},sold:0,gold:0,stopped:null,lastSold:null,cleaned:0,broken:{},doubled:0,charLevel:0,floor:false,run:null};
  while(sec>1e-9){
    const step = Math.min(sec,S.guest,S.adventurerIn,S.active?S.rest:Infinity,S.run?S.run.rest:Infinity,...S.glassesInUse);
    sec -= step;
    S.guest -= step;
    S.adventurerIn -= step;
    if(S.active)S.rest -= step;
    if(S.run)S.run.rest -= step;
    if(S.glassesInUse.length)returnGlasses(step,ev);
    if(S.active&&S.rest<=1e-9)finishAction(ACT[S.active],ev);
    if(S.run&&S.run.rest<=1e-9)finishFloor(ev);
    if(S.guest<=1e-9){S.guest = guestSec(characterLevel()); guest(ev)}
    if(S.adventurerIn<=1e-9){S.adventurerIn = ADVENTURER_SEC; adventurer(ev)}
  }
  return ev;
}
