/* SCREEN: everything you see. Reads the game (S) and shows it. */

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
const lowerFirst = t=>t[0].toLowerCase()+t.slice(1);

/* ---------- MENU ---------- */
let tab = 'home';                    // the screen you are looking at
const TAB_NAMES = {home:'Tavern',stock:'Stock',quests:'Quests',shop:'Shop',table:'Your table',room:'Furniture',garden:'Garden',collection:'Collection',expedition:'Expedition'};     // screens that are not a skill
const TAB_COLORS = {
  home:'#f0cfa4', stock:'#d9a877',
  chopping:'#d2965f', foraging:'#93c265', fishing:'#5fb4dc', mining:'#93b4d0',
  brewing:'#f0aa3e', smithing:'#ee7a55', cooking:'#e08fa5',
  quests:'#e3c9a2', shop:'#ffd27a', table:'#e8b07a', room:'#d98f6a', garden:'#a9cf6a', collection:'#8fc7c0', expedition:'#b79ad6'
};
const MENU = [
  ['Tavern',['home','shop','quests','garden','table','room','collection','stock']],
  ['Skills',['chopping','foraging','fishing','mining','brewing','cooking','smithing']],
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
  if(id==='home')return '';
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
function showMenu(){
  all('#tabs button').forEach(b=>{
    const id = b.dataset.t, bar = b.querySelector('i');
    b.hidden = !!TAB_NEEDS[id]&&!TAB_NEEDS[id]();
    if(id===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    b.classList.toggle('locked',!open(id));
    b.classList.toggle('busy',id==='expedition'?!!S.run:!!S.active&&ACT[S.active].skill.id===id);
    b.classList.toggle('ready',id==='quests'&&(openQuests().some(questDone)||S.orders.some(orderDone))||id==='garden'&&plotsReady()>0);
    setText(b.querySelector('small'),menuStatus(id));
    if(bar)bar.style.width = levelWidth(S.xp[id]||0,level(id));
  });
  $('burger').classList.toggle('dot',!!document.querySelector('#tabs .ready:not([hidden])'));
}

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
const GEAR_ORDER = ['kettle','ironKettle','steelKettle','smallBucket','bigBucket','ironBucket','barrel','glass','oldPan','pan','steelPan','pickaxe','ironPickaxe','steelPickaxe','axe','ironAxe','steelAxe','rod','ironRod','steelRod'];
const TREES = [[20,300,1.2],[78,292,.95],[128,302,1.3],[176,290,1],[262,294,.85],[690,292,.9],[742,300,1.2],[792,296,1]];   // x, y, size
const WOOD_NAMES = {firewood:'Firewood',birchLogs:'Birch',pineLogs:'Pine',oakLogs:'Oak',walnutLogs:'Walnut',chestnutLogs:'Chestnut',yewLogs:'Yew',ancientLogs:'Ancient oak',any:'Any'};

$('tabs').innerHTML = MENU.map(([title,ids])=>`<h2>${title}</h2>`+ids.map(menuButton).join('')).join('');
$('trees').innerHTML = TREES.map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${TREE_ART}</g>`).join('');
$('introP').innerHTML = icon('firewood')+icon('berries')+icon('kettle');
$('gear').innerHTML = GEAR_ORDER.map(k=>
  `<div>${icon(k)}<span><b>${k==='glass'?'Glasses':GEAR[k].name}</b><span id="b-${k}"></span></span></div>`).join('');
$('skl').innerHTML = MENU[1][1].map(skillOf).map(s=>
  `<button class="r" data-open="${s.id}" style="--c:${TAB_COLORS[s.id]}">${MENU_ICON[s.id]()}<b>${s.name}</b><span></span><div class="bar"><i></i></div><small></small></button>`).join('');
const TAB_STORES = {chopping:['wood'],foraging:['pantry'],fishing:['fish'],mining:['forge'],smithing:['forge'],brewing:['basin','cellar'],cooking:['kitchen']};
const storeCard = id=>`<div class="store" data-store="${id}"><b>${STORES[id].name}</b><span></span><div class="bar"><i></i></div><p></p><button class="go" data-bigger="${id}"></button></div>`;
$('stock').innerHTML = Object.keys(STORES).map(id=>`<div class="shelf" data-shelf="${id}">${storeCard(id)}<div class="stock">`
  +(id==='basin'||id==='rack'?'':STORES[id].items.map(k=>`<div data-k="${k}">${icon(k)}<b></b>${ITEMS[k].name}</div>`).join(''))+'</div></div>').join('');
$('wood').innerHTML = '<b>Wood to use</b>'+Object.entries(WOOD_NAMES).map(([k,n])=>
  `<button data-wood="${k}">${icon(k==='any'?'firewood':k)}<span>${n}<small></small></span></button>`).join('');

$('potD').innerHTML = skillOf('cooking').actions.filter(a=>!a.later).map(a=>
  `<button data-pot="${a.id}">${icon(outOf(a))}<span>${a.name}<small></small></span></button>`).join('');

/* ---------- SKILL SCREEN ---------- */
const actionRow = a=>`<div class="rec" data-a="${a.id}">${a.later?svg(ITEM_ART.bowl('#8a4a35')):icon(outOf(a))}`
  +`<div><b>${a.name}</b><p></p></div><button class="go" data-go="${a.id}"></button></div>`;

function ingredientsText(a){               // 14/2 = you have 14 and need 2
  const skill = a.skill.id;
  return Object.entries(ingredients(a)).map(([k,n])=>{
    const name = k==='wood'&&S.wood[skill]==='any'?'Any wood':ITEMS[k==='wood'?S.wood[skill]:k].name, have = stockOf(k,skill);
    return `<span class="need${have<n?' missing':''}">${name} <b>${fmt(have)}/${n}</b></span>`;
  }).join(' · ');
}
function starText(a){                      // how many stars a recipe has, and how far the next one is
  const n = stars(a), next = STARS[n];
  return `<span class="stars" role="img" aria-label="${n} of ${STARS.length} stars">${'★'.repeat(n)}<i>${'★'.repeat(STARS.length-n)}</i></span> `
    +(next?`${fmt(S.done[a.id]||0)} / ${fmt(next)}`:'mastered');
}
function actionText(a,locked){             // the small lines below the name of an action
  if(a.later)return a.later;
  const out = outOf(a), n = amountOf(a,out), needs = ingredientsText(a);
  const price = ITEMS[out]&&paidFor(out), chance = doubleChance(a), extra = power('yield',a.skill.id);
  const facts = [`${fmt(+duration(a).toFixed(1))} sec`,`${xpOf(a)} xp`];
  if(n>1||!needs)facts.unshift(n+'×');
  if(price)facts.push(price+' gold');
  const rows = [facts.join(' · ')];
  if(needs)rows.unshift(needs);
  if(GEAR[out])rows.push(GEAR[out].text);
  if(chance&&!locked)rows.push(`<span class="dbl">${chance}% chance of double</span>`);
  if(a.skill.id==='fishing'&&!locked)rows.push(`${pct(rubbishChance())} chance of rubbish instead`);
  if(extra&&!locked&&gathers(a)&&!a.out.water)rows.push(`<span class="dbl">${pct(extra)} more every time</span>`);
  if(saveChance(a)&&getsStars(a)&&!locked)rows.push(`<span class="dbl">${pct(saveChance(a))} chance to keep your ingredients</span>`);
  if(getsStars(a)&&!locked)rows.push(starText(a));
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
    row.classList.toggle('last',alreadyHave(a));               // tools you have go to the bottom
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
function showPerks(){                      // what this skill gives to the others
  const l = level(tab), next = PERKS[tab].find(p=>l<p[0]), got = PERKS[tab].filter(p=>l>=p[0]).length;
  setHtml($('perkS'),`<b>Perks ${got} of ${PERKS[tab].length}</b>`+(next?` · level ${next[0]}: ${powerText(next[2])}`:' · you have them all'));
  setHtml($('perkL'),PERKS[tab].map(([at,name,p])=>`<li class="${l>=at?'got':''}"><span class="lv">${l>=at?'✓ ':''}Level ${at}</span><span><b>${name}</b>${powerText(p)}</span></li>`).join('')
    +`<li><span>Stars</span><span>Make a recipe ${andList(STARS.map(fmt))} times to earn its stars. Each star makes it ${pct(STAR_SPEED)} faster. ${STAR_SAVE.from} stars give ${pct(STAR_SAVE.chance)} chance ${gathers(skillOf(tab).actions[0])&&tab!=='brewing'?'of double':'to keep the ingredients'}, ${STAR_DOUBLE.from} stars ${pct(STAR_DOUBLE.chance)} chance of double.</span></li>`);
}
const nextSize = s=>sizesOf(s)[S.store[s]+1];
function storeNote(s,used){                // the small line in the card of a store
  if(s==='rack')return '';
  if(s!=='basin')return used<storeMax(s)?'':planOf('extra')&&['wood','pantry','fish','forge'].includes(s)?"Full. The grocer's boy buys what you gather extra.":'Full. Use or sell something, or make it bigger.';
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
    const source = makerOf(k);
    b.setAttribute('aria-pressed',on);
    setText(b.querySelector('small'),fmt(n));
    b.hidden = !on&&!n&&!!source&&level('chopping')<source.lvl;              // hide logs you cannot chop yet
  });
}
const secondsText = s=>{const n = Math.ceil(s); return n<60?`${n} sec`:`${Math.floor(n/60)} min${n%60?` ${n%60} sec`:''}`};
function showPot(){                        // the slow pot, on the cooking screen
  $('potCard').hidden = tab!=='cooking'||!potOpen();
  if($('potCard').hidden)return;
  const a = potAction(), cooks = potCooks(), out = a&&outOf(a);
  setHtml($('potS'),'<b>Slow pot</b> · '+(!a?'choose a dish that cooks by itself':cooks?`${lowerFirst(a.name)}, ${secondsText(S.pot.rest)} to go`:`waiting, ${stopReason(a)}`));
  $('potCard').classList.toggle('waiting',!!a&&!cooks);
  $('potB').style.width = a?Math.max(0,1-S.pot.rest/potTime(a))*100+'%':'0';
  setHtml($('potP'),(a?`${ingredientsText(a)}<br>${amountOf(a,out)}× every ${secondsText(potTime(a))} · ${Math.round(xpOf(a)*POT_XP)} xp<br>${cooks?'':'It goes on by itself when it can. '}Tap the dish again to stop.`
    :`It simmers whatever you are doing, also when you are away. It takes ${POT_SLOW} times as long as cooking it yourself, gives ${pct(POT_XP)} of the xp and uses your own stock.`));
  all('[data-pot]').forEach(b=>{
    const x = ACT[b.dataset.pot];
    b.hidden = level('cooking')<x.lvl;
    b.setAttribute('aria-pressed',S.pot.dish===x.id);
    setText(b.querySelector('small'),secondsText(potTime(x)));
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
  const n = openQuests().filter(questDone).length+S.orders.filter(orderDone).length;
  return n?`${n} done`:`${Object.keys(S.claimed).length} of ${QUESTS.length}`;
}
const questCard = q=>`<div class="slot" data-quest="${q.id}"><h2>${q.name}</h2><p>${q.text}</p><div class="bar"><i></i></div>`
  +`<p class="count"></p><p class="dbl">Power-up: ${rewardText(q)}</p><button class="go" data-claim="${q.id}">Collect power-up</button></div>`;
const questRow = (q,style)=>`<li data-all="${q.id}" class="${style}"><span><b>${q.name}</b>${q.text}</span>`
  +`<span class="dbl">${rewardText(q)}</span><span class="state"></span></li>`;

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
    el.innerHTML = '<h2 class="wide">Your quests</h2>'+(now.map(questCard).join('')||'<p class="wide">You have finished every quest. The whole village talks about you.</p>')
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
/* ---------- ORDERS, ON THE QUEST SCREEN ---------- */
function showOrders(){
  setHtml($('orders'),!ordersOpen()?'':'<h2 class="wide">Orders from the village</h2><p class="hint wide">What you make goes to an order first, before guests can buy it. An order pays double.</p>'+S.orders.map((o,i)=>{
    if(!o.item)return `<div class="slot"><h2>${o.wait?'Nobody yet':'Nobody'}</h2><p>${o.wait?`Somebody comes by in ${timeText(Math.ceil(o.wait/60))}.`:'Learn to make something to sell first.'}</p></div>`;
    const it = ITEMS[o.item], [who,why] = VILLAGERS[o.who], done = orderDone(o), stock = Math.min(S.items[o.item]||0,o.n-o.have);
    return `<div class="slot order">${icon(o.item)}<h2>${it.name}</h2><p>${who} wants ${o.n} ${why}</p><div class="bar"><i style="width:${percent(o.have,o.n)}"></i></div>`
      +`<p class="count">${o.have} of ${o.n}</p><p class="dbl">${fmt(orderGold(o))} gold and ${fmt(orderXp(o))} ${skillName(orderAction(o).skill.id)} xp</p>`
      +(done?`<button class="go" data-paid="${i}">Hand over</button>`
        :`<div class="pair"><button class="plain" data-give="${i}" ${stock?'':'disabled'}>Add ${stock||''} from stock</button><button class="plain" data-skip="${i}">Send away</button></div>`)+'</div>';
  }).join(''));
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
const expeditionList = ()=>'<div class="slot" id="crew"></div><h2>Waiting at the bar</h2><p class="hint">Adventurers come for their favourite drink. Just sell it: every few drinks one of them stays. You do not have to keep any drinks yourself.</p>'+Object.entries(HEROES).map(heroRow).join('');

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
    :'Choose who comes along from the adventurers at the bar. You only pay their wage.';
  const last = S.lastRun;
  return `<h2>Your party</h2><div class="crew${partySize()>3?' four':''}">${seats}</div><p>${info}</p>`
    +`<button class="go" data-send ${party.length?'':'disabled'}>Send them into the cave</button>`
    +(last?`<p>Last expedition: your party ${runText(last)}. You paid ${fmt(last.paid)} gold.${last.record?' A new record!':''}</p>`:'')
    +(S.bestFloor?`<p>Record: ${floorsText(S.bestFloor)}</p>`:'');
}
function showExpedition(){
  setHtml($('crew'),S.run?runHtml(S.run):partyHtml(S.party));
  all('[data-hero]').forEach(row=>{
    const k = row.dataset.hero, h = HEROES[k], known = heroKnown(k), waiting = S.waiting[k]||0, b = row.querySelector('button');
    row.classList.toggle('lock',!known);
    setText(row.querySelector('p'),known
      ?`${h.text} Power ${heroStat(k,'power')} · health ${heroStat(k,'health')} · ${waiting?`${waiting} waiting`:`next one after ${drinksToGo(k)} more ${drinkName(k)} sold`}`
      :`Comes by at reputation ${h.reputation}. Drinks ${drinkName(k)}.`);
    setText(b.lastChild,known?`${fmt(h.wage)} gold`:'Not here yet');
    b.disabled = !known||!waiting||S.gold<h.wage||!!S.run||S.party.length>=partySize();
  });
}

/* ---------- SHOP SCREEN ---------- */
const BUY_AMOUNTS = [1,5,10], SELL_AMOUNTS = [1,5,10,50,100,0];              // 0 = all
let buyQty = 1, sellQty = 1;
const SHOP_TABS = {buy:'Buy',sell:'Sell',plans:'Big plans'};
let shopTab = null;                        // the part of the shop you are looking at. Empty = pick one when you walk in
const buyRow = ([k,w])=>`<div class="rec" data-w="${k}">${icon(k)}<div><b>${w.name}</b><p>${w.text}<br><span></span></p></div>`
  +`<button class="go sell" data-buy="${k}"><span></span><small></small></button></div>`;
const sellRow = k=>`<div class="rec" data-v="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b><p></p></div>`
  +`<button class="go sell" data-sell="${k}">Sell<small></small></button></div>`;
const shopPart = (id,html)=>`<div class="part" data-part="${id}">${html}</div>`;
function shopList(){
  if(!shopTab)shopTab = !currentTool('kettle')&&S.gold<SHOP.kettle.price?'sell':'buy';                 // no money for a kettle yet? Then you come to sell
  return '<div class="shopTabs" role="group" aria-label="Parts of the shop">'
    +Object.entries(SHOP_TABS).map(([id,name])=>`<button data-shoptab="${id}">${name}</button>`).join('')+'</div>'
    +shopPart('buy',storeCard('rack')+'<div class="qty three" role="group" aria-label="Amount to buy at once">'
      +BUY_AMOUNTS.map(n=>`<button data-buyqty="${n}">${n}</button>`).join('')+'</div>'
      +Object.entries(SHOP).map(buyRow).join(''))
    +shopPart('sell','<div class="qty" role="group" aria-label="Amount to sell at once">'
      +SELL_AMOUNTS.map(n=>`<button data-sellqty="${n}">${n||'All'}</button>`).join('')+'</div>'
      +'<p id="noSell">Nothing to sell yet.</p>'
      +Object.keys(ITEMS).filter(k=>ITEMS[k].sellPrice).map(sellRow).join(''))
    +shopPart('plans','<div id="plans"></div>');
}

const roomForGlasses = ()=>Math.max(0,storeMax('rack')-S.glasses);
const buyAmount = k=>isTool(k)?1:Math.min(buyQty,roomForGlasses()||1);       // never more than fits in the rack
function showShop(){
  all('[data-shoptab]').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.shoptab===shopTab);
    b.hidden = b.dataset.shoptab==='plans'&&!plansOpen();
  });
  all('[data-part]').forEach(p=>p.hidden = p.dataset.part!==shopTab);
  showPlans();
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

