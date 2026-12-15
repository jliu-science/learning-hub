/* ===== Picture studio: turn your own drawing or a favourite character into the home-page buddy or the flashcard characters.
   Upload a photo or drawing, remove the paper background, pick a style, give it a name.
   Everything happens in this browser: pictures are never uploaded, they are kept in localStorage. ===== */
(function(){
  const KEY='lh-studio-v1', MAXCHARS=12, OUT=300;
  const COLS=['#2563eb','#c026d3','#e11d48','#ea580c','#16a34a','#0d9488','#7c3aed','#ca8a04'];
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const load=()=>{ try{ return Object.assign({buddy:null,chars:[],use:{buddy:'sample',chars:'sample'}},JSON.parse(localStorage.getItem(KEY))||{}); }catch(e){ return {buddy:null,chars:[],use:{buddy:'sample',chars:'sample'}}; } };
  const save=s=>{ try{ localStorage.setItem(KEY,JSON.stringify(s)); return true; }catch(e){ return false; } };

  /* ---------- image processing (plain canvas, no libraries) ---------- */
  const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=Math.max(1,w|0); c.height=Math.max(1,h|0); return c; };
  const ctx2=c=>c.getContext('2d',{willReadFrequently:true});
  function fromImage(img,max){ const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)); const c=mk(img.naturalWidth*k,img.naturalHeight*k); ctx2(c).drawImage(img,0,0,c.width,c.height); return c; }
  function scaled(src,max){ const k=Math.min(1,max/Math.max(src.width,src.height)); const c=mk(src.width*k,src.height*k); const x=ctx2(c); x.imageSmoothingQuality='high'; x.drawImage(src,0,0,c.width,c.height); return c; }

  // remove a plain paper/backdrop. Pencil lines are thickened first, so the fill cannot leak through small gaps in an
  // outline into light areas inside the drawing; then the paper next to the lines is cleaned up for a few pixels.
  function removeBg(src,tol){
    const c=mk(src.width,src.height), x=ctx2(c); x.drawImage(src,0,0);
    const W=c.width,H=c.height,N=W*H, im=x.getImageData(0,0,W,H), d=im.data;
    const border=[]; for(let i=0;i<W;i++){ border.push(i, (H-1)*W+i); } for(let j=0;j<H;j++){ border.push(j*W, j*W+W-1); }
    const med=k=>{ const v=border.map(p=>d[p*4+k]).sort((a,b)=>a-b); return v[v.length>>1]; };
    const bg=[med(0),med(1),med(2)], T=tol*tol, T2=(tol*1.7)*(tol*1.7);
    const dist=p=>{ const a=d[p*4]-bg[0], b=d[p*4+1]-bg[1], e=d[p*4+2]-bg[2]; return a*a+b*b+e*e; };
    // ink = anything clearly not paper; wall = ink grown by r pixels (square), closes gaps up to 2r wide
    const r=Math.max(2,Math.round(Math.min(W,H)/110)), ink=new Uint8Array(N), tmp=new Uint8Array(N), wall=new Uint8Array(N);
    for(let p=0;p<N;p++) ink[p]=d[p*4+3]>0&&dist(p)>=T?1:0;
    for(let y=0;y<H;y++){ let run=-1e9; for(let i=0;i<W;i++){ if(ink[y*W+i]) run=i; tmp[y*W+i]=i-run<=r?1:0; } run=1e9; for(let i=W-1;i>=0;i--){ if(ink[y*W+i]) run=i; if(run-i<=r) tmp[y*W+i]=1; } }
    for(let i=0;i<W;i++){ let run=-1e9; for(let y=0;y<H;y++){ if(tmp[y*W+i]) run=y; wall[y*W+i]=y-run<=r?1:0; } run=1e9; for(let y=H-1;y>=0;y--){ if(tmp[y*W+i]) run=y; if(run-y<=r) wall[y*W+i]=1; } }
    const gone=new Uint8Array(N), st=[];
    for(const p of border) if(!gone[p]&&!wall[p]){ gone[p]=1; st.push(p); }
    const pushNb=(p,fn)=>{ const px=p%W, py=(p/W)|0; if(px>0)fn(p-1); if(px<W-1)fn(p+1); if(py>0)fn(p-W); if(py<H-1)fn(p+W); };
    while(st.length){ const p=st.pop(); pushNb(p,q=>{ if(!gone[q]&&!wall[q]){ gone[q]=1; st.push(q); } }); }
    // clean the paper halo left round the lines: grow into paper-coloured pixels, at most r steps
    let front=[]; for(let p=0;p<N;p++) if(gone[p]){ let add=false; pushNb(p,q=>{ if(!gone[q]&&!ink[q]) add=true; }); if(add) front.push(p); }
    for(let s=0;s<r&&front.length;s++){ const nx=[]; for(let i=0;i<front.length;i++) pushNb(front[i],q=>{ if(!gone[q]&&!ink[q]){ gone[q]=1; nx.push(q); } }); front=nx; }
    for(let p=0;p<N;p++) if(gone[p]) d[p*4+3]=0;
    // soften the cut edge: line pixels next to removed ones that are still close to the paper colour become partly see-through
    for(let p=0;p<N;p++){ if(gone[p]||d[p*4+3]===0) continue; let nb=false; pushNb(p,q=>{ if(gone[q]) nb=true; }); if(!nb) continue;
      const dd=dist(p); if(dd<T2) d[p*4+3]=Math.round(d[p*4+3]*Math.min(1,Math.max(.15,(Math.sqrt(dd)-tol)/(tol*.7)))); }
    x.putImageData(im,0,0); return c;
  }
  // crop to the visible part, with a little margin
  function trim(src,pad=6){
    const x=ctx2(src), W=src.width,H=src.height, d=x.getImageData(0,0,W,H).data; let x0=W,y0=H,x1=-1,y1=-1;
    for(let y=0;y<H;y++) for(let i=0;i<W;i++) if(d[(y*W+i)*4+3]>12){ if(i<x0)x0=i; if(i>x1)x1=i; if(y<y0)y0=y; if(y>y1)y1=y; }
    if(x1<0) return src; x0=Math.max(0,x0-pad); y0=Math.max(0,y0-pad); x1=Math.min(W-1,x1+pad); y1=Math.min(H-1,y1+pad);
    const c=mk(x1-x0+1,y1-y0+1); ctx2(c).drawImage(src,-x0,-y0); return c;
  }
  // separable box blur on premultiplied colour (keeps edges clean on see-through pictures)
  function blurData(im,r){ if(r<1) return im; const W=im.width,H=im.height,s=im.data,N=W*H; const f=new Float32Array(N*4), g=new Float32Array(N*4);
    for(let p=0;p<N;p++){ const a=s[p*4+3]/255; f[p*4]=s[p*4]*a; f[p*4+1]=s[p*4+1]*a; f[p*4+2]=s[p*4+2]*a; f[p*4+3]=s[p*4+3]; }
    const pass=(src,dst,horiz)=>{ const L=horiz?W:H, M=horiz?H:W; for(let m=0;m<M;m++){ for(let k=0;k<4;k++){ let acc=0,cnt=0; const at=i=>((horiz?m*W+i:i*W+m)*4+k);
      for(let i=-r;i<=r;i++) if(i>=0&&i<L){ acc+=src[at(i)]; cnt++; }
      for(let i=0;i<L;i++){ dst[at(i)]=acc/cnt; const o=i-r, n=i+r+1; if(o>=0){ acc-=src[at(o)]; cnt--; } if(n<L){ acc+=src[at(n)]; cnt++; } } } } };
    pass(f,g,true); pass(g,f,false); const out=new ImageData(W,H), o=out.data;
    for(let p=0;p<N;p++){ const a=f[p*4+3], k=a>0?255/a:0; o[p*4]=f[p*4]*k; o[p*4+1]=f[p*4+1]*k; o[p*4+2]=f[p*4+2]*k; o[p*4+3]=a; } return out; }
  const lum=(r,g,b)=>.299*r+.587*g+.114*b;
  function sat(r,g,b,k){ const l=lum(r,g,b); return [l+(r-l)*k,l+(g-l)*k,l+(b-l)*k]; }
  const clamp=v=>v<0?0:v>255?255:v;
  function sobel(im){ const W=im.width,H=im.height,d=im.data,L=new Float32Array(W*H),E=new Float32Array(W*H);
    for(let p=0;p<W*H;p++) L[p]=lum(d[p*4],d[p*4+1],d[p*4+2])*(d[p*4+3]/255)+255*(1-d[p*4+3]/255);
    for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const p=y*W+x, gx=-L[p-W-1]-2*L[p-1]-L[p+W-1]+L[p-W+1]+2*L[p+1]+L[p+W+1], gy=-L[p-W-1]-2*L[p-W]-L[p-W+1]+L[p+W-1]+2*L[p+W]+L[p+W+1]; E[p]=Math.hypot(gx,gy); }
    return E; }
  function rnd(seed){ let s=seed; return ()=>((s=(s*9301+49297)%233280)/233280); }

  const STYLES=[
    {k:'original', t:'Original'},
    {k:'sticker',  t:'Sticker'},
    {k:'comic',    t:'Comic'},
    {k:'pencil',   t:'Pencil'},
    {k:'paint',    t:'Paint'},
    {k:'pixel',    t:'Pixel'}
  ];
  function stylize(src,k){
    const W=src.width,H=src.height;
    if(k==='original') return src;
    if(k==='sticker'){ const pad=Math.max(5,Math.round(Math.max(W,H)*.035)), c=mk(W+pad*2+6,H+pad*2+8), x=ctx2(c);
      const sil=mk(W,H), sx=ctx2(sil); sx.drawImage(src,0,0); sx.globalCompositeOperation='source-in'; sx.fillStyle='#fffefa'; sx.fillRect(0,0,W,H);
      const fat=mk(c.width,c.height), fx=ctx2(fat); for(let a=0;a<24;a++){ const t=a/24*Math.PI*2; fx.drawImage(sil,pad+3+Math.cos(t)*pad,pad+3+Math.sin(t)*pad); } fx.drawImage(sil,pad+3,pad+3);
      x.shadowColor='rgba(20,14,40,.28)'; x.shadowBlur=6; x.shadowOffsetY=3; x.drawImage(fat,0,0); x.shadowColor='transparent'; x.drawImage(src,pad+3,pad+3); return c; }
    const x=ctx2(src), im=x.getImageData(0,0,W,H), d=im.data, c=mk(W,H), cx=ctx2(c), out=cx.createImageData(W,H), o=out.data;
    if(k==='comic'){ const E=sobel(im), lv=4, q=v=>Math.round(v/255*lv)/lv*255;
      for(let p=0;p<W*H;p++){ let [r,g,b]=sat(d[p*4],d[p*4+1],d[p*4+2],1.35); r=q(clamp((r-128)*1.12+132)); g=q(clamp((g-128)*1.12+132)); b=q(clamp((b-128)*1.12+132));
        const e=Math.min(1,Math.max(0,(E[p]-70)/90)); o[p*4]=r*(1-e)+27*e; o[p*4+1]=g*(1-e)+26*e; o[p*4+2]=b*(1-e)+23*e; o[p*4+3]=d[p*4+3]; }
      cx.putImageData(out,0,0); const c2=mk(W,H), x2=ctx2(c2); // dark outline round the cut-out
      const sil=mk(W,H), sx=ctx2(sil); sx.drawImage(src,0,0); sx.globalCompositeOperation='source-in'; sx.fillStyle='#1b1a17'; sx.fillRect(0,0,W,H);
      const r=Math.max(1.2,Math.max(W,H)/180); for(let a=0;a<12;a++){ const t=a/12*Math.PI*2; x2.drawImage(sil,Math.cos(t)*r,Math.sin(t)*r); } x2.drawImage(c,0,0); return c2; }
    if(k==='pencil'){ const g=new ImageData(W,H); for(let p=0;p<W*H;p++){ const l=255-lum(d[p*4],d[p*4+1],d[p*4+2]); g.data[p*4]=g.data[p*4+1]=g.data[p*4+2]=l; g.data[p*4+3]=d[p*4+3]; }
      const bl=blurData(g,Math.max(2,Math.round(Math.max(W,H)/90))).data, R=rnd(7);
      for(let p=0;p<W*H;p++){ const base=255-g.data[p*4], inv=bl[p*4], v=clamp(inv>=255?255:base*255/(255-inv)), tone=clamp(v*1.02-6+(R()-.5)*10);
        o[p*4]=clamp(tone*.82+d[p*4]*.18); o[p*4+1]=clamp(tone*.82+d[p*4+1]*.18); o[p*4+2]=clamp(tone*.8+d[p*4+2]*.18+2); o[p*4+3]=d[p*4+3]; }
      cx.putImageData(out,0,0); return c; }
    if(k==='paint'){ const b=blurData(im,Math.max(1,Math.round(Math.max(W,H)/150))).data, R=rnd(11), lv=7, q=v=>Math.round(v/255*lv)/lv*255;
      for(let p=0;p<W*H;p++){ let [r,g,bb]=sat(b[p*4],b[p*4+1],b[p*4+2],1.25); const n=(R()-.5)*14; r=q(r)*.88+255*.12+n; g=q(g)*.88+255*.12+n; bb=q(bb)*.88+255*.12+n;
        o[p*4]=clamp(r); o[p*4+1]=clamp(g); o[p*4+2]=clamp(bb); o[p*4+3]=b[p*4+3]; }
      cx.putImageData(out,0,0); return c; }
    if(k==='pixel'){ const n=40, s=n/Math.max(W,H), sm=mk(W*s,H*s), sx=ctx2(sm); sx.imageSmoothingEnabled=true; sx.drawImage(src,0,0,sm.width,sm.height);
      const id=sx.getImageData(0,0,sm.width,sm.height), dd=id.data, q=v=>Math.round(v/255*5)/5*255;
      for(let p=0;p<dd.length;p+=4){ const [r,g,b]=sat(dd[p],dd[p+1],dd[p+2],1.2); dd[p]=q(clamp(r)); dd[p+1]=q(clamp(g)); dd[p+2]=q(clamp(b)); dd[p+3]=dd[p+3]>110?255:0; }
      sx.putImageData(id,0,0); cx.imageSmoothingEnabled=false; cx.drawImage(sm,0,0,W,H); return c; }
    return src;
  }
  function encode(c){ let u=''; try{ u=c.toDataURL('image/webp',.88); }catch(e){} if(!u||u.indexOf('image/webp')<0) u=c.toDataURL('image/png'); return u; }

  /* ---------- the dialog ---------- */
  const css=`
  .st-back{position:fixed;inset:0;z-index:200;background:rgba(20,18,30,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Inter","Segoe UI",sans-serif;animation:stin .2s ease-out}
  @keyframes stin{from{opacity:0}to{opacity:1}}
  .st-modal{width:min(760px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fffdf8;color:#1d1b16;border-radius:10px;box-shadow:0 24px 60px rgba(10,8,30,.35);padding:20px 22px 18px}
  .st-modal h3{margin:0;font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:22px}
  .st-top{display:flex;align-items:flex-start;gap:12px;margin-bottom:4px}.st-top .st-x{margin-left:auto}
  .st-sub{margin:4px 0 14px;color:#6b665b;font-size:14px;line-height:1.45}
  .st-x{border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:#6b665b;padding:2px 6px}.st-x:hover{color:#1d1b16}
  .st-seg{display:inline-flex;border:1px solid #d9d2c3;border-radius:6px;overflow:hidden;margin-bottom:14px}
  .st-seg button{border:0;background:#fff;padding:7px 14px;font:600 13px "Inter",sans-serif;color:#4a463d;cursor:pointer}
  .st-seg button+button{border-left:1px solid #d9d2c3}.st-seg button.on{background:#1d1b16;color:#fffdf8}
  .st-mine{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
  .st-chip{position:relative;width:84px;text-align:center;font-size:12px;color:#4a463d}
  .st-chip .st-im{height:84px;border:1px solid #e6dfcf;border-radius:8px;display:grid;place-items:center;background:repeating-conic-gradient(#f3efe6 0 25%,#fff 0 50%) 0 0/14px 14px}
  .st-chip img{max-width:76px;max-height:76px}
  .st-chip span{display:block;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .st-chip .st-del{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:1px solid #d9d2c3;background:#fff;cursor:pointer;font-size:14px;line-height:18px;color:#b4232a}
  .st-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:2px dashed #cfc6b3;border-radius:10px;padding:22px 14px;text-align:center;cursor:pointer;background:#fff;color:#4a463d;font-size:14px;transition:border-color .15s,background .15s}
  .st-drop:hover,.st-drop.over{border-color:#1d1b16;background:#faf6ec}
  .st-drop b{font-size:15px;color:#1d1b16}.st-drop input{display:none}
  .st-drop svg{width:34px;height:34px;color:#8a8473}
  .st-work{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:18px;margin-top:4px}
  .st-prev{border:1px solid #e6dfcf;border-radius:10px;display:grid;place-items:center;min-height:260px;padding:10px;background:repeating-conic-gradient(#f3efe6 0 25%,#fff 0 50%) 0 0/18px 18px}
  .st-prev canvas{max-width:100%;max-height:300px}
  .st-ctl h4{margin:0 0 6px;font:700 11.5px "Inter",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8a8473}
  .st-ctl>div{margin-bottom:14px}
  .st-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .st-row input[type=range]{flex:1;min-width:120px;accent-color:#1d1b16}
  .st-styles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .st-styles button{border:1.5px solid #e6dfcf;border-radius:8px;background:#fff;padding:6px 4px 5px;cursor:pointer;font:600 12px "Inter",sans-serif;color:#4a463d;display:flex;flex-direction:column;align-items:center;gap:4px}
  .st-styles button canvas{width:64px;height:56px;object-fit:contain}
  .st-styles button.on{border-color:#1d1b16;box-shadow:0 0 0 1px #1d1b16;color:#1d1b16}
  .st-name{width:100%;box-sizing:border-box;border:1px solid #d9d2c3;border-radius:6px;padding:8px 10px;font:500 14px "Inter",sans-serif;background:#fff;color:#1d1b16}
  .st-foot{display:flex;align-items:center;gap:10px;margin-top:6px;padding-top:12px;border-top:1px solid #ece5d6;flex-wrap:wrap}
  .st-foot .st-sp{flex:1}
  .st-btn{border:1px solid #1d1b16;background:#1d1b16;color:#fffdf8;border-radius:6px;padding:8px 16px;font:600 14px "Inter",sans-serif;cursor:pointer}
  .st-btn.ghost{background:#fff;color:#1d1b16;border-color:#d9d2c3}.st-btn:disabled{opacity:.4;cursor:default}
  .st-note{font-size:12px;color:#8a8473;display:flex;align-items:center;gap:6px}
  .st-note svg{width:14px;height:14px;flex:none}
  .st-err{color:#b4232a;font-size:13px;margin:8px 0 0}
  @media (max-width:640px){.st-work{grid-template-columns:1fr}.st-prev{min-height:200px}}`;
  let styled=false; const injectCss=()=>{ if(styled) return; styled=true; const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s); };
  const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';

  function open(mode,onChange){
    injectCss(); const S=load(); const isB=mode==='buddy';
    let base=null, cut=null, style='sticker', remove=true, tol=30, busy=false, err='';
    const back=document.createElement('div'); back.className='st-back';
    back.innerHTML=`<div class="st-modal" role="dialog" aria-modal="true" aria-label="${isB?'Make your own buddy':'Your flashcard characters'}"></div>`;
    document.body.appendChild(back); const M=back.firstChild; const prevFocus=document.activeElement;
    const close=()=>{ back.remove(); document.removeEventListener('keydown',onKey); prevFocus&&prevFocus.focus&&prevFocus.focus(); };
    const onKey=e=>{ if(e.key==='Escape') close(); }; document.addEventListener('keydown',onKey);
    back.addEventListener('mousedown',e=>{ if(e.target===back) close(); });

    function rebuild(){ if(!base) return; cut=trim(remove?removeBg(base,tol):base); }
    function draw(){
      const p=M.querySelector('.st-prev'); if(!p||!cut) return; const res=stylize(cut,style); p.innerHTML=''; p.appendChild(scaled(res,300));
      M.querySelectorAll('.st-styles button').forEach(b=>{ const k=b.dataset.k; b.classList.toggle('on',k===style); });
    }
    function thumbs(){ const small=scaled(cut,110); M.querySelectorAll('.st-styles button').forEach(b=>{ const t=scaled(stylize(small,b.dataset.k),64), cv=b.querySelector('canvas'); cv.width=t.width; cv.height=t.height; cv.getContext('2d').drawImage(t,0,0); }); }

    function render(){
      const mine=S.chars||[], useMine=isB?S.use.buddy==='mine'&&S.buddy:S.use.chars==='mine'&&mine.length;
      M.innerHTML=`<div class="st-top"><div><h3>${isB?'Make your own buddy':'Your flashcard characters'}</h3>
        <p class="st-sub">${isB?'Use your own drawing or a favourite character as the buddy on the home page. Take a photo of a drawing, or choose any picture.':'These characters stand on the cards, cheer when you get it right and give you tips. Add your own drawings or favourite characters.'}</p></div>
        <button class="st-x" type="button" aria-label="Close">×</button></div>
        <div class="st-seg" role="group" aria-label="Which ${isB?'buddy':'characters'}">
          <button type="button" data-u="sample" class="${useMine?'':'on'}">${isB?'Sample buddy':'Sample set'}</button>
          <button type="button" data-u="mine" class="${useMine?'on':''}" ${isB?(S.buddy?'':'disabled'):(mine.length?'':'disabled')}>${isB?'My buddy':`My characters (${mine.length})`}</button>
        </div>
        ${isB?(S.buddy?`<div class="st-mine"><div class="st-chip"><div class="st-im"><img src="${S.buddy.src}" alt=""></div><span>${esc(S.buddy.name)}</span><button class="st-del" type="button" data-del="buddy" aria-label="Delete my buddy">×</button></div></div>`:'')
          :(mine.length?`<div class="st-mine">${mine.map((c,i)=>`<div class="st-chip"><div class="st-im"><img src="${c.src}" alt=""></div><span>${esc(c.name)}</span><button class="st-del" type="button" data-del="${i}" aria-label="Delete ${esc(c.name)}">×</button></div>`).join('')}</div>`:'')}
        ${base?`<div class="st-work"><div class="st-prev" aria-label="Preview"></div><div class="st-ctl">
            <div><h4>Background</h4><div class="st-row"><label class="st-row" style="gap:6px"><input type="checkbox" id="st-rm" ${remove?'checked':''}> Remove the paper</label></div>
              <div class="st-row" style="margin-top:6px;${remove?'':'opacity:.4'}"><span style="font-size:12px;color:#8a8473">Gentle</span><input type="range" id="st-tol" min="12" max="90" value="${tol}" ${remove?'':'disabled'} aria-label="How much to remove"><span style="font-size:12px;color:#8a8473">Strong</span></div></div>
            <div><h4>Style</h4><div class="st-styles">${STYLES.map(s=>`<button type="button" data-k="${s.k}"><canvas width="64" height="56"></canvas>${s.t}</button>`).join('')}</div></div>
            <div><h4>Name</h4><input class="st-name" id="st-name" maxlength="18" placeholder="${isB?'Your buddy’s name':'Character name'}" value="${esc(M.dataset.name||'')}"></div>
          </div></div>`
          :`<label class="st-drop" tabindex="0">${UP}<b>Add a picture</b><span>Drop a drawing or photo here, or choose a file</span><input type="file" accept="image/*"></label>`}
        ${err?`<p class="st-err">${esc(err)}</p>`:''}
        <div class="st-foot"><span class="st-note">${LOCK}Pictures stay in this browser. Nothing is uploaded.</span><span class="st-sp"></span>
          ${base?`<button class="st-btn ghost" type="button" data-act="again">Choose another</button><button class="st-btn" type="button" data-act="save">${isB?'Use as my buddy':'Add to my characters'}</button>`:`<button class="st-btn ghost" type="button" data-act="done">Done</button>`}</div>`;
      M.querySelector('.st-x').onclick=close;
      M.querySelectorAll('.st-seg button').forEach(b=>b.onclick=()=>{ if(b.disabled) return; if(isB) S.use.buddy=b.dataset.u; else S.use.chars=b.dataset.u; save(S); onChange&&onChange(); render(); });
      M.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ if(isB){ S.buddy=null; S.use.buddy='sample'; } else { S.chars.splice(+b.dataset.del,1); if(!S.chars.length) S.use.chars='sample'; } save(S); onChange&&onChange(); render(); });
      const drop=M.querySelector('.st-drop');
      if(drop){ const inp=drop.querySelector('input');
        inp.onchange=()=>inp.files[0]&&take(inp.files[0]);
        drop.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); inp.click(); } };
        ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{ e.preventDefault(); drop.classList.add('over'); }));
        ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{ e.preventDefault(); drop.classList.remove('over'); }));
        drop.addEventListener('drop',e=>{ const f=e.dataTransfer.files[0]; f&&take(f); }); }
      const rm=M.querySelector('#st-rm'); if(rm) rm.onchange=()=>{ remove=rm.checked; rebuild(); keepName(); render(); };
      const tl=M.querySelector('#st-tol'); if(tl){ let tm; tl.oninput=()=>{ tol=+tl.value; clearTimeout(tm); tm=setTimeout(()=>{ rebuild(); thumbs(); draw(); },60); }; }
      M.querySelectorAll('.st-styles button').forEach(b=>b.onclick=()=>{ style=b.dataset.k; draw(); });
      const nm=M.querySelector('#st-name'); if(nm) nm.oninput=()=>{ M.dataset.name=nm.value; };
      const act=a=>M.querySelector(`[data-act="${a}"]`);
      act('done')&&(act('done').onclick=close);
      act('again')&&(act('again').onclick=()=>{ base=cut=null; err=''; M.dataset.name=''; render(); });
      act('save')&&(act('save').onclick=commit);
      if(base){ thumbs(); draw(); }
    }
    const keepName=()=>{ const nm=M.querySelector('#st-name'); if(nm) M.dataset.name=nm.value; };
    function take(file){
      err=''; if(!/^image\//.test(file.type)){ err='That file is not a picture. Try a JPG or PNG.'; render(); return; }
      const url=URL.createObjectURL(file), img=new Image();
      img.onload=()=>{ base=fromImage(img,420); URL.revokeObjectURL(url); M.dataset.name=M.dataset.name||file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').slice(0,18);
        // a picture that is already see-through needs no background removal
        const d=ctx2(base).getImageData(0,0,base.width,base.height).data; let clear=0; for(let p=3;p<d.length;p+=16) if(d[p]<200) clear++; remove=clear<(d.length/16)*.02;
        rebuild(); render(); };
      img.onerror=()=>{ URL.revokeObjectURL(url); err='Sorry, that picture could not be opened.'; render(); };
      img.src=url;
    }
    function commit(){
      if(busy||!cut) return; busy=true; keepName();
      const name=(M.dataset.name||'').trim()||(isB?'My buddy':'Character');
      const src=encode(scaled(stylize(cut,style),OUT));
      if(isB){ S.buddy={name,src,style}; S.use.buddy='mine'; }
      else { if(S.chars.length>=MAXCHARS){ err=`You can keep up to ${MAXCHARS} characters. Delete one first.`; busy=false; render(); return; }
        S.chars.push({id:Date.now().toString(36),name,src,style,col:COLS[S.chars.length%COLS.length]}); S.use.chars='mine'; }
      if(!save(S)){ if(isB) S.buddy=null; else S.chars.pop(); err='The browser is full. Delete a character, or use a smaller picture.'; busy=false; render(); return; }
      busy=false; base=cut=null; M.dataset.name=''; onChange&&onChange(); if(isB) close(); else render();
    }
    render(); setTimeout(()=>{ const f=M.querySelector('.st-drop,.st-x'); f&&f.focus(); },30);
  }

  window.Studio={
    open,
    buddy(){ const s=load(); return s.use.buddy==='mine'&&s.buddy?s.buddy:null; },
    chars(){ const s=load(); return s.use.chars==='mine'&&s.chars&&s.chars.length?s.chars:null; },
    _stylize:stylize,_removeBg:removeBg,_trim:trim
  };
})();
