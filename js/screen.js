/* SCREEN: everything you see. Reads the game (S) and shows it. */

/* ---------- HELPERS ---------- */
const $ = i=>document.getElementById(i);
const all = q=>document.querySelectorAll(q);
const fmt = n=>n.toLocaleString('en-GB');
const setText = (el,t)=>{if(el.textContent!==t)el.textContent = t};          // only touch the page when something changed
const setHtml = (el,h)=>{if(el.dataset.h!==h){el.innerHTML = h; el.dataset.h = h}};
const percent = (n,max)=>Math.min(100,n/max*100)+'%';
const levelWidth = (x,l,factor=1)=>{       // how full an xp bar is
  if(l>=MAX_LEVEL)return '100%';
  const from = xpFor(l)*factor, to = xpFor(l+1)*factor;
  return percent(x-from,to-from);
};
const timeText = m=>m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`;
const lowerFirst = t=>t[0].toLowerCase()+t.slice(1);

/* ---------- MENU ---------- */
let tab = 'home';                    // the screen you are looking at
const TAB_NAMES = {home:'Tavern',stock:'Stock',quests:'Quests',shop:'Shop',expedition:'Expedition'};     // screens that are not a skill
const TAB_COLORS = {
  home:'#f0cfa4', stock:'#d9a877',
  chopping:'#d2965f', foraging:'#93c265', mining:'#93b4d0',
  brewing:'#f0aa3e', smithing:'#ee7a55', cooking:'#e08fa5',
  quests:'#e3c9a2', shop:'#ffd27a', expedition:'#b79ad6'
};
const MENU = [
  ['Tavern',['home','shop','quests','stock']],
  ['Skills',['chopping','foraging','mining','brewing','cooking','smithing']],
  ['Cave',['expedition']]
];
const tabName = id=>TAB_NAMES[id]||SKILLS.find(s=>s.id===id).name;
const skillName = id=>SKILLS.find(s=>s.id===id).name.toLowerCase();

const menuButton = id=>`<button data-t="${id}" style="--c:${TAB_COLORS[id]}">${MENU_ICON[id]()}<span>${tabName(id)}</span><small></small>`
  +(TAB_NAMES[id]?'':'<div class="bar"><i></i></div>')+'</button>';

function menuStatus(id){
  if(!open(id))return 'locked';
  if(id==='quests')return questStatus();
  if(id==='home')return '';
  if(id==='stock'){
    const n = Object.keys(STORES).filter(s=>s!=='basin'&&s!=='rack'&&storeUsed(s)>=storeMax(s)).length;
    return n?n+' full':'';
  }
  if(id==='shop')return '';
  if(id==='expedition')return S.run?'floor '+S.run.floor:'ready';
  return ''+level(id);
}
function showMenu(){
  all('#tabs button').forEach(b=>{
    const id = b.dataset.t, bar = b.querySelector('i');
    if(id===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    b.classList.toggle('locked',!open(id));
    b.classList.toggle('busy',id==='expedition'?!!S.run:!!S.active&&ACT[S.active].skill.id===id);
    b.classList.toggle('ready',id==='quests'&&openQuests().some(questDone));
    setText(b.querySelector('small'),menuStatus(id));
    if(bar)bar.style.width = levelWidth(S.xp[id]||0,level(id));
  });
}

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
const GEAR_ORDER = ['kettle','ironKettle','smallBucket','bigBucket','ironBucket','barrel','glass','oldPan','pan','pickaxe','ironPickaxe','axe','ironAxe'];
const TREES = [[20,300,1.2],[78,292,.95],[128,302,1.3],[176,290,1],[262,294,.85],[690,292,.9],[742,300,1.2],[792,296,1]];   // x, y, size
const WOOD_NAMES = {firewood:'Firewood',birchLogs:'Birch',pineLogs:'Pine',oakLogs:'Oak',walnutLogs:'Walnut',any:'Any'};

$('tabs').innerHTML = MENU.map(([title,ids])=>`<h2>${title}</h2>`+ids.map(menuButton).join('')).join('');
$('trees').innerHTML = TREES.map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${TREE_ART}</g>`).join('');
$('introP').innerHTML = icon('firewood')+icon('berries')+icon('kettle');
$('gear').innerHTML = GEAR_ORDER.map(k=>
  `<div>${icon(k)}<span><b>${k==='glass'?'Glasses':GEAR[k].name}</b><span id="b-${k}"></span></span></div>`).join('');
