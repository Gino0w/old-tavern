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
const aName = t=>(/^[aeiou]/.test(t)?'an ':'a ')+t;
const lowerFirst = t=>t[0].toLowerCase()+t.slice(1);

// The small text with the level you need. A check mark means you have it
const label = (text,got)=>`<span class="lvTag">${got?'✓ ':''}${text}</span>`;
const levelLabel = (skill,lvl,text='Level '+lvl)=>label(text,open(skill)&&level(skill)>=lvl);
function itemLabel(k,short){               // on screens with more than one skill, so with the name of the skill
  const from = sourceOf(k);
  return from?levelLabel(from.skill,from.lvl,`${skillOf(from.skill).name}${short?'':' level'} ${from.lvl}`):'';
}
function findLabel(w){                     // what you need for a treasure
  if(w.guest)return '';
  if(w.floor)return label('Cave floor '+w.floor,S.bestFloor>=w.floor);
  const {skill,lvl} = w.action?{skill:ACT[w.action].skill.id,lvl:ACT[w.action].lvl}:w;
  return levelLabel(skill,lvl,`${skillOf(skill).name} level ${lvl}`);
}

/* ---------- MENU ---------- */
let tab = 'home';                    // the screen you are looking at
const TAB_NAMES = {home:'Tavern',character:'Character',stock:'Stock',quests:'Quests',shop:'Shop',table:'Your table',room:'Furniture',garden:'Garden',collection:'Collection',expedition:'Expedition'};     // screens that are not a skill
const TAB_COLORS = {
  home:'#f0cfa4', character:'#e9a58c', stock:'#d9a877',
  chopping:'#d2965f', foraging:'#93c265', fishing:'#5fb4dc', mining:'#93b4d0',
  brewing:'#f0aa3e', smithing:'#ee7a55', cooking:'#e08fa5', combat:'#e2737a', magic:'#a49cf5',
  quests:'#e3c9a2', shop:'#ffd27a', table:'#e8b07a', room:'#d98f6a', garden:'#a9cf6a', collection:'#8fc7c0', expedition:'#b79ad6'
};
const MENU = [
  ['Tavern',['home','character','shop','quests','garden','table','room','collection','stock']],
  ['Skills',['chopping','foraging','fishing','mining','brewing','cooking','smithing','combat','magic']],
  ['Cave',['expedition']]
];
const TAB_NEEDS = {table:()=>open('brewing'),collection:()=>open('foraging'),garden:()=>gardenOpen(),room:()=>roomOpen()};     // these only show up in the menu when this is true
const tabName = id=>TAB_NAMES[id]||skillOf(id).name;
const skillName = id=>skillOf(id).name.toLowerCase();

const menuButton = id=>`<button data-t="${id}" style="--c:${TAB_COLORS[id]}">${MENU_ICON[id]()}<span>${tabName(id)}</span><small></small>`
  +(TAB_NAMES[id]?'':'<div class="bar"><i></i></div>')+'</button>';

