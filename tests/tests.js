/* TESTS: plays the rules of the game and checks what comes out. Open tests.html to run them. */

/* ---------- YOUR OWN SAVE STAYS SAFE ---------- */
// The tests use their own game in memory. If a test ever tries to save, it fails instead.
const savedBefore = JSON.stringify({...localStorage});
let triedToSave = false;
Storage.prototype.setItem = Storage.prototype.removeItem = Storage.prototype.clear = ()=>{triedToSave = true};

/* ---------- HELPERS ---------- */
let seed = 1;
Math.random = ()=>{                        // chance, but the same every time
  seed = (seed+0x6D2B79F5)|0;
  let t = Math.imul(seed^seed>>>15,1|seed);
  t = t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296;
};
const show = x=>typeof x==='string'?x:JSON.stringify(x);
const check = (ok,text)=>{if(!ok)throw Error(text)};
const same = (got,want,what)=>check(show(got)===show(want),`${what}: expected ${show(want)}, but got ${show(got)}`);
const near = (got,want,part,what)=>check(Math.abs(got-want)<=want*part,`${what}: expected about ${want}, but got ${got}`);

const TESTS = [];
let group = '';
const about = name=>{group = name};
const test = (name,run)=>TESTS.push({group,name,run});

function fresh(change={}){                 // a new game to test with
  S = {...newGame(),intro:true,...change};
  return S;
}
function everythingOpen(l=99){             // all places open, all tools, and this level in every skill
  fresh({gold:0,glasses:2,kettle:1,oldPan:1,barrel:1,axe:1,pickaxe:1,rod:1,smallBucket:1});
  for(const k in UNLOCKS)S.unlocked[k] = true;
  for(const k of SKILLS)S.xp[k.id] = xpFor(l);
  for(const o of S.orders)o.wait = 1e9;    // no orders, unless a test wants them
  return S;
}
function doing(id){
  S.active = id;
  S.rest = duration(ACT[id]);
}
function healthy(when){                    // things that must always be true, whatever happened
  const walk = (x,path)=>{
    if(typeof x==='number')check(Number.isFinite(x)&&x>=-1e-6,`${when}: ${path} is ${x}`);
    else if(x&&typeof x==='object')for(const k in x)walk(x[k],path+'.'+k);
  };
  walk(S,'game');
  for(const k in S.items)check(Number.isInteger(S.items[k]),`${when}: you have ${S.items[k]} ${k}`);
  check(Number.isInteger(S.gold),`${when}: you have ${S.gold} gold`);
  check(S.glassesInUse.length+S.dirty<=S.glasses,`${when}: more used glasses than you own`);
}

/* ---------- MAKING THINGS ---------- */
about('Making things');
test('30 seconds of firewood gives 10 firewood and 80 xp',()=>{
  fresh(); doing('firewood');
  const ev = simulate(30);
  same(S.items.firewood,10,'Firewood');
  same(S.xp.chopping,80,'Xp');
  same(ev.made,{firewood:10},'The report');
});
test('80 xp is exactly enough for level 2, and you get a message',()=>{
  fresh(); doing('firewood');
  simulate(27);
  same(level('chopping'),1,'Level after 9 times');
  same(simulate(3).levels,{chopping:2},'Message after 10 times');
});
test('Brewing uses the ingredients',()=>{
  everythingOpen(1); S.guest = 1e9;
  S.items = {water:5,berries:10,firewood:4};
  doing('berryBeer'); simulate(ACT.berryBeer.sec+.01);
  same([S.items.water,S.items.berries,S.items.firewood,S.items.berryBeer],[4,7,3,1],'Water, berries, firewood and beer');
});
test('You stop when the ingredients are gone',()=>{
  everythingOpen(1); S.guest = 1e9;
  S.items = {water:5,berries:3,firewood:4};
  doing('berryBeer');
  const ev = simulate(60);
  same([S.active,S.items.berryBeer,S.items.berries],[null,1,0],'Doing, beer and berries');
  same(ev.stopped,'out of ingredients for berry beer','The reason');
});
test('Every recipe can be made, and nothing goes below zero',()=>{
  for(const a of ACTIONS){
    if(a.later)continue;
    everythingOpen(); S.guest = 1e9;
    for(const g in TOOL_GROUPS)for(const k of TOOL_GROUPS[g])if(k===outOf(a))TOOL_GROUPS[g].forEach(x=>{if(TOOL_GROUPS[g].indexOf(x)<=TOOL_GROUPS[g].indexOf(k))S[ownedKey(x)] = 0});
    for(const k in a.in)S.items[k==='wood'?'firewood':k] = a.in[k];
    check(canMake(a),`${a.name} can not be made with exactly its ingredients`);
    const ev = newEvents();
    makeOnce(a,ev);
    check(Object.keys(ev.made).length>0,`${a.name} makes nothing`);
    healthy(a.name);
  }
});

