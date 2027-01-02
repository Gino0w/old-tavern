/* SCREENS, TAVERN: the home screen, the painted tavern, your stock, the upgrades, your table and the furniture. */

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
$('skl').innerHTML = SKILL_TABS.map(skillOf).map(s=>
  `<div class="card skill" style="--c:${TAB_COLORS[s.id]}"><button class="r" data-open="${s.id}">${MENU_ICON[s.id]()}<b>${s.name}</b><span></span><div class="bar"><i></i></div></button><button class="quick" data-start="${s.id}"></button></div>`).join('');

/* ---------- REPUTATION AND SKILLS ---------- */
const nextHero = ()=>Object.values(HEROES).find(h=>h.reputation>characterLevel());

function reputationText(x,l){              // how far it is to the next reputation
  if(l>=MAX_LEVEL)return 'This is the highest reputation.';
  const left = xpFor(l+1)*CHARACTER_FACTOR-x, text = `${fmt(Math.max(0,left))} xp to reputation ${l+1}.`;
  if(!S.active)return text;
  const a = ACT[S.active], perHour = xpOf(a)/duration(a)*3600;
  return text+` You now earn ${fmt(Math.round(perHour))} xp per hour: about ${timeText(Math.ceil(left/perHour*60))} to go.`;
}
function showReputation(){
  const x = totalXp(), l = characterLevel(), hero = open('expedition')&&nextHero();
  setHtml($('lvl'),`<span>Reputation ${l}</span><div class="bar"><i style="width:${levelWidth(x,l,CHARACTER_FACTOR)}"></i></div>`);
  $('lvl').setAttribute('aria-label',`Reputation ${l}, view your progress`);
  if(tab!=='home')return;
  setText($('kL'),'Reputation '+l);
  setText($('kX'),`${fmt(x)} xp total`);
  $('kB').style.width = levelWidth(x,l,CHARACTER_FACTOR);
  setText($('kG'),`A guest comes by every ${+guestTime().toFixed(1)} seconds.`
    +(hero?` At ${hero.reputation} a ${hero.name.toLowerCase()} visits you.`:''));
  setText($('kN'),reputationText(x,l));
}
function showSkills(){                     // how far you are with every skill
  let sum = 0, quick = false;
  all('#skl .r').forEach(row=>{
    const id = row.dataset.open, xp = S.xp[id]||0, n = level(id), isOpen = open(id), last = isOpen&&ACT[S.last[id]];
    if(isOpen)sum += n;
    quick = quick||!!last;
    row.parentNode.hidden = tooEarly(id);
    row.parentNode.classList.toggle('locked',!isOpen);
    row.parentNode.classList.toggle('busy',!!S.active&&ACT[S.active].skill.id===id);
    setText(row.querySelector('span'),isOpen?''+n:'Locked');
    row.querySelector('.bar i').style.width = isOpen?levelWidth(xp,n):'0';
    showQuick(row.nextElementSibling,last,isOpen&&id);
  });
  $('quickHint').hidden = !quick;
  setText($('skT'),`${fmt(sum)} ${sum===1?'level':'levels'}${totalStars()?` · ${fmt(totalStars())} ★`:''}`);
}
function showQuick(b,a,id){                // starts what you did last in this skill, without opening it first
  b.hidden = !a&&!id;
  b.classList.toggle('new',!a);
  if(a)delete b.dataset.open;
  else if(id){b.dataset.open = id; setHtml(b,'Choose'); b.disabled = false; return}
  if(!a)return;
  const on = S.active===a.id, can = canMake(a), why = on?'Active now':can?'':stopReason(a);
  setHtml(b,a.name+(why?`<small>${why[0].toUpperCase()+why.slice(1)}</small>`:''));
  b.setAttribute('aria-label',on||!can?`${a.name}. ${why}`:`Start ${a.name}`);
  b.disabled = on||!can;
  b.classList.toggle('on',on);
}

/* ---------- STOCK ---------- */
const fanOf = k=>Object.values(HEROES).find(h=>h.drink===k);       // the adventurer who comes for this drink
const noteSeen = ()=>{for(const k in S.items)if(S.items[k]&&ITEMS[k])S.seen[k] = true; if(open('brewing'))S.seen.water = true};       // what you have had once stays visible
const stockList = ()=>'<p class="hint">Tap something to read where it comes from and what it is good for.</p><p id="noStock">Nothing in stock yet.</p>'
  +Object.keys(STORES).filter(id=>id!=='rack').map(id=>`<section data-shelf="${id}"><div class="title"><h2>${STORES[id].name}</h2><span></span></div><i class="fill"><i></i></i><div class="stock">`
  +(id==='basin'?'':STORES[id].items.map(k=>`<button class="card" data-k="${k}" data-about="${k}">${icon(k)}<b></b><span>${ITEMS[k].name}</span><em hidden>Kept</em></button>`).join(''))+'</div></section>').join('');
