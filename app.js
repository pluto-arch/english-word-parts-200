(()=>{
'use strict';
const deck=window.WORD_PARTS_DECK,E=window.ReviewEngine,$=id=>document.getElementById(id);
if(!Array.isArray(deck)||!E){$('empty').hidden=false;$('empty').textContent='卡片数据没有加载，请刷新页面。';return;}
const key='word-parts-200-v1';
function load(){
 try{
  const x=JSON.parse(localStorage.getItem(key)||'{}');
  const ids=new Set(deck.map(c=>c.id));
  return {saved:Object.fromEntries(Object.entries(x.saved||{}).filter(([id,v])=>ids.has(id)&&v===true)),seen:Object.fromEntries(Object.entries(x.seen||{}).filter(([id,v])=>ids.has(id)&&v&&Number.isFinite(v.due)&&Number.isInteger(v.level)&&v.level>=0&&v.level<=5))};
 }catch(_){return {saved:{},seen:{}};}
}
let state=load();
let warned=false,storageUnavailable=false;
function persist(){
 try{localStorage.setItem(key,JSON.stringify(state));}
 catch(_){storageUnavailable=true;if(!warned){toast('此浏览器不允许保存，本次可继续复习。');warned=true;}}
}
const labels={prefix:'前缀',suffix:'后缀',root:'词根'};
const explanations={prefix:'前缀 · 加在词的前面',suffix:'后缀 · 加在词的末尾',root:'词根',saved:'我的收藏'};
const view={tab:'prefix',scope:'both',index:0,query:''}, lastIndex={prefix:0,suffix:0,root:0,saved:0};
let current=[],review=null, focusBack=null,toastTimer;
const el=(tag,cls,content)=>{
 const x=document.createElement(tag);if(cls)x.className=cls;if(content!==undefined)x.textContent=content;return x;
};
function toast(text){
 const d=$('toast');d.textContent=text;d.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>d.hidden=true,2200);
}
function displayWord(example,word=example.word){
 const frag=document.createDocumentFragment();let end=0;
 for(const [a,b,c] of example.spans){
  if(a>end)frag.append(word.slice(end,a));
  const primary=a===example.target[0]&&b===example.target[1]&&c===example.target[2];
  const part=el('mark','part '+c+(primary?' primary-part':''),word.slice(a,b));
  part.title=labels[c];frag.append(part);end=b;
 }
 if(end<word.length)frag.append(word.slice(end));
 return frag;
}
function matchedSentence(card){
 const p=el('p');p.lang='en';const f=card.examples.find(x=>x.word===card.sentenceWord)||card.examples[0];
 const start=card.sentence.toLowerCase().indexOf(f.word.toLowerCase());
 if(start<0){p.textContent=card.sentence;return p;}
 // The deck builder guarantees a whole-word hit. Ignore earlier substrings such as "act" in 'actually'.
 const re=new RegExp('(^|[^A-Za-z0-9-])('+f.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![A-Za-z0-9-])','i');
 const m=re.exec(card.sentence);if(!m){p.textContent=card.sentence;return p;}
 const at=m.index+m[1].length; p.append(card.sentence.slice(0,at),displayWord(f,m[2]),card.sentence.slice(at+m[2].length));
 return p;
}
function sound(txt){
 try{
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){toast('当前浏览器不支持例句朗读。');return;}
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(txt);u.lang='en-US';u.rate=.88;
  u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('当前设备没能播放英文语音。');};
  window.speechSynthesis.speak(u);
 }catch(_){toast('当前设备没能播放英文语音。');}
}
function sentenceBox(c){
 const b=el('div','sentence'),tag=el('div','sentence-tag');
 tag.append(el('span','','IT 例句'));
 if('speechSynthesis' in window){
  const play=el('button','speak','朗读');play.type='button';play.setAttribute('aria-label','朗读 '+c.form+' 的例句');play.onclick=()=>sound(c.sentence);tag.append(play);
 }
 b.append(tag,matchedSentence(c),el('p','',c.translation));return b;
}
const english=(tag,cls,content)=>{const n=el(tag,cls,content);n.lang='en';return n;};
const studyLevels=['高中基础','四级进阶','六级拓展','原卡补充'];
function breakdown(c,ex){
 const info=ex.study,box=el('div','word-breakdown');
 const split=el('div','split-line');
 const root=ex.word.slice(ex.target[0],ex.target[1]).toLowerCase();
 split.append(el('span','split-label',info.mode));
 info.parts.forEach(([term,meaning],i)=>{
  if(i)split.append(el('span','split-plus',' + '));
  const part=el('span','split-piece');
  const key=el('b','',term);key.lang='en';
  if(term.toLowerCase().includes(root))key.className='split-root';
  part.append(key,english('span','split-gloss',' ('+meaning+')'));split.append(part);
 });
 box.append(split);
 if(info.why)box.append(english('p','split-tip','→ '+info.why));
 return box;
}
function addPronunciation(line,ex){
 if(!ex.ipa)return;
 const sound=el('span','ipa');
 sound.setAttribute('aria-label','美式音标');
 const entries=Array.isArray(ex.ipa)?ex.ipa:[['',ex.ipa]];
 for(const [tag,value] of entries){
  const item=el('span','ipa-item'), chars=el('span','ipa-value','/'+value+'/');chars.lang='en-US';
  if(tag)item.append(el('span','ipa-tag',tag));
  item.append(chars);sound.append(item);
 }
 line.append(sound);
}
function wordContext(card,ex){
 const box=el('div','word-context'),p=el('p','context-sentence');p.lang='en';
 const re=new RegExp('(^|[^A-Za-z0-9])('+ex.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![A-Za-z0-9])','i');
 const m=re.exec(ex.context);
 if(m){const at=m.index+m[1].length;p.append(ex.context.slice(0,at),displayWord(ex,m[2]),ex.context.slice(at+m[2].length));}
 else p.textContent=ex.context;
 box.append(p);
 if('speechSynthesis' in window){
  const play=el('button','speak word-speak','朗读');play.type='button';play.setAttribute('aria-label','朗读 '+ex.word+' 的例句');play.onclick=()=>sound(ex.context);box.append(play);
 }
 const zh=ex.context===card.sentence?card.translation:ex.context===card.speaking?.en?card.speaking.zh:null;
 if(zh)box.append(el('p','context-translation',zh));
 return box;
}
function examples(c,onlyFirst=false,withMeaning=true,extra=false){
 const w=el('div','words');let lastTier=-1;
 for(const ex of (extra?c.examples.slice(3):c.examples.slice(0,onlyFirst?1:3))){
  if(ex.study&&withMeaning&&ex.study.level!==lastTier){
   lastTier=ex.study.level;
   w.append(el('p','study-tier tier-'+lastTier,studyLevels[lastTier]));
  }
  const line=el('p','word-row'),span=el('span');span.lang='en';span.append(displayWord(ex));
  line.append(span);if(withMeaning)addPronunciation(line,ex);if(withMeaning)line.append(english('span','gloss',ex.gloss));
  if(withMeaning){
   const entry=el('div','word-entry');entry.append(line);
   if(ex.study)entry.append(breakdown(c,ex));
   if(ex.context)entry.append(wordContext(c,ex));
   w.append(entry);
  }else w.append(line);
 }
 return w;
}
function spokenExample(c){
 const box=el('div','spoken-example'),en=el('span','',c.speaking.en);en.lang='en';
 box.append(el('span','spoken-tag','工作中这样说'),en,el('span','spoken-zh',c.speaking.zh));return box;
}
function badges(c){
 const b=el('div','badges');b.append(el('span','label '+c.category,labels[c.category]));
 if(c.group==='m'||c.group==='h')b.append(el('span','id',c.group==='m'?'独立词基':'词源／构词成分'));
 return b;
}
function star(c){
 const b=el('button','star');b.type='button';
 const refresh=()=>{
  const saved=!!state.saved[c.id];b.textContent=saved?'★':'☆';
  b.setAttribute('aria-label',(saved?'取消收藏 ':'收藏 ')+c.form);b.setAttribute('aria-pressed',saved);
 };
 refresh();
 b.onclick=()=>{
  const want=!state.saved[c.id];syncFromStorage();
  if(want)state.saved[c.id]=true;else delete state.saved[c.id];
  persist();if(view.tab==='saved')refreshList();else{refresh();summary();}
 };
 return b;
}
function appendPractice(parent,c){
 const first=c.examples.slice(0,3);
 if(!first.some(x=>x.context===c.sentence))parent.append(sentenceBox(c));
 if(c.speaking&&!first.some(x=>x.context===c.speaking.en))parent.append(spokenExample(c));
 if(c.examples.length>3){
  const more=el('details','more-words'),extra=c.examples.slice(3);
  more.append(el('summary','',(c.speaking?'展开分级词汇':'更多例词')+'（+'+extra.length+'）'),examples(c,false,true,true));
  const exactExtra=extra.some(x=>E.exactWord(x,view.query))&&!first.some(x=>E.exactWord(x,view.query));
  if(view.query&&(exactExtra||(E.pick([{...c,examples:extra}],state,view).length&&!E.pick([{...c,examples:first}],state,view).length)))more.open=true;
  parent.append(more);
 }
}
function card(c){
 const a=el('article','card'),h=el('div','card-labels');h.append(badges(c),star(c));
 a.dataset.kind=c.category; const title=el('h2','',c.form);title.lang='en';
 a.append(h,title,english('p','meaning',c.meaning),examples(c));
 appendPractice(a,c);
 return a;
}
function summary(){
 const saved=Object.keys(state.saved).length,seen=Object.keys(state.seen).length;
 $('savedCount').textContent=saved;
 $('progressCount').textContent=seen;$('progressBar').value=seen;
 $('dueCount').textContent='到期 '+E.numberDue(state.seen)+' 张';
}
function syncFromStorage(){
  if(storageUnavailable)return;
  try{localStorage.getItem(key);state=load();}catch(_){}
}
function controls(){
 const n=current.length;
 $('deckName').textContent=explanations[view.tab];
 $('deckCount').textContent=n?(view.index+1)+' / '+n:'0 / 0';
 $('cardControls').hidden=n<2;
 $('prevCard').disabled=view.index===0;$('nextCard').disabled=view.index>=n-1;
 $('startReview').disabled=!n;
 $('rootsOptions').hidden=view.tab!=='root';
 for(const b of document.querySelectorAll('[data-tab]')){
   const on=b.dataset.tab===view.tab;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);
 }
}
function draw(step=0,announce=true){
 const c=current[view.index],slot=$('cardSlot'),empty=$('empty');
 slot.hidden=!c;empty.hidden=!!c;
 if(c){
   const x=card(c);if(step)x.classList.add(step>0?'enter-left':'enter-right');
   slot.replaceChildren(x);
   if(announce)$('positionAnnouncement').textContent='第 '+(view.index+1)+' 张，共 '+current.length+' 张：'+c.form;
 }else{
   slot.replaceChildren();
   empty.textContent=view.tab==='saved'&&!view.query?'还没收藏卡片。点卡片右上角的星星，就能在这里找到。':'没有找到卡片，试试换个关键词。';
   if(announce)$('positionAnnouncement').textContent='没有匹配卡片';
 }
 controls();summary();
}
function refreshList(announce=true){
 current=E.rankMatches(E.pick(deck,state,view),view.query);
 view.index=Math.max(0,Math.min(view.index,current.length-1));
 draw(0,announce);
}
function jump(delta){
 const from=view.index,n=E.advanceIndex(from,delta,current.length);
 if(n===from)return;
 view.index=n;
 if(!view.query)lastIndex[view.tab]=n;
 const focused=document.activeElement;
 draw(n-from);
 if(focused=== $('prevCard')&&$('prevCard').disabled&&!$('nextCard').disabled)$('nextCard').focus();
 if(focused=== $('nextCard')&&$('nextCard').disabled&&!$('prevCard').disabled)$('prevCard').focus();
}
function changeTab(which){
 if(which===view.tab)return;
 if(!view.query)lastIndex[view.tab]=view.index;
 view.tab=which;view.query='';view.index=lastIndex[which]||0;
 $('search').value='';$('searchPanel').hidden=true;$('searchToggle').setAttribute('aria-expanded','false');
 refreshList();
}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>changeTab(b.dataset.tab);
$('rootScope').onchange=e=>{view.scope=e.target.value;view.index=0;refreshList();};
$('prevCard').onclick=()=>jump(-1);$('nextCard').onclick=()=>jump(1);
function toggleSearch(open){
  const box=$('searchPanel');box.hidden=!open;$('searchToggle').setAttribute('aria-expanded',open);
  if(open)$('search').focus();
  else{
   const used=!!view.query;view.query='';$('search').value='';
   if(used){view.index=lastIndex[view.tab];refreshList();}
   $('searchToggle').focus();
  }
}
$('searchToggle').onclick=()=>toggleSearch($('searchPanel').hidden);
$('closeSearch').onclick=()=>toggleSearch(false);
$('search').addEventListener('input',e=>{view.query=e.target.value.trim();view.index=0;refreshList();});
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.closest?.('input, textarea, select, [contenteditable]')||$('review').open)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(e.key==='ArrowRight'?1:-1);}
});
// Older iOS WebKit can still zoom on a double tap despite touch-action.
let tapStart=null,lastTap=null;
const point=t=>({id:t.identifier,x:t.clientX,y:t.clientY});
const near=(a,b,n)=>Math.hypot(a.x-b.x,a.y-b.y)<=n;
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||e.target.closest?.('input, textarea, select, [contenteditable]')){
  tapStart=null;lastTap=null;return;
 }
 tapStart={...point(e.touches[0]),at:e.timeStamp};
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(tapStart&&(e.touches.length!==1||!near(tapStart,point(e.touches[0]),12))){
  tapStart=null;lastTap=null;
 }
},{passive:true});
document.addEventListener('touchcancel',()=>{tapStart=null;lastTap=null;},{passive:true});
document.addEventListener('touchend',e=>{
 const start=tapStart;tapStart=null;
 const t=e.changedTouches[0];
 if(!start||!t||e.touches.length||t.identifier!==start.id||e.timeStamp-start.at>270||!near(start,point(t),12)){
  lastTap=null;return;
 }
 const end={...point(t),at:e.timeStamp};
 if(lastTap&&end.at-lastTap.at<=330&&near(lastTap,end,26)){
  if(e.cancelable)e.preventDefault();
  lastTap=null;return;
 }
 lastTap=end;
},{passive:false});

