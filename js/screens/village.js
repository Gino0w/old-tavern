/* SCREENS, VILLAGE: the shop, big plans, quests, orders, the garden and the collection. */

/* ---------- SHOP SCREEN ---------- */
const BUY_AMOUNTS = [1,5,10], SELL_AMOUNTS = [1,5,10,50,100,0];              // 0 = all
let buyQty = 1, sellQty = 1;
const SHOP_TABS = {buy:'Buy',sell:'Sell',plans:'Big plans'};
let shopTab = null;                        // the part of the shop you are looking at. Empty = pick one when you walk in
const buyRow = ([k,w])=>`<div class="rec" data-w="${k}">${icon(k)}<div><b>${w.name}</b><p>${w.text}<br><span></span></p></div>`
  +`<button class="go sell" data-buy="${k}"><span></span><small></small></button></div>`;
const robeRow = k=>`<div class="rec" data-robes="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b> <span class="lvBox"></span><p>${wearText(k)}<br>You only need one.</p></div>`
  +`<button class="go sell" data-robe="${k}"><span></span><small></small></button></div>`;
const sellRow = k=>`<div class="rec" data-v="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b> <span class="lvBox"></span><p></p></div>`
  +`<button class="go sell" data-sell="${k}">Sell<small></small></button></div>`;
