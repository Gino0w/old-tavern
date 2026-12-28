/* MAIN: the clock, the buttons and starting the game */

/* ---------- THE CLOCK ---------- */
function checkUnlocks(){                   // opens the next place, one pop-up at a time
  showNews();
  if(document.querySelector('dialog[open]'))return;
  const k = nextUnlock(), u = UNLOCKS[k];
  if(!u||u.progress()<u.max)return;
  S.unlocked[k] = true;
  news(u.open,u.story);
  log(u.open+'!');
  showNews();
  render(); save();
}
function tick(){                           // runs ten times per second
  const now = Date.now(), sec = Math.min(Math.max(0,(now-S.savedAt)/1000),maxOffline());
  S.savedAt = now;
  const ev = simulate(sec);
  handleEvents(ev);
  for(const f of ev.finds)news('You found something',`${FINDS[f].name}. ${FINDS[f].story} ${findText(f)&&findText(f)+'.'}`.trim(),findIcon(f));
  if(document.hidden||away||sec>60)addAway(ev,sec);
  if(away&&!document.hidden){
    if(sec>60||away.sec>300)welcomeBack(away);               // no report for a quick look at another tab
    away = null;
  }
  if(sec>60||ev.sold||ev.stopped||ev.cleaned||ev.floor||ev.treats||ev.finds.length||ev.grown||ev.orders.length||Object.keys(ev.made).length){render(); save()}
  $('nowB').style.width = S.active?Math.max(0,1-S.rest/duration(ACT[S.active]))*100+'%':'0';
  if(tab==='table')showTable();
  if(tab==='garden')showGarden();
  if(tab==='quests')showOrders();
  if(tab==='cooking')showPot();
  if(gardenOpen()&&!S.gardenFound){
    S.gardenFound = true;
    news('Behind the tavern','Under the brambles behind the tavern you find an old vegetable garden. The soil is still good. Plant something, and it grows while you do other things. You find it in the menu under Garden.',MENU_ICON.garden());
  }
  if(roomOpen()&&!S.roomFound){
    S.roomFound = true;
    news('Room for something nice','Your guests are standing around with their plates in their hands. The taproom could use some furniture. There are five spots, and every piece helps you in its own way. You find them under Furniture.',svg(ROOM_ART.longTable));
  }
  if(potOpen()&&!S.potFound){
    S.potFound = true;
    news('A pot for the back of the stove','At the bottom of a cupboard you find a heavy old pot. Put a dish in it, and it simmers by itself while you do something else, also when you are away. It is slow, but it never gets tired. You find it at the top of the Cooking screen.',svg(slowPotArt(true)));
  }
  if($('floorB')&&S.run)$('floorB').style.width = Math.max(0,1-S.run.rest/FLOOR_SEC)*100+'%';
  checkUnlocks();
}

