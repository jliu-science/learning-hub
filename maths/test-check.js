/* ===== Maths test check: rate each topic, practise it with auto-marked questions, see the working.
   Questions come from test-bank.js (window.TC.groups). Ratings and best scores are saved in this browser. ===== */
(function(){
  const TC=window.TC, U=TC.util, $=(s,el=document)=>el.querySelector(s);
  const TEST=new Date(2026,11,8), SET=6;
  const KEY='lh-maths-testcheck-v1';
  const load=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ return {}; } };
  let S=load(); S.rate=S.rate||{}; S.best=S.best||{};
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
  const ALL=[]; TC.groups.forEach((g,gi)=>g.topics.forEach((t,ti)=>{ t.group=g; t.code=g.code+(ti+1); ALL.push(t); }));
  const byId=id=>ALL.find(t=>t.id===id);
  const RATES=[['sure','Sure'],['unsure','A bit unsure'],['notyet','Not yet']];
  const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const strip=h=>h.replace(/<sup>(.*?)<\/sup>/g,'^$1').replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g,'$1/$2').replace(/<br>/g,' ').replace(/<[^>]+>/g,'');

  /* ---------- reading answers ---------- */
  /* a unit or symbol may follow the number only when the answer itself has it (so 0.5% is not read as 0.5) */
  function parseNum(raw,show=''){
    let s=String(raw).replace(/[−–]/g,'-').replace(/,/g,'').replace(/\s+/g,' ').trim();
    s=s.replace(/^[a-z]\s*=\s*/i,'');
    if(show.includes('£')) s=s.replace(/^£\s*/,'');
    if(show.includes('%')) s=s.replace(/\s*%$/,'');
    if(show.includes('°')) s=s.replace(/\s*(°|degrees?)$/i,'');
    if(/cm/.test(show)) s=s.replace(/\s*cm$/i,'');
    s=s.trim();
    let m=s.match(/^(-?)(\d+) (\d+) ?\/ ?(\d+)$/);
    if(m&&+m[4]){ const w=+m[2], n=+m[3], d=+m[4]; return {n:(m[1]?-1:1)*(w*d+n),d,form:'mixed',low:U.gcd(n,d)===1&&n<d}; }
    m=s.match(/^(-?\d+) ?\/ ?(-?\d+)$/); if(m&&+m[2]){ return {n:+m[1],d:+m[2],form:'frac',low:U.gcd(+m[1],+m[2])===1}; }
    if(/^-?\d+$/.test(s)) return {n:+s,d:1,form:'int',low:true};
    if(/^-?\d*\.\d+$/.test(s)){ const k=s.split('.')[1].length, d=Math.pow(10,k); return {n:Math.round(parseFloat(s)*d),d,form:'dec',low:true}; }
    return null; }
  const supMap={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'};
  function parsePoly(raw,v){
    let s=String(raw).toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,x=>'^'+[...x].map(c=>supMap[c]).join(''));
    if(/[*×]/.test(s)) return {times:true};
    if(!s) return null; if(!/^[+-]/.test(s)) s='+'+s;
    const re=/([+-])(\d+)?([a-z])?(?:\^(\d+))?/y; let pos=0; const terms=[];
    while(pos<s.length){ re.lastIndex=pos; const m=re.exec(s); if(!m||m[0].length<2) return null; if(!m[2]&&!m[3]) return null; if(m[4]&&!m[3]) return null;
      if(m[3]&&m[3]!==v) return {wrongVar:m[3]}; terms.push([m[3]?(m[4]!==undefined?+m[4]:1):0,(m[1]==='-'?-1:1)*(m[2]!==undefined?+m[2]:1)]); pos+=m[0].length; }
    const map={}; let dup=false; terms.forEach(([p,c])=>{ if(p in map) dup=true; map[p]=(map[p]||0)+c; });
    return {terms,map,dup,zero:terms.some(t=>t[1]===0)}; }
  const sameP=(a,b)=>{ const k=new Set([...Object.keys(a),...Object.keys(b)]); for(const x of k) if((a[x]||0)!==(b[x]||0)) return false; return true; };

  /* returns {ok, msg} or {retry: message} when the answer could not be read */
  function mark(q,val){
    if(q.kind==='num'){
      const a=parseNum(val,q.show||''); if(!a&&/%\s*$/.test(val)&&parseNum(String(val).replace(/%\s*$/,''),q.show||'')) return {ok:false,msg:'Not quite. The answer is not a percentage, and a % sign changes the value (0.5% = 0.005).'};
      if(!a) return {retry:'Type a number, for example <b>12</b>, <b>−4</b>, <b>0.35</b>, <b>3/4</b> or <b>2 1/3</b>.'};
      if(a.form==='dec'&&q.noDec) return {retry:'Give this answer as a fraction, for example <b>3/4</b>.'};
      const [N,D]=q.ans, eq=a.n*D===N*a.d;
      if(eq&&q.decOnly&&(a.form==='frac'||a.form==='mixed')) return {retry:'The question asks for a decimal, for example <b>0.75</b>.'};
      if(!eq) return {ok:false,msg:'Not quite.'};
      if(q.simplest&&!a.low) return {ok:false,msg:'Right value, but not in its simplest form. Divide the top and bottom by a common factor.'};
      return {ok:true}; }
    if(q.kind==='poly'){
      const p=parsePoly(val,q.v); if(!p) return {retry:`Type an expression using <b>${q.v}</b>, for example <b>${q.mono?'6'+q.v+'^5':'3'+q.v+' + 4'}</b>. Use ^ for a power: <b>${q.v}^2</b>.`};
      if(p.times) return {retry:`Write the answer without × signs, for example <b>12${q.v}</b> rather than 12 × ${q.v}.`};
      if(p.wrongVar) return {retry:`Use the letter <b>${q.v}</b> from the question.`};
      if(q.noBr&&/[()]/.test(val)) return {retry:'Expanding means writing it without brackets.'};
      if(!sameP(p.map,q.ans)) return {ok:false,msg:'Not quite.'};
      if(p.dup||p.zero||(q.mono&&p.terms.length!==1)) return {ok:false,msg:'Right value, but simplify it fully: collect the terms into one.'};
      return {ok:true}; }
    if(q.kind==='fact'){
      const s=String(val).replace(/\s+/g,''), m=s.match(/^([^()]*)\((.+)\)$/);
      if(!m) return {retry:`Write it with one bracket, for example <b>${q.outer[1]?'2'+q.v:'4'}(${q.v} + 3)</b>.`};
      const o=m[1]===''?{map:{0:1},terms:[[0,1]]}:parsePoly(m[1],q.v), inn=parsePoly(m[2],q.v);
      if(!o||!inn||o.wrongVar||inn.wrongVar||o.times||inn.times||o.terms.length!==1) return {retry:`Write it like <b>3(2${q.v} + 5)</b>: a term, then one bracket.`};
      const prod=U.pmul(o.map,inn.map), want=U.pmul(q.outer,q.inner);
      if(!sameP(prod,want)) return {ok:false,msg:'Not quite. Expand your answer to check it.'};
      if(!sameP(o.map,q.outer)&&!sameP(o.map,Object.fromEntries(Object.entries(q.outer).map(([k,c])=>[k,-c])))) return {ok:false,msg:'It expands correctly, but it is not <b>fully</b> factorised. Look for a bigger common factor.'};
      return {ok:true}; }
    return {ok:false}; }

  /* ---------- layout ---------- */
  const main=$('#main'), side=$('#lessonnav');
  const daysLeft=()=>{ const t=new Date(); t.setHours(0,0,0,0); return Math.round((TEST-t)/864e5); };
  const rateDot=id=>`<i class="rd ${S.rate[id]||'none'}" title="${(RATES.find(r=>r[0]===S.rate[id])||['','Not rated yet'])[1]}"></i>`;
  function drawSide(cur){
    side.innerHTML=`<a href="#" class="${!cur?'on':''}"><span class="num">·</span><span class="nm">Overview</span></a><a href="#mixed" class="${cur==='mixed'?'on':''}"><span class="num">${ALL.length}</span><span class="nm">Mixed check</span></a><div class="sep"></div>`+
      TC.groups.map(g=>`<div class="grp">${g.name}</div>`+g.topics.map(t=>`<a href="#t/${t.id}" class="${cur===t.id?'on':''}"><span class="num">${t.code}</span><span class="nm">${t.name}</span>${rateDot(t.id)}</a>`).join('')).join(''); }
  const rateSeg=id=>`<div class="rseg" data-id="${id}">${RATES.map(([k,l])=>`<button data-r="${k}" class="${S.rate[id]===k?'on '+k:''}">${l}</button>`).join('')}</div>`;
  function wireRates(el,after){ el.querySelectorAll('.rseg button').forEach(b=>b.onclick=e=>{ e.preventDefault(); e.stopPropagation(); const id=b.parentNode.dataset.id; S.rate[id]=b.dataset.r; save();
    b.parentNode.querySelectorAll('button').forEach(x=>x.className=x===b?'on '+b.dataset.r:''); const h=location.hash.slice(1); drawSide(h.startsWith('t/')?h.slice(2):h||null); after&&after(); }); }

  function overview(){
    drawSide(null); const d=daysLeft();
    const order={notyet:0,unsure:1,none:2,sure:3}, rated=ALL.filter(t=>S.rate[t.id]).length;
    const plan=ALL.slice().filter(t=>S.rate[t.id]!=='sure').sort((a,b)=>order[S.rate[a.id]||'none']-order[S.rate[b.id]||'none']).slice(0,3);
    main.innerHTML=`<div class="tc-head"><div class="code">Year 8 maths test · Tuesday 8 December, period 4</div><h1>Test check</h1>
      <p>${d>0?`<b>${d}</b> day${d===1?'':'s'} to go.`:d===0?'The test is today.':'The test has happened.'} Be honest with yourself, then practise the topics you are least sure about. Every answer is marked straight away, with the working.</p></div>
      <div class="tc-grid">
        <section class="card tc-rate"><h2>1 · How sure are you?</h2><p class="hint">${rated}/${ALL.length} rated. You can change these any time.</p>
          ${TC.groups.map(g=>`<div class="grp">${g.name}</div>`+g.topics.map(t=>`<div class="trow"><a class="tname" href="#t/${t.id}"><span class="tcode">${t.code}</span>${t.name}${S.best[t.id]!==undefined?`<span class="best">best ${S.best[t.id]}/${SET}</span>`:''}</a>${rateSeg(t.id)}</div>`).join('')).join('')}
        </section>
        <aside class="tc-plan">
          <section class="card"><h2>2 · Start here</h2>
            ${rated<4?'<p class="hint">Rate a few topics first. Your three least sure topics will appear here.</p>':plan.length?plan.map(t=>`<a class="pl" href="#t/${t.id}"><span class="tcode">${t.code}</span><span>${t.name}</span><i class="rd ${S.rate[t.id]||'none'}"></i></a>`).join('')+'<p class="hint">About 15 minutes a day on one topic is plenty.</p>':'<p class="hint">You are sure about everything. Try the mixed check to prove it.</p>'}
          </section>
          <section class="card"><h2>Mixed check</h2><p class="hint">One question from each of the ${ALL.length} topics, mixed up, like a real test. It shows which topics need more work.</p>
            <a class="btn accent" href="#mixed">Start the mixed check</a>${S.mixed!==undefined?`<p class="hint" style="margin-top:8px">Last mixed check: <b>${S.mixed}/${ALL.length}</b></p>`:''}</section>
          <section class="card tc-links"><h2>More practice</h2><p class="hint">Your teacher suggested <a href="https://corbettmaths.com/5-a-day/" target="_blank" rel="noopener">Corbettmaths 5-a-day</a> and <a href="https://mathsbot.com" target="_blank" rel="noopener">MathsBot</a>.</p></section>
        </aside>
      </div>`;
    wireRates(main,()=>{ const y=window.scrollY; overview(); window.scrollTo(0,y); }); }

  /* ---------- one question ---------- */
  function ask(el,q,i,n,onAnswer){
    let done=false; const isChoice=q.kind==='choice';
    let order=null; if(isChoice){ order=shuffle(q.opts.map((_,k)=>k)); }
    el.innerHTML=`<div class="qtop"><span>Question ${i+1} of ${n}</span><div class="prog"><i style="width:${i/n*100}%"></i></div>${q.topic?`<span class="qtopic">${q.topic.code} ${q.topic.name}</span>`:''}</div>
      <div class="tcq${q.fig&&!q.showFigAfter?' hasfig':''}">${q.fig&&!q.showFigAfter?`<div class="qfigbox">${q.fig}</div>`:''}<div class="qbody"><div class="qtext">${q.text}</div>
      ${isChoice?`<div class="opts">${order.map(k=>`<button class="opt" data-k="${k}">${q.opts[k]}</button>`).join('')}</div>`
        :`<div class="ansrow"><input class="num wide" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" aria-label="Your answer"><button class="btn ck">Check</button></div>
          <div class="hint">${q.kind==='num'?'Fractions: <b>3/4</b>. Mixed numbers: <b>2 1/4</b>. Negative: <b>-5</b>.':q.kind==='fact'?'Use brackets, for example <b>3(2x + 5)</b>.':'Powers: type <b>x^2</b> for x².'}</div>`}
      <div class="fb"></div><div class="qnav"><button class="btn accent nxt" disabled>${i===n-1?'See results':'Next question'}</button></div></div></div>`;
    const fb=$('.fb',el), nxt=$('.nxt',el);
    const finish=(ok,msg,typed)=>{ done=true;
      fb.className='fb show '+(ok?'good':'bad');
      fb.innerHTML=`<b>${ok?'Correct.':msg||'Not quite.'}</b>${ok?'':` Answer: <b class="ans">${q.kind==='choice'?q.opts[q.ans]:q.show}</b>`}${q.showFigAfter&&q.fig?`<div class="qfigbox small">${q.fig}</div>`:''}<div class="work">${q.work.filter(Boolean).map(x=>`<div>${x}</div>`).join('')}</div>`;
      nxt.disabled=false; nxt.focus({preventScroll:true}); onAnswer(ok,typed); };
    if(isChoice){ el.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ if(done) return; const k=+b.dataset.k, ok=k===q.ans;
      el.querySelectorAll('.opt').forEach(x=>{ x.disabled=true; if(+x.dataset.k===q.ans) x.classList.add('right'); });
      if(!ok) b.classList.add('wrong'); finish(ok,'Not quite.',q.opts[k]); }); }
    else { const inp=$('.num',el);
      const go=()=>{ if(done||!inp.value.trim()) return; const r=mark(q,inp.value);
        if(r.retry){ fb.className='fb show warn'; fb.innerHTML=r.retry; return; }
        inp.disabled=true; inp.classList.add(r.ok?'ok':'no'); $('.ck',el).disabled=true; finish(r.ok,r.msg,inp.value); };
      $('.ck',el).onclick=go; inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); done?nxt.click():go(); } });
      setTimeout(()=>inp.focus({preventScroll:true}),40); }
    return nxt; }

  /* ---------- a set of questions, then results ---------- */
  function runSet(box,qs,onEnd){
    let i=0; const log=[];
    const next=()=>{ if(i>=qs.length) return onEnd(log); const q=qs[i];
      const nxt=ask(box,q,i,qs.length,(ok,typed)=>log.push({q,ok,typed}));
      nxt.onclick=()=>{ i++; next(); box.scrollIntoView({block:'nearest'}); }; };
    next(); }
  const reviewList=log=>`<div class="rev">${log.map(({q,ok,typed},k)=>`<div class="ri ${ok?'ok':'no'}"><span class="mk">${ok?'✓':'✗'}</span><div><div class="rq">${k+1}. ${q.text}</div>${ok?'':`<div class="ra">You wrote: ${typed===undefined?'–':String(typed).replace(/</g,'&lt;')} · Correct answer: <b>${q.kind==='choice'?q.opts[q.ans]:q.show}</b></div>`}</div></div>`).join('')}</div>`;

  function topic(t){
    drawSide(t.id);
    main.innerHTML=`<div class="tc-head"><div class="code">${t.code} · ${t.group.name}</div><h1>${t.name}</h1></div>
      <div class="tc-topic"><div class="card tc-practice" id="pbox"></div>
      <aside class="card tc-facts"><h2>Remember</h2><ul>${t.facts.map(f=>`<li>${f}</li>`).join('')}</ul><div class="hint" style="margin-top:10px">How sure are you?</div>${rateSeg(t.id)}</aside></div>`;
    wireRates(main);
    const box=$('#pbox'); const start=()=>{ const gens=shuffle(t.gens), qs=[]; while(qs.length<SET) qs.push(gens[qs.length%gens.length]());
      runSet(box,qs,log=>{ const sc=log.filter(x=>x.ok).length; if(S.best[t.id]===undefined||sc>S.best[t.id]) S.best[t.id]=sc; save();
        box.innerHTML=`<div class="res"><div class="hint">Your score</div><div class="big">${sc} / ${SET}</div><p>${sc===SET?'All correct. If you are sure about this one now, mark it <b>Sure</b>.':sc>=SET-2?'Nearly there. Read the working for the ones you missed, then try a new set: the numbers change every time.':'Read the working for each one you missed, then try a new set. The numbers change every time.'}</p>
          <div class="row"><button class="btn accent" id="again">New set of questions</button><a class="btn ghost" href="#">All topics</a></div>${reviewList(log)}</div>`;
        $('#again').onclick=start; }); };
    start(); }

  function mixed(){
    drawSide('mixed');
    main.innerHTML=`<div class="tc-head"><div class="code">All ${ALL.length} topics</div><h1>Mixed check</h1><p>One question from every topic, in a random order. At the end you will see which topics to practise.</p></div><div class="card tc-practice" id="pbox"></div>`;
    const box=$('#pbox'); const start=()=>{ const qs=shuffle(ALL).map(t=>{ const q=t.gens[Math.floor(Math.random()*t.gens.length)](); q.topic=t; return q; });
      runSet(box,qs,log=>{ const sc=log.filter(x=>x.ok).length; S.mixed=sc; save(); const miss=log.filter(x=>!x.ok).map(x=>x.q.topic);
        box.innerHTML=`<div class="res"><div class="hint">Your score</div><div class="big">${sc} / ${ALL.length}</div>
          ${miss.length?`<p>Practise these next:</p><div class="misslist">${miss.map(t=>`<a class="pl" href="#t/${t.id}"><span class="tcode">${t.code}</span><span>${t.name}</span></a>`).join('')}</div>`:'<p>Every topic correct.</p>'}
          <div class="row"><button class="btn accent" id="again">Another mixed check</button><a class="btn ghost" href="#">All topics</a></div>${reviewList(log)}</div>`;
        $('#again').onclick=start; }); };
    start(); }

  function route(){ const h=location.hash.slice(1); window.scrollTo(0,0);
    if(h.startsWith('t/')&&byId(h.slice(2))) topic(byId(h.slice(2))); else if(h==='mixed') mixed(); else overview(); }
  window.addEventListener('hashchange',route); route();
  TC.mark=mark; // for tests
})();
