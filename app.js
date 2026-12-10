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
const state=load();
let warned=false;
function persist(){
 try{localStorage.setItem(key,JSON.stringify(state));}
 catch(_){if(!warned){toast('此浏览器不允许保存，本次可继续复习。');warned=true;}}
}
const labels={prefix:'前缀',suffix:'后缀',root:'词根'};
const explanations={all:['全部卡片','前缀 → 后缀 → 词根；先学能在日常对话里用到的。'],prefix:['前缀','加在单词前面，多半改变词义；先看 re-、un- 和 dis-。'],suffix:['后缀','加在词尾，可改变词性、含义或语法形式。'],root:['词根','独立词基可以单独成词；词源／构词条目帮助认出同源词或希腊、拉丁构词成分。'],saved:['我的收藏','把容易忘的卡留在这里，下一次可以集中复习。']};
const view={tab:'all',scope:'both',page:1,query:''}, PAGE=12;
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
 const p=el('p');p.lang='en';const f=card.examples[0];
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
 tag.append(el('span','','例句'));
 if('speechSynthesis' in window){
  const play=el('button','speak','朗读');play.type='button';play.setAttribute('aria-label','朗读 '+c.form+' 的例句');play.onclick=()=>sound(c.sentence);tag.append(play);
 }
 b.append(tag,matchedSentence(c),el('p','',c.translation));return b;
}
function examples(c,onlyFirst=false,withMeaning=true){
 const w=el('div','words');
 for(const ex of (onlyFirst?c.examples.slice(0,1):c.examples)){
  const line=el('p','word-row'),span=el('span');span.lang='en';span.append(displayWord(ex));
  line.append(span);if(withMeaning)line.append(el('span','gloss',ex.gloss));w.append(line);
 }
 return w;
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
  if(state.saved[c.id])delete state.saved[c.id];else state.saved[c.id]=true;
  refresh();persist();summary();
  if(view.tab==='saved')render();
 };
 return b;
}
function card(c){
 const a=el('article','card'),h=el('div','card-labels');h.append(badges(c),star(c));
 const title=el('h3','',c.form);title.lang='en';
 a.append(h,title,el('p','meaning',c.meaning),examples(c),sentenceBox(c));return a;
}
function summary(){
 const saved=Object.keys(state.saved).length,seen=Object.keys(state.seen).length;
 $('savedCount').textContent=$('railSaved').textContent=saved;
 $('progressCount').textContent=seen;$('progressBar').value=seen;
 $('dueCount').textContent='待复习 '+E.numberDue(state.seen);
}
function render(){
 current=E.pick(deck,state,view);
 const pages=Math.max(1,Math.ceil(current.length/PAGE));view.page=Math.max(1,Math.min(view.page,pages));
 $('libtitle').textContent=explanations[view.tab][0];$('libnote').textContent=explanations[view.tab][1];
 if(view.query)$('libnote').textContent='按词根、词缀、例词和例句一起搜索。';
 $('rootsFilter').hidden=view.tab!=='root';$('matchCount').textContent=current.length+' 张';
 for(const x of document.querySelectorAll('[data-tab]')){
  x.classList.toggle('active',x.dataset.tab===view.tab);x.setAttribute('aria-pressed',x.dataset.tab===view.tab);
 }
 for(const x of document.querySelectorAll('[data-scope]')){
  x.classList.toggle('active',x.dataset.scope===view.scope);x.setAttribute('aria-pressed',x.dataset.scope===view.scope);
 }
 const empty=$('empty');empty.hidden=!!current.length;
 empty.textContent=view.tab==='saved'&&!view.query?'还没有收藏。点击卡片上的星星，就能把它留在这里。':'没有找到卡片。试试换个关键词或分类。';
 const batch=document.createDocumentFragment();
 for(const c of current.slice((view.page-1)*PAGE,view.page*PAGE))batch.append(card(c));
 $('cards').replaceChildren(batch);
 $('pager').hidden=pages===1;$('pageLabel').textContent='第 '+view.page+' / '+pages+' 页';
 $('prevPage').disabled=view.page===1;$('nextPage').disabled=view.page===pages;
 $('sectionReview').disabled=!current.length;summary();
}
const scroll=()=>$('browse').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
function tab(which,jump=false){
 view.tab=which;view.scope='both';view.page=1;render();if(jump)scroll();
}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>{view.scope=b.dataset.scope;view.page=1;render();};
$('topStars').onclick=()=>{view.query='';$('search').value='';tab('saved',true);};
$('prefixJump').onclick=()=>{view.query='';$('search').value='';tab('prefix',true);};
$('search').addEventListener('input',e=>{view.query=e.target.value.trim();view.page=1;render();});
$('prevPage').onclick=()=>{view.page--;render();scroll();};$('nextPage').onclick=()=>{view.page++;render();scroll();};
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
 state.seen[item.id]=E.grade(state.seen[item.id],remember);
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
  o.append(el('p','meaning',c.meaning),examples(c),sentenceBox(c));
  buttons.append(action('再看','secondary',()=>advance(false)),action('记住了','primary',()=>advance(true)));
 }else{
  o.append(el('p','prompt','先想想彩色部分和整词的意思。'),examples(c,true,false));
  buttons.append(action('翻面看答案','primary',()=>{review.answer=true;renderReview();body.querySelector('.review-action button')?.focus();}));
 }
 body.append(o,buttons,el('p','review-hint','优先复习到期的卡片，再补新卡。'));
}
$('closeReview').onclick=()=>modal.close();
modal.addEventListener('close',()=>{review=null;focusBack?.focus();});
$('topReview').onclick=$('startReview').onclick=()=>startReview(deck);
$('sectionReview').onclick=()=>startReview(current);
window.addEventListener('focus',summary);
render();
})();