$('skl').innerHTML = MENU[1][1].map(id=>SKILLS.find(s=>s.id===id)).map(s=>
  `<button class="r" data-open="${s.id}" style="--c:${TAB_COLORS[s.id]}">${MENU_ICON[s.id]()}<b>${s.name}</b><span></span><div class="bar"><i></i></div><small></small></button>`).join('');
const TAB_STORES = {chopping:['wood'],foraging:['pantry'],mining:['forge'],smithing:['forge'],brewing:['basin','cellar'],cooking:['kitchen'],shop:['rack']};
const storeCard = id=>`<div class="store" data-store="${id}"><b>${STORES[id].name}</b><span></span><div class="bar"><i></i></div><p></p><button class="go" data-bigger="${id}"></button></div>`;
$('stock').innerHTML = Object.keys(STORES).map(id=>`<div class="shelf" data-shelf="${id}">${storeCard(id)}<div class="stock">`
  +(id==='basin'||id==='rack'?'':STORES[id].items.map(k=>`<div data-k="${k}">${icon(k)}<b></b>${ITEMS[k].name}</div>`).join(''))+'</div></div>').join('');
$('wood').innerHTML = '<b>Wood to use</b>'+Object.entries(WOOD_NAMES).map(([k,n])=>
  `<button data-wood="${k}">${icon(k==='any'?'firewood':k)}<span>${n}<small></small></span></button>`).join('');

/* ---------- SKILL SCREEN ---------- */
const actionRow = a=>`<div class="rec" data-a="${a.id}">${a.later?svg(ITEM_ART.bowl('#8a4a35')):icon(Object.keys(a.out)[0])}`
  +`<div><b>${a.name}</b><p></p></div><button class="go" data-go="${a.id}"></button></div>`;

function ingredientsText(a){               // 14/2 = you have 14 and need 2
  const skill = a.skill.id;
  return Object.entries(a.in).map(([k,n])=>{
    const name = k==='wood'&&S.wood[skill]==='any'?'Any wood':ITEMS[k==='wood'?S.wood[skill]:k].name, have = stockOf(k,skill);
    return `<span class="need${have<n?' missing':''}">${name} <b>${fmt(have)}/${n}</b></span>`;
  }).join(' · ');
}
function actionText(a,locked){             // the small lines below the name of an action
  if(a.later)return a.later;
  const out = Object.keys(a.out)[0], n = amountOf(a,out), needs = ingredientsText(a);
  const price = ITEMS[out]&&paidFor(out), chance = doubleChance(a), extra = power('yield',a.skill.id);
  const facts = [`${fmt(duration(a))} sec`,`${xpOf(a)} xp`];
  if(n>1||!needs)facts.unshift(n+'×');
  if(price)facts.push(price+' gold');
  const rows = [facts.join(' · ')];
  if(needs)rows.unshift(needs);
  if(GEAR[out])rows.push(GEAR[out].text);
  if(chance&&!locked)rows.push(`<span class="dbl">${chance}% chance of double</span>`);
  if(extra&&!locked)rows.push(`<span class="dbl">+${extra*100}% from your power-up</span>`);
  return rows.join('<br>');
}
function actionButton(a){
  if(a.later)return 'Later';
  if(level(a.skill.id)<a.lvl)return 'Level '+a.lvl;
  if(missingTool(a))return 'Need '+a.requires;
  if(alreadyHave(a))return 'Owned';
  if(isFull(a))return 'Full';
  return S.active===a.id?'Active':'Start';
}
function showActions(){
  all('#list [data-a]').forEach(row=>{
    const a = ACT[row.dataset.a], b = row.querySelector('button'), locked = !!a.later||level(a.skill.id)<a.lvl;
    row.classList.toggle('lock',locked);
    setHtml(row.querySelector('p'),actionText(a,locked));
    setText(b,actionButton(a));
    b.disabled = locked||S.active===a.id||!canMake(a);
  });
}
function showSkillLevel(){
  const l = level(tab), x = S.xp[tab]||0;
  setText($('xpL'),'Level '+l);
  setText($('xpR'),l<MAX_LEVEL?`${fmt(Math.max(0,xpFor(l+1)-x))} xp to level ${l+1}`:'Highest level');
  $('xpB').style.width = levelWidth(x,l);
  $('xpB').style.setProperty('--c',TAB_COLORS[tab]);
}
const nextSize = s=>sizesOf(s)[S.store[s]+1];
function storeNote(s,used){                // the small line in the card of a store
  if(s==='rack')return '';
  if(s!=='basin')return used>=storeMax(s)?'Full. Use or sell something, or make it bigger.':'';
  if(S.dirty&&!used)return `${S.dirty===1?'1 glass is':fmt(S.dirty)+' glasses are'} dirty. Fetch water, or nobody can drink.`;
  return '';
}
function showStores(){                     // on the screen of a skill, and in the stock
  all('[data-store]').forEach(card=>{
    const s = card.dataset.store, used = storeUsed(s), max = storeMax(s), next = nextSize(s), b = card.querySelector('button'), p = card.querySelector('p');
    setText(card.querySelector('span'),`${fmt(used)} of ${fmt(max)}`);
    card.querySelector('i').style.width = percent(used,max);
    card.classList.toggle('full',used>=max);
    setText(p,storeNote(s,used));
    p.hidden = !p.textContent;
    b.hidden = !open('shop');
    setHtml(b,next?`Room for ${fmt(next.max)}<small>${fmt(next.cost)} gold</small>`:'Biggest size');
    b.disabled = !next||S.gold<next.cost;
  });
}
function showWood(){
  $('wood').hidden = !open(tab)||!WOOD_SKILLS.includes(tab);
  if($('wood').hidden)return;
  all('[data-wood]').forEach(b=>{
    const k = b.dataset.wood, on = S.wood[tab]===k;
    const n = (k==='any'?WOODS:[k]).reduce((sum,h)=>sum+(S.items[h]||0),0);
    const source = Object.values(ACT).find(a=>a.out[k]);
    b.setAttribute('aria-pressed',on);
    setText(b.querySelector('small'),fmt(n));
    b.hidden = !on&&!n&&!!source&&level('chopping')<source.lvl;              // hide logs you cannot chop yet
  });
}
function showLocked(){                     // a place that is not open yet
  const e = UNLOCKS[tab], first = nextUnlock(), n = Math.min(e.progress(),e.max);
  const firstName = {shop:'the shop',expedition:'the expedition'}[first]||skillName(first);
  setText($('slotT'),e.title);
  setText($('slotP'),first===tab?e.text:`Unlock ${firstName} first. Then: ${lowerFirst(e.text)}`);
  setText($('slotN'),e.unit==='level'?`Level ${n} of ${e.max}`:`${n} of ${e.max} ${e.unit}`);
  $('slotB').style.width = percent(n,e.max);
}