/* ---------- STORES ---------- */
about('Stores');
test('A full store stops you',()=>{
  fresh(); S.items.firewood = 49; doing('firewood');
  const ev = simulate(60);
  same([S.items.firewood,S.active],[50,null],'Firewood, and what you are doing');
  same(ev.stopped,'your wood shed is full','The reason');
});
test('A bigger store has more room',()=>{
  fresh(); S.store.wood = 1; doing('firewood');
  simulate(3600);
  same(S.items.firewood,75,'Firewood');
});
test("The grocer's boy buys what does not fit, and you keep going",()=>{
  fresh(); S.plans.boy = true; S.items.firewood = 50; doing('firewood');
  simulate(300);
  same([S.items.firewood,S.active,S.gold],[50,'firewood',10],'Firewood, what you are doing, and gold');
});

/* ---------- GUESTS ---------- */
about('Guests');
test('A guest buys a drink and pays',()=>{
  fresh({glasses:2}); S.items.berryBeer = 5;
  simulate(12);
  same([S.items.berryBeer,S.sold.berryBeer,S.gold],[4,1,15],'Beer left, beer sold and gold');
  same(cleanGlasses(),1,'Clean glasses');
});
test('Without a clean glass nobody buys a drink',()=>{
  fresh({glasses:0}); S.items.berryBeer = 5;
  simulate(120);
  same([S.items.berryBeer,S.gold],[5,0],'Beer left and gold');
});
test('A used glass is dirty until there is water',()=>{
  fresh({glasses:1}); S.items.berryBeer = 1;
  simulate(12+DRINK_SEC+1);
  same([S.dirty,cleanGlasses()],[1,0],'Dirty and clean glasses without water');
  S.items.water = 1; simulate(1);
  same([S.dirty,S.items.water],[0,0],'Dirty glasses and water after rinsing');
});
test('Food needs no glass',()=>{
  fresh({glasses:0}); S.items.roastedMushrooms = 1;
  simulate(12);
  same(S.gold,14,'Gold');
});
test('An adventurer buys a sword every minute',()=>{
  fresh(); S.items.sword = 2;
  simulate(60);
  same([S.items.sword,S.gold],[1,140],'Swords left and gold');
});

/* ---------- FISHING ---------- */
about('Fishing');
test('You need a rod',()=>{
  everythingOpen(1); S.rod = 0;
  check(!canMake(ACT.roach),'You can fish without a rod');
  same(stopReason(ACT.roach),'you need a rod','The reason');
});
test('About one in four is rubbish at level 1',()=>{
  everythingOpen(1);
  let rubbish = 0;
  for(let i=0;i<4000;i++)if(pullUpRubbish(ACT.roach))rubbish++;
  near(rubbish,1000,.1,'Rubbish in 4,000 times');
});

/* ---------- GARDEN ---------- */
about('Garden');
test('Planting costs gold, and does nothing when you have too little',()=>{
  everythingOpen(20); const p = S.garden[0];
  S.gold = 4;
  check(!plant(p,'berries')&&S.gold===4&&!p.crop,'You planted without enough gold');
  S.gold = 5;
  check(plant(p,'berries'),'You could not plant');
  same(S.gold,0,'Gold');
});
test('A crop grows while you are away',()=>{
  everythingOpen(20); S.gold = 5; plant(S.garden[0],'berries');
  simulate(599); check(!plotReady(S.garden[0]),'Ready too early');
  simulate(1);   check(plotReady(S.garden[0]),'Not ready in time');
  harvest(S.garden[0],newEvents());
  same([S.items.berries,S.garden[0].crop],[25,null],'Berries, and what is on the plot');
});
test('What does not fit in the pantry waits on the plot',()=>{
  everythingOpen(20); S.gold = 5; plant(S.garden[0],'berries'); simulate(600);
  S.items.berries = 40;
  same(harvest(S.garden[0],newEvents()),10,'Harvested');
  same([S.items.berries,S.garden[0].n],[50,15],'In the pantry, and still on the plot');
});

