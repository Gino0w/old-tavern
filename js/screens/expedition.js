/* SCREENS, EXPEDITION: your party, the adventurers at the bar and the cave. */

/* ---------- EXPEDITION SCREEN ---------- */
const lootText = l=>[[l.gold,'gold'],[l.coal,'coal'],[l.ironOre,'iron ore']]
  .filter(([n])=>n).map(([n,name])=>`${fmt(n)} ${name}`).join(', ')||'nothing yet';
const floorsText = n=>`${n} floor${n===1?'':'s'}`;
const runText = r=>r.floors?`cleared ${floorsText(r.floors)} and brought back ${lootText(r.loot)}`:'fled from the first floor with nothing';
const goesAlong = party=>party.some(isMe);
const drinkName = k=>ITEMS[HEROES[k].drink].name.toLowerCase();

const heroRow = ([k,h])=>`<div class="rec" data-hero="${k}">${heroIcon(k)}<div><b>${h.name}</b> <span class="lvBox"></span><p></p></div>`
  +`<button class="go sell" data-invite="${k}">Invite<small></small></button></div>`;
const expeditionList = ()=>'<div class="slot" id="crew"></div><h2>Waiting at the bar</h2><p class="hint">Adventurers come for their favourite drink. Just sell it: every few drinks one of them stays. You do not have to keep any drinks yourself.</p>'+Object.entries(HEROES).map(heroRow).join('');

function runHtml(r){                       // while a party is in the cave
  const max = partyStat(r.party,'health'), withMe = goesAlong(r.party);
  const monster = isBoss(r.floor)?'the cave troll':MONSTERS[r.floor%MONSTERS.length].toLowerCase();
  return `<h2>Floor ${r.floor}: ${monster}</h2>`
    +`<div class="crew${r.party.length>3?' four':''}">${r.party.map(member).map(m=>`<div>${personIcon(m)}${m.name}</div>`).join('')}</div>`
    +`<p>Health ${fmt(r.health)} of ${max}</p><div class="bar"><i style="width:${r.health/max*100}%;background:#7fae62"></i></div>`
    +'<p>Next floor</p><div class="bar"><i id="floorB"></i></div>'
    +`<p>You paid ${fmt(r.paid)} gold. Found so far: ${lootText(r.loot)}. ${withMe?'You':'They'} flee when ${withMe?'your':'their'} health runs out, and you keep the loot.${withMe?` You earn ${skillName(myStyle())} xp for every floor, and you can keep working in the meantime.`:''}</p>`;
}
function partyHtml(party){                 // while you put a party together
  const who = party.map(member), withMe = goesAlong(party);
  const seats = Array.from({length:partySize()},(_,i)=>who[i]
    ?`<button data-remove="${i}">${personIcon(who[i])}${who[i].name}<small>${isMe(party[i])?'Stay home':'Send away'}</small></button>`
    :'<div class="free">Free seat</div>').join('');
  const info = party.length
    ?`Power ${partyStat(party,'power')} · health ${partyStat(party,'health')} · wages ${fmt(partyWage(party))} gold`
    :'Choose who comes along from the adventurers at the bar. You only pay their wage.';
  const join = !withMe&&open('combat')?`<button class="plain" data-join ${party.length<partySize()?'':'disabled'}>${party.length<partySize()?'Go along yourself, for free':'Send somebody away to go along yourself'}</button>`:'';
  const last = S.lastRun;
  return `<h2>Your party</h2><div class="crew${partySize()>3?' four':''}">${seats}</div><p>${info}</p>${join}`
    +`<button class="go" data-send ${party.length?'':'disabled'}>${withMe?'Go into the cave':'Send them into the cave'}</button>`
    +(last?`<p>Last expedition: your party ${runText(last)}. You paid ${fmt(last.paid)} gold.${last.record?' A new record!':''}</p>`:'')
    +(S.bestFloor?`<p>Record: ${floorsText(S.bestFloor)}</p>`:'');
}
function showExpedition(){
  setHtml($('crew'),S.run?runHtml(S.run):partyHtml(S.party));
  all('[data-hero]').forEach(row=>{
    const k = row.dataset.hero, h = HEROES[k], known = heroKnown(k), waiting = S.waiting[k]||0, b = row.querySelector('button'), m = member(hired(k));
    row.classList.toggle('lock',!known);
    setHtml(row.querySelector('.lvBox'),label('Reputation '+h.reputation,known));
    setText(row.querySelector('p'),known
      ?`${h.text} Power ${m.power} · health ${m.health} · ${waiting?`${waiting} waiting`:`next one after ${drinksToGo(k)} more ${drinkName(k)} sold`}`
      :`Drinks ${drinkName(k)}.`);
    setText(b.lastChild,known?`${fmt(h.wage)} gold`:'Not here yet');
    b.disabled = !known||!waiting||S.gold<h.wage||!!S.run||S.party.length>=partySize();
  });
}
