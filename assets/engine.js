/* ===== Revision engine: renders a topic (lessons → Explore / Learn / Quiz / Apply tabs) =====
   A topic data file calls Engine.start(TOPIC). Reuse for chemistry/physics. */
(function(){
  let TOPIC;
  const $ = (s, el=document) => el.querySelector(s);
  const h = (tag, attrs={}, html) => { const e=document.createElement(tag); for(const k in attrs){ if(k==='class') e.className=attrs[k]; else if(k.startsWith('on')) e.addEventListener(k.slice(2),attrs[k]); else e.setAttribute(k,attrs[k]); } if(html!==undefined) e.innerHTML=html; return e; };
  const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  // Fill-in marking: the answer word on its own (a/an/the and a plural s are fine), or followed by the words
  // that come straight after the blank in the question (e.g. "elastic limit"). Anything else, e.g. "not a moment", is wrong.
  const fillOK=(q,v)=>{ const clean=t=>norm(t).replace(/^(it is|its|it s|they are|a|an|the) /,'').replace(/^(a|an|the) /,'');
    const next=norm(q.q.split(/_{2,}/)[1]||'').split(' ').filter(Boolean).slice(0,3);
    return q.answers.some(a=>{ const A=clean(a), V=clean(v); return V===A||V===A+'s'||next.some((_,k)=>V===[A,...next.slice(0,k+1)].join(' ')); }); };

  /* ---------- colour system: each concept gets a consistent colour ---------- */
  const PAL={
    enzyme:['#7c3aed','#ede9fe','#5b21b6'], bacteria:['#0d9488','#ccfbf1','#115e59'], carb:['#d97706','#fef3c7','#92400e'],
    lipid:['#ca8a04','#fef9c3','#854d0e'], protein:['#e11d48','#ffe4e6','#9f1239'], vitamin:['#ea580c','#ffedd5','#9a3412'],
    mineral:['#4f46e5','#e0e7ff','#3730a3'], water:['#0284c7','#e0f2fe','#075985'], fibre:['#16a34a','#dcfce7','#166534'],
    test:['#2563eb','#dbeafe','#1e40af'], health:['#dc2626','#fee2e2','#991b1b'], energy:['#f97316','#ffedd5','#9a3412'],
    organ:['#db2777','#fce7f3','#9d174d'], diet:['#059669','#d1fae5','#065f46'], other:['#475569','#f1f5f9','#1e293b']
  };
  const RULES=[
    ['enzyme',/(ase\b|enzyme|catalyst)/],['bacteria',/(bacteri|probiotic|yoghurt|microorganism)/],['lipid',/(bile|lipid|fat|oil|glycerol)/],
    ['test',/(test|iodine|benedict|ethanol|copper|filter|hypothesis|distilled)/],['fibre',/(fibre|constipation)/],
    ['health',/(obes|deficien|starv|malnour|rickets|night blind|underweight|overweight|disease|safety)/],['energy',/(energy|kilojoule|kj\b|joule)/],
    ['carb',/(carbohydr|starch|sugar)/],['protein',/(protein|amino)/],['vitamin',/(vitamin)/],['mineral',/(mineral|calcium|iron)/],['water',/(water)/],
    ['organ',/(mouth|gullet|stomach|intestine|rectum|anus|villi|digest|gut|teeth|order|muscle|liver|pancreas)/],['diet',/(nutrient|balanced|diet|pyramid|food)/]
  ];
  /* a topic may bring its own concept colours: TOPIC.tones = {pal:{key:[main,soft,dark]}, rules:[[key,/re/],...]} */
  function tone(text){ const t=String(text).replace(/<[^>]+>/g,'').toLowerCase().slice(0,70);
    const T=TOPIC&&TOPIC.tones; const rules=T?T.rules:RULES, pal=T?Object.assign({},PAL,T.pal):PAL;
    for(const [k,re] of rules) if(re.test(t)) return [...pal[k],k]; return [...PAL.other,'other']; }
  /* toneKey('exo') → colours for that key, if the topic (or base palette) defines it; otherwise null */
  function toneKey(k){ const pal=Object.assign({},PAL,(TOPIC&&TOPIC.tones&&TOPIC.tones.pal)||{}); return (k&&pal[k])?[...pal[k],k]:null; }
  const vars = c => `--c:${c[0]};--c-soft:${c[1]};--c-dark:${c[2]};--c-tint:${c[1]}55`;
  const icon = (e,c,cls='') => `<span class="ico ${cls}" style="${vars(c)}">${svgIcon(c[3]||'other',cls?30:20)}</span>`;
  const splitIcon = label => { const m=String(label).match(/^(\S+)\s+(.*)$/); return (m && !/[a-z0-9]/i.test(m[1])) ? [m[1],m[2]] : ['',label]; };
  const LESSON_COL=['#059669','#2563eb','#ea580c','#db2777','#7c3aed','#0d9488'];
  const shade = (hex,a) => hex+a;

  /* ---------- progress storage (safe if blocked) ---------- */
  const KEY='lh-science-progress';
  /* one-time move of the older storage names to the lh- names, so progress saved before the rename carries over */
  try{ const ends=['-science-progress','-mood-v1','-flashcards-v1'];
    for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf('lh-')===0) continue;
      let n=null; for(const e of ends) if(k.endsWith(e)&&k.indexOf('-')===k.length-e.length) n='lh'+e;
      const mm=/^[a-z]+(-music-.+)$/.exec(k); if(mm) n='lh'+mm[1];
      if(n&&localStorage.getItem(n)===null) localStorage.setItem(n,localStorage.getItem(k)); } }catch(e){}
  const Store = {
    all(){ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ return Store._mem||(Store._mem={}); } },
    save(d){ try{ localStorage.setItem(KEY,JSON.stringify(d)); }catch(e){ Store._mem=d; } },
    stars(id){ return Store.all()[id]||0; },
    setStars(id,n){ const d=Store.all(); if((d[id]||0)<n){ d[id]=n; Store.save(d);} },
    total(prefix){ const d=Store.all(); return Object.keys(d).filter(k=>!prefix||k.startsWith(prefix)).reduce((s,k)=>s+d[k],0); }
  };

  /* ---------- feedback ---------- */
  function toast(msg){ let t=$('.toast'); if(!t){ t=h('div',{class:'toast'}); document.body.appendChild(t);} t.textContent=msg; t.classList.add('show'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),2000); }
  function confetti(){ return;  const cols=['#0f9d76','#f59e0b','#ea580c','#2563eb','#6d5ae6']; for(let i=0;i<50;i++){ const c=h('div',{class:'confetti'}); c.style.left=Math.random()*100+'vw'; c.style.background=cols[i%cols.length]; c.style.animationDuration=(1.6+Math.random()*1.4)+'s'; document.body.appendChild(c); setTimeout(()=>c.remove(),3200);} }
  const dots = n => `<span class="dots">${[0,1,2].map(i=>`<i class="${i<n?'f':''}"></i>`).join('')}</span>`;

  /* ---------- flip cards ---------- */
  function questionFigure(id){
    if(id!=='energy') return '';
    return `<svg class="energy-reading" viewBox="0 -10 260 135" role="img" aria-label="Daily energy in kJ for children aged 5 to 11. Both bars reach the fourth tick above zero. Each tick represents 2 000 kJ.">
      <text x="8" y="6">Daily energy (kJ) · Ages 5–11</text>
      ${[0,2,4,6,8,10].map(n=>`<path d="M53 ${102-8*n}H250" stroke="#cbd8e9"/><text x="47" y="${106-8*n}" text-anchor="end">${n?n+' 000':0}</text>`).join('')}
      <path d="M84 102V38H130V102Z" fill="#23756e"/><path d="M174 102V38H220V102Z" fill="#bc5c28"/>
      <text x="107" y="118" text-anchor="middle">Boys</text><text x="197" y="118" text-anchor="middle">Girls</text>
    </svg>`;
  }
  function answerDiagram(id){
    if(id==='leaf') return `<svg viewBox="0 0 260 184" role="img" aria-label="Equal arrows show air resistance upwards and weight downwards on a falling leaf.">
      <path d="M100 72 Q62 97 100 112 Q138 97 100 72" fill="#dba24a" stroke="#875119" stroke-width="2"/>
      <path d="M100 75V111" stroke="#875119" stroke-width="2"/>
      <path fill="#08689a" d="M97 70V28H90L100 12L110 28H103V70Z"/>
      <path fill="#b83e32" d="M97 114V156H90L100 172L110 156H103V114Z"/>
      <text x="118" y="38" fill="#08689a">Air resistance</text><text x="118" y="157" fill="#b83e32">Weight</text>
    </svg>`;
    if(id==='magnet') return `<svg viewBox="0 0 260 184" role="img" aria-label="Magnetic field lines curve from N to S outside a bar magnet and are closer together near the poles.">
      ${[1,-1].map(sign=>`<g transform="translate(0 92) scale(1 ${sign})">
        ${[[2,12,77],[7,34,47],[12,60,25]].map(([a,c,y])=>`<path d="M81 ${a} C${c} ${a} ${c} ${y} 130 ${y} S${260-c} ${a} 179 ${a}" stroke="#245981" stroke-width="1.8" fill="none"/>
        <path d="M125 ${y-4}l11 4-11 4Z" fill="#245981"/>`).join('')}
      </g>`).join('')}
      <path fill="#b43d33" d="M81 78h49v28H81z"/><path fill="#205788" d="M130 78h49v28h-49z"/>
      <g fill="white" text-anchor="middle"><text x="105" y="97">N</text><text x="155" y="97">S</text></g>
    </svg>`;
    return '';
  }
  function answerPanel({answer,points,page,diagram}){
    const panel=h('details',{class:'model-answer',hidden:''});
    const label=points.length===1?'1 mark':points.length+' marks';
    panel.appendChild(h('summary',{},`<span>Check answer</span><small>${label}</small>`));
    const body=h('div',{class:'answer-body'},'<strong>Model answer</strong>'+answerDiagram(diagram));
    const response=h('p');
    response.textContent=answer;
    body.append(response,h('strong',{},'Marking points'));
    const list=h('ol');
    points.forEach(point=>{
      const item=h('li');
      item.textContent=point;
      list.appendChild(item);
    });
    body.append(list,h('small',{},'Textbook '+(page.includes('–')?'pp. ':'p. ')+page));
    panel.appendChild(body);
    return panel;
  }
  function flipCards(words,wide=false,exam=false){
    const g=h('div',{class:'flips'+(wide?' wide':'')+(exam?' commands':'')});
    words.forEach((w,i)=>{
      const c=toneKey(w.t)||tone(w.word);
      const b=h('button',{type:'button',class:'flip',style:vars(c),'aria-pressed':'false'});
      const mark=exam?'<span class="card-index">'+String(i+1).padStart(2,'0')+'</span>':icon(w.e,c);
      const example=w.example?'<span class="card-example"><strong>'+(exam?'Try this':'Example')+'</strong>'+w.example+'</span>':'';
      b.innerHTML=`<span class="in">
        <span class="f"><span class="card-title">${mark}${w.word}</span><span class="card-action">Tap to flip &#8635;</span></span>
        <span class="b" aria-hidden="true"><strong class="card-term">${w.word}</strong><span>${w.def}</span>${example}${questionFigure(w.guide?.figure)}</span>
      </span>`;
      const front=b.querySelector('.f'), back=b.querySelector('.b');
      const panel=exam && w.guide ? answerPanel(w.guide) : null;
      b.onclick=()=>{
        const shown=b.classList.toggle('flipped');
        b.setAttribute('aria-pressed',String(shown));
        front.setAttribute('aria-hidden',String(shown));
        back.setAttribute('aria-hidden',String(!shown));
        if(panel){
          panel.hidden=!shown;
          if(!shown) panel.open=false;
        }
      };
      if(panel){
        const wrap=h('div',{class:'command-card'});
        wrap.append(b,panel);
        g.appendChild(wrap);
      }else g.appendChild(b);
    });
    return g;
  }

  /* ---------- drag helper: pointer events, so mouse, pen and touch all work ----------
     drag(chip, {targets: selector, onDrop(chip, target) → true if accepted}) */
  // Tapping an item and then its destination uses the same checks as dragging.
  const narrow=()=>window.matchMedia?.('(max-width: 960px)').matches;
  let picked=null;
  // Move live controls, not copies. Mark their desktop positions for rotation.
  function diagramZoom(svg){
    const original=svg.getAttribute('viewBox');
    if(!original||svg.previousElementSibling?.classList.contains('diagram-tools')) return;
    const [x,y,width,height]=original.split(/[ ,]+/).map(Number);
    if(width<390) return;
    const bar=h('div',{class:'diagram-tools'});
    const button=h('button',{type:'button','aria-pressed':'false'},'Enlarge');
    const pan=h('input',{type:'range',min:0,max:100,value:50,'aria-label':'Pan diagram left or right'});
    pan.hidden=true;
    function update(){
      const visible=width*.58;
      svg.setAttribute('viewBox',pan.hidden?original:[x+(width-visible)*pan.value/100,y,visible,height].join(' '));
      svg.classList.toggle('detail-view',!pan.hidden);
    }
    button.onclick=()=>{
      pan.hidden=!pan.hidden;
      button.textContent=pan.hidden?'Enlarge':'Fit diagram';
      button.setAttribute('aria-pressed',String(!pan.hidden));
      update();
    };
    pan.oninput=update;
    bar.append(button,pan);
    if(svg.matches('#mfsvg,#ebsvg'))bar.prepend(h('span',{},'Tap or drag a weight'));
    svg.before(bar);
  }
  const locations=new Map();
  function arrangeTools(stage){
    for(const [node,marker] of locations){
      if(marker.isConnected) marker.replaceWith(node);
    }
    locations.clear();
    if(!stage||!narrow()) return;
    const move=(node,anchor,before=false)=>{
      if(!node||!anchor) return;
      const marker=document.createComment('desktop position');
      node.before(marker);locations.set(node,marker);
      if(before) anchor.before(node); else anchor.after(node);
    };
    const get=s=>stage.querySelector(s);
    move(get('.insp-sub'),stage.firstElementChild,true);
    move(get('#spw'),get('#spstage'));
    move(get('#spminus'),get('#spw'));
    move(get('#fpool'),get('.fdrop'));
    move(get('#lfq'),get('#lfsvg')?.closest('.stage'));
    move(get('#lp'),get('.tbdiagram')?.parentElement);
    move(get('#lb-pool'),get('.spell-side')?.previousElementSibling);
    move(get('.logwrap'),get('.lab .controls'));
    const push=get('#pbsvg');
    if(push){
      const lab=push.closest('.book-lab');
      move(get('.kit-range'),lab,true);
      move(get('#pbzero')?.parentElement,lab,true);
      move(get('#pbs'),get('#pbban'),true);
    }
    if(get('.draggable')){
      const tip=h('div',{class:'tap-tip'});
      tip.textContent=get('#spw')?'Tap a weight or drag it to the spring.':get('#fpool,#dtpool,.bl-stage')?'Tap an item or drag it onto the diagram.':'Drag, or tap an item and then its target.';
      const tray=get('#spw,#fpool,#dtpool,#lp,#lb-pool,.eb-tray,.pool,#btab');
      if(tray) (tray.closest('table')||tray).before(tip);
    }
  }
  window.matchMedia?.('(max-width: 960px)').addEventListener('change',()=>{
    clearPick();
    if(!narrow())document.querySelectorAll('.diagram-tools button[aria-pressed=true]').forEach(b=>b.click());
    const stage=document.querySelector('.studio-v1 .stage-body');
    stage?.querySelector('.tap-tip')?.remove();
    arrangeTools(stage);
  });
  function clearPick(){
    if(!picked) return;
    picked.chip.classList.remove('tap-picked');
    picked.nodes.forEach(n=>n.classList.remove('tap-target'));
    document.removeEventListener('click',picked.choose,true);
    picked=null;
  }
  function pickItem(chip,targets,onDrop){
    const same=picked?.chip===chip;
    clearPick();
    if(same) return;
    const host=chip.closest('.stage-body')||chip.closest('main');
    if(!host) return;
    const nodes=[...host.querySelectorAll(targets)].filter(n=>!n.matches('.ok,.done'));
    if(!nodes.length) return;
    if(['#spstage','.fdrop','#dtstage','.bl-stage'].includes(targets)){
      onDrop(chip,nodes[0]); return;
    }
    const choose=e=>{
      if(!chip.isConnected){clearPick();return;}
      if(chip.contains(e.target)) return;
      const dest=e.target.closest(targets);
      clearPick();
      if(dest&&nodes.includes(dest)){
        e.preventDefault(); e.stopPropagation(); onDrop(chip,dest);
      }
    };
    chip.classList.add('tap-picked');
    nodes.forEach(n=>n.classList.add('tap-target'));
    picked={chip,nodes,choose};
    document.addEventListener('click',choose,true);
  }
  function drag(chip,{targets,onDrop}){
    chip.classList.add('draggable');
    chip.addEventListener('pointerdown',e=>{
      if(chip.classList.contains('ok')||e.button>0||e.isPrimary===false) return;
      const canTap=narrow();
      let travelled=false;
      if(picked?.chip!==chip) clearPick();
      e.preventDefault();
      const r=chip.getBoundingClientRect(); const dx=e.clientX-r.left, dy=e.clientY-r.top;
      const ghost=chip.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width=r.width+'px';
      document.body.appendChild(ghost); chip.classList.add('lifted');
      let over=null;
      let auto=null, lastY=e.clientY;
      const edge=()=>{ const z=70, v=lastY<z?-(z-lastY)/4:lastY>innerHeight-z?(lastY-innerHeight+z)/4:0; if(v) window.scrollBy(0,v); };
      const move=ev=>{
        if(ev.pointerId!==e.pointerId) return;
        if(!travelled && Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)>6){travelled=true;clearPick();}
        lastY=ev.clientY; if(travelled&&!auto) auto=setInterval(edge,16); ghost.style.left=(ev.clientX-dx)+'px'; ghost.style.top=(ev.clientY-dy)+'px';
        const t=document.elementFromPoint(ev.clientX,ev.clientY); const tg=t&&t.closest(targets);
        if(tg!==over){ over&&over.classList.remove('over'); over=tg; over&&over.classList.add('over'); } };
      const up=ev=>{ if(ev.pointerId!==e.pointerId) return; clearInterval(auto); document.removeEventListener('pointermove',move); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up);
        over&&over.classList.remove('over'); chip.classList.remove('lifted');
        if(ev.type==='pointercancel'){ghost.remove();return;}
        if(canTap&&!travelled){ghost.remove();pickItem(chip,targets,onDrop);return;}
        const ok = over ? onDrop(chip,over) : false;
        if(!ok){ const r2=chip.getBoundingClientRect(); ghost.style.transition='left .25s, top .25s'; ghost.style.left=r2.left+'px'; ghost.style.top=r2.top+'px'; setTimeout(()=>ghost.remove(),260); }
        else ghost.remove(); };
      move(e); document.addEventListener('pointermove',move); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up);
    });
  }
  const nope=c=>{ c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); };

  /* ---------- sorter: drag each item into a box ---------- */
  function sorter(el,{bins,items}){
    el.innerHTML='';
    const pool=h('div',{class:'pool'}); const binWrap=h('div',{class:'bins'});
    let left=items.length, mistakes=0;
    bins.forEach(b=>{ const [ie,lt]=splitIcon(b.label); const bc=toneKey(b.t)||tone(lt); binWrap.appendChild(h('div',{class:'bin','data-id':b.id,style:vars(bc)},`<h4>${(ie||b.t)?icon(ie,bc):''}${lt}</h4><div class="items"></div>`)); });
    shuffle(items).forEach(it=>{
      const c=h('div',{class:'chip','data-bin':it.bin},(it.ic&&window.ICONS&&ICONS[it.ic]?`<span class="fi">${svgIcon(it.ic,22)}</span>`:'')+splitIcon(it.label)[1]);
      drag(c,{targets:'.bin',onDrop:(chip,bin)=>{
        if(chip.dataset.bin===bin.dataset.id){ chip.classList.add('ok'); bin.querySelector('.items').appendChild(chip); left--; status.textContent = left? `${left} left` : `All sorted (${mistakes} wrong attempt${mistakes===1?'':'s'}).`; return true; }
        mistakes++; nope(chip); toast(it.why?('Hint: '+it.why):'Not that box. Try another one.'); return false; }});
      pool.appendChild(c);
    });
    const status=h('span',{class:'hint'},`Drag each item into the right box. ${items.length} to go.`);
    const reset=h('button',{class:'btn ghost small'},'Restart'); reset.onclick=()=>sorter(el,{bins,items});
    const r=h('div',{class:'row',style:'margin-top:10px;justify-content:space-between'}); r.append(status,reset);
    el.append(pool,binWrap,r);
  }

  /* ---------- matcher: drag each description onto its word ---------- */
  function matcher(el,pairs){
    el.innerHTML='';
    const wrap=h('div',{class:'match2'}); const L=h('div',{class:'col'}), R=h('div',{class:'pool'});
    let n=0, wrong=0;
    pairs.forEach((p,i)=>L.appendChild(h('div',{class:'mrow','data-i':i,style:vars(tone(p[0]))},`<div class="term">${p[0]}</div><div class="drop">drop here</div>`)));
    shuffle(pairs.map((p,i)=>[p[1],i])).forEach(([txt,i])=>{ const c=h('div',{class:'chip','data-i':i},txt);
      drag(c,{targets:'.mrow',onDrop:(chip,row)=>{
        if(row.classList.contains('done')) return false;
        if(row.dataset.i===chip.dataset.i){ chip.classList.add('ok'); const d=row.querySelector('.drop'); d.innerHTML=''; d.appendChild(chip); row.classList.add('done'); n++; if(n===pairs.length) stat.textContent=`All matched (${wrong} wrong attempt${wrong===1?'':'s'}).`; return true; }
        wrong++; nope(chip); toast('Not a match. Try another one.'); return false; }});
      R.appendChild(c); });
    wrap.append(R,L);
    const stat=h('span',{class:'hint'},'Drag each description onto the word it matches.');
    const reset=h('button',{class:'btn ghost small'},'Restart'); reset.onclick=()=>matcher(el,pairs);
    const r=h('div',{class:'row',style:'margin-top:10px;justify-content:space-between'}); r.append(stat,reset);
    el.append(wrap,r);
  }

  /* ---------- quiz: one question at a time ---------- */
  function quiz(el,questions,id,onDone,opts){
    opts=opts||{};
    let i=0, score=0; const log=[];
    const draw=()=>{
      el.innerHTML='';
      const w=h('div',{class:'qwrap'}); el.appendChild(w);
      if(i>=questions.length){ return finish(w); }
      const q=questions[i]; let answered=false;
      const right=()=>q.type==='fill'?q.answers[0]:q.type==='order'?q.items.join(' → '):q.options[q.answer];
      w.appendChild(h('div',{class:'qtop'},`<span>Question ${i+1} of ${questions.length}</span><div class="prog"><i style="width:${i/questions.length*100}%"></i></div><span>Score ${score}</span>`));
      w.appendChild(h('div',{class:'qtext'},q.q));
      const fb=h('div',{class:'fb'});
      const next=h('button',{class:'btn accent',disabled:''},i===questions.length-1?'See results':'Next →'); next.onclick=()=>{ i++; draw(); };
      const done=(ok,extra='')=>{ answered=true; if(ok) score++; log.push([q.q,ok,ok?'':right()]); fb.className='fb show '+(ok?'good':'bad'); fb.innerHTML=`<b>${ok?'Correct.':'Not quite.'}</b> ${extra}${q.explain?' '+q.explain:''}`; next.disabled=false; next.focus(); };
      if(q.type==='fill'){
        const f=h('div',{class:'fill row'}); const inp=h('input',{type:'text',placeholder:'Type your answer','aria-label':'answer'}); const go=h('button',{class:'btn'},'Check');
        const check=()=>{ if(answered) return; const v=norm(inp.value); if(!v){inp.focus();return;} const ok=fillOK(q,v); inp.classList.add(ok?'ok':'no'); inp.disabled=true; go.disabled=true; done(ok, ok?'':`<span class="ans">Correct answer: <b>${right()}</b></span>`); };
        go.onclick=check; inp.addEventListener('keydown',e=>{ if(e.key==='Enter') answered? next.click() : check(); });
        f.append(inp,go); w.appendChild(f); setTimeout(()=>inp.focus(),50);
      } else if(q.type==='order'){
        const ul=h('ol',{class:'order-list'}); let items=shuffle(q.items.map((t,k)=>({t,k}))); if(items.every((x,k)=>x.k===k)) items.reverse();
        const dr=()=>{ ul.innerHTML=''; items.forEach((it,k)=>{ const li=h('li',{},`<span>${it.t}</span>`); const up=h('button',{'aria-label':'move up'},'▲'), dn=h('button',{'aria-label':'move down'},'▼'); up.onclick=()=>{ if(k>0){[items[k-1],items[k]]=[items[k],items[k-1]]; dr();} }; dn.onclick=()=>{ if(k<items.length-1){[items[k+1],items[k]]=[items[k],items[k+1]]; dr();} }; li.append(up,dn); ul.appendChild(li); }); };
        dr(); const go=h('button',{class:'btn',style:'margin-top:10px'},'Check order');
        go.onclick=()=>{ const ok=items.every((x,k)=>x.k===k); [...ul.children].forEach((li,k)=>{ li.classList.add(items[k].k===k?'ok':'no'); li.querySelectorAll('button').forEach(b=>b.disabled=true); }); go.disabled=true; done(ok, ok?'':`<span class="ans">Correct order: <b>${right()}</b></span>`); };
        w.append(ul,go);
      } else {
        const opts=h('div',{class:'opts'}); const order=q.noShuffle?q.options.map((o,k)=>k):shuffle(q.options.map((o,k)=>k));
        order.forEach((k,pos)=>{ const b=h('button',{class:'opt'},`<span class="k">${'ABCD'[pos]}</span><span>${q.options[k]}</span>`); b.onclick=()=>{ if(answered) return; const ok=k===q.answer; opts.querySelectorAll('.opt').forEach(x=>x.disabled=true); b.classList.add(ok?'right':'wrong'); if(!ok) opts.children[order.indexOf(q.answer)].classList.add('right'); done(ok, ok?'':`<span class="ans">Correct answer: <b>${'ABCD'[order.indexOf(q.answer)]}. ${right()}</b></span>`); }; opts.appendChild(b); });
        w.appendChild(opts);
      }
      w.appendChild(fb);
      const nav=h('div',{class:'qnav'}); nav.append(h('span',{class:'hint'},q.type==='fill'?'Press Enter to check':''),next); w.appendChild(nav);
    };
    const finish=w=>{
      const pct=score/questions.length; const stars= pct===1?3: pct>=.75?2: pct>=.5?1:0;
      if(id) Store.setStars(id,stars); if(stars===3) confetti();
      w.innerHTML=`<div class="result card"><div class="hint">Your score</div><div class="big">${score} / ${questions.length}</div><div class="stars">${'★'.repeat(stars)}<span style="color:#d1d5db">${'★'.repeat(3-stars)}</span></div>
        <p>${stars===3?'Every answer right.':stars===2?'Nearly there. Have another go for all three stars.':stars===1?'Look at the ones you missed below, then try again.':'Read through the Learn step first, then come back.'}</p>
        <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">
          ${stars<2&&opts.onReview?`<button class="btn ghost" id="qrev" type="button">${opts.reviewLabel||'← Review Learn'}</button>`:''}
          <button class="btn${opts.onNext?' ghost':' accent'}" id="again" type="button">Try again (new order)</button>
          ${opts.onNext?`<button class="btn jb-go" id="qnext" type="button">${opts.nextLabel||'Next step →'}</button>`:''}
        </div>
        <div class="review">${log.map(([t,ok,a])=>`<div>${ok?'✓':'✗'} &nbsp;${t}${ok?'':`<span class="ans">Correct answer: <b>${a}</b></span>`}</div>`).join('')}</div></div>`;
      w.querySelector('#again').onclick=()=>quiz(el,shuffle(questions),id,onDone,opts);
      const qn=w.querySelector('#qnext'); if(qn) qn.onclick=opts.onNext;
      const qr=w.querySelector('#qrev'); if(qr) qr.onclick=opts.onReview;
      onDone&&onDone();
    };
    draw();
  }

  /* ---------- application questions: one at a time ---------- */
  /* ---------- auto-marking: keyword groups per marking point ---------- */
  const mnorm=t=>' '+String(t).toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
  const esc=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  /* Match related words within one statement, rather than joining unrelated facts.
     Only verbatim copied sentences are ignored: correct answers often reuse terms
     from the question, so vocabulary overlap alone is not evidence of copying. */
  const statements=t=>String(t).replace(/\b([ei])\.([ge])\.?/gi,'$1$2').split(/(?<!\d)\.|\.(?!\d)|[!?;\n]+|(?:[,\:]\s*|\b(?:but|whereas|while|and)\s+)(?=(?:the\s+)?(?:carbohydrase|amylase|protease|lipase|enzymes?|catalysts?)\b)/i).map(s=>mnorm(s).trim()).filter(Boolean);
  function dropCopied(answer,stem){
    const copied=new Set(statements(stem||''));
    return statements(answer).filter(s=>s.split(' ').length<6||!copied.has(s));
  }
  function positiveHit(text,word){
    const term=mnorm(word).trim();
    // Word stems are useful for scientific vocabulary, but numbers must not
    // match the beginning of a different value (45 must not match 450).
    const end=/^[0-9 ]+$/.test(term)?'(?![a-z0-9])':'';
    const re=new RegExp('(^|[^a-z0-9])'+esc(term)+end,'g'); let match;
    while((match=re.exec(text))){
      const before=text.slice(0,match.index+match[1].length);
      const explicitNegative=/\b(?:not|without|never|no)\b|\b(?:aren|isn|don|doesn|can|won) t\b/.test(term);
      const negated=/\b(?:not|never|no|cannot|can t|don t|doesn t|isn t|aren t|wasn t|weren t|won t|without)\b(?:\s+[a-z0-9]+){0,3}\s*$/.test(before);
      if(explicitNegative||!negated) return word;
    }
    return null;
  }
  function markAnswer(answer,rules,stem){
    const original=dropCopied(answer,stem), whole=mnorm(answer);
    // A pronoun can continue the preceding explanation without naming the nutrient again.
    const parts=original.flatMap((part,i)=>i&&/^(?:if )?(?:they|it|these|this)\b/.test(part)?[part,original[i-1]+' '+part]:[part]);
    const matchGroups=rule=>{
      const groups=Array.isArray(rule)?rule:rule.all;
      for(const part of parts){
        const hits=groups.map(group=>group.map(w=>positiveHit(part,w)).find(Boolean));
        if(hits.every(Boolean)) return hits;
        for(const pattern of rule.patterns||[]){
          const match=part.match(pattern);
          if(match&&positiveHit(part,match[0])) return [match[0]];
        }
      }
      return null;
    };
    return rules.map(rule=>{
      const spec=Array.isArray(rule)?{all:rule}:rule;
      // reject: any wrong or reversed claim anywhere loses the point, so contradictory answers never score
      if((spec.reject||[]).some(re=>typeof re==='function'?re(answer,parts,positiveHit):re.test(whole))) return {ok:false,hits:[]};
      if(spec.check){ const ok=!!spec.check(answer,parts,positiveHit); return {ok,hits:[]}; }
      if(spec.choices){
        const found=spec.choices.map(matchGroups).filter(Boolean);
        const ok=found.length>=(spec.minimum||1);
        return {ok,hits:ok?[...new Set(found.flat())]:[]};
      }
      const hits=matchGroups(spec.all);
      // also: an extra relation test (direction, units, pairing) on top of the keyword groups
      if(hits&&spec.also&&!spec.also(answer,parts,positiveHit)) return {ok:false,hits:[]};
      return {ok:!!hits,hits:hits||[]};
    });
  }
  function highlight(answer,words){
    let html=answer.replace(/&/g,'&amp;').replace(/</g,'&lt;');
    words.forEach(w=>{ const re=new RegExp('(^|[^A-Za-z0-9>])('+esc(w).replace(/ /g,'[^A-Za-z0-9]+')+'[A-Za-z]*)','gi'); html=html.replace(re,'$1<mark>$2</mark>'); });
    return html.replace(/\n/g,'<br>');
  }

  /* ---------- application questions: one at a time, auto-marked on Submit ---------- */
  function applyQs(el,list,key){
    let cur=0; const drafts={}; const rulesFor=i=>((window.MARKS||{})[key]||[])[i];
    const draw=()=>{
      el.innerHTML='';
      const pills=h('div',{class:'pills'}); list.forEach((a,i)=>{ const b=h('button',{class:i===cur?'on':''},`Problem ${i+1}`); b.onclick=()=>{ save(); cur=i; draw(); }; pills.appendChild(b); }); el.appendChild(pills);
      const a=list[cur]; const rules=rulesFor(cur); const max=a.marks||a.points.length; const d=h('div',{class:'apply card'});
      d.innerHTML=`<div class="aq-l"><div class="meta"><span class="lbl">Real-world problem ${cur+1} of ${list.length}</span><span class="marks">${max} marks</span></div>
        <div class="scn">${a.scenario}</div><p style="margin:.4em 0"><b>${a.question}</b></p>
        ${a.chain?`<div class="chain">Think it through: ${a.chain.map(c=>`<span>${c}</span>`).join('<i>→</i>')}</div>`:''}
        <textarea placeholder="Write your answer here, then press Submit to have it marked."></textarea>
        <div class="row">${(a.hints||[]).length?'<button class="btn small ghost hb">Hint</button>':''}<button class="btn small sb">Submit</button>
        <span style="flex:1"></span>${cur<list.length-1?'<button class="btn small ghost nx">Next problem →</button>':''}</div>
        <div class="hintbox">${(a.hints||[]).map(x=>'• '+x).join('<br>')}</div></div>
        <div class="markbox"></div>`;
      const ta=d.querySelector('textarea'); ta.value=drafts[cur]||'';
      const hb=d.querySelector('.hb'); hb&&(hb.onclick=()=>d.querySelector('.hintbox').classList.add('show'));
      const nx=d.querySelector('.nx'); nx&&(nx.onclick=()=>{ save(); cur++; draw(); });
      d.querySelector('.sb').onclick=()=>{
        const ans=ta.value.trim(); const box=d.querySelector('.markbox');
        if(ans.split(/\s+/).length<3){ d.classList.add('marked'); box.innerHTML='<p class="hint" style="color:var(--bad)">Write a bit more first. Aim for a full sentence for each mark.</p>'; ta.focus(); return; }
        const stem=(a.scenario+' '+a.question).replace(/<[^>]+>/g,' '); const res = rules ? markAnswer(ans,rules,stem) : a.points.map(()=>({ok:false,hits:[]}));
        const got=res.filter(r=>r.ok).length; const score=Math.round(got/a.points.length*max);
        const words=[].concat(...res.filter(r=>r.ok).map(r=>r.hits));
        box.innerHTML=`<div class="score"><span class="big">${score}<small> / ${max}</small></span><span>${score===max?'All key points found. Compare your answer with the model answer.':score>=max/2?'Some key points found. Check the suggestions below.':'Check the model answer, then add any missing explanations.'}</span></div>
          <div class="yours"><h4>Your answer</h4><p>${highlight(ans,words)}</p></div>
          ${got?`<div class="good-pts"><h4>Super — you included</h4><ul>${a.points.map((p,i)=>res[i].ok?`<li>${p}</li>`:'').join('')}</ul></div>`:''}
          ${got<a.points.length?`<div class="miss-pts"><h4>Missing — add this to your answer</h4><ul>${a.points.map((p,i)=>res[i].ok?'':`<li>${p}</li>`).join('')}</ul></div>`:''}
          <details class="model-d"><summary>Show the model answer</summary><p>${a.model}</p></details>
          <p class="hint" style="margin:8px 0 0">This is a suggested score. Check the model answer, especially if you expressed an idea differently.</p>`;
        d.querySelector('.sb').textContent='Submit again'; d.classList.add('marked');
        if(window.innerWidth<900) box.scrollIntoView({behavior:'smooth',block:'nearest'});
      };
      el.appendChild(d);
    };
    const save=()=>{ const t=el.querySelector('textarea'); if(t) drafts[cur]=t.value; };
    draw();
  }

  /* ---------- page ---------- */
  const card=(title,sub)=>{ const c=h('section',{class:'card'}); if(title) c.appendChild(h('h2',{},title)); if(sub) c.appendChild(h('p',{class:'sub'},sub)); return c; };
  function nav(cur){
    const n=$('#lessonnav'); n.innerHTML=`<div class="grp">${TOPIC.subject} · ${TOPIC.title}</div>`;
    TOPIC.lessons.forEach((l,i)=>{ const lc=l.accent||LESSON_COL[i%LESSON_COL.length]; n.appendChild(h('a',{href:'#'+l.id,class:cur===l.id?'on':'',style:`--lc:${lc};--lc-soft:${lc}1a;--lc-dark:${lc}`},`<span class="num">${l.code}</span><span class="nm">${l.short}</span>${dots(Store.stars(TOPIC.id+'-'+l.id))}`)); });
    n.appendChild(h('div',{class:'sep'}));
    n.appendChild(h('a',{href:'#final',class:cur==='final'?'on':''},`<span class="num">ALL</span><span class="nm">Final challenge</span>${dots(Store.stars(TOPIC.id+'-final'))}`));
    n.appendChild(h('a',{href:'#glossary',class:cur==='glossary'?'on':''},`<span class="num">A–Z</span><span class="nm">Key word bank</span>`));
    n.querySelectorAll('a').forEach(a=>{ if(!a.style.getPropertyValue('--lc')) a.style.cssText='--lc:#7c3aed;--lc-soft:#7c3aed1a;--lc-dark:#7c3aed'; });
    const on=n.querySelector('.on'); if(on&&window.innerWidth<900) on.scrollIntoView({inline:'center',block:'nearest'});
    $('#xp').innerHTML=`<b>★</b> ${Store.total()} stars`;
  }
  function stepBridge(o){
    const bar=h('div',{class:'journey-bridge'});
    const txt=h('div',{class:'jb-txt'},`<span class="jb-kicker">${o.kicker||''}</span><span class="jb-msg">${o.text||''}</span>`);
    const act=h('div',{class:'jb-act'});
    if(o.backLabel&&o.onBack){ const bk=h('button',{type:'button',class:'btn ghost small'},o.backLabel); bk.onclick=o.onBack; act.appendChild(bk); }
    if(o.nextLabel){
      if(o.nextHref){ act.appendChild(h('a',{class:'btn jb-go',href:o.nextHref},o.nextLabel)); }
      else if(o.onNext){ const nx=h('button',{type:'button',class:'btn jb-go'},o.nextLabel); nx.onclick=o.onNext; act.appendChild(nx); }
    }
    bar.append(txt,act); return bar;
  }
  function tabs(main,defs,active,base){
    const bar=h('div',{class:'tabbar journey-bar',role:'tablist','aria-label':'Lesson steps'}); const panel=h('div',{class:'tab-panel'});
    const seen=new Set(); let curId=active||defs[0].id;
    const syncBtns=()=>{
      defs.forEach((t,idx)=>{
        const isOn=t.id===curId, isDone=!isOn&&seen.has(t.id);
        t.btn.classList.toggle('on',isOn);
        t.btn.classList.toggle('done',isDone);
        t.btn.setAttribute('aria-selected',isOn?'true':'false');
        const num=t.btn.querySelector('.step-n');
        if(num) num.textContent=isDone?'✓':String(idx+1);
      });
    };
    const go=(id,scroll)=>{
      if(curId) seen.add(curId);
      curId=(defs.find(t=>t.id===id)||defs[0]).id;
      seen.add(curId);
      history.replaceState(null,'','#'+base+'/'+curId);
      syncBtns();
      panel.innerHTML='';
      (defs.find(t=>t.id===curId)||defs[0]).render(panel,nextId=>go(nextId,true));
      if(scroll){ const topEl=main.querySelector('.studio-mast')||bar; topEl.scrollIntoView({behavior:'smooth',block:'start'}); }
    };
    defs.forEach((t,idx)=>{
      if(idx>0) bar.appendChild(h('span',{class:'step-arr','aria-hidden':'true'},'→'));
      const b=h('button',{type:'button',class:t.id===curId?'on':'',role:'tab'},`<span class="step-n">${idx+1}</span><span class="step-lbl">${t.label}</span>${t.badge?` <span class="badge">${t.badge}</span>`:''}`);
      b.onclick=()=>go(t.id,false); t.btn=b; bar.appendChild(b);
    });
    const lh=document.body.classList.contains('studio-v1')&&main.querySelector('.lhead');
    if(lh){ const mast=h('div',{class:'studio-mast'}); main.insertBefore(mast,lh); mast.append(lh,bar); main.appendChild(panel); }
    else main.append(bar,panel);
    seen.add(curId); syncBtns();
    (defs.find(t=>t.id===curId)||defs[0]).render(panel,nextId=>go(nextId,true));
  }
  function header(main,code,title,text,goals,prev,next,ic){
    const gHtml=goals&&goals.length?`<details class="goals-pop"><summary>Goals (${goals.length})</summary><div class="goals-list">${goals.map(g=>`<span>${g}</span>`).join('')}</div></details>`:'';
    main.appendChild(h('div',{class:'lhead'},`<div class="ttl">${ic?`<span class="ico lg">${svgIcon(ic,26)}</span>`:''}<div class="ttl-body"><div class="lhead-row"><span class="code">${code}</span><h1>${title}</h1>${gHtml}</div>${text?`<p>${text}</p>`:''}</div></div>
      <div class="pn">${prev?`<a class="btn ghost small" href="#${prev[0]}">← ${prev[1]}</a>`:''}${next?`<a class="btn ghost small" href="#${next[0]}">${next[1]} →</a>`:''}</div>`));
  }
  function renderLesson(l,tab){
    const m=$('#main'); m.innerHTML=''; const c=h('div',{class:'content'}); m.appendChild(c);
    const idx=TOPIC.lessons.indexOf(l), pv=TOPIC.lessons[idx-1], nx=TOPIC.lessons[idx+1];
    setAccent(l.accent||LESSON_COL[idx%LESSON_COL.length]);
    header(c,'Lesson '+l.code,l.title,l.hook,l.goals,pv&&[pv.id,pv.short],nx?[nx.id,nx.short]:['final','Final challenge'],l.ico||['diet','test','energy','organ','enzyme','other'][idx]);
    const hasExp=(l.widgets||[]).length>0, totSteps=hasExp?4:3, sNum=n=>hasExp?n:n-1;
    const defs=[];
    if(hasExp) defs.push({id:'explore',label:'Explore',badge:l.widgets.length,render(p,goTab){
      const isStudio=document.body.classList.contains('studio-v1');
      const box=card(); box.classList.add('stage-card');
      const bar=h('div',{class:'stage-bar'}), pills=h('div',{class:'pills'}), sub=h('p',{class:'sub'}), stage=h('div',{class:'stage-body'});
      bar.appendChild(pills); box.append(bar,sub,stage); p.appendChild(box);
      const seenActs=new Set([0]);
      const buildInsp=(i,w)=>{
        const head=h('div',{class:'insp-head'});
        head.appendChild(h('div',{class:'insp-kicker'},`Step 1 of ${totSteps} · Explore (${i+1}/${l.widgets.length})`));
        const list=h('div',{class:'insp-acts'});
        l.widgets.forEach((x,j)=>{
          const isCur=j===i, wasSeen=!isCur&&seenActs.has(j);
          const b=h('button',{type:'button',class:(isCur?'on':'')+(wasSeen?' seen':'')},`<span class="ia-n">${wasSeen?'✓':(j+1)}</span><span>${x.title}</span>`);
          b.onclick=()=>show(j); list.appendChild(b);
        });
        head.appendChild(list);
        if(w.intro) head.appendChild(h('p',{class:'insp-sub'},w.intro));
        return head;
      };
      const buildNext=i=>{
        const foot=h('div',{class:'insp-next'});
        const isLast=i>=l.widgets.length-1, allSeen=seenActs.size>=l.widgets.length;
        if(!isLast){
          const nb=h('button',{type:'button',class:'insp-act-next'},`<span>Next activity (${i+2}/${l.widgets.length}): <b>${l.widgets[i+1].title}</b></span><span aria-hidden="true">→</span>`);
          nb.onclick=()=>show(i+1); foot.appendChild(nb);
        }
        if(isLast||allSeen){
          foot.appendChild(h('div',{class:'insp-done-note'},`✓ All ${l.widgets.length} activities explored · Up next`));
          const lb=h('button',{type:'button',class:'btn jb-go full'},`Step 2: Learn key ideas →`);
          lb.onclick=()=>goTab('learn'); foot.appendChild(lb);
        } else {
          const lb=h('button',{type:'button',class:'insp-learn-link'},`Finished exploring? Continue to <b>Step 2: Learn →</b>`);
          lb.onclick=()=>goTab('learn'); foot.appendChild(lb);
        }
        return foot;
      };
      const switcher=h('div',{class:'mobile-activity'});
      const menu=h('select',{'aria-label':'Choose an activity'});
      l.widgets.forEach((w,i)=>{const opt=h('option',{value:i});opt.textContent=(i+1)+' / '+l.widgets.length+'   '+w.title;menu.appendChild(opt);});
      const back=h('button',{type:'button','aria-label':'Previous activity'},'&#8592;');
      const forward=h('button',{type:'button','aria-label':'Next activity'},'&#8594;');
      switcher.append(back,menu,forward);
      if(isStudio) box.insertBefore(switcher,stage);
      menu.onchange=()=>show(menu.selectedIndex);
      back.onclick=()=>show(menu.selectedIndex-1);
      forward.onclick=()=>show(menu.selectedIndex+1);
      const show=i=>{ const changing=!!stage.firstChild;
        clearPick(); menu.selectedIndex=i; back.disabled=i===0; forward.disabled=i===l.widgets.length-1;
        seenActs.add(i); pills.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',i===j)); const w=l.widgets[i];
        sub.innerHTML=w.intro||''; sub.style.display=!isStudio&&w.intro?'':'none'; bar.style.display=isStudio?'none':''; stage.innerHTML='';
        w.render(stage,{sorter,matcher,toast,confetti,h,shuffle});
        if(isStudio){
          const insp=buildInsp(i,w), nextBox=buildNext(i), sim=stage.querySelector(':scope > .sim'), lab=stage.querySelector(':scope > .lab');
          const vxSide=stage.querySelector(':scope > .vx > .vx-side'), spSide=stage.querySelector(':scope > .spell > .spell-side');
          if(sim){
            const topCh=stage.querySelector(':scope > .ch'), stBox=sim.querySelector('.stage'), ctl=sim.querySelector(':scope > .ctl, :scope > .spell-side'), log=stage.querySelector(':scope > .logwrap');
            if(topCh&&stBox){ topCh.classList.add('canvas-ch'); stBox.insertBefore(topCh,stBox.firstChild); }
            if(log&&stBox&&stBox.parentElement) stBox.parentElement.appendChild(log);
            if(ctl){ ctl.classList.add('ctl'); ctl.insertBefore(insp,ctl.firstChild); ctl.appendChild(nextBox); }
          }else if(lab){
            const bench=lab.querySelector(':scope > .bench'), ctl=lab.querySelector(':scope > .controls'), log=stage.querySelector(':scope > .logwrap');
            if(log&&bench){ const col=h('div',{class:'lab-main'}); lab.insertBefore(col,bench); col.append(bench,log); }
            if(ctl){ ctl.insertBefore(insp,ctl.firstChild); ctl.appendChild(nextBox); }
          }else if(vxSide||spSide){
            const side=vxSide||spSide; side.classList.add('ws-rpanel'); side.insertBefore(insp,side.firstChild); side.appendChild(nextBox);
          }else{
            const wrap=h('div',{class:'sim ws-game'}), gStage=h('div',{class:'stage ws-game-stage'}), gCtl=h('div',{class:'ctl ws-game-ctl'});
            while(stage.firstChild) gStage.appendChild(stage.firstChild);
            gCtl.append(insp,nextBox); wrap.append(gCtl,gStage); stage.appendChild(wrap);
          }
        }
        if(isStudio){
          stage.querySelectorAll('#spsvg,#mfsvg,#ebsvg,#dtsvg,#sssvg,#emsvg,#cbsvg,#bsvg,#cpsvg,#msvg,#fsvg,#psvg,#tsvg,#dsvg,#chsvg,#lfsvg').forEach(diagramZoom);
          arrangeTools(stage);
          if(changing&&narrow()) switcher.scrollIntoView({block:'start',behavior:'instant'});
        }
        if(window.Kit&&Kit.after) Kit.after(stage,w); };
      l.widgets.forEach((w,i)=>{ const b=h('button',{type:'button'},w.title); b.onclick=()=>show(i); pills.appendChild(b); }); show(0);
      p.appendChild(stepBridge({
        kicker:`Step 1 of ${totSteps} · Explore`,
        text:'Tried the interactive lab? Move to Step 2 to lock in the key words and lesson summary.',
        nextLabel:'Step 2: Learn key ideas →',
        onNext:()=>goTab('learn')
      }));
    }});
    defs.push(
      {id:'learn',label:'Learn',render(p,goTab){ const g=h('div',{class:'grid2'});
        const k=card('Key words','Say what each word means, then tap the card to check.'); k.appendChild(flipCards(l.keywords));
        const s=card('Summary'); const ul=h('ol',{class:'summary'}); l.summary.forEach(x=>ul.appendChild(h('li',{},`${icon(x[0],toneKey(x[0])||tone(x[1]))}<span>${x[1]}</span>`))); s.appendChild(ul);
        if(l.memory) s.appendChild(h('div',{class:'memory'},`<b>Remember</b> ${l.memory}`));
        if(l.fact) s.appendChild(h('div',{class:'foul'},l.fact[1]));
        g.append(k,s); p.appendChild(g);
        p.appendChild(stepBridge({
          kicker:`Step ${sNum(2)} of ${totSteps} · Learn`,
          text:`Ready to see what stuck? Take the ${l.quiz.length}-question quiz to earn up to 3 stars.`,
          backLabel:hasExp?'← Step 1: Explore':null,
          onBack:hasExp?()=>goTab('explore'):null,
          nextLabel:`Step ${sNum(3)}: Take the Quiz (${l.quiz.length}) →`,
          onNext:()=>goTab('quiz')
        }));
      }},
      {id:'quiz',label:'Quiz',badge:l.quiz.length,render(p,goTab){ const d=card(); p.appendChild(d);
        quiz(d,l.quiz,TOPIC.id+'-'+l.id,()=>nav(l.id),{
          nextLabel:`Step ${sNum(4)}: Apply it (${l.apply.length}) →`,
          onNext:()=>goTab('apply'),
          reviewLabel:`← Review Step ${sNum(2)}: Learn`,
          onReview:()=>goTab('learn')
        });
        p.appendChild(stepBridge({
          kicker:`Step ${sNum(3)} of ${totSteps} · Quiz`,
          text:'Up next: apply what you know to real-world exam scenarios with instant feedback.',
          backLabel:`← Step ${sNum(2)}: Learn`,
          onBack:()=>goTab('learn'),
          nextLabel:`Step ${sNum(4)}: Apply it (${l.apply.length}) →`,
          onNext:()=>goTab('apply')
        }));
      }},
      {id:'apply',label:'Apply it',badge:l.apply.length,render(p,goTab){
        p.appendChild(h('p',{class:'hint',style:'margin-top:-6px'},'You don\'t need to have memorised these. Work them out from what you know, write your answer, then press Submit.'));
        const d=h('div'); p.appendChild(d); applyQs(d,l.apply,l.id);
        p.appendChild(stepBridge({
          kicker:`Step ${sNum(4)} of ${totSteps} · Apply it`,
          text:nx?`Finished this lesson? Continue straight to Lesson ${nx.code} · ${nx.short}.`:'Finished every lesson in this topic? Try the whole-topic Final challenge.',
          backLabel:`← Step ${sNum(3)}: Quiz`,
          onBack:()=>goTab('quiz'),
          nextLabel:nx?`Next lesson: ${nx.short} →`:'Final challenge →',
          nextHref:'#'+(nx?nx.id:'final')
        }));
      }}
    );
    tabs(c,defs,tab||(hasExp?'explore':'learn'),l.id);
  }
  function renderFinal(tab){
    const m=$('#main'); m.innerHTML=''; const c=h('div',{class:'content'}); m.appendChild(c); const F=TOPIC.final;
    const last=TOPIC.lessons[TOPIC.lessons.length-1];
    setAccent('#7c3aed'); header(c,'Whole topic','Final challenge',F.intro,null,[last.id,last.short],['glossary','Key word bank'],'trophy');
    const pool=[]; TOPIC.lessons.forEach(l=>l.quiz.forEach(q=>{ if(q.type!=='order') pool.push(q); }));
    tabs(c,[
      {id:'exam',label:'Exam technique',render(p,goTab){ const d=card('Command words','Flip a card and try the question. Open “Check answer” and give yourself one mark for each point you covered.');
        d.appendChild(flipCards(F.commandWords.map(([word,def,example,guide])=>({word,def,example,guide})),true,true)); p.appendChild(d);
        p.appendChild(stepBridge({kicker:'Step 1 of 3 · Exam technique',text:'Ready to test the whole topic? Try 15 mixed questions across every lesson.',nextLabel:'Step 2: Mixed quiz (15) →',onNext:()=>goTab('quiz')}));
      }},
      {id:'quiz',label:'Mixed quiz',badge:15,render(p,goTab){ const d=card(); p.appendChild(d);
        quiz(d,shuffle(pool).slice(0,15),TOPIC.id+'-final',()=>nav('final'),{nextLabel:`Step 3: Big questions (${F.apply.length}) →`,onNext:()=>goTab('apply')});
        p.appendChild(stepBridge({kicker:'Step 2 of 3 · Mixed quiz',text:'Finish off with the extended multi-mark questions.',backLabel:'← Step 1: Exam technique',onBack:()=>goTab('exam'),nextLabel:`Step 3: Big questions (${F.apply.length}) →`,onNext:()=>goTab('apply')}));
      }},
      {id:'apply',label:'Big questions',badge:F.apply.length,render(p,goTab){ const d=h('div'); p.appendChild(d); applyQs(d,F.apply,'final');
        p.appendChild(stepBridge({kicker:'Step 3 of 3 · Big questions',text:'Review every definition in the A–Z key word bank.',backLabel:'← Step 2: Mixed quiz',onBack:()=>goTab('quiz'),nextLabel:'Key word bank →',nextHref:'#glossary'}));
      }}
    ],tab||'exam','final');
  }
  function renderGlossary(){
    const m=$('#main'); m.innerHTML=''; const c=h('div',{class:'content'}); m.appendChild(c);
    setAccent('#0d9488'); header(c,'Wordbank','Key word bank','Every key word in the topic, A to Z. Search for one, or flip through them all.',null,null,null,'book');
    const d=card(); const s=h('input',{class:'search',placeholder:'Search a word…'}); const box=h('div'); d.append(s,box); c.appendChild(d);
    const all=[]; TOPIC.lessons.forEach(l=>l.keywords.forEach(k=>all.push(k))); all.sort((a,b)=>a.word.localeCompare(b.word));
    const draw=()=>{ const v=norm(s.value); box.innerHTML=''; box.appendChild(flipCards(all.filter(k=>!v||norm(k.word+' '+k.def).includes(v)),true)); };
    s.oninput=draw; draw();
  }
  function setAccent(c){ const r=document.documentElement.style; r.setProperty('--accent',c); r.setProperty('--accent-soft',c+'1f'); r.setProperty('--accent-ink',c); }
  function route(){
    const [id,tab]=(location.hash||'#'+TOPIC.lessons[0].id).slice(1).split('/');
    if(id==='final') renderFinal(tab); else if(id==='glossary') renderGlossary();
    else renderLesson(TOPIC.lessons.find(l=>l.id===id)||TOPIC.lessons[0],tab);
    nav(id); window.scrollTo(0,0);
  }
  window.Engine={ diagramZoom, markAnswer, tone, toneKey, vars, svg:(k,n)=>svgIcon(k,n), start(t){ TOPIC=t; document.title=t.title+' · Revision'; window.addEventListener('hashchange',route); route(); }, Store, sorter, matcher, drag, toast, confetti, shuffle, h, stepBridge };
})();