/* ---------- QUEST SCREEN ---------- */
const announced = new Set();               // quests that were already mentioned in the log
function questStatus(){
  const n = openQuests().filter(questDone).length;
  return n?`${n} done`:`${Object.keys(S.claimed).length} of ${QUESTS.length}`;
}
const questCard = q=>`<div class="slot" data-quest="${q.id}"><h2>${q.name}</h2><p>${q.text}</p><div class="bar"><i></i></div>`
  +`<p class="count"></p><p class="dbl">Power-up: ${q.reward}</p><button class="go" data-claim="${q.id}">Collect power-up</button></div>`;
const questRow = (q,style)=>`<li data-all="${q.id}" class="${style}"><span><b>${q.name}</b>${q.text}</span>`
  +`<span class="dbl">${q.reward}</span><span class="state"></span></li>`;

function questState(q,isOpen){
  if(S.claimed[q.id])return '✓ Collected';
  if(questDone(q))return isOpen?'Ready to collect':'Done, opens later';
  return `${fmt(q.progress())} of ${fmt(q.max)}`;
}
function showQuests(){
  const now = openQuests(), el = $('quests');
  const key = 'claimed:'+QUESTS.filter(q=>S.claimed[q.id]).map(q=>q.id);
  if(el.dataset.key!==key){                // only rebuild when you collected something
    el.dataset.key = key;
    el.innerHTML = (now.map(questCard).join('')||'<p class="wide">You have finished every quest. The whole village talks about you.</p>')
      +'<h2 class="wide">All quests</h2><ol class="wide all">'
      +QUESTS.map(q=>questRow(q,S.claimed[q.id]?'got':now.includes(q)?'':'later')).join('')+'</ol>';
  }
  QUESTS.forEach(q=>setText(el.querySelector(`[data-all=${q.id}] .state`),questState(q,now.includes(q))));
  now.forEach(q=>{
    const card = el.querySelector(`[data-quest=${q.id}]`), n = Math.min(q.progress(),q.max);
    card.querySelector('i').style.width = percent(n,q.max);
    setText(card.querySelector('.count'),`${fmt(n)} of ${fmt(q.max)}`);
    card.querySelector('button').hidden = !questDone(q);
  });
}
function announceQuests(){
  for(const q of openQuests())if(questDone(q)&&!announced.has(q.id)){
    announced.add(q.id);
    log(`Quest finished: ${q.name}!`);
  }
}