/* ---------- BIG PLANS, IN THE SHOP ---------- */
const plansOpen = ()=>S.stats.earned>=PLANS[0].cost/3||Object.keys(S.plans).length>0;
function showPlans(){
  const sale = plansOnSale(), done = PLANS.filter(p=>S.plans[p.id]);
  const row = (id,name,text,cost)=>`<div class="rec">${svg(PLAN_ICON)}<div><b>${name}</b><p>${text}</p></div><button class="go sell" data-plan="${id}" data-cost="${cost}">Buy<small>${fmt(cost)} gold</small></button></div>`;
  setHtml($('plans'),'<p class="hint">Things to save your gold for. They help you forever.</p>'
    +sale.map(p=>row(p.id,p.name,`${p.text}<span class="fx">${planText(p)}</span>`,p.cost)).join('')
    +(sale.length?'':row('festival',FESTIVAL.name,`${FESTIVAL.text}<span class="fx">${powerText(FESTIVAL.power)}, every time</span>${S.festivals?`Held ${S.festivals}×, now +${pct(S.festivals*FESTIVAL.power.xp)} xp`:''}`,festivalCost()))
    +(done.length?`<p class="hint">You already have: ${andList(done.map(p=>p.name.toLowerCase()))}.</p>`:''));
  all('[data-plan]').forEach(b=>b.disabled = S.gold<+b.dataset.cost);
}
const PLAN_ICON = '<path fill="#e8cfa4" d="M6 9h40v32H6z"/><path fill="#d3a07f" d="M3 7h6v36H3zM43 7h6v36h-6z"/><path fill="none" stroke="#7a4433" stroke-width="2.500" d="M15 33V22l11-8 11 8v11zM23 33v-8h6v8"/>';