/* ---------- WHAT THE BUTTONS DO ---------- */
function startAction(id){
  const a = ACT[id];
  if(a.later||!open(a.skill.id)||level(a.skill.id)<a.lvl||!canMake(a))return;
  S.active = id;
  S.rest = duration(a);
  render(); save();
}
function buy(k){
  const qty = buyAmount(k), price = SHOP[k].price*qty;
  if(S.gold<price||(isTool(k)?hasTool(k):!roomForGlasses()))return;
  S.gold -= price;
  S[ownedKey(k)] += qty;
  log(`${qty}× ${SHOP[k].name.toLowerCase()} bought for ${fmt(price)} gold.`);
  render(); save();
}
function sell(k){
  const have = S.items[k]||0, n = sellQty||have, price = n*ITEMS[k].sellPrice;
  if(!n||have<n)return;
  S.items[k] -= n;
  earn(price);
  log(`${fmt(n)}× ${ITEMS[k].name.toLowerCase()} sold for ${fmt(price)} gold.`);
  render(); save();
}
function claimQuest(id){
  const q = openQuests().find(q=>q.id===id);
  if(!q||!questDone(q))return;
  S.claimed[id] = true;
  log(`Power-up: ${rewardText(q)}.`);
  render(); save();
}
function buyPlan(id){                      // a big plan, or the festival when you have them all
  const plan = plansOnSale().find(p=>p.id===id), cost = plan?plan.cost:festivalCost();
  if(S.gold<cost||(!plan&&(id!=='festival'||plansOnSale().length)))return;
  S.gold -= cost;
  if(plan){
    S.plans[id] = true;
    news(plan.name,`${plan.text} ${planText(plan)}.`,svg(PLAN_ICON));
    log(`Big plan done: ${plan.name.toLowerCase()}.`);
  }else{
    S.festivals++;
    log(`${FESTIVAL.text} Festival number ${S.festivals}!`);
    toast(`Festival number ${S.festivals}! ${powerText(FESTIVAL.power)}`);
  }
  render(); save();
}
function tapPlot(i){                       // harvest it, or plant something
  const p = S.garden[i];
  if(p.crop){
    const k = p.crop, ev = newEvents(), n = harvest(p,ev);
    if(!n)toast('Your pantry is full');
    else log(`${fmt(n)}× ${ITEMS[k].name.toLowerCase()} from your garden.`);
    handleEvents(ev);                      // tells about a new level or perk
  }else plant(p,seed);
  render(); save();
}
function harvestAll(){
  const ev = newEvents();
  let n = 0;
  for(const p of S.garden)n += harvest(p,ev);
  if(n)log(`${fmt(n)} things harvested from your garden.`);
  handleEvents(ev);
  render(); save();
}
function digPlot(){
  const cost = PLOT_COST[S.garden.length];
  if(!cost||S.gold<cost)return;
  S.gold -= cost;
  S.garden.push({crop:null,left:0,n:0});
  render(); save();
}
function giveFromStock(i){                 // put what you already have aside for an order
  const o = S.orders[i];
  if(!o?.item)return;
  S.items[o.item] -= giveToOrder(o.item,S.items[o.item]||0);
  render(); save();
}
function handOver(i){
  const o = S.orders[i];
  if(!o||!orderDone(o))return;
  const [who] = VILLAGERS[o.who], ev = newEvents(), got = finishOrder(o,ev);
  log(`${who} pays you ${fmt(got.gold)} gold.`);
  toast(`${who} pays you ${fmt(got.gold)} gold`);
  handleEvents(ev);
  render(); save();
}
function sendOrderAway(i){                 // what you already set aside comes back
  const o = S.orders[i];
  if(!o?.item||orderDone(o))return;
  S.items[o.item] = (S.items[o.item]||0)+o.have;
  S.sold[o.item] -= o.have;
  o.item = null; o.wait = ORDER_SKIP;
  render(); save();
}
function choosePiece(f){                   // buy it when it is not yours yet, and put it in its spot
  const x = FURNITURE[f];
  if(!roomOpen()||!x||S.room[x.spot]===f)return;
  if(!S.furniture[f]){
    if(S.gold<x.cost)return;
    S.gold -= x.cost;
    S.furniture[f] = true;
    log(`${x.name} bought for ${fmt(x.cost)} gold.`);
  }
  S.room[x.spot] = f;
  render(); save();
}
function choosePot(id){                    // tap again to stop
  const a = ACT[id], on = S.pot.dish===id;
  if(!on&&(!potOpen()||a.later||a.skill.id!=='cooking'||level('cooking')<a.lvl))return;
  S.pot = on?{dish:null,rest:0}:{dish:id,rest:potTime(a)};
  render(); save();
}
function chooseTreat(k){                   // tap again to stop
  const t = TREATS[k].kind, on = S.treat[t]===k;
  S.treatLeft[t] = 0;
  if(on)delete S.treat[t];
  else S.treat[t] = k;
  render(); save();
}
function invite(k){
  const {wage} = HEROES[k];
  if(S.run||!heroKnown(k)||!S.waiting[k]||S.gold<wage||S.party.length>=partySize())return;
  S.waiting[k]--;
  S.gold -= wage;
  S.party.push(k);
  render(); save();
}
function sendAway(i){                      // back to the bar, and you get the gold back
  if(S.run||!S.party[i])return;
  const k = S.party.splice(i,1)[0];
  S.waiting[k] = (S.waiting[k]||0)+1;
  S.gold += HEROES[k].wage;
  render(); save();
}
function sendParty(){
  if(S.run||!S.party.length)return;
  S.stats.parties++;
  S.run = {party:S.party,paid:partyWage(S.party),floor:1,health:partyStat(S.party,'health'),rest:FLOOR_SEC,loot:{gold:0,coal:0,ironOre:0}};
  S.party = [];
  log('Your party walks into the cave.');
  render(); save();
}
function switchGame(s){                    // replace the current game
  S = s;
  lastActive = undefined;
  message = '';
  away = null;
  newsQueue.length = 0;
  shopTab = null;
  announced.clear();
  buildList(); render(); save();
}