/* ---------- EXPEDITION SCREEN ---------- */
const lootText = l=>[[l.gold,'gold'],[l.coal,'coal'],[l.ironOre,'iron ore']]
  .filter(([n])=>n).map(([n,name])=>`${fmt(n)} ${name}`).join(', ')||'nothing yet';
const floorsText = n=>`${n} floor${n===1?'':'s'}`;
const runText = r=>r.floors?`cleared ${floorsText(r.floors)} and brought back ${lootText(r.loot)}`:'fled from the first floor with nothing';
const drinkName = k=>ITEMS[HEROES[k].drink].name.toLowerCase();

const heroRow = ([k,h])=>`<div class="rec" data-hero="${k}">${heroIcon(k)}<div><b>${h.name}</b><p></p></div>`
  +`<button class="go sell" data-invite="${k}">Invite<small></small></button></div>`;
const expeditionList = ()=>'<div class="slot" id="crew"></div><h2>Guests at the bar</h2>'+Object.entries(HEROES).map(heroRow).join('');

function runHtml(r){                       // while a party is in the cave
  const max = partyStat(r.party,'health');
  const monster = isBoss(r.floor)?'the cave troll':MONSTERS[r.floor%MONSTERS.length].toLowerCase();
  return `<h2>Floor ${r.floor}: ${monster}</h2>`
    +`<div class="crew${r.party.length>3?' four':''}">${r.party.map(k=>`<div>${heroIcon(k)}${HEROES[k].name}</div>`).join('')}</div>`
    +`<p>Health ${fmt(r.health)} of ${max}</p><div class="bar"><i style="width:${r.health/max*100}%;background:#7fae62"></i></div>`
    +'<p>Next floor</p><div class="bar"><i id="floorB"></i></div>'
    +`<p>You paid ${fmt(r.paid)} gold. Found so far: ${lootText(r.loot)}. They flee when their health runs out, and you keep the loot.</p>`;
}
function partyHtml(party){                 // while you put a party together
  const seats = Array.from({length:partySize()},(_,i)=>party[i]
    ?`<button data-remove="${i}">${heroIcon(party[i])}${HEROES[party[i]].name}<small>Send away</small></button>`
    :'<div class="free">Free seat</div>').join('');
  const info = party.length
    ?`Power ${partyStat(party,'power')} · health ${partyStat(party,'health')} · wages ${fmt(partyWage(party))} gold`
    :'Give a guest below a drink and a wage to invite them.';
  const last = S.lastRun;
  return `<h2>Your party</h2><div class="crew${partySize()>3?' four':''}">${seats}</div><p>${info}</p>`
    +`<button class="go" data-send ${party.length?'':'disabled'}>Send them into the cave</button>`
    +(last?`<p>Last expedition: your party ${runText(last)}. You paid ${fmt(last.paid)} gold.${last.record?' A new record!':''}</p>`:'')
    +(S.bestFloor?`<p>Record: ${floorsText(S.bestFloor)}</p>`:'');
}
function showExpedition(){
  setHtml($('crew'),S.run?runHtml(S.run):partyHtml(S.party));
  all('[data-hero]').forEach(row=>{
    const k = row.dataset.hero, h = HEROES[k], known = heroKnown(k), drinks = S.items[h.drink]||0, b = row.querySelector('button');
    row.classList.toggle('lock',!known);
    setText(row.querySelector('p'),known
      ?`${h.text} Power ${heroStat(k,'power')} · health ${heroStat(k,'health')} · wants 1 ${drinkName(k)} (${fmt(drinks)} in stock)`
      :`Comes by at reputation ${h.reputation}. Drinks ${drinkName(k)}.`);
    setText(b.lastChild,known?`${fmt(h.wage)} gold`:'Not here yet');
    b.disabled = !known||!drinks||S.gold<h.wage||!!S.run||S.party.length>=partySize();
  });
}

/* ---------- SHOP SCREEN ---------- */
const BUY_AMOUNTS = [1,5,10], SELL_AMOUNTS = [1,5,10,50,100,0];              // 0 = all
let buyQty = 1, sellQty = 1;
const buyRow = ([k,w])=>`<div class="rec" data-w="${k}">${icon(k)}<div><b>${w.name}</b><p>${w.text}<br><span></span></p></div>`
  +`<button class="go sell" data-buy="${k}"><span></span><small></small></button></div>`;