/* ---------- YOUR TABLE ---------- */
const treatRow = k=>`<div class="rec" data-row="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b><p><span class="fx">${powerText(TREATS[k].power)}</span><span class="st"></span></p></div><button class="go" data-treat="${k}"></button></div>`;
const tableList = ()=>`<p class="hint">Pick one drink and one dish for yourself. One lasts ${TREAT_SEC/60} minutes, then you take the next one by yourself. Guests leave ${treatKeep()} of it for you.</p>`
  +[['drink','Your drink'],['dish','Your dish']].map(([t,title])=>`<h2>${title}</h2><p class="hint" data-kind="${t}"></p>`+Object.keys(TREATS).filter(k=>TREATS[k].kind===t).map(treatRow).join('')).join('');
function showTable(){
  all('[data-kind]').forEach(p=>{
    const t = p.dataset.kind, k = S.treat[t];
    setText(p,!k?'Nothing yet.':S.treatLeft[t]>0?`${ITEMS[k].name} is working, ${Math.ceil(S.treatLeft[t]/60)} min left.`:`You are out of ${ITEMS[k].name.toLowerCase()}. Make more and it works again.`);
  });
  all('[data-row]').forEach(row=>{
    const k = row.dataset.row, on = S.treat[TREATS[k].kind]===k, b = row.querySelector('button');
    row.hidden = !on&&!S.seen[k]&&!S.made[k];
    row.classList.toggle('on',on);
    setText(row.querySelector('.st'),`${fmt(S.items[k]||0)} in stock`);
    setText(b,on?'Stop':'Choose');
  });
}

