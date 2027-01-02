/* MAIN: the clock, the buttons and starting the game */

/* ---------- THE CLOCK ---------- */
function checkUnlocks(){                   // opens the next place, one pop-up at a time
  showNews();
  if(document.querySelector('dialog[open]'))return;
  if(S.intro&&!S.meFound&&open('shop')){openMe(); return}        // first play, then choose a name
  const u = UNLOCKS[openNextPlace()];
  if(!u)return;
  news(u.open,u.story);
  log(u.open+'!');
  showNews();
  render(); save();
}
let failSeen = false;                      // you made a save code after the warning that saving does not work
function checkSaving(){                    // false when another tab is playing, then this one stops
  $('saveFail').hidden = saveProblem!=='failed'||failSeen;
  if(saveProblem!=='failed')failSeen = false;
  if(!playedElsewhere())return true;
  if(!$('twice').open){all('dialog[open]').forEach(d=>d.close()); $('twice').showModal()}
  return false;
}
function showFinds(ev){                      // a pop-up for every treasure
  for(const f of ev.finds)news('You found something',`${FINDS[f].name}. ${FINDS[f].story} ${findText(f)&&findText(f)+'.'}`.trim(),findIcon(f));
}
function tick(){                           // runs ten times per second
  if(!checkSaving())return;
  const now = Date.now(), sec = Math.min(Math.max(0,(now-S.savedAt)/1000),maxOffline());
  S.savedAt = now;
  const skill = S.active&&ACT[S.active].skill.id, xp = S.xp[skill]||0, ev = simulate(sec);
  handleEvents(ev);
  if(sec<5&&!document.hidden)showGain(ev,(S.xp[skill]||0)-xp);
  if(Object.keys(ev.levels).length&&isSkill(tab))buildList();             // a new recipe may be open
  showFinds(ev);
  if(document.hidden||away||sec>60)addAway(ev,sec);
  if(away&&!document.hidden){
    if(sec>60||away.sec>300)welcomeBack(away);               // no report for a quick look at another tab
    away = null;
  }
  S.oldAway = false;
  if(sec>60||ev.stopped||ev.floor||ev.treats||ev.finds.length||ev.gear.length||ev.heroLevel||ev.grown||ev.orders.length||Object.keys(ev.made).length){render(); save()}
  const busy = S.active?Math.max(0,1-S.rest/duration(ACT[S.active]))*100+'%':'0', row = document.querySelector('#list .on[data-a] .bar i');
  $('nowB').style.width = busy;
  if(row)row.style.width = busy;
  if(tab==='table')showTable();
  if(tab==='garden')showGarden();
  if(tab==='quests')showOrders();
  if(S.wound>0&&tab==='expedition')showExpedition();
  if(tab==='cooking')showPot();
  if(gardenOpen()&&!S.gardenFound){
    S.gardenFound = true;
    news('Behind the tavern','Under the brambles behind the tavern you find an old vegetable garden. The soil is still good. Plant something, and it grows while you do other things. You find it next to the tavern, under Garden.',MENU_ICON.garden());
  }
  if(roomOpen()&&!S.roomFound){
    S.roomFound = true;
    news('Room for something nice','Your guests are standing around with their plates in their hands. The taproom could use some furniture. There are five spots, and every piece helps you in its own way. You find them under Furniture.',pieceIcon('longTable'));
  }
  if(potOpen()&&!S.potFound){
    S.potFound = true;
    news('A pot for the back of the stove','At the bottom of a cupboard you find a heavy old pot. Put a dish in it, and it simmers by itself while you do something else, also when you are away. It is slow, but it never gets tired. You find it at the top of the Cooking screen.',svg(slowPotArt(true)));
  }
  if($('floorB')&&S.run)$('floorB').style.width = Math.max(0,1-S.run.rest/placeSec(S.run.place))*100+'%';
  checkUnlocks();
}

