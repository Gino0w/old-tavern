/* SCREENS, EXPEDITION: your party, the adventurers at the bar and the cave. */

/* ---------- EXPEDITION SCREEN ---------- */
const gearOf = l=>Object.keys(l).filter(k=>WEAR[k]&&l[k]).sort((a,b)=>Object.keys(RARITY).indexOf(rarityOf(b))-Object.keys(RARITY).indexOf(rarityOf(a)));
const gearTag = k=>`<span class="rar" style="--r:${RARITY[rarityOf(k)].color}">${RARITY[rarityOf(k)].name}</span>`;
const gearHtml = l=>gearOf(l).length?`<ul class="drops">${gearOf(l).map(k=>`<li style="--r:${RARITY[rarityOf(k)].color}">${icon(k)}<span><b>${ITEMS[k].name}${l[k]>1?` ${l[k]}×`:''}</b>${gearTag(k)}</span></li>`).join('')}</ul>`:'';
const lootText = l=>Object.entries(l).filter(([k,n])=>n&&!WEAR[k]).map(([k,n])=>`${fmt(n)} ${k==='gold'?k:ITEMS[k].name.toLowerCase()}`).join(', ')||'nothing yet';
const floorsText = n=>`${n} floor${n===1?'':'s'}`;
const runText = r=>r.lost?`never made it out of ${r.place?lowerFirst(DUNGEONS[r.place].name):'the cave'}. ${lootText(r.loot)==='nothing yet'&&!gearOf(r.loot).length?'The bag was still empty':`The bag is lost: ${bagText(r.loot)}`}`
  :(r.done?`cleared all of ${lowerFirst(DUNGEONS[r.place].name)} and brought back `:r.floors?`${r.back?'turned back in time, ':''}cleared ${floorsText(r.floors)} and brought back `:'came home from the first floor with ')+(r.floors?bagText(r.loot):'nothing');
const bagText = l=>lootText(l)+(gearOf(l).length?`, and ${andList(gearOf(l).map(k=>ITEMS[k].name))}`:'');
const goesAlong = party=>party.some(isMe);
const metHtml = met=>!met?.length?'':'<ul class="met">'+met.slice(-4).reverse().map(({id,floor,ok})=>`<li class="${ok?'got':''}">${ok?'✓':'✗'} Floor ${floorIn(floor)}. ${MEETINGS[id].name}, ${ok?'and somebody '+MEETINGS[id].done:`but nobody had ${skillName(MEETINGS[id].skill)} level ${meetLevel(floor)}`}</li>`).join('')+'</ul>';
const packNames = pack=>andList(Object.values(pack).map(k=>ITEMS[k].name.toLowerCase()));
const drinkName = k=>ITEMS[HEROES[k].drink].name.toLowerCase();

const heroRow = ([k,h])=>`<div class="card act" data-hero="${k}">${pic(heroIcon(k))}<div><h3>${h.name}</h3><p><span class="lvBox"></span><span class="st"></span></p></div>`
  +`<button class="go" data-invite="${k}">Invite<small></small></button></div>`;
// From top to bottom in the order you need it: where to, who comes along, what they eat, how dangerous it is, and go
const expeditionList = ()=>'<div id="crew"></div><div id="heroes"><h2>Waiting at the bar</h2><p class="hint">Adventurers come for their favourite drink. Just sell it: every few drinks one of them stays.</p><div class="cards">'+Object.entries(HEROES).map(heroRow).join('')+'</div></div><div id="crew2"></div>';