/* ---------- FURNITURE ---------- */
const pieceRow = ([f,x])=>`<div class="rec" data-furniture="${f}">${svg(ROOM_ART[f])}<div><b>${x.name}</b><p>${x.text}<span class="fx">${powerText(x.power)}</span></p></div>`
  +`<button class="go sell" data-piece="${f}"><span></span><small></small></button></div>`;
const roomList = ()=>'<p class="hint">Every spot has room for one piece, and only that piece helps you. What you buy stays yours, so you can swap for free.</p><div id="room"></div>'
  +Object.entries(SPOTS).map(([k,name])=>`<h2>${name}</h2>`+Object.entries(FURNITURE).filter(([,x])=>x.spot===k).map(pieceRow).join('')).join('');
function showRoom(){
  setHtml($('room'),roomHtml(S.room));
  all('[data-furniture]').forEach(row=>{
    const f = row.dataset.furniture, x = FURNITURE[f], mine = !!S.furniture[f], on = S.room[x.spot]===f, b = row.querySelector('button');
    row.classList.toggle('on',on);
    setText(b.firstChild,on?'In place':mine?'Put here':'Buy');
    setText(b.lastChild,mine?'Yours':fmt(x.cost)+' gold');
    b.disabled = on||!mine&&S.gold<x.cost;
  });
}