/* ---------- ORDERS ---------- */
about('Orders from the village');
test('What you make goes to the order first',()=>{
  everythingOpen(1); S.guest = 1e9;
  Object.assign(S.orders[0],{item:'berryBeer',n:1,have:0,who:0,wait:0});
  S.items = {water:5,berries:9,firewood:4};
  doing('berryBeer'); const ev = simulate(13);
  same([S.orders[0].have,S.items.berryBeer,ev.orders],[1,1,['berryBeer']],'For the order, for your guests, and the message');
});
test('An order pays double',()=>{
  everythingOpen(1);
  Object.assign(S.orders[0],{item:'berryBeer',n:10,have:10,who:0,wait:0});
  finishOrder(S.orders[0],newEvents());
  same(S.gold,300,'Gold');
  same([S.orders[0].item,S.orders[0].wait],[null,ORDER_WAIT],'The next order');
});
test('A new order comes after the wait',()=>{
  everythingOpen(10); S.orders[0].wait = 60;
  simulate(59); same(S.orders[0].item,null,'Order after 59 seconds');
  simulate(1);  check(ITEMS[S.orders[0].item],'There is no order after 60 seconds');
});

/* ---------- SLOW POT ---------- */
about('Slow pot');
test('It cooks five times as slow, next to your other work',()=>{
  everythingOpen(8); S.guest = 1e9;
  S.items = {mushrooms:20,firewood:20};
  S.pot = {dish:'roastedMushrooms',rest:potTime(ACT.roastedMushrooms)};
  doing('berries');
  const time = duration(ACT.roastedMushrooms)*5;
  simulate(time-.1); same(S.items.roastedMushrooms||0,0,'Dishes just before the end');
  simulate(.2);      same(S.items.roastedMushrooms,2,'Dishes at the end');
  same(S.active,'berries','What you are doing');
});
test('It waits when something runs out, and goes on by itself',()=>{
  everythingOpen(8); S.guest = 1e9;
  S.items = {mushrooms:0,firewood:20};
  S.pot = {dish:'roastedMushrooms',rest:1};
  simulate(100); same(S.items.roastedMushrooms||0,0,'Dishes without mushrooms');
  S.items.mushrooms = 2; simulate(2);
  same(S.items.roastedMushrooms,2,'Dishes with mushrooms');
});

/* ---------- EXPEDITION ---------- */
about('Expedition');
const walkIn = party=>{S.run = {party,paid:partyWage(party),floor:1,health:partyStat(party,'health'),rest:FLOOR_SEC,loot:{gold:0,coal:0,ironOre:0}}};
test('A party comes back with gold',()=>{
  everythingOpen(20); walkIn(['drifter','drifter','drifter']);
  const ev = simulate(1800);
  same(S.run,null,'The party in the cave');
  check(ev.run&&S.lastRun.floors>0,'They did not clear a floor');
  same(S.gold,S.lastRun.loot.gold,'Your gold is what they found');
  same(S.bestFloor,S.lastRun.floors,'Best floor');
});
test('A stronger party comes further',()=>{
  const average = party=>{
    let n = 0;
    for(let i=0;i<100;i++){everythingOpen(40); walkIn([...party]); simulate(7200); n += S.lastRun.floors}
    return n/100;
  };
  const weak = average(['drifter','drifter','drifter']), strong = average(['knight','knight','knight']);
  check(strong>weak*1.5,`Knights came to floor ${strong}, drifters to floor ${weak}`);
});
test('The favourite drink brings an adventurer to the bar',()=>{
  everythingOpen(20);
  adventurerStays('berryBeer',newEvents());
  same(S.waiting.drifter,1,'Drifters after the first drink');
  for(let i=0;i<HERO_EVERY-1;i++)adventurerStays('berryBeer',newEvents());
  same(S.waiting.drifter,1,'Drifters one drink too early');
  adventurerStays('berryBeer',newEvents());
  same(S.waiting.drifter,2,'Drifters after four more drinks');
});