/* ---------- WHAT THE BUTTONS DO ---------- */
// The rules are in engine.js. Here you only get the message, and the screen and your save are updated.
const update = ()=>{render(); save()};
function startAction(id){if(beginAction(id))update()}
let upgradedAt = 0;
function buy(k){
  if(Date.now()-upgradedAt<700)return;            // the next upgrade comes in the same place, so a double tap would buy that one too
  const cost = buyItem(k);
  if(!cost)return;
  upgradedAt = Date.now();
  log(`${SHOP[k].name} bought for ${fmt(cost)} gold.`);
  if(SHOP[k].lvl)toast(`Your new ${SHOP[k].name.toLowerCase()}. ${SHOP[k].text}`);
  update();
}
function sell(k){
  const n = sellQty||forSale(k), ev = newEvents(), gold = sellItem(k,n,ev);
  if(!gold)return;
  log(`${fmt(n)}× ${ITEMS[k].name.toLowerCase()} sold for ${fmt(gold)} gold.`);
  handleEvents(ev);
  showFinds(ev);
  update();
}
function claimQuest(id){
  const q = claimReward(id);
  if(!q)return;
  log(`Power-up: ${rewardText(q)}.`);
  update();
}
function buyPlan(id){                      // a big plan, or the festival when you have them all
  const plan = payForPlan(id);
  if(!plan)return;
  if(plan===FESTIVAL){
    log(`${FESTIVAL.text} Festival number ${S.festivals}!`);
    toast(`Festival number ${S.festivals}! ${powerText(FESTIVAL.power)}`);
  }else{
    news(plan.name,`${plan.text} ${planText(plan)}.`,planIcon);
    log(`Big plan done: ${plan.name.toLowerCase()}.`);
  }
  update();
}
function tapPlot(i){                       // harvest it, or plant something
  const p = S.garden[i];
  if(p.crop){
    const k = p.crop, ev = newEvents(), n = harvest(p,ev);
    if(!n)toast('Your pantry is full');
    else log(`${fmt(n)}× ${ITEMS[k].name.toLowerCase()} from your garden.`);
    handleEvents(ev);                      // tells about a new level or perk
  }else plant(p,seed);
  update();
}
function harvestAll(){
  const ev = newEvents(), n = harvestGarden(ev);
  if(n)log(`${fmt(n)} things harvested from your garden.`);
  handleEvents(ev);
  update();
}
function handOver(i){
  const o = S.orders[i];
  if(!o)return;
  const [who] = VILLAGERS[o.who], ev = newEvents(), got = finishOrder(o,ev);
  if(!got)return;
  log(`${who} pays you ${fmt(got.gold)} gold.`);
  toast(`${who} pays you ${fmt(got.gold)} gold`);
  handleEvents(ev);
  update();
}
function choosePiece(f){                   // buy it when it is not yours yet, and put it in its spot
  const done = placeFurniture(f), x = FURNITURE[f];
  if(!done)return;
  if(done.bought)log(`${x.name} bought for ${fmt(x.cost)} gold.`);
  update();
}
function sendParty(){
  if(!startRun())return;
  log('Your party walks into the cave.');
  update();
  scrollTo(0,0);
}
function callHome(){
  const ev = newEvents();
  if(!callBack(ev))return;
  handleEvents(ev);
  update();
}
function biggerStore(s){                   // from the screen of a skill or from the stock
  const size = growStore(s);
  if(!size)return;
  log(`Your ${STORES[s].name.toLowerCase()} now has room for ${fmt(size.max)}.`);
  const extra = TAVERN_EXTRAS.find(x=>x.from===storeUpgrades());
  if(extra)log(extra.text);
  update();
}
function biggerHearth(){
  if(!growHearth())return;
  log('Your hearth is bigger: every brew now makes more drinks.');
  update();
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
// The menu. On a phone it slides over the screen, on a computer it stands next to it. What you choose on a computer is remembered
const MENU_KEY = 'old-tavern-menu', wide = matchMedia('(min-width:1000px)');
function showMenuPanel(on){
  if(wide.matches){
    document.body.classList.toggle('menuShut',!on);
    try{localStorage.setItem(MENU_KEY,on?'open':'shut')}catch{}
  }else{
    document.body.classList.toggle('menuOpen',on);
    if(on)$('tabs').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});          // the list is longer than a phone
  }
  $('burger').setAttribute('aria-expanded',on);
}
const menuIsOpen = ()=>wide.matches?!document.body.classList.contains('menuShut'):document.body.classList.contains('menuOpen');
const closeDrawer = ()=>{if(!wide.matches)showMenuPanel(false)};
try{document.body.classList.toggle('menuShut',localStorage.getItem(MENU_KEY)==='shut')}catch{}
$('burger').setAttribute('aria-expanded',menuIsOpen());
wide.onchange = ()=>{document.body.classList.remove('menuOpen'); $('burger').setAttribute('aria-expanded',menuIsOpen())};
function openTab(id){
  tab = id;
  closeDrawer();
  buildList(); render();
  scrollTo(0,0);
}
$('tabs').onclick = e=>{
  const b = e.target.closest('button');
  if(b)openTab(b.dataset.t);
};
$('nav').onclick = e=>{                    // Skills: the menu, to choose one. The picture at the top takes you to what you are doing
  const id = e.target.closest('button')?.dataset.nav;
  if(id==='skills'){
    showMenuPanel(!menuIsOpen());
    if(!isSkill(tab))$('tabs').scrollTop = 0;      // the skills are at the top of the list
  }else if(id)openTab(id);
};
$('burger').onclick = ()=>showMenuPanel(!menuIsOpen());
$('shade').onclick = closeDrawer;
addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});
$('chips').onclick = e=>{
  const id = e.target.closest('button')?.dataset.fold;
  if(id){openFold = openFold===id?'':id; render()}
};
$('skl').onclick = e=>{
  const quick = e.target.closest('[data-start]');
  if(quick&&!quick.dataset.open)startAction(S.last[quick.dataset.start]);
};
$('goalGo').onclick = e=>{const id = e.target.closest('button')?.dataset.t; if(id==='shop')shopTab = /\bsell it\b|: sell\b/i.test(goalText())?'sell':'buy'; if(id)openTab(id)};
$('nowGo').onclick = ()=>{if(S.active)openTab(ACT[S.active].skill.id)};
$('list').onclick = e=>{                   // each button says what it does in a data- attribute
  const d = e.target.closest('button')?.dataset;
  if(!d)return;
  if(d.go)startAction(d.go);
  else if(d.more){openRows.has(d.more)?openRows.delete(d.more):openRows.add(d.more); render()}
  else if(d.slot){wearSlot = d.slot; wearAll = false; render()}
  else if('wearall' in d){wearAll = !wearAll; render()}
  else if(d.spot){roomSpot = d.spot; render()}
  else if(d.smithtab){smithTab = d.smithtab; render()}
  else if(d.upgradetab){upgradeTab = d.upgradetab; render()}
  else if(d.collectiontab){collectionTab = d.collectiontab; render()}
  else if(d.find)tellFind(d.find);
  else if(d.buy)buy(d.buy);
  else if(d.sell)sell(d.sell);
  else if(d.shoptab){shopTab = d.shoptab; render()}
  else if(d.sellqty){sellQty = +d.sellqty; render()}
  else if(d.plan)buyPlan(d.plan);
  else if(d.piece)choosePiece(d.piece);
  else if(d.treat){putOnTable(d.treat); update()}
  else if(d.seed){seed = d.seed; render()}
  else if(d.plot)tapPlot(+d.plot);
  else if('harvest' in d)harvestAll();
  else if('plantall' in d){plantGarden(seed); update()}
  else if('newplot' in d){digPlot(); update()}
  else if(d.give){setAside(+d.give); update()}
  else if(d.paid)handOver(+d.paid);
  else if(d.skip){refuseOrder(+d.skip); update()}
  else if(d.claim)claimQuest(d.claim);
  else if(d.invite){hire(d.invite); update()}
  else if(d.remove){sendBack(+d.remove); update()}
  else if(d.retreat){chooseRetreat(d.retreat); update()}
  else if(d.place){choosePlace(d.place); update()}
  else if(d.trait){spendPoint(d.trait); update()}
  else if('resetpoints' in d){const cost = resetPoints(); if(cost){log(`You spend your points again, for ${fmt(cost)} gold.`); update()}}
  else if('send' in d)sendParty();
  else if('callback' in d)callHome();
  else if(d.pack){choosePack(d.pack); update()}
  else if('join' in d){joinParty(); update()}
  else if(d.robe){const cost = buyRobe(d.robe); if(cost){log(`A ${ITEMS[d.robe].name.toLowerCase()} bought for ${fmt(cost)} gold. Put it on under Character.`); update()}}
  else if(d.puton){if(S.wear[WEAR[d.puton].slot]===d.puton)takeOff(WEAR[d.puton].slot);else wearItem(d.puton); update()}
  else if('look' in d)openMe();
};
$('wood').onclick = e=>{
  const k = e.target.closest('[data-wood]')?.dataset.wood;
  if(k){chooseWood(tab,k); update()}
};
$('potD').onclick = e=>{
  const id = e.target.closest('[data-pot]')?.dataset.pot;
  if(id){putInPot(id); update()}
};
$('stop').onclick = ()=>{endAction(); message = ''; update()};
document.addEventListener('click',e=>{      // these buttons are on more than one screen
  const d = e.target.closest('button')?.dataset;
  if(!d)return;
  if(d.bigger)biggerStore(d.bigger);
  else if('hearth' in d)biggerHearth();
  else if(d.open){if('sell' in d)shopTab = 'sell'; openTab(d.open); if('tools' in d){shopTab = 'buy'; render()}}
});
$('lvl').onclick = ()=>openTab('home');

