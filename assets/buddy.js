/* Home-page check-in card & Weather Buddy.
   Default is an original copyright-free screenprint Weather Buddy SVG that transforms with your mood;
   the Picture studio (studio.js) lets each child use their own drawing or favourite character instead. */
(function(){
  const host=document.getElementById('buddy'); if(!host) return;
  const KEY='lh-mood-v1', d=new Date(), pad=n=>String(n).padStart(2,'0'), T=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const load=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ return {}; } };
  const save=s=>{ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} };
  const S='fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"';
  const eyes='<circle cx="9" cy="10" r="1.3" fill="currentColor"/><circle cx="17" cy="10" r="1.3" fill="currentColor"/>';
  const M=[
    {k:'happy',  t:'Happy',   c:'#15803d', bg:'#eaf6ee', a:'hop',   say:'Nice. Keep that going today.',        f:`${eyes}<path d="M8 15q5 5 10 0" ${S}/>`},
    {k:'excited',t:'Excited', c:'#c2410c', bg:'#fdf0e7', a:'spin',  say:'Let’s go! Big day.',                  f:`<path d="M7 9l2.5 1.5L7 12M19 9l-2.5 1.5L19 12" ${S}/><path d="M8 15h10q-1 5-5 5t-5-5z" ${S}/>`},
    {k:'calm',   t:'Calm',    c:'#0f766e', bg:'#e7f5f3', a:'float', say:'Good. Steady and ready.',             f:`<path d="M7 10q2 1.5 4 0M15 10q2 1.5 4 0" ${S}/><path d="M9 16q4 2 8 0" ${S}/>`},
    {k:'tired',  t:'Tired',   c:'#4f46e5', bg:'#eef0fb', a:'droop', say:'Take it slow. One topic at a time.',  f:`<path d="M7 10.5h4M15 10.5h4" ${S}/><path d="M10 17h6" ${S}/><path d="M20 4h3l-3 3h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`},
    {k:'worried',t:'Worried', c:'#b45309', bg:'#fef4e6', a:'shiver',say:'One small step. You’ve got this.',    f:`<path d="M7 7l3-1.5M19 7l-3-1.5" ${S}/>${eyes}<path d="M8 17q2.5-2 5 0t5 0" ${S}/>`},
    {k:'grumpy', t:'Grumpy',  c:'#b91c1c', bg:'#fcecec', a:'shake', say:'Same face as me. Let’s fix that.',    f:`<path d="M7 7.5l4 2M19 7.5l-4 2" ${S}/>${eyes}<path d="M8 18q5-4 10 0" ${S}/>`}
  ];

  /* Modern borderless screenprint / paper-cut weather illustrations (cohesive with subject covers) */
  const INK='#233044';
  const FL=`stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  const rays=(cx,cy,r1,r2,col='#f59e0b')=>Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5, x1=(cx+Math.cos(a)*r1).toFixed(1), y1=(cy+Math.sin(a)*r1).toFixed(1), x2=(cx+Math.cos(a)*r2).toFixed(1), y2=(cy+Math.sin(a)*r2).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
  }).join('');
  const cloud='M38 106h82a21 21 0 0 0 2-41.9A29 29 0 0 0 65 53a23 23 0 0 0-23 23c0 1.3.1 2.6.3 3.8A17.5 17.5 0 0 0 38 106z';
  const cheeks=(y=89)=>`<ellipse cx="59" cy="${y}" rx="6" ry="3.2" fill="#f47280" opacity=".5"/><ellipse cx="101" cy="${y}" rx="6" ry="3.2" fill="#f47280" opacity=".5"/>`;
  const DEFS=`<defs>
    <filter id="wb-sh" x="-20%" y="-20%" width="140%" height="145%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#1e293b" flood-opacity=".12"/></filter>
    <linearGradient id="wb-sun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd95a"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
    <linearGradient id="wb-cld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8eff7"/></linearGradient>
  </defs>`;
  const WEATHER={
    default:`${DEFS}<circle cx="106" cy="48" r="34" fill="#fde68a" opacity=".45"/>${rays(106,48,25,33,'#f59e0b')}<circle cx="106" cy="48" r="21" fill="url(#wb-sun)"/>
      <g filter="url(#wb-sh)"><path d="${cloud}" fill="url(#wb-cld)"/></g>
      <circle cx="68" cy="82" r="3.2" fill="${INK}"/><circle cx="92" cy="82" r="3.2" fill="${INK}"/>
      ${cheeks(88)}<path d="M74 90q6 5.5 12 0" fill="none" ${FL}/>`,
    happy:`${DEFS}<circle cx="80" cy="66" r="48" fill="#fef08a" opacity=".5"/>${rays(80,66,36,47,'#f59e0b')}
      <g filter="url(#wb-sh)"><circle cx="80" cy="66" r="31" fill="url(#wb-sun)"/></g>
      <circle cx="68" cy="62" r="3.5" fill="${INK}"/><circle cx="92" cy="62" r="3.5" fill="${INK}"/>
      <ellipse cx="58" cy="71" rx="6" ry="3.2" fill="#ef4444" opacity=".45"/><ellipse cx="102" cy="71" rx="6" ry="3.2" fill="#ef4444" opacity=".45"/>
      <path d="M69 74q11 11 22 0" fill="none" ${FL}/>`,
    excited:`${DEFS}<path d="M26 92a54 54 0 0 1 108 0" fill="none" stroke="#f47280" stroke-width="7" stroke-linecap="round" opacity=".85"/>
      <path d="M33 92a47 47 0 0 1 94 0" fill="none" stroke="#fbbf24" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      <path d="M40 92a40 40 0 0 1 80 0" fill="none" stroke="#34d399" stroke-width="7" stroke-linecap="round" opacity=".85"/>
      <path d="M47 92a33 33 0 0 1 66 0" fill="none" stroke="#60a5fa" stroke-width="7" stroke-linecap="round" opacity=".85"/>
      <g filter="url(#wb-sh)"><circle cx="80" cy="88" r="26" fill="url(#wb-sun)"/></g>
      <path d="M66 83q4.5-6 9 0M85 83q4.5-6 9 0" fill="none" ${FL}/>
      <path d="M71 92h18q-1 9.5-9 9.5t-9-9.5z" fill="#e11d48"/>
      <path d="M24 40l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5zM136 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f59e0b"/>`,
    calm:`${DEFS}<circle cx="80" cy="74" r="46" fill="#bae6fd" opacity=".35"/>
      <g filter="url(#wb-sh)"><path d="${cloud}" fill="#e0f2fe"/></g>
      <path d="M63 82q5.5 4.5 11 0M86 82q5.5 4.5 11 0" fill="none" ${FL}/>
      ${cheeks(89)}<path d="M74 91q6 4.5 12 0" fill="none" ${FL}/>`,
    tired:`${DEFS}<path d="M108 24a20 20 0 1 0 20 28 15.5 15.5 0 1 1-20-28z" fill="#fbbf24"/>
      <g filter="url(#wb-sh)"><path d="${cloud}" fill="#e8eafc"/></g>
      <path d="M63 83h10M87 83h10" fill="none" ${FL}/>
      <circle cx="80" cy="93" r="3.5" fill="#94a3b8"/>
      <text x="124" y="38" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="16" fill="#6366f1">z</text>
      <text x="135" y="26" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="12" fill="#818cf8">z</text>`,
    worried:`${DEFS}<g filter="url(#wb-sh)"><path d="${cloud}" fill="#e2e8f0"/></g>
      <path d="M61 74l10-3.5M99 74l-10-3.5" fill="none" ${FL}/>
      <circle cx="68" cy="83" r="3.2" fill="${INK}"/><circle cx="92" cy="83" r="3.2" fill="${INK}"/>
      <path d="M72 94q4-3.5 8 0t8 0" fill="none" ${FL}/>
      <path d="M58 114q3.5 7 0 10.5t0-10.5zM80 117q3.5 7 0 10.5t0-10.5zM102 114q3.5 7 0 10.5t0-10.5z" fill="#38bdf8"/>`,
    grumpy:`${DEFS}<g filter="url(#wb-sh)"><path d="${cloud}" fill="#cbd5e1"/></g>
      <path d="M61 75l12 4.5M99 75l-12 4.5" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="68" cy="84" r="3.2" fill="${INK}"/><circle cx="92" cy="84" r="3.2" fill="${INK}"/>
      <path d="M72 95q8-5.5 16 0" fill="none" ${FL}/>
      <path d="M83 106l-8 13h7l-4 12 13-15h-7l5-10z" fill="#f59e0b"/>`
  };
  const weatherSvg=k=>`<svg class="nz-wsvg" viewBox="0 0 160 134" aria-hidden="true">${WEATHER[k]||WEATHER.default}</svg>`;
  const face=m=>`<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.5" ${S}/>${m.f}</svg>`;

  const css=`
  #buddy{position:relative;display:inline-flex;align-items:center;gap:12px;background:rgba(255,255,255,.52);backdrop-filter:blur(10px);border:0;border-radius:999px;padding:6px 10px 6px 8px;box-shadow:0 10px 26px -18px rgba(20,20,18,.22);font-family:"Inter","Segoe UI",sans-serif;max-width:100%}
  .nz-btn{flex:0 0 46px;width:46px;height:40px;padding:0;border:0;background:none;cursor:pointer;position:relative;display:grid;place-items:center}
  .nz-pic{display:block;width:46px;position:relative;transition:transform .25s ease;transform-origin:50% 85%}
  .nz-pic img,.nz-wsvg{display:block;width:100%;height:auto}
  .nz-pic img.nz-own{width:auto;max-width:44px;max-height:38px;margin:0 auto;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(30,24,14,.14))}
  .nz-badge{position:absolute;right:-3px;bottom:-3px;width:18px;height:18px;border-radius:50%;background:#fffdf8;border:1.5px solid var(--c);color:var(--c);display:grid;place-items:center;box-shadow:0 2px 5px rgba(0,0,0,.1)}
  .nz-badge svg{width:12px;height:12px}
  .nz-btn:hover .nz-pic,.nz-btn:focus-visible .nz-pic{transform:translateY(-2px) scale(1.06)}
  .nz-btn:focus-visible{outline:none}
  .nz-info{min-width:0;text-align:left;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px}
  .nz-title{font-family:"Inter",sans-serif;font-size:.84rem;font-weight:600;color:#1d1b16;line-height:1.25;margin:0}
  .nz-sub{font-size:.8rem;color:#625c50;line-height:1.3;margin:0}
  .nz-tag{cursor:pointer;display:inline-flex;align-items:center;gap:5px;font-size:.78rem;font-weight:600;color:var(--c,#22201c);background:rgba(255,255,255,.85);border:0;padding:5px 11px;border-radius:999px;transition:background .15s,transform .15s;white-space:nowrap}
  .nz-tag:hover{background:#ffffff;transform:translateY(-1px)}
  .nz-tag svg{width:15px;height:15px}
  .nz-edit{width:28px;height:28px;flex:0 0 28px;border-radius:50%;border:0;background:rgba(24,23,19,.06);color:#4f493e;display:grid;place-items:center;cursor:pointer;transition:background .15s,color .15s;padding:0}
  .nz-edit svg{width:13px;height:13px}
  .nz-edit:hover,.nz-edit:focus-visible{background:rgba(24,23,19,.12);color:#141310;outline:none}
  .nz-pick{position:absolute;left:0;top:calc(100% + 10px);z-index:40;width:min(312px,92vw);background:rgba(255,254,250,.96);backdrop-filter:blur(14px);border:0;border-radius:18px;padding:16px;box-shadow:0 24px 48px -16px rgba(20,18,14,.26),0 2px 6px rgba(20,18,14,.05);animation:nzin .2s ease-out;text-align:left}
  .nz-pick h4{margin:0 0 10px;font-family:"Fraunces",Georgia,serif;font-size:1rem;font-weight:600;color:#1d1b16}
  .nz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  .nz-grid button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border:0;border-radius:12px;background:rgba(24,23,19,.045);cursor:pointer;font:600 .8rem "Inter",sans-serif;color:var(--c);transition:background .15s,transform .15s}
  .nz-grid button svg{width:25px;height:25px}
  .nz-grid button:hover,.nz-grid button.on{background:color-mix(in srgb,var(--c) 14%,#fff);transform:translateY(-1px)}
  .nz-make{margin-top:10px;width:100%;border:0;border-radius:10px;background:rgba(24,23,19,.055);padding:8px;font:600 .8rem "Inter",sans-serif;color:#2b2720;cursor:pointer;transition:background .15s}
  .nz-make:hover{background:rgba(24,23,19,.1)}
  @keyframes nzin{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
  .nz-hop{animation:nzhop .65s cubic-bezier(.3,1.6,.5,1) 2}
  @keyframes nzhop{0%,100%{transform:none}40%{transform:translateY(-10px) rotate(-3deg)}}
  .nz-spin{animation:nzspin .85s ease-in-out}
  @keyframes nzspin{0%{transform:none}45%{transform:translateY(-10px) rotate(180deg)}100%{transform:rotate(360deg)}}
  .nz-float{animation:nzfloat 2.2s ease-in-out}
  @keyframes nzfloat{0%,100%{transform:none}50%{transform:translateY(-6px)}}
  .nz-droop{animation:nzdroop 1.8s ease-in-out;transform-origin:50% 100%}
  @keyframes nzdroop{0%,100%{transform:none}40%,70%{transform:rotate(-6deg) translateY(3px) scaleY(.95)}}
  .nz-shiver{animation:nzshiv .12s linear 6}
  @keyframes nzshiv{0%,100%{transform:none}25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
  .nz-shake{animation:nzshake .45s ease-in-out 2}
  @keyframes nzshake{0%,100%{transform:none}25%{transform:rotate(-6deg)}70%{transform:rotate(6deg)}}
  @media (prefers-reduced-motion:reduce){#buddy *{animation:none!important}}`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  let state=load(), open=false;
  const cur=()=>M.find(m=>m.k===(state[T]||{}).k);
  function render(){
    const m=cur(), mine=window.Studio&&Studio.buddy(), name=mine?(mine.name||'My buddy'):'Weather buddy';
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    host.style.setProperty('--c',m?m.c:'#3d362b');
    host.style.setProperty('--mbg',m?m.bg:'#fffdf9');
    const pic=mine?`<img class="nz-own" src="${mine.src}" alt="${esc(name)}">${m?`<span class="nz-badge" style="--c:${m.c}">${face(m)}</span>`:''}`
      :weatherSvg(m?m.k:'default');
    host.innerHTML=`
      <button class="nz-btn" type="button" aria-label="${esc(name)}: pick your mood" aria-expanded="${open}"><span class="nz-pic">${pic}</span></button>
      <div class="nz-info">
        <span class="nz-title">${m?`Feeling ${m.t.toLowerCase()}`:'Check-in'}</span>
        ${m?`<span class="nz-sub">${m.say}</span>`:''}
      </div>
      <button class="nz-tag" type="button">${m?`${face(m)}<span>Change</span>`:'<span>Pick mood ▾</span>'}</button>
      <button class="nz-edit" type="button" title="Customise your buddy" aria-label="Make your own buddy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>
      ${open?`<div class="nz-pick" role="dialog" aria-label="Pick your mood"><h4>How are you feeling today?</h4><div class="nz-grid">${M.map(x=>`<button type="button" data-k="${x.k}" style="--c:${x.c}" class="${m&&m.k===x.k?'on':''}">${face(x)}${x.t}</button>`).join('')}</div><button type="button" class="nz-make">Make your own buddy →</button></div>`:''}`;
    host.querySelectorAll('.nz-btn,.nz-tag').forEach(el=>el.onclick=e=>{ e.stopPropagation(); open=!open; render(); });
    host.querySelectorAll('.nz-edit,.nz-make').forEach(el=>el.onclick=e=>{ e.stopPropagation(); open=false; render(); if(window.Studio) Studio.open('buddy',()=>render()); });
    host.querySelectorAll('.nz-grid button').forEach(b=>b.onclick=e=>{ e.stopPropagation();
      state[T]={k:b.dataset.k,t:Date.now()}; save(state); open=false; render();
      const img=host.querySelector('.nz-pic'), a='nz-'+cur().a; img.classList.add(a); img.addEventListener('animationend',()=>img.classList.remove(a),{once:true}); });
  }
  document.addEventListener('click',e=>{ if(open&&!host.contains(e.target)){ open=false; render(); } });
  document.addEventListener('keydown',e=>{ if(open&&e.key==='Escape'){ open=false; render(); } });
  render();
})();