/* ---------- BEING AWAY ---------- */
about('Being away');
test('12 hours away gives the same as staying',()=>{
  const start = ()=>{everythingOpen(30); S.plans.boy = true; S.items.berryBeer = 50; S.items.water = 50; doing('pine')};
  seed = 5; start(); simulate(12*3600);
  const away = [S.xp.chopping,S.gold]; healthy('After 12 hours at once');
  seed = 5; start(); for(let i=0;i<720;i++)simulate(60);
  near(S.xp.chopping,away[0],.03,'Xp in small steps');
  near(S.gold,away[1],.1,'Gold in small steps');
});
test('A finished expedition and a grown garden wait for you',()=>{
  everythingOpen(20); S.gold = 5; plant(S.garden[0],'berries'); walkIn(['drifter']);
  const ev = simulate(12*3600);
  check(ev.run&&!S.run,'The party is still in the cave');
  check(ev.grown===1&&plotReady(S.garden[0]),'The garden did not grow');
});

/* ---------- SAVES ---------- */
about('Saves');
const copy = x=>JSON.parse(JSON.stringify(x));
for(const v in OLD_SAVES)test(`A save from ${v} keeps everything`,()=>{
  const old = copy(OLD_SAVES[v]);
  S = restore(copy(old));
  check(S.gold>=old.gold,`Gold went from ${old.gold} to ${S.gold}`);
  for(const k in old.items)check(S.items[k]>=Math.floor(old.items[k]),`${k} went from ${old.items[k]} to ${S.items[k]}`);
  for(const k in old.xp)same(S.xp[k],Math.floor(old.xp[k]),`Xp in ${k}`);
  for(const what of ['unlocked','claimed','furniture','finds','plans'])for(const k in old[what])if(old[what][k])check(S[what][k],`You lost ${k} (${what})`);
  for(const k in GEAR)if(old[ownedKey(k)])check(S[ownedKey(k)]>0,`You lost your ${GEAR[k].name}`);
  for(const k in old.done)if(getsStars(ACT[k]))check(S.done[k]>=old.done[k],`The stars of ${k} went back`);
  for(const s in old.store)same(S.store[s],old.store[s],`The size of ${s}`);
  if(old.garden)same(S.garden.map(p=>p.crop),old.garden.map(p=>p.crop),'What grows in the garden');
  if(old.run)same([S.run?.party,S.run?.floor,S.run?.loot],[old.run.party,old.run.floor,old.run.loot],'The party in the cave');
  healthy('After loading');
  simulate(3600);
  healthy('One hour later');
});
test('Saving and loading changes nothing',()=>{
  S = restore(copy(OLD_SAVES['1.7']));
  const once = copy(S);
  same(fromCode(toCode(S)),once,'The game after a save code');
});
test('A broken save code is refused',()=>{
  for(const code of ['','hello','e30=',btoa('{"v":1}'),btoa('null'),btoa('[]')])same(fromCode(code),null,`Code "${code}"`);
});
test('A save with nonsense in it still gives a working game',()=>{
  S = restore({v:2,gold:-5,items:{firewood:'many',berries:NaN,water:1e99},xp:{chopping:-1},active:'nothing',garden:'no',orders:[7],party:[1,'ghost'],run:{party:['ghost']},pot:{dish:'firewood'}});
  healthy('After loading'); simulate(600); healthy('Ten minutes later');
  same([S.gold>=0,S.active,S.run],[true,null,null],'Gold, what you are doing, and the party');
});

