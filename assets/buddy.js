/* Home-page check-in card & Weather Buddy.
   Uses procedural HiDPI Canvas 2D textured illustrations (seeded gradients + editorial grain)
   with lightweight ambient motion; Studio (studio.js) still lets learners use their own drawing. */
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

  /* Procedural Canvas 2D observatory orbs (2x HiDPI, volumetric shading, tilted rings, editorial grain) */
  const TAU=Math.PI*2;
  const artCache={};
  function makeRand(seed){ let s=seed; return ()=>(s=s*16807%2147483647)/2147483647; }
  let grainPat=null;
  function getGrainTile(){
    if(grainPat) return grainPat;
    const g=document.createElement('canvas'); g.width=g.height=64;
    const gx=g.getContext('2d'), im=gx.createImageData(64,64), p=im.data, rand=makeRand(728);
    for(let i=0;i<p.length;i+=4){
      const v=rand()>.5?255:0;
      p[i]=p[i+1]=p[i+2]=v;
      p[i+3]=Math.floor(rand()*13);
    }
    gx.putImageData(im,0,0);
    return (grainPat=g);
  }
  function addGrain(ctx,w,h){
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalCompositeOperation='source-atop';
    const pat=ctx.createPattern(getGrainTile(),'repeat');
    if(pat){ ctx.fillStyle=pat; ctx.fillRect(0,0,w,h); }
    ctx.restore();
  }
  function drawStar(ctx,x,y,r,col){
    ctx.save(); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y-r);
    for(const k of [1,-1]){ ctx.quadraticCurveTo(x,y,x+k*r*.72,y); ctx.quadraticCurveTo(x,y,x,y+k*r); }
    ctx.fill(); ctx.restore();
  }
  function drawOrb(ctx,cx,cy,r,stops,bandCol,tilt,ringCols,seed){
    const rand=makeRand(seed);
    const arc=(rad,h,s,e,col,w)=>{ ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); ctx.ellipse(0,0,rad,h,0,s,e); ctx.stroke(); };
    // Soft ambient glow
    const halo=ctx.createRadialGradient(cx,cy,r*.4,cx,cy,r*1.85);
    halo.addColorStop(0,stops[1]+'44'); halo.addColorStop(1,stops[1]+'00');
    ctx.fillStyle=halo; ctx.beginPath(); ctx.arc(cx,cy,r*1.85,0,TAU); ctx.fill();

    ctx.save(); ctx.translate(cx,cy); ctx.rotate(tilt);
    // Back ring half
    if(ringCols) ringCols.forEach(([rad,w,col])=>arc(rad,rad*.26,Math.PI,TAU,col,w));
    // Volumetric sphere
    ctx.save();
    const g=ctx.createRadialGradient(-r*.45,-r*.5,r*.06,-r*.35,-r*.4,r*1.75);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    ctx.shadowColor='rgba(12,22,46,.22)'; ctx.shadowBlur=12; ctx.shadowOffsetY=4;
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill();
    ctx.shadowColor='transparent';
    ctx.clip();
    // Subtle planetary surface bands
    for(let i=-28;i<28;i++){
      const t=i/28, rx=r*Math.sqrt(Math.max(0,1-t*t));
      ctx.beginPath(); ctx.ellipse(0,t*r,rx,.2*rx,0,0,Math.PI);
      ctx.lineWidth=rand()*1.6+.3;
      ctx.strokeStyle=i%7===0?bandCol[0]:bandCol[1];
      ctx.globalAlpha=rand()*.22; ctx.stroke();
    }
    ctx.globalAlpha=1;
    // Rim light
    const rim=ctx.createRadialGradient(-r*.28,-r*.3,r*.45,-r*.28,-r*.3,r*1.32);
    rim.addColorStop(0,'rgba(255,255,255,0)'); rim.addColorStop(.82,'rgba(8,14,38,.28)'); rim.addColorStop(1,'rgba(255,255,255,.35)');
    ctx.fillStyle=rim; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill();
    ctx.restore();
    // Front ring half
    if(ringCols) ringCols.forEach(([rad,w,col])=>arc(rad,rad*.26,0,Math.PI,col,w));
    ctx.restore();
  }
  function renderBuddyArt(k){
    const key=k||'default';
    if(artCache[key]) return artCache[key];
    const W=128, H=112, cv=document.createElement('canvas');
    cv.width=W*2; cv.height=H*2;
    const ctx=cv.getContext('2d'); ctx.scale(2,2);
    const cx=64, cy=56;

    if(key==='default'){
      drawOrb(ctx,cx,cy,28,['#e8ffff','#7cd4f8','#3874dc','#1c318f','#0e163f'],['#0c1d63','#c4f6ff'],-.34,[[46,2.8,'#e5a454'],[41,1.3,'#ffe9b3'],[52,.8,'rgba(147,197,253,.65)']],728);
      drawStar(ctx,20,26,5.5,'#e5a454'); drawStar(ctx,108,82,4,'#60a5fa');
      ctx.fillStyle='#f6a856'; ctx.beginPath(); ctx.arc(104,34,4.2,0,TAU); ctx.fill();
    }else if(key==='happy'){
      drawOrb(ctx,cx,cy,30,['#fffbe6','#fde047','#f59e0b','#c26d0a','#78350f'],['#92400e','#fef9c3'],-.18,[[44,1.2,'rgba(245,158,11,.55)'],[50,.8,'rgba(251,191,36,.35)']],101);
      drawStar(ctx,22,24,6,'#f59e0b'); drawStar(ctx,106,30,4.5,'#eab308'); drawStar(ctx,102,84,4,'#f59e0b');
    }else if(key==='excited'){
      drawOrb(ctx,cx,cy,27,['#fff7ed','#fdba74','#ea580c','#b91c1c','#58111a'],['#7c2d12','#ffedd5'],-.42,[[46,3,'#fb923c'],[41,1.2,'#fef08a'],[52,1,'rgba(244,114,182,.6)']],202);
      ctx.fillStyle='#fde047'; ctx.beginPath(); ctx.arc(24,72,4.5,0,TAU); ctx.fill();
      ctx.fillStyle='#fb7185'; ctx.beginPath(); ctx.arc(105,34,3.8,0,TAU); ctx.fill();
      drawStar(ctx,26,24,5.5,'#ea580c'); drawStar(ctx,104,82,5,'#f59e0b');
    }else if(key==='calm'){
      drawOrb(ctx,cx,cy,29,['#f0fdfa','#99f6e4','#14b8a6','#0f766e','#113b3d'],['#134e4a','#ccfbf1'],-.12,[[47,1.6,'rgba(45,212,191,.65)'],[52,.8,'rgba(153,246,228,.55)']],303);
      drawStar(ctx,22,30,4.5,'#14b8a6'); drawStar(ctx,106,76,4,'#2dd4bf');
    }else if(key==='tired'){
      // Sculpted twilight crescent moon inside subtle orbit ring
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(-.25);
      ctx.strokeStyle='rgba(129,140,248,.45)'; ctx.lineWidth=1.1;
      ctx.beginPath(); ctx.ellipse(0,0,46,15,0,0,TAU); ctx.stroke();
      ctx.restore();
      const mc=document.createElement('canvas'); mc.width=W*2; mc.height=H*2;
      const mx=mc.getContext('2d'); mx.scale(2,2);
      const mg=mx.createRadialGradient(cx-12,cy-14,3,cx,cy,36);
      mg.addColorStop(0,'#eef2ff'); mg.addColorStop(.45,'#818cf8'); mg.addColorStop(1,'#312e81');
      mx.fillStyle=mg; mx.beginPath(); mx.arc(cx,cy,28,0,TAU); mx.fill();
      mx.globalCompositeOperation='destination-out';
      mx.beginPath(); mx.arc(cx+13,cy-8,23,0,TAU); mx.fill();
      ctx.drawImage(mc,0,0,W,H);
      drawStar(ctx,92,34,5.5,'#6366f1'); drawStar(ctx,26,76,4,'#818cf8'); drawStar(ctx,104,70,3.2,'#a5b4fc');
    }else if(key==='worried'){
      drawOrb(ctx,cx,cy,28,['#fefce8','#fcd34d','#b45309','#6b3410','#2d180a'],['#451a03','#fde68a'],.28,[[45,1.8,'rgba(180,83,9,.5)'],[49,.9,'rgba(148,163,184,.55)']],505);
      ctx.fillStyle='#94a3b8'; ctx.beginPath(); ctx.arc(24,38,3.6,0,TAU); ctx.arc(105,74,3,0,TAU); ctx.fill();
    }else if(key==='grumpy'){
      drawOrb(ctx,cx,cy,28,['#fee2e2','#f87171','#b91c1c','#7f1d1d','#2b090c'],['#450a0a','#fecaca'],.36,[[46,2.8,'#dc2626'],[41,1.1,'#fbbf24']],606);
      drawStar(ctx,104,28,5,'#dc2626');
    }

    addGrain(ctx,W*2,H*2,728+key.charCodeAt(0)*41,13);
    artCache[key]=cv.toDataURL('image/png');
    return artCache[key];
  }
  const weatherArt=k=>`<img class="nz-wsvg" src="${renderBuddyArt(k)}" alt="" width="128" height="112" aria-hidden="true">`;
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
  .nz-grid button img{width:42px;height:35px;object-fit:contain;display:block}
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
      :weatherArt(m?m.k:'default');
    host.innerHTML=`
      <button class="nz-btn" type="button" aria-label="${esc(name)}: pick your mood" aria-expanded="${open}"><span class="nz-pic">${pic}</span></button>
      <div class="nz-info">
        <span class="nz-title">${m?`Feeling ${m.t.toLowerCase()}`:'Check-in'}</span>
        ${m?`<span class="nz-sub">${m.say}</span>`:''}
      </div>
      <button class="nz-tag" type="button">${m?`${face(m)}<span>Change</span>`:'<span>Pick mood ▾</span>'}</button>
      <button class="nz-edit" type="button" title="Customise your buddy" aria-label="Make your own buddy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>
      ${open?`<div class="nz-pick" role="dialog" aria-label="Pick your mood"><h4>How are you feeling today?</h4><div class="nz-grid">${M.map(x=>`<button type="button" data-k="${x.k}" style="--c:${x.c}" class="${m&&m.k===x.k?'on':''}">${weatherArt(x.k)}${x.t}</button>`).join('')}</div><button type="button" class="nz-make">Make your own buddy →</button></div>`:''}`;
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
