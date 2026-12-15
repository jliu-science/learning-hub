/* ===== Flashcard characters. The sample set was redrawn from a student's hand-made cards (Panter.W, Magie.B, Wazid.P, Backer.S)
   plus photos of coloured-pencil cut-outs. With the Picture studio (../assets/studio.js) each child can use their own
   drawings or favourite characters instead. They stand on top of the question card. A right answer brings one character
   out to celebrate; a slip pops up a gentle, encouraging nudge. ===== */
(function(){
  const K='#1b1a17', SW='stroke="#1b1a17" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  const face=`<rect x="34" y="40" width="52" height="36" rx="2" fill="#fffefa" ${SW}/>
    <circle cx="51" cy="56" r="2.4" fill="${K}"/><circle cx="69" cy="56" r="2.4" fill="${K}"/><path d="M55 61q5 5 10 0" fill="none" ${SW}/>
    <path d="M43 63l3-1.5M46 64l3-1.5M71 63l3-1.5M74 64l3-1.5" stroke="#f08aa4" stroke-width="2" stroke-linecap="round"/>`;
  const legs=c=>`<rect x="44" y="75" width="8" height="10" fill="${c}" ${SW}/><rect x="68" y="75" width="8" height="10" fill="${c}" ${SW}/>`;
  const CH=[
    { name:'Panter.W', col:'#2e8b57', svg:`<path d="M20 74l14-22 4 6-12 20z" fill="#e2372f" ${SW}/><path d="M24 70l8-13" stroke="#2e8b57" stroke-width="4"/>
        <circle cx="22" cy="74" r="6" fill="#2e8b57" ${SW}/>
        <path d="M86 46l10 6-6 22-6-4z" fill="#e2372f" ${SW}/><path d="M88 52l4 2-4 14" stroke="#2e8b57" stroke-width="3" fill="none"/>
        <path d="M92 70l14-30" ${SW}/><path d="M104 38l6-6 1 9z" fill="#2e8b57" ${SW}/>
        ${legs('#2e8b57')}${face}<path d="M38 42q4-12 22-12t24 10z" fill="#2e8b57" ${SW}/><circle cx="62" cy="28" r="4" fill="#e2372f" ${SW}/>
        <circle cx="14" cy="22" r="3" fill="#e2372f"/><circle cx="19" cy="24" r="1.6" fill="#2e8b57"/><circle cx="104" cy="88" r="3" fill="#e2372f"/><circle cx="99" cy="85" r="1.6" fill="#2e8b57"/>` },
    { name:'Magie.B', col:'#1f8fb0', svg:`<rect x="24" y="48" width="12" height="16" fill="#1f8fb0" ${SW} transform="rotate(25 30 56)"/><rect x="84" y="48" width="12" height="16" fill="#ef6f8f" ${SW} transform="rotate(-25 90 56)"/>
        <rect x="92" y="58" width="9" height="20" fill="#1f8fb0" ${SW}/><rect x="98" y="56" width="9" height="20" fill="#ef6f8f" ${SW}/>
        <circle cx="20" cy="72" r="10" fill="#1f8fb0" ${SW}/><circle cx="17" cy="70" r="1.6" fill="${K}"/><circle cx="23" cy="70" r="1.6" fill="${K}"/><path d="M14 82h4M22 82h4" ${SW}/>
        ${legs('#1f8fb0')}${face}<path d="M42 46q3-3 6-1M70 44q3 2 1 5" stroke="#e2372f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <rect x="50" y="24" width="20" height="16" fill="#1f8fb0" ${SW}/><rect x="56" y="16" width="8" height="8" fill="#ef6f8f" ${SW}/>
        <path d="M16 18l3 10" stroke="#ef6f8f" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="33" r="2" fill="#ef6f8f"/>
        <path d="M102 82q0-6 5-6t4 5-4 5v3" fill="none" stroke="#1f8fb0" stroke-width="3" stroke-linecap="round"/><circle cx="107" cy="94" r="1.8" fill="#1f8fb0"/>` },
    { name:'Wazid.P', col:'#3b2a8f', svg:`<path d="M34 52l-10 8 4 12 8-6z" fill="#f2c230" ${SW}/><path d="M26 62l-4 12 6 0z" fill="#3b2a8f" ${SW}/>
        <path d="M86 52l10 8-4 12-8-6z" fill="#f2c230" ${SW}/><path d="M94 62l4 12-6 0z" fill="#3b2a8f" ${SW}/>
        ${legs('#f2c230')}${face}<path d="M32 42q28-8 56 0l-2 6q-26-6-52 0z" fill="#f2c230" ${SW}/>
        <path d="M40 40q4-26 22-32 10 6 22 2-8 6-10 10 6 12 6 20z" fill="#3b2a8f" ${SW}/><circle cx="56" cy="26" r="1.4" fill="#f2c230"/><circle cx="66" cy="32" r="1.2" fill="#f2c230"/>
        ${[[16,22],[100,20],[104,64],[96,86]].map(([x,y])=>`<path d="M${x} ${y-5}l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z" fill="#f2c230" stroke="#b8860b" stroke-width=".8"/>`).join('')}` },
    { name:'Backer.S', col:'#c2410c', svg:`<rect x="24" y="50" width="12" height="14" fill="#f97316" ${SW} transform="rotate(30 30 57)"/><rect x="84" y="50" width="12" height="14" fill="#f97316" ${SW} transform="rotate(-30 90 57)"/>
        <path d="M90 64q2-10 12-10t12 8q0 6-6 6v12h-10v-12q-8 0-8-4z" fill="#7a3b1e" ${SW}/><path d="M103 70v6" stroke="#e8a77a" stroke-width="2"/>
        ${legs('#f97316')}${face}<path d="M48 40q-6-14 0-22 6-6 10 2 4-8 10-2 6 8 0 22z" fill="#7a3b1e" ${SW}/><path d="M53 24q2 6 0 12M65 24q-2 6 0 12" stroke="#a65a33" stroke-width="2" fill="none"/>
        <path d="M12 22l10-6M14 28l12-7" stroke="#c2410c" stroke-width="3.5" stroke-linecap="round"/><path d="M98 96l10-8M104 98l8-6" stroke="#f97316" stroke-width="3.5" stroke-linecap="round"/>` }
  ];
  // sample set, part two: coloured-pencil cut-outs, used as photos of the drawings
  const PH=[['school','School Girl','#2563eb'],['unicorn','Unicorn Girl','#c026d3'],['demon','Démon Girl','#e11d48'],['carrot','The Carrot','#ea580c'],['fox','Fox','#57534e'],['criminal','The Criminal','#c2410c']]
    .map(([f,name,col])=>({name,col,img:`img/chars/${f}.jpg`}));
  const SAMPLE=[]; for(let i=0;i<PH.length;i++){ if(CH[i%CH.length]&&i<CH.length) SAMPLE.push(CH[i]); SAMPLE.push(PH[i]); }
  // your own characters from the Picture studio (see-through cut-outs), or the sample set
  const mine=()=>{ const m=window.Studio&&Studio.chars(); return m&&m.length?m.map(c=>({name:c.name,col:c.col,img:c.src,cut:true})):null; };
  const ALL=()=>mine()||SAMPLE;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const NUDGES=[
    'Not yet — that’s how memory grows.',
    'Close! Have another look.',
    'Tricky one — we’ll bring it back.',
    'Good try — every slip makes it stick.'
  ];
  const svgOf=c=>c.img?`<img class="ch-ph${c.cut?' cut':''}" src="${c.img}" alt="">`:`<svg viewBox="0 0 120 100" aria-hidden="true">${c.svg}</svg>`;

  // overlay for celebrations and gentle nudges
  const fx=document.createElement('div'); fx.className='ch-fx'; fx.setAttribute('aria-hidden','true'); document.body.appendChild(fx);
  let n=0, nn=0, busy=0;
  function strip(k=0){ const own=mine(); const pick=own?Array.from({length:Math.min(5,own.length)},(_,i)=>own[(k+i)%own.length]):[CH[k%4],PH[k%6],CH[(k+1)%4],PH[(k+1)%6],CH[(k+2)%4]];
    return `<div class="ch-strip" aria-hidden="true">${pick.map((c,i)=>`<span class="ch-mini${c.img?' ph':''}${c.cut?' cut':''}" data-n="${esc(c.name)}" style="animation-delay:${i*.35}s">${svgOf(c)}</span>`).join('')}</div>`; }
  function centre(){ const b=document.querySelector('.fc-stage .fc-body')||document.body; const r=b.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }
  function win(note){ const now=Date.now(); if(now-busy<900) return; busy=now;
    const all=ALL(), c=all[n++%all.length], [cx,cy]=centre(), mini=[...document.querySelectorAll('.ch-mini')].find(e=>e.dataset.n===c.name);
    const el=document.createElement('div'); el.className='ch-pop'+(c.cut?' cut':'')+(note?' comeback':''); el.style.left=cx+'px'; el.style.top=cy+'px'; el.style.setProperty('--c',c.col);
    el.innerHTML=`${svgOf(c)}<b>${esc(c.name)}</b>${note?`<span class="ch-sub">${esc(note)}</span>`:''}${Array.from({length:10},(_,k)=>`<i style="--a:${k*36}deg;--d:${(k%3)*.06}s"></i>`).join('')}`; fx.appendChild(el);
    if(mini){ mini.classList.remove('jump'); void mini.offsetWidth; mini.classList.add('jump'); }
    setTimeout(()=>el.remove(),note?2800:2200); }
  function lose(custom){ const now=Date.now(); if(now-busy<1300) return; busy=now;
    const all=ALL(), c=all[cn++%all.length], mini=[...document.querySelectorAll('.ch-mini')].find(e=>e.dataset.n===c.name);
    const msg=custom||NUDGES[nn++%NUDGES.length];
    fx.querySelectorAll('.ch-nudge').forEach(x=>x.remove());
    const el=document.createElement('div'); el.className='ch-nudge'; el.style.setProperty('--c',c.col);
    el.innerHTML=`<span class="ch-cface${c.img?' ph':''}${c.cut?' cut':''}">${svgOf(c)}</span><div class="ch-bubble"><b>${esc(c.name)}</b>${esc(msg)}</div>`;
    fx.appendChild(el);
    if(mini){ mini.classList.remove('nod'); void mini.offsetWidth; mini.classList.add('nod'); }
    setTimeout(()=>el.remove(),2400); }
  let cn=3;
  function coach(text){ const all=ALL(), c=all[cn++%all.length]; return `<div class="ch-coach" style="--c:${c.col}"><span class="ch-cface${c.img?' ph':''}${c.cut?' cut':''}">${svgOf(c)}</span><div class="ch-bubble"><b>${esc(c.name)}</b>${text}</div></div>`; }
  window.FCChars={strip,win,lose,coach};
})();
