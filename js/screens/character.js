/* SCREENS, CHARACTER: your own character, what you wear, and the pop-up where you choose a name. */

/* ---------- THE SCREEN ---------- */
let wearSlot = 'weapon';                   // the part you are choosing something for
let wearAll = false;                       // everything in the list, or only what matters now
const WEAR_SHOWN = {ready:3,later:1,next:1};          // what you see at first: the best you can wear, what you have for later, and the next one to get
const wearRow = k=>`<div class="card act" data-wear="${k}">${picOf(k)}<div><h3 style="color:${RARITY[rarityOf(k)].color}">${ITEMS[k].name}</h3><p>${rarityOf(k)==='basic'?'':gearTag(k)} <span class="lvBox"></span><span class="fx">${wearText(k)}</span><span class="st"></span></p></div><button class="go" data-puton="${k}"></button></div>`;
function wearFrom(k){                      // where you get one you do not have yet
  const a = makerOf(plainOf(k)), cost = WEAR[k].cost;
  if(!a)return `In the shop for ${fmt(cost)} gold`;
  return `Made at ${skillName(a.skill.id)} level ${a.lvl}${cost?`, or in the shop for ${fmt(cost)} gold`:''}`;
}
const characterList = ()=>'<div class="card me" id="meCard"></div><div class="card slot" id="heroCard"></div><div id="wearList"><h2>What you wear</h2>'
  +`<div class="worn" id="worn" role="group" aria-label="What you want to change"></div><p class="hint" id="wearHint"></p><div class="cards">${WEAR_ORDER.map(wearRow).join('')}</div><button class="plain" id="wearMore" data-wearall></button></div>`;
