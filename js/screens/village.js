/* SCREENS, VILLAGE: the shop, big plans, quests, orders, the garden and the collection. */

/* ---------- SHOP SCREEN ---------- */
const BUY_AMOUNTS = [1,5,10], SELL_AMOUNTS = [1,5,10,50,100,0];              // 0 = all
let buyQty = 1, sellQty = 1;
const SHOP_TABS = {buy:'Buy',sell:'Sell'};
let shopTab = null;                        // the part of the shop you are looking at. Empty = pick one when you walk in
const shopRow = (attr,art,name,text,button)=>`<div class="card act" ${attr}>${pic(art)}<div><h3>${name}</h3><p>${text}</p></div>${button}</div>`;
// SKILL UPGRADES: one row for every kind of tool. You buy each step once, and then the row shows the next one
function skillUpgrade(g){
  const kinds = [...TOOL_GROUPS[g]].reverse(), at = kinds.indexOf(currentTool(g)), next = kinds[at+1], k = next||kinds[at], w = SHOP[k];
  if(at<0&&!inReach(k))return '';
  const steps = `<span class="steps"><span aria-hidden="true">${kinds.map((x,i)=>`<i class="${i<=at?'on':''}"></i>`).join('')}</span>${at+1} of ${kinds.length}</span>`;
  const extra = TOOL_EXTRAS[k]?`<span><b>${TOOL_EXTRAS[k].name}:</b> ${lowerFirst(TOOL_EXTRAS[k].text)}</span>`:'';
  return shopRow(`data-upgrade="${g}"`,icon(k),w.name,steps+(at<0||!next?'':`<span>Replaces your ${lowerFirst(SHOP[kinds[at]].name)}.</span>`)
    +(next&&w.lvl?`<span class="lvBox">${levelLabel(w.skill,w.lvl,`${skillOf(w.skill).name} level ${w.lvl}`)}</span>`:'')+`<span>${w.text}</span>`+extra,
    next?`<button class="go" data-buy="${k}"${S.gold<w.price||!canBuy(k)?' disabled':''}><span>Buy</span><small>${fmt(w.price)} gold</small></button>`:'<button class="go" disabled><span>✓ Bought</span><small>The best one</small></button>');
}
const glassRow = ()=>shopRow('data-glass',icon('glass'),SHOP.glass.name,`<span>${SHOP.glass.text}</span><span class="st"></span>`,'<button class="go" data-buy="glass"><span></span><small></small></button>');
const robeRow = k=>shopRow(`data-robes="${k}"`,icon(k),ITEMS[k].name,`<span class="lvBox"></span><span>${wearText(k)}</span>`,`<button class="go" data-robe="${k}"><span></span><small></small></button>`);
const sellRow = k=>shopRow(`data-v="${k}"`,icon(k),ITEMS[k].name,'',`<button class="go" data-sell="${k}">Sell<small></small></button>`);
const qtyRow = (what,list)=>`<div class="qty" role="group" aria-label="Amount to ${what} at once"><span>How many?</span>${list.map(n=>`<button data-${what}qty="${n}">${n||'All'}</button>`).join('')}</div>`;
function shopList(){
  if(!shopTab)shopTab = !currentTool('kettle')&&S.gold<SHOP.kettle.price?'sell':'buy';                 // no money for a kettle yet? Then you come to sell
  return '<div class="seg" role="group" aria-label="Parts of the shop">'
    +Object.entries(SHOP_TABS).map(([id,name])=>`<button data-shoptab="${id}">${name}</button>`).join('')+'</div>'
    +'<div data-part="buy"><h2>Skill upgrades</h2><p class="hint">You buy every upgrade once and keep it forever.</p><div class="cards" id="skillUp"></div>'
      +'<div id="glasses"><h2>Glasses</h2>'+storeCard('rack')+qtyRow('buy',BUY_AMOUNTS)+'<div class="cards">'+glassRow()+'</div></div>'
      +'<h2 data-robes>Robes for a mage</h2><div class="cards">'+WEAR_ORDER.filter(k=>WEAR[k].cost).map(robeRow).join('')+'</div></div>'
    +'<div data-part="sell">'+qtyRow('sell',SELL_AMOUNTS)+'<div class="cards">'
      +`<div class="card act" id="spare">${picOf('sword')}<div><h3>Spare weapons, helmets, armour, robes, cloaks and jewels</h3><p></p></div><button class="go" data-spare>Sell all<small></small></button></div>`
      +Object.keys(ITEMS).filter(k=>ITEMS[k].sellPrice).map(sellRow).join('')+'</div><p class="hint" id="noSell">You have nothing the grocer wants to buy.</p></div>';
}