/* ---------- CONNECTING THE BUTTONS ---------- */
function showDrawer(on){                   // the menu slides in on a small screen
  document.body.classList.toggle('menuOpen',on);
  $('shade').hidden = !on;
  $('burger').setAttribute('aria-expanded',on);
}
function openTab(id){
  tab = id;
  showDrawer(false);
  buildList(); render();
  scrollTo(0,0);
}
$('tabs').onclick = e=>{
  const b = e.target.closest('button');
  if(b)openTab(b.dataset.t);
};
$('skl').onclick = e=>{
  const b = e.target.closest('[data-open]');
  if(b)openTab(b.dataset.open);
};
$('burger').onclick = ()=>showDrawer(!document.body.classList.contains('menuOpen'));
$('shade').onclick = ()=>showDrawer(false);
addEventListener('keydown',e=>{if(e.key==='Escape')showDrawer(false)});
$('list').onclick = e=>{                   // each button says what it does in a data- attribute
  const d = e.target.closest('button')?.dataset;
  if(!d)return;
  if(d.go)startAction(d.go);
  else if(d.buy)buy(d.buy);
  else if(d.sell)sell(d.sell);
  else if(d.shoptab){shopTab = d.shoptab; render()}
  else if(d.buyqty){buyQty = +d.buyqty; render()}
  else if(d.sellqty){sellQty = +d.sellqty; render()}
  else if(d.plan)buyPlan(d.plan);
  else if(d.piece)choosePiece(d.piece);
  else if(d.treat)chooseTreat(d.treat);
  else if(d.seed){seed = d.seed; render()}
  else if(d.plot)tapPlot(+d.plot);
  else if('harvest' in d)harvestAll();
  else if('plantall' in d){S.garden.forEach(p=>plant(p,seed)); render(); save()}
  else if('newplot' in d)digPlot();
  else if(d.give)giveFromStock(+d.give);
  else if(d.paid)handOver(+d.paid);
  else if(d.skip)sendOrderAway(+d.skip);
  else if(d.claim)claimQuest(d.claim);
  else if(d.invite)invite(d.invite);
  else if(d.remove)sendAway(+d.remove);
  else if('send' in d)sendParty();
};
$('wood').onclick = e=>{
  const k = e.target.closest('[data-wood]')?.dataset.wood;
  if(k){S.wood[tab] = k; render(); save()}
};
$('potD').onclick = e=>{
  const id = e.target.closest('[data-pot]')?.dataset.pot;
  if(id)choosePot(id);
};
$('stop').onclick = ()=>{S.active = null; message = ''; render(); save()};
document.addEventListener('click',e=>{      // a bigger store, from the screen of a skill or from the stock
  const s = e.target.closest('[data-bigger]')?.dataset.bigger, next = s&&nextSize(s);
  if(!next||S.gold<next.cost)return;
  S.gold -= next.cost;
  S.store[s]++;
  log(`Your ${STORES[s].name.toLowerCase()} now has room for ${fmt(next.max)}.`);
  const extra = TAVERN_EXTRAS.find(x=>x.from===storeUpgrades());
  if(extra)log(extra.text);
  render(); save();
});
$('hearthBtn').onclick = ()=>{
  const cost = HEARTH_COST[S.hearth-1];
  if(!cost||S.gold<cost)return;
  S.gold -= cost;
  S.hearth++;
  log('Your hearth is bigger: every brew now makes more drinks.');
  render(); save();
};
$('lvl').onclick = ()=>openTab('home');

