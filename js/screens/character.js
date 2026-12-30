/* SCREENS, CHARACTER: your own character, and the pop-up where you choose a name and a look. */

/* ---------- THE SCREEN ---------- */
const wearRow = k=>`<div class="rec" data-wear="${k}">${icon(k)}<div><b>${ITEMS[k].name}</b> <span class="lvBox"></span><p><span class="fx">${wearText(k)}</span><span class="st"></span></p></div><button class="go" data-puton="${k}"></button></div>`;
const characterList = ()=>'<div class="slot me" id="meCard"></div><p class="hint" id="wearHint"></p><div class="part" id="wearList">'
  +Object.entries(SLOTS).map(([slot,name])=>`<h2>${name}</h2>`+WEAR_ORDER.filter(k=>WEAR[k].slot===slot).map(wearRow).join('')).join('')+'</div>';
function showWear(){
  const fights = open('combat');
  setText($('wearHint'),fights?'Your weapon decides who you are: with a sword you fight, with a staff you cast spells. Armour goes with a sword and a robe with a staff. The smith makes most of it, and the grocer sells the robes. Sometimes a piece turns out fine, or even a masterwork. What you wear is not for sale, and nobody buys your best one of every kind.':'You can wear a weapon, armour and a jewel when you can fight. That comes together with the expeditions.');
  $('wearList').hidden = !fights;
  if(fights)all('[data-wear]').forEach(row=>{
    const k = row.dataset.wear, w = WEAR[k], on = S.wear[w.slot]===k, have = S.items[k]||0, ready = canWear(k), b = row.querySelector('button'), a = makerOf(plainOf(k));
    row.hidden = ITEMS[k].of&&!have&&!on||w.skill==='magic'&&!open('magic')&&!have&&!on;
    row.classList.toggle('on',on);
    row.classList.toggle('lock',!on&&!have);
    setHtml(row.querySelector('.lvBox'),w.skill?levelLabel(w.skill,w.lvl,`${skillOf(w.skill).name} level ${w.lvl}`):'');
    setText(row.querySelector('.st'),on?'You wear this':have?`${fmt(have)} in stock`:a?`None yet. Made at smithing level ${a.lvl}`:`None yet. The grocer sells it for ${fmt(w.cost)} gold`);
    setText(b,on?'Take off':ready?'Wear':'Locked');
    b.disabled = !on&&(!ready||!have);
  });
}
function showMe(){
  const x = totalXp(), l = characterLevel(), me = member({kind:'me'});
  showWear();
  setHtml($('meCard'),`${meIcon(S.me)}<div><h2>${S.me.name||'No name yet'}</h2><p>Reputation ${l}</p><div class="bar"><i style="width:${levelWidth(x,l,CHARACTER_FACTOR)}"></i></div>`
    +`<p>${l>=MAX_LEVEL?'This is the highest reputation.':`${fmt(Math.max(0,xpFor(l+1)*CHARACTER_FACTOR-x))} xp to reputation ${l+1}. All your skills count.`}</p>`
    +(open('combat')?`<p>On an expedition you are a ${me.style==='magic'?'mage':'fighter'}: power ${me.power} · health ${me.health}${me.heal?` · heals ${me.heal} after every floor`:''}</p>`:'')
    +'<button class="go" data-look>Change name or look</button></div>');
}

/* ---------- THE POP-UP ---------- */
let draft = null;                          // what you are choosing. Nothing changes until you save it
const lookButton = (part,k,[name,color])=>`<button type="button" data-part="${part}" data-pick="${k}" aria-label="${name}" title="${name}">`
  +(color?`<i style="background:${color}"></i>`:meHead({...draft,[part]:k}))+'</button>';
function showDraft(){
  setHtml($('mePic'),meIcon(draft));
  setHtml($('meParts'),Object.entries(LOOKS).map(([part,{name,options}])=>
    `<div role="group" aria-label="${name}"><b>${name}</b><div class="picks">${Object.entries(options).map(([k,o])=>lookButton(part,k,o)).join('')}</div></div>`).join(''));
  all('#meParts button').forEach(b=>b.setAttribute('aria-pressed',draft[b.dataset.part]===b.dataset.pick));
}
function openMe(){
  draft = {...S.me};
  $('meName').value = draft.name;
  setText($('meMsg'),'');
  showDraft();
  $('me').showModal();
  $('me').scrollTop = 0;
}
$('meParts').onclick = e=>{
  const b = e.target.closest('button');
  if(!b)return;
  const {part,pick} = b.dataset;
  draft[part] = pick;
  showDraft();
  $('meParts').querySelector(`[data-part="${part}"][data-pick="${pick}"]`).focus({preventScroll:true});      // the buttons are drawn again
};
function saveMe(){
  if(!changeMe({...draft,name:$('meName').value})){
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