const shopPart = (id,html)=>`<div class="part" data-part="${id}">${html}</div>`;
function shopList(){
  if(!shopTab)shopTab = !currentTool('kettle')&&S.gold<SHOP.kettle.price?'sell':'buy';                 // no money for a kettle yet? Then you come to sell
  return '<div class="shopTabs" role="group" aria-label="Parts of the shop">'
    +Object.entries(SHOP_TABS).map(([id,name])=>`<button data-shoptab="${id}">${name}</button>`).join('')+'</div>'
    +shopPart('buy',storeCard('rack')+'<div class="qty three" role="group" aria-label="Amount to buy at once">'
      +BUY_AMOUNTS.map(n=>`<button data-buyqty="${n}">${n}</button>`).join('')+'</div>'
      +Object.entries(SHOP).map(buyRow).join('')+'<h2 data-robes>Robes for a mage</h2>'+WEAR_ORDER.filter(k=>WEAR[k].cost).map(robeRow).join(''))
    +shopPart('sell','<div class="qty" role="group" aria-label="Amount to sell at once">'
      +SELL_AMOUNTS.map(n=>`<button data-sellqty="${n}">${n||'All'}</button>`).join('')+'</div>'
      +'<div class="rec" id="spare">'+icon('sword')+'<div><b>Spare weapons, armour and jewels</b><p></p></div><button class="go sell" data-spare>Sell all<small></small></button></div>'
      +'<p id="noSell">Nothing to sell yet.</p>'
      +Object.keys(ITEMS).filter(k=>ITEMS[k].sellPrice).map(sellRow).join(''))
    +shopPart('plans','<div id="plans"></div>');
}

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
  all('[data-robes]').forEach(row=>{
    const k = row.dataset.robes, b = row.querySelector('button');
    row.hidden = !open('magic');
    if(!b)return;
    setHtml(row.querySelector('.lvBox'),itemLabel(k));
    setText(b.firstChild,hasRobe(k)?'Owned':'Buy');
    setText(b.lastChild,fmt(WEAR[k].cost)+' gold');
    b.disabled = hasRobe(k)||S.gold<WEAR[k].cost;
  });
  all('[data-v]').forEach(row=>{
    const k = row.dataset.v, have = S.items[k]||0, n = sellQty||have, b = row.querySelector('button');
    row.hidden = !S.seen[k];
    setHtml(row.querySelector('.lvBox'),itemLabel(k));
    setText(row.querySelector('p'),`${fmt(have)} in stock · ${ITEMS[k].sellPrice} gold each`);
    setText(b.lastChild,n?`${fmt(n)}× · ${fmt(n*ITEMS[k].sellPrice)} gold`:'none');
    b.disabled = !have||have<n;
  });
  const spare = spareToSell(), pieces = spare.reduce((n,[,m])=>n+m,0);
  $('spare').hidden = !open('smithing')||!STORES.weapons.items.some(k=>S.seen[k]);
  setText($('spare').querySelector('p'),`The grocer takes them all at once, for ${pct(GROCER_PAYS)} of the price. Adventurers pay the full price, one every ${Math.round(buyerTime())} seconds. Your best ones stay.`);
  setText($('spare').querySelector('small'),pieces?`${fmt(pieces)}× · ${fmt(spareGold(spare))} gold`:'none');
  $('spare').querySelector('button').disabled = !pieces;
  $('noSell').hidden = !$('spare').hidden||Object.keys(S.seen).some(k=>ITEMS[k].sellPrice);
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
    return `<div class="slot order">${icon(o.item)}<h2>${it.name} ${itemLabel(o.item)}</h2><p>${who} wants ${o.n} ${why}</p><div class="bar"><i style="width:${percent(o.have,o.n)}"></i></div>`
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
    setText(b.querySelector('small'),`Level ${cropLevel(k)}${isOpen?' · '+minutes(CROPS[k].sec):''}`);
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
  const found = list=>`You found ${list.filter(f=>S.finds[f]).length} of ${list.length}`, monsters = Object.keys(FINDS).filter(f=>FINDS[f].monster);
  const wide = 'style="grid-column:1/-1;margin:0"';
  setHtml($('finds'),`<p class="hint" ${wide}>${found(TREASURES)} treasures. They turn up by themselves while you work, and each one helps you forever.</p>`+TREASURES.map(findCard).join('')
    +(open('combat')?`<h2 ${wide}>From monsters</h2><p class="hint" ${wide}>${found(monsters)}. Every monster has three things it rarely leaves behind. After ${FIND_SURE} times as many fights you are certain to have it.</p>`+monsters.map(findCard).join('')
      +`<h2 ${wide}>Legends</h2><p class="hint" ${wide}>You brought home ${LEGEND_LIST.filter(k=>S.legends[k]).length} of ${LEGEND_LIST.length}. They only lie in the cave, and they only count when you get them home. Your legend trail is at ${trailPct(S.trail)}. When it is full, the next chest holds a legend.</p>`+LEGEND_LIST.map(legendCard).join(''):''));
}
const LEGEND_LIST = GEAR_KINDS.flat().map(k=>k+'Legend');
const legendPlaces = k=>Object.values(DUNGEONS).filter(d=>GEAR_KINDS.some(kind=>d.tiers.some(t=>kind[Math.min(t,kind.length-1)]===plainOf(k))));
function legendCard(k){                    // you see what it is called only when you have had it
  const where = andList(legendPlaces(k).map(d=>lowerFirst(d.name)));
  return S.legends[k]?`<div class="find legend">${icon(k)}<b>${ITEMS[k].name}</b><p>Legendary ${ITEMS[plainOf(k)].name.toLowerCase()}${S.legends[k]>1?`, found ${fmt(S.legends[k])}×`:''}</p><p class="dbl">${wearText(k)}</p></div>`
    :`<div class="find none">${unknownIcon}<b>Legendary ${ITEMS[plainOf(k)].name.toLowerCase()}</b><p>In ${where}.</p></div>`;
}
function findCard(f){
  const x = FINDS[f], set = SETS.find(s=>s.needs.includes(f)), whole = set&&set.needs.every(k=>S.finds[k]);
  const gives = powerText(x.power)||(whole?`${set.name}: ${lowerFirst(powerText(set.power))}`:'Does something when you have both halves');
  return S.finds[f]?`<div class="find">${findIcon(f)}<b>${x.name} ${findLabel(x.where)}</b><p>${x.story}</p><p class="dbl">${gives}</p></div>`
    :`<div class="find none">${unknownIcon}<b>Not found yet ${findLabel(x.where)}</b><p>${whereText(x.where)}${x.monster?`, 1 in ${fmt(LOOT_CHANCE[x.rare])}`:''}.</p></div>`;
}