const glassAmount = ()=>Math.min(buyQty,roomForGlasses()||1);       // never more than fits in the rack
function showShop(){
  all('[data-shoptab]').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.shoptab===shopTab);
  });
  all('#list [data-part]').forEach(p=>p.hidden = p.dataset.part!==shopTab);
  setHtml($('skillUp'),GEAR_ROWS.map(skillUpgrade).join(''));
  const glass = document.querySelector('[data-glass]'), buy = glass.querySelector('button'), qty = glassAmount(), price = SHOP.glass.price*qty;
  $('glasses').hidden = !open(SHOP.glass.unlock);
  setText(glass.querySelector('.st'),`${fmt(S.glasses)} owned`);
  setText(buy.firstChild,roomForGlasses()?`Buy ${qty}`:'Rack full');
  setText(buy.lastChild,fmt(price)+' gold');
  buy.disabled = S.gold<price||!canBuy('glass');
  all('.qty:has([data-buyqty])').forEach(q=>q.hidden = !roomForGlasses());
  all('[data-robes]').forEach(row=>{
    const k = row.dataset.robes, b = row.querySelector('button');
    row.hidden = !open('magic')||(k?hasRobe(k):WEAR_ORDER.every(x=>!WEAR[x].cost||hasRobe(x)));
    if(!b)return;
    const {skill,lvl} = WEAR[k];           // here you buy it to wear it, so the level you need for that
    setHtml(row.querySelector('.lvBox'),levelLabel(skill,lvl,`${skillOf(skill).name} level ${lvl}`));
    setText(b.firstChild,hasRobe(k)?'Owned':'Buy');
    setText(b.lastChild,fmt(WEAR[k].cost)+' gold');
    b.disabled = hasRobe(k)||S.gold<WEAR[k].cost;
  });
  all('[data-v]').forEach(row=>{
    const k = row.dataset.v, have = S.items[k]||0, n = sellQty||have, b = row.querySelector('button');
    row.hidden = !have;
    setText(row.querySelector('p'),`${fmt(have)} in stock · ${ITEMS[k].sellPrice} gold each`);
    setText(b.lastChild,n?`${fmt(n)}× · ${fmt(n*ITEMS[k].sellPrice)} gold`:'none');
    b.disabled = !have||have<n;
  });
  const spare = spareToSell(), pieces = spare.reduce((n,[,m])=>n+m,0);
  $('spare').hidden = !pieces;
  setText($('spare').querySelector('p'),`The grocer takes them all at once, for ${pct(GROCER_PAYS)} of the price. Adventurers pay the full price, one every ${Math.round(buyerTime())} seconds. Your best ones stay.`);
  setText($('spare').querySelector('small'),pieces?`${fmt(pieces)}× · ${fmt(spareGold(spare))} gold`:'none');
  $('spare').querySelector('button').disabled = !pieces;
  $('noSell').hidden = !$('spare').hidden||Object.keys(S.items).some(k=>S.items[k]&&ITEMS[k]?.sellPrice);
  all('[data-buyqty]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.buyqty===buyQty));
  all('[data-sellqty]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sellqty===sellQty));
}

/* ---------- BIG PLANS, UNDER UPGRADES ---------- */
const plansOpen = ()=>S.stats.earned>=PLANS[0].cost/3||Object.keys(S.plans).length>0;
function showPlans(){
  const sale = plansOnSale(), done = PLANS.filter(p=>S.plans[p.id]);
  const row = (id,name,text,cost)=>shopRow('',planIcon,name,text,`<button class="go" data-plan="${id}" data-cost="${cost}">Buy<small>${fmt(cost)} gold</small></button>`);
  setHtml($('plans'),'<p class="hint wide">Things to save your gold for. They help you forever.</p>'
    +sale.map(p=>row(p.id,p.name,`${p.text}<span class="fx">${planText(p)}</span>`,p.cost)).join('')
    +(sale.length?'':row('festival',FESTIVAL.name,`${FESTIVAL.text}<span class="fx">${powerText(FESTIVAL.power)}, every time</span>${S.festivals?`Held ${S.festivals}×, now +${pct(S.festivals*FESTIVAL.power.xp)} xp`:''}`,festivalCost()))
    +(done.length?`<p class="hint wide">You already have: ${andList(done.map(p=>p.name.toLowerCase()))}.</p>`:''));
  all('[data-plan]').forEach(b=>b.disabled = S.gold<+b.dataset.cost);
}

/* ---------- QUEST SCREEN ---------- */
const announced = new Set();               // quests that were already mentioned in the log
function questStatus(){
  const n = openQuests().filter(questDone).length+S.orders.filter(orderDone).length;
  return n?`${n} done`:`${Object.keys(S.claimed).length} of ${QUESTS.length}`;
}
const questCard = q=>`<div class="card slot" data-quest="${q.id}"><h3>${q.name}</h3><p>${q.text}</p><div class="bar"><i></i></div>`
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
    el.innerHTML = '<h2>Your quests</h2><div class="cards">'+(now.map(questCard).join('')||'<p class="wide">You have finished every quest. The whole village talks about you.</p>')
      +`</div><details class="card fold"><summary><b>All quests</b> · ${Object.keys(S.claimed).length} of ${QUESTS.length} done</summary><ol class="all">`
      +QUESTS.map(q=>questRow(q,S.claimed[q.id]?'got':now.includes(q)?'':'later')).join('')+'</ol></details>';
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
  setHtml($('orders'),!ordersOpen()?'':'<h2>Orders from the village</h2><p class="hint">What you make goes to an order first, before guests can buy it. An order pays double.</p><div class="cards">'+S.orders.map((o,i)=>{
    if(!o.item)return `<div class="card slot none"><h3>${o.wait?'Nobody yet':'Nobody'}</h3><p>${o.wait?`Somebody comes by in ${timeText(Math.ceil(o.wait/60))}.`:'Learn to make something to sell first.'}</p></div>`;
    const it = ITEMS[o.item], [who,why] = VILLAGERS[o.who], done = orderDone(o), stock = Math.min(S.items[o.item]||0,o.n-o.have);
    return `<div class="card slot order${done?' done':''}">${picOf(o.item)}<h3>${it.name}</h3>${itemLabel(o.item)}<p>${who} wants ${o.n} ${why}</p><div class="bar"><i style="width:${percent(o.have,o.n)}"></i></div>`
      +`<p class="count">${o.have} of ${o.n}</p><p class="dbl">${fmt(orderGold(o))} gold and ${fmt(orderXp(o))} ${skillName(orderAction(o).skill.id)} xp</p>`
      +(done?`<button class="go" data-paid="${i}">Hand over</button>`
        :`<div class="pair"><button class="plain" data-give="${i}" ${stock?'':'disabled'}>Add ${stock||''} from stock</button><button class="plain" data-skip="${i}">Send away</button></div>`)+'</div>';
  }).join('')+'</div>');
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
const gardenList = ()=>'<p class="hint">Your garden grows by itself, whatever you are doing. What you harvest goes to your pantry.</p><div class="pair"><button class="go" id="harvestAll" data-harvest>Harvest all</button><button class="go" id="plantAll" data-plantall>Plant all</button></div>'
  +'<div id="plots"></div><h2>What to plant</h2><div class="tiles" role="group" aria-label="What to plant">'+Object.entries(CROPS).map(([k,c])=>
    `<button data-seed="${k}">${icon(k)}<span>${ITEMS[k].name}<small></small></span></button>`).join('')
  +'</div><p class="hint" id="seedInfo"></p>';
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
    if(!p.crop)return `<button class="card plot free" data-plot="${i}" ${S.gold<c.cost?'disabled':''}>Plant ${ITEMS[seed].name.toLowerCase()}<small>${fmt(c.cost)} gold</small></button>`;
    const ready = plotReady(p);
    return `<${ready?`button data-plot="${i}"`:'div'} class="card plot${ready?' ready':''}">${icon(p.crop)}<b>${ITEMS[p.crop].name}</b><div class="bar"><i style="width:${Math.floor((1-p.left/CROPS[p.crop].sec)*100)}%"></i></div><small>${ready?`Tap to harvest ${p.n}`:minutes(p.left)+' to go'}</small></${ready?'button':'div'}>`;
  }).join('')+(next?`<button class="card plot free" data-newplot ${S.gold<next?'disabled':''}>Dig another plot<small>${fmt(next)} gold</small></button>`:''));
}