/* ---------- GARDEN ---------- */
let seed = 'berries';                      // what you plant when you tap a plot
const minutes = sec=>timeText(Math.ceil(sec/60));
const gardenList = ()=>`<p class="hint">Your garden grows by itself, whatever you are doing. Harvest goes to your pantry. What does not fit waits on the plot.</p>`
  +'<div class="wood seeds" role="group" aria-label="What to plant"><b>What to plant</b>'+Object.entries(CROPS).map(([k,c])=>
    `<button data-seed="${k}">${icon(k)}<span>${ITEMS[k].name}<small></small></span></button>`).join('')
  +'</div><p class="hint" id="seedInfo"></p><div class="pair wide"><button class="go" id="harvestAll" data-harvest>Harvest all</button><button class="go" id="plantAll" data-plantall>Plant all</button></div><div id="plots"></div>';
function showGarden(){
  if(!cropOpen(seed))seed = 'berries';
  const c = CROPS[seed], free = S.garden.filter(p=>!p.crop).length, next = PLOT_COST[S.garden.length];
  all('[data-seed]').forEach(b=>{
    const k = b.dataset.seed, isOpen = cropOpen(k);
    b.setAttribute('aria-pressed',k===seed);
    b.disabled = !isOpen;
    setText(b.querySelector('small'),isOpen?minutes(CROPS[k].sec):'Level '+cropLevel(k));
  });
  setText($('seedInfo'),`${ITEMS[seed].name}: ${c.n} from one plot after ${minutes(c.sec)}. Seeds cost ${fmt(c.cost)} gold per plot.`);
  $('harvestAll').disabled = !plotsReady()||storeFull('pantry');
  setText($('harvestAll'),plotsReady()&&storeFull('pantry')?'Pantry is full':'Harvest all');
  $('plantAll').disabled = !free||S.gold<c.cost;
  setHtml($('plots'),S.garden.map((p,i)=>{
    if(!p.crop)return `<button class="plot free" data-plot="${i}" ${S.gold<c.cost?'disabled':''}>Plant ${ITEMS[seed].name.toLowerCase()}<small>${fmt(c.cost)} gold</small></button>`;
    const ready = plotReady(p);
    return `<${ready?`button data-plot="${i}"`:'div'} class="plot${ready?' ready':''}">${icon(p.crop)}<b>${ITEMS[p.crop].name}</b><div class="bar"><i style="width:${Math.floor((1-p.left/CROPS[p.crop].sec)*100)}%"></i></div><small>${ready?`Tap to harvest ${p.n}`:minutes(p.left)+' to go'}</small></${ready?'button':'div'}>`;
  }).join('')+(next?`<button class="plot free" data-newplot ${S.gold<next?'disabled':''}>Dig another plot<small>${fmt(next)} gold</small></button>`:''));
}