const sellRow = k=>`<div class="rec" data-v="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b><p></p></div>`
  +`<button class="go sell" data-sell="${k}">Sell<small></small></button></div>`;
const shopList = ()=>'<h2>Buy</h2><div class="qty three" role="group" aria-label="Amount to buy at once">'
  +BUY_AMOUNTS.map(n=>`<button data-buyqty="${n}">${n}</button>`).join('')+'</div>'
  +Object.entries(SHOP).map(buyRow).join('')
  +'<h2>Sell</h2><div class="qty" role="group" aria-label="Amount to sell at once">'
  +SELL_AMOUNTS.map(n=>`<button data-sellqty="${n}">${n||'All'}</button>`).join('')+'</div>'
  +'<p id="noSell">Nothing to sell yet.</p>'
  +Object.keys(ITEMS).filter(k=>ITEMS[k].sellPrice).map(sellRow).join('');

const roomForGlasses = ()=>Math.max(0,storeMax('rack')-S.glasses);
const buyAmount = k=>isTool(k)?1:Math.min(buyQty,roomForGlasses()||1);       // never more than fits in the rack
function showShop(){
  all('[data-w]').forEach(row=>{
    const k = row.dataset.w, once = isTool(k), qty = buyAmount(k), price = SHOP[k].price*qty, b = row.querySelector('button');
    row.hidden = !open(SHOP[k].unlock)||(once&&hasTool(k)&&!owned(k));
    setText(row.querySelector('p span'),once?'You only need one.':`${fmt(owned(k))} owned`);
    setText(b.firstChild,once?owned(k)?'Owned':'Buy':roomForGlasses()?`Buy ${qty}`:'Rack full');
    setText(b.lastChild,fmt(price)+' gold');
    b.disabled = S.gold<price||(once?hasTool(k):!roomForGlasses());
  });
  all('[data-v]').forEach(row=>{
    const k = row.dataset.v, have = S.items[k]||0, n = sellQty||have, b = row.querySelector('button');
    row.hidden = !S.seen[k];
    setText(row.querySelector('p'),`${fmt(have)} in stock · ${ITEMS[k].sellPrice} gold each`);
    setText(b.lastChild,n?`${fmt(n)}× · ${fmt(n*ITEMS[k].sellPrice)} gold`:'none');
    b.disabled = !have||have<n;
  });
  $('noSell').hidden = Object.keys(S.seen).some(k=>ITEMS[k].sellPrice);
  all('[data-buyqty]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.buyqty===buyQty));
  all('[data-sellqty]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sellqty===sellQty));
}

/* ---------- NEXT GOAL, ABOVE THE SCREEN ---------- */
function goalText(){
  const next = nextUnlock(), {kettle,glass,axe,barrel,oldPan} = SHOP;
  if(open('brewing')&&!currentTool('kettle'))return `You have no kettle. Buy one in the shop for ${kettle.price} gold.`;
  if(open('brewing')&&!currentTool('bucket'))return `Buy a small bucket in the shop for ${SHOP.smallBucket.price} gold, so you can fetch water for your beer.`;
  if(open('brewing')&&S.dirty&&!S.items.water)return 'Your glasses are dirty and the basin is empty. Fetch water under Brewing.';
  if(open('brewing')&&!S.glasses)return `Buy glasses in the shop for ${glass.price} gold each, or nobody can drink.`;
  const done = openQuests().find(questDone);
  if(done)return `Quest finished: ${done.name}. Collect your power-up under Quests.`;
  if(next==='brewing')return S.gold<kettle.price
    ?`Next goal: sell wood and berries in the shop and save ${kettle.price} gold for an old kettle.`
    :'You have enough gold! Buy the old kettle in the shop.';
  if(next==='cooking')return S.gold<oldPan.price
    ?`Next goal: save ${oldPan.price} gold for an old pan, so you can cook.`
    :'You have enough gold! Buy the old pan in the shop and start cooking.';
  const full = Object.keys(STORES).find(s=>s!=='basin'&&s!=='rack'&&storeUsed(s)>=storeMax(s)&&nextSize(s)&&S.gold>=nextSize(s).cost);
  if(full&&open('brewing'))return `Your ${STORES[full].name.toLowerCase()} is full. You have enough gold for a bigger one.`;
  if(open('smithing')&&!S.stats.tools&&(S.items.ironBar||0)<2)return currentTool('pickaxe')
    ?'Next goal: mine coal and iron ore in the cave and smelt 2 iron bars for a better pan.'
    :'Buy an old pickaxe in the shop so you can mine.';
  if(next==='mining'&&level('chopping')>=5&&!currentTool('axe'))return `Next goal: buy an old axe in the shop for ${axe.price} gold, so you can chop real trees.`;
  if(next)return 'Next goal: '+lowerFirst(UNLOCKS[next].text);
  if(!S.barrel&&level('brewing')>=12)return `Next goal: an old barrel for ${barrel.price} gold, to make wine.`;
  const hero = nextHero();
  if(hero)return `Next goal: reputation ${hero.reputation}, so a ${hero.name.toLowerCase()} comes by. All your xp counts.`;
  const store = Object.keys(STORES).filter(nextSize).sort((a,b)=>S.store[a]-S.store[b])[0];
  return store?`Next goal: save ${fmt(nextSize(store).cost)} gold for a bigger ${STORES[store].name.toLowerCase()}.`:'';
}

/* ---------- RIGHT SIDE: REPUTATION, STOCK AND EQUIPMENT ---------- */
const nextHero = ()=>Object.values(HEROES).find(h=>h.reputation>characterLevel());

function reputationText(x,l){              // how far it is to the next reputation
  if(l>=MAX_LEVEL)return 'This is the highest reputation.';
  const left = xpFor(l+1)*CHARACTER_FACTOR-x, text = `${fmt(Math.max(0,left))} xp to reputation ${l+1}.`;
  if(!S.active)return text;
  const a = ACT[S.active], perHour = xpOf(a)/duration(a)*3600;
  return text+` You now earn ${fmt(Math.round(perHour))} xp per hour: about ${timeText(Math.ceil(left/perHour*60))} to go.`;
}
function showCharacter(){
  const x = totalXp(), l = characterLevel(), hero = open('expedition')&&nextHero();
  setText($('lvl'),'Reputation '+l);
  $('lvl').setAttribute('aria-label',`Reputation ${l}, view your progress`);
  setText($('kL'),''+l);
  setText($('kX'),`${fmt(x)} xp total`);
  $('kB').style.width = levelWidth(x,l,CHARACTER_FACTOR);
  setText($('kG'),`A guest comes by every ${+guestSec(l).toFixed(1)} seconds.`
    +(hero?` At ${hero.reputation} a ${hero.name.toLowerCase()} visits you.`:''));
  setText($('kN'),reputationText(x,l));
  let sum = 0;
  all('#skl .r').forEach(row=>{            // how far you are with every skill
    const id = row.dataset.open, xp = S.xp[id]||0, n = level(id), isOpen = open(id), busy = S.active&&ACT[S.active].skill.id===id;
    if(isOpen)sum += n;
    row.classList.toggle('locked',!isOpen);
    row.classList.toggle('busy',!!busy);
    setText(row.querySelector('span'),isOpen?'Level '+n:'Locked');
    setText(row.querySelector('small'),!isOpen?UNLOCKS[id].text
      :(busy?'Busy now. ':'')+(n<MAX_LEVEL?`${fmt(Math.max(0,xpFor(n+1)-xp))} xp to level ${n+1}`:'Highest level'));
    row.querySelector('i').style.width = isOpen?levelWidth(xp,n):'0';
  });
  setText($('skT'),`${fmt(sum)} levels in total`);
}
function showStock(){
  all('#stock [data-k]').forEach(d=>{
    const k = d.dataset.k, n = S.items[k]||0;
    if(n)S.seen[k] = true;
    d.hidden = !S.seen[k];
    setText(d.querySelector('b'),fmt(n));
    d.classList.toggle('empty',!n);
  });
  if(open('brewing'))S.seen.water = true;
  all('[data-shelf]').forEach(d=>d.hidden = d.dataset.shelf==='rack'?!S.glasses:!STORES[d.dataset.shelf].items.some(k=>S.seen[k]));
  $('noStock').hidden = Object.keys(S.seen).length>0;
}
function gearStatus(k){
  if(k==='glass')return S.glasses
    ?`${fmt(cleanGlasses())} of ${fmt(S.glasses)} clean${S.dirty?`, ${fmt(S.dirty)} dirty`:''}`
    :'None, buy some in the shop';
  return owned(k)?GEAR[k].text:'None, buy one in the shop';
}
function showEquipment(){
  $('equipment').hidden = !open('shop');
  for(const k of GEAR_ORDER){
    const box = $('b-'+k).closest('div');
    setText($('b-'+k),gearStatus(k));
    const always = k==='glass'||k==='barrel'||(k==='kettle'&&!S.ironKettle);            // visible, but faded when you have none
    box.style.opacity = owned(k)?1:.5;
    box.hidden = !always&&!Object.keys(TOOL_GROUPS).some(g=>currentTool(g)===k);         // only the best one you have
  }
  const cost = HEARTH_COST[S.hearth-1];
  $('hearth').hidden = tab!=='brewing'||!open('brewing');
  setText($('hearthText'),`${S.hearth} ${S.hearth>1?'drinks':'drink'} per brew`);
  setHtml($('hearthBtn'),cost?`${S.hearth+1} per brew<small>${fmt(cost)} gold</small>`:'Biggest size');
  $('hearthBtn').disabled = !cost||S.gold<cost;
}

/* ---------- THE DRAWING AND THE CURRENT ACTION ---------- */
const PLACES = {                           // where you stand, and what the bar says
  forest: {x:222,y:308,text:'In the forest'},
  kettle: {x:540,y:308,text:'At the kettle'},
  well:   {x:372,y:340,text:'At the well'},
  kitchen:{x:480,y:308,text:'In the kitchen'},
  cave:   {x:640,y:310,text:'In the cave'},
  forge:  {x:262,y:312,text:'At the forge'}
};
const BAR = {x:365,y:308};
const GUEST_COLORS = ['#4f7a8a','#7fae62','#8d5aa8','#d3913d','#f0cfa4'];
let message = '';                          // why the last action stopped
let lastActive;

function showDrawing(){
  $('bush').style.display = open('mining')?'none':'';
  $('anvil').style.display = open('smithing')?'':'none';
  const set = (id,store,when)=>setHtml($(id),when?STORE_ART[store](S.store[store]):'');
  set('woodPile','wood',true);
  setHtml($('cellarBays'),bayHtml('cellar',open('brewing'))+bayHtml('pantry',open('foraging'))+bayHtml('rack',open('shop'))+bayHtml('forge',open('mining')));
  set('chimney','kitchen',open('cooking'));
  setHtml($('extras'),TAVERN_EXTRAS.filter(e=>storeUpgrades()>=e.from).map(e=>EXTRA_ART[e.id]).join(''));
  $('well').style.display = $('basin').style.display = open('brewing')?'':'none';
  $('basin').setAttribute('transform',`translate(508 304) scale(${.6+S.store.basin*.08})`);       // grows with every upgrade
  $('pot').style.display = currentTool('kettle')?'':'none';
  $('pot').setAttribute('transform',`translate(590 300) scale(${.8+S.hearth*.22})`);
}
function showCurrent(){
  const a = S.active&&ACT[S.active];
  $('nowB').style.setProperty('--c',a?TAB_COLORS[a.skill.id]:'var(--gold)');
  $('stop').hidden = !a;
  if(lastActive===S.active)return;
  lastActive = S.active;
  if(a)message = '';
  const place = a?PLACES[a.place||a.skill.place]:BAR;
  setText($('nowT'),a?a.name:'You are behind the bar');
  setText($('nowP'),a?place.text:message||'Choose what to do below.');
  $('hero').style.transform = `translate(${place.x}px,${place.y}px)`;
  $('heroIn').setAttribute('class',a?'bob':'');
  $('tool').innerHTML = a?TOOL[a.id]||TOOL[a.skill.id]:'';
}
const svgElement = name=>document.createElementNS('http://www.w3.org/2000/svg',name);
function guestWalks(k){                    // a guest walks in and pays
  const g = svgElement('g'), color = GUEST_COLORS[Math.floor(Math.random()*GUEST_COLORS.length)];
  if($('guests').childElementCount>3)$('guests').firstChild.remove();
  g.innerHTML = `<g class="guest"><g transform="translate(424 314)">${guestArt(color)}</g></g>`
    +`<text class="coin" x="424" y="232" text-anchor="middle" font-size="24" font-weight="800" fill="#fff3df" stroke="#38202f" stroke-width="5" paint-order="stroke">+${paidFor(k)}</text>`;
  $('guests').append(g);
  setTimeout(()=>g.remove(),4400);
}
function showDouble(){                     // "Double!" floats up from where you stand
  const e = svgElement('text'), style = {
    class:'pop', x:PLACES[ACT[S.active].skill.place].x, y:228, 'text-anchor':'middle', 'font-size':24, 'font-weight':800,
    fill:'#ffd27a', stroke:'#38202f', 'stroke-width':5, 'paint-order':'stroke'
  };
  for(const k in style)e.setAttribute(k,style[k]);
  e.textContent = 'Double!';
  $('guests').parentNode.append(e);
  setTimeout(()=>e.remove(),1300);
}

/* ---------- LOG AND POP-UPS ---------- */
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
    log(`${ITEMS[k].adventurerPrice?`An adventurer buys a ${name}`:`A guest buys ${name}`} for ${paidFor(k)} gold.`);
    if(!document.hidden)guestWalks(k);
  }
  if(ev.charLevel)log(`Your reputation is now ${ev.charLevel}!`);
  if(ev.doubled&&S.active&&!document.hidden)showDouble();
  if(ev.run)log(`Your party ${runText(ev.run)}.`);
  if(ev.stopped)message = `Stopped: ${ev.stopped}.`;
}

