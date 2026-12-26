(function(g){
  'use strict';
  const DAY=864e5, DELAYS=[1,3,7,14,30];
  const norm=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/[‐‑–—]/g,'-').trim();
  const compact=s=>norm(s).replace(/-/g,'');
  // Keep definition lookup, but show an exact word or word-part first.
  const exactKey=s=>compact(s).replace(/\s+/g,' ');
  function exactWord(example,query){return !!exactKey(query)&&exactKey(example.word)===exactKey(query);}
  function rank(card,query){
    const key=exactKey(query);
    if([card.form,...card.form.split('/')].some(x=>exactKey(x)===key))return 0;
    return card.examples.some(x=>exactWord(x,query))?1:2;
  }
  function rankMatches(list,query){
    return exactKey(query)?list.slice().sort((a,b)=>rank(a,query)-rank(b,query)):list;
  }
  function pick(deck,state,{tab='all',scope='both',query=''}={}){
    const terms=norm(query).split(/\s+/).filter(Boolean).map(compact).filter(Boolean);
    return deck.filter(c=>{
      if(tab==='saved'&&!state.saved[c.id])return false;
      if(['prefix','suffix','root'].includes(tab)&&tab!==c.category)return false;
      if(tab==='root'&&scope!=='both'&&scope!==c.group)return false;
      if(!terms.length)return true;
      const hay=compact([c.form,c.meaning,c.searchZh,...c.examples.flatMap(x=>[x.word,x.gloss,x.searchZh]),c.sentence,c.translation].join(' '));
      return terms.every(w=>hay.includes(w));
    });
  }
  function queue(list,seen,now=Date.now(),limit=10){
    const due=[], fresh=[], later=[];
    for(const x of list){const prev=seen[x.id];(prev?(prev.due<=now?due:later):fresh).push(x);}
    due.sort((a,b)=>seen[a.id].due-seen[b.id].due);
    later.sort((a,b)=>seen[a.id].due-seen[b.id].due);
    const preferred=[...due,...fresh];
    return (preferred.length?preferred:later).slice(0,limit);
  }
  function grade(previous,remember,now=Date.now()){
    const n=remember?Math.min((previous?.level||0)+1,DELAYS.length):0;
    return {level:n,due:now+(remember?DAY*DELAYS[n-1]:10*60e3)};
  }
  const numberDue=(seen,now=Date.now())=>Object.values(seen).filter(x=>x.due<=now).length;
  function swipeAxis(dx,dy){
    const x=Math.abs(dx),y=Math.abs(dy);
    if(Math.max(x,y)<9)return null;
    if(x>=1.2*y)return 'x';
    if(y>=1.2*x)return 'y';
    return null;
  }
  function swipeStep(dx,dy,width,axis){
    if(axis==='y'||(!axis&&swipeAxis(dx,dy)!=='x')||Math.abs(dx)<Math.max(38,Math.min(85,width*.16)))return 0;
    return dx<0?1:-1;
  }
  function advanceIndex(current,delta,length){
    return Math.min(Math.max(0,length-1),Math.max(0,current+Math.sign(delta)));
  }
  const api={pick,rankMatches,exactWord,queue,grade,numberDue,swipeAxis,swipeStep,advanceIndex};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.ReviewEngine=api;
})(typeof window==='object'?window:globalThis);
