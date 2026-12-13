/* ===== Flashcards scene: an anime-style dusk sky behind the cards (flashcards page only). ===== */
(function(){
  if(!document.body.classList.contains('fc-page')) return;
  const bg=document.createElement('div'); bg.className='fc-scene'; bg.setAttribute('aria-hidden','true');
  let stars=''; let s=7; const r=()=>((s=(s*9301+49297)%233280)/233280);
  for(let i=0;i<110;i++){ const x=r()*1600, y=r()*520, rr=.6+r()*1.6; stars+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="#fff" style="animation-delay:${(r()*4).toFixed(2)}s" class="${r()<.35?'tw':''}" opacity="${(.35+r()*.6).toFixed(2)}"/>`; }
  let flies=''; for(let i=0;i<16;i++){ flies+=`<circle cx="${(r()*1600).toFixed(0)}" cy="${(560+r()*300).toFixed(0)}" r="${(2+r()*2.5).toFixed(1)}" fill="#fff6a8" class="ff" style="animation-delay:${(r()*6).toFixed(2)}s;animation-duration:${(5+r()*5).toFixed(1)}s"/>`; }
  bg.innerHTML=`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
      <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14123a"/><stop offset=".42" stop-color="#3b2a73"/><stop offset=".72" stop-color="#9c4f8f"/><stop offset=".9" stop-color="#f08f7a"/><stop offset="1" stop-color="#ffc58a"/></linearGradient>
      <radialGradient id="sc-moon"><stop offset="0" stop-color="#fff6d6" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe6a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>
      <filter id="sc-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
      </defs>
    <rect width="1600" height="900" fill="url(#sc-sky)"/>
    <g class="stars">${stars}</g>

    <g class="clouds" filter="url(#sc-blur)" opacity=".55">
      <g class="c1"><ellipse cx="300" cy="230" rx="220" ry="40" fill="#b07ac9"/><ellipse cx="380" cy="205" rx="120" ry="40" fill="#c58ed3"/></g>
      <g class="c2"><ellipse cx="1000" cy="330" rx="260" ry="42" fill="#d47ea8"/><ellipse cx="920" cy="305" rx="130" ry="38" fill="#e39bb7"/></g>
      <g class="c1"><ellipse cx="1500" cy="420" rx="200" ry="34" fill="#e88f99"/></g></g>
    <path d="M0 640 C220 560 420 600 620 570 S1000 520 1220 580 S1480 600 1600 560 V900 H0Z" fill="#5a3478" opacity=".9"/>
    <path d="M0 720 C180 660 360 700 560 670 S900 640 1120 690 S1440 700 1600 660 V900 H0Z" fill="#3a2258"/>
    <g fill="#24163d">${Array.from({length:34},(_,i)=>{ const x=i*49+(i%3)*9, h=60+((i*37)%50); return `<path d="M${x} 780 l18 -${h} l18 ${h}z"/>`; }).join('')}</g>
    <path d="M0 790 C300 760 600 800 900 775 S1400 770 1600 785 V900 H0Z" fill="#1a1030"/>
    <g>${flies}</g></svg><div class="sc-art"></div>`;
  document.body.prepend(bg);
})();