function menuStatus(id){
  if(!open(id))return 'locked';
  if(id==='quests')return questStatus();
  if(id==='home'||id==='character')return '';
  if(id==='stock'){
    const n = Object.keys(STORES).filter(s=>s!=='basin'&&s!=='rack'&&storeFull(s)).length;
    return n?n+' full':'';
  }
  if(id==='shop')return '';
  if(id==='table'){
    const n = Object.keys(S.treat).filter(t=>S.treatLeft[t]>0).length;
    return n?n+' active':'';
  }
  if(id==='room')return `${Object.keys(S.room).length} of ${Object.keys(SPOTS).length}`;
  if(id==='garden')return plotsReady()?plotsReady()+' ready':S.garden.some(p=>p.crop)?'growing':'empty';
  if(id==='collection')return `${Object.keys(S.finds).length} of ${Object.keys(FINDS).length}`;
  if(id==='expedition')return S.run?'floor '+S.run.floor:waitingTotal()?waitingTotal()+' waiting':'';
  return ''+level(id);
}
let menuLook = '';                         // the look that is in the menu now
function showMenu(){
  const head = meHead(S.me);
  if(head!==menuLook){
    document.querySelector('#tabs [data-t=character] svg').outerHTML = head;
    menuLook = head;
  }
  all('#tabs button').forEach(b=>{
    const id = b.dataset.t, bar = b.querySelector('i');
    b.hidden = tooEarly(id)||!!TAB_NEEDS[id]&&!TAB_NEEDS[id]();
    if(id===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    b.classList.toggle('locked',!open(id));
    b.classList.toggle('busy',id==='expedition'?!!S.run:!!S.active&&ACT[S.active].skill.id===id);
    b.classList.toggle('ready',isReady(id));
    setText(b.querySelector('small'),menuStatus(id));
    if(bar)bar.style.width = levelWidth(S.xp[id]||0,level(id));
  });
  $('burger').classList.toggle('dot',!!document.querySelector('#tabs .ready:not([hidden])'));
  all('#tabs h2').forEach((h,i)=>h.hidden = MENU[i][1].every(tooEarly));
}
// A new player only sees what is open, and the next thing that opens
const tooEarly = id=>!!UNLOCKS[id]&&!open(id)&&id!==nextUnlock();
const isReady = id=>id==='quests'?openQuests().some(questDone)||S.orders.some(orderDone):id==='garden'?plotsReady()>0:id==='character'?open('combat')&&heroPoints()>0:false;

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
$('tabs').innerHTML = MENU.map(([title,ids])=>`<h2>${title}</h2>`+ids.map(menuButton).join('')).join('');
$('introP').innerHTML = icon('firewood')+icon('berries')+icon('kettle');

/* ---------- NEXT GOAL, ABOVE THE SCREEN ---------- */
function goalText(){
  const next = nextUnlock(), {kettle,glass,axe,barrel,oldPan} = SHOP;
  if(open('brewing')&&!currentTool('kettle'))return `You have no kettle. Buy one in the shop for ${kettle.price} gold.`;
  if(open('brewing')&&!currentTool('bucket'))return `Buy a small bucket in the shop for ${SHOP.smallBucket.price} gold, so you can fetch water for your beer.`;
  if(open('brewing')&&S.dirty&&!S.items.water)return 'Your glasses are dirty and the basin is empty. Fetch water under Brewing.';
  if(open('brewing')&&!S.glasses)return `Buy glasses in the shop for ${glass.price} gold each, or nobody can drink.`;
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
  const full = Object.keys(STORES).find(s=>s!=='basin'&&s!=='rack'&&storeFull(s)&&nextSize(s)&&S.gold>=nextSize(s).cost);
  if(full&&open('brewing'))return `Your ${STORES[full].name.toLowerCase()} is full. You have enough gold for a bigger one.`;
  if(open('smithing')&&!S.stats.tools&&(S.items.ironBar||0)<2)return currentTool('pickaxe')
    ?'Next goal: mine coal and iron ore in the cave and smelt 2 iron bars for a better pan.'
    :'Buy an old pickaxe in the shop so you can mine.';
  if(next==='mining'&&level('chopping')>=5&&!currentTool('axe'))return `Next goal: buy an old axe in the shop for ${axe.price} gold, so you can chop real trees.`;
  if(open('fishing')&&!currentTool('rod')&&S.gold>=SHOP.rod.price)return `You can fish in the pond. Buy an old fishing rod in the shop for ${SHOP.rod.price} gold.`;
  if(next)return 'Next goal: '+lowerFirst(UNLOCKS[next].text);
  if(open('expedition')&&!S.stats.parties&&!S.run&&heroKnown('drifter'))return waitingTotal()||S.party.length
    ?'An adventurer is waiting at the bar. Pay the wage under Expedition and send out your first party.'
    :'Next goal: sell berry beer. Adventurers like it, and one of them will stay for your expedition.';
  if(open('combat')&&!fightsWon()&&S.active!=='caveRats')return 'You can fight monsters yourself now. Pick one under Combat.';
  if(open('magic')&&!spellsCast()&&S.active!=='spark')return 'You can read the old book now. Try your first spell under Magic.';
  if(!S.barrel&&level('brewing')>=12)return `Next goal: buy an old barrel in the shop for ${barrel.price} gold, so you can make wine.`;
  const plan = plansOpen()&&plansOnSale()[0];
  if(plan&&S.gold>=plan.cost)return `You have enough gold for a big plan: ${lowerFirst(plan.name)}. Look in the shop, under Big plans.`;
  const hero = nextHero();
  if(hero)return `Next goal: reputation ${hero.reputation}, so a ${hero.name.toLowerCase()} comes by. All your xp counts.`;
  const store = Object.keys(STORES).filter(s=>!['hides','essence','weapons'].includes(s)&&nextSize(s)).sort((a,b)=>S.store[a]-S.store[b])[0];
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
  if(/bigger|is full/.test(t))return 'stock';
  if(/shop|gold for/.test(t)&&open('shop'))return 'shop';
  return null;
}
function showGoal(){
  const t = goalText(), to = goalTab(t);
  setText($('goal'),t);
  $('goalBox').hidden = !t;
  $('goalGo').hidden = !to||to===tab;
  $('goalGo').dataset.t = to||'';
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
  if(ev.lastSold){
    const k = ev.lastSold, name = ITEMS[k].name.toLowerCase();
    log(`${ITEMS[k].adventurerPrice?`An adventurer buys ${aName(name)}`:`A guest buys ${name}`} for ${paidFor(k)} gold.`);
    if(!document.hidden)guestWalks(k);
  }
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
  if(ev.rubbish)log(ev.rubbish.text);
  if(ev.better.length<4)for(const k of ev.better){
    const t = `You made ${aName(ITEMS[k].name.toLowerCase())}`;
    log(t+'!'); if(ITEMS[k].quality==='Master')toast('★ '+t);
  }
  if(ev.doubled&&S.active&&!document.hidden)showDouble();
  if(ev.run){log(`Your party ${runText(ev.run)}.`); if(ev.run.lost&&ev.run.place)news('Nobody is standing',`Your party ${runText(ev.run)}. You keep what you wear, what you learned and your legend trail.`,MENU_ICON.expedition(),'Back to the tavern')}
  if(ev.stopped)message = `Stopped: ${ev.stopped}.`;
}

// A hidden browser tab only runs about once a minute: add those pieces up, so you get one report when you return
let away = null;
function addAway(ev,sec){
  const capped = sec>=maxOffline();
  if(!away){away = {ev,sec,capped}; return}
  const t = away.ev;
  away.sec += sec;
  away.capped = away.capped||capped;
  for(const part of ['made','arrived'])for(const k in ev[part])t[part][k] = (t[part][k]||0)+ev[part][k];
  for(const k of ['fightGold','sold','gold','doubled','kept','treats','grown','pot','extra','extraGold','practised'])t[k] += ev[k];
  for(const k of ['perks','finds','orders','better','gear'])t[k].push(...ev[k]);
  Object.assign(t.levels,ev.levels);
  Object.assign(t.stars,ev.stars);
  for(const k of ['charLevel','heroLevel','run','stopped'])t[k] = ev[k]||t[k];
}
function welcomeBack({ev,sec,capped}){
  const r = [];
  for(const k in ev.made)r.push(`${fmt(ev.made[k])}× ${(ITEMS[k]||GEAR[k]).name.toLowerCase()} gained`);
  for(const k of new Set(ev.better.filter(k=>ITEMS[k].quality==='Master')))r.push(`You made ${aName(ITEMS[k].name.toLowerCase())}!`);
  if(ev.sold)r.push(`${fmt(ev.sold)} guests served: ${fmt(ev.gold)} gold earned`);
  if(ev.fightGold)r.push(`You won ${fmt(ev.fightGold)} gold in fights`);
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
  if(ev.practised)r.push(`Your store was full ${fmt(ev.practised)}×, so you ${planOf('extra')?"learned a little less":'only practised for a little xp'}`);
  if(ev.stopped)r.push(`Stopped: ${ev.stopped}`);
  if(!r.length)r.push('Nothing happened. Start an action before you leave.');
  r.unshift(`You were away for ${timeText(Math.floor(sec/60))}${capped?` (${maxOffline()/3600} hours is the maximum)`:''}.${capped&&PLANS.some(p=>p.offline*3600>maxOffline())?' A big plan in the shop makes that longer.':''}`);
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
  $('stores').innerHTML = (TAB_STORES[tab]||[]).map(storeCard).join('');
  const special = {home:()=>'',character:characterList,stock:()=>'',shop:shopList,expedition:expeditionList,table:tableList,room:roomList,collection:()=>'<div id="finds"></div>',garden:gardenList,quests:()=>'<div id="orders"></div><div id="quests"></div>'}[tab];
  $('list').innerHTML = special?special():skillOf(tab).actions.map(actionRow).join('');
}
function render(){
  const locked = !open(tab);
  document.body.dataset.tab = tab;
  $('home').hidden = tab!=='home';
  $('stockPage').hidden = tab!=='stock';
  $('screen').hidden = tab==='home'||tab==='stock';
  showCharacter();
  showGold();
  showMenu();
  setText($('pageT'),tabName(tab));
  showGoal();
  $('slot').hidden = !locked;
  $('stores').hidden = locked;
  $('list').hidden = locked;
  $('xpV').hidden = locked||!!TAB_NAMES[tab];
  if(locked)showLocked();
  else if(tab==='shop')showShop();
  else if(tab==='character')showMe();
  else if(tab==='quests'){showOrders(); showQuests()}
  else if(tab==='expedition')showExpedition();
  else if(tab==='table')showTable();
  else if(tab==='room')showRoom();
  else if(tab==='garden')showGarden();
  else if(tab==='collection')showCollection();
  $('perks').hidden = locked||!!TAB_NAMES[tab]||level(tab)<PERKS_FROM;
  if(!TAB_NAMES[tab]){showSkillLevel(); showPerks(); showActions()}
  showWood();
  showPot();
  announceQuests();
  showStock();
  showStores();
  showEquipment();
  showDrawing();
  showCurrent();
}
