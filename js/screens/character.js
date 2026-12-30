/* SCREENS, CHARACTER: your own character, and the pop-up where you choose a name and a look. */

/* ---------- THE SCREEN ---------- */
const characterList = ()=>'<div class="slot me" id="meCard"></div>';
function showMe(){
  const x = totalXp(), l = characterLevel();
  setHtml($('meCard'),`${meIcon(S.me)}<div><h2>${S.me.name||'No name yet'}</h2><p>Reputation ${l}</p><div class="bar"><i style="width:${levelWidth(x,l,CHARACTER_FACTOR)}"></i></div>`
    +`<p>${l>=MAX_LEVEL?'This is the highest reputation.':`${fmt(Math.max(0,xpFor(l+1)*CHARACTER_FACTOR-x))} xp to reputation ${l+1}. All your skills count.`}</p>`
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
