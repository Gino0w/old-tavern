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
  if(sec>60||ev.sold||ev.stopped||ev.cleaned||ev.floor||ev.treats||ev.finds.length||Object.keys(ev.made).length){render(); save()}
  $('nowB').style.width = S.active?Math.max(0,1-S.rest/duration(ACT[S.active]))*100+'%':'0';
  if(tab==='table')showTable();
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
  else if(d.buyqty){buyQty = +d.buyqty; render()}
  else if(d.sellqty){sellQty = +d.sellqty; render()}
  else if(d.plan)buyPlan(d.plan);
  else if(d.treat)chooseTreat(d.treat);
  else if(d.claim)claimQuest(d.claim);
  else if(d.invite)invite(d.invite);
  else if(d.remove)sendAway(+d.remove);
  else if('send' in d)sendParty();
};
$('wood').onclick = e=>{
  const k = e.target.closest('[data-wood]')?.dataset.wood;
  if(k){S.wood[tab] = k; render(); save()}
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
