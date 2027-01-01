/* SCREENS, EXPEDITION: your party, the adventurers at the bar and the cave. */

/* ---------- EXPEDITION SCREEN ---------- */
const lootText = l=>Object.entries(l).filter(([,n])=>n).map(([k,n])=>`${fmt(n)} ${k==='gold'?k:ITEMS[k].name.toLowerCase()}`).join(', ')||'nothing yet';
const floorsText = n=>`${n} floor${n===1?'':'s'}`;
const runText = r=>r.floors?`cleared ${floorsText(r.floors)} and brought back ${lootText(r.loot)}`:'came back from the first floor with nothing';
const goesAlong = party=>party.some(isMe);
const metHtml = met=>!met?.length?'':'<ul class="met">'+met.slice(-4).reverse().map(({id,floor,ok})=>`<li class="${ok?'got':''}">${ok?'✓':'✗'} Floor ${floor}. ${MEETINGS[id].name}, ${ok?'and somebody '+MEETINGS[id].done:`but nobody had ${skillName(MEETINGS[id].skill)} level ${meetLevel(floor)}`}</li>`).join('')+'</ul>';
const packNames = pack=>andList(Object.values(pack).map(k=>ITEMS[k].name.toLowerCase()));
const drinkName = k=>ITEMS[HEROES[k].drink].name.toLowerCase();

const heroRow = ([k,h])=>`<div class="rec" data-hero="${k}">${heroIcon(k)}<div><b>${h.name}</b> <span class="lvBox"></span><p></p></div>`
  +`<button class="go sell" data-invite="${k}">Invite<small></small></button></div>`;
const expeditionList = ()=>'<div class="slot" id="crew"></div><h2>Waiting at the bar</h2><p class="hint">Adventurers come for their favourite drink. Just sell it: every few drinks one of them stays.</p>'+Object.entries(HEROES).map(heroRow).join('');

function runHtml(r){                       // while a party is in the cave
  const max = runStat('health'), withMe = goesAlong(r.party);
  return `<h2>Floor ${r.floor}: ${monsterOn(r.floor).toLowerCase()}</h2>`
    +`<div class="crew${r.party.length>3?' four':''}">${r.party.map(member).map(m=>`<div>${personIcon(m)}${m.name}</div>`).join('')}</div>`
    +`<p>Health ${fmt(r.health)} of ${max}</p><div class="bar"><i style="width:${r.health/max*100}%;background:#7fae62"></i></div>`
    +`<p>This floor takes ${secondsText(floorSec(r.floor))}</p>`+'<div class="bar"><i id="floorB"></i></div>'
    +`<p>You paid ${fmt(r.paid)} gold. Found so far: ${lootText(r.loot)}. ${packNames(r.pack)?`They had ${packNames(r.pack)} with them. `:''}${withMe?'You':'They'} flee when ${withMe?'your':'their'} health runs out, and you keep the loot.${withMe?` You earn ${skillName(myStyle())} xp for every floor, and you can keep working in the meantime.`:''}</p>`
    +metHtml(r.met)+`<button class="plain" data-callback>${withMe?'Go home now':'Call them back'}</button>`;
}
function packHtml(party){                  // what they eat and drink on the way
  const n = party.length, row = t=>{
    const list = Object.keys(PACK).filter(k=>TREATS[k].kind===t&&(S.items[k]||S.made[k]||S.pack[t]===k));
    return list.map(k=>`<button data-pack="${k}" aria-pressed="${S.pack[t]===k}">${icon(k)}<span>${ITEMS[k].name}<small>${packText(k)} · ${fmt(S.items[k]||0)}×</small></span></button>`).join('');
  };
  const buttons = row('drink')+row('dish'), short = Object.values(S.pack).filter(k=>(S.items[k]||0)<Math.max(1,n));
  return !buttons?'':`<div class="wood seeds pack" role="group" aria-label="Food and drink for the party"><b>Food and drink for the party</b>${buttons}</div>`
    +`<p>${short.length?`Not enough ${andList(short.map(k=>ITEMS[k].name.toLowerCase()))} for everybody, so they go without.`:'One drink and one dish for everybody, every time you send a party. Guests leave enough for one trip. To save up for more, keep it all.'}</p>`
    +Object.values(S.pack).map(k=>`<button class="plain" data-keep="${k}" aria-pressed="${!!S.keep[k]}">${S.keep[k]?'✓ Keeping':'Keep'} all ${ITEMS[k].name.toLowerCase()}${S.keep[k]?'. Tap to sell it again':''}</button>`).join(' ');
}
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
  return `<h2>Your party</h2><div class="crew${partySize()>3?' four':''}">${seats}</div><p>${info}</p>${join}${packHtml(party)}`
    +`<button class="go" data-send ${party.length?'':'disabled'}>${withMe?'Go into the cave':'Send them into the cave'}</button>`
    +(last?`<p>Last expedition: your party ${runText(last)}. You paid ${fmt(last.paid)} gold.${last.record?' A new record!':''}</p>${metHtml(last.met)}`:'')
    +(S.bestFloor?`<p>Record: ${floorsText(S.bestFloor)}</p>`:'');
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