const WEAR_HINT = {
  weapon:'Your weapon decides who you are: with a sword or a bow you fight, with a staff you cast spells. A sword is stronger, a bow helps you find rare things. With arrows from Crafting you fight faster with a bow.',
  armour:'Armour goes with a sword or a bow, and a robe goes with a staff.',
  cloak:'A cloak goes with everything. It helps you find rare things.',
  helmet:'A helmet goes with armour and with a robe.',
  jewel:'A jewel goes with everything.'
};
function showWear(){
  const fights = open('combat');
  $('wearList').hidden = !fights;
  if(!fights)return;
  setText($('wearHint'),WEAR_HINT[wearSlot]+' What you wear is not for sale.');
  setHtml($('worn'),Object.entries(SLOTS).map(([slot,name])=>{const k = S.wear[slot]; return `<button class="card ${k?'':'none'}" data-slot="${slot}" aria-pressed="${slot===wearSlot}"><span class="pic">${k?icon(k):''}</span>${k?ITEMS[k].name:'No '+name.toLowerCase()}</button>`}).join(''));
  const seen = {ready:[],later:[],next:[]}; let hidden = 0;
  all('[data-wear]').forEach((row,i)=>{
    const k = row.dataset.wear, w = WEAR[k], on = S.wear[w.slot]===k, have = S.items[k]||0, ready = canWear(k), b = row.querySelector('button');
    row.hidden = w.slot!==wearSlot||ITEMS[k].of&&!have&&!on||w.skill==='magic'&&!open('magic')&&!have&&!on;
    row.classList.toggle('on',on);
    row.classList.toggle('lock',!on&&(!have||!ready));
    row.style.order = on?0:have?ready?100-i:200+i:300+i;      // what you wear comes first, then what you can wear with the best on top
    setHtml(row.querySelector('.lvBox'),w.skill?levelLabel(w.skill,w.lvl,`${skillOf(w.skill).name} level ${w.lvl}`):'');
    setText(row.querySelector('.st'),on?'':have?`${fmt(have)} in stock`:wearFrom(k));
    setText(b,on?'Take off':!have?'None yet':ready?'Wear':'Locked');
    b.classList.toggle('on',on);
    b.disabled = !on&&(!ready||!have);
    if(!row.hidden&&!on)seen[have?ready?'ready':'later':'next'].push(row);
  });
  seen.ready.reverse();                     // the list goes from weak to strong
  for(const kind in seen)seen[kind].slice(WEAR_SHOWN[kind]).forEach(row=>{hidden++; row.hidden = !wearAll});
  $('wearMore').hidden = !hidden;
  setText($('wearMore'),wearAll?'Show less':`Show ${hidden} more`);
}
function showHero(){                       // your adventurer level, and the points you can spend
  $('heroCard').hidden = !open('combat');
  const l = heroLevel(), n = heroPoints(), spent = l-1-n, next = Object.values(DUNGEONS).find(d=>d.hero>l);
  setHtml($('heroCard'),`<div class="title"><h2>Adventurer level ${l}</h2>${n?`<b class="dbl">${n} ${n===1?'point':'points'} to spend</b>`:''}</div>`
    +`<div class="bar"><i style="width:${l>=MAX_LEVEL?'100%':percent(S.hero.xp-heroNeed(l),heroNeed(l+1)-heroNeed(l))}"></i></div>`
    +`<p>${l>=MAX_LEVEL?'This is the highest level.':`${fmt(heroNeed(l+1)-S.hero.xp)} xp to level ${l+1}. You earn it on expeditions you join yourself.`}${next?` At level ${next.hero} you can enter ${lowerFirst(next.name)}.`:''}</p>`
    +`<div class="traits">${Object.entries(TRAITS).map(([t,x])=>`<div>${painted(t)}<span><b>${x.name} ${S.hero[t]}</b><small>${S.hero[t]?x.text(S.hero[t]):x.text(1)+' a point'}</small></span><button class="go" data-trait="${t}" aria-label="One more point in ${x.name}" ${n?'':'disabled'}>+1</button></div>`).join('')}</div>`
    +(spent?`<button class="plain" data-resetpoints ${S.run||S.gold<resetCost()?'disabled':''}>Spend them again for ${fmt(resetCost())} gold</button>${S.run?'<p class="hint">Your party is in the cave. You can do this when they are back.</p>':S.gold<resetCost()?`<p class="hint">You need ${fmt(resetCost()-S.gold)} more gold for this.</p>`:''}`:''));
}
function showMe(){
  const x = totalXp(), l = characterLevel(), me = member({kind:'me'});
  setHtml($('meCard'),`<div class="portrait">${meFigure()}</div><div><h2>${S.me.name||'No name yet'}</h2><p>Reputation ${l}</p><div class="bar"><i style="width:${levelWidth(x,l,CHARACTER_FACTOR)}"></i></div>`
    +`<p>${l>=MAX_LEVEL?'This is the highest reputation.':`${fmt(Math.max(0,xpFor(l+1)*CHARACTER_FACTOR-x))} xp to ${l+1}`}</p>`
    +(open('combat')?`<p><b>${me.style==='magic'?'Mage':'Fighter'}</b><br>Power ${me.power} · health ${me.health}${me.heal?`<br>Heals ${me.heal} after every floor`:''}</p>`:'<p>You can wear weapons and armour when you can fight. That comes together with the expeditions.</p>')
    +'<button class="plain" data-look>Change your name</button></div>');
  showHero();
  showWear();
}

/* ---------- THE POP-UP ---------- */
// The look you chose before stays in your save. The painted character looks the same for everybody, for now
function openMe(){
  $('meName').value = S.me.name;
  setText($('meMsg'),'');
  $('me').showModal();
  $('me').scrollTop = 0;
}
function saveMe(){
  if(!changeMe({...S.me,name:$('meName').value})){
    setText($('meMsg'),'Give your character a name first.');
    $('meName').focus();
    return;
  }
  $('me').close();
  render(); save();
}
$('meOk').onclick = saveMe;
$('meName').onkeydown = e=>{if(e.key==='Enter'&&!e.isComposing)saveMe()};
$('meName').oninput = ()=>setText($('meMsg'),'');
$('meLater').onclick = ()=>$('me').close();
$('me').onclose = ()=>{S.meFound = true; save()};          // it comes by itself only once
