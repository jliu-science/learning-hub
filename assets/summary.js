/* ===== Local progress summary modal for Learning Hub (reads localStorage only, never uploads). ===== */
(function(){
  const SUBJECTS=[
    {id:'digestion', name:'Biology · Digestion', max:18, col:'#0f9d76'},
    {id:'chemical-energy', name:'Chemistry · Chemical energy', max:12, col:'#ea580c'},
    {id:'contact-forces', name:'Physics · Contact forces', max:12, col:'#2563eb'},
    {id:'magnetism', name:'Physics · Magnetism & electromagnets', max:12, col:'#2563eb'},
    {id:'area-volume', name:'Maths · Perimeter, area & volume', max:39, col:'#7c3aed'},
    {id:'fractions-decimals', name:'Maths · Fractions & decimals', max:27, col:'#0d9488'}
  ];
  const TC_NAMES={
    'index-laws':'Index laws',
    'sequences':'Linear and quadratic sequences',
    'negatives':'Negative numbers',
    'hcf-lcm':'HCF and LCM',
    'polygons':'Angles in polygons',
    'constructions':'Constructions',
    'circles':'Circle properties',
    'ordering':'Ordering fractions',
    'four-ops':'Add, subtract, multiply and divide fractions',
    'amounts':'Fractions of amounts',
    'percent-change':'Percentage increase and decrease',
    'fdp':'Converting fractions, decimals and percentages',
    'trees':'Tree diagrams',
    'sample-space':'Sample space diagrams',
    'experimental':'Experimental probability',
    'brackets':'Expanding and factorising brackets',
    'equations':'Solving equations',
    'further-indices':'Further indices',
    'reciprocal':'Reciprocal'
  };
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function readData(){
    const totalStars=window.Engine&&Engine.Store?Engine.Store.total():0;
    const subjects=SUBJECTS.map(s=>{
      const stars=window.Engine&&Engine.Store?Engine.Store.total(s.id):0;
      const pct=Math.min(100,Math.round(stars/s.max*100));
      return Object.assign({},s,{stars,pct});
    });
    let fc={got:0,notYet:0,days:0};
    try{
      const raw=JSON.parse(localStorage.getItem('lh-flashcards-v1'))||{};
      const seen=Object.values(raw.seen||{});
      fc.got=seen.filter(x=>x&&x.ok===true).length;
      fc.notYet=seen.filter(x=>x&&x.ok===false).length;
      fc.days=Object.keys(raw.plans||{}).length;
    }catch(e){}
    let tc={sure:0,unsure:0,notyet:0,weak:[]};
    try{
      const raw=JSON.parse(localStorage.getItem('lh-maths-testcheck-v1'))||{};
      const rate=raw.rate||{};
      const notyetIds=[], unsureIds=[];
      Object.entries(rate).forEach(([id,v])=>{
        if(v==='sure') tc.sure++;
        else if(v==='unsure'){ tc.unsure++; unsureIds.push(id); }
        else if(v==='notyet'){ tc.notyet++; notyetIds.push(id); }
      });
      tc.weak=[...notyetIds,...unsureIds].map(id=>TC_NAMES[id]||id);
    }catch(e){}
    return {totalStars,subjects,fc,tc};
  }

  function plainSummary(d){
    const today=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    const lines=[
      `Learning Hub — Progress summary (${today})`,
      `Total stars: ${d.totalStars}`,
      '',
      'Subjects:'
    ];
    d.subjects.forEach(s=>lines.push(`- ${s.name}: ${s.pct}% (${s.stars}/${s.max} stars)`));
    lines.push('', `Daily flashcards: ${d.fc.got} Got it, ${d.fc.notYet} Not yet (${d.fc.days} day${d.fc.days===1?'':'s'} started)`);
    lines.push(`Maths Test check: ${d.tc.sure}/19 Sure, ${d.tc.unsure} A bit unsure, ${d.tc.notyet} Not yet`);
    if(d.tc.weak.length) lines.push(`Focus next (Test check): ${d.tc.weak.slice(0,5).join('; ')}`);
    return lines.join('\n');
  }

  function injectStyles(){
    if(document.getElementById('lh-sum-css')) return;
    const st=document.createElement('style');
    st.id='lh-sum-css';
    st.textContent=`
      .hub-top{display:flex;align-items:center;justify-content:flex-start;gap:14px;flex-wrap:wrap}
      .hub-top h1{margin:0}
      .sum-btn{background:#fff;border:1px solid #d9cdb5;color:#3d3a33;border-radius:999px;padding:6px 13px;font-size:.84rem;font-weight:600;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
      .sum-btn:hover,.sum-btn:focus-visible{background:#faf6ec;border-color:#a89c84;color:#1d1b16;outline:none}
      .sum-bg{position:fixed;inset:0;z-index:120;background:rgba(27,35,51,.55);display:grid;place-items:center;padding:16px;backdrop-filter:blur(2px)}
      .sum-box{width:min(100%,520px);max-height:90vh;overflow:auto;background:#fffdf9;color:#1d1b16;border-radius:14px;border:1px solid #e6dcc8;box-shadow:0 20px 50px rgba(27,35,51,.28);padding:20px 22px}
      .sum-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
      .sum-head h2{margin:0;font-size:1.15rem;font-family:"Fraunces",Georgia,serif}
      .sum-x{margin-left:auto;background:none;border:1px solid #e6dcc8;border-radius:8px;width:30px;height:30px;display:grid;place-items:center;color:#5a5348;font-size:1rem}
      .sum-x:hover{background:#efe7d6;color:#1d1b16}
      .sum-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:14px}
      .sum-kpi{background:#faf6ec;border:1px solid #e6dcc8;border-radius:10px;padding:9px 10px}
      .sum-kpi b{display:block;font-size:1.15rem;line-height:1.2}
      .sum-kpi span{font-size:.75rem;color:#7a7366}
      .sum-sec{margin:12px 0 6px;font-size:.74rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7a7366}
      .sum-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
      .sum-item{display:flex;flex-direction:column;gap:4px}
      .sum-row{display:flex;justify-content:space-between;gap:8px;font-size:.88rem}
      .sum-row span:last-child{font-family:"IBM Plex Mono",monospace;font-size:.8rem;color:#5a5348}
      .sum-bar{height:6px;background:#efe7d6;border-radius:999px;overflow:hidden}
      .sum-bar i{display:block;height:100%;border-radius:999px}
      .sum-weak{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
      .sum-weak span{font-size:.78rem;background:#fef3c7;color:#92400e;border:1px solid #fde68a;border-radius:999px;padding:2px 9px}
      .sum-empty{font-size:.84rem;color:#7a7366;margin:4px 0 0}
      .sum-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding-top:12px;border-top:1px solid #e6dcc8;flex-wrap:wrap}
      .sum-note{font-size:.76rem;color:#7a7366}
      @media (max-width:520px){.sum-kpis{grid-template-columns:1fr}.sum-btn{padding:4px 8px;font-size:.74rem}}
    `;
    document.head.appendChild(st);
  }

  function copyText(text,btn){
    let settled=false;
    const done=()=>{ if(settled) return; settled=true; btn.textContent='Copied!'; setTimeout(()=>{ btn.textContent='Copy summary'; },1800); };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      const t=setTimeout(()=>{ if(!settled) fallbackCopy(text,done); },150);
      navigator.clipboard.writeText(text).then(()=>{ clearTimeout(t); done(); }).catch(()=>{ clearTimeout(t); fallbackCopy(text,done); });
    }else fallbackCopy(text,done);
  }
  function fallbackCopy(text,done){
    try{
      const ta=document.createElement('textarea'); ta.value=text; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.left='-9999px'; ta.style.top='0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy'); ta.remove();
    }catch(e){}
    done();
  }

  function openSummary(){
    injectStyles();
    const existing=document.getElementById('lh-sum-bg');
    if(existing) existing.remove();
    const d=readData();
    const bg=document.createElement('div');
    bg.id='lh-sum-bg'; bg.className='sum-bg'; bg.setAttribute('role','dialog'); bg.setAttribute('aria-modal','true'); bg.setAttribute('aria-label','Progress summary');
    bg.innerHTML=`<div class="sum-box">
      <div class="sum-head">
        <h2>Progress summary</h2>
        <button class="sum-x" type="button" aria-label="Close">✕</button>
      </div>
      <div class="sum-kpis">
        <div class="sum-kpi"><b>★ ${d.totalStars}</b><span>Total stars</span></div>
        <div class="sum-kpi"><b>${d.fc.got} / ${d.fc.got+d.fc.notYet}</b><span>Flashcards got (${d.fc.notYet} to revisit)</span></div>
        <div class="sum-kpi"><b>${d.tc.sure} / 19</b><span>Test check sure</span></div>
      </div>
      <div class="sum-sec">Subjects</div>
      <ul class="sum-list">${d.subjects.map(s=>`<li class="sum-item">
        <div class="sum-row"><span>${esc(s.name)}</span><span>${s.pct}% · ${s.stars}/${s.max}★</span></div>
        <div class="sum-bar"><i style="width:${s.pct}%;background:${s.col}"></i></div>
      </li>`).join('')}</ul>
      <div class="sum-sec">Test check · topics to focus on</div>
      ${d.tc.weak.length?`<div class="sum-weak">${d.tc.weak.slice(0,6).map(n=>`<span>${esc(n)}</span>`).join('')}${d.tc.weak.length>6?`<span>+${d.tc.weak.length-6} more</span>`:''}</div>`
        :`<p class="sum-empty">${d.tc.sure?'No topics marked Not yet or A bit unsure.':'Rate your topics in Maths Test check to see what to focus on.'}</p>`}
      <div class="sum-foot">
        <span class="sum-note">Saved only in this browser. Nothing is uploaded.</span>
        <button class="btn small" type="button" id="sum-copy">Copy summary</button>
      </div>
    </div>`;
    const close=()=>{ bg.remove(); document.removeEventListener('keydown',onKey); };
    const onKey=e=>{ if(e.key==='Escape') close(); };
    bg.addEventListener('click',e=>{ if(e.target===bg) close(); });
    bg.querySelector('.sum-x').onclick=close;
    bg.querySelector('#sum-copy').onclick=e=>copyText(plainSummary(d),e.currentTarget);
    document.addEventListener('keydown',onKey);
    document.body.appendChild(bg);
  }

  injectStyles();
  const btn=document.getElementById('sum-open');
  if(btn) btn.addEventListener('click',openSummary);
  window.LHSummary={open:openSummary,readData,plainSummary};
})();