function showStock(){
  all('#list [data-shelf]').forEach(x=>{const s = x.dataset.shelf, f = x.querySelector('.fill'); f.firstChild.style.width = percent(storeUsed(s),storeMax(s)); f.classList.toggle('full',s!=='basin'&&storeFull(s))});
  all('#list [data-k]').forEach(b=>{
    const k = b.dataset.k, n = S.items[k]||0;
    b.hidden = !S.seen[k];
    setText(b.querySelector('b'),fmt(n));
    b.querySelector('em').hidden = !S.keep[k];
    b.classList.toggle('empty',!n);
  });
  all('[data-shelf]').forEach(d=>{
    const s = d.dataset.shelf, full = s!=='basin'&&storeFull(s), t = d.querySelector('.title span');
    d.hidden = !STORES[s].items.some(k=>S.seen[k]);
    setText(t,`${fmt(storeUsed(s))} of ${fmt(storeMax(s))}${full?' · full':''}`);
    t.classList.toggle('dbl',full);
  });
  $('noStock').hidden = Object.keys(S.seen).length>0;
}
let aboutNow = null;                       // the item in the pop-up
function showItem(k){
  aboutNow = k;
  const it = ITEMS[k], keeps = !!it.price, kept = !!S.keep[k], n = S.items[k]||0;
  $('itemA').innerHTML = icon(k);
  setText($('itemT'),it.name);
  setText($('itemP'),`You have ${fmt(n)}.\n${aboutItem(k)}`);
  $('itemKeep').hidden = $('itemKeepP').hidden = !keeps;
  $('itemKeep').setAttribute('aria-pressed',kept);
  setText($('itemKeep'),kept?'Guests may buy it again':'Keep it for yourself');
  setText($('itemKeepP'),kept?`Guests do not buy it now. You and your party can still use it.${open('expedition')&&fanOf(k)?` No new ${fanOf(k).name.toLowerCase()}s come for it.`:''}`:'Guests buy this by themselves.');
  $('itemSell').hidden = !it.sellPrice||!n||!open('shop');
  if(!$('item').open)$('item').showModal();
}

/* ---------- UPGRADES ---------- */
// Everything that makes your tavern better for good: bigger stores, better tools and the big plans
const UPGRADE_TABS = {stores:'Storage',tools:'Tools',plans:'Big plans'};
let upgradeTab = 'stores';
const GEAR_ROWS = Object.keys(TOOL_GROUPS);
const upgradeList = ()=>`<div class="seg" role="group" aria-label="Kinds of upgrades">${Object.entries(UPGRADE_TABS).map(([id,name])=>`<button data-upgradetab="${id}">${name}</button>`).join('')}</div>`
  +`<div data-part="stores"><p class="hint">When a store is full you only practise, and you gather nothing more. So start with the full ones.</p><div class="cards">${Object.keys(STORES).map(storeCard).join('')}${hearthCard}</div></div>`
  +'<div data-part="tools"><p class="hint">The best tool you have is always used. Every better one also lets you work on something new. The smith makes them.</p><div class="cards" id="gear"></div></div>'
  +'<div data-part="plans"><div class="cards" id="plans"></div></div>';
function showUpgrades(){
  if(upgradeTab==='plans'&&!plansOpen())upgradeTab = 'stores';
  all('[data-upgradetab]').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.upgradetab===upgradeTab);
    b.hidden = b.dataset.upgradetab==='plans'&&!plansOpen();
  });
  all('#list [data-part]').forEach(p=>p.hidden = p.dataset.part!==upgradeTab);
  all('#list [data-store]').forEach(c=>{const s = c.dataset.store; c.hidden = s==='basin'?!open('brewing'):s==='rack'?!S.glasses:!STORES[s].items.some(k=>S.seen[k])});
  if(upgradeTab==='tools')showTools();
  showPlans();
}
function showTools(){                      // the best one you have of each kind, and how you get the next one
  setHtml($('gear'),GEAR_ROWS.map(g=>{
    const kinds = [...TOOL_GROUPS[g]].reverse(), mine = currentTool(g), at = kinds.indexOf(mine), next = kinds[at+1], first = SHOP[kinds[0]];
    if(!mine&&first&&!open(first.unlock))return '';
    const a = next&&makerOf(next), how = !next?'The best there is.':SHOP[next]?`Next: ${lowerFirst(GEAR[next].name)}, ${fmt(SHOP[next].price)} gold in the shop.`:a?`Next: ${lowerFirst(GEAR[next].name)}, smithing level ${a.lvl}.`:'';
    const go = !next?'':SHOP[next]?'shop':a&&open('smithing')?'smithing':'';
    return `<div class="card act${mine?'':' lock'}">${picOf(mine||next)}<div><h3>${GEAR[mine||next].name}</h3><p><span>${mine?GEAR[mine].text:'You have none yet.'}</span>${extrasOf(g).map(k=>`<span><b>${TOOL_EXTRAS[k].name}:</b> ${lowerFirst(TOOL_EXTRAS[k].text)}</span>`).join('')}<span>${how}</span></p></div>${go?`<button class="go off" data-open="${go}" data-tools>Get it</button>`:''}</div>`;
  }).join('')+(S.glasses?`<div class="card act">${picOf('glass')}<div><h3>Glasses</h3><p>${fmt(cleanGlasses())} of ${fmt(S.glasses)} clean${S.dirty?`, ${fmt(S.dirty)} dirty`:''}</p></div>${roomForGlasses()?'<button class="go off" data-open="shop">Get more</button>':''}</div>`:''));
}