const MONSTER_LOOK = {'Cave rats':'caveRats','Bats':'bats','Giant spiders':'giantSpiders','Goblins':'goblins','Wolves':'wolves','Cave trolls':'caveTrolls','Wraiths':'wraiths','Shadows':'wraiths','Dragon whelps':'dragonWhelps','Stone giants':'caveTrolls','The cave troll':'caveTrolls','The goblin king':'goblins','The wraith lord':'wraiths','The old dragon':'dragonWhelps'};
function fightHtml(r){                     // your party in the cave, and what they are fighting
  const name = monsterOn(r.floor), look = MONSTER_LOOK[name];
  return `<div class="fight" style="background-image:url(img/cave-${r.place}.webp)"><div class="side">${r.party.map(h=>isMe(h)?`<span class="person">${meFigure()}</span>`:person(member(h).art)).join('')}</div>${look?`<div class="foe${isBoss(r.floor)?' boss':''}">${isBoss(r.floor)?painted(look):painted(look)+painted(look)}</div>`:''}</div>`;
}
function runHtml(r){                       // while a party is in the cave
  const max = runStat('health'), health = Math.min(r.health,max), withMe = goesAlong(r.party);
  const d = DUNGEONS[r.place], left = r.rest+(d.to-r.floor)*placeSec(r.place);
  return `<div class="card slot run">${fightHtml(r)}<div class="title"><h2>${d.name}</h2><b class="dbl">Floor ${floorIn(r.floor)} of ${d.to-d.from+1}</b></div><div class="bar"><i id="floorB"></i></div><p>Fighting ${monsterOn(r.floor).toLowerCase()}. Home in about ${timeText(Math.max(1,Math.ceil(left/60)))}, if everybody stays on their feet.</p>`
    +`<div class="line"><b>Health</b><span>${fmt(health)} of ${max}</span></div><div class="bar green"><i style="width:${health/max*100}%"></i></div></div>`
    +`<div class="card slot"><h3>In the bag</h3><p>${lootText(r.loot)[0].toUpperCase()+lootText(r.loot).slice(1)}.</p>${gearHtml(r.loot)}<p class="hint"><b>Nothing is yours until you are home.</b> When everybody falls, the bag is gone.</p>`
    +(withMe?`<p>Legend trail: ${trailPct(S.trail)}${trailFull()&&!hasLegend(r.loot)?'. <b>The chest at the end holds a legend.</b>':''}</p>`:'')+metHtml(r.met)+'</div>'
    +`<div class="card slot"><h3>When to turn back</h3>${retreatHtml(r.retreat)}<button class="go off" data-callback>${withMe?'Go home now':'Call them back'}</button><p class="hint">You paid ${fmt(r.paid)} gold.${packNames(r.pack)?` They took ${packNames(r.pack)} along.`:''}</p></div>`;
}
function packHtml(party,next=false){       // what they eat and drink on the way. next = the party is in the cave, so this is for the one after
  const n = party.length, row = t=>{
    const list = Object.keys(PACK).filter(k=>TREATS[k].kind===t&&(S.items[k]||S.made[k]||S.pack[t]===k));
    return list.map(k=>`<button data-pack="${k}" aria-pressed="${S.pack[t]===k}">${icon(k)}<span>${ITEMS[k].name}<small>${packText(k)} · ${fmt(S.items[k]||0)}×</small></span></button>`).join('');
  };
  const none = t=>{                        // nothing to choose yet: say what they like and how you get it
    const k = Object.keys(PACK).find(k=>TREATS[k].kind===t), from = sourceOf(k);
    return `<p class="hint">You have no ${t} that helps a party yet. The first one is ${ITEMS[k].name.toLowerCase()}, from ${skillName(from.skill)} level ${from.lvl}.</p>`;
  };
  const drinks = row('drink'), dishes = row('dish'), buttons = drinks+dishes, title = next?'Food and drink for your next party':'3. Food and drink', short = next?[]:Object.values(S.pack).filter(k=>(S.items[k]||0)<Math.max(1,n));
  return (buttons?`<h2>${title}</h2><div class="tiles pack" role="group" aria-label="${title}">${buttons}</div>`:`<h2>${title}</h2>`)+(drinks?'':none('drink'))+(dishes?'':none('dish'))
    +(!buttons?'':`<p class="hint">${short.length?`Not enough ${andList(short.map(k=>ITEMS[k].name.toLowerCase()))} for everybody, so they go without.`:next?'The party in the cave keeps what it took along. What you choose here is for the next one.':'One drink and one dish for everybody, every time you send a party. Guests leave enough for one trip. To save up for more, keep it all.'}</p>`)
    +Object.values(S.pack).map(k=>`<button class="plain" data-keep="${k}" aria-pressed="${!!S.keep[k]}">${S.keep[k]?'✓ Keeping':'Keep'} all ${ITEMS[k].name.toLowerCase()}${S.keep[k]?'. Tap to sell it again':''}</button>`).join(' ');
}
function placesHtml(){                     // where you can go
  return `<h2>1. Where to?</h2><div class="places">${Object.entries(DUNGEONS).map(([id,d])=>{
    const can = placeOpen(id), n = d.to-d.from+1;
    return `<button class="card" style="${placePicture('cave-'+id,'linear-gradient(#0000 20%,#1a100af2 62%)')}" data-place="${id}" aria-pressed="${S.place===id}" ${can?'':'disabled'}><b>${d.name}</b>${can?S.place===id?`<small>${d.text}</small>`:'':`<small>Opens at adventurer level ${d.hero}</small>`}`
      +`<span>${n} floors · ${fmt(n*d.kills)} monsters · ${timeText(Math.max(1,Math.round(n*placeSec(id)/60)))}</span></button>`;
  }).join('')}</div>`;
}
const oneIn = x=>'1 in '+fmt(Math.max(1,Math.round(1/x)));
function oddsText(id){                     // what one monster can leave behind
  const o = DUNGEONS[id].odds;
  return Object.keys(o).map(r=>`<span class="rar" style="--r:${RARITY[r].color}">${RARITY[r].name} ${oneIn(dropChance(o,r))}</span>`).join(' ');
}
const trailPct = x=>x>=1?'100%':x>0&&x<.0001?'less than 0.01%':`${+(Math.floor(x*1000+1e-6)/10||x*100).toFixed(x<.001?2:1)}%`;
function trailHtml(){                      // how far you are on the way to a certain legend
  const all = legendsIn(S.place), got = all.filter(k=>S.legends[k]).length, full = trailFull();
  return `<div class="trail${full?' full':''}"><h3>The legend trail</h3><div class="line"><p>${full?'The trail is full. <b>The next chest you open holds a legend.</b>':'At 100% the next chest holds a legend, for certain.'}</p><b>${trailPct(S.trail)}</b></div>`
    +`<div class="bar"><i style="width:${S.trail*100}%"></i></div><p class="hint">Every monster you fight yourself brings you closer, also when you lose. A whole trip here adds ${trailPct(tripTrail(S.place))}. Bring a legend home and the trail starts again. You have ${got} of the ${all.length} legends from here${got<all.length?', and new ones come first':''}.</p></div>`;
}
let scouted = {key:'',is:null};
function dangerHtml(party,pack){           // how dangerous it is, and when they turn back
  const key = [S.place,S.retreat,partyStat(party,'power',pack),partyStat(party,'health',pack),partyStat(party,'heal',pack)].join();
  if(scouted.key!==key)scouted = {key,is:scout(party,S.place,pack,S.retreat)};
  const {done,home,lost} = scouted.is, row = (n,text,c)=>`<div><span>${text}</span><b>${n>0&&n<.01?'under 1':Math.round(n*100)}%</b><div class="bar"><i style="width:${n*100}%;background:${c}"></i></div></div>`;
  return `<h2>4. How dangerous is it?</h2><div class="card danger">${row(done,'You clear it all, with the chest','#7fae62')}${row(home,'You turn back, and keep the bag','#ffcf78')}${row(lost,'You lose, and the bag is gone','#e2675a')}</div><h3>When do they turn back?</h3>${retreatHtml(S.retreat)}`
    +`<p class="hint">Does everybody fall? Then you lose all they found, and you need ${timeText(Math.max(1,Math.round(woundTime(S.place)/60)))} to recover. What you wear, and the xp you earned, you keep.</p>`;
}
const retreatHtml = now=>`<div class="seg" role="group" aria-label="When to turn back">${Object.keys(RETREAT).sort().map(x=>`<button data-retreat="${x}" aria-pressed="${+x===now}">${RETREAT[x]}</button>`).join('')}</div>`;
function partyHtml(party){                 // while you put a party together
  const who = party.map(member), withMe = goesAlong(party);
  const seats = Array.from({length:partySize()},(_,i)=>who[i]
    ?`<button class="card" data-remove="${i}">${personIcon(who[i])}${who[i].name}<small>${isMe(party[i])?'Stay home':'Send away'}</small></button>`
    :'<div class="free">Free seat</div>').join('');
  const pack = packFor(party), heal = partyStat(party,'heal',pack);
  const info = party.length
    ?`Power ${partyStat(party,'power',pack)} · health ${partyStat(party,'health',pack)}${heal?`, ${heal} back after every floor`:''} · wages ${fmt(partyWage(party))} gold`
    :'Choose who comes along from the adventurers at the bar. You only pay their wage.';
  const join = !withMe&&open('combat')?`<button class="plain" data-join ${party.length<partySize()?'':'disabled'}>${party.length<partySize()?'Go along yourself, for free':'Send somebody away to go along yourself'}</button>`:'';
  const last = S.lastRun;
  const loot = `<details class="card fold"><summary><b>What can you find here?</b></summary><p class="odds">Every monster can leave behind: ${oddsText(S.place)}</p><p>The chest after the last floor always has something to wear.</p>${trailHtml()}</details>`;
  const before = !last?'':`<details class="card fold"><summary><b>Last expedition</b>${last.record?' · a new record!':''}</summary><p>Your party ${runText(last)}. You paid ${fmt(last.paid)} gold.</p>${last.lost?'':gearHtml(last.loot)}${metHtml(last.met)}${S.bestFloor?`<p>Deepest so far: ${floorText(S.bestFloor)}</p>`:''}</details>`;
  return [before+placesHtml()+loot+`<h2>2. Who comes along?</h2><div class="crew${partySize()>3?' four':''}">${seats}</div><p>${info}</p>${join}${withMe||!open('combat')?'':'<p class="warn">You only find something to wear, and only learn, when you go along yourself.</p>'}`,
    packHtml(party)+(party.length?dangerHtml(party,pack):'')
    +`<button class="go big" data-send ${party.length&&!(withMe&&S.wound>0)?'':'disabled'}>${withMe?S.wound>0?`You are recovering, ${secondsText(S.wound)} to go`:'Go into the cave':'Send them into the cave'}</button>`];
}
function showExpedition(){
  const [top,bottom] = S.run?[runHtml(S.run),packHtml(S.party,true)]:partyHtml(S.party);
  setHtml($('crew'),top);
  setHtml($('crew2'),bottom);
  $('heroes').hidden = !!S.run||S.party.length>=partySize();       // nobody else fits, so there is nobody to choose
  const next = nextHero();                 // you see one adventurer ahead
  all('[data-hero]').forEach(row=>{
    const k = row.dataset.hero, h = HEROES[k], known = heroKnown(k), waiting = S.waiting[k]||0, b = row.querySelector('button'), m = member(hired(k));
    row.hidden = !known&&h!==next;
    row.classList.toggle('lock',!known);
    row.classList.toggle('last',!waiting);
    setHtml(row.querySelector('.lvBox'),label('Reputation '+h.reputation,known));
    setText(row.querySelector('.st'),known
      ?waiting?`${h.text} Power ${m.power} · health ${m.health} · ${waiting} waiting`:S.keep[h.drink]?`Nobody new comes while you keep ${drinkName(k)}.`:`Next one after ${drinksToGo(k)} more ${drinkName(k)} sold.`
      :`Drinks ${drinkName(k)}.`);
    setText(b.lastChild,known?`${fmt(h.wage)} gold`:'Not here yet');
    b.disabled = !known||!waiting||S.gold<h.wage||!!S.run||S.party.length>=partySize();
  });
}