// pop-ups
$('introOk').onclick = ()=>$('intro').close();
$('intro').onclose = ()=>{S.intro = true; save()};
$('newsOk').onclick = ()=>$('news').close();
$('backOk').onclick = ()=>$('back').close();

// save code, start over and the test version
const saveMessage = t=>setText($('saveMsg'),t);
$('exp').onclick = async()=>{
  const code = toCode(S);
  $('code').value = code;
  try{await navigator.clipboard.writeText(code); saveMessage('Save code copied.')}
  catch{$('code').select(); saveMessage('Copy the code from the box above.')}
};
$('imp').onclick = ()=>{
  const s = fromCode($('code').value);
  if(!s){saveMessage('This save code is not valid. Your current game has not changed.'); return}
  switchGame(s);
  saveMessage('Save code loaded.');
};
let resetArmed = 0;                        // when you tapped Start over for the first time
$('reset').onclick = ()=>{
  if(Date.now()-resetArmed>4000){
    resetArmed = Date.now();
    saveMessage('Tap again to erase everything.');
    return;
  }
  resetArmed = 0;
  switchGame(restore(firstGame()));
  saveMessage('You have started over.');
  showIntro();
};
setText($('testText'),TEST
  ?'This is the test version. It has its own save.'
  :'The test version has everything unlocked and its own save. Your game here stays as it is.');
setText($('testBtn'),TEST?'Back to your own game':'Open the test version');
$('testBtn').onclick = ()=>{location.search = TEST?'':'?test'};
if(TEST)document.querySelector('h1').textContent = 'The old tavern (test)';

/* ---------- A NEWER VERSION ---------- */
// An open game keeps running the old version. This looks now and then if there is a new one, and offers to load it.
async function lookForUpdate(){
  if(document.hidden||!$('update').hidden||!location.protocol.startsWith('http'))return;
  try{
    const r = await fetch('version.json?t='+Date.now(),{cache:'no-store'});
    if(r.ok&&(await r.json()).version!==VERSION)$('update').hidden = false;
  }catch{}
}
$('updateBtn').onclick = ()=>{save(); location.reload()};
setInterval(lookForUpdate,10*60*1000);
document.addEventListener('visibilitychange',lookForUpdate);

/* ---------- START ---------- */
function start(d){
  const saved = d&&d.v===2?d:load()||firstGame();
  S = restore(saved);
  buildList();
  log('The tavern is quiet. For now.');
  render();
  showIntro();
  if(!TEST&&beforeTheWell(saved)){         // tell players from before the well what is new
    news('The old well','Under the weeds in front of the tavern you find an old well. Beer now needs water, and so does rinsing glasses. You get a small bucket and a full basin to start with. Fetch more water under Brewing. Also new: wood, food, beer and ore each have their own store now, and you upgrade them one by one. Your skills are in the menu now. Tools and glasses no longer break. You keep everything you have, and get gold for spare tools.');
  }
  if(!TEST&&beforeTheStars(saved)){
    news('There is a lot more to do','Recipes now earn stars, and you already have '+totalStars()+' for what you made before. Every skill helps the others with perks. Treasures turn up while you work. Pick a drink and a dish for yourself at Your table, and save gold for big plans in the shop. Adventurers now wait at the bar by themselves, so you only pay their wage.');
  }
  if(!TEST&&beforeTheGarden(saved)){
    news('A garden and orders','Behind the tavern you find an old garden, from foraging level '+GARDEN_LEVEL+'. It grows while you do other things. When you can brew and cook, villagers also place orders on the Quests screen. What you make goes to them first, and they pay double. And you never have to keep drinks for an expedition: just sell them, and every few drinks an adventurer stays at the bar.');
    if(gardenOpen())S.gardenFound = true;
  }
  showNews();
  save();
  tick();
  setInterval(tick,100);
  addEventListener('pagehide',save);
  addEventListener('resize',render);
}
const hot = window.claude?.hot;            // only exists when the game runs on claude.ai
hot?.snapshot?.(()=>S);
if(hot?.ready)hot.ready(start);else start(hot?.data);