// A hidden browser tab only runs about once a minute: add those pieces up, so you get one report when you return
let away = null;
function addAway(ev,sec){
  const capped = sec>=MAX_OFFLINE;
  if(!away){away = {ev,sec,capped}; return}
  const t = away.ev;
  away.sec += sec;
  away.capped = away.capped||capped;
  for(const k in ev.made)t.made[k] = (t.made[k]||0)+ev.made[k];
  for(const k of ['sold','gold','doubled'])t[k] += ev[k];
  Object.assign(t.levels,ev.levels);
  for(const k of ['charLevel','run','stopped'])t[k] = ev[k]||t[k];
}
function welcomeBack({ev,sec,capped}){
  const r = [];
  for(const k in ev.made)r.push(`${fmt(ev.made[k])}× ${(ITEMS[k]||GEAR[k]).name.toLowerCase()} gained`);
  if(ev.sold)r.push(`${fmt(ev.sold)} guests served: ${fmt(ev.gold)} gold earned`);
  for(const id in ev.levels)r.push(`Level ${ev.levels[id]} in ${skillName(id)}`);
  if(ev.charLevel)r.push(`Your reputation is now ${ev.charLevel}`);
  if(ev.doubled)r.push(`${fmt(ev.doubled)}× double yield`);
  if(ev.run)r.push(`Your party ${runText(ev.run)}`);
  if(ev.stopped)r.push(`Stopped: ${ev.stopped}`);
  if(!r.length)r.push('Nothing happened. Start an action before you leave.');
  r.unshift(`You were away for ${timeText(Math.floor(sec/60))}${capped?' (12 hours is the maximum)':''}.`);
  $('backL').innerHTML = r.map(x=>`<li>${x}</li>`).join('');
  if(!$('back').open)$('back').showModal();
}
function showIntro(){
  if(!S.intro&&!$('intro').open)$('intro').showModal();
}

