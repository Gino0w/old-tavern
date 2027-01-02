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
  fresh({gold:0,kettle:1,oldPan:1,barrel:1,axe:1,basket:1,pickaxe:1,rod:1,smallBucket:1});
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
    if(typeof x==='number')check(Number.isFinite(x)&&(x>=-1e-6||path==='game.headstart'),`${when}: ${path} is ${x}`);
    else if(x&&typeof x==='object')for(const k in x)walk(x[k],path+'.'+k);
  };
  walk(S,'game');
  check(totalXp()>=0,`${when}: all your xp together is ${totalXp()}`);      // only the headstart may be below 0
  for(const k in S.items)check(Number.isInteger(S.items[k]),`${when}: you have ${S.items[k]} ${k}`);
  check(Number.isInteger(S.gold),`${when}: you have ${S.gold} gold`);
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
  everythingOpen(1);
  S.items = {water:5,berries:10,firewood:4};
  doing('berryBeer'); simulate(ACT.berryBeer.sec+.01);
  same([S.items.water,S.items.berries,S.items.firewood,S.items.berryBeer],[4,7,3,1],'Water, berries, firewood and beer');
});
test('You stop when the ingredients are gone',()=>{
  everythingOpen(1);
  S.items = {water:5,berries:3,firewood:4};
  doing('berryBeer');
  const ev = simulate(60);
  same([S.active,S.items.berryBeer,S.items.berries],[null,1,0],'Doing, beer and berries');
  same(ev.stopped,'out of ingredients for berry beer','The reason');
});
test('Every recipe can be made, and nothing goes below zero',()=>{
  for(const a of ACTIONS){
    if(a.later)continue;
    everythingOpen();
    if(a.tool)S[a.tool] = 1;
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
test('A full store does not stop you, but you only practise',()=>{
  fresh(); S.items.firewood = 49; doing('firewood');
  simulate(3.01); const xp = S.xp.chopping, ev = simulate(3*4000);
  same([S.items.firewood,S.active,ev.practised,S.done.firewood],[50,'firewood',4000,1],'Firewood, what you are doing, how often, and no stars');
  near(S.xp.chopping-xp,4000*8*PRACTICE_XP,.1,'The xp for practising');
  everythingOpen(1); S.items.water = 50; doing('fetchWater'); same([simulate(60).stopped,S.active],['your water basin is full',null],'Fetching water does stop');
});
test('A bigger store has more room',()=>{
  fresh(); S.store.wood = 1; doing('firewood');
  simulate(3600);
  same(S.items.firewood,75,'Firewood');
});
test("The grocer's boy buys what does not fit, and you keep going",()=>{
  fresh(); S.plans.boy = true; S.items.firewood = 50; doing('firewood');
  simulate(300);
  same([S.items.firewood,S.active,S.gold],[50,'firewood',5],'Firewood, what you are doing, and gold');
});

/* ---------- SELLING DRINKS AND DISHES ---------- */
about('Selling drinks and dishes');
test('Drinks and dishes stay until you sell them, also when you are away',()=>{
  everythingOpen(30); S.items = {berryBeer:5,applePie:3}; simulate(12*3600);
  same([S.items.berryBeer,S.items.applePie,S.gold,S.sold.berryBeer||0],[5,3,0,0],'Beer, pie, gold and sold');
});
test('You sell them for the full price, and a better price counts',()=>{
  fresh(); S.items.berryBeer = 5; S.items.roastedMushrooms = 1;
  same([sellItem('berryBeer',1),sellItem('berryBeer',4),sellItem('roastedMushrooms',1)],[15,60,12],'The answers');
  same([S.items.berryBeer,S.sold.berryBeer,S.gold,S.stats.earned],[0,5,87,87],'Left, sold, gold and earned');
  refused(()=>sellItem('berryBeer',1),'Beer you do not have'); refused(()=>sellItem('__proto__',1),'Nonsense');
  S.claimed.everyCoin = true; S.items.cider = 2; same(sellItem('cider',2),2*Math.round(ITEMS.cider.price*1.1),'Cider with the quest');
});
test('What you sell counts for the smith, the quests, the adventurers and the lute',()=>{
  everythingOpen(20); S.unlocked.smithing = false; S.items.berryBeer = 1+HERO_EVERY; S.items.herbSoup = 60;
  const ev = newEvents(), before = UNLOCKS.smithing.progress(); sellItem('berryBeer',1+HERO_EVERY,ev); sellItem('herbSoup',50,ev);
  same([before,UNLOCKS.smithing.progress(),dishesServed()],[0,51+HERO_EVERY,50],'Sold, and dishes');
  same([S.waiting.drifter,ev.arrived.drifter],[2,2],'Drifters at the bar'); check(S.luck.lute>0||S.finds.lute,'The lute does not come closer');
});
test('There are no glasses any more',()=>{
  fresh({gold:1e6}); refused(()=>buyItem('glass'),'A glass'); check(!SHOP.glass&&!STORES.rack,'There are still glasses');
});
test('You get back what you paid for glasses and their rack, once, and your tavern stays as nice as it was',()=>{
  S = restore({v:2,pace:PACE,ownTools:true,gold:100,glasses:5,glassesInUse:[3,9],dirty:1,guest:4,keep:{cider:true},items:{cider:7},store:{wood:1,rack:3}});
  same([S.gold,storeUpgrades(),S.items.cider,S.stats.earned],[100+50+40+150+600,4,7,S.stats.earned],'Gold, upgrades and cider'); healthy('After loading');
  same([beforeSelling({unlocked:{brewing:true},glasses:0}),beforeSelling(copy(S)),beforeSelling(null)],[true,false,false],'Who hears about it');
  const again = restore(copy(S)); same([again.gold,again.stats.rack,'glasses' in again],[S.gold,3,false],'After loading again');
});
test('With a private cellar your own drink lasts twice as long',()=>{
  everythingOpen(40); S.items = {cider:3}; putOnTable('cider'); S.plans.private = true; simulate(1); near(S.treatLeft.drink,2*TREAT_SEC,.01,'Seconds left');
  near(restore(copy(S)).treatLeft.drink,S.treatLeft.drink,.001,'After loading'); simulate(2*TREAT_SEC-2); same(S.items.cider,2,'Ciders left');
});

/* ---------- ADVENTURERS WHO COME BY ---------- */
about('Adventurers who come by');

/* ---------- FISHING ---------- */
about('Fishing');
test('You need a rod',()=>{
  everythingOpen(1); S.rod = 0;
  check(!canMake(ACT.roach),'You can fish without a rod');
  same(stopReason(ACT.roach),'you need an old fishing rod','The reason');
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
  everythingOpen(1);
  Object.assign(S.orders[0],{item:'berryBeer',n:1,have:0,who:0,wait:0});
  S.items = {water:5,berries:9,firewood:4};
  doing('berryBeer'); const ev = simulate(13);
  same([S.orders[0].have,S.items.berryBeer,ev.orders],[1,1,['berryBeer']],'For the order, for your stock, and the message');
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
  everythingOpen(8);
  S.items = {mushrooms:20,firewood:20};
  S.pot = {dish:'roastedMushrooms',rest:potTime(ACT.roastedMushrooms)};
  doing('berries');
  const time = duration(ACT.roastedMushrooms)*5;
  simulate(time-.1); same(S.items.roastedMushrooms||0,0,'Dishes just before the end');
  simulate(.2);      same(S.items.roastedMushrooms,2,'Dishes at the end');
  same(S.active,'berries','What you are doing');
});
test('It waits when something runs out, and goes on by itself',()=>{
  everythingOpen(8);
  S.items = {mushrooms:0,firewood:20};
  S.pot = {dish:'roastedMushrooms',rest:1};
  simulate(100); same(S.items.roastedMushrooms||0,0,'Dishes without mushrooms');
  S.items.mushrooms = 2; simulate(2);
  same(S.items.roastedMushrooms,2,'Dishes with mushrooms');
});

/* ---------- EXPEDITION ---------- */
about('Expedition');
const team = (...ids)=>ids.map(hired);       // a party of adventurers
const walkIn = (party,place='tunnels')=>{S.run = {party,place,paid:partyWage(party),floor:DUNGEONS[place].from,health:partyStat(party,'health'),rest:placeSec(place),retreat:0,loot:{gold:0},pack:{},met:[]}};
test('A party comes back with gold',()=>{
  everythingOpen(20); walkIn(team('drifter','drifter','drifter'));
  const ev = simulate(1800);
  same(S.run,null,'The party in the cave');
  check(ev.run&&ev.run.place==='tunnels'&&S.lastRun.floors>0,'They did not clear a floor');
  same(S.gold,S.lastRun.loot.gold,'Your gold is what they found');
  same(S.bestFloor,S.lastRun.floors,'Best floor');
});
test('A stronger party comes further',()=>{
  const average = party=>{
    let n = 0;
    for(let i=0;i<100;i++){everythingOpen(40); walkIn([...party],'halls'); while(S.run)finishFloor(newEvents()); n += S.lastRun.floors}
    return n/100;
  };
  const weak = average(team('drifter','drifter','drifter')), strong = average(team('knight','knight','knight'));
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
test('Every adventurer brings what the list says',()=>{
  everythingOpen(1);                       // reputation too low for anybody to be stronger than the list
  for(const k in HEROES){
    const h = HEROES[k], m = member(hired(k));
    same([m.name,m.art,m.color,m.wage,m.power,m.health,m.ore,m.gold,m.heal],[h.name,k,h.color,h.wage,h.power,h.health,h.ore||0,h.gold||0,h.heal||0],h.name);
  }
  everythingOpen(99);
  same([member(hired('knight')).power,member(hired('knight')).health],[Math.round(HEROES.knight.power*HERO_MAX),Math.round(HEROES.knight.health*HERO_MAX)],'A knight at the highest reputation');
});
function withMadeUp(run){                  // somebody who is not an adventurer, like your own character later
  MEMBER_KINDS.madeUp = m=>({name:m.name,art:'knight',color:'#fff',power:m.power,health:50,heal:2});
  try{run({kind:'madeUp',name:'Somebody new',power:10})}finally{delete MEMBER_KINDS.madeUp}
}
test('Somebody who is not an adventurer can join, and gets no wage',()=>withMadeUp(who=>{
  everythingOpen(1); S.party = [...team('drifter'),who];
  same(['power','health','heal','gold','ore'].map(x=>partyStat(S.party,x)),[HEROES.drifter.power+10,Math.round((HEROES.drifter.health+50)*(1+power('partyHealth'))),2,0,0],'What the party can do');
  same(partyWage(S.party),HEROES.drifter.wage,'Wages');
  startRun(); same(S.run.paid,HEROES.drifter.wage,'Paid');
  const ev = simulate(1800);
  check(ev.run&&S.lastRun.floors>0,'They did not clear a floor');
  healthy('After the expedition');
}));
test('Somebody who is not an adventurer does not go to the bar when you send them away',()=>withMadeUp(who=>{
  everythingOpen(); S.party = [who]; const bar = JSON.stringify(S.waiting);
  same(sendBack(0),who,'Sent back');
  same([S.party,S.gold,JSON.stringify(S.waiting)],[[],0,bar],'Party, gold and bar');
}));

/* ---------- WHAT YOU CHOOSE ---------- */
function refused(run,what){                // nothing may change when something is not allowed
  const before = JSON.stringify(S), got = run();
  check(!got,`${what}: it was allowed`);
  same(JSON.stringify(S),before,`${what}, your game`);
}
function costs(gold,run,what){             // one gold too little is refused, exactly enough works and leaves nothing
  S.gold = gold-1; refused(run,`${what} with 1 gold too little`);
  S.gold = gold; const got = run();
  check(got,`${what} did not work with exactly enough gold`);
  same(S.gold,0,`Gold after ${what}`);
  return got;
}
about('Buying and selling');
test('A tool costs gold, and you buy it only once',()=>{
  fresh();
  same(costs(SHOP.kettle.price,()=>buyItem('kettle'),'buying a kettle'),SHOP.kettle.price,'The answer');
  same(S.kettle,1,'Kettles');
  S.gold = 1e6; refused(()=>buyItem('kettle'),'A second kettle');
  refused(()=>buyItem('nothing'),'Something that does not exist');
});
test('Selling gives gold, and never more than you have',()=>{
  fresh(); S.items.firewood = 10;
  refused(()=>sellItem('firewood',11),'Selling more than you have');
  for(const n of [0,-1,NaN])refused(()=>sellItem('firewood',n),`Selling ${n}`);
  refused(()=>sellItem('water',1),'Selling water');
  same(sellItem('firewood',4),4*ITEMS.firewood.sellPrice,'The answer');
  same([S.items.firewood,S.gold,S.stats.earned],[6,4*ITEMS.firewood.sellPrice,4*ITEMS.firewood.sellPrice],'Firewood, gold and earned');
});
test('Every store grows step by step, until the biggest size',()=>{
  for(const s in STORES){
    fresh();
    for(let next;next = nextSize(s);){
      same(costs(next.cost,()=>growStore(s),`a bigger ${s}`),next,'The new size');
      same(storeMax(s),next.max,`Room in ${s}`);
    }
    S.gold = 1e9; refused(()=>growStore(s),`A ${s} bigger than the biggest`);
  }
  refused(()=>growStore('attic'),'A store that does not exist');
});
test('The hearth grows until the biggest size',()=>{
  fresh();
  HEARTH_COST.forEach((cost,i)=>same(costs(cost,growHearth,'a bigger hearth'),i+2,'The new size'));
  S.gold = 1e9; refused(growHearth,'A hearth bigger than the biggest');
});

about('Quests, plans and furniture');
test('You claim a quest once, and only when it is done',()=>{
  fresh(); const q = openQuests()[0];
  refused(()=>claimReward(q.id),'A quest that is not done');
  S = restore(JSON.parse(JSON.stringify(OLD_SAVES['1.7']))); S.claimed = {};
  const done = openQuests().find(questDone);
  check(done,'No quest is done in the old save');
  same(claimReward(done.id)?.id,done.id,'The answer');
  check(S.claimed[done.id],'It is not claimed');
  refused(()=>claimReward(done.id),'The same quest again');
});
test('Big plans cost gold, and the festival comes last',()=>{
  fresh(); S.gold = 1e9; refused(()=>payForPlan('festival'),'A festival before the plans');
  refused(()=>payForPlan(PLANS.at(-1).id),'A plan that is not for sale yet');
  for(const p of PLANS){
    same(costs(p.cost,()=>payForPlan(p.id),p.name).id,p.id,'The answer');
    S.gold = 1e9; refused(()=>payForPlan(p.id),`${p.name} again`);
  }
  costs(festivalCost(),()=>payForPlan('festival'),'the festival');
  same(S.festivals,1,'Festivals');
  check(festivalCost()>FESTIVAL.cost,'The next festival does not cost more');
});
test('Furniture costs gold once, and swapping is free',()=>{
  everythingOpen(); const [a,b] = Object.keys(FURNITURE).filter(f=>FURNITURE[f].spot==='wall');
  same(costs(FURNITURE[a].cost,()=>placeFurniture(a),'the first piece'),{bought:true},'The answer');
  refused(()=>placeFurniture(a),'The piece that already stands there');
  costs(FURNITURE[b].cost,()=>placeFurniture(b),'the second piece');
  same(placeFurniture(a),{bought:false},'Putting the first one back without gold');
  same([S.room.wall,S.furniture[a],S.furniture[b],S.gold],[a,true,true,0],'On the wall, both yours, and gold');
  fresh({gold:1e6}); refused(()=>placeFurniture(a),'Furniture before the smithy');
});

about('Your garden and orders, by hand');
test('New plots cost gold, until the garden is full',()=>{
  everythingOpen();
  for(const cost of PLOT_COST.slice(3))costs(cost,digPlot,'a new plot');
  same(S.garden.length,PLOT_COST.length,'Plots');
  S.gold = 1e6; refused(digPlot,'One plot too many');
});
test('Plant all stops when your gold is gone, and harvest all takes everything',()=>{
  everythingOpen(20); S.gold = CROPS.berries.cost*2;
  same(plantGarden('berries'),2,'Plots planted');
  same(S.gold,0,'Gold');
  refused(()=>plantGarden('berries'),'Planting without gold');
  simulate(CROPS.berries.sec);
  same(harvestGarden(newEvents()),CROPS.berries.n*2,'Harvested');
});
test('You set your stock aside, and get it back when you send somebody away',()=>{
  everythingOpen(1);
  refused(()=>setAside(0),'Giving without an order');
  refused(()=>refuseOrder(0),'Sending nobody away');
  Object.assign(S.orders[0],{item:'berryBeer',n:10,have:0,who:0,wait:0});
  refused(()=>setAside(0),'Giving without stock');
  S.items.berryBeer = 4;
  refused(()=>finishOrder(S.orders[0],newEvents()),'Payment for an order that is not ready');
  same(setAside(0),4,'Set aside');
  same([S.items.berryBeer,S.orders[0].have,S.sold.berryBeer],[0,4,4],'Stock, for the order, and sold');
  same(refuseOrder(0),4,'Given back');
  same([S.items.berryBeer,S.sold.berryBeer,S.orders[0].item,S.orders[0].wait],[4,0,null,ORDER_SKIP],'Stock, sold and the next order');
});
test('A finished order can not be sent away, and keeps what is too much',()=>{
  everythingOpen(1);
  Object.assign(S.orders[0],{item:'berryBeer',n:3,have:0,who:0,wait:0}); S.items.berryBeer = 5;
  same(setAside(0),3,'Set aside'); same(S.items.berryBeer,2,'Left in stock');
  refused(()=>refuseOrder(0),'Sending a finished order away');
});

about('Your work, slow pot and Your table');
test('You only start what you can make',()=>{
  fresh();
  same(beginAction('firewood')?.id,'firewood','The answer');
  same([S.active,S.rest],['firewood',duration(ACT.firewood)],'What you are doing');
  refused(()=>beginAction('berryBeer'),'Brewing before it is open');
  refused(()=>beginAction('nothing'),'Work that does not exist');
  endAction(); same(S.active,null,'After stopping');
  everythingOpen(1); refused(()=>beginAction('pine'),'Work above your level');
  refused(()=>beginAction('berryBeer'),'Brewing without ingredients');
});
test('Every skill remembers what you started last, but not something refused',()=>{
  everythingOpen(20); S.items.birchLogs = S.items.berries = S.items.water = S.items.firewood = S.items.ironBar = 9;
  beginAction('firewood'); beginAction('birch'); beginAction('ironBar'); beginAction('sword'); beginAction('berryBeer'); beginAction('yew');
  same(S.last,{chopping:'birch',smithing:'sword',brewing:'berryBeer'},'What you did last');
  endAction(); same(fromCode(toCode(S)).last,S.last,'After saving');
});
test('An older save starts with what you are doing, or the highest level you made',()=>{
  const d = {v:2,active:'birch',done:{birch:5,oak:90,berries:300,herbs:2}};
  same(restore(d).last,{chopping:'birch',foraging:'herbs'},'After loading');
  same(restore({v:2,last:{chopping:'berries',foraging:'__proto__',mining:7,cooking:'beefStew',smithing:'sword',fishing:'eel'}}).last,{fishing:'eel',smithing:'sword'},'After nonsense');
});
test('The next place opens only when you are ready for it',()=>{
  fresh(); refused(openNextPlace,'A place in a new game');
  const k = nextUnlock(), {progress} = UNLOCKS[k];
  try{UNLOCKS[k].progress = ()=>UNLOCKS[k].max; same(openNextPlace(),k,'The place')}finally{UNLOCKS[k].progress = progress}
  check(S.unlocked[k],'It did not open');
});
test('You choose the wood you burn',()=>{
  fresh(); const skill = WOOD_SKILLS[0];
  for(const k of [...WOODS,'any']){chooseWood(skill,k); same(S.wood[skill],k,'Wood')}
  refused(()=>chooseWood(skill,'berries'),'Burning berries');
  refused(()=>chooseWood('fishing','any'),'Wood for fishing');
});
test('The slow pot takes only dishes you know, and the same one again empties it',()=>{
  everythingOpen(POT_LEVEL);
  putInPot('roastedMushrooms'); same(S.pot,{dish:'roastedMushrooms',rest:potTime(ACT.roastedMushrooms)},'In the pot');
  refused(()=>putInPot('berryBeer'),'Beer in the pot');
  putInPot('roastedMushrooms'); same(S.pot.dish,null,'After tapping it again');
  everythingOpen(POT_LEVEL-1); refused(()=>putInPot('roastedMushrooms'),'The pot below its level');
});
test('Your table has one drink, and the same one again takes it away',()=>{
  fresh(); refused(()=>putOnTable('firewood'),'Drinking firewood');
  putOnTable('berryBeer'); S.treatLeft.drink = 100;
  putOnTable('wine'); same([S.treat.drink,S.treatLeft.drink],['wine',0],'The drink, and time left of the old one');
  putOnTable('wine'); same(S.treat,{},'After tapping it again');
});

about('Your party');
test('You pay the wage, and get it back when you send somebody away',()=>{
  everythingOpen(); S.waiting = {knight:1};
  same(costs(HEROES.knight.wage,()=>hire('knight'),'hiring a knight'),team('knight'),'The party');
  same(S.waiting.knight,0,'Knights at the bar');
  S.gold = 1e6; refused(()=>hire('knight'),'A knight who is not there');
  S.gold = 0; same(sendBack(0),hired('knight'),'Sent back');
  same([S.party,S.waiting.knight,S.gold],[[],1,HEROES.knight.wage],'Party, bar and gold');
  refused(()=>sendBack(0),'Sending nobody back');
});
test('A party has a limited number of seats',()=>{
  everythingOpen(); S.gold = 1e6; S.waiting = {drifter:20};
  for(let i=0;i<partySize();i++)check(hire('drifter'),'There is no seat left');
  refused(()=>hire('drifter'),'One too many');
});
test('A party goes into the cave once, and nobody can join or leave on the way',()=>{
  everythingOpen(); refused(startRun,'An empty party');
  S.gold = 1e6; S.waiting = {drifter:3}; hire('drifter'); hire('drifter');
  startRun();
  same([S.run.party,S.run.paid,S.run.floor,S.run.health,S.run.rest],[team('drifter','drifter'),2*HEROES.drifter.wage,1,partyStat(team('drifter','drifter'),'health'),placeSec('tunnels')],'The party in the cave');
  same([S.party,S.stats.parties],[[],1],'The next party, and parties sent');
  refused(()=>hire('drifter'),'Joining on the way'); refused(()=>sendBack(0),'Leaving on the way'); S.party = team('drifter'); refused(startRun,'A second party');
});

/* ---------- BEING AWAY ---------- */
about('Your character');
const LOOK = {skin:'dark',hair:'curls',hairColor:'red',beard:'none',clothes:'blue'};
test('You choose a name and a look, and it costs nothing',()=>{
  fresh({gold:7});
  same(changeMe({name:'  Mila   the Brave ',...LOOK}),{name:'Mila the Brave',...LOOK},'Your character');
  same(S.gold,7,'Gold');
});
test('Without a name nothing changes',()=>{
  fresh();
  for(const name of ['','   ','<>',null,7])refused(()=>changeMe({name,...LOOK}),`The name ${show(name)}`);
});
test('A name has at most 16 characters and no code in it',()=>{
  same(cleanName('Abcdefghijklmnopqrstuvwxyz'),'Abcdefghijklmnop','A long name');
  same(cleanName('<img src="x">&'),'img src=x','A name with code');
  same(cleanName("Zoë d'Arc"),"Zoë d'Arc",'An ordinary name');
});
test('Your character stays the same after saving, also with special letters',()=>{
  for(const name of ['Zoë','Łukasz','小林','Beer 🍺']){
    fresh(); changeMe({name,...LOOK}); S.meFound = true;
    const s = fromCode(toCode(S));
    same([s?.me,s?.meFound],[{name,...LOOK},true],`The character ${name}`);
  }
});
test('An old save gets the innkeeper it always had, and nonsense is replaced',()=>{
  S = restore(JSON.parse(JSON.stringify(OLD_SAVES['1.7'])));
  same([S.me,S.meFound],[{name:'',...FIRST_LOOK},false],'After loading 1.7');
  same(restore({v:2,me:{name:{},skin:'__proto__',hair:['long'],beard:'toString',clothes:'blue'}}).me,{name:'',...FIRST_LOOK,clothes:'blue'},'After nonsense');
});

about('Being away');
test('12 hours away gives the same as staying',()=>{
  const start = ()=>{everythingOpen(30); S.plans.boy = true; S.items.berryBeer = 50; S.items.water = 50; doing('pine')};
  seed = 5; start(); simulate(12*3600);
  const away = [S.xp.chopping,S.gold]; healthy('After 12 hours at once');
  seed = 5; start(); for(let i=0;i<720;i++)simulate(60);
  near(S.xp.chopping,away[0],.03,'Xp in small steps');
  near(S.gold,away[1],.1,'Gold in small steps');
});
test('How long you can be away: 4 hours, and big plans make it longer',()=>{
  fresh(); same(maxOffline(),4*3600,'Without plans');
  for(const [id,h] of [['lantern',8],['key',12],['bed',24]]){S.plans[id] = true; same(maxOffline(),h*3600,`With ${id}`)}
  fresh(); S.plans.bed = true; check(!plansOnSale().some(p=>p.offline),'A plan that does nothing is for sale');
});
test('An old save still gets its 12 hours once',()=>{
  S = restore({v:2,pace:2}); same(maxOffline(),12*3600,'From before 2.1');
  S.oldAway = false; S = restore(JSON.parse(JSON.stringify(S))); same(maxOffline(),4*3600,'After that');
  S = restore({v:2,pace:2,plans:{bed:true}}); same(maxOffline(),24*3600,'With the room under the roof');
});
test('You can choose food and drink for the next party while one is away',()=>{
  everythingOpen(20); S.items.cider = 9; S.items.mead = 9; S.party = team('drifter'); choosePack('cider'); startRun();
  choosePack('mead'); same([S.run.pack,S.pack],[{drink:'cider'},{drink:'mead'}],'This party and the next');
});
test('A finished expedition and a grown garden wait for you',()=>{
  everythingOpen(20); S.gold = 5; plant(S.garden[0],'berries'); walkIn(team('drifter'));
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
  const was = PACES[old.pace]||OLD_XP;
  for(const k in old.xp)same([level(k),S.xp[k]>=old.xp[k]],[levelFor(old.xp[k],l=>was[l]),true],`Level in ${k}`);
  same(characterLevel(),levelFor(Object.values(old.xp).reduce((n,x)=>n+Math.floor(x),old.headstart||0),l=>was[l]*CHARACTER_FACTOR),'Reputation');
  for(const what of ['unlocked','claimed','furniture','finds','plans'])for(const k in old[what])if(old[what][k])check(S[what][k],`You lost ${k} (${what})`);
  for(const k in GEAR)if(old[k])check(S[k]>0,`You lost your ${GEAR[k].name}`);
  for(const k in old.done)if(ACT[k]&&getsStars(ACT[k]))check(S.done[k]>=old.done[k],`The stars of ${k} went back`);
  for(const s in old.store)if(STORES[s])same(S.store[s],old.store[s],`The size of ${s}`);
  if(old.garden)same(S.garden.map(p=>p.crop),old.garden.map(p=>p.crop),'What grows in the garden');
  if(old.run)same([S.run?.party,S.run?.floor,S.run?.loot],[old.run.party.map(m=>typeof m==='string'?hired(m):m),old.run.floor,old.run.loot],'The party in the cave');
  healthy('After loading');
  simulate(3600);
  healthy('One hour later');
});
test('The pace: quick until level 10, about twice as long to 40 and 60, and no dip on the way',()=>{
  for(let l=1;l<MAX_LEVEL;l++)check(xpFor(l+1)-xpFor(l)>(l>1?xpFor(l)-xpFor(l-1):0),`Level ${l+1} costs less than the one before`);
  for(let l=1;l<=10;l++)check(xpFor(l)<=PACES[2][l],`Level ${l} takes longer than before`);
  near(xpFor(40)/PACES[2][40],1.85,.1,'To level 40'); near(xpFor(60)/PACES[2][60],1.85,.1,'To level 60'); near(xpFor(99)/PACES[2][99],1.03,.03,'To level 99');
});
test('A save from 2.1 keeps every level and the reputation with the new pace, and is converted once',()=>{
  const was = PACES[2], repWas = x=>levelFor(x,l=>was[l]*CHARACTER_FACTOR);
  for(const l of [1,2,9,10,11,25,45,60,80,98,99])for(const x of [was[l],Math.floor((was[l]+was[l+1])/2),was[l+1]-1]){
    const old = {v:2,pace:2,headstart:5000,xp:Object.fromEntries(SKILLS.map(s=>[s.id,x]))}, total = x*SKILLS.length+5000;
    S = restore(copy(old));
    same([S.pace,level('chopping'),characterLevel()],[PACE,l,repWas(total)],`With ${x} xp`);
    const again = restore(copy(S)); same([again.xp,again.headstart],[S.xp,S.headstart],`The second time, with ${x} xp`);
    if(l===99)continue;
    const part = (have,need)=>(have-need(l))/(need(l+1)-need(l)), is = part(S.xp.chopping,xpFor), before = part(x,l=>was[l]);
    check(Math.abs(is-before)<=.01,`With ${x} xp: ${is} of the way to the next level, it was ${before}`);
  }
  const x = 52733, total = x*SKILLS.length+5000;         // here the skills grow more than the reputation should
  S = restore({v:2,pace:2,headstart:5000,xp:Object.fromEntries(SKILLS.map(s=>[s.id,x]))});
  check(S.headstart<0,`The headstart is ${S.headstart}`); same(characterLevel(),repWas(total),'Reputation with a headstart below 0');
  healthy('With a headstart below 0');
});
test('A save from a later pace stays as it is, and an unknown pace is read as the oldest',()=>{
  const xpOfPace = pace=>restore({v:2,pace,xp:{chopping:30000}}).xp.chopping;
  same(xpOfPace(PACE+1),30000,'From a later pace');
  for(const pace of ['toString','x'])same(xpOfPace(pace),xpOfPace(1),`With pace ${pace}`);
  check(xpOfPace(1)>30000,'The oldest pace is not converted');
});
test('Saving and loading changes nothing',()=>{
  S = restore(copy(OLD_SAVES['1.7']));
  const once = copy(S);
  same(fromCode(toCode(S)),once,'The game after a save code');
});
test('A party from an older save is still there, at the table and in the cave',()=>{
  const loot = {gold:120,coal:3,ironOre:2};
  const d = {...copy(OLD_SAVES['1.7']),party:['knight','ghost','miner'],run:{party:['thief','healer','thief'],paid:290,floor:6,health:41,rest:4,loot}};
  S = restore(copy(d));
  same(S.party,team('knight','miner'),'The party you were putting together');
  same(S.run,{party:team('thief','healer','thief'),paid:290,place:'halls',floor:6,health:41,rest:4,retreat:.25,loot,pack:{},met:[]},'The party in the cave');
  const once = copy(S);
  same(fromCode(toCode(S)),once,'Saving and loading again');
  S.active = null; const gold = S.gold; simulate(3600);
  check(!S.run&&S.gold>=gold+120,'The loot did not come home');
});
test('A broken save code is refused',()=>{
  for(const code of ['','hello','e30=',btoa('{"v":1}'),btoa('null'),btoa('[]')])same(fromCode(code),null,`Code "${code}"`);
});
test('A save with nonsense in it still gives a working game',()=>{
  S = restore({v:2,gold:-5,items:{firewood:'many',berries:NaN,water:1e99},xp:{chopping:-1},active:'nothing',garden:'no',orders:[7],party:[1,'ghost',null,{},{kind:'hero',id:'ghost'},{kind:'hero',id:['knight']},{kind:'ghost',id:'knight'}],run:{party:['ghost',{kind:'hero'}]},pot:{dish:'firewood'}});
  healthy('After loading'); simulate(600); healthy('Ten minutes later');
  same([S.gold>=0,S.active,S.party,S.run],[true,null,[],null],'Gold, what you are doing, and the party');
});

/* ---------- A TOOL FOR EVERY KIND ---------- */
about('A tool for every kind');
const giveTool = k=>{const g = TOOL_GROUPS[Object.keys(TOOL_GROUPS).find(g=>TOOL_GROUPS[g].includes(k))]; for(const x of g)S[x] = 0; S[k] = 1};
const tooled = ACTIONS.filter(a=>a.tool);
const fillFor = a=>{for(const k in a.in)S.items[k==='wood'?'firewood':k] = a.in[k]*3};
test('Every tree, ore and fish needs its own tool, and a better one is fine too',()=>{
  for(const a of tooled){
    const g = TOOL_GROUPS[a.requires], i = g.indexOf(a.tool);
    everythingOpen(); fillFor(a); giveTool(g[i+1]); check(!canMake(a),`${a.name} with ${GEAR[g[i+1]].name}`); refused(()=>beginAction(a.id),a.name);
    same(stopReason(a),`you need ${aTool(a.tool)}`,'The reason');
    for(const k of g.slice(0,i+1)){giveTool(k); check(canMake(a),`${a.name} with ${GEAR[k].name}`)}
  }
  for(const s of ['chopping','foraging','fishing','mining']){const list = skillOf(s).actions.filter(a=>a.tool).map(a=>a.tool); same(new Set(list).size,list.length,`Different tools in ${s}`)}
});
test('A better tool is always faster and costs more, and you can buy it when you need it',()=>{
  for(const g in TOOL_GROUPS)TOOL_GROUPS[g].forEach((k,i,all)=>{
    if(!i)return;
    const better = all[i-1];
    check(SHOP[k].price<SHOP[better].price,`${better} is not more expensive than ${k}`); check((SHOP[k].lvl||0)<SHOP[better].lvl||g==='bucket',`${better} does not need a higher level than ${k}`);
    if(g!=='bucket')check(g==='basket'?(SHOP[k].fast||0)<=SHOP[better].fast:(SHOP[k].fast||0)<SHOP[better].fast,`${k} is as fast as ${better}`);
  });
  for(const a of tooled)same([SHOP[a.tool].skill,SHOP[a.tool].lvl],[a.skill.id,a.lvl],`The level for ${a.tool}`);
  same(ACTIONS.filter(a=>SHOP[outOf(a)]).map(a=>a.id),[],'Tools you can still smith');
});
test('You buy tools one after the other, with enough gold and the right level',()=>{
  everythingOpen(24); S.gold = 1e6;
  same([!!buyItem('reinforcedAxe'),!!buyItem('steelAxe')],[false,false],'Without the one before it');
  const gold = S.gold; same(buyItem('ironAxe'),SHOP.ironAxe.price,'The iron axe'); same([S.ironAxe,S.gold],[1,gold-SHOP.ironAxe.price],'You have it and paid for it');
  same(buyItem('ironAxe'),null,'A second one'); check(buyItem('reinforcedAxe'),'No reinforced axe');
  same(buyItem('steelAxe'),null,'A steel axe at level 24'); S.xp.chopping = xpFor(25); S.gold = SHOP.steelAxe.price-1; same(buyItem('steelAxe'),null,'One gold short');
  S.gold++; check(buyItem('steelAxe')&&S.gold===0&&canMake(ACT.walnut),'No steel axe with exactly enough');
});
test('Nobody can get stuck: from the old tools you can reach everything',()=>{
  const have = new Set([...Object.keys(SHOP),'wood']), left = new Set(ACTIONS.filter(a=>!a.later&&!a.skill.trains&&a.skill.id!=='crafting'));
  for(let more=true;more;){
    more = false;
    for(const a of left){
      const g = a.requires&&TOOL_GROUPS[a.requires];
      if(Object.keys(a.in).every(k=>have.has(k))&&(!g||g.slice(0,g.indexOf(toolFor(a))+1).some(k=>have.has(k)))){left.delete(a); for(const k in a.out)have.add(k); more = true}
    }
  }
  same([...left].filter(a=>!Object.keys(a.in).includes('scrapIron')).map(a=>a.name),[],'Out of reach');
});
test('You can buy every tool only once',()=>{
  everythingOpen(99); S.gold = 1e9; for(const g in TOOL_GROUPS)for(const k of [...TOOL_GROUPS[g]].reverse()){
    buyItem(k,1); check(hasTool(k),`You can not buy ${k}`); const gold = S.gold; same([buyItem(k),S.gold,S[k]],[null,gold,1],`Buying ${k} again`);
  }
  for(const g in TOOL_GROUPS)for(const k of TOOL_GROUPS[g])same(buyItem(k,1),null,`${k} when you have them all`);
});
const chainFor = skill=>function chain(k){  // seconds, and xp in this skill, for one of these with everything you need for it
  if(k==='wood')k = 'firewood';
  const a = k==='ironOre'?ACT.ironVein:makerOf(k), n = a.out[k]*(1+doubleChance(a)/100), need = Object.entries(a.in).map(([x,q])=>chain(x).map(v=>v*q));
  return [duration(a)+need.reduce((t,x)=>t+x[0],0),(a.skill.id===skill?a.xp:0)+need.reduce((t,x)=>t+x[1],0)].map(v=>v/n);
};
test('Weapons and armour teach you more than jewels and loose bars, and better metal teaches more',()=>{
  everythingOpen(80); for(const g of ['axe','pickaxe'])giveTool(TOOL_GROUPS[g][0]); S.claimed = {}; forget();
  const chain = chainFor('smithing');
  const rate = k=>{const [sec,xp] = chain(k); return xp/sec}, metals = [['ironHelmet','sword','ironArmour'],['steelHelmet','steelSword','steelArmour'],['silversteelHelmet','silversteelSword','silversteelArmour'],['moonstoneHelmet','moonstoneBlade','moonstoneArmour']];
  const least = metals.map(m=>Math.min(...m.map(rate))), most = metals.map(m=>Math.max(...m.map(rate)));
  for(let i=1;i<4;i++)check(least[i]>most[i-1],`Metal ${i+1} teaches less than the one before it`);
  for(const [i,jewel,bar] of [[1,'silverRing','silverBar'],[2,'goldRing','goldBar'],[3,'amulet','steelBar']])check(rate(jewel)<least[i]&&rate(bar)<least[i],`${jewel} or ${bar} teaches more than armour`);
});
test('You can smith weapons and armour as often as you like, and you keep learning',()=>{
  for(const k of ['sword','ironHelmet','ironArmour','steelHelmet','steelSword','steelArmour','silversteelHelmet','moonstoneHelmet']){
    everythingOpen(70); Object.assign(S.items,{ironBar:25,steelBar:25,silverBar:25,moonstone:25,firewood:20}); const xp = S.xp.smithing;
    check(beginAction(k),`You can not start with ${k}`); simulate(duration(ACT[k])*4+.1); check(S.done[k]>=4&&S.xp.smithing>=xp+4*xpOf(ACT[k]),`${k} stops too early`); healthy(k);
  }
});
test('The smith has something to make from the first levels on',()=>{
  const list = skillOf('smithing').actions.filter(a=>WEAR[outOf(a)]).map(a=>a.lvl).sort((a,b)=>a-b); check(list[0]<=5&&list[1]<=10,'The first weapon comes too late');
  const all = skillOf('smithing').actions.map(a=>a.lvl).sort((a,b)=>a-b); all.forEach((l,i)=>i&&l<=55&&check(l-all[i-1]<=8,`Nothing new between level ${all[i-1]} and ${l}`));
});
test('An old save gets the tool for everything it could do, only once',()=>{
  const old = {v:2,pace:PACE,axe:1,rod:1,steelRod:1,xp:{chopping:xpFor(60),fishing:xpFor(20),mining:xpFor(50)},active:'yew'};
  S = restore(copy(old));
  same([currentTool('axe'),currentTool('rod'),currentTool('pickaxe')],['gildedAxe','steelRod',undefined],'An axe for yew, the rod you had, and nothing where you had nothing');
  check(canMake(ACT.yew)&&S.active==='yew','You can not go on with yew');
  const again = copy(S); again.xp.chopping = xpFor(80); S = restore(again); same(currentTool('axe'),'gildedAxe','Not a second time');
  for(const v in OLD_SAVES){S = restore(copy(OLD_SAVES[v])); for(const a of tooled)if(OLD_SAVES[v][a.requires]>0&&level(a.skill.id)>=a.lvl)check(!missingTool(a),`${a.name} in ${v}`)}
});

test('A save from before foraging had tools keeps everything it could pick, for free and only once',()=>{
  const at = (l,more={})=>{S = restore(copy({v:2,pace:PACE,ownTools:true,gold:50,xp:{foraging:xpFor(l)},...more})); return currentTool('basket')};
  same([at(1),at(5),at(9),at(10),at(34),at(50),at(99)],[undefined,'basket','basket','sickle','fruitPicker','beeSmoker','silverTweezers'],'By level'); same(S.gold,50,'It is free');
  same(at(40,{active:'truffles'}),'truffleHound','While you pick truffles'); check(S.active==='truffles'&&canMake(ACT.truffles),'You can not go on');
  const again = copy(S); again.xp.foraging = xpFor(80); S = restore(again); same(currentTool('basket'),'truffleHound','Not a second time');
  S = restore(copy({v:2,pace:PACE,ownTools:true,basket:0,xp:{foraging:xpFor(30)}})); same(currentTool('basket'),undefined,'A new save without a basket');
  for(const v in OLD_SAVES){S = restore(copy(OLD_SAVES[v])); for(const a of skillOf('foraging').actions)if(level('foraging')>=a.lvl)check(!missingTool(a),`${a.name} in ${v}`)}
});
test('A save from before the better kettles, pans and barrel keeps everything it could make, for free and only once',()=>{
  const at = (l,more={},have={kettle:1,barrel:1,oldPan:1})=>{S = restore(copy({v:2,pace:PACE,ownTools:true,basket:0,gold:50,...have,xp:{brewing:xpFor(l),cooking:xpFor(l)},...more})); return ['kettle','barrel','pan'].map(currentTool)};
  same([at(1),at(10),at(35),at(50),at(58),at(99)],[['kettle','barrel','oldPan'],['ironKettle','barrel','pan'],['ironKettle','oakBarrel','steelPan'],['silverKettle','oakBarrel','steelPan'],['silverKettle','oakBarrel','silverPan'],['goldenKettle','oakBarrel','goldenPan']],'By level'); same(S.gold,50,'It is free');
  same(at(20,{},{kettle:1,steelKettle:1,pan:1,steelPan:1}),['steelKettle',undefined,'steelPan'],'You keep what is better, and get no barrel you never had');
  at(60,{active:'mead',items:{water:10,honey:10,firewood:10},pot:{dish:'honeySalmon',rest:5}}); check(S.active==='mead'&&canMake(ACT.mead),'You can not go on'); same([S.pot.dish,missingTool(ACT.honeySalmon)],['honeySalmon',false],'The slow pot');
  at(40); const again = copy(S); again.xp.brewing = again.xp.cooking = xpFor(90); S = restore(again); same(['kettle','barrel','pan'].map(currentTool),['ironKettle','oakBarrel','steelPan'],'Not a second time');
  for(const v in OLD_SAVES){S = restore(copy(OLD_SAVES[v])); for(const a of ACTIONS)if(['kettle','barrel','pan'].includes(a.requires)&&currentTool(a.requires)&&level(a.skill.id)>=a.lvl)check(!missingTool(a),`${a.name} in ${v}`)}
});
test('The slow pot waits for a pan that is good enough',()=>{
  everythingOpen(70); fillFor(ACT.honeySalmon); refused(()=>putInPot('honeySalmon'),'Honey salmon in an old pan'); S.pot.dish = 'honeySalmon'; check(!potCooks(),'It cooks in an old pan'); giveTool('silverPan'); check(potCooks(),'It does not cook in a silver pan'); S.pot = {dish:null,rest:0}; check(putInPot('honeySalmon'),'You can not put it in'); giveTool('oldPan'); check(putInPot('honeySalmon')&&!S.pot.dish,'You can not take it out');
});
test('The best kettles and pans save ingredients and sometimes make double',()=>{
  const chances = ()=>['mead','wine','applePie'].map(k=>[Math.round(saveChance(ACT[k])*100),doubleChance(ACT[k])]);
  everythingOpen(99); S.claimed = {}; const was = chances(), more = (save,twice)=>was.map(([a,b])=>[a+save,b+twice]);
  giveTool('steelKettle'); giveTool('steelPan'); forget(); same(chances(),more(5,0),'Steel'); giveTool('silverKettle'); giveTool('silverPan'); forget(); same(chances(),more(5,0),'Silver'); giveTool('goldenKettle'); giveTool('goldenPan'); forget(); same(chances(),more(5,5),'Golden');
  const sec = duration(ACT.wine); giveTool('oakBarrel'); near(sec/duration(ACT.wine),(1.25+power('speed','brewing'))/(1+power('speed','brewing')),.001,'The oak barrel');
});
test('Your garden needs no foraging tools',()=>{
  everythingOpen(70); S.basket = 0; S.gold = 1e5; S.garden[0].crop = null; check(plant(S.garden[0],'saffron'),'No saffron in the garden'); check(missingTool(ACT.saffron),'And you can pick it in the forest');
});
const many = (id,n,setup)=>{                // does something n times with plenty of room, and adds up what you got
  const ev = newEvents();
  for(let i=0;i<n;i++){for(const s of ['wood','forge','fish','pantry'])for(const k of STORES[s].items)S.items[k] = 0; setup?.(); makeOnce(ACT[id],ev)}
  return ev;
};
test('Every good axe, pickaxe and rod has its own extra, and it does what it says',()=>{
  for(const g of ['axe','pickaxe','rod'])for(const k of TOOL_GROUPS[g])same(!!TOOL_EXTRAS[k],GEAR[k].fast>=.5,`An extra for ${k}`);
  for(const k of TOOL_GROUPS.basket)same(!!TOOL_EXTRAS[k],SHOP[k].lvl>=25,`An extra for ${k}`);
  const n = 8000, at = (k,l=99)=>{everythingOpen(l); S.claimed = {}; giveTool(k)};
  at('silversteelAxe'); let ev = many('birch',n); near(ev.made.firewood,n/2,.1,'Kindling'); near(ev.made.coal,n/2,.1,'Charcoal'); same(ev.toolGold,0,'No gold yet');
  at('moonstoneAxe'); const gold = S.gold; ev = many('birch',n); near(ev.toolGold,n*5,.2,'Hollow trees'); same(S.gold-gold,ev.toolGold,'It is in your purse');
  at('silversteelPickaxe'); ev = many('coal',100); same([ev.toolGold,ev.made.moonstone],[300,undefined],'Gold dust, and no gems yet');
  at('gildedPickaxe'); ev = many('coal',n); near(ev.made.moonstone,n/40,.2,'Hidden gems');
  at('truffleHound'); ev = many('apples',n); near(ev.made.berries,n/2,.1,'Windfall'); near(ev.made.mushrooms,n,.1,'Good nose');
  at('beeSmoker'); const found = many('apples',n).made.apples; giveTool('silverTweezers'); near(many('apples',n).made.apples/found,1.1,.04,'Steady hand');
  at('gildedRod'); ev = many('roach',n); near(ev.toolGold,n*.95*150/40,.25,'Purses');
  at('gildedRod'); const before = many('roach',n).made.roach; giveTool('moonstoneRod'); near(many('roach',n).made.roach/before,1.1,.04,'Full nets');
});
test('A better tool keeps the extras of the ones before it, and the first ones have none',()=>{
  everythingOpen(20); same([extrasOf('axe'),extrasOf('pickaxe'),extrasOf('rod')],[[],[],[]],'With old tools');
  const chance = [doubleChance(ACT.firewood),doubleChance(ACT.roach),saveChance(ACT.ironBar),rubbishChance()];
  giveTool('moonstoneAxe'); giveTool('moonstoneRod'); giveTool('steelPickaxe');
  same(extrasOf('axe'),['steelAxe','silversteelAxe','gildedAxe','moonstoneAxe'],'With a moonstone axe');
  same([doubleChance(ACT.firewood),doubleChance(ACT.roach)],[chance[0]+10,chance[1]+10],'Double'); near(saveChance(ACT.ironBar),chance[2]+.05,.001,'Keeping ingredients'); near(rubbishChance(),chance[3]/2,.001,'Rubbish');
});
test('Extras never go over your store, and stop when it is full',()=>{
  everythingOpen(99); giveTool('moonstoneAxe'); doing('birch'); const gold = S.gold; simulate(12*3600);
  check(storeUsed('wood')<=storeMax('wood')&&storeUsed('forge')<=storeMax('forge'),'More than fits'); healthy('After 12 hours');
  const now = S.gold; simulate(3600); same(S.gold,now,'Gold with a full store');
  everythingOpen(99); giveTool('steelAxe'); S.items.ironBar = 50; const ev = many('firewood',500); same(ev.made.coal,undefined,'Firewood needs no axe, so no extras');
});
test('What you bought helps right away',()=>{
  everythingOpen(60); giveTool('silversteelAxe'); S.gold = 1e5; const was = doubleChance(ACT.firewood), sec = duration(ACT.birch);
  check(buyItem('gildedAxe'),'You can not buy it'); same(doubleChance(ACT.firewood),was+10,'The chance of double'); check(duration(ACT.birch)<sec,'It is not faster');
});
test('Spare tools and the rack from the short time you could smith them become gold, once',()=>{
  S = restore({v:2,pace:PACE,ownTools:true,gold:100,steelAxe:1,items:{ironAxe:3,steelRod:1},store:{tools:2},active:'ironAxe',last:{smithing:'ironAxe'},done:{ironAxe:30},orders:[{item:'ironAxe',n:3,have:1,who:0}]});
  same([S.gold,S.steelAxe,S.active,S.last.smithing],[100+3*50+430+40+100,1,null,undefined],'Gold, your own axe, and what you were doing'); healthy('After loading');
  same(restore(copy(S)).gold,S.gold,'Gold after loading again');
});


/* ---------- THE BALANCE OF THE WHOLE GAME ---------- */
about('The balance of the whole game');
const ready = l=>{everythingOpen(l); S.claimed = {}; for(const k in SHOP)if(!SHOP[k].lvl||SHOP[k].lvl<=l)S[k] = 1; forget()};      // the best tools for that level, no quests or plans
const gathering = ['chopping','foraging','fishing','mining'];
test('Gathering takes about 140 hours to 99, as quick as ever until 25, and a better tree, fish or ore always teaches more',()=>{
  for(const id of gathering){
    const list = ACTIONS.filter(a=>a.skill.id===id), rate = a=>xpOf(a)/duration(a); let h = 0, early = 0;
    for(const l of [50,99]){ready(l); const open = list.filter(a=>a.lvl<=l&&a.lvl>=10); open.forEach((a,i)=>i&&check(a.xp/a.sec>open[i-1].xp/open[i-1].sec,`${a.name} teaches less than ${open[i-1].name}`))}
    for(let l=1;l<99;l++){ready(l); h += (xpFor(l+1)-xpFor(l))/Math.max(...list.filter(a=>a.lvl<=l).map(rate))/3600; if(l===24)early = h}
    near(h,142,.1,`${id} to 99`); check(early<.65,`${id} to 25 takes ${early.toFixed(2)} hours`);
  }
});
test('No skill pays much more or less than the others, with the time for the ingredients counted in',()=>{
  for(const l of [25,40,55,65,75]){
    ready(l); const seen = {};
    const secs = k=>seen[k]??=Math.min(...(k==='wood'?WOODS.map(w=>[makerOf(w),BURN[w]]):ACTIONS.filter(a=>a.out[k]).map(a=>[a,1])).filter(([a])=>a.id!=='meltScrap'&&level(a.skill.id)>=a.lvl).map(([a,n])=>whole1(a)/made(a)/n));
    const made = a=>amountOf(a,outOf(a))*(1+doubleChance(a)/100)*(a.skill.id==='fishing'?1-rubbishChance():1)*(1+power('yield',a.skill.id));
    const whole1 = a=>duration(a)+Object.entries(a.in).reduce((n,[k,x])=>n+x*secs(k),0)*(1-saveChance(a));
    const pays = SKILLS.map(s=>[s.id,Math.max(...ACTIONS.filter(a=>a.skill===s&&a.lvl<=l&&!a.later&&!a.out.water&&a.id!=='meltScrap').map(a=>((a.gold||0)+made(a)*sellsFor(outOf(a)))/whole1(a)))]).sort((a,b)=>a[1]-b[1]);
    const [least,most] = [pays[0],pays.at(-1)]; check(most[1]<least[1]*2.5,`At level ${l} ${most[0]} pays ${(most[1]/least[1]).toFixed(1)} times as much as ${least[0]}`);
  }
});
test('An expedition teaches you less than a fifth of what you learn by fighting yourself, because you get it for free',()=>{
  for(const [id,monster] of [['tunnels','giantSpiders'],['halls','wolves'],['crypt','caveTrolls'],['deep','dragonWhelps']]){
    const p = DUNGEONS[id]; let xp = 0; for(let f=p.from;f<=p.to;f++)xp += floorXp(f)*p.learn;
    const part = xp/((p.to-p.from+1)*p.sec)/(ACT[monster].xp/ACT[monster].sec); check(part>.03&&part<.2,`${p.name}: ${part.toFixed(2)}`);
  }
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
      for(const t in SHOP)if((!SHOP[t].unlock||open(SHOP[t].unlock))&&!hasTool(t))buyItem(t);
      for(const t in ITEMS)if(ITEMS[t].sellPrice&&!t.endsWith('Bar')&&S.items[t]>=(S.gold<60?20:40)){const n = Math.floor(S.items[t]/2); S.items[t] -= n; earn(n*ITEMS[t].sellPrice)}
      for(const t in ITEMS)if(ITEMS[t].price||ITEMS[t].gearPrice)sellItem(t,forSale(t));
      for(const s in STORES){if(!open({hides:'combat',essence:'magic',weapons:'smithing',quiver:'crafting'}[s]))continue; const next = sizesOf(s)[S.store[s]+1]; if(next&&S.gold>next.cost*1.5&&pay(next.cost))S.store[s]++}
      const plan = plansOnSale()[0];
      if(plan&&S.gold>plan.cost+500&&pay(plan.cost))S.plans[plan.id] = true;
    }
    if(gardenOpen())for(const p of S.garden){harvest(p,newEvents()); plant(p,'berries')}
    for(const o of S.orders)if(orderDone(o))finishOrder(o,newEvents());
    if(potOpen()&&!S.pot.dish)S.pot = {dish:'mushroomSoup',rest:potTime(ACT.mushroomSoup)};
    if(open('expedition')&&!S.run){
      while(S.party.length<partySize()&&(k = Object.keys(S.waiting).find(h=>S.waiting[h]&&S.gold>=HEROES[h].wage))){S.waiting[k]--; pay(HEROES[k].wage); S.party.push(hired(k))}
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

/* ---------- COMBAT AND WHAT YOU WEAR ---------- */
about('Combat and what you wear');
const ME = {kind:'me'};
test('A fight gives xp, gold and a hide',()=>{
  everythingOpen(1); same(beginAction('caveRats')?.id,'caveRats','The fight');
  const ev = simulate(60);
  same([S.xp.combat,S.gold,S.items.smallHide,ev.fightGold],[200,20,10,20],'After ten fights');
  same(fightsWon(),10,'Fights won');
});
test('You keep fighting and learning when the hide rack is full',()=>{
  for(const boy of [false,true]){
    everythingOpen(1); S.items.smallHide = 50; S.plans.boy = boy; beginAction('caveRats'); simulate(60);
    same([S.active,S.items.smallHide,S.xp.combat],['caveRats',50,200],`With a full rack${boy?" and the grocer's boy":''}`);
  }
});
test('Combat to level 99 takes about 181 hours without bonuses',()=>{
  let hours = 0;
  for(let l=1;l<99;l++){
    const best = Math.max(...skillOf('combat').actions.filter(a=>a.lvl<=l).map(a=>a.xp/a.sec));
    hours += (xpFor(l+1)-xpFor(l))/best/3600;
  }
  near(hours,181,.1,'Hours');
});
test('You only wear what you have and are good enough for',()=>{
  everythingOpen(1); refused(()=>wearItem('sword'),'A sword you do not have');
  S.items.sword = S.items.steelSword = S.items.goldRing = S.items.berries = 1;
  refused(()=>wearItem('steelSword'),'A steel sword at combat level 1'); refused(()=>wearItem('berries'),'Berries'); refused(()=>takeOff('weapon'),'Taking off nothing');
  same(wearItem('goldRing'),'goldRing','A ring');
  same(wearItem('sword'),'sword','A plain sword at combat level 1');
  same([S.items.sword,S.items.goldRing,S.wear],[0,0,{weapon:'sword',helmet:null,armour:null,cloak:null,jewel:'goldRing'}],'What you wear is out of your stock');
  S.unlocked.combat = false; S.items.silverRing = 1; refused(()=>wearItem('silverRing'),'Before you can fight');
});
test('Something new goes on, and the old one goes back to your stock',()=>{
  everythingOpen(20); S.items.sword = S.items.steelSword = 1; wearItem('sword'); wearItem('steelSword');
  same([S.wear.weapon,S.items.sword,S.items.steelSword],['steelSword',1,0],'After swapping');
  same(takeOff('weapon'),'steelSword','Taken off'); same([S.wear.weapon,S.items.steelSword],[null,1],'After taking it off');
});
const sellAll = ()=>{for(const k in WEAR)sellItem(k,forSale(k))};
test('You never sell what you wear, or your best one of every kind',()=>{
  everythingOpen(99); Object.assign(S.items,{sword:2,steelSword:1,oakStaff:2,ironArmour:1}); sellAll();
  same(['sword','steelSword','oakStaff','ironArmour'].map(k=>S.items[k]),[0,1,1,1],'One of every kind is left');
  wearItem('steelSword'); S.items.sword = 1; sellAll(); same([S.items.sword,S.wear.weapon],[0,'steelSword'],'The old sword is for sale now');
  everythingOpen(10); Object.assign(S.items,{sword:2,moonstoneBlade:2}); sellAll(); same([S.items.sword,S.items.moonstoneBlade],[1,1],'Also the best one you can already wear');
});
test('A better weapon makes you fight faster, and nothing else',()=>{
  everythingOpen(65); const fight = duration(ACT.goblins), chop = duration(ACT.firewood);
  S.items.moonstoneBlade = 1; wearItem('moonstoneBlade');
  check(duration(ACT.goblins)<fight,'You do not fight faster'); same(duration(ACT.firewood),chop,'Chopping');
});
test('You go along for free, keep your work and earn combat xp',()=>{
  everythingOpen(1); same(joinParty(),[ME],'The party'); refused(joinParty,'Joining twice');
  startRun(); beginAction('firewood'); simulate(600);
  check(S.lastRun.floors>0&&S.lastRun.paid===0,'You did not clear a floor for free');
  let xp = 0; for(let f=1;f<=S.lastRun.floors;f++)xp += Math.round(floorXp(f)*DUNGEONS.tunnels.loot/2);
  same(S.xp.combat,xp,'Combat xp'); same(S.made.firewood,50,'You keep chopping until the shed is full');
  same(S.party,[ME],'You are ready for the next one');
  same(sendBack(0),ME,'Staying home'); same([S.along,S.party],[false,[]],'At home');
});
test('With you there is room for two adventurers, without you for three',()=>{
  everythingOpen(99); S.claimed = {}; S.gold = 1e5; S.waiting = {drifter:3}; joinParty();
  hire('drifter'); hire('drifter'); refused(()=>hire('drifter'),'A third adventurer');
  sendBack(0); check(hire('drifter'),'No third adventurer without you'); refused(joinParty,'Joining a full party');
});
test('With you the party comes as far as the design says',()=>{
  const average = (l,wear,party,place)=>{
    let n = 0;
    for(let i=0;i<200;i++){
      everythingOpen(l); const none = {...S.xp}; for(const k in none)if(k!=='combat')S.xp[k] = 0;
      S.wear = {weapon:null,armour:null,jewel:null,...wear}; walkIn(party,place);
      while(S.run)finishFloor(newEvents());
      n += S.lastRun.floors;
    }
    return n/200;
  };
  const alone = average(1,{},[ME]), later = average(65,{weapon:'moonstoneBlade',armour:'moonstoneArmour'},[ME],'halls');
  check(alone>=1&&alone<=3,`Alone at level 1: floor ${alone}`);
  check(later>=5&&later<=9,`Alone in the goblin halls at level 65: ${later} floors`);
});
test('A helmet goes with armour and with a robe, and an old save keeps what it wears',()=>{
  everythingOpen(20); S.xp.magic = xpFor(21); for(const k of ['steelHelmet','sword','ironArmour','oakStaff','linenRobe'])S.items[k] = 1; const bare = wearStat('health');
  wearItem('steelHelmet'); same(wearStat('health')-bare,10,'The health of a steel helmet'); wearItem('sword'); wearItem('ironArmour'); same(S.wear.helmet,'steelHelmet','With a sword and armour');
  wearItem('oakStaff'); wearItem('linenRobe'); same([S.wear.helmet,S.wear.armour],['steelHelmet','linenRobe'],'With a staff and a robe'); same(restore(copy(S)).wear,copy(S.wear),'After loading');
  same(takeOff('helmet'),'steelHelmet','Taken off'); same(S.items.steelHelmet,1,'Back in the rack');
  const old = restore({v:2,pace:PACE,wear:{weapon:'sword',armour:'ironArmour',cloak:null,jewel:'goldRing'},xp:{combat:xpFor(20)}}); same(old.wear,{weapon:'sword',helmet:null,armour:'ironArmour',cloak:null,jewel:'goldRing'},'A save from before the helmets');
});
test('What you wear and going along are saved, and nonsense is not',()=>{
  everythingOpen(20); S.items.sword = S.items.amulet = 1; wearItem('sword'); wearItem('amulet'); joinParty(); startRun();
  const kept = d=>[d.wear,d.along,d.party,d.run,d.items.sword]; same(kept(fromCode(toCode(S))),copy(kept(S)),'After a save code');
  const s = restore({v:2,wear:{weapon:'ironArmour',armour:'__proto__',jewel:7},along:'yes',party:[ME,{kind:'me'},'knight']});
  same([s.wear,s.along,s.party],[{weapon:null,helmet:null,armour:null,cloak:null,jewel:null},false,[ME,...team('knight')]],'After nonsense');
});
test('An old save can fight at the next moment, and loses nothing',()=>{
  S = restore(copy(OLD_SAVES['1.7'])); const before = [S.gold,characterLevel(),S.party.length];
  S.unlocked.expedition = true; while(nextUnlock()&&nextUnlock()!=='combat')S.unlocked[nextUnlock()] = true;
  same(openNextPlace(),'combat','What opens'); same([S.gold,characterLevel(),level('combat')],[before[0],before[1],1],'Gold, reputation and combat level');
  check(S.along===S.party.some(isMe),'You are in the party');
});
const goldAnHour = a=>((a.gold||0)+Object.entries(a.out).reduce((n,[k,x])=>n+x*ITEMS[k].sellPrice,0))*3600/a.sec;
test('A stronger monster or a harder spell always pays better than the one before',()=>{
  for(const id of ['combat','magic']){const list = skillOf(id).actions; list.forEach((a,i)=>i&&check(goldAnHour(a)>goldAnHour(list[i-1]),`${a.name} pays less than ${list[i-1].name}`))}
});
test('Combat and Magic take about 150 hours to 99, and a stronger monster or a harder spell always teaches more',()=>{
  const gear = {combat:['sword','steelSword','silversteelSword','moonstoneBlade'],magic:['oakStaff','silverStaff','yewStaff','moonstoneStaff']};
  for(const id in gear){
    const list = ACTIONS.filter(a=>a.skill.id===id); let h = 0;
    list.forEach((a,i)=>i&&check(a.xp/a.sec>list[i-1].xp/list[i-1].sec,`${a.name} teaches less than ${list[i-1].name}`));
    for(let l=1;l<99;l++){everythingOpen(l); S.claimed = {}; forget(); S.wear.weapon = gear[id].filter(k=>WEAR[k].lvl<=l).at(-1); h += (xpFor(l+1)-xpFor(l))/Math.max(...list.filter(a=>a.lvl<=l).map(a=>xpOf(a)/duration(a)))/3600}
    near(h,152,.03,id);
  }
});
test('Combat and Magic pay more than plain chopping, because your axe and your plans never help a fight',()=>{
  for(const [id,tree] of [['caveTrolls','chestnut'],['stoneSkin','chestnut'],['dragonWhelps','ancientOak'],['starfall','ancientOak']]){
    const part = goldAnHour(ACT[id])/(goldAnHour(ACT[tree])*1.5); check(part>1.6&&part<2.4,`${id} pays ${part.toFixed(2)} times as much as ${tree}`);
  }
});
test('A well-prepared party can finish the crypt when it opens, and it is still dangerous',()=>{
  everythingOpen(45); S.hero = {xp:heroNeed(DUNGEONS.crypt.hero),might:9,vigour:10,luck:0}; S.wear = {weapon:'silversteelSword',armour:'silversteelArmour',jewel:null};
  const told = scout([ME,...team('champion','champion')],'crypt',{drink:'cider',dish:'truffleDish'},.25,4000);
  check(told.done>.3&&told.done<.6,`They finish ${told.done}`); check(told.lost>.04,`They lose ${told.lost}`);
  same([rawDamage(15),rawDamage(31)],[66,130],'The places before and after it did not change');
});

/* ---------- MAGIC ---------- */
about('Magic');
test('A spell gives xp and essence, also when the jars are full',()=>{
  everythingOpen(1); beginAction('spark'); simulate(60); same([S.xp.magic,S.items.faintEssence,S.gold,spellsCast()],[200,10,0,10],'After ten spells');
  S.items.faintEssence = 50; simulate(60); same([S.active,S.xp.magic,S.items.faintEssence],['spark',400,50],'With full jars');
});
test('Magic takes as long as Combat',()=>{
  const list = id=>skillOf(id).actions.map(a=>[a.lvl,a.sec,a.xp]);
  same(list('magic'),list('combat'),'Levels, seconds and xp');
});
test('Your weapon decides if you fight or cast, and armour and robes do not mix',()=>{
  everythingOpen(20); S.xp.magic = xpFor(21); S.items.sword = S.items.ironArmour = S.items.oakStaff = S.items.linenRobe = S.items.goldRing = 1;
  same(myStyle(),'magic','Without a weapon you are what you are best at');
  wearItem('sword'); wearItem('ironArmour'); wearItem('goldRing'); same(myStyle(),'combat','With a sword');
  wearItem('oakStaff'); same([myStyle(),S.wear,S.items.sword,S.items.ironArmour],['magic',{weapon:'oakStaff',helmet:null,armour:null,cloak:null,jewel:'goldRing'},1,1],'With a staff');
  wearItem('linenRobe'); wearItem('ironArmour'); same([myStyle(),S.wear.weapon,S.items.oakStaff,S.items.linenRobe],['combat',null,1,1],'With armour again');
  S.xp.magic = 0; S.items.silverStaff = 1; refused(()=>wearItem('silverStaff'),'A silver staff at magic level 1');
});
test('A staff makes spells faster, a sword fights, and neither helps the other',()=>{
  everythingOpen(65); S.items.moonstoneStaff = 1; const cast = duration(ACT.frost), fight = duration(ACT.goblins); wearItem('moonstoneStaff');
  check(duration(ACT.frost)<cast,'Your spells are not faster'); same(duration(ACT.goblins),fight,'Your fights');
});
test('The grocer sells every robe once',()=>{
  everythingOpen(99); for(const k of WEAR_ORDER.filter(k=>WEAR[k].cost)){costs(WEAR[k].cost,()=>buyRobe(k),ITEMS[k].name); S.gold = 1e6; refused(()=>buyRobe(k),'The same robe again'); wearItem(k); refused(()=>buyRobe(k),'While you wear it')}
  S.gold = 1e6; refused(()=>buyRobe('ironArmour'),'Armour from the grocer'); S.unlocked.magic = false; S.items = {}; S.wear.armour = null; refused(()=>buyRobe('linenRobe'),'Before you know magic');
});
test('With a sword on, you keep only your best staff',()=>{
  everythingOpen(99); S.items.steelSword = 1; wearItem('steelSword'); Object.assign(S.items,{oakStaff:2,silverStaff:2}); sellAll();
  same([S.items.oakStaff,S.items.silverStaff],[0,1],'Staffs left');
});
test('Better logs burn longer, and nothing is lost',()=>{
  for(const w of WOODS){
    everythingOpen(1); S.items[w] = 100; S.wood.cooking = w; for(let i=0;i<40;i++)take('wood',2,'cooking');
    same(100-S.items[w],Math.ceil(80/BURN[w]),`${w} for 40 recipes of 2 wood`);
  }
  everythingOpen(1); S.items.ancientLogs = 1; S.wood.cooking = 'ancientLogs'; take('wood',1,'cooking'); same([S.items.ancientLogs,stockOf('wood','cooking')],[0,3],'After one of four');
  same(fromCode(toCode(S)).heat,{cooking:3},'After saving'); take('wood',3,'cooking'); same(stockOf('wood','cooking'),0,'The fire is out');
});
test('A mage heals the party and earns magic xp',()=>{
  everythingOpen(1); S.xp.magic = xpFor(48); S.items.oakStaff = 1; wearItem('oakStaff'); const me = member(ME);
  same([me.style,me.power,me.health,me.heal],['magic',Math.round(MY_POWER(48)+2),44,5],'What you can do');
  const before = [S.xp.magic,S.xp.combat]; joinParty(); startRun(); finishFloor(newEvents()); same([S.xp.magic-before[0],S.xp.combat],[floorXp(1),before[1]],'Xp for a floor');
});
test('What does not go together or make sense in a save is put right',()=>{
  const s = restore({v:2,wear:{weapon:'oakStaff',armour:'ironArmour'},heat:{cooking:1e9,brewing:'hot',fishing:2}});
  same([s.wear,s.items.ironArmour,s.heat],[{weapon:'oakStaff',helmet:null,armour:null,cloak:null,jewel:null},1,{cooking:4}],'After loading');
});

/* ---------- LONGER EXPEDITIONS ---------- */
about('Longer expeditions');
const onFloor = (floor,party,pack={})=>{walkIn(party); Object.assign(S.run,{floor,pack,health:9999,place:placeOf(floor),rest:placeSec(placeOf(floor))})};
test('Every place takes longer than the one before, and the party comes home after its last floor',()=>{
  same(Object.values(DUNGEONS).map(d=>(d.to-d.from+1)*d.sec/60),[10,45,180,480],'Minutes');
  Object.values(DUNGEONS).forEach((d,i,all)=>check(!i||d.from===all[i-1].to+1&&d.hero>all[i-1].hero,`${d.name} does not follow the one before`));
  everythingOpen(1); onFloor(4,team('champion')); simulate(placeSec('tunnels')-.01); same(S.run.floor,4,'Just before the end'); simulate(.02); same([S.run.floor,Math.round(S.run.rest)],[5,placeSec('tunnels')],'The next floor');
  simulate(placeSec('tunnels')); same([S.run,S.lastRun.done,S.bestFloor],[null,true,5],'After the last floor');
});
test('Rare ore only lies deep in the cave, and all of it comes home',()=>{
  const seen = f=>{const all = {}; for(let i=0;i<300;i++){everythingOpen(1); onFloor(f,team('champion','champion','champion')); finishFloor(newEvents()); for(const k in S.run.loot)all[k] = true} return Object.keys(all).sort().join()};
  same([seen(7),seen(8),seen(20)],['coal,gold,ironOre','coal,gold,ironOre,silverOre','coal,gold,goldOre,ironOre,moonstone,silverOre'],'Found');
  everythingOpen(1); onFloor(20,team('drifter')); S.run.loot = {gold:50,moonstone:3,oakLogs:4}; same(callBack(newEvents()).floors,4,'Floors');
  same([S.run,S.gold,S.items.moonstone,S.items.oakLogs],[null,50,3,4],'At home'); refused(()=>callBack(newEvents()),'Calling nobody back');
});
test('On the way you need the level, and have to be there yourself',()=>{
  const go = (l,party)=>{const met = {}; for(let i=0;i<80;i++){everythingOpen(l); onFloor(6,party); const xp = {...S.xp}; finishFloor(newEvents()); const m = S.run.met[0]; met[m.id] = [m.ok,SKILLS.some(s=>s.id===MEETINGS[m.id].skill&&S.xp[s.id]>xp[s.id])]} return Object.keys(MEETINGS).map(id=>met[id])};
  same(go(12,[ME]),[[true,true],[true,true],[true,true],[true,true]],'With the level');
  same(go(11,[ME]),[[false,false],[false,false],[false,false],[false,false]],'One level too low');
  same(go(99,team('miner')),[[true,false],[false,false],[false,false],[false,false]],'A miner without you');
});
test('Something lies on the way after every third floor only, and always gives something',()=>{
  for(const f of [1,2,4,5]){everythingOpen(99); onFloor(f,[ME]); finishFloor(newEvents()); same((S.run||S.lastRun).met,[],`After floor ${f}`)}
  for(let f=3;f<=99;f+=3)for(const id in MEETINGS){const m = MEETINGS[id], loot = m.loot?.(f); check(m.heal||Object.entries(loot).every(([k,n])=>(k==='gold'||ITEMS[k])&&Number.isInteger(n)&&n>0),`Floor ${f}, ${id}: ${show(loot)}`)}
});
test('The party takes one for everybody, or goes without',()=>{
  everythingOpen(1); refused(()=>choosePack('firewood'),'Firewood for dinner'); choosePack('cider'); choosePack('applePie'); same(S.pack,{drink:'cider',dish:'applePie'},'Your choice');
  Object.assign(S.items,{cider:3,applePie:1}); S.party = team('knight','knight'); const plain = [partyStat(S.party,'power'),partyStat(S.party,'health')];
  startRun(); same([S.run.pack,S.items.cider,S.items.applePie],[{drink:'cider'},1,1],'What they took'); same([runStat('power'),runStat('health')],[Math.round(plain[0]*(1+PACK.cider.power)),plain[1]],'What it does');
  same(fromCode(toCode(S)).run.pack,{drink:'cider'},'After saving'); choosePack('cider'); same(S.pack,{dish:'applePie'},'After choosing it again');
  S.unlocked.expedition = false; refused(()=>choosePack('cider'),'Before the expeditions');
});
test('Everything you can serve can also go along, and helps',()=>{
  same(Object.keys(PACK).sort(),Object.keys(TREATS).sort(),'The list');
  for(const k in PACK)check(Object.values(PACK[k]).every(x=>x>0)&&packText(k),k+' does nothing');
});
test('A plain robe from the cave does not stay on the rack forever',()=>{
  everythingOpen(60); S.items = {linenRobe:5,silverRobe:1};
  sellAll(); same([S.items.linenRobe,S.items.silverRobe],[0,1],'Only your best one stays');
});
test('You also recover while you are away',()=>{
  everythingOpen(1); S.items = {}; S.place = 'tunnels'; S.retreat = 0; S.party = [{kind:'me'}]; S.along = true; startRun(); S.run.health = 1;
  const ev = simulate(placeSec('tunnels')+100);
  same([ev.run.lost,Math.round(S.wound)],[true,Math.round(woundTime('tunnels')-100)],'100 seconds after you lost'); simulate(4*3600); same(S.wound,0,'Much later');
});
test('Remembering sums while time passes changes nothing',()=>{
  const real = Math.random, run = pass=>{
    let x = 7; Math.random = ()=>(x = (x*16807)%2147483647)/2147483647;
    everythingOpen(30); S.party = [{kind:'me'}]; S.items = {cider:9,applePie:9,water:50,berries:50,firewood:50,mushrooms:50}; S.treat = {drink:'cider',dish:'applePie'};
    startRun(); beginAction('firewood'); for(let i=0;i<6;i++)pass(3600); S.savedAt = 0;
    return JSON.stringify(S);
  };
  try{check(run(simulate)===run(passTime),'The game is different')}finally{Math.random = real}
  same(known,null,'Nothing stays remembered');
});
test('An order for something nobody can make is dropped',()=>{
  const d = newGame(); d.orders[0] = {item:'swordFine',n:3,have:3,who:0,wait:0}; same(restore(d).orders[0].item,null,'The order');
});
test('An expedition with nonsense in it is put right',()=>{
  const s = restore({v:2,pack:{drink:'applePie',dish:'__proto__'},run:{party:['knight'],floor:3,rest:1e9,health:9,loot:{gold:5,moonstone:'x',ghost:3},pack:{drink:7,dish:'applePie'},met:[{id:'ghost'},{id:'ore',floor:3,ok:1},4,null]}});
  same([s.pack,s.run.rest,s.run.loot,s.run.pack,s.run.met],[{},placeSec('tunnels'),{gold:5,moonstone:0},{dish:'applePie'},[{id:'ore',floor:3,ok:false}]],'After loading');
});

/* ---------- QUALITY, SELLING AND RARE LOOT ---------- */
about('Quality, selling and rare loot');
test('The chance of something better is what the design says',()=>{
  const at = (id,l)=>{S.xp.smithing = xpFor(l)+1; return [qualityChance(ACT[id],'Fine'),1/qualityChance(ACT[id],'Master')].map(x=>+x.toFixed(x<1?3:0))};
  fresh(); same([at('sword',5),at('sword',40),at('sword',99),at('steelSword',60)],[[.05,500],[.12,111],[.238,48],[.11,125]],'Fine, and one masterwork in so many');
  everythingOpen(40); let n = {sword:0,swordFine:0,swordMaster:0}; const got = rollQuality(ACT.sword,'sword',20000); n = {...n,...got};
  same(n.sword+n.swordFine+n.swordMaster,20000,'Swords'); near(n.swordFine,2400,.1,'Fine ones'); near(n.swordMaster,180,.3,'Masterworks');
});
test('A better one is stronger and worth more, but never beats the next metal',()=>{
  for(const list of [['sword','steelSword','silversteelSword','moonstoneBlade'],['oakStaff','silverStaff','yewStaff','moonstoneStaff'],['ironArmour','steelArmour','silversteelArmour','moonstoneArmour'],['ironHelmet','steelHelmet','silversteelHelmet','moonstoneHelmet'],['silverRing','goldRing','amulet'],['oakBow','chestnutBow','yewBow','ancientBow'],['patchworkCloak','silkCloak','hideCloak','trollCloak','shadowCloak','dragonCloak']])list.forEach((k,i)=>{
    const stat = ['power','health','gold','luck'].find(x=>WEAR[k][x]), v = x=>WEAR[x][stat], next = list[i+1];
    check(v(k)<v(k+'Fine')&&v(k+'Fine')<v(k+'Master')&&(!next||v(k+'Master')<=v(next)),`The ${stat} of ${k}`);
    check(!next||ITEMS[next].gearPrice>ITEMS[k].gearPrice,`${next} is worth less than ${k}`);
  });
  for(const k in PLAIN_WEAR)for(const q in QUALITY){if(q==='Legend'&&(PLAIN_WEAR[k].slot==='cloak'||PLAIN_WEAR[k].kind==='bow'))continue; const w = WEAR[k+q]; check(w&&ITEMS[k+q].gearPrice>0&&RARITY[w.rarity]&&wearText(k+q),`${k+q} is not complete`); check(!w.cost,`The grocer sells ${k+q}`)}
});
test('What you smith goes to the weapon rack, the plain ones to an order first',()=>{
  everythingOpen(99); S.xp.smithing = xpFor(12); Object.assign(S.orders[0],{item:'sword',n:3,have:0,who:0,wait:0}); Object.assign(S.items,{ironBar:4000,firewood:1000}); S.store.weapons = 8; S.store.forge = 8;
  doing('sword'); const ev = simulate(14*600), made = ['sword','swordFine','swordMaster'].map(k=>S.items[k]||0);
  same(S.orders[0].have,3,'For the order'); check(made[1]>0&&storeUsed('weapons')===made[0]+made[1]+made[2]&&ev.better.length===made[1]+made[2],`In the rack: ${made}`);
  same(['sword','swordFine','swordMaster'].reduce((n,k)=>n+(S.made[k]||0),0),made[0]+made[1]+made[2]+3,'Made');
});
test('You wear a masterwork, and it is saved',()=>{
  everythingOpen(5); S.items.swordMaster = 1; same(wearItem('swordMaster'),'swordMaster','On'); same([member(ME).power,wearText('swordMaster').startsWith('+4 power')],[Math.round(MY_POWER(5)+4),true],'Power');
  same(fromCode(toCode(S)).wear.weapon,'swordMaster','After saving'); same(sourceOf('swordMaster'),sourceOf('sword'),'The level label');
});
test('What you wear stays until you sell it yourself, for the full price',()=>{
  everythingOpen(99); refused(()=>sellItem('sword',1),'Selling nothing'); Object.assign(S.items,{sword:10,steelSword:1,linenRobe:3,silverRobe:1});
  const gold = S.gold, before = copy(S.items); simulate(12*3600); same([S.gold,...['sword','steelSword','linenRobe','silverRobe'].map(k=>S.items[k])],[gold,10,1,3,1],'After 12 hours away');
  const p = sellsFor('sword'), r = sellsFor('linenRobe'); same([sellItem('sword',1),sellItem('sword',9),sellItem('linenRobe',2)],[p,9*p,2*r],'The answers'); same([S.gold-gold,S.items.sword,S.items.linenRobe,S.sold.sword],[10*p+2*r,0,1,10],'Gold and stock');
  everythingOpen(5); same(sellsFor('sword'),ITEMS.sword.gearPrice,'Without a bonus'); S.claimed.everyCoin = true; forget(); same([sellsFor('sword'),sellsFor('cider'),sellsFor('ironBar')],[132,160,14],'With 10% more, and what you gather stays the same');
  refused(()=>sellItem('steelSword',1),'Selling your best sword'); refused(()=>sellItem('linenRobe',2),'More than you have');
  same([beforeSellingGear({unlocked:{smithing:true},adventurerIn:5}),beforeSellingGear(copy(S)),beforeSellingGear(null)],[true,false,false],'Who hears about it');
});
test('Rare loot comes as often as the wiki says, once, and for certain after three times as long',()=>{
  let fights = 0, most = 0; everythingOpen(1);
  for(let i=0;i<400;i++){S.finds = {}; S.luck = {}; let n = 0; while(!S.finds.caveRats1){look(w=>w.action==='caveRats',ACT.caveRats.sec,newEvents()); n++} fights += n; most = Math.max(most,n)}
  near(fights/400,95,.12,'Fights on average, with the certain ones'); check(most<=300,`It took ${most} fights`);
  for(const a of skillOf('combat').actions)same([1,2,3].map(i=>FINDS[a.id+i].after/a.sec),LOOT_CHANCE,`Chances of ${a.name}`);
  same([TREASURES.length,Object.keys(FINDS).length],[22,46],'Treasures, and everything together');
});
test('An old save gets a weapon rack as big as its forge store, and keeps every sword',()=>{
  const d = copy(OLD_SAVES['1.7']); d.store.forge = 6; d.items.sword = 300; S = restore(d); same([S.store.weapons,S.items.sword],[6,300],'Rack and swords'); healthy('After loading');
});

/* ---------- RARITIES AND YOUR ADVENTURER LEVEL ---------- */
about('Rarities and your adventurer level');
test('Every place gives the rarities it promises, and luck makes the rare ones more likely',()=>{
  for(const id in DUNGEONS){
    everythingOpen(1); const n = {}; for(let i=0;i<40000;i++){const r = rollRarity(DUNGEONS[id].odds); n[r] = (n[r]||0)+1}
    const o = DUNGEONS[id].odds, sum = Object.values(o).reduce((a,x)=>a+1/x,0);
    for(const r of ['basic','rare','super'])near(n[r]/40000,1/o[r]/sum,.15,`The chest: ${r} in ${id}`);
  }
  S.hero.luck = 50; let rare = 0; for(let i=0;i<20000;i++)if(rollRarity(DUNGEONS.tunnels.odds)!=='basic')rare++; near(rare/20000,.01108/.03608,.05,'The chest with 50 luck'); near(1/dropChance(DUNGEONS.tunnels.odds,'rare'),100,.001,'One in so many with 50 luck');
  let found = 0; for(let i=0;i<4000;i++){everythingOpen(60); onFloor(2,[ME]); const ev = newEvents(); finishFloor(ev); found += ev.gear.length} near(found/4000,6*(1/40+1/200+1/2000+1/25000),.1,'On one floor');
});
test('What you make is always worth more than what goes into it',()=>{
  for(const a of ACTIONS){const k = outOf(a), it = ITEMS[k]; if(a.later||!it?.price&&!it?.gearPrice)continue;
    const loose = Object.entries(a.in).reduce((n,[x,q])=>n+q*(ITEMS[x]?.sellPrice||1),0); check((it.price||it.gearPrice)*a.out[k]>=loose*1.3,`${a.name} is hardly worth more than its ingredients`)}
});
test('The shop sells everything that has a price, in the order of the stock',()=>{
  const all = SELL_SHELVES.flatMap(([,list])=>list), want = Object.keys(ITEMS).filter(k=>sellsFor(k)&&rarityOf(k)!=='legendary');
  same([...all].sort(),want.sort(),'Every item once'); same(SELL_SHELVES.map(([s])=>s),Object.keys(STORES).filter(s=>SELL_SHELVES.some(([x])=>x===s)),'The order');
});
test('The smith never makes a legend, and you never sell one',()=>{
  everythingOpen(99); check(!Object.keys(rollQuality(ACT.sword,'sword',50000)).some(k=>k.endsWith('Legend')),'The smith made one');
  S.items.swordLegend = 2; same(forSale('swordLegend'),0,'For sale'); refused(()=>sellItem('swordLegend',1),'Selling a legend'); same(S.items.swordLegend,2,'Left');
});
test('A legend gives something extra, only while you wear it',()=>{
  everythingOpen(99); S.items.amuletLegend = 1; const before = power('xp'); wearItem('amuletLegend'); near(power('xp')-before,LEGENDS.amulet[1].xp,.01,'Extra xp'); takeOff('jewel'); near(power('xp'),before,.001,'After taking it off');
  same(Object.keys(LEGENDS).sort(),Object.keys(PLAIN_WEAR).filter(k=>PLAIN_WEAR[k].slot!=='cloak'&&PLAIN_WEAR[k].kind!=='bow').sort(),'A legend for every kind');
});
test('A cloak goes with a sword and a staff, needs no level and is saved',()=>{
  everythingOpen(99); for(const k of ['dragonCloak','sword','oakStaff'])S.items[k] = 1;
  wearItem('sword'); same(wearItem('dragonCloak'),'dragonCloak','On'); wearItem('oakStaff');
  same([S.wear.weapon,S.wear.cloak],['oakStaff','dragonCloak'],'After swapping to a staff');
  same(fromCode(toCode(S)).wear.cloak,'dragonCloak','After saving');
  everythingOpen(1); S.items.dragonCloak = 1; same(wearItem('dragonCloak'),'dragonCloak','At level 1');
});
test('A cloak makes rare things more likely, and the party no stronger',()=>{
  everythingOpen(60); const o = DUNGEONS.crypt.odds, before = [dropChance(o,'basic'),dropChance(o,'rare')], me = member(ME);
  S.wear.cloak = 'trollCloak';
  same(dropChance(o,'basic'),before[0],'Basic'); near(dropChance(o,'rare')/before[1],1.08,.0001,'Rare');
  S.hero.luck = 5; near(luckOf(),1.18,.0001,'Together with 5 points');
  same([member(ME).power,member(ME).health],[me.power,me.health],'Power and health');
});
test('A fine cloak gives 1% more luck, a masterwork 2%, and there are no legendary cloaks',()=>{
  const list = ['patchworkCloak','silkCloak','hideCloak','trollCloak','shadowCloak','dragonCloak'];
  same(list.map(k=>[WEAR[k].luck,WEAR[k+'Fine'].luck,WEAR[k+'Master'].luck]),[[.02,.03,.04],[.04,.05,.06],[.06,.07,.08],[.08,.09,.1],[.1,.11,.12],[.12,.13,.14]],'Luck');
  same(list.filter(k=>WEAR[k+'Legend']||ITEMS[k+'Legend']),[],'Legends');
});
test('You never sell your best cloak, and it brings nothing when you stay home',()=>{
  everythingOpen(99); Object.assign(S.items,{patchworkCloak:2,trollCloak:1}); sellAll();
  same([S.items.patchworkCloak,S.items.trollCloak],[0,1],'Left');
  wearItem('trollCloak'); onFloor(5,team('champion')); const ev = newEvents(); finishFloor(ev); same(ev.gear,[],'Gear without you');
});
test('Only who goes along learns and finds something to wear',()=>{
  const end = party=>{everythingOpen(60); onFloor(5,party); const ev = newEvents(); finishFloor(ev); return [S.hero.xp,gearIn(S.lastRun.loot)]}, gearIn = l=>Object.keys(l).filter(k=>WEAR[k]).length>0;
  same(end(team('champion')),[0,false],'Without you'); same(end([ME]),[30+75,true],'With you');
});
test('You spend a point once, and can get them all back',()=>{
  everythingOpen(20); S.hero.xp = heroNeed(3); same([heroLevel(),heroPoints()],[3,2],'Level and points'); const p = member(ME);
  spendPoint('might'); spendPoint('might'); refused(()=>spendPoint('luck'),'A third point'); refused(()=>spendPoint('xp'),'Nonsense'); same(member(ME).power,p.power+1,'Power');
  costs(3*RESET_COST,resetPoints,'Starting again'); same(heroPoints(),2,'Points back');
});
test('A place opens at its level, and the points and the place are saved',()=>{
  everythingOpen(20); refused(()=>choosePlace('halls'),'Too early'); S.hero.xp = heroNeed(8); same(choosePlace('halls'),'halls','At level 8'); spendPoint('luck');
  const s = fromCode(toCode(S)); same([s.place,s.hero],['halls',S.hero],'After saving');
  const t = restore({v:2,pace:2,hero:{xp:heroNeed(3),might:99,vigour:'x',luck:-4},place:'deep'}); same([t.hero.might,t.hero.vigour,t.hero.luck,t.place],[2,0,0,'tunnels'],'After nonsense');
});
test('An old save keeps the depth it reached, and a new pace is only counted once',()=>{
  const s = restore({v:2,bestFloor:17,xp:{chopping:30000}}); same([levelFor(s.xp.chopping,xpFor),levelFor(s.hero.xp,heroNeed)],[levelFor(30000,l=>OLD_XP[l]),20],'Levels');
  const t = restore(copy(s)); same([t.xp.chopping,t.headstart],[s.xp.chopping,s.headstart],'The second time');
  for(const x of [0,79,80,5000,32000,500000,2961770,9e6]){const l = levelFor(x,k=>OLD_XP[k]); same(levelFor(newPace(x),xpFor),l,`With ${x} xp`)}
});

test('You can lose: the bag is gone, you recover, and you keep what you wear and learned',()=>{
  everythingOpen(20); S.items.sword = 1; wearItem('sword'); onFloor(4,[ME]); Object.assign(S.run,{health:1,loot:{gold:500,coal:9,amuletLegend:1}}); S.hero.xp = 40; const ev = newEvents(); finishFloor(ev);
  same([S.run,S.gold,S.items.coal||0,S.items.amuletLegend||0,S.wear.weapon,S.hero.xp,ev.run.lost],[null,0,0,0,'sword',40,true],'What is left'); same(S.wound,WOUND_MIN,'Seconds to recover');
  joinParty(); refused(startRun,'Going again at once'); same(fromCode(toCode(S)).wound,WOUND_MIN,'After saving'); simulate(WOUND_MIN); check(startRun(),'You can not go after you recovered');
  everythingOpen(20); onFloor(4,team('drifter')); S.run.health = 1; finishFloor(newEvents()); same([S.wound,S.lastRun.lost],[0,true],'When you stayed home');
});
test('The party turns back when you said so, and brings the bag',()=>{
  const go = retreat=>{everythingOpen(20); S.run = null; onFloor(3,team('champion')); Object.assign(S.run,{retreat,health:Math.round(runStat('health')*.3)}); const ev = newEvents(); finishFloor(ev); return ev.run&&[ev.run.back,ev.run.lost,S.gold>0]};
  same([go(.5),go(0)],[[true,false,true],null],'At half health, and never'); refused(()=>chooseRetreat(.3),'Nonsense'); same(chooseRetreat('0.5'),.5,'Your choice'); same(fromCode(toCode(S)).retreat,.5,'After saving');
});
test('What the scout says is what happens',()=>{
  everythingOpen(20); S.hero.xp = heroNeed(3); const party = [ME,...team('drifter')], told = scout(party,'tunnels',{},0,4000); let lost = 0;
  const me = copy([S.xp,S.hero]);
  for(let i=0;i<1500;i++){[S.xp,S.hero] = copy(me); walkIn([...party]); S.run.retreat = 0; while(S.run)finishFloor(newEvents()); lost += S.lastRun.lost} check(Math.abs(lost/1500-told.lost)<.08,`The scout said ${told.lost}, it was ${lost/1500}`);
});

test('A legend counts for the collection only when it comes home, and stays there',()=>{
  const go = lost=>{everythingOpen(60); onFloor(3,[ME]); S.run.loot.sword = S.run.loot.swordLegend = 1; if(lost){S.run.health = 1; S.wear = {weapon:null,armour:null,jewel:null}; finishFloor(newEvents())}else callBack(newEvents()); return copy(S.legends)};
  same([go(true),go(false)],[{},{swordLegend:1}],'Lost, and home'); wearItem('swordLegend'); same(fromCode(toCode(S)).legends,{swordLegend:1},'After saving');
  same(restore({v:2,pace:2,wear:{weapon:'swordLegend'},legends:{ghost:4}}).legends,{swordLegend:1},'From before the collection');
  const all = Object.keys(WEAR).filter(k=>rarityOf(k)==='legendary'); same(all.sort(),GEAR_KINDS.flat().map(k=>k+'Legend').sort(),'Every legend can be found');
});

test('The time it takes is a good guess: the next level, a full store and the ingredients',()=>{
  const until = (id,ok)=>{let t = 0; while(S.active===id&&!ok()&&t<1e6){simulate(1); t++} return t};
  const setUp = (id,skill,l,items={})=>{everythingOpen(1); S.xp[skill] = xpFor(l); Object.assign(S.items,items); S.party = []; doing(id)};
  setUp('firewood','chopping',1); let f = forecast(ACT.firewood); near(until('firewood',()=>level('chopping')>1),f.next,.15,'The next level'); same(f.enough,null,'Needs nothing');
  setUp('firewood','chopping',30); S.items.firewood = storeMax('wood')-60; f = forecast(ACT.firewood); near(until('firewood',()=>storeFull('wood')),f.full,.25,'The wood shed full'); check(f.next>f.full,'The level comes later');
  const slow = f.next; S.items.firewood = 0; check(forecast(ACT.firewood).next<slow,'A full store makes the level slower');
  setUp('berryBeer','brewing',30,{berries:90,water:50,firewood:200}); f = forecast(ACT.berryBeer); check(f.enough>0&&f.next===null,'It stops before the next level'); near(until('berryBeer',()=>false),f.enough,.3,'Enough for');
  for(const id in ACT)if(!ACT[id].later){everythingOpen(99); const x = forecast(ACT[id]); check([x.next,x.full,x.enough].every(n=>n===null||n>=0&&Number.isFinite(n)),'A strange time for '+id)}
});
test('The legend trail fills with every floor, also when you lose, and only a legend at home empties it',()=>{
  everythingOpen(60); onFloor(3,[ME]); S.legends = {}; finishFloor(newEvents()); near(S.trail,floorTrail('tunnels'),1e-9,'One floor');
  const was = S.trail; S.run.health = 1; S.wear = {weapon:null,armour:null,jewel:null}; finishFloor(newEvents()); same([S.lastRun.lost,S.trail],[true,was],'After losing');
  S.wound = 0; onFloor(3,[hired('drifter')]); finishFloor(newEvents()); same(S.trail,was,'Without you');
  onFloor(3,[ME]); S.run.loot.swordLegend = 1; callBack(newEvents()); same(S.trail,0,'With a legend at home');
  for(const id in DUNGEONS){const o = DUNGEONS[id].odds, n = DUNGEONS[id].to-DUNGEONS[id].from+1; near(tripTrail(id)*TRAIL_SURE/(DUNGEONS[id].trail||1),n*DUNGEONS[id].kills*dropChance(o,'legendary')+dropChance(o,'legendary')/Object.keys(o).reduce((x,r)=>x+dropChance(o,r),0),1e-9,'A whole trip in '+id)}
});
test('The deeper you go, the faster the legend trail fills for every hour',()=>{
  const hours = Object.keys(DUNGEONS).map(id=>(DUNGEONS[id].to-DUNGEONS[id].from+1)*DUNGEONS[id].sec/3600/tripTrail(id));
  for(let i=1;i<hours.length;i++)check(hours[i]<hours[i-1],`Place ${i+1} is slower than the one before: ${hours.map(Math.round)}`);
  check(hours[0]<hours[1]*1.25,`The rat tunnels are far too slow: ${hours.map(Math.round)}`);
});
test('A full trail gives a legend in the next chest, a new one first, and never without a chest',()=>{
  for(let i=0;i<60;i++){
    everythingOpen(60); S.legends = Object.fromEntries(legendsIn('tunnels').slice(1).map(k=>[k,1])); S.trail = 1; onFloor(5,[ME]); finishFloor(newEvents());
    same([S.lastRun.done,S.legends[legendsIn('tunnels')[0]]>=1,S.trail],[true,true,0],'The one you did not have');
  }
  everythingOpen(60); S.trail = 1; onFloor(3,[ME]); callBack(newEvents()); same(S.trail,1,'Home without the chest');
  same([restore({v:2,pace:2,trail:.4}).trail,restore({v:2,pace:2,trail:9}).trail,restore({v:2,pace:2,trail:'x'}).trail,restore({v:2}).trail],[.4,1,0,0],'From a save');
  same(fromCode(toCode(S)).trail,1,'In a save code');
});

test('Before the first expedition you can choose: a sword or a staff',()=>{
  check(UNLOCK_ORDER.indexOf('smithing')<UNLOCK_ORDER.indexOf('magic')&&UNLOCK_ORDER.indexOf('magic')<UNLOCK_ORDER.indexOf('expedition')&&UNLOCK_ORDER.indexOf('expedition')<UNLOCK_ORDER.indexOf('combat'),`The order is ${UNLOCK_ORDER}`);
  for(const k of ['sword','oakStaff'])same([makerOf(k).lvl<=UNLOCKS.expedition.max,WEAR[k].lvl],[true,1],k);
});

/* ---------- LEVEL LABELS ---------- */
about('Level labels');
test('Every item says which skill and level it needs',()=>{
  for(const k in ITEMS){
    const from = sourceOf(k);
    check(from&&skillOf(from.skill)&&from.lvl>=1,`${k} has no skill or level`);
  }
  same([sourceOf('oakLogs'),sourceOf('oldBoot')],[{skill:'chopping',lvl:15},{skill:'fishing',lvl:1}],'Oak logs and an old boot');
});
test('The level on a treasure is really high enough to find it',()=>{
  for(const f in FINDS){
    const w = FINDS[f].where;
    if(w.skill)check(skillOf(w.skill).actions.some(a=>!a.later&&a.lvl===w.lvl),`${f}: there is nothing to do at level ${w.lvl}`);
  }
});

/* ---------- CRAFTING ---------- */
about('Crafting');
test('Six small hides make a cloak, and it goes to the weapon rack',()=>{
  everythingOpen(1); S.items.smallHide = 6; same(beginAction('patchworkCloak')?.id,'patchworkCloak','Start'); simulate(60);
  const made = ['','Fine','Master'].reduce((n,q)=>n+(S.items['patchworkCloak'+q]||0),0);
  same([made,S.items.smallHide,S.xp.crafting,storeUsed('weapons')],[1,0,75,1],'After one');
});
test('Making something always pays more than selling the hides',()=>{
  for(const a of skillOf('crafting').actions){
    const loose = Object.entries(a.in).reduce((n,[k,x])=>n+x*ITEMS[k].sellPrice,0);
    check((ITEMS[outOf(a)].gearPrice||ITEMS[outOf(a)].sellPrice*a.out[outOf(a)])>loose,`${a.name} pays less than its hides`);
  }
});
test('Better materials teach you more crafting, with the fights and the logs counted in, and 99 takes about 250 hours without any help from perks',()=>{
  const list = skillOf('crafting').actions.filter(a=>!ARROWS[outOf(a)]), chain = chainFor('crafting'), rate = a=>{const [sec,xp] = chain(outOf(a)); return xp/sec};
  const at = l=>{everythingOpen(l); S.claimed = {}; for(const g of ['axe','pickaxe'])giveTool(TOOL_GROUPS[g].find(k=>(SHOP[k].lvl||0)<=l)); forget()};       // with the tools you have by then
  const own = list.map(a=>{at(a.lvl); return rate(a)});
  list.forEach((a,i)=>i&&check(a.lvl>list[i-1].lvl&&own[i]>own[i-1],`${a.name} is not better than ${list[i-1].name}`));
  let h = 0; for(let l=1;l<99;l++){at(l); h += (xpFor(l+1)-xpFor(l))/Math.max(...list.filter(a=>a.lvl<=l).map(rate))/3600}
  near(h,248,.05,'To 99');
});
test('A bow is a weapon for a fighter: weaker than the sword, but with more luck in the cave',()=>{
  for(const [bow,sword,less] of [['oakBow','sword',1],['chestnutBow','steelSword',2],['yewBow','silversteelSword',2],['ancientBow','moonstoneBlade',3]])
    same([WEAR[bow].power,WEAR[bow].lvl,WEAR[bow].skill,WEAR[bow].luck>0,WEAR[sword].luck],[WEAR[sword].power-less,WEAR[sword].lvl,'combat',true,undefined],bow);
  everythingOpen(65); Object.assign(S.items,{ancientBow:1,moonstoneArmour:1,moonstoneRobe:1}); const fight = duration(ACT.goblins), luck = luckOf();
  wearItem('moonstoneArmour'); wearItem('ancientBow'); same([S.wear.weapon,S.wear.armour,myStyle()],['ancientBow','moonstoneArmour','combat'],'With armour');
  near(luckOf()-luck,.1,.001,'Luck'); check(duration(ACT.goblins)<fight,'You do not fight faster');
  wearItem('moonstoneRobe'); same([S.wear.weapon,S.items.ancientBow],[null,1],'A robe takes it off'); wearItem('ancientBow'); same(restore(copy(S)).wear,copy(S.wear),'After loading');
});
test('Arrows make your fights faster with a bow, one for every fight and the best first, and then you just fight on',()=>{
  everythingOpen(65); S.claimed = {}; forget(); Object.assign(S.items,{yewBow:1,moonstoneBlade:1,ironArrow:3,steelArrow:2}); const a = ACT.goblins;
  wearItem('moonstoneBlade'); const sword = duration(a); beginAction('goblins'); simulate(sword*3+.01); same([S.items.ironArrow,S.items.steelArrow],[3,2],'With a sword');
  wearItem('yewBow'); const plain = duration(a,null), steel = duration(a), times = [a.sec/plain,a.sec/steel]; near(times[1]-times[0],.15,.001,'Steel arrows');
  same([duration(ACT.spark),duration(ACT.oak)],[duration(ACT.spark,null),duration(ACT.oak,null)],'Spells and trees');
  S.active = null; beginAction('goblins'); const had = S.done.goblins||0, iron = a.sec/(a.sec/plain+.1);
  let ev = simulate(steel*2+.01); same([S.items.steelArrow,S.items.ironArrow,ev.arrows,ev.noArrows],[0,3,2,false],'Two fights');
  near(duration(a),iron,.001,'Then the iron ones');
  ev = simulate(iron*3); same([S.items.ironArrow,ev.arrows,ev.noArrows,S.active],[0,3,true,'goblins'],'The last one');
  ev = simulate(plain*4); same([S.items.ironArrow,ev.arrows,ev.stopped,S.done.goblins-had],[0,0,null,9],'Without arrows you go on');
});
test('Arrows go into their own quiver, stop when it is full, and are saved',()=>{
  everythingOpen(99); S.claimed = {}; forget(); Object.assign(S.items,{birchLogs:500,ironBar:500}); S.store.quiver = 0; S.store.weapons = 0; S.items.sword = 50;
  check(beginAction('ironArrow'),'A full weapon rack stops arrows'); simulate(36000);
  check(storeUsed('quiver')>=500&&storeUsed('quiver')<700&&S.active===null,`${storeUsed('quiver')} arrows`); same(storeUsed('weapons'),50,'The weapon rack');
  const s = restore(copy(S)); same([s.items.ironArrow,s.store.quiver],[S.items.ironArrow,0],'After loading');
  const old = restore(copy(OLD_SAVES['2.2'])); same([old.items.ironArrow,old.store.quiver],[0,0],'An old save');
  for(let i=0;i<300;i++){const o = S.orders[0]; o.item = null; newOrder(o); check(!ARROWS[o.item],'An order for arrows')}
});
test('A bundle of arrows saves more time than it costs, but teaches less than what you wear',()=>{
  const chain = chainFor('crafting');
  for(const [arrow,bow,wear] of [['ironArrow','oakBow','linenRobe'],['steelArrow','chestnutBow','hideCloak'],['silversteelArrow','yewBow','warmRobe'],['moonstoneArrow','ancientBow','shadowCloak']]){
    const l = makerOf(arrow).lvl; everythingOpen(Math.max(l,10)); S.claimed = {}; for(const g of ['axe','pickaxe'])giveTool(TOOL_GROUPS[g].find(k=>(SHOP[k].lvl||0)<=l)); forget();
    const [sec,xp] = chain(arrow), best = ACTIONS.filter(a=>a.skill.id==='combat'&&a.lvl<=level('combat')).at(-1); S.wear.weapon = bow;
    const saved = duration(best,null)-duration(best,arrow); check(saved>sec,`${arrow}: ${(saved*50).toFixed(0)} seconds saved, ${(sec*50).toFixed(0)} to make`);
    const [s2,x2] = chain(wear); check(xp/sec<x2/s2,`${arrow} teaches more than ${wear}`);
  }
});
test('You keep your best sword and your best bow, and never find a bow in the cave',()=>{
  everythingOpen(99); Object.assign(S.items,{sword:1,steelSword:2,oakBow:2,yewBow:2}); sellAll();
  same(['sword','steelSword','oakBow','yewBow'].map(k=>S.items[k]),[0,1,0,1],'What is left');
  check(!GEAR_KINDS.flat().some(k=>WEAR[k].kind==='bow')&&!Object.keys(WEAR).some(k=>WEAR[k].kind==='bow'&&rarityOf(k)==='legendary'),'A bow in the cave');
});
test('A robe says which crafting level it needs, and you never earn gold by buying one to sell',()=>{
  same([sourceOf('warmRobe'),sourceOf('warmRobeFine')],[{skill:'crafting',lvl:48},{skill:'crafting',lvl:48}],'Level');
  same(['linenRobe','silverRobe','warmRobe','moonstoneRobe'].map(k=>ITEMS[k].gearPrice),[115,750,1000,1100],'What robes sell for');
  for(const k in WEAR)if(WEAR[k].cost)check(WEAR[k].cost>ITEMS[k].gearPrice,`${k} sells for more than it costs`);
  everythingOpen(99); for(const q of QUESTS)S.claimed[q.id] = true; for(const p of PLANS)S.plans[p.id] = true; forget(); check(power('price')>1,'Not a good price at all');
  for(const k in WEAR)if(WEAR[k].cost)check(WEAR[k].cost>sellsFor(k),`${k} sells for more than it costs with the best prices`);
});
test('No order for a robe the grocer sells for less than the order pays, but a cloak you make goes to its order first',()=>{
  everythingOpen(1); S.xp.crafting = xpFor(10);
  const o = S.orders[0], asked = new Set();
  for(let i=0;i<500;i++){o.item = null; newOrder(o); asked.add(o.item)}
  same([asked.has('linenRobe'),asked.has('patchworkCloak')],[false,true],'Linen robe and patchwork cloak');
  for(let i=0;o.item!=='patchworkCloak'&&i<500;i++){o.item = null; newOrder(o)}
  S.items.smallHide = 6; doing('patchworkCloak');
  const real = Math.random; Math.random = ()=>.999;            // a plain one
  try{simulate(ACT.patchworkCloak.sec+.01)}finally{Math.random = real}
  same([o.item,o.have,S.items.patchworkCloak||0],['patchworkCloak',1,0],'For the order, not the rack');
});
test('Every place starts at floor 1 for the player, and the cave itself still counts on',()=>{
  same([1,5,6,15,16,30,31,45].map(floorIn),[1,5,1,10,1,15,1,15],'Floors');
  same([floorText(8),floorText(31)],['floor 3 of the goblin halls',"floor 1 of the dragon's deep"],'In words');
  for(const id of ['oneMoreChair','intoTheDark'])check(Object.values(DUNGEONS).some(d=>d.to===QUESTS.find(q=>q.id===id).max),id+' is not about a last floor');
});
test('The xp on the card is what you really get, also with a full store',()=>{
  const a = ACT.goldOre, got = (boy,full)=>{
    everythingOpen(60); S.plans.boy = boy; if(full)S.items.coal = storeMax('forge');
    const now = xpNow(a), before = S.xp.mining; let n = 0;
    for(;n<400;n++){S.items.goldOre = 0; makeOnce(a,newEvents())}
    near((S.xp.mining-before)/n,now,.3,`Boy ${boy}, full ${full}`); return now;
  };
  const all = got(false,false); same([got(true,false),got(false,true),got(true,true)],[all,+(all*PRACTICE_XP).toFixed(1),+(all*FULL_XP).toFixed(1)],'On the card');
});
test('A full rack stops you, just like the smith',()=>{
  const full = (id,stock,rack=50)=>{everythingOpen(20); Object.assign(S.items,{swordFine:rack,...stock}); const a = beginAction(id); simulate(ACT[id].sec*3); return [!!a,S.active===id,storeUsed('weapons')]};
  same(full('patchworkCloak',{smallHide:30}),full('sword',{ironBar:30,firewood:30}),'The same as a sword');
  same(full('patchworkCloak',{smallHide:30}),[false,false,50],'On a full rack');
  same([S.items.smallHide,S.xp.crafting],[30,xpFor(20)],'Your hides and xp stay');
  same(full('sword',{ironBar:30,firewood:30},49),[true,false,50],'A sword with room for one');
  same(full('patchworkCloak',{smallHide:30},49),[true,false,50],'A cloak with room for one');
  same([S.items.smallHide,S.xp.crafting],[24,xpFor(20)+75],'Only the hides of that one are used');
});
test('Crafting opens at combat level 10, after everything else',()=>{
  everythingOpen(1); S.unlocked.crafting = false; same(nextUnlock(),'crafting','What is next'); refused(openNextPlace,'At combat level 1');
  S.xp.combat = xpFor(9); refused(openNextPlace,'At combat level 9');
  S.xp.combat = xpFor(10); same(openNextPlace(),'crafting','At combat level 10');
});
test('A save from 2.2 keeps everything, and can start with Crafting',()=>{
  const d = copy(OLD_SAVES['2.2']); S = restore(copy(d));
  same([S.gold,S.items.thickHide,S.wear.weapon,S.wear.armour,S.wear.cloak,S.run.place,level('combat'),level('magic'),level('crafting')],[d.gold+790+80,40,'yewStaff','warmRobe',null,'crypt',30,45,1],'After loading');
  same(S.run,d.run,'The expedition after loading');
  same(openNextPlace(),'crafting','What opens'); healthy('After opening');
  S.active = null;
  const gold = S.gold, ore = S.items.goldOre;
  for(let i=0;S.run&&i<20;i++)simulate(placeSec('crypt'));     // floor by floor, until they are home
  const {place,paid,lost,loot,floors} = S.lastRun;
  same([S.run,place,paid,lost],[null,'crypt',d.run.paid,false],'The expedition at the end');
  check(floors>d.run.floor-DUNGEONS.crypt.from&&loot.gold>=d.run.loot.gold,`Only ${floors} floors and ${loot.gold} gold`);
  same([S.gold,S.items.goldOre],[gold+loot.gold,ore+loot.goldOre],'What they brought home');
  healthy('After the expedition');
});
test('The perks of Crafting help, but never make a party stronger',()=>{
  same(PERKS.crafting.map(p=>p[0]),[20,40,60,80,99],'Levels');
  for(const [,name,p] of PERKS.crafting)check(powerText(p)&&!p.partyPower&&!p.partyHealth,name);
});

/* ---------- WHAT'S NEW ---------- */
about("What's new");
test('The newest update in the list is the version you are playing',()=>{
  same(readChanges(CHANGELOG)[0].version,VERSION,'The newest update');
});
test('Every update has a date and something to read',()=>{
  const all = readChanges(CHANGELOG);
  same(all[all.length-1].version,'1.0','The first update');
  for(const c of all)check(c.date&&c.items.length&&!c.items.some(t=>t.includes('**')),`Version ${c.version} is not complete`);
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