/* ---------- ONE LONG GAME ---------- */
about('One long game');
function robot(hours){                     // plays by itself and writes down where it is every hour. Uses the rules, not the buttons
  seed = 2026; S = restore(newGame()); S.intro = true;
  const report = [], pay = n=>S.gold>=n&&(S.gold -= n,true);
  for(let m=0;m<hours*60;m++){
    let k;
    while((k = nextUnlock())&&UNLOCKS[k].progress()>=UNLOCKS[k].max)S.unlocked[k] = true;
    for(const q of openQuests())if(questDone(q))S.claimed[q.id] = true;
    if(open('shop')){
      for(const t in SHOP)if((!SHOP[t].unlock||open(SHOP[t].unlock))&&(t==='glass'?S.glasses<storeMax('rack'):!hasTool(t))&&pay(SHOP[t].price))S[ownedKey(t)]++;
      for(const t in ITEMS)if(ITEMS[t].sellPrice&&!t.endsWith('Bar')&&S.items[t]>=(S.gold<60?20:40)){const n = Math.floor(S.items[t]/2); S.items[t] -= n; earn(n*ITEMS[t].sellPrice)}
      for(const s in STORES){const next = sizesOf(s)[S.store[s]+1]; if(next&&S.gold>next.cost*1.5&&pay(next.cost))S.store[s]++}
      const plan = plansOnSale()[0];
      if(plan&&S.gold>plan.cost+500&&pay(plan.cost))S.plans[plan.id] = true;
    }
    if(gardenOpen())for(const p of S.garden){harvest(p,newEvents()); plant(p,'berries')}
    for(const o of S.orders)if(orderDone(o))finishOrder(o,newEvents());
    if(potOpen()&&!S.pot.dish)S.pot = {dish:'mushroomSoup',rest:potTime(ACT.mushroomSoup)};
    if(open('expedition')&&!S.run){
      while(S.party.length<partySize()&&(k = Object.keys(S.waiting).find(h=>S.waiting[h]&&S.gold>=HEROES[h].wage))){S.waiting[k]--; pay(HEROES[k].wage); S.party.push(k)}
      if(S.party.length){walkIn(S.party); S.party = []}
    }
    if(m%5===0){
      const can = ACTIONS.filter(a=>!a.later&&open(a.skill.id)&&level(a.skill.id)>=a.lvl&&canMake(a));
      const low = Math.min(...can.map(a=>S.xp[a.skill.id])), behind = can.filter(a=>S.xp[a.skill.id]===low);       // half of the time the skill that is furthest behind
      if(can.length)doing(pick(m%2?behind:can).id);
    }
    simulate(60);
    if(m%60===59){
      healthy(`Hour ${report.length+1}`);
      report.push({gold:S.gold,earned:Math.round(S.stats.earned),reputation:characterLevel(),levels:SKILLS.map(s=>level(s.id)).join(' '),xp:totalXp(),
        made:Object.values(S.made).reduce((n,x)=>n+x,0),sold:Object.values(S.sold).reduce((n,x)=>n+x,0),quests:Object.keys(S.claimed).length,open:Object.values(S.unlocked).filter(Boolean).length,orders:S.stats.orders,bestFloor:S.bestFloor,finds:Object.keys(S.finds).length});
    }
  }
  return report;
}
let newReport = null;
test('A robot plays 10 hours and ends up exactly where it did before',()=>{
  newReport = robot(10);
  newReport.forEach((now,i)=>{for(const k in now)same(now[k],LONG_GAME[i]?.[k],`Hour ${i+1}, ${k}`)});
});

/* ---------- AND FINALLY ---------- */
about('Your own save');
test('The tests did not touch it',()=>{
  check(!triedToSave,'A test tried to save');
  same(JSON.stringify({...localStorage}),savedBefore,'Your save');
});

/* ---------- RUNNING THEM ---------- */
function runTests(){
  const $ = id=>document.getElementById(id), list = $('list'), began = Date.now();
  let failed = 0, heading = '';
  for(const t of TESTS){
    let problem = '';
    seed = 1;
    try{t.run()}catch(e){problem = e.message||String(e); failed++}
    if(t.group!==heading){
      heading = t.group;
      list.append(Object.assign(document.createElement('h2'),{textContent:heading}));
    }
    const row = Object.assign(document.createElement('p'),{className:problem?'bad':'good',textContent:(problem?'✗ ':'✓ ')+t.name});
    if(problem)row.append(Object.assign(document.createElement('small'),{textContent:problem}));
    list.append(row);
  }
  $('result').className = failed?'bad':'good';
  $('result').textContent = failed?`${failed} of ${TESTS.length} tests failed`:`All ${TESTS.length} tests passed`;
  $('version').textContent = `Version ${VERSION}, tested in ${((Date.now()-began)/1000).toFixed(1)} seconds`;
  document.title = failed?`✗ ${failed} failed`:'✓ All passed';
  if(newReport)$('report').textContent = 'const LONG_GAME = [\n'+newReport.map(h=>'  '+JSON.stringify(h)).join(',\n')+'\n];';
}
runTests();