/* ---------- EVERYTHING TOGETHER ---------- */
function buildList(){                      // the rows of the screen you just opened; render fills in the numbers
  $('stores').innerHTML = (TAB_STORES[tab]||[]).map(storeCard).join('');
  const special = {home:()=>'',stock:()=>'',shop:shopList,expedition:expeditionList,quests:()=>'<div id="quests"></div>'}[tab];
  $('list').innerHTML = special?special():SKILLS.find(s=>s.id===tab).actions.map(actionRow).join('');
}
function render(){
  const locked = !open(tab);
  document.body.dataset.tab = tab;
  $('home').hidden = tab!=='home';
  $('stockPage').hidden = tab!=='stock';
  $('screen').hidden = tab==='home'||tab==='stock';
  showCharacter();
  setText($('gold'),fmt(S.gold));
  showMenu();
  setText($('pageT'),tabName(tab));
  setText($('goal'),goalText());
  $('slot').hidden = !locked;
  $('stores').hidden = locked;
  $('list').hidden = locked;
  $('xpV').hidden = locked||!!TAB_NAMES[tab];
  if(locked)showLocked();
  else if(tab==='shop')showShop();
  else if(tab==='quests')showQuests();
  else if(tab==='expedition')showExpedition();
  if(!TAB_NAMES[tab]){showSkillLevel(); showActions()}
  showWood();
  announceQuests();
  showStock();
  showStores();
  showEquipment();
  showDrawing();
  showCurrent();
}
