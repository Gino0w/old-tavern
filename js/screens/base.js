/* SCREENS, BASE: what every screen uses. The menu, the messages and pop-ups, and drawing the screen you are on. Reads the game (S) and shows it. */

/* ---------- HELPERS ---------- */
const $ = i=>document.getElementById(i);
const all = q=>document.querySelectorAll(q);
const fmt = n=>n.toLocaleString('en-GB');
const setText = (el,t)=>{if(el.textContent!==t)el.textContent = t};          // only touch the page when something changed
function setHtml(el,h){                    // a button you reached with the keyboard keeps its place when it is drawn again
  if(el.dataset.h===h)return;
  const f = document.activeElement, was = f!==el&&el.contains(f)&&[...f.attributes].find(a=>a.name.startsWith('data-')), ring = was&&f.matches(':focus-visible');
  el.innerHTML = h; el.dataset.h = h;
  if(was)el.querySelector(`[${was.name}="${CSS.escape(was.value)}"]`)?.focus({preventScroll:true,focusVisible:ring});
}
const percent = (n,max)=>Math.min(100,n/max*100)+'%';
const levelWidth = (x,l,factor=1)=>{       // how full an xp bar is
  if(l>=MAX_LEVEL)return '100%';
  const from = xpFor(l)*factor, to = xpFor(l+1)*factor;
  return percent(x-from,to-from);
};
const timeText = m=>m>=60?`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`:`${m} min`;
const pic = art=>`<span class="pic">${art}</span>`, picOf = k=>pic(icon(k));       // a picture in a frame
const short = n=>n<10000?fmt(n):(n<1e6?Math.floor(n/1000)+'k':Math.floor(n/1e5)/10+'m');      // 12k, for small places
const aName = t=>(/^[aeiou]/.test(t)?'an ':'a ')+t;
const lowerFirst = t=>t[0].toLowerCase()+t.slice(1);

// The small text with the level you need. A check mark means you have it
const label = (text,got)=>`<span class="lvTag">${got?'✓ ':''}${text}</span>`;
const levelLabel = (skill,lvl,text='Level '+lvl)=>label(text,open(skill)&&level(skill)>=lvl);
function itemLabel(k,short){               // on screens with more than one skill, so with the name of the skill
  const from = sourceOf(k);
  return from?levelLabel(from.skill,from.lvl,`${skillOf(from.skill).name}${short?'':' level'} ${from.lvl}`):'';
}

/* ---------- MENU ---------- */
// Every screen is in the menu on the left. It slides in and out with the button at the top. On a phone there are also three quick buttons at the bottom
let tab = 'home';                    // the screen you are looking at
const TAB_NAMES = {home:'Tavern',quests:'Quests',garden:'Garden',table:'Your table',room:'Furniture',stock:'Stock',character:'Character',expedition:'Expedition',collection:'Collection',upgrades:'Upgrades',shop:'Shop'};     // screens that are not a skill
const TAB_COLORS = {chopping:'#d2965f',foraging:'#93c265',fishing:'#5fb4dc',mining:'#93b4d0',brewing:'#f0aa3e',smithing:'#ee7a55',crafting:'#c98f5f',cooking:'#e08fa5',combat:'#e2737a',magic:'#a49cf5'};
const SKILL_TABS = ['chopping','foraging','fishing','mining','brewing','cooking','smithing','crafting','combat','magic'];
const MENU = [
  ['',['home','character']],
  ['Non-combat',['chopping','foraging','fishing','mining','brewing','cooking','smithing','crafting']],
  ['Combat',['combat','magic','expedition']],
  ['Utility',['shop','upgrades','stock','quests','garden','table','room','collection']]
];
const NAV = {home:'Tavern',skills:'Skills',shop:'Shop'};
const TAB_NEEDS = {table:()=>open('brewing'),collection:()=>open('foraging'),garden:()=>gardenOpen(),room:()=>roomOpen(),upgrades:()=>open('shop')};     // these only show up in the menu when this is true
const tabName = id=>TAB_NAMES[id]||skillOf(id).name;
const skillName = id=>skillOf(id).name.toLowerCase();
const isSkill = id=>!TAB_NAMES[id];
// A new player only sees what is open, and the next thing that opens
const tooEarly = id=>!!UNLOCKS[id]&&!open(id)&&id!==nextUnlock();
const inMenu = id=>!tooEarly(id)&&(!TAB_NEEDS[id]||TAB_NEEDS[id]());