/* ---------- COLLECTION ---------- */
function showCollection(){
  const n = Object.keys(S.finds).length;
  setHtml($('finds'),`<p class="hint" style="grid-column:1/-1;margin:0">You found ${n} of ${Object.keys(FINDS).length} treasures. They turn up by themselves while you work, and each one helps you forever.</p>`
    +Object.entries(FINDS).map(([f,x])=>{
      const set = SETS.find(s=>s.needs.includes(f)), whole = set&&set.needs.every(k=>S.finds[k]);
      const gives = powerText(x.power)||(whole?`${set.name}: ${lowerFirst(powerText(set.power))}`:'Does something when you have both halves');
      return S.finds[f]?`<div class="find">${findIcon(f)}<b>${x.name}</b><p>${x.story}</p><p class="dbl">${gives}</p></div>`
        :`<div class="find none">${unknownIcon}<b>Not found yet</b><p>${whereText(x.where)}.</p></div>`;
    }).join(''));
}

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
  if(!S.barrel&&level('brewing')>=12)return `Next goal: an old barrel for ${barrel.price} gold, to make wine.`;
  const plan = plansOpen()&&plansOnSale()[0];
  if(plan&&S.gold>=plan.cost)return `You have enough gold for a big plan: ${lowerFirst(plan.name)}. Look in the shop, under Big plans.`;
  const hero = nextHero();
  if(hero)return `Next goal: reputation ${hero.reputation}, so a ${hero.name.toLowerCase()} comes by. All your xp counts.`;
  const store = Object.keys(STORES).filter(nextSize).sort((a,b)=>S.store[a]-S.store[b])[0];
  if(plan)return `Next goal: save ${fmt(plan.cost)} gold for ${lowerFirst(plan.name)}, one of your big plans.`;
  return store?`Next goal: save ${fmt(nextSize(store).cost)} gold for a bigger ${STORES[store].name.toLowerCase()}.`:'';
}