/* ---------- THE CURRENT ACTION ---------- */
const PLACES = {forest:'In the forest',lake:'At the pond',kettle:'At the kettle',well:'At the well',kitchen:'In the kitchen',cave:'In the cave',forge:'At the forge',tannery:'At the workbench',clearing:'Reading the old book'};
let message = '';                          // why the last action stopped
let lastActive;
const aboutTime = sec=>sec<60?'under 1 min':timeText(Math.round(sec/60));
function forecastText(a){                  // one short line: the next level, and what gets in the way first
  const f = forecast(a), r = [], far = 86400*2;
  const time = sec=>{const m = Math.round(sec/60); return m<1?'1m':m<60?m+'m':`${Math.floor(m/60)}h${m%60?` ${m%60}m`:''}`};
  if(f.next!==null&&f.next<far)r.push(`Level ${level(a.skill.id)+1} in ${time(f.next)}`);
  if(f.enough!==null&&(f.full===null||f.enough<=f.full)){if(f.enough<far)r.push(`enough for ${time(f.enough)}`)}
  else if(f.full!==null&&f.full<far)r.push(`full in ${time(f.full)}`);
  const t = r.join(' · ');
  return t&&t[0].toUpperCase()+t.slice(1);
}
function aboutItem(k){                     // where something comes from and what it is good for. Only what you can do already, the rest stays a surprise
  const it = ITEMS[k], plain = plainOf(k), can = a=>open(a.skill.id)&&level(a.skill.id)>=a.lvl, r = [];
  const from = rarityOf(k)==='legendary'&&WEAR[k]?['the cave, and nowhere else']:ACTIONS.filter(a=>a.out[plain]&&!a.later).map(a=>`${a.skill.name}, level ${a.lvl}`);
  if(CROPS[k])from.push('your garden');
  if(CAVE_LOOT[k])from.push(`expeditions, from ${floorText(CAVE_LOOT[k])}`);
  if(WEAR[plain]?.cost&&k===plain)from.push('the shop');
  if(from.length)r.push(`Comes from: ${[...new Set(from)].join('; ')}.`);
  const recipes = ACTIONS.filter(a=>a.in[k]&&!a.later), use = recipes.filter(can).map(a=>a.name.toLowerCase()), later = recipes.length-use.length;
  if(WOODS.includes(k))use.push(`everything that needs wood${BURN[k]>1?`, and it burns ${BURN[k]}× as long`:''}`);
  if(k==='water')use.push('rinsing glasses');
  if(TREATS[k])use.push('your own table');
  if(PACK[k]&&open('expedition'))use.push('the party on an expedition');
  if(WEAR[k])use.push('wearing it yourself');
  r.push(use.length?`Good for: ${andList(use)}.${later?` And ${later} more at higher levels.`:''}`:later?`Good for ${later===1?'something':later+' things'} you learn at a higher level.`:'');
  if(WEAR[k])r.push(`Gives you ${wearText(k)}.`);
  const fan = fanOf(k);
  if(fan&&heroKnown(Object.keys(HEROES).find(h=>HEROES[h]===fan)))r.push(`The favourite drink of the ${fan.name.toLowerCase()}.`);
  r.push(rarityOf(k)==='legendary'&&WEAR[k]?'Nobody ever buys it.':it.price?`Guests pay ${paidFor(k)} gold.`:it.adventurerPrice?`Adventurers pay ${paidFor(k)} gold.`:it.sellPrice?`The shop pays ${it.sellPrice} gold.`:'');
  return r.filter(Boolean).join('\n');
}
function showCurrent(){
  const a = S.active&&ACT[S.active];
  $('stop').hidden = $('nowB').parentNode.hidden = !a;
  if(a&&!noRoom(a))setText($('nowP'),forecastText(a)||PLACES[a.place||a.skill.place]);
  const full = !!a&&noRoom(a), now = S.active+(full?' full':'')+message;
  if(lastActive===now)return;
  lastActive = now;
  if(a)message = '';
  setText($('nowT'),a?a.name:'You are behind the bar');
  setHtml($('nowI'),a?actionIcon(a):painted('ui-character'));
  $('nowGo').disabled = !a;
  document.body.classList.toggle('full',full);
  if(!a||full)setText($('nowP'),full?`${STORES[storeOf(outOf(a))].name} is full, you only practise`:message||'Choose something to do.');
}
const showGold = ()=>setText($('gold'),fmt(S.gold));
function flash(id,text){                    // what you just earned, next to what you are doing or next to your gold
  const el = $(id);
  el.textContent = text;
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}
function showGain(ev,xp){                  // every time something is ready: what it was and how much xp
  const n = Object.entries(ev.made).reduce((sum,[k,n])=>ITEMS[k]?sum+n:sum,0);
  if(xp>0&&S.active)flash('gain',(n?`+${fmt(n)} · `:'')+`+${fmt(Math.round(xp))} xp`+(ev.doubled?' · double!':'')+(ev.practised?' · store full':''));
}