const fullStores = ()=>Object.keys(STORES).filter(s=>s!=='basin'&&storeFull(s));
const storesToGrow = ()=>fullStores().filter(s=>nextSize(s)&&S.gold>=nextSize(s).cost);
const ordersReady = ()=>S.orders.filter(orderDone).length;
// A dot in the menu: something is waiting for you there
const isReady = id=>id==='quests'?openQuests().some(questDone)||ordersReady()>0:id==='garden'?plotsReady()>0:id==='character'?open('combat')&&heroPoints()>0:id==='upgrades'?open('shop')&&storesToGrow().length>0:false;
function menuStatus(id){
  if(!open(id))return 'Locked';
  if(isSkill(id))return ''+level(id);
  const n = {stock:fullStores().length,table:Object.keys(S.treat).filter(t=>S.treatLeft[t]>0).length,garden:plotsReady()}[id];
  if(id==='quests')return questStatus();
  if(id==='stock')return n?n+' full':'';
  if(id==='table')return n?n+' active':'';
  if(id==='room')return `${Object.keys(S.room).length} of ${Object.keys(SPOTS).length}`;
  if(id==='garden')return n?n+' ready':S.garden.some(p=>p.crop)?'Growing':'Empty';
  if(id==='collection')return `${Object.keys(S.finds).length} of ${Object.keys(FINDS).length}`;
  if(id==='expedition')return S.run?'Floor '+floorIn(S.run.floor):waitingTotal()?waitingTotal()+' waiting':'';
  if(id==='character')return open('combat')&&heroPoints()?heroPoints()+' points':'';
  return '';
}
const menuButton = id=>`<button data-t="${id}"${isSkill(id)?` style="--c:${TAB_COLORS[id]}"`:''}>${MENU_ICON[id]()}<span>${tabName(id)}</span><small></small>${isSkill(id)?'<div class="bar"><i></i></div>':''}</button>`;
function showMenu(){
  all('#tabs button').forEach(b=>{
    const id = b.dataset.t, bar = b.querySelector('i:not(.ic)');
    b.hidden = !inMenu(id);
    if(id===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    b.classList.toggle('locked',!open(id));
    b.classList.toggle('busy',id==='expedition'?!!S.run:!!S.active&&ACT[S.active].skill.id===id);
    b.classList.toggle('ready',isReady(id));
    setText(b.querySelector('small'),menuStatus(id));
    if(bar)bar.style.width = levelWidth(S.xp[id]||0,level(id));
  });
  all('#tabs section').forEach((x,i)=>x.hidden = !MENU[i][1].some(inMenu));
  $('burger').classList.toggle('ready',MENU.some(([,ids])=>ids.some(id=>inMenu(id)&&isReady(id))));
  all('#nav button').forEach(b=>{
    const id = b.dataset.nav;
    b.hidden = id==='shop'&&!inMenu('shop');
    b.classList.toggle('ready',id==='home'&&['quests','garden'].some(x=>inMenu(x)&&isReady(x)));          // the Tavern screen tells you what it is
    if(id===tab||id==='skills'&&isSkill(tab))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  const now = MENU_ICON[S.active?ACT[S.active].skill.id:lastSkill]();
  setHtml($('navSkill'),now);
}
let lastSkill = 'chopping';                // the skill you looked at last

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
$('tabs').innerHTML = MENU.map(([title,ids])=>`<section>${title?`<h2>${title}</h2>`:''}${ids.map(menuButton).join('')}</section>`).join('');
$('nav').innerHTML = Object.entries(NAV).map(([id,name])=>`<button data-nav="${id}"><span id="${id==='skills'?'navSkill':''}">${id==='skills'?'':MENU_ICON[id]()}</span>${name}</button>`).join('');
$('introP').innerHTML = icon('firewood')+icon('berries')+icon('kettle');

/* ---------- NEXT GOAL, ABOVE THE SCREEN ---------- */
function goalText(){
  const next = nextUnlock(), {kettle,axe,barrel,oldPan} = SHOP;
  if(open('brewing')&&!currentTool('kettle'))return `You have no kettle. Buy one in the shop for ${kettle.price} gold.`;
  if(open('brewing')&&!currentTool('bucket'))return `Buy a small bucket in the shop for ${SHOP.smallBucket.price} gold, so you can fetch water for your beer.`;
  const serve = !totalServed()&&Object.keys(S.items).find(k=>S.items[k]&&ITEMS[k]?.price);
  if(serve)return `You have ${ITEMS[serve].name.toLowerCase()}. Sell it in the shop, for ${priceOf(serve)} gold each.`;
  const order = S.orders.find(orderDone);
  if(order)return `The order of ${ITEMS[order.item].name.toLowerCase()} is ready. Hand it over under Quests.`;
  const done = openQuests().find(questDone);
  if(done)return `Quest finished: ${done.name}. Collect your power-up under Quests.`;
  if(next==='brewing')return S.gold<kettle.price
    ?`Next goal: sell wood and berries in the shop and save ${kettle.price} gold for an old kettle.`
    :'You have enough gold! Buy the old kettle in the shop.';
  if(next==='cooking')return S.gold<oldPan.price
    ?`Next goal: save ${oldPan.price} gold for an old pan, so you can cook.`
    :'You have enough gold! Buy the old pan in the shop and start cooking.';
  const full = Object.keys(STORES).find(s=>s!=='basin'&&storeFull(s)&&nextSize(s)&&S.gold>=nextSize(s).cost);
  if(full&&open('brewing'))return `Your ${STORES[full].name.toLowerCase()} is full. You have enough gold for a bigger one.`;
  if(open('smithing')&&!S.made.ironBar)return currentTool('pickaxe')
    ?'Next goal: mine coal and iron ore in the cave and smelt your first iron bar.'
    :'Buy an old pickaxe in the shop so you can mine.';
  if(next==='mining'&&level('chopping')>=5&&!currentTool('axe'))return `Next goal: buy an old axe in the shop for ${axe.price} gold, so you can chop real trees.`;
  if(open('cooking')&&level('foraging')>=5&&!currentTool('basket')&&S.gold>=SHOP.basket.price)return `Buy an old basket in the shop for ${SHOP.basket.price} gold, so you can pick mushrooms for the kitchen.`;
  if(open('fishing')&&!currentTool('rod')&&S.gold>=SHOP.rod.price)return `You can fish in the pond. Buy an old fishing rod in the shop for ${SHOP.rod.price} gold.`;
  const tool = Object.keys(SHOP).find(k=>SHOP[k].lvl&&canBuy(k)&&S.gold>=SHOP[k].price);
  if(tool)return `You can buy ${aTool(tool)} in the shop for ${fmt(SHOP[tool].price)} gold. ${GEAR[tool].text}.`;
  const place = next?'Next goal: '+lowerFirst(UNLOCKS[next].text):'';
  if(next&&next!=='crafting')return place;        // Crafting can take a long time, so it waits behind the hints below
  if(open('expedition')&&!S.stats.parties&&!S.run&&heroKnown('drifter'))return waitingTotal()||S.party.length
    ?'An adventurer is waiting at the bar. Pay the wage under Expedition and send out your first party.'
    :'Next goal: sell berry beer. Adventurers like it, and one of them will stay for your expedition.';
  if(open('combat')&&!fightsWon()&&S.active!=='caveRats')return 'You can fight monsters yourself now. Pick one under Combat.';
  if(open('magic')&&!spellsCast()&&S.active!=='spark')return 'You can read the old book now. Try your first spell under Magic.';
  if(!S.barrel&&level('brewing')>=12)return `Next goal: buy an old barrel in the shop for ${barrel.price} gold, so you can make wine.`;
  const plan = plansOpen()&&plansOnSale()[0];
  if(plan&&S.gold>=plan.cost)return `You have enough gold for a big plan: ${lowerFirst(plan.name)}. Look under Upgrades.`;
  if(next&&level('combat')>=5)return place;        // somebody who never fights still sees the goals below
  const hero = nextHero();
  if(hero)return `Next goal: reputation ${hero.reputation}, so a ${hero.name.toLowerCase()} comes by. All your xp counts.`;
  const store = Object.keys(STORES).filter(s=>!['hides','essence','weapons','quiver'].includes(s)&&nextSize(s)).sort((a,b)=>S.store[a]-S.store[b])[0];
  if(plan)return `Next goal: save ${fmt(plan.cost)} gold for ${lowerFirst(plan.name)}, one of your big plans.`;
  return store?`Next goal: save ${fmt(nextSize(store).cost)} gold for a bigger ${STORES[store].name.toLowerCase()}.`:'';
}

function goalTab(t){                       // the screen where you can work on the goal
  if(/Quests/.test(t))return 'quests';
  if(/in the shop/.test(t)&&open('shop'))return 'shop';
  if(/under Brewing|fetch water|Fetch water/.test(t))return 'brewing';
  const skill = SKILLS.find(s=>new RegExp(`\\b(in|under) ${s.name}\\b`,'i').test(t));
  if(skill&&open(skill.id))return skill.id;
  if(/pond/.test(t)&&currentTool('rod'))return 'fishing';
  if(/mine coal/.test(t))return 'mining';
  if(/Expedition|expedition/.test(t))return 'expedition';
  if(/bigger|is full|big plan/.test(t))return 'upgrades';
  if(/shop|gold for/.test(t)&&open('shop'))return 'shop';
  return null;
}
function showGoal(){
  const t = goalText(), to = goalTab(t);
  setText($('goal'),t);
  $('goalBox').hidden = !t;
  document.body.classList.toggle('early',!open('cooking'));       // a new player sees the goal on every screen
  $('goalGo').hidden = !to||to===tab;
  $('goalGo').dataset.t = to||'';
}

/* ---------- WHAT IS WAITING FOR YOU, ON THE TAVERN SCREEN ---------- */
function showTodo(){
  const rows = [], row = (when,id,text)=>{if(when&&goalTab(goalText())!==id)rows.push([id,text])}, n = fullStores();
  row(isReady('quests'),'quests',ordersReady()?'An order is ready to hand over.':'You finished a quest.');
  row(gardenOpen()&&plotsReady(),'garden',`${plotsReady()} ${plotsReady()===1?'plot is':'plots are'} ready in your garden.`);
  row(isReady('character'),'character',`You have ${heroPoints()} ${heroPoints()===1?'point':'points'} to spend.`);
  row(isReady('upgrades'),'upgrades',`Your ${STORES[storesToGrow()[0]]?.name.toLowerCase()} is full. You can pay for a bigger one.`);
  row(!isReady('upgrades')&&open('brewing')&&n.length,'stock',`Your ${andList(n.map(s=>STORES[s].name.toLowerCase()))} ${n.length===1?'is':'are'} full.`);
  row(!!S.run,'expedition',S.run?`Your party is on ${floorText(S.run.floor)}.`:'');
  row(open('expedition')&&!S.run&&waitingTotal(),'expedition',`${waitingTotal()} ${waitingTotal()===1?'adventurer waits':'adventurers wait'} at the bar.`);
  setHtml($('todo'),rows.length?'<h2>Waiting for you</h2><div class="todo">'+rows.map(([id,t])=>`<button class="card" data-open="${id}">${MENU_ICON[id]()}<span>${t}</span><b>Go</b></button>`).join('')+'</div>':'');
}

/* ---------- LOG AND POP-UPS ---------- */
function toast(t){                         // a short message that goes away by itself
  if(document.hidden)return;
  const p = document.createElement('p');
  p.textContent = t;
  $('toast').append(p);
  if($('toast').childElementCount>3)$('toast').firstChild.remove();
  setTimeout(()=>p.remove(),5000);
}
const newsQueue = [];                      // pop-ups wait for each other
const news = (title,text,art='',ok='Nice')=>newsQueue.push([title,text,art,ok]);
function showNews(){
  if(document.querySelector('dialog[open]')||!newsQueue.length)return;
  const [title,text,art,ok] = newsQueue.shift();
  setText($('newsOk'),ok);
  $('newsA').innerHTML = art;
  setText($('newsT'),title);
  setText($('newsP'),text);
  $('news').showModal();
}
const perkText = ([skill,p])=>`${p[1]}: ${lowerFirst(powerText(p[2]))}`;
const starName = id=>ITEMS[outOf(ACT[id])].name;
const findText = f=>powerText(FINDS[f].power)||(SETS.filter(s=>s.needs.includes(f)&&s.needs.every(k=>S.finds[k])).map(s=>`${s.name}! ${powerText(s.power)}`)[0]||'');
const lines = [];
function log(t){
  lines.unshift(t);
  lines.length = Math.min(lines.length,6);
  $('log').innerHTML = lines.map(r=>`<li>${r}</li>`).join('');
}
function handleEvents(ev){                 // tell what just happened
  for(const id in ev.levels)log(`Level ${ev.levels[id]} in ${skillName(id)}!`);
  for(const k in ev.arrived)log(`A ${HEROES[k].name.toLowerCase()} stays at the bar and wants to join an expedition.`);
  for(const x of ev.perks){log(`Perk from ${skillName(x[0])}. ${perkText(x)}.`); toast(`New perk! ${perkText(x)}`)}
  for(const id in ev.stars){
    const t = `${starName(id)} now has ${ev.stars[id]} star${ev.stars[id]>1?'s':''}`;
    log(t+'.'); toast('★ '+t);
  }
  if(ev.grown){const t = `${ev.grown===1?'A plot is':ev.grown+' plots are'} ready in your garden`; log(t+'.'); toast(t)}
  for(const k of ev.orders){const t = `The order of ${ITEMS[k].name.toLowerCase()} is ready`; log(t+'.'); toast(t)}
  for(const f of ev.finds)log(`Treasure found: ${FINDS[f].name.toLowerCase()}!`);
  if(ev.charLevel)log(`Your reputation is now ${ev.charLevel}!`);
  if(ev.heroLevel){const t = `You are now an adventurer of level ${ev.heroLevel}. Spend your point under Character`; log(t+'.'); toast(t)}
  for(const k of ev.gear){
    const r = rarityOf(k), t = `${RARITY[r].name} find: ${ITEMS[k].name}`;
    log(t+'.');
    if(r==='legendary')news(ITEMS[k].name,`A legendary ${ITEMS[plainOf(k)].name.toLowerCase()}! ${!ev.run?'It is in the bag now, but it is only yours when you get home.':ev.run.lost?'But nobody made it home, so it is still down there.':'You brought it home, and it is yours.'} ${wearText(k)}.`,icon(k));
    else if(r!=='basic')toast(t);
  }
  for(const k in ev.tricks){                // only what is rare. A lot at once is for the report when you come back
    const {tell} = TOOL_EXTRAS[k];
    if(tell&&ev.tricks[k]<3){log(tell); toast(tell)}
  }
  if(ev.rubbish)log(ev.rubbish.text);
  if(ev.better.length<4)for(const k of ev.better){
    const t = `You made ${aName(ITEMS[k].name.toLowerCase())}`;
    log(t+'!'); if(ITEMS[k].quality==='Master')toast('★ '+t);
  }
  if(ev.run){log(`Your party ${runText(ev.run)}.`); if(ev.run.lost&&ev.run.place)news('Nobody is standing',`Your party ${runText(ev.run)}. You keep what you wear, what you learned and your legend trail.`,MENU_ICON.expedition(),'Back to the tavern')}
  if(ev.stopped)message = `Stopped: ${ev.stopped}.`;
  if(ev.noArrows&&!arrowsLeft()){const t = 'You are out of arrows. You fight on, only not as fast'; log(t+'.'); toast(t)}
}

// A hidden browser tab only runs about once a minute: add those pieces up, so you get one report when you return
let away = null;
function addAway(ev,sec){
  const capped = sec>=maxOffline();
  if(!away){away = {ev,sec,capped}; return}
  const t = away.ev;
  away.sec += sec;
  away.capped = away.capped||capped;
  for(const part of ['made','arrived','tricks'])for(const k in ev[part])t[part][k] = (t[part][k]||0)+ev[part][k];
  for(const k of ['fightGold','arrows','toolGold','doubled','kept','treats','grown','pot','extra','extraGold','practised'])t[k] += ev[k];
  for(const k of ['perks','finds','orders','better','gear'])t[k].push(...ev[k]);
  Object.assign(t.levels,ev.levels);
  Object.assign(t.stars,ev.stars);
  for(const k of ['charLevel','heroLevel','run','stopped','noArrows'])t[k] = ev[k]||t[k];
}
function welcomeBack({ev,sec,capped}){
  const r = [];
  for(const k in ev.made)if(ev.made[k])r.push(`${fmt(ev.made[k])}× ${(ITEMS[k]||GEAR[k]).name.toLowerCase()} gained`);
  for(const k of new Set(ev.better.filter(k=>ITEMS[k].quality==='Master')))r.push(`You made ${aName(ITEMS[k].name.toLowerCase())}!`);
  if(ev.fightGold)r.push(`You won ${fmt(ev.fightGold)} gold in fights`);
  if(ev.arrows)r.push(`You used ${fmt(ev.arrows)} ${ev.arrows===1?'arrow':'arrows'}${ev.noArrows?'. They ran out, so you fought on without them':''}`);
  if(ev.toolGold)r.push(`Your tools turned up ${fmt(ev.toolGold)} gold`);
  if(ev.tricks.moonstoneRod)r.push(`${fmt(ev.tricks.moonstoneRod)}× five fish at once`);
  for(const k in ev.arrived)r.push(`${ev.arrived[k]}× ${HEROES[k].name.toLowerCase()} came to the bar`);
  for(const id in ev.levels)r.push(`Level ${ev.levels[id]} in ${skillName(id)}`);
  for(const x of ev.perks)r.push(`New perk. ${perkText(x)}`);
  for(const id in ev.stars)r.push(`${starName(id)}: ${ev.stars[id]} of ${STARS.length} stars`);
  if(ev.charLevel)r.push(`Your reputation is now ${ev.charLevel}`);
  if(ev.doubled)r.push(`${fmt(ev.doubled)}× double yield`);
  if(ev.kept)r.push(`${fmt(ev.kept)}× kept your ingredients`);
  if(ev.extra)r.push(`The grocer's boy bought ${fmt(ev.extra)} extra for ${fmt(ev.extraGold)} gold`);
  if(ev.grown)r.push(`${ev.grown} ${ev.grown===1?'plot':'plots'} ready in your garden`);
  for(const k of ev.orders)r.push(`The order of ${ITEMS[k].name.toLowerCase()} is ready`);
  if(ev.pot)r.push(`Your slow pot was ready ${fmt(ev.pot)}×`);
  if(ev.treats)r.push(`You had ${ev.treats} of your own drinks and dishes`);
  if(ev.run)r.push(`Your party ${runText(ev.run)}`);
  for(const k of ev.gear)r.push(`<span style="color:${RARITY[rarityOf(k)].color}">${RARITY[rarityOf(k)].name} find: ${ITEMS[k].name}</span>`);
  if(ev.heroLevel)r.push(`You are now an adventurer of level ${ev.heroLevel}`);
  if(ev.practised)r.push(`Your store was full ${fmt(ev.practised)}×, so you only got ${pct(practiceXp())} of the xp`);
  if(ev.stopped)r.push(`Stopped: ${ev.stopped}`);
  if(!r.length)r.push('Nothing happened. Start an action before you leave.');
  r.unshift(`You were away for ${timeText(Math.floor(sec/60))}${capped?` (${maxOffline()/3600} hours is the maximum)`:''}.${capped&&PLANS.some(p=>p.offline*3600>maxOffline())?' A big plan under Upgrades makes that longer.':''}`);
  $('backL').innerHTML = r.map(x=>`<li>${x}</li>`).join('');
  if(!$('back').open)$('back').showModal();
}
function showChanges(){                    // every update, with only the newest one open
  setText($('changesV'),`You are playing version ${VERSION}.`);
  $('changesL').innerHTML = readChanges(CHANGELOG).map((c,i)=>
    `<details${i?'':' open'}><summary>Version ${c.version} <span>${c.date}</span></summary><ul>${c.items.map(t=>`<li>${t}</li>`).join('')}</ul></details>`).join('');
}
function showIntro(){
  if(!S.intro&&!$('intro').open)$('intro').showModal();
}

/* ---------- EVERYTHING TOGETHER ---------- */
function buildList(){                      // the rows of the screen you just opened; render fills in the numbers
  $('stores').innerHTML = (TAB_STORES[tab]||[]).map(storeCard).join('')+(tab==='brewing'?hearthCard:'');
  openFold = '';
  if(tab==='smithing'&&S.active&&ACT[S.active].skill.id===tab)smithTab = smithPart(ACT[S.active]);
  const special = {home:()=>'',character:characterList,stock:stockList,upgrades:upgradeList,shop:shopList,expedition:expeditionList,table:tableList,room:roomList,collection:collectionList,garden:gardenList,quests:()=>'<div id="orders"></div><div id="quests"></div>'}[tab];
  $('list').className = special?'':'cards';
  $('list').innerHTML = special?special():(tab==='smithing'?smithSeg():'')+inOrder(skillOf(tab).actions.map(a=>ACT[a.id])).map(actionRow).join('');
  $('pageI').innerHTML = MENU_ICON[tab]();
  const painting = isSkill(tab)&&open(tab);
  $('head').style.cssText = painting?placePicture('skill-'+tab,'linear-gradient(90deg,#140b07 var(--dark-to,4%),#140b0700 var(--clear-from,60%))'):'';
  $('head').style.setProperty('--c',TAB_COLORS[tab]||'var(--gold)');
}
function render(){
  const locked = !open(tab), skill = isSkill(tab);
  if(skill)lastSkill = tab;
  document.body.dataset.tab = tab;
  document.body.dataset.part = skill?'skills':'';
  $('home').hidden = tab!=='home';
  $('screen').hidden = tab==='home';
  noteSeen();
  showReputation();
  showGold();
  showMenu();
  setText($('pageT'),tabName(tab));
  showGoal();
  $('slot').hidden = !locked;
  $('list').hidden = locked;
  $('xpV').hidden = locked||!skill;
  $('moreLocked').hidden = true;
  if(locked)showLocked();
  else if(skill){showSkillLevel(); showPerks(); showActions()}
  else ({home:()=>{showSkills(); showTodo()},shop:showShop,upgrades:showUpgrades,stock:showStock,character:showMe,quests:()=>{showOrders(); showQuests()},expedition:showExpedition,table:showTable,room:showRoom,garden:showGarden,collection:showCollection})[tab]();
  showWood();
  showPot();
  showChips(locked);
  announceQuests();
  showStores();
  showHearth();
  showCurrent();
}
