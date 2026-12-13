/* Original orbital illustration. Draw once, including the far and near halves of each ring. */
(()=>{
  const c=document.querySelector('#orbit').getContext('2d');
  c.scale(2,2);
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
  for(const [x,y,r] of [[130,110,8],[548,282,6],[262,342,5],[488,53,5],[620,148,8],[338,48,3]]){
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
  globe(-288,63,24,['#fff4c2','#ffb353','#ca5331','#341639']);
  globe(269,-77,15,['#fffce9','#ffd58b','#c0673a','#4b2250']);
  disk(288,76,4,'#ffe4b1');disk(-154,-129,3,'#aedcff');
  c.restore();
  const img=c.getImageData(0,0,1440,840),d=img.data;
  for(let i=0;i<d.length;i+=4)if(d[i+3]){
    const n=(rand()-.5)*22;
    d[i]+=n;d[i+1]+=n;d[i+2]+=n;
  }
  c.putImageData(img,0,0);
})();