/* ---------- YOUR TABLE ---------- */
const treatRow = k=>`<div class="card act" data-row="${k}">${picOf(k)}<div><h3>${ITEMS[k].name}</h3><p><span class="lvBox"></span><span class="fx">${powerText(TREATS[k].power)}</span><span class="st"></span></p></div><button class="go" data-treat="${k}"></button></div>`;
const tableList = ()=>`<p class="hint">Pick one drink and one dish for yourself. One lasts ${TREAT_SEC/60} minutes, then you take the next one by yourself. Guests leave ${treatKeep()} of it for you.</p>`
  +[['drink','Your drink'],['dish','Your dish']].map(([t,title])=>`<h2>${title}</h2><p class="hint" data-kind="${t}"></p><div class="cards">`+Object.keys(TREATS).filter(k=>TREATS[k].kind===t).map(treatRow).join('')+'</div>').join('');
function showTable(){
  all('[data-kind]').forEach(p=>{
    const t = p.dataset.kind, k = S.treat[t];
    setText(p,!k?'Nothing yet.':S.treatLeft[t]>0?`${ITEMS[k].name} is working, ${Math.ceil(S.treatLeft[t]/60)} min left.`:`You are out of ${ITEMS[k].name.toLowerCase()}. Make more and it works again.`);
  });
  all('[data-row]').forEach(row=>{
    const k = row.dataset.row, on = S.treat[TREATS[k].kind]===k, b = row.querySelector('button');
    row.hidden = !on&&!S.seen[k]&&!S.made[k];
    row.classList.toggle('on',on);
    row.classList.toggle('last',!on&&!S.items[k]);
    setHtml(row.querySelector('.lvBox'),itemLabel(k));
    setText(row.querySelector('.st'),`${fmt(S.items[k]||0)} in stock`);
    setText(b,on?'Stop':'Choose');
    b.classList.toggle('on',on);
  });
}

/* ---------- FURNITURE ---------- */
const pieceRow = ([f,x])=>`<div class="card act" data-furniture="${f}">${pic(pieceIcon(f))}<div><h3>${x.name}</h3><p><span class="fx">${powerText(x.power)}</span><span>${x.text}</span></p></div>`
  +`<button class="go" data-piece="${f}"><span></span><small></small></button></div>`;
let roomSpot = 'wall';                     // the spot you are choosing a piece for
const roomList = ()=>'<div class="card" id="room"></div><p class="hint">Every spot has room for one piece, and only that piece helps you. What you buy stays yours, so you can swap for free.</p>'
  +'<div class="worn spots" id="spots" role="group" aria-label="Which spot"></div><div class="cards">'+Object.entries(FURNITURE).map(pieceRow).join('')+'</div>';
function showRoom(){
  setHtml($('room'),roomHtml(S.room));
  setHtml($('spots'),Object.entries(SPOTS).map(([k,name])=>`<button class="card${S.room[k]?'':' none'}" data-spot="${k}" aria-pressed="${k===roomSpot}"><span class="pic">${S.room[k]?pieceIcon(S.room[k]):''}</span>${name}</button>`).join(''));
  all('[data-furniture]').forEach(row=>{
    const f = row.dataset.furniture, x = FURNITURE[f], mine = !!S.furniture[f], on = S.room[x.spot]===f, b = row.querySelector('button');
    row.hidden = x.spot!==roomSpot;
    row.classList.toggle('on',on);
    setText(b.firstChild,on?'In place':mine?'Put here':'Buy');
    setText(b.lastChild,mine?'Yours':fmt(x.cost)+' gold');
    b.classList.toggle('on',on);
    b.disabled = on||!mine&&S.gold<x.cost;
  });
}
