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
const metHtml = met=>!met?.length?'':'<ul class="met">'+met.slice(-4).reverse().map(({id,floor,ok})=>`<li class="${ok?'got':''}">${ok?'✓':'✗'} Floor ${floor}. ${MEETINGS[id].name}, ${ok?'and somebody '+MEETINGS[id].done:`but nobody had ${skillName(MEETINGS[id].skill)} level ${meetLevel(floor)}`}</li>`).join('')+'</ul>';
const packNames = pack=>andList(Object.values(pack).map(k=>ITEMS[k].name.toLowerCase()));
const drinkName = k=>ITEMS[HEROES[k].drink].name.toLowerCase();

const heroRow = ([k,h])=>`<div class="rec" data-hero="${k}">${heroIcon(k)}<div><b>${h.name}</b> <span class="lvBox"></span><p></p></div>`
  +`<button class="go sell" data-invite="${k}">Invite<small></small></button></div>`;
const expeditionList = ()=>'<div class="slot" id="crew"></div><h2>Waiting at the bar</h2><p class="hint">Adventurers come for their favourite drink. Just sell it: every few drinks one of them stays.</p>'+Object.entries(HEROES).map(heroRow).join('');

function runHtml(r){                       // while a party is in the cave
  const max = runStat('health'), health = Math.min(r.health,max), withMe = goesAlong(r.party);
  const d = DUNGEONS[r.place], left = r.rest+(d.to-r.floor)*placeSec(r.place);
  return `<h2>${d.name}</h2><p><b>Floor ${r.floor} of ${d.to}: ${monsterOn(r.floor).toLowerCase()}</b></p>`
    +`<div class="crew${r.party.length>3?' four':''}">${r.party.map(member).map(m=>`<div>${personIcon(m)}${m.name}</div>`).join('')}</div>`
    +`<p>Health ${fmt(health)} of ${max}</p><div class="bar"><i style="width:${health/max*100}%;background:#7fae62"></i></div>`
    +`<p>Home in about ${timeText(Math.max(1,Math.ceil(left/60)))}, if everybody stays on their feet</p>`+'<div class="bar"><i id="floorB"></i></div>'
    +`<p>You paid ${fmt(r.paid)} gold. Found so far: ${lootText(r.loot)}. ${packNames(r.pack)?`They had ${packNames(r.pack)} with them. `:''}<b>Nothing is yours until you are home.</b> Does everybody fall, then the bag is gone.</p>${retreatHtml(r.retreat)}`+gearHtml(r.loot)
    +(withMe?`<p>Legend trail: ${trailPct(S.trail)}${trailFull()&&!hasLegend(r.loot)?'. <b>The chest at the end holds a legend.</b>':''}</p>`:'')+metHtml(r.met)+`<button class="plain" data-callback>${withMe?'Go home now':'Call them back'}</button>`+packHtml(S.party,true);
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
  const drinks = row('drink'), dishes = row('dish'), buttons = drinks+dishes, title = `Food and drink for ${next?'your next party':'the party'}`, short = next?[]:Object.values(S.pack).filter(k=>(S.items[k]||0)<Math.max(1,n));
  return (buttons?`<div class="wood seeds pack" role="group" aria-label="${title}"><b>${title}</b>${buttons}</div>`:`<h2>${title}</h2>`)+(drinks?'':none('drink'))+(dishes?'':none('dish'))
    +(!buttons?'':`<p>${short.length?`Not enough ${andList(short.map(k=>ITEMS[k].name.toLowerCase()))} for everybody, so they go without.`:next?'The party in the cave keeps what it took along. What you choose here is for the next one.':'One drink and one dish for everybody, every time you send a party. Guests leave enough for one trip. To save up for more, keep it all.'}</p>`)
    +Object.values(S.pack).map(k=>`<button class="plain" data-keep="${k}" aria-pressed="${!!S.keep[k]}">${S.keep[k]?'✓ Keeping':'Keep'} all ${ITEMS[k].name.toLowerCase()}${S.keep[k]?'. Tap to sell it again':''}</button>`).join(' ');
}
function placesHtml(){                     // where you can go
  return `<h2>Where to?</h2><div class="places">${Object.entries(DUNGEONS).map(([id,d])=>{
    const can = placeOpen(id), n = d.to-d.from+1;
    return `<button data-place="${id}" aria-pressed="${S.place===id}" ${can?'':'disabled'}><b>${d.name}</b><small>${can?d.text:`Opens at adventurer level ${d.hero}`}</small>`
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
  return `<div class="trail${full?' full':''}"><h2>The legend trail</h2><div class="line"><p>${full?'The trail is full. <b>The next chest you open holds a legend.</b>':'At 100% the next chest holds a legend, for certain.'}</p><b>${trailPct(S.trail)}</b></div>`
    +`<div class="bar"><i style="width:${S.trail*100}%"></i></div><p class="hint">Every monster you fight yourself brings you closer, also when you lose. A whole trip here adds ${trailPct(tripTrail(S.place))}. Bring a legend home and the trail starts again. You have ${got} of the ${all.length} legends from here${got<all.length?', and new ones come first':''}.</p></div>`;
}
let scouted = {key:'',is:null};
function dangerHtml(party,pack){           // how dangerous it is, and when they turn back
  const key = [S.place,S.retreat,partyStat(party,'power',pack),partyStat(party,'health',pack),partyStat(party,'heal',pack)].join();
  if(scouted.key!==key)scouted = {key,is:scout(party,S.place,pack,S.retreat)};
  const {done,home,lost} = scouted.is, row = (n,text,c)=>`<div><span>${text}</span><b>${n>0&&n<.01?'under 1':Math.round(n*100)}%</b><div class="bar"><i style="width:${n*100}%;background:${c}"></i></div></div>`;
  return `<h2>How dangerous is it?</h2><div class="danger">${row(done,'You clear it all, with the chest','#7fae62')}${row(home,'You turn back, and keep the bag','#ffcf78')}${row(lost,'You lose, and the bag is gone','#e2675a')}</div>${retreatHtml(S.retreat)}`
    +`<p class="hint">Does everybody fall? Then you lose all they found, and you need ${timeText(Math.max(1,Math.round(woundTime(S.place)/60)))} to recover. What you wear, and the xp you earned, you keep.</p>`;
}
const retreatHtml = now=>`<div class="sub retreat" role="group" aria-label="When to turn back">${Object.keys(RETREAT).sort().map(x=>`<button data-retreat="${x}" aria-pressed="${+x===now}">${RETREAT[x]}</button>`).join('')}</div>`;
function partyHtml(party){                 // while you put a party together
  const who = party.map(member), withMe = goesAlong(party);
  const seats = Array.from({length:partySize()},(_,i)=>who[i]
    ?`<button data-remove="${i}">${personIcon(who[i])}${who[i].name}<small>${isMe(party[i])?'Stay home':'Send away'}</small></button>`
    :'<div class="free">Free seat</div>').join('');
  const pack = packFor(party), heal = partyStat(party,'heal',pack);
  const info = party.length
    ?`Power ${partyStat(party,'power',pack)} · health ${partyStat(party,'health',pack)}${heal?`, ${heal} back after every floor`:''} · wages ${fmt(partyWage(party))} gold`
    :'Choose who comes along from the adventurers at the bar. You only pay their wage.';
  const join = !withMe&&open('combat')?`<button class="plain" data-join ${party.length<partySize()?'':'disabled'}>${party.length<partySize()?'Go along yourself, for free':'Send somebody away to go along yourself'}</button>`:'';
  const last = S.lastRun;
  return placesHtml()+`<p class="odds">Every monster can leave behind: ${oddsText(S.place)}</p><p class="hint">The chest after the last floor always has something to wear.</p>${trailHtml()}${withMe?'':'<p class="warn">You only find something to wear, and only learn, when you go along yourself.</p>'}<h2>Your party</h2><div class="crew${partySize()>3?' four':''}">${seats}</div><p>${info}</p>${join}${packHtml(party)}${party.length?dangerHtml(party,pack):''}`
    +`<button class="go" data-send ${party.length&&!(withMe&&S.wound>0)?'':'disabled'}>${withMe?S.wound>0?`You are recovering, ${secondsText(S.wound)} to go`:'Go into the cave':'Send them into the cave'}</button>`
    +(last?`<p>Last expedition: your party ${runText(last)}. You paid ${fmt(last.paid)} gold.${last.record?' A new record!':''}</p>${last.lost?'':gearHtml(last.loot)}${metHtml(last.met)}`:'')
    +(S.bestFloor?`<p>Deepest floor so far: ${S.bestFloor}</p>`:'');
}
function showExpedition(){
  setHtml($('crew'),S.run?runHtml(S.run):partyHtml(S.party));
  all('[data-hero]').forEach(row=>{
    const k = row.dataset.hero, h = HEROES[k], known = heroKnown(k), waiting = S.waiting[k]||0, b = row.querySelector('button'), m = member(hired(k));
    row.classList.toggle('lock',!known);
    setHtml(row.querySelector('.lvBox'),label('Reputation '+h.reputation,known));
    setText(row.querySelector('p'),known
      ?`${h.text} Power ${m.power} · health ${m.health} · ${waiting?`${waiting} waiting`:S.keep[h.drink]?`nobody new comes while you keep ${drinkName(k)}`:`next one after ${drinksToGo(k)} more ${drinkName(k)} sold`}`
      :`Drinks ${drinkName(k)}.`);
    setText(b.lastChild,known?`${fmt(h.wage)} gold`:'Not here yet');
    b.disabled = !known||!waiting||S.gold<h.wage||!!S.run||S.party.length>=partySize();
  });
}