document.addEventListener('click',e=>{      // on the Stock and the Expedition screen
  const about = e.target.closest('[data-about]')?.dataset.about;
  if(about)showItem(about);
});
$('itemSell').onclick = ()=>{$('item').close(); shopTab = 'sell'; openTab('shop')};
$('itemOk').onclick = ()=>$('item').close();

// pop-ups
$('introOk').onclick = ()=>{$('intro').close(); openTab('chopping')};
$('intro').onclose = ()=>{S.intro = true; save()};
$('newsOk').onclick = ()=>$('news').close();
$('backOk').onclick = ()=>$('back').close();
$('changesBtn').onclick = ()=>{showChanges(); $('changes').showModal()};
$('changesOk').onclick = ()=>$('changes').close();

$('twice').oncancel = e=>e.preventDefault();
$('twiceBtn').onclick = ()=>location.reload();
$('saveFailBtn').onclick = ()=>{
  failSeen = true;
  openTab('home');
  $('code').closest('details').open = true;
  $('exp').click();
  $('code').scrollIntoView({block:'center'});
};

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
if(TEST)document.querySelector('h1').textContent = 'Ember & Ale (test)';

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
  claimSave();                             // from now on this tab is the one that plays
  const saved = d&&d.v===2?d:load()||firstGame();
  S = restore(saved);
  buildList();
  log('The tavern is quiet. For now.');
  render();
  showIntro();
  if(!TEST&&beforeTheWell(saved)){         // tell players from before the well what is new
    news('The old well','Under the weeds in front of the tavern you find an old well. Beer now needs water. You get a small bucket and a full basin to start with. Fetch more water under Brewing. Also new: wood, food, beer and ore each have their own store now, and you upgrade them one by one. Your skills are in the menu now. Tools no longer break. You keep everything you have, and get gold for spare tools.');
  }
  if(!TEST&&beforeTheStars(saved)){
    news('There is a lot more to do','Recipes now earn stars, and you already have '+totalStars()+' for what you made before. Every skill helps the others with perks. Treasures turn up while you work. Pick a drink and a dish for yourself at Your table, and save gold for big plans in the shop. Adventurers now wait at the bar by themselves, so you only pay their wage.');
  }
  if(!TEST&&beforeTheGarden(saved)){
    news('A garden and orders','Behind the tavern you find an old garden, from foraging level '+GARDEN_LEVEL+'. It grows while you do other things. When you can brew and cook, villagers also place orders on the Quests screen. What you make goes to them first, and they pay double. And you never have to keep drinks for an expedition: just sell them, and every few drinks an adventurer stays at the bar.');
    if(gardenOpen())S.gardenFound = true;
  }
  if(!TEST&&beforeSelling(saved)){
    const back = glassRefund(saved);
    news('You sell your own drinks now',`Guests no longer buy by themselves. Your drinks and dishes wait in your stock until you sell them in the shop, under Sell, for the full price. You do not need glasses any more${back?`, so you get back the ${fmt(back)} gold you paid for them`:''}. Trees, fish and ore now need their own tools, and you buy those in the shop. You already have the ones for everything you could do.`);
  }
  if(!TEST&&beforeSellingGear(saved))news('You sell what you make yourself','Adventurers no longer buy your weapons, helmets, armour, robes, cloaks and jewels by themselves. You sell them in the shop, under Sell, for the full price. Your best ones are never for sale. A full weapon rack stops your work, so sell in time or make it bigger.');
  if(brokenSave)news('Your game could not be read','The saved game in this browser is damaged, so you start with a new one. A copy of the damaged game stays in this browser. Do you have a save code? Then load it on the Tavern screen, under Save your progress.','','Close');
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