const carousel=$('carousel'),slot=$('cardSlot');
let swipe=null;
function resetSwipe(){
 swipe=null;carousel.classList.remove('dragging');slot.style.transform='';slot.style.transition='';
}
carousel.addEventListener('pointerdown',e=>{
 if(swipe||e.isPrimary===false||e.button!==0||current.length<2||e.target.closest('button, a, summary, input, select, textarea, [contenteditable]'))return;
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY,axis:null};
});
carousel.addEventListener('pointermove',e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 const axis=swipe.axis||E.swipeAxis(dx,dy);
 if(axis==='x'&&!swipe.axis){
   try{carousel.setPointerCapture(e.pointerId);}catch(_){}
   carousel.classList.add('dragging');slot.style.transition='none';
 }
 swipe.axis=axis;
 if(axis!=='x')return;
 if(e.cancelable)e.preventDefault();
 const edge=(dx>0&&view.index===0)||(dx<0&&view.index===current.length-1);
 const offset=Math.max(-110,Math.min(110,dx*(edge?.17:.58)));
 slot.style.transform='translateX('+offset+'px)';
});
carousel.addEventListener('pointerup',e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const delta=E.swipeStep(e.clientX-swipe.x,e.clientY-swipe.y,carousel.clientWidth,swipe.axis);
 resetSwipe();
 if(delta)jump(delta);
});
for(const k of ['pointercancel','lostpointercapture','pointerleave'])carousel.addEventListener(k,e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 if(k==='pointerleave'&&swipe.axis==='x')return;
 resetSwipe();
});
const modal=$('review'),body=$('reviewBody');
function startReview(list){
 const queue=E.queue(list,state.seen);if(!queue.length)return;
 review={queue,i:0,known:0,answer:false};
 focusBack=document.activeElement;
 if(!modal.open)modal.showModal();
 renderReview();$('closeReview').focus();
}
function action(title,cls,fn){
 const b=el('button','btn '+cls,title);b.type='button';b.onclick=fn;return b;
}
function advance(remember){
 const item=review.queue[review.i];
 syncFromStorage();state.seen[item.id]=E.grade(state.seen[item.id],remember);
 if(remember)review.known++;
 review.i++;review.answer=false;
 persist();summary();renderReview();body.querySelector('button')?.focus();
}
function renderReview(){
 if(!review)return;
 body.replaceChildren();
 if(review.i>=review.queue.length){
  const title=el('h2','','这轮复习完成');
  body.append(title,el('p','','练习了 '+review.queue.length+' 张；记住 '+review.known+' 张，再看 '+(review.queue.length-review.known)+' 张。'),el('p','review-hint','「再看」的卡约 10 分钟后到期；记住的卡按 1、3、7、14、30 天延长间隔。'),action('返回卡片','primary',()=>modal.close()));
  return;
 }
 const c=review.queue[review.i],o=el('div','review-card'),b=badges(c);
 b.append(el('span','id',(review.i+1)+' / '+review.queue.length));o.append(b);
 const t=el('h2','review-form',c.form);t.lang='en';o.append(t);
 const buttons=el('div','review-action');
 if(review.answer){
  o.append(english('p','meaning',c.meaning),examples(c));
  appendPractice(o,c);
  buttons.append(action('再看','secondary',()=>advance(false)),action('记住了','primary',()=>advance(true)));
 }else{
  o.append(el('p','prompt','先想想彩色部分和整词的意思。'),examples(c,true,false));
  buttons.append(action('翻面看答案','primary',()=>{review.answer=true;renderReview();body.querySelector('.review-action button')?.focus();}));
 }
 body.append(o,buttons,el('p','review-hint','优先复习到期的卡片，再补新卡。'));
}
$('closeReview').onclick=()=>modal.close();
modal.addEventListener('close',()=>{review=null;focusBack?.focus();});
$('startReview').onclick=()=>{syncFromStorage();startReview(current);};
function sync(){
 const before=JSON.stringify(state);syncFromStorage();
 if(JSON.stringify(state)!==before){
  if(view.tab==='saved'||!$('carousel').contains(document.activeElement))refreshList(false);
  else summary();
 }else summary();
}
window.addEventListener('focus',sync);
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync();});
refreshList(false);
})();