/* ---------- COLLECTION ---------- */
// Small cards. Tap one to read its story, or where you can find it
const COLLECTION_TABS = {treasures:'Treasures',monsters:'Monsters',legends:'Legends'};
let collectionTab = 'treasures';
const MONSTER_FINDS = Object.keys(FINDS).filter(f=>FINDS[f].monster);
const collectionList = ()=>`<div class="seg" role="group" aria-label="Parts of your collection">${Object.entries(COLLECTION_TABS).map(([id,name])=>`<button data-collectiontab="${id}">${name}<small></small></button>`).join('')}</div><p class="hint" id="findsP"></p><div class="finds" id="finds"></div>`;
function showCollection(){
  const count = {treasures:[TREASURES,S.finds],monsters:[MONSTER_FINDS,S.finds],legends:[LEGEND_LIST,S.legends]};
  if(!open('combat'))collectionTab = 'treasures';
  all('[data-collectiontab]').forEach(b=>{
    const [list,got] = count[b.dataset.collectiontab];
    b.hidden = !open('combat');
    b.setAttribute('aria-pressed',b.dataset.collectiontab===collectionTab);
    setText(b.querySelector('small'),`${list.filter(k=>got[k]).length} of ${list.length}`);
  });
  setText($('findsP'),{
    treasures:`You found ${TREASURES.filter(f=>S.finds[f]).length} of ${TREASURES.length}. They turn up by themselves while you work, and each one helps you forever. Tap one to read more.`,
    monsters:`Every monster has three things it rarely leaves behind. After ${FIND_SURE} times as many fights you are certain to have it.`,
    legends:`They only lie in the cave, and they only count when you get them home. Your legend trail is at ${trailPct(S.trail)}. When it is full, the next chest holds a legend.`
  }[collectionTab]);
  setHtml($('finds'),count[collectionTab][0].map(collectionTab==='legends'?legendCard:findCard).join(''));
}
const LEGEND_LIST = GEAR_KINDS.flat().map(k=>k+'Legend');
const legendPlaces = k=>Object.values(DUNGEONS).filter(d=>GEAR_KINDS.some(kind=>d.tiers.some(t=>kind[Math.min(t,kind.length-1)]===plainOf(k))));
const findCardHtml = (id,got,art,name,text)=>`<button class="card find${got?'':' none'}" data-find="${id}">${art}<b>${name}</b><small>${text}</small></button>`;
// You see what a legend is called only when you have had it
const legendCard = k=>S.legends[k]?findCardHtml(k,true,icon(k),ITEMS[k].name,wearText(k)):findCardHtml(k,false,unknownIcon,'Legendary '+ITEMS[plainOf(k)].name.toLowerCase(),'Not found yet');
function findGives(f){                     // what a treasure does for you
  const x = FINDS[f], set = SETS.find(s=>s.needs.includes(f)), whole = set&&set.needs.every(k=>S.finds[k]);
  return powerText(x.power)||(whole?`${set.name}: ${lowerFirst(powerText(set.power))}`:'Does something when you have both halves');
}
const findCard = f=>S.finds[f]?findCardHtml(f,true,findIcon(f),FINDS[f].name,findGives(f)):findCardHtml(f,false,unknownIcon,'Not found yet',FINDS[f].monster?ACT[FINDS[f].monster].name:whereText(FINDS[f].where));
function tellFind(f){                      // the pop-up of one card
  const x = FINDS[f];
  if(!x){
    const where = `Lies in ${andList(legendPlaces(f).map(d=>lowerFirst(d.name)))}.`, plain = `Legendary ${ITEMS[plainOf(f)].name.toLowerCase()}`;
    if(S.legends[f])news(ITEMS[f].name,`${plain}${S.legends[f]>1?`, found ${fmt(S.legends[f])}×`:''}.\n${wearText(f)}.`,icon(f),'Close');
    else news(plain,where,unknownIcon,'Close');
  }else if(S.finds[f])news(x.name,`${x.story}\n${findGives(f)}.`,findIcon(f),'Close');
  else news('Not found yet',`${whereText(x.where)}${x.monster?`, 1 in ${fmt(LOOT_CHANCE[x.rare])}`:''}.`,unknownIcon,'Close');
  showNews();
}
