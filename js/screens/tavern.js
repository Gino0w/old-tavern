/* SCREENS, TAVERN: the home screen, the drawing, your stock and equipment, your table and the furniture. */

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
const GEAR_ORDER = ['kettle','ironKettle','steelKettle','smallBucket','bigBucket','ironBucket','barrel','glass','oldPan','pan','steelPan','pickaxe','ironPickaxe','steelPickaxe','axe','ironAxe','steelAxe','rod','ironRod','steelRod'];
const TREES = [[20,300,1.2],[78,292,.95],[128,302,1.3],[176,290,1],[262,294,.85],[690,292,.9],[742,300,1.2],[792,296,1]];   // x, y, size
$('trees').innerHTML = TREES.map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${TREE_ART}</g>`).join('');
$('gear').innerHTML = GEAR_ORDER.map(k=>
  `<div>${icon(k)}<span><b>${k==='glass'?'Glasses':GEAR[k].name}</b><span id="b-${k}"></span></span></div>`).join('');
$('skl').innerHTML = MENU[1][1].map(skillOf).map(s=>
  `<div class="skill" style="--c:${TAB_COLORS[s.id]}"><button class="r" data-open="${s.id}">${MENU_ICON[s.id]()}<b>${s.name}</b><span></span><div class="bar"><i></i></div><small></small></button><button class="quick" data-start="${s.id}"></button></div>`).join('');
$('stock').innerHTML = Object.keys(STORES).map(id=>`<div class="shelf" data-shelf="${id}">${storeCard(id)}<div class="stock">`
  +(id==='basin'||id==='rack'?'':STORES[id].items.map(k=>`<div data-k="${k}"><button class="about" data-about="${k}" aria-label="About ${ITEMS[k].name.toLowerCase()}"></button>${icon(k)}<b></b>${ITEMS[k].name}<span class="lvBox"></span>${ITEMS[k].price?`<button class="plain" data-keep="${k}" aria-label="Keep ${ITEMS[k].name.toLowerCase()}"></button><small></small>`:''}</div>`).join(''))+'</div></div>').join('');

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
    showQuick(row.nextElementSibling,isOpen&&ACT[S.last[id]]);
  });
  all('#skl .skill').forEach(x=>x.hidden = tooEarly(x.querySelector('.r').dataset.open));
  setText($('skT'),`${fmt(sum)} ${sum===1?'level':'levels'}${totalStars()?` · ${fmt(totalStars())} ★`:''}`);
}
function showQuick(b,a){                   // starts what you did last in this skill, without opening it first
  b.hidden = !a;
  if(!a)return;
  const on = S.active===a.id, can = canMake(a), why = on?'Active now':can?'':stopReason(a);
  setHtml(b,a.name+(why?`<small>${why[0].toUpperCase()+why.slice(1)}</small>`:''));
  b.setAttribute('aria-label',on||!can?`${a.name}. ${why}`:`Start ${a.name}`);
  b.disabled = on||!can;
  b.classList.toggle('on',on);
}
const fanOf = k=>Object.values(HEROES).find(h=>h.drink===k);       // the adventurer who comes for this drink
function showStock(){
  all('#stock [data-k]').forEach(d=>{
    const k = d.dataset.k, n = S.items[k]||0;
    if(n)S.seen[k] = true;
    d.hidden = !S.seen[k];
    setText(d.querySelector('b'),fmt(n));
    setHtml(d.querySelector('.lvBox'),itemLabel(k,true));
    d.classList.toggle('empty',!n);
    const b = d.querySelector('[data-keep]');
    if(!b)return;
    b.setAttribute('aria-pressed',!!S.keep[k]);
    setText(b,S.keep[k]?'✓ Keep':'Keep');
    setText(d.querySelector('small'),S.keep[k]&&open('expedition')&&fanOf(k)?`No new ${fanOf(k).name.toLowerCase()}s`:'');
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
  forge:  {x:262,y:312,text:'At the forge'},
  clearing:{x:312,y:340,text:'Reading the old book'}
};
const BAR = {x:365,y:308};
const GUEST_COLORS = ['#4f7a8a','#7fae62','#8d5aa8','#d3913d','#f0cfa4'];
let message = '';                          // why the last action stopped
let lastActive;

function showDrawing(){
  setHtml($('heroLook'),meArt(S.me));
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
const aboutTime = sec=>sec<60?'under 1 min':timeText(Math.round(sec/60));
function forecastText(a){                  // one short line: the next level, and what gets in the way first
  const f = forecast(a), r = [], far = 86400*2;
  if(f.next!==null&&f.next<far)r.push(`Level ${level(a.skill.id)+1} in ${aboutTime(f.next)}`);
  if(f.enough!==null&&(f.full===null||f.enough<=f.full)){if(f.enough<far)r.push(`enough for ${aboutTime(f.enough)}`)}
  else if(f.full!==null&&f.full<far)r.push(`${STORES[storeOf(outOf(a))].name.toLowerCase()} full in ${aboutTime(f.full)}`);
  const t = r.join(' · ');
  return t&&t[0].toUpperCase()+t.slice(1);
}
function aboutItem(k){                     // where something comes from and what it is good for. Only what you can do already, the rest stays a surprise
  const it = ITEMS[k], plain = plainOf(k), can = a=>open(a.skill.id)&&level(a.skill.id)>=a.lvl, r = [];
  const from = rarityOf(k)==='legendary'&&WEAR[k]?['the cave, and nowhere else']:ACTIONS.filter(a=>a.out[plain]&&!a.later).map(a=>`${a.skill.name}, level ${a.lvl}`);
  if(CROPS[k])from.push('your garden');
  if(CAVE_LOOT[k])from.push(`expeditions, from floor ${CAVE_LOOT[k]}`);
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
  $('nowB').style.setProperty('--c',a?TAB_COLORS[a.skill.id]:'var(--gold)');
  $('stop').hidden = !a;
  if(a&&!noRoom(a))setText($('nowP'),forecastText(a)||PLACES[a.place||a.skill.place].text);
  const full = !!a&&noRoom(a), now = S.active+(full?' full':'');
  if(lastActive===now)return;
  lastActive = now;
  if(a)message = '';
  const place = a?PLACES[a.place||a.skill.place]:BAR;
  setText($('nowT'),a?a.name:'You are behind the bar');
  if(!a||full)setText($('nowP'),full?`Your ${STORES[storeOf(outOf(a))].name.toLowerCase()} is full. You keep practising for a little xp`:message||'Choose something to do.');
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

/* ---------- YOUR TABLE ---------- */
const treatRow = k=>`<div class="rec" data-row="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b> <span class="lvBox"></span><p><span class="fx">${powerText(TREATS[k].power)}</span><span class="st"></span></p></div><button class="go" data-treat="${k}"></button></div>`;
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
    setHtml(row.querySelector('.lvBox'),itemLabel(k));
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