/* ---------- REPUTATION, STOCK AND EQUIPMENT ---------- */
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
  setText($('kG'),`A guest comes by every ${+guestTime().toFixed(1)} seconds.`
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
      :(busy?'Busy now. ':'')+(id==='cooking'&&potAction()?`Slow pot ${potCooks()?'is cooking':'is waiting'}. `:'')+(n<MAX_LEVEL?`${fmt(Math.max(0,xpFor(n+1)-xp))} xp to level ${n+1}`:'Highest level'));
    row.querySelector('i').style.width = isOpen?levelWidth(xp,n):'0';
  });
  setText($('skT'),`${fmt(sum)} levels · ${fmt(totalStars())}/${fmt(maxStars())} ★`);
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
    const always = k==='glass'||k==='barrel'||(k==='kettle'&&!currentTool('kettle'));            // visible, but faded when you have none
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
  lake:   {x:206,y:336,text:'At the pond'},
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
  $('pond').style.display = open('fishing')?'':'none';
  set('fishCrate','fish',currentTool('rod'));
  set('chimney','kitchen',open('cooking'));
  setHtml($('extras'),TAVERN_EXTRAS.filter(e=>storeUpgrades()>=e.from).map(e=>EXTRA_ART[e.id]).join('')+Object.keys(PLAN_ART).filter(k=>S.plans[k]||S.finds[k]).map(k=>PLAN_ART[k]).join(''));
  $('well').style.display = $('basin').style.display = open('brewing')?'':'none';
  $('basin').setAttribute('transform',`translate(508 304) scale(${.6+S.store.basin*.08})`);       // grows with every upgrade
  setHtml($('slowPot'),potOpen()?slowPotArt(potCooks()):'');
  setHtml($('gardenArt'),gardenOpen()?S.garden.map(plotArt).join(''):'');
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
let onTheWay = 0;                          // gold of guests who are still walking to the bar in the drawing
const showGold = ()=>setText($('gold'),fmt(Math.max(0,S.gold-(tab==='home'?onTheWay:0))));
const svgElement = name=>document.createElementNS('http://www.w3.org/2000/svg',name);
function guestWalks(k){                    // a guest walks in and pays
  const g = svgElement('g'), color = GUEST_COLORS[Math.floor(Math.random()*GUEST_COLORS.length)];
  if($('guests').childElementCount>3)$('guests').firstChild.remove();
  g.innerHTML = `<g class="guest"><g transform="translate(424 314)">${guestArt(color)}</g></g>`
    +`<text class="coin" x="424" y="232" text-anchor="middle" font-size="24" font-weight="800" fill="#fff3df" stroke="#38202f" stroke-width="5" paint-order="stroke">+${paidFor(k)}</text>`;
  $('guests').append(g);
  if(tab==='home'){                        // the gold arrives together with the +15 above the bar
    const n = paidFor(k);
    onTheWay += n;
    setTimeout(()=>{onTheWay -= n; showGold()},2700);
  }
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
function toast(t){                         // a short message that goes away by itself
  if(document.hidden)return;
  const p = document.createElement('p');
  p.textContent = t;
  $('toast').append(p);
  if($('toast').childElementCount>3)$('toast').firstChild.remove();
  setTimeout(()=>p.remove(),5000);
}
const newsQueue = [];                      // pop-ups wait for each other
const news = (title,text,art='')=>newsQueue.push([title,text,art]);
function showNews(){
  if(document.querySelector('dialog[open]')||!newsQueue.length)return;
  const [title,text,art] = newsQueue.shift();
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
    log(`${ITEMS[k].adventurerPrice?`An adventurer buys a ${name}`:`A guest buys ${name}`} for ${paidFor(k)} gold.`);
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
  if(ev.rubbish)log(ev.rubbish.text);
  if(ev.doubled&&S.active&&!document.hidden)showDouble();
  if(ev.run)log(`Your party ${runText(ev.run)}.`);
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
  for(const k of ['sold','gold','doubled','kept','treats','grown','pot','extra','extraGold'])t[k] += ev[k];
  for(const k of ['perks','finds','orders'])t[k].push(...ev[k]);
  Object.assign(t.levels,ev.levels);
  Object.assign(t.stars,ev.stars);
  for(const k of ['charLevel','run','stopped'])t[k] = ev[k]||t[k];
}
function welcomeBack({ev,sec,capped}){
  const r = [];
  for(const k in ev.made)r.push(`${fmt(ev.made[k])}× ${(ITEMS[k]||GEAR[k]).name.toLowerCase()} gained`);
  if(ev.sold)r.push(`${fmt(ev.sold)} guests served: ${fmt(ev.gold)} gold earned`);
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
  if(ev.stopped)r.push(`Stopped: ${ev.stopped}`);
  if(!r.length)r.push('Nothing happened. Start an action before you leave.');
  r.unshift(`You were away for ${timeText(Math.floor(sec/60))}${capped?` (${maxOffline()/3600} hours is the maximum)`:''}.`);
  $('backL').innerHTML = r.map(x=>`<li>${x}</li>`).join('');
  if(!$('back').open)$('back').showModal();
}
function showIntro(){
  if(!S.intro&&!$('intro').open)$('intro').showModal();
}

/* ---------- EVERYTHING TOGETHER ---------- */
function buildList(){                      // the rows of the screen you just opened; render fills in the numbers
  $('stores').innerHTML = (TAB_STORES[tab]||[]).map(storeCard).join('');
  const special = {home:()=>'',stock:()=>'',shop:shopList,expedition:expeditionList,table:tableList,room:roomList,collection:()=>'<div id="finds"></div>',garden:gardenList,quests:()=>'<div id="orders"></div><div id="quests"></div>'}[tab];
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
  setText($('goal'),goalText());
  $('slot').hidden = !locked;
  $('stores').hidden = locked;
  $('list').hidden = locked;
  $('xpV').hidden = locked||!!TAB_NAMES[tab];
  if(locked)showLocked();
  else if(tab==='shop')showShop();
  else if(tab==='quests'){showOrders(); showQuests()}
  else if(tab==='expedition')showExpedition();
  else if(tab==='table')showTable();
  else if(tab==='room')showRoom();
  else if(tab==='garden')showGarden();
  else if(tab==='collection')showCollection();
  $('perks').hidden = locked||!!TAB_NAMES[tab];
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
