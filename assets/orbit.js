/* Keep the textured planet static. Only the small moons and starlight move. */
(()=>{
  const scene=document.querySelector('#orbit');
  if(!scene) return;
  const cv=scene.querySelector('canvas');
  if(!cv) return;
  const cssW=cv.clientWidth||scene.clientWidth||720;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const scale=Math.min(2,Math.max(.75,(cssW*dpr)/720));
  cv.width=Math.round(720*scale);
  cv.height=Math.round(420*scale);
  const c=cv.getContext('2d');
  c.scale(scale,scale);
  let seed=728;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const tau=2*Math.PI;
  function disk(x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  for(let i=0;i<530;i++){
    const x=rand()*720,y=rand()*420;
    c.globalAlpha=rand()*.8;
    disk(x,y,rand()**4*1.2+.25,'white');
  }
  c.globalAlpha=1;
  const stars=[[130,110,8],[548,282,6],[262,342,5],[488,53,5],[620,148,8],[338,48,3]];
  for(const [x,y,r] of stars){
    c.fillStyle='#ffe6af';c.beginPath();c.moveTo(x,y-r);
    for(const k of [1,-1]){
      c.quadraticCurveTo(x,y,x+k*r*.76,y);c.quadraticCurveTo(x,y,x,y+k*r);
    }
    c.fill();
  }
  function globe(x,y,r,colors,bands){
    c.save();c.translate(x,y);c.rotate(-.34);
    const g=c.createRadialGradient(-.55*r,-.62*r,0,-.55*r,-.62*r,1.87*r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    disk(0,0,r,g);c.clip();
    if(bands){
      for(let i=-150;i<150;i++){
        const t=i/150;
        c.beginPath();c.ellipse(0,t*r,r*Math.sqrt(1-t*t),.22*r*Math.sqrt(1-t*t),0,0,Math.PI);
        c.lineWidth=rand()*2.5+.4;
        c.strokeStyle=i%23<3?'#10227c':'#b8f4ff';
        c.globalAlpha=rand()*.24;c.stroke();
      }
      c.globalAlpha=1;
      const s=c.createRadialGradient(-43,-44,50,-43,-44,190);
      s.addColorStop(0,'#18234500');s.addColorStop(.82,'#070e35bb');s.addColorStop(1,'#557def88');
      disk(0,0,r,s);
    }
    c.restore();
  }
  c.save();c.translate(365,207);c.rotate(-.34);
  function arc(r,h,start,end,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(0,0,r,h,0,start,end);c.stroke();
  }
  arc(338,145,0,tau,'#a0c8f980',.8);
  c.setLineDash([2,5]);arc(300,123,0,tau,'#d3e2feaa',.8);c.setLineDash([]);
  function rings(a){
    const line=(r,w,col)=>arc(r,r*.213,a,a+Math.PI,col,w);
    line(236,1,'#fff1cf');line(218,4,'#edaa57');line(211,6,'#ffe6aa');
    line(200,12,'#d98a49');line(188,6,'#ffe4a6');line(178,1,'#ffe6a4');
    line(164,8,'#efad6f55');line(150,1,'#b0c4ea');
    for(let r=184;r<220;r+=1.6)line(r,.6,'#4a24496b');
  }
  rings(Math.PI);
  globe(0,0,121,['#edffff','#8ce3fc','#4083ed','#243db6','#0f1541'],true);
  rings(0);
  c.restore();
  const tile=document.createElement('canvas');
  tile.width=tile.height=128;
  const tc=tile.getContext('2d'), timg=tc.createImageData(128,128), td=timg.data;
  for(let i=0;i<td.length;i+=4){
    const v=rand()>.5?255:0;
    td[i]=td[i+1]=td[i+2]=v;
    td[i+3]=Math.floor(rand()*16);
  }
  tc.putImageData(timg,0,0);
  c.save();
  c.setTransform(1,0,0,1,0,0);
  c.globalCompositeOperation='source-atop';
  const pat=c.createPattern(tile,'repeat');
  if(pat){ c.fillStyle=pat; c.fillRect(0,0,cv.width,cv.height); }
  c.restore();

  const motions=[];
  function sprite(x,y,r,background){
    const el=document.createElement('i');
    Object.assign(el.style,{left:(x-r)/720*100+'%',top:(y-r)/420*100+'%',width:2*r/720*100+'%',background});
    scene.append(el);
    return el;
  }
  function moon(a,b,r,phase,seconds,paint){
    const el=sprite(365,207,r,paint);
    // Translate in sprite widths so the track scales with the illustration.
    const frames=Array.from({length:181},(_,i)=>{
      const t=phase+tau*i/180, x=a*Math.cos(t), y=b*Math.sin(t);
      const dx=x*Math.cos(.34)+y*Math.sin(.34),dy=y*Math.cos(.34)-x*Math.sin(.34);
      return {transform:`translate(${dx*50/r}%,${dy*50/r}%) scale(${1+.1*Math.sin(t)})`};
    });
    el.style.transform=frames[0].transform;
    motions.push(el.animate(frames,{duration:seconds*1000,iterations:Infinity}));
  }
  moon(338,145,23,2.65,58,'radial-gradient(circle at 24% 30%,#fff6ce,#ffbb5c 31%,#ca542e 62%,#431a40 88%)');
  moon(300,123,15,-.52,41,'radial-gradient(circle at 21% 30%,#fffce9,#ffd58b 29%,#c0673a 60%,#4b2250 88%)');
  moon(338,145,4,.55,58,'#ffe4b1');
  moon(300,123,3,4.15,41,'#aedcff');
  stars.forEach(([x,y,r],i)=>{
    const glow=sprite(x,y,r*2.3,'radial-gradient(#fff8de 3%,#ffdc8490 18%,transparent 69%)');
    motions.push(glow.animate([{opacity:.05,transform:'scale(.55)'},{opacity:.9,transform:'scale(1.2)'}],
      {duration:1700+i*240,delay:-i*730,direction:'alternate',iterations:Infinity,easing:'ease-in-out'}));
  });
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=document.querySelector('#orbit-toggle');
  let paused=preference.matches,visible=true;
  function sync(){
    motions.forEach(m=>paused||!visible||document.hidden?m.pause():m.play());
    toggle.toggleAttribute('data-paused',paused);
    toggle.title=paused?'Play animation':'Pause animation';
    toggle.setAttribute('aria-label',toggle.title);
  }
  toggle.hidden=false;
  toggle.onclick=()=>{paused=!paused;sync()};
  preference.onchange=()=>{paused=preference.matches;sync()};
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);
  sync();
})();
