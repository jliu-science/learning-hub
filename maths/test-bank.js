/* ===== Maths test check (Year 8 test, 8 December): question generators for the 16 topics on the teacher's list.
   Every generator returns one question. Kinds:
     num    : a number; ans [N,D] is an exact fraction (whole numbers have D = 1). Typed answers may be whole numbers,
              decimals, fractions (3/4) or mixed numbers (2 1/4). q.simplest needs a fraction in lowest terms, q.noDec refuses decimals.
     choice : opts (array of HTML), ans = index of the right option (shuffled by the page).
     poly   : a simplified expression in one letter; ans = {power: coefficient}. q.mono = a single term.
     fact   : fully factorised, outer(inner); outer = {power: coef} (one term), inner = {power: coef}.
   Text uses real minus signs (−). ===== */
window.TC=window.TC||{};
(function(){
  const TC=window.TC;
  const R={int:(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick:a=>a[Math.floor(Math.random()*a.length)]};
  const gcd=(a,b)=>{ a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a||1; };
  const lcm=(a,b)=>a/gcd(a,b)*b;
  const red=(n,d)=>{ if(d<0){ n=-n; d=-d; } const g=gcd(n,d); return [n/g,d/g]; };
  const m=x=>x<0?'−'+(-x):''+x;                                   // number with a real minus sign
  const br=x=>x<0?`(−${-x})`:''+x;                                 // negative numbers in brackets
  const F=(n,d)=>{ if(d===1) return m(n); if(typeof n!=='number') return `<span class="fr"><i>${n}</i><i>${d}</i></span>`; return (n<0?'−':'')+`<span class="fr"><i>${Math.abs(n)}</i><i>${d}</i></span>`; };
  const ord=k=>k+(k%100>=11&&k%100<=13?'th':({1:'st',2:'nd',3:'rd'})[k%10]||'th');
  const deg=k=>k+(k===1?' degree':' degrees');
  const FS=(n,d)=>{ const [a,b]=red(n,d); return F(a,b); };      // simplest form
  const MX=(n,d)=>{ const [a,b]=red(n,d); if(b===1||Math.abs(a)<b) return F(a,b); const w=Math.floor(Math.abs(a)/b), r=Math.abs(a)%b; return (a<0?'−':'')+w+F(r,b); };
  const P=(b,e)=>`${b}<sup>${e}</sup>`;
  const dec=x=>String(parseFloat(x.toFixed(6)));
  const dm=x=>m(+dec(x));                                          // decimal with real minus
  const W=(...a)=>a.filter(Boolean);
  const num=(text,n,d,o={})=>{ const [a,b]=red(n,d===undefined?1:d); return Object.assign({kind:'num',text,ans:[a,b],show:o.show!==undefined?o.show:(b===1?m(a):F(a,b)),work:[]},o); };
  const choice=(text,opts,ans,o={})=>Object.assign({kind:'choice',text,opts,ans,work:[]},o);
  // polynomials in one letter: {power: coefficient}
  const pshow=(p,v)=>{ const ks=Object.keys(p).map(Number).filter(k=>p[k]!==0).sort((a,b)=>b-a); if(!ks.length) return '0';
    return ks.map((k,i)=>{ const c=p[k], a=Math.abs(c); const body=k===0?''+a:(a===1?'':a)+`<i>${v}</i>`+(k>1?`<sup>${k}</sup>`:'');
      return (i===0?(c<0?'−':''):(c<0?' − ':' + '))+body; }).join(''); };
  const poly=(text,ans,v,o={})=>Object.assign({kind:'poly',text,ans,v,show:pshow(ans,v),work:[]},o);
  const T=(c,v,k=1)=>pshow({[k]:c},v);                              // one term, e.g. 3x
  const X=v=>`<i>${v}</i>`;
  const names={3:'triangle',4:'quadrilateral',5:'pentagon',6:'hexagon',7:'heptagon',8:'octagon',9:'nonagon',10:'decagon',12:'dodecagon'};
  const poly_n=n=>names[n]?`${n===8?'an':'a'} ${names[n]} (${n} sides)`:`a polygon with ${n} sides`;

  /* ================= Numbers and sequences ================= */
  const indexLaws=[
    ()=>{ const b=R.int(2,9),a=R.int(2,8),c=R.int(2,8); return num(`${P(b,a)} × ${P(b,c)} = ${P(b,'?')}<br>What is the missing power?`,a+c,1,{
      work:['Multiplying powers of the same number: add the powers.',`${a} + ${c} = ${a+c}, so ${P(b,a)} × ${P(b,c)} = ${P(b,a+c)}`]}); },
    ()=>{ const b=R.int(2,9),a=R.int(6,12),c=R.int(2,a-1); return num(`${P(b,a)} ÷ ${P(b,c)} = ${P(b,'?')}<br>What is the missing power?`,a-c,1,{
      work:['Dividing powers of the same number: subtract the powers.',`${a} − ${c} = ${a-c}, so ${P(b,a)} ÷ ${P(b,c)} = ${P(b,a-c)}`]}); },
    ()=>{ const b=R.int(2,9),a=R.int(2,6),c=R.int(2,5); return num(`(${P(b,a)})<sup>${c}</sup> = ${P(b,'?')}<br>What is the missing power?`,a*c,1,{
      work:['A power of a power: multiply the powers.',`${a} × ${c} = ${a*c}, so (${P(b,a)})<sup>${c}</sup> = ${P(b,a*c)}`]}); },
    ()=>{ const b=R.int(2,9),c=R.int(2,7),t=c+R.int(2,8); return num(`${P(b,'?')} × ${P(b,c)} = ${P(b,t)}<br>What is the missing power?`,t-c,1,{
      work:['Multiplying: the powers add up to the answer’s power.',`? + ${c} = ${t}, so ? = ${t} − ${c} = ${t-c}`]}); },
    ()=>{ const b=R.int(2,60); return num(`Work out the value of ${P(b,0)}.`,1,1,{work:['Any number (except 0) to the power 0 is 1.',`${P(b,0)} = 1`]}); },
    ()=>{ const b=R.pick([2,2,3]), k=b===2?R.int(2,5):R.int(2,3), c=R.int(2,6), a=c+k; return num(`Work out the value of ${P(b,a)} ÷ ${P(b,c)}.`,Math.pow(b,k),1,{
      work:[`Subtract the powers: ${P(b,a)} ÷ ${P(b,c)} = ${P(b,k)}`,`${P(b,k)} = ${Array(k).fill(b).join(' × ')} = ${Math.pow(b,k)}`]}); }
  ];

  const seqLine=a=>a.map(m).join(', ');
  const linSeq=()=>{ const d=R.pick([-6,-5,-4,-3,-2,2,3,4,5,6,7,8,9]), a=R.int(-8,15); return {a,d,t:[0,1,2,3,4,5].map(i=>a+i*d)}; };
  const quadSeq=()=>{ const A=R.pick([1,1,2]), B=R.int(-3,4), C=R.int(-4,6); return {A,B,C,t:[1,2,3,4,5,6].map(n=>A*n*n+B*n+C)}; };
  const diffs=a=>a.slice(1).map((x,i)=>x-a[i]);
  const seqs=[
    ()=>{ const {d,t}=linSeq(); return num(`Here is a sequence: ${seqLine(t.slice(0,4))}, …<br>What is the next term?`,t[4],1,{
      work:[`The difference is ${d>0?'+':'−'}${Math.abs(d)} each time.`,`${m(t[3])} ${d>0?'+':'−'} ${Math.abs(d)} = ${m(t[4])}`]}); },
    ()=>{ const {a,d,t}=linSeq(), c=a-d; return poly(`Find the <i>n</i>th term of the sequence ${seqLine(t.slice(0,5))}, …`,{1:d,0:c},'n',{
      work:[`The difference is ${d>0?'+':'−'}${Math.abs(d)}, so the <i>n</i>th term starts with ${T(d,'n')}.`,`When <i>n</i> = 1, ${T(d,'n')} = ${m(d)}. The first term is ${m(a)}, ${c===0?'so nothing needs adding.':c>0?'so add '+c+'.':'so subtract '+(-c)+'.'}`,`<i>n</i>th term = ${pshow({1:d,0:c},'n')}`]}); },
    ()=>{ const d=R.pick([-5,-4,-3,-2,2,3,4,5,6,7,8,9]), c=R.int(-9,12), k=R.pick([10,20,50,100]), e={1:d,0:c}; return num(`The <i>n</i>th term of a sequence is ${pshow(e,'n')}.<br>Work out the ${ord(k)} term.`,d*k+c,1,{
      work:[`Put <i>n</i> = ${k} into ${pshow(e,'n')}.`,`${m(d)} × ${k} ${c>=0?'+':'−'} ${Math.abs(c)} = ${m(d*k)} ${c>=0?'+':'−'} ${Math.abs(c)} = ${m(d*k+c)}`]}); },
    ()=>{ const d=R.int(3,9), c=R.int(-5,10), n=R.int(15,60), yes=Math.random()<.5, X=d*n+c+(yes?0:R.int(1,d-1)), e={1:d,0:c}, q=(X-c)/d;
      return choice(`The <i>n</i>th term of a sequence is ${pshow(e,'n')}.<br>Is ${X} a term in this sequence?`,['Yes','No'],yes?0:1,{
        work:[`Solve ${pshow(e,'n')} = ${X}:`,`${d}<i>n</i> = ${X} ${c>=0?'−':'+'} ${Math.abs(c)} = ${X-c}`,`<i>n</i> = ${X-c} ÷ ${d}`,yes?`${X-c} ÷ ${d} = ${q}, a whole number, so ${X} is the ${ord(q)} term.`:`${X-c} ÷ ${d} is not a whole number (${d} × ${Math.floor(q)} = ${d*Math.floor(q)}, ${d} × ${Math.floor(q)+1} = ${d*(Math.floor(q)+1)}), so ${X} is not in the sequence.`]}); },
    ()=>{ const {A,t}=quadSeq(), d1=diffs(t.slice(0,4)), nd=d1[2]+2*A; return num(`Here is a quadratic sequence: ${seqLine(t.slice(0,4))}, …<br>What is the next term?`,t[4],1,{
      work:[`First differences: ${seqLine(d1)}`,`Second difference: ${2*A} each time (always the same in a quadratic sequence).`,`Next first difference: ${m(d1[2])} + ${2*A} = ${m(nd)}`,`Next term: ${m(t[3])} ${nd>=0?'+':'−'} ${Math.abs(nd)} = ${m(t[4])}`]}); },
    ()=>{ const f=R.pick([{2:1,0:R.int(1,9)},{2:1,0:-R.int(1,5)},{2:2,0:0},{2:1,1:1,0:0},{2:3,0:-1},{2:1,1:-1,0:0}]), k=R.int(3,10), v=(f[2]||0)*k*k+(f[1]||0)*k+(f[0]||0);
      const parts=[]; if(f[2]) parts.push(`${f[2]===1?'':f[2]+' × '}${k}<sup>2</sup>`); if(f[1]) parts.push(`${f[1]<0?'− ':'+ '}${k}`); if(f[0]) parts.push(`${f[0]<0?'− ':'+ '}${Math.abs(f[0])}`);
      return num(`The <i>n</i>th term of a sequence is ${pshow(f,'n')}.<br>Work out the ${ord(k)} term.`,v,1,{
        work:[`Put <i>n</i> = ${k}. Square first: ${k}<sup>2</sup> = ${k*k}.`,`${parts.join(' ').replace(/^\+ /,'')} = ${m(v)}`]}); },
    ()=>{ const lin=Math.random()<.5, t=lin?linSeq().t.slice(0,5):quadSeq().t.slice(0,5), d1=diffs(t), d2=diffs(d1);
      return choice(`Is this sequence linear or quadratic?<br>${seqLine(t)}, …`,['Linear','Quadratic'],lin?0:1,{
        work:[`First differences: ${seqLine(d1)}`,lin?'The first differences are all the same, so it is linear.':`They change. Second differences: ${seqLine(d2)}. These are all the same, so it is quadratic.`]}); }
  ];

  const negs=[
    ()=>{ let a,b; do{ a=R.int(-12,12); b=R.int(-12,12); }while(!a||!b); const sub=Math.random()<.5, r=sub?a-b:a+b;
      const how=sub?(b<0?`Subtracting a negative is the same as adding: ${m(a)} − (−${-b}) = ${m(a)} + ${-b}`:`Start at ${m(a)} and go down ${b}.`):(b<0?`Adding a negative is the same as subtracting: ${m(a)} + (−${-b}) = ${m(a)} − ${-b}`:`Start at ${m(a)} and go up ${b}.`);
      return num(`Work out ${m(a)} ${sub?'−':'+'} ${br(b)}`,r,1,{work:[how,`= ${m(r)}`]}); },
    ()=>{ let a,b; do{ a=R.int(-12,12); b=R.int(-12,12); }while(Math.abs(a)<2||Math.abs(b)<2||(a>0&&b>0)); const div=Math.random()<.5, sgn=neg=>neg?'different signs, so the answer is negative':'the same sign, so the answer is positive', sign=sgn((a<0)!==(b<0)), dsign=sgn(b<0);
      return div?num(`Work out ${m(a*b)} ÷ ${br(a)}`,b,1,{work:[`${Math.abs(a*b)} ÷ ${Math.abs(a)} = ${Math.abs(b)}`,`The two numbers have ${dsign}: ${m(b)}`]})
                :num(`Work out ${m(a)} × ${br(b)}`,a*b,1,{work:[`${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a*b)}`,`The two numbers have ${sign}: ${m(a*b)}`]}); },
    ()=>{ const lo=-R.int(2,15), hi=R.int(1,14); return num(`At midnight the temperature in a town is ${m(lo)} °C. At midday it is ${hi} °C.<br>How many degrees did the temperature rise?`,hi-lo,1,{
      work:[`From ${m(lo)} up to 0 is ${deg(-lo)}. From 0 up to ${hi} is ${deg(hi)}.`,`${-lo} + ${hi} = ${deg(hi-lo)}  (or ${hi} − (${m(lo)}) = ${hi-lo})`]}); },
    ()=>{ const t=R.int(-6,8), f=R.int(Math.max(2,t+3),t+14); return num(`The temperature is ${m(t)} °C. It falls by ${deg(f)}.<br>What is the new temperature?`,t-f,1,{work:[`${m(t)} − ${f} = ${m(t-f)} °C`]}); },
    ()=>{ const k=R.int(2,12); return num(`Work out (−${k})<sup>2</sup>`,k*k,1,{work:[`(−${k})<sup>2</sup> = (−${k}) × (−${k})`,`Negative × negative = positive: ${k*k}`]}); },
    ()=>{ let a,b,c; do{ a=R.int(-6,6); b=R.int(-6,6); c=R.int(-15,15); }while(Math.abs(a)<2||Math.abs(b)<2||!c||(a>0&&b>0)); const r=a*b+c;
      return num(`Work out ${m(a)} × ${br(b)} ${c<0?'−':'+'} ${Math.abs(c)}`,r,1,{work:['Multiply before you add or subtract.',`${m(a)} × ${br(b)} = ${m(a*b)}`,`${m(a*b)} ${c<0?'−':'+'} ${Math.abs(c)} = ${m(r)}`]}); },
    ()=>{ const s=new Set(); while(s.size<4) s.add(R.int(-20,9)); const a=[...s], mn=Math.min(...a);
      return choice(`Which number is the smallest?`,a.map(m),a.indexOf(mn),{work:[`In order, smallest first: ${a.slice().sort((x,y)=>x-y).map(m).join(', ')}`,'The further below zero, the smaller the number.']}); }
  ];

  const factors=n=>{ const f=[]; for(let i=1;i<=n;i++) if(n%i===0) f.push(i); return f; };
  const multiplesTo=(a,L)=>{ const o=[]; for(let x=a;x<=L;x+=a) o.push(x); return o; };
  const coprimePair=(lo,hi)=>{ for(;;){ const p=R.int(lo,hi), q=R.int(lo,hi); if(p!==q&&gcd(p,q)===1) return [p,q]; } };
  const hcfWork=(A,B)=>{ const g=gcd(A,B); return [`Factors of ${A}: ${factors(A).join(', ')}`,`Factors of ${B}: ${factors(B).join(', ')}`,`The highest factor in both lists is ${g}.`]; };
  const lcmWork=(a,b)=>{ const L=lcm(a,b); return [`Multiples of ${a}: ${multiplesTo(a,L).join(', ')}`,`Multiples of ${b}: ${multiplesTo(b,L).join(', ')}`,`The lowest multiple in both lists is ${L}.`]; };
  const lcmPair=()=>{ for(;;){ const a=R.int(4,15), b=R.int(4,15); if(a!==b&&a%b&&b%a&&lcm(a,b)<=90) return [a,b]; } };
  const hcfs=[
    ()=>{ const g=R.int(2,12), [p,q]=coprimePair(2,9); const A=g*p, B=g*q; return num(`Find the highest common factor (HCF) of ${A} and ${B}.`,g,1,{work:hcfWork(A,B)}); },
    ()=>{ const [a,b]=lcmPair(); return num(`Find the lowest common multiple (LCM) of ${a} and ${b}.`,lcm(a,b),1,{work:lcmWork(a,b)}); },
    ()=>{ const [a,b]=lcmPair(); return num(`A red bus leaves the station every ${a} minutes. A blue bus leaves every ${b} minutes. They both leave at 9:00.<br>How many minutes later do they next leave together?`,lcm(a,b),1,{
      work:['"Together again" means a time in both lists of multiples: the LCM.'].concat(lcmWork(a,b))}); },
    ()=>{ const g=R.int(3,12), [p,q]=coprimePair(2,8); const A=g*p, B=g*q; return num(`Mia has ${A} pencils and ${B} rubbers. She shares them into identical packs, with nothing left over. Every pack has the same number of pencils and the same number of rubbers.<br>What is the greatest number of packs she can make?`,g,1,{
      work:['The number of packs must divide both numbers: it is the HCF.'].concat(hcfWork(A,B),[`So ${g} packs, each with ${p} pencils and ${q} rubbers.`])}); },
    ()=>{ const pr=[2,3,5,7]; for(;;){ const a=pr.map(()=>R.int(0,3)), b=pr.map(()=>R.int(0,3)); a[3]=Math.min(a[3],1); b[3]=Math.min(b[3],1);
        const val=e=>e.reduce((s,x,i)=>s*Math.pow(pr[i],x),1), A=val(a), B=val(b); if(A===B||A>1500||B>1500||a.filter(Boolean).length<2||b.filter(Boolean).length<2) continue;
        const lo=a.map((x,i)=>Math.min(x,b[i])), hi=a.map((x,i)=>Math.max(x,b[i])), H=val(lo), Lc=val(hi); if(H===1||H===Math.min(A,B)) continue;
        const fmt=e=>e.map((x,i)=>x?(x>1?`${pr[i]}<sup>${x}</sup>`:`${pr[i]}`):'').filter(Boolean).join(' × '), hcf=Math.random()<.5; if(!hcf&&Lc>3000) continue;
        return num(`${A} = ${fmt(a)} and ${B} = ${fmt(b)}.<br>Use these to find the ${hcf?'highest common factor (HCF)':'lowest common multiple (LCM)'} of ${A} and ${B}.`,hcf?H:Lc,1,{
          work:hcf?['HCF: take each prime that is in <b>both</b>, with the <b>lower</b> power.',`HCF = ${fmt(lo)}${fmt(lo)!==String(H)?' = '+H:''}`]:['LCM: take <b>every</b> prime, with the <b>higher</b> power.',`LCM = ${fmt(hi)} = ${Lc}`]}); } }
  ];

  /* ================= Angles and bisectors ================= */
  const regN=[5,6,8,9,10,12,15,18,20];
  const polys=[
    ()=>{ const n=R.int(5,12); return num(`What is the sum of the interior angles of ${poly_n(n)}?`,(n-2)*180,1,{show:`${(n-2)*180}°`,
      work:['Sum of interior angles = (n − 2) × 180°',`(${n} − 2) × 180° = ${n-2} × 180° = ${(n-2)*180}°`]}); },
    ()=>{ const n=R.pick(regN), e=360/n; return num(`Work out the size of one interior angle of a regular ${names[n]||n+'-sided polygon'}.`,180-e,1,{show:`${180-e}°`,
      work:[`Exterior angle = 360° ÷ ${n} = ${e}°`,`Interior angle = 180° − ${e}° = ${180-e}°`]}); },
    ()=>{ const n=R.pick(regN); return num(`Work out the size of one exterior angle of a regular ${names[n]||n+'-sided polygon'}.`,360/n,1,{show:`${360/n}°`,
      work:['The exterior angles of any polygon add up to 360°.',`360° ÷ ${n} = ${360/n}°`]}); },
    ()=>{ const n=R.pick([5,6,8,9,10,12,15,18,20,24,30,36]); return num(`Each exterior angle of a regular polygon is ${360/n}°.<br>How many sides does it have?`,n,1,{
      work:['The exterior angles add up to 360°.',`Number of sides = 360° ÷ ${360/n}° = ${n}`]}); },
    ()=>{ const n=R.pick([5,6,8,9,10,12,15,18,20]), e=360/n; return num(`Each interior angle of a regular polygon is ${180-e}°.<br>How many sides does it have?`,n,1,{
      work:[`Exterior angle = 180° − ${180-e}° = ${e}°`,`Number of sides = 360° ÷ ${e}° = ${n}`]}); },
    ()=>{ const n=R.pick([4,5,6]), S=(n-2)*180; let a,miss; do{ a=Array.from({length:n-1},()=>R.int(n===4?60:85,n===4?130:150)); miss=S-a.reduce((x,y)=>x+y,0); }while(miss<45||miss>175||a.includes(miss));
      return num(`${names[n][0]==='o'?'An':'A'} ${names[n]} has angles of ${a.slice(0,-1).map(x=>x+'°').join(', ')} and ${a[a.length-1]}°.<br>Work out the size of the missing angle.`,miss,1,{show:`${miss}°`,
        work:[`Angles in ${names[n][0]==='o'?'an':'a'} ${names[n]} add up to (${n} − 2) × 180° = ${S}°`,`${a.join(' + ')} = ${S-miss}`,`${S} − ${S-miss} = ${miss}°`]}); }
  ];

  const cons=[
    ()=>choice('You construct the perpendicular bisector of a line AB. Which is true for <b>every</b> point on the bisector?',
      ['It is the same distance from A as from B.','It is closer to A than to B.','It is on the line AB.','It is the same distance from the two arms of an angle.'],0,
      {work:['The perpendicular bisector is the set of points that are equidistant (the same distance) from A and B.']}),
    ()=>choice('Every point on the bisector of an angle is…',['the same distance from both arms (lines) of the angle','the same distance from two points','on one arm of the angle','twice as far from one arm as the other'],0,
      {work:['An angle bisector splits the angle into two equal angles. Every point on it is the same distance from both arms.']}),
    ()=>{ const a=2*R.int(20,80); return num(`You bisect an angle of ${a}°. What size is each of the two angles you make?`,a/2,1,{show:`${a/2}°`,work:['Bisect means cut into two equal parts.',`${a}° ÷ 2 = ${a/2}°`]}); },
    ()=>{ const ab=R.pick([5,6,7,8,9,10,11,12,13]); return num(`The perpendicular bisector of AB crosses AB at M. AB = ${ab} cm.<br>How long is AM, in cm?`,ab,2,{show:`${dec(ab/2)} cm`,work:['The perpendicular bisector cuts AB exactly in half, so M is the midpoint.',`${ab} ÷ 2 = ${dec(ab/2)} cm`]}); },
    ()=>num('At what angle does the perpendicular bisector of AB cross AB? (in degrees)',90,1,{show:'90°',work:['Perpendicular means at right angles: 90°.']}),
    ()=>choice('When you construct a perpendicular bisector, what must you do with your compasses?',
      ['Keep the same width for both arcs, and open them to more than half of AB','Change the width for the second arc','Open them to less than half of AB','Put the point on the middle of AB'],0,
      {work:['Draw one arc from A and one from B with the same compass width.','The width must be more than half of AB, or the arcs will not cross.']}),
    ()=>{ let s; for(;;){ s=[R.int(3,12),R.int(3,12),R.int(3,14)]; const t=s.slice().sort((a,b)=>a-b); if(t[0]+t[1]!==t[2]) break; }
      const t=s.slice().sort((a,b)=>a-b), ok=t[0]+t[1]>t[2];
      return choice(`Can you construct a triangle with sides ${s[0]} cm, ${s[1]} cm and ${s[2]} cm?`,['Yes','No'],ok?0:1,{
        work:[`The two shorter sides must add up to more than the longest side.`,`${t[0]} + ${t[1]} = ${t[0]+t[1]}, which is ${ok?'more':'less'} than ${t[2]}, so ${ok?'yes, it can be drawn':'no, the arcs will not meet'}.`]}); }
  ];

  /* circle parts drawn in a small SVG; the named part is drawn in the accent colour */
  const circ=part=>{ const cx=110,cy=100,r=70, pt=a=>[cx+r*Math.cos(a*Math.PI/180),cy-r*Math.sin(a*Math.PI/180)];
    const base=`<circle cx="${cx}" cy="${cy}" r="${r}" class="c-base"/><circle cx="${cx}" cy="${cy}" r="2.6" class="c-dot"/>`;
    const A=pt(200),B=pt(330),C=pt(20),D=pt(110),E=pt(40),G=pt(215),H=pt(345);
    const parts={
      radius:`<line x1="${cx}" y1="${cy}" x2="${E[0]}" y2="${E[1]}" class="c-hi"/>`,
      diameter:`<line x1="${pt(160)[0]}" y1="${pt(160)[1]}" x2="${pt(340)[0]}" y2="${pt(340)[1]}" class="c-hi"/>`,
      chord:`<line x1="${G[0]}" y1="${G[1]}" x2="${H[0]}" y2="${H[1]}" class="c-hi"/>`,
      tangent:(()=>{ const T=pt(60), u=[Math.cos(150*Math.PI/180),-Math.sin(150*Math.PI/180)]; return `<line x1="${T[0]-u[0]*80}" y1="${T[1]-u[1]*80}" x2="${T[0]+u[0]*80}" y2="${T[1]+u[1]*80}" class="c-hi"/><circle cx="${T[0]}" cy="${T[1]}" r="3" class="c-hdot"/>`; })(),
      arc:`<path d="M${C[0]} ${C[1]} A${r} ${r} 0 0 0 ${D[0]} ${D[1]}" class="c-hi"/>`,
      sector:`<path d="M${cx} ${cy} L${B[0]} ${B[1]} A${r} ${r} 0 0 0 ${E[0]} ${E[1]} Z" class="c-fill"/>`,
      segment:`<path d="M${A[0]} ${A[1]} A${r} ${r} 0 0 1 ${D[0]} ${D[1]} Z" class="c-fill"/>`,
      circumference:`<circle cx="${cx}" cy="${cy}" r="${r}" class="c-hi" fill="none"/>`};
    return `<svg class="qfig circ" viewBox="0 0 220 200">${part==='sector'||part==='segment'?parts[part]+base:base+parts[part]}<text x="${cx-14}" y="${cy+5}" class="c-o">O</text></svg>`; };
  const partNames=['radius','diameter','chord','tangent','arc','sector','segment','circumference'];
  const partDef={radius:'A line from the centre to the circle.',diameter:'A line from one side of the circle to the other, through the centre.',chord:'A straight line joining two points on the circle.',
    tangent:'A straight line that touches the circle at exactly one point.',arc:'Part of the circumference.',sector:'The region between two radii and an arc (like a slice of pizza).',
    segment:'The region between a chord and an arc.',circumference:'The distance all the way around the circle.'};
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const clash=(a,b)=>(a==='chord'&&b==='diameter')||(a==='diameter'&&b==='chord');   // a diameter is also a chord: never offer both
  const pickOpts=(right)=>{ const o=[right]; while(o.length<4){ const x=R.pick(partNames); if(!o.includes(x)&&!clash(right,x)) o.push(x); } return o; };
  const circles=[
    ()=>{ const p=R.pick(partNames), o=pickOpts(p); return choice(`O is the centre of the circle. What is the name of the part drawn in colour?`,o.map(cap),0,{fig:circ(p),work:[`${cap(p)}: ${partDef[p].toLowerCase()}`]}); },
    ()=>{ const p=R.pick(['chord','tangent','sector','segment','diameter','arc']), o=pickOpts(p); return choice(`Which part of a circle is this?<br><i>${partDef[p]}</i>`,o.map(cap),0,{fig:circ(p),showFigAfter:true,work:[`This is a ${p}.`]}); },
    ()=>{ const r=R.int(3,25); return num(`A circle has a radius of ${r} cm. What is its diameter, in cm?`,2*r,1,{show:`${2*r} cm`,work:['The diameter is twice the radius.',`${r} × 2 = ${2*r} cm`]}); },
    ()=>{ const d=R.int(5,40); return num(`A circle has a diameter of ${d} cm. What is its radius, in cm?`,d,2,{show:`${dec(d/2)} cm`,work:['The radius is half the diameter.',`${d} ÷ 2 = ${dec(d/2)} cm`]}); },
    ()=>choice('What is the longest chord of a circle called?',['Diameter','Radius','Tangent','Arc'],0,{work:['A diameter is a chord that goes through the centre. No chord is longer.']}),
    ()=>{ let a,b; do{ a=R.int(6,14)*10; b=R.int(5,12)*10; }while(360-a-b>=180); return num(`A circle is cut into three sectors at the centre. Two of the angles at the centre are ${a}° and ${b}°.<br>What is the third angle?`,360-a-b,1,{show:`${360-a-b}°`,
      work:['The angles at the centre make a full turn: 360°.',`360° − ${a}° − ${b}° = ${360-a-b}°`]}); }
  ];

  /* ================= Fractions, decimals and percentages ================= */
  const cop=(dens)=>{ for(;;){ const d=R.pick(dens), n=R.int(1,d-1); if(gcd(n,d)===1) return [n,d]; } };
  const distinctFracs=k=>{ for(;;){ const a=Array.from({length:k},()=>cop([3,4,5,6,8,9,10,12])); const v=a.map(x=>x[0]/x[1]); if(new Set(v.map(x=>x.toFixed(6))).size===k&&new Set(a.map(x=>x[1])).size>=2&&a.reduce((L,x)=>lcm(L,x[1]),1)<=72) return a; } };
  const cdWork=a=>{ const L=a.reduce((x,y)=>lcm(x,y[1]),1); return [`Use a common denominator of ${L}: `+a.map(x=>`${F(...x)} = ${F(x[0]*L/x[1],L)}`).join(', ')]; };
  const ordering=[
    ()=>{ const a=distinctFracs(2), big=a[0][0]*a[1][1]>a[1][0]*a[0][1]?a[0]:a[1]; return num(`Which is bigger, ${F(...a[0])} or ${F(...a[1])}?<br>Type the bigger fraction.`,big[0],big[1],{noDec:true,
      work:cdWork(a).concat([`So ${F(...big)} is bigger.`])}); },
    ()=>{ const a=distinctFracs(3), s=a.slice().sort((x,y)=>x[0]/x[1]-y[0]/y[1]); const perm=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(p=>p.map(i=>s[i]));
      const opts=[perm[0]].concat(perm.slice(1).sort(()=>Math.random()-.5).slice(0,3)); return choice(`Put these fractions in order, smallest first: ${a.map(x=>F(...x)).join(', ')}`,opts.map(o=>o.map(x=>F(...x)).join(', ')),0,{
        work:cdWork(a).concat([`Smallest first: ${s.map(x=>F(...x)).join(', ')}`])}); },
    ()=>{ const a=distinctFracs(4), s=a.slice().sort((x,y)=>x[0]/x[1]-y[0]/y[1]); return choice(`Which fraction is the smallest?`,a.map(x=>F(...x)),a.indexOf(s[0]),{
      work:cdWork(a).concat([`The smallest is ${F(...s[0])}.`])}); }
  ];

  const pairD=sub=>{ for(;;){ const A=cop([2,3,4,5,6,8,10,12]), B=cop([2,3,4,5,6,8,10,12]); if(A[1]===B[1]||lcm(A[1],B[1])>40) continue; if(sub&&A[0]*B[1]<=B[0]*A[1]) continue; return [A,B]; } };
  const simpLine=(n,d)=>{ const [a,b]=red(n,d); if(a===n&&b===d&&Math.abs(a)<b) return ''; return `${F(n,d)} = ${MX(n,d)}`; };
  const fq=(text,n,d,work)=>{ const s=simpLine(n,d); return num(text,n,d,{noDec:true,simplest:true,show:MX(n,d),work:work.concat(s?[s]:[])}); };
  const fourOps=[
    ()=>{ const [A,B]=pairD(false), L=lcm(A[1],B[1]), a=A[0]*L/A[1], b=B[0]*L/B[1]; return fq(`Work out ${F(...A)} + ${F(...B)}. Give your answer in its simplest form.`,a+b,L,[`Common denominator ${L}: ${F(a,L)} + ${F(b,L)} = ${F(a+b,L)}`]); },
    ()=>{ const [A,B]=pairD(true), L=lcm(A[1],B[1]), a=A[0]*L/A[1], b=B[0]*L/B[1]; return fq(`Work out ${F(...A)} − ${F(...B)}. Give your answer in its simplest form.`,a-b,L,[`Common denominator ${L}: ${F(a,L)} − ${F(b,L)} = ${F(a-b,L)}`]); },
    ()=>{ const A=cop([2,3,4,5,6,7,8,9]), B=cop([2,3,4,5,6,7,8,9]); return fq(`Work out ${F(...A)} × ${F(...B)}. Give your answer in its simplest form.`,A[0]*B[0],A[1]*B[1],[`Multiply the tops and the bottoms: ${F(A[0]+' × '+B[0],A[1]+' × '+B[1])} = ${F(A[0]*B[0],A[1]*B[1])}`]); },
    ()=>{ const A=cop([2,3,4,5,6,7,8,9]), B=cop([2,3,4,5,6,7,8,9]); return fq(`Work out ${F(...A)} ÷ ${F(...B)}. Give your answer in its simplest form.`,A[0]*B[1],A[1]*B[0],[`Keep, change, flip: ${F(...A)} × ${F(B[1],B[0])}`,`= ${F(A[0]+' × '+B[1],A[1]+' × '+B[0])} = ${F(A[0]*B[1],A[1]*B[0])}`]); },
    ()=>{ const [A,B]=pairD(false), w1=R.int(1,3), w2=R.int(1,3), L=lcm(A[1],B[1]), a=A[0]*L/A[1], b=B[0]*L/B[1], tot=(w1+w2)*L+a+b;
      return fq(`Work out ${w1}${F(...A)} + ${w2}${F(...B)}. Give your answer in its simplest form.`,tot,L,[`Whole numbers: ${w1} + ${w2} = ${w1+w2}`,`Fractions: ${F(a,L)} + ${F(b,L)} = ${F(a+b,L)}${a+b>=L?' = '+MX(a+b,L):''}`,`${w1+w2} + ${MX(a+b,L)} = ${MX(tot,L)}`]); },
    ()=>{ const A=cop([2,3,4,5,6,8]), k=R.int(2,6); return fq(`Work out ${F(...A)} ÷ ${k}. Give your answer in its simplest form.`,A[0],A[1]*k,[`${k} = ${F(k,1+'')}, so flip it: ${F(...A)} × ${F(1,k)}`,`= ${F(A[0],A[1]*k)}`]); },
    ()=>{ const mk=()=>{ const d=R.pick([2,3,4,5]); let n; do{ n=R.int(1,d-1); }while(gcd(n,d)>1); return [R.int(1,2),n,d]; };
      const [w1,n1,d1]=mk(), [w2,n2,d2]=mk(), I1=w1*d1+n1, I2=w2*d2+n2;
      return fq(`Work out ${w1}${F(n1,d1)} × ${w2}${F(n2,d2)}. Give your answer in its simplest form.`,I1*I2,d1*d2,[`Change to improper fractions: ${F(I1,d1)} × ${F(I2,d2)}`,`= ${F(I1+' × '+I2,d1+' × '+d2)} = ${F(I1*I2,d1*d2)}`]); },
    ()=>{ const mk=()=>{ const d=R.pick([2,3,4,5]); let n; do{ n=R.int(1,d-1); }while(gcd(n,d)>1); return [R.int(1,3),n,d]; };
      let w1,n1,d1,w2,n2,d2,I1,I2; do{ [w1,n1,d1]=mk(); [w2,n2,d2]=mk(); I1=w1*d1+n1; I2=w2*d2+n2; }while((I1*d2)%(d1*I2)===0);
      return fq(`Work out ${w1}${F(n1,d1)} ÷ ${w2}${F(n2,d2)}. Give your answer in its simplest form.`,I1*d2,d1*I2,[`Change to improper fractions: ${F(I1,d1)} ÷ ${F(I2,d2)}`,`Keep, change, flip: ${F(I1,d1)} × ${F(d2,I2)}`,`= ${F(I1+' × '+d2,d1+' × '+I2)} = ${F(I1*d2,d1*I2)}`]); }
  ];

  const amounts=[
    ()=>{ const [n,d]=cop([3,4,5,6,8,10]), k=R.int(2,12), A=d*k; return num(`Work out ${F(n,d)} of ${A}.`,n*k,1,{work:[`${A} ÷ ${d} = ${k}`,`${k} × ${n} = ${n*k}`]}); },
    ()=>{ const [n,d]=cop([3,4,5,8]), k=R.int(3,15), A=d*k; return num(`A coat costs £${A}. Sam pays ${F(n,d)} of the price now. How much does Sam pay now, in pounds?`,n*k,1,{show:`£${n*k}`,work:[`£${A} ÷ ${d} = £${k}`,`£${k} × ${n} = £${n*k}`]}); },
    ()=>{ const [n,d]=cop([3,4,5,6]), k=R.int(2,9), A=d*k; return num(`${F(n,d)} of a number is ${n*k}. What is the number?`,A,1,{work:[(n===1?`1 part = ${k}`:`${n} parts = ${n*k}, so 1 part = ${n*k} ÷ ${n} = ${k}`),`The whole is ${d} parts: ${k} × ${d} = ${A}`]}); },
    ()=>{ const d=R.pick([4,5,6,8,10]); let n; do{ n=R.int(1,d-1); }while(gcd(n,d)>1); const k=R.int(2,12), A=d*k, B=n*k; return num(`What fraction of ${A} is ${B}? Give your answer in its simplest form.`,B,A,{noDec:true,simplest:true,
      work:[`${F(B,A)}`,`${F(B,A)} = ${F(n,d)} (divide top and bottom by ${k})`]}); },
    ()=>{ const [n,d]=cop([3,4,5,6]), k=R.int(4,8), A=d*k; return num(`There are ${A} students in a year group. ${F(n,d)} of them walk to school. How many students do <b>not</b> walk to school?`,A-n*k,1,{
      work:[`Walk: ${A} ÷ ${d} × ${n} = ${n*k}`,`Do not walk: ${A} − ${n*k} = ${A-n*k}`]}); }
  ];

  const pctAmt=()=>{ for(;;){ const A=R.pick([20,40,60,80,120,150,160,200,240,250,300,360,400,450,500]), p=R.pick([5,10,15,20,25,30,35,40,45,50,60,75]); if(A*p%100===0) return [A,p]; } };
  const percents=[
    ()=>{ const [A,p]=pctAmt(), x=A*p/100; return num(`Increase ${A} by ${p}%.`,A+x,1,{work:[`${p}% of ${A} = ${A} × ${dec(p/100)} = ${x}`,`${A} + ${x} = ${A+x}`,`(Or in one step: ${A} × ${dec(1+p/100)} = ${A+x})`]}); },
    ()=>{ const [A,p]=pctAmt(), x=A*p/100; return num(`Decrease ${A} by ${p}%.`,A-x,1,{work:[`${p}% of ${A} = ${A} × ${dec(p/100)} = ${x}`,`${A} − ${x} = ${A-x}`,`(Or in one step: ${A} × ${dec(1-p/100)} = ${A-x})`]}); },
    ()=>{ const [A,p]=pctAmt(), x=A*p/100; return num(`A bike costs £${A}. In a sale the price is reduced by ${p}%.<br>What is the sale price, in pounds?`,A-x,1,{show:`£${A-x}`,work:[`${p}% of £${A} = £${x}`,`£${A} − £${x} = £${A-x}`]}); },
    ()=>{ const [A,p]=pctAmt(), x=A*p/100; return num(`Last year a club had ${A} members. This year it has ${p}% more.<br>How many members does it have this year?`,A+x,1,{work:[`${p}% of ${A} = ${x}`,`${A} + ${x} = ${A+x}`]}); },
    ()=>{ const up=Math.random()<.5, p=R.pick([2,3,5,7,8,12,15,18,20,25,30,35,40,45,60]); const mlt=up?100+p:100-p; return num(`What single number do you multiply by to ${up?'increase':'decrease'} an amount by ${p}%?`,mlt,100,{show:dec(mlt/100),
      work:[`${up?'Increase':'Decrease'}: 100% ${up?'+':'−'} ${p}% = ${mlt}%`,`${mlt}% = ${dec(mlt/100)}`]}); },
    ()=>{ for(;;){ const A=R.pick([20,40,50,80,120,200,250,400]), p=R.pick([5,10,15,20,25,30,40,50,75]), up=Math.random()<.5, B=up?A*(100+p)/100:A*(100-p)/100; if(!Number.isInteger(B)) continue;
      return num(`A price changes from £${A} to £${B}.<br>What is the percentage ${up?'increase':'decrease'}?`,p,1,{show:`${p}%`,
        work:[`Change: £${Math.max(A,B)} − £${Math.min(A,B)} = £${Math.abs(B-A)}`,'Percentage change = change ÷ original amount × 100',`${Math.abs(B-A)} ÷ ${A} × 100 = ${p}%`]}); } },
    ()=>{ for(;;){ const up=Math.random()<.5, A=R.pick([20,40,60,80,120,160,200,240,300,400]), p=up?R.pick([10,20,25,50]):R.pick([10,20,25,40,50]), k=up?100+p:100-p, B=A*k/100; if(!Number.isInteger(B)) continue;
      return num(up?`After a ${p}% increase, a price is £${B}.<br>What was the original price, in pounds?`:`In a sale, a price is reduced by ${p}%. The sale price is £${B}.<br>What was the original price, in pounds?`,A,1,{show:`£${A}`,
        work:[`The ${up?'new':'sale'} price is 100% ${up?'+':'−'} ${p}% = ${k}% of the original.`,`1% = £${B} ÷ ${k} = £${(A/100).toFixed(2)}`,`100% = £${(A/100).toFixed(2)} × 100 = £${A}`,`(Check: ${A} × ${dec(k/100)} = ${B})`]}); } }
  ];

  const fdp=[
    ()=>{ const [n,d]=cop([2,4,5,8,20,25]); return num(`Write ${F(n,d)} as a decimal.`,n,d,{show:dec(n/d),decOnly:true,work:[`${F(n,d)} = ${n} ÷ ${d} = ${dec(n/d)}`]}); },
    ()=>{ const p=R.pick([3,7,9,12,15,35,45,60,72,85,120,150]); return num(`Write ${p}% as a decimal.`,p,100,{show:dec(p/100),decOnly:true,work:[`Per cent means out of 100: ${p} ÷ 100 = ${dec(p/100)}`]}); },
    ()=>{ const x=R.pick([0.4,0.07,0.65,0.125,0.9,0.03,1.2,0.35,0.08,0.5]); return num(`Write ${dec(x)} as a percentage.`,Math.round(x*1000),10,{show:`${dec(x*100)}%`,work:[`Multiply by 100: ${dec(x)} × 100 = ${dec(x*100)}%`]}); },
    ()=>{ const [n,d]=cop([4,5,10,20,25,50]); return num(`Write ${F(n,d)} as a percentage.`,100*n,d,{show:`${dec(100*n/d)}%`,work:[`${F(n,d)} = ${F(n*100/d,100)} (make the denominator 100)`,`= ${dec(100*n/d)}%`]}); },
    ()=>{ const p=R.pick([5,15,24,35,45,48,55,64,75,84,96]); const [a,b]=red(p,100); return num(`Write ${p}% as a fraction in its simplest form.`,p,100,{noDec:true,simplest:true,show:F(a,b),
      work:[`${p}% = ${F(p,100)}`,`${F(p,100)} = ${F(a,b)} (divide top and bottom by ${100/b})`]}); },
    ()=>{ const x=R.pick([0.6,0.25,0.36,0.15,0.08,0.45,0.125,0.72,0.04]); const k=String(x).split('.')[1].length, D=Math.pow(10,k), N=Math.round(x*D); const [a,b]=red(N,D);
      return num(`Write ${dec(x)} as a fraction in its simplest form.`,N,D,{noDec:true,simplest:true,show:F(a,b),work:[`${dec(x)} = ${F(N,D)}`,`${F(N,D)} = ${F(a,b)}`]}); },
    ()=>{ for(;;){ const f=cop([4,5,8,10,20]), dv=R.pick([0.3,0.45,0.6,0.72,0.15,0.85,0.38,0.55]), p=R.pick([35,42,58,64,27,81,12]); const vals=[f[0]/f[1],dv,p/100];
        if(new Set(vals.map(v=>v.toFixed(4))).size<3) continue; const big=Math.random()<.5; const target=big?Math.max(...vals):Math.min(...vals); const i=vals.indexOf(target);
        return choice(`Which is the ${big?'largest':'smallest'}?`,[F(...f),dec(dv),p+'%'],i,{work:[`Change them all to decimals: ${F(...f)} = ${dec(f[0]/f[1])}, ${dec(dv)}, ${p}% = ${dec(p/100)}`,`The ${big?'largest':'smallest'} is ${[F(...f),dec(dv),p+'%'][i]}.`]}); } }
  ];

  /* ================= Probability ================= */
  const tree=(e1,e2,p,q,showQ)=>{ // p, q: labels for first event probabilities on the first-stage branches; same on each second stage
    const L=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="t-br"/>`, T=(x,y,t,c='t-p')=>`<text x="${x}" y="${y}" class="${c}">${t}</text>`;
    const y=[40,100,160,220]; let s='';
    s+=L(20,130,130,70)+L(20,130,130,190)+T(62,88,p)+T(62,186,q);
    s+=T(136,75,e1,'t-e')+T(136,195,e2,'t-e');
    [[70,y[0],y[1]],[190,y[2],y[3]]].forEach(([yy,a,b])=>{ s+=L(190,yy,290,a)+L(190,yy,290,b)+T(226,(yy+a)/2-6,p)+T(226,(yy+b)/2+16,showQ?q:'?')+T(296,a+5,e1,'t-e')+T(296,b+5,e2,'t-e'); });
    return `<svg class="qfig tree" viewBox="0 0 380 250">${s}</svg>`; };
  const pv=[0.1,0.2,0.3,0.4,0.6,0.7,0.8,0.9];
  const trees=[
    ()=>{ const p=R.pick(pv), q=+dec(1-p); return num(`The probability that it rains on any day is ${p}. The tree diagram shows two days.<br>What is the probability that it rains on <b>both</b> days?`,Math.round(p*p*100),100,{fig:tree('Rain','No rain',p,q,true),show:dec(p*p),
      work:['Multiply along the branches: Rain, then Rain.',`${p} × ${p} = ${dec(p*p)}`]}); },
    ()=>{ const p=R.pick(pv), q=+dec(1-p); return num(`The probability that it rains on any day is ${p}. The tree diagram shows two days.<br>What is the probability that it does <b>not</b> rain on either day?`,Math.round(q*q*100),100,{fig:tree('Rain','No rain',p,q,true),show:dec(q*q),
      work:[`P(no rain) = 1 − ${p} = ${q}`,`Multiply along the branches: ${q} × ${q} = ${dec(q*q)}`]}); },
    ()=>{ const p=R.pick(pv), q=+dec(1-p); return num(`The probability that it rains on any day is ${p}. The tree diagram shows two days.<br>What is the probability that it rains on <b>exactly one</b> of the two days?`,Math.round(2*p*q*100),100,{fig:tree('Rain','No rain',p,q,true),show:dec(2*p*q),
      work:['Two paths: Rain then No rain, or No rain then Rain.',`${p} × ${q} = ${dec(p*q)}  and  ${q} × ${p} = ${dec(p*q)}`,`Add the paths: ${dec(p*q)} + ${dec(p*q)} = ${dec(2*p*q)}`]}); },
    ()=>{ const p=R.pick([0.15,0.25,0.35,0.45,0.55,0.65,0.85,0.3,0.7]); return num(`On a tree diagram, one branch from a point has probability ${p}. There is only one other branch from the same point.<br>What is the probability on the other branch?`,Math.round((1-p)*100),100,{show:dec(1-p),
      work:['The branches from one point add up to 1.',`1 − ${p} = ${dec(1-p)}`]}); },
    ()=>{ const r=R.int(2,6), b=R.int(2,6), t=r+b; return num(`A bag has ${r} red and ${b} blue counters. A counter is taken at random, its colour noted, and it is <b>put back</b>. Then a second counter is taken.<br>What is the probability that both counters are red?`,r*r,t*t,{fig:tree('Red','Blue',r+'/'+t,b+'/'+t,true),
      show:FS(r*r,t*t),work:[`P(red) = ${F(r,t)} each time, because the counter is put back.`,`${F(r,t)} × ${F(r,t)} = ${F(r*r,t*t)}${gcd(r*r,t*t)>1?' = '+FS(r*r,t*t):''}`]}); },
    ()=>{ const r=R.int(2,6), b=R.int(2,6), t=r+b; return num(`A bag has ${r} red and ${b} blue counters. A counter is taken at random, its colour noted, and it is <b>put back</b>. Then a second counter is taken.<br>What is the probability of getting one red and one blue (in either order)?`,2*r*b,t*t,{fig:tree('Red','Blue',r+'/'+t,b+'/'+t,true),
      show:FS(2*r*b,t*t),work:['Two paths: Red then Blue, or Blue then Red.',`${F(r,t)} × ${F(b,t)} = ${F(r*b,t*t)}  and  ${F(b,t)} × ${F(r,t)} = ${F(r*b,t*t)}`,`Add: ${F(2*r*b,t*t)}${gcd(2*r*b,t*t)>1?' = '+FS(2*r*b,t*t):''}`]}); },
    ()=>num('A fair coin is flipped twice. What is the probability of getting two heads?',1,4,{fig:tree('H','T','1/2','1/2',true),work:[`Multiply along the branches: ${F(1,2)} × ${F(1,2)} = ${F(1,4)}`]})
  ];

  const ssTable=(A,B,op,hit)=>`<table class="ss"><tr><th>${op==='+'?'+':op==='×'?'×':'A, B'}</th>${B.map(b=>`<th>${b}</th>`).join('')}</tr>${A.map(a=>`<tr><th>${a}</th>${B.map(b=>{ const v=op==='+'?a+b:op==='×'?a*b:a+', '+b; return `<td class="${hit(v)?'hit':''}">${v}</td>`; }).join('')}</tr>`).join('')}</table>`;
  const rng=n=>Array.from({length:n},(_,i)=>i+1);
  const spinners=()=>{ const a=R.int(3,5), b=R.int(3,6); return [rng(a),rng(b)]; };
  const samples=[
    ()=>{ const [A,B]=spinners(); return num(`Two fair spinners have equal-sized sections. Spinner A has the numbers ${A.join(', ')}. Spinner B has the numbers ${B.join(', ')}. Both are spun.<br>How many different outcomes are there in the sample space?`,A.length*B.length,1,{
      work:[`${A.length} outcomes × ${B.length} outcomes = ${A.length*B.length}`,ssTable(A,B,'pair',()=>false)]}); },
    ()=>{ const [A,B]=spinners(); const sums=[]; A.forEach(a=>B.forEach(b=>sums.push(a+b))); const s=R.pick(sums), k=sums.filter(x=>x===s).length, n=sums.length;
      return num(`Two fair spinners have equal-sized sections. Spinner A has the numbers ${A.join(', ')}. Spinner B has the numbers ${B.join(', ')}. Both are spun and the scores are <b>added</b>.<br>What is the probability that the total is ${s}?`,k,n,{show:FS(k,n),
        work:[ssTable(A,B,'+',v=>v===s),`${k} of the ${n} totals are ${s}: P = ${F(k,n)}${gcd(k,n)>1?' = '+FS(k,n):''}`]}); },
    ()=>{ const [A,B]=spinners(); const sums=[]; A.forEach(a=>B.forEach(b=>sums.push(a+b))); const s=R.int(4,A.length+B.length-1), k=sums.filter(x=>x>s).length, n=sums.length;
      return num(`Two fair spinners have equal-sized sections. Spinner A has the numbers ${A.join(', ')}. Spinner B has the numbers ${B.join(', ')}. Both are spun and the scores are <b>added</b>.<br>What is the probability that the total is <b>more than</b> ${s}?`,k,n,{show:FS(k,n),
        work:[ssTable(A,B,'+',v=>v>s),`${k} of the ${n} totals are more than ${s}: P = ${F(k,n)}${gcd(k,n)>1?' = '+FS(k,n):''}`]}); },
    ()=>{ const A=rng(R.int(3,4)), B=rng(R.int(3,5)); const pr=[]; A.forEach(a=>B.forEach(b=>pr.push(a*b))); const k=pr.filter(x=>x%2===0).length, n=pr.length;
      return num(`Two fair spinners have equal-sized sections. Spinner A has the numbers ${A.join(', ')}. Spinner B has the numbers ${B.join(', ')}. Both are spun and the scores are <b>multiplied</b>.<br>What is the probability that the answer is an even number?`,k,n,{show:FS(k,n),
        work:[ssTable(A,B,'×',v=>v%2===0),`${k} of the ${n} answers are even: P = ${F(k,n)}${gcd(k,n)>1?' = '+FS(k,n):''}`]}); },
    ()=>{ const c=R.pick([2,3,4]); const k=6-c; return num(`A fair coin is flipped and a fair six-sided dice is rolled.<br>What is the probability of getting a head <b>and</b> a number greater than ${c}?`,k,12,{show:FS(k,12),
      work:['Sample space: H1 H2 H3 H4 H5 H6 T1 T2 T3 T4 T5 T6 (12 outcomes)',`Head and more than ${c}: ${rng(6).filter(x=>x>c).map(x=>'H'+x).join(', ')} (${k} outcomes)`,`P = ${F(k,12)}${gcd(k,12)>1?' = '+FS(k,12):''}`]}); }
  ];

  const experiments=[
    ()=>{ const n=R.pick([20,25,40,50]), k=R.int(3,n-3); return num(`A drawing pin is dropped ${n} times. It lands point up ${k} times.<br>What is the relative frequency of landing point up? (fraction or decimal)`,k,n,{show:`${F(k,n)} = ${dec(k/n)}`,
      work:['Relative frequency = number of times it happened ÷ number of trials',`${k} ÷ ${n} = ${F(k,n)} = ${dec(k/n)}`]}); },
    ()=>{ const n=R.pick([20,25,40,50]), k=R.int(2,n/2), N=n*R.pick([5,10,20]); return num(`A spinner is spun ${n} times. It lands on red ${k} times.<br>Estimate how many times it will land on red in ${N} spins.`,k*N/n,1,{
      work:[`Relative frequency of red = ${F(k,n)}`,`${F(k,n)} × ${N} = ${k*N/n}`]}); },
    ()=>{ const N=6*R.int(5,50); return num(`A fair six-sided dice is rolled ${N} times. How many times would you expect to roll a 6?`,N/6,1,{work:[`P(6) = ${F(1,6)}`,`Expected number = ${F(1,6)} × ${N} = ${N/6}`]}); },
    ()=>{ const p=R.pick([0.1,0.15,0.2,0.25,0.3,0.4,0.35,0.05]), N=R.pick([100,200,300,400,500,60,80]); if(!Number.isInteger(+dec(p*N))) return experiments[2](); return num(`The probability that a spinner lands on blue is ${p}. It is spun ${N} times.<br>How many times would you expect it to land on blue?`,Math.round(p*N),1,{
      work:['Expected number = probability × number of trials',`${p} × ${N} = ${dec(p*N)}`]}); },
    ()=>{ const a=R.pick([10,20,25]), b=R.pick([200,300,500]); return choice(`Amy rolls a dice ${a} times to estimate the probability of a 6. Ben rolls the same dice ${b} times.<br>Whose estimate is more reliable?`,[`Ben`,`Amy`,'They are equally reliable'],0,{
      work:['More trials give a more reliable estimate of the probability.',`Ben did ${b} trials, Amy only ${a}.`]}); },
    ()=>{ const c=[R.int(5,15),R.int(5,15),R.int(5,15)], n=c[0]+c[1]+c[2]; const col=R.int(0,2), names3=['Red','Green','Yellow'];
      return num(`A spinner is spun. The results are: Red ${c[0]}, Green ${c[1]}, Yellow ${c[2]}.<br>What is the relative frequency of ${names3[col].toLowerCase()}? Give your answer as a fraction.`,c[col],n,{noDec:true,show:F(...red(c[col],n)),
        work:[`Total spins: ${c.join(' + ')} = ${n}`,`Relative frequency = ${c[col]} ÷ ${n} = ${F(c[col],n)}${gcd(c[col],n)>1?' = '+FS(c[col],n):''}`]}); }
  ];

  /* ================= Expressions, equations and formulae ================= */
  const nz=(a,b)=>{ let x; do{ x=R.int(a,b); }while(!x); return x; };
  const pmul=(p,q)=>{ const o={}; for(const i in p) for(const j in q){ const k=+i+(+j); o[k]=(o[k]||0)+p[i]*q[j]; } return o; };
  const padd=(p,q)=>{ const o=Object.assign({},p); for(const k in q) o[k]=(o[k]||0)+q[k]; return o; };
  const brk=(a,b,v)=>`(${pshow({1:a,0:b},v)})`;
  const expands=[
    ()=>{ const k=R.int(2,9), a=R.int(1,7), b=nz(-9,9), v=R.pick(['x','a','y']); const e={1:k*a,0:k*b}; return poly(`Expand ${k}${brk(a,b,v)}`,e,v,{noBr:true,
      work:[`Multiply each term inside by ${k}:`,`${k} × ${T(a,v)} = ${T(k*a,v)},  ${k} × ${br(b)} = ${m(k*b)}`,`= ${pshow(e,v)}`]}); },
    ()=>{ const k=-R.int(2,6), a=R.int(1,5), b=nz(-8,8), v='x'; const e={1:k*a,0:k*b}; return poly(`Expand ${m(k)}${brk(a,b,v)}`,e,v,{noBr:true,
      work:[`Multiply each term inside by ${m(k)}:`,`${m(k)} × ${T(a,v)} = ${T(k*a,v)},  ${m(k)} × ${br(b)} = ${m(k*b)}`,`= ${pshow(e,v)}`]}); },
    ()=>{ const a=nz(-9,9), v=R.pick(['x','y']); const e={2:1,1:a}; return poly(`Expand ${X(v)}${brk(1,a,v)}`,e,v,{noBr:true,
      work:[`${X(v)} × ${X(v)} = ${X(v)}<sup>2</sup>,  ${X(v)} × ${br(a)} = ${T(a,v)}`,`= ${pshow(e,v)}`]}); },
    ()=>{ const k=R.int(2,6), a=R.int(1,5), b=nz(-6,6), mm=R.pick([2,3,4,5,-2,-3]), c=R.int(1,4), d=nz(-6,6), v='x';
      const e1={1:k*a,0:k*b}, e2={1:mm*c,0:mm*d}, e=padd(e1,e2); if(!e[1]) return expands[3]();
      return poly(`Expand and simplify ${k}${brk(a,b,v)} ${mm<0?'−':'+'} ${Math.abs(mm)}${brk(c,d,v)}`,e,v,{noBr:true,
        work:[`${k}${brk(a,b,v)} = ${pshow(e1,v)}`,`${mm<0?'−':'+'}${Math.abs(mm)}${brk(c,d,v)} = ${pshow(e2,v).replace(/^(?!−)/,'+ ').replace(/^−/,'− ')}`,`Collect like terms: ${pshow(e,v)}`]}); },
    ()=>{ const g=R.int(2,9), [p,q]=(()=>{ for(;;){ const p=R.int(1,7), q=nz(-9,9); if(gcd(p,q)===1) return [p,q]; } })(), v=R.pick(['x','a']);
      return {kind:'fact',text:`Factorise fully: ${pshow({1:g*p,0:g*q},v)}`,v,outer:{0:g},inner:{1:p,0:q},show:`${g}${brk(p,q,v)}`,
        work:[`The highest common factor of ${g*p} and ${Math.abs(g*q)} is ${g}.`,`${pshow({1:g*p,0:g*q},v)} = ${g}${brk(p,q,v)}`,`Check: ${g} × ${T(p,v)} = ${T(g*p,v)} and ${g} × ${br(q)} = ${m(g*q)}`]}; },
    ()=>{ const a=nz(-9,9), v=R.pick(['x','y']); return {kind:'fact',text:`Factorise: ${pshow({2:1,1:a},v)}`,v,outer:{1:1},inner:{1:1,0:a},show:`${X(v)}${brk(1,a,v)}`,
      work:[`Both terms have a factor of ${X(v)}.`,`${pshow({2:1,1:a},v)} = ${X(v)}${brk(1,a,v)}`]}; },
    ()=>{ const g=R.int(2,5), [p,q]=(()=>{ for(;;){ const p=R.int(1,5), q=nz(-7,7); if(gcd(p,q)===1) return [p,q]; } })(), v='x';
      return {kind:'fact',text:`Factorise fully: ${pshow({2:g*p,1:g*q},v)}`,v,outer:{1:g},inner:{1:p,0:q},show:`${g}${X(v)}${brk(p,q,v)}`,
        work:[`The numbers have a common factor of ${g}, and both terms contain ${X(v)}.`,`So take out ${g}${X(v)}: ${pshow({2:g*p,1:g*q},v)} = ${g}${X(v)}${brk(p,q,v)}`]}; }
  ];

  const eqs=[
    ()=>{ const a=R.int(2,9), x=nz(-10,12), b=nz(-15,15), c=a*x+b; return num(`Solve ${pshow({1:a,0:b},'x')} = ${m(c)}`,x,1,{show:`<i>x</i> = ${m(x)}`,
      work:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: ${T(a,'x')} = ${m(c-b)}`,`Divide both sides by ${a}: <i>x</i> = ${m(x)}`]}); },
    ()=>{ const a=R.int(2,6), x=a*nz(-6,8), b=nz(-10,10), c=x/a+b; return num(`Solve <span class="fr"><i><i>x</i></i><i>${a}</i></span> ${b<0?'−':'+'} ${Math.abs(b)} = ${m(c)}`,x,1,{show:`<i>x</i> = ${m(x)}`,
      work:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: <span class="fr"><i><i>x</i></i><i>${a}</i></span> = ${m(c-b)}`,`Multiply both sides by ${a}: <i>x</i> = ${m(x)}`]}); },
    ()=>{ const a=R.int(2,8), x=nz(-8,10), b=nz(-9,9), c=a*(x+b); return num(`Solve ${a}${brk(1,b,'x')} = ${m(c)}`,x,1,{show:`<i>x</i> = ${m(x)}`,
      work:[`Divide both sides by ${a}: ${pshow({1:1,0:b},'x')} = ${m(c/a)}`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: <i>x</i> = ${m(x)}`,`(Or expand first: ${pshow({1:a,0:a*b},'x')} = ${m(c)})`]}); },
    ()=>{ let a,b,c,d,x; do{ a=R.int(2,9); c=R.int(1,8); x=nz(-8,10); b=nz(-12,12); d=(a-c)*x+b; }while(a===c||!d||Math.abs(d)>40);
      return num(`Solve ${pshow({1:a,0:b},'x')} = ${pshow({1:c,0:d},'x')}`,x,1,{show:`<i>x</i> = ${m(x)}`,
        work:a>c?[`Subtract ${T(c,'x')} from both sides: ${pshow({1:a-c,0:b},'x')} = ${m(d)}`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${T(a-c,'x')} = ${m(d-b)}`,a-c>1?`Divide by ${a-c}: <i>x</i> = ${m(x)}`:'']
               :[`Subtract ${T(a,'x')} from both sides: ${m(b)} = ${pshow({1:c-a,0:d},'x')}`,`${d>0?'Subtract':'Add'} ${Math.abs(d)}: ${m(b-d)} = ${T(c-a,'x')}`,c-a>1?`Divide by ${c-a}: <i>x</i> = ${m(x)}`:'']}); },
    ()=>{ const a=R.int(2,5), x=R.int(2,9)*R.pick([1,-1]), b=nz(-9,9); return num(`Solve ${pshow({1:a,0:b},'x')} = ${m(a*x+b)}`,x,1,{show:`<i>x</i> = ${m(x)}`,
      work:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: ${T(a,'x')} = ${m(a*x)}`,`Divide both sides by ${a}: <i>x</i> = ${m(x)}`]}); }
  ];

  const mono=(text,c,k,v,work)=>({kind:'poly',mono:true,text,ans:{[k]:c},v,show:pshow({[k]:c},v),work});
  const furthers=[
    ()=>{ const a=R.int(2,8), b=R.int(2,8), v=R.pick(['x','y','a']); return mono(`Simplify ${X(v)}${'<sup>'+a+'</sup>'} × ${X(v)}<sup>${b}</sup>`,1,a+b,v,[`Add the powers: ${a} + ${b} = ${a+b}`,`= ${T(1,v,a+b)}`]); },
    ()=>{ const a=R.int(6,12), b=R.int(2,a-1), v=R.pick(['x','y','m']); return mono(`Simplify ${X(v)}<sup>${a}</sup> ÷ ${X(v)}<sup>${b}</sup>`,1,a-b,v,[`Subtract the powers: ${a} − ${b} = ${a-b}`,`= ${T(1,v,a-b)}`]); },
    ()=>{ const a=R.int(2,6), b=R.int(2,5), v=R.pick(['x','y']); return mono(`Simplify (${X(v)}<sup>${a}</sup>)<sup>${b}</sup>`,1,a*b,v,[`Multiply the powers: ${a} × ${b} = ${a*b}`,`= ${T(1,v,a*b)}`]); },
    ()=>{ const c=R.int(2,7), d=R.int(2,7), a=R.int(2,6), b=R.int(2,6), v='x'; return mono(`Simplify ${T(c,v,a)} × ${T(d,v,b)}`,c*d,a+b,v,[`Multiply the numbers: ${c} × ${d} = ${c*d}`,`Add the powers: ${a} + ${b} = ${a+b}`,`= ${T(c*d,v,a+b)}`]); },
    ()=>{ const d=R.int(2,6), q=R.int(2,8), b=R.int(2,5), a=b+R.int(1,6), v='x'; return mono(`Simplify <span class="fr"><i>${T(d*q,v,a)}</i><i>${T(d,v,b)}</i></span>`,q,a-b,v,[`Divide the numbers: ${d*q} ÷ ${d} = ${q}`,`Subtract the powers: ${a} − ${b} = ${a-b}`,`= ${T(q,v,a-b)}`]); },
    ()=>{ const c=R.int(2,5), a=R.int(2,5), n=c>3?2:R.int(2,3), v='y'; return mono(`Simplify (${T(c,v,a)})<sup>${n}</sup>`,Math.pow(c,n),a*n,v,[`The power applies to the number too: ${c}<sup>${n}</sup> = ${Math.pow(c,n)}`,`Multiply the powers: ${a} × ${n} = ${a*n}`,`= ${T(Math.pow(c,n),v,a*n)}`]); },
    ()=>{ const a=R.int(2,9), v=R.pick(['x','p']); return mono(`Simplify ${X(v)}<sup>${a}</sup> ÷ ${X(v)}<sup>${a}</sup>`,1,0,v,[`Subtract the powers: ${a} − ${a} = 0, so the answer is ${X(v)}<sup>0</sup>.`,'Anything (except 0) divided by itself is 1, so the answer is 1.']); }
  ];

  const recips=[
    ()=>{ const n=R.int(2,12); return num(`Write down the reciprocal of ${n}.`,1,n,{show:F(1,n),work:[`The reciprocal of ${n} is 1 ÷ ${n} = ${F(1,n)}`]}); },
    ()=>{ const [a,b]=cop([3,4,5,7,8,9,10]); return num(`Write down the reciprocal of ${F(a,b)}.`,b,a,{show:F(b,a),work:['Flip the fraction upside down.',`${F(a,b)} → ${F(b,a)}${a>1?' = '+MX(b,a):''}`]}); },
    ()=>{ const d=R.pick([2,3,4,5]); let w=R.int(1,3),n; do{ n=R.int(1,d-1); }while(gcd(n,d)>1); const top=w*d+n; return num(`Write down the reciprocal of ${w}${F(n,d)}.`,d,top,{show:F(d,top),
      work:[`Make it an improper fraction first: ${w}${F(n,d)} = ${F(top,d)}`,`Flip it: ${F(d,top)}`]}); },
    ()=>{ const x=R.pick([[0.5,2],[0.25,4],[0.2,5],[0.1,10],[0.125,8]]); return num(`What is the reciprocal of ${x[0]}?`,x[1],1,{work:[`${x[0]} = ${FS(Math.round(x[0]*1000),1000)}`,`Flip it: ${x[1]}`]}); },
    ()=>choice('A number is multiplied by its reciprocal. What is the answer always?',['1','0','The number itself','The number squared'],0,{work:[`For example ${F(2,3)} × ${F(3,2)} = 1 and 5 × ${F(1,5)} = 1.`]}),
    ()=>choice('Which number has <b>no</b> reciprocal?',['0','1','−1',F(1,2)],0,{work:['1 ÷ 0 cannot be worked out, so 0 has no reciprocal.']}),
    ()=>{ const [a,b]=cop([3,4,5,7,8,9]); return num(`Dividing by ${F(a,b)} is the same as multiplying by which number?`,b,a,{show:F(b,a),work:[`Multiply by the reciprocal: ${F(b,a)}`]}); }
  ];

  /* ================= topic list (exactly the teacher's list) ================= */
  const fr=(n,d)=>`<span class="fr"><i>${n}</i><i>${d}</i></span>`;
  TC.groups=[
    {name:'Numbers and sequences',code:'N',topics:[
      {id:'index-laws',name:'Index laws',gens:indexLaws,facts:[`a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup> (add the powers)`,`a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup> (subtract the powers)`,`(a<sup>m</sup>)<sup>n</sup> = a<sup>m×n</sup> (multiply the powers)`,`a<sup>0</sup> = 1`]},
      {id:'sequences',name:'Linear and quadratic sequences',gens:seqs,facts:['Linear: the difference is the same every time.','<i>n</i>th term of a linear sequence = difference × <i>n</i>, then adjust to get the first term. Example: 5, 8, 11 → 3<i>n</i> + 2','Quadratic: the <b>second</b> differences are the same. Example: 2, 5, 10, 17 → differences 3, 5, 7 → second differences 2']},
      {id:'negatives',name:'Negative numbers',gens:negs,facts:['Subtracting a negative is the same as adding: 3 − (−5) = 8','× and ÷: same signs give a positive, different signs give a negative.','(−4)<sup>2</sup> = 16']},
      {id:'hcf-lcm',name:'HCF and LCM',gens:hcfs,facts:['HCF: the highest number that divides into both.','LCM: the lowest number that both divide into.','"Together again" problems use the LCM. "Biggest equal groups" problems use the HCF.']}
    ]},
    {name:'Angles and bisectors',code:'A',topics:[
      {id:'polygons',name:'Angles in polygons',gens:polys,facts:['Sum of interior angles = (<i>n</i> − 2) × 180°','Exterior angles of any polygon add up to 360°.','Regular polygon: exterior angle = 360° ÷ <i>n</i>, interior angle = 180° − exterior angle.']},
      {id:'constructions',name:'Constructions',gens:cons,facts:['Perpendicular bisector of AB: crosses AB at 90° through its midpoint. Every point on it is the same distance from A and B.','Angle bisector: cuts an angle into two equal angles.','Keep the compass width the same for each pair of arcs, and leave your construction arcs showing.']},
      {id:'circles',name:'Circle properties',gens:circles,facts:['Diameter = 2 × radius','Chord: a line joining two points on the circle. Tangent: a line that touches the circle at one point.','Sector: between two radii and an arc. Segment: between a chord and an arc.']}
    ]},
    {name:'Fractions, decimals and percentages',code:'F',topics:[
      {id:'ordering',name:'Ordering fractions',gens:ordering,facts:['Change them to the same denominator, then compare the numerators.',`Example: ${fr(2,3)} and ${fr(3,4)} → ${fr(8,12)} and ${fr(9,12)}, so ${fr(3,4)} is bigger.`]},
      {id:'four-ops',name:'Add, subtract, multiply and divide fractions',gens:fourOps,facts:['+ and −: same denominator first, then add or subtract the numerators.','×: multiply the tops, multiply the bottoms.','÷: keep, change, flip. Simplify at the end.']},
      {id:'amounts',name:'Fractions of amounts',gens:amounts,facts:[`${fr(3,5)} of 40: divide by the bottom (40 ÷ 5 = 8), multiply by the top (8 × 3 = 24).`,`If ${fr(3,4)} of a number is 21, then ${fr(1,4)} is 7 and the whole is 28.`]},
      {id:'percent-change',name:'Percentage increase and decrease',gens:percents,facts:['Find the percentage, then add it (increase) or take it away (decrease).','Or use a multiplier: +15% → × 1.15, −15% → × 0.85']},
      {id:'fdp',name:'Converting fractions, decimals and percentages',gens:fdp,facts:['Fraction → decimal: top ÷ bottom.','Decimal → percentage: × 100. Percentage → decimal: ÷ 100.',`Percentage → fraction: put it over 100 and simplify: 45% = ${fr(45,100)} = ${fr(9,20)}`]}
    ]},
    {name:'Probability',code:'P',topics:[
      {id:'trees',name:'Tree diagrams',gens:trees,facts:['The branches from one point add up to 1.','Multiply <b>along</b> the branches for one path.','Add the answers when more than one path fits.']},
      {id:'sample-space',name:'Sample space diagrams',gens:samples,facts:['List every outcome in a grid.','Probability = number of outcomes you want ÷ total number of outcomes.']},
      {id:'experimental',name:'Experimental probability',gens:experiments,facts:['Relative frequency = number of times it happened ÷ number of trials.','Expected number = probability × number of trials.','More trials give a more reliable estimate.']}
    ]},
    {name:'Expressions, equations and formulae',code:'E',topics:[
      {id:'brackets',name:'Expanding and factorising brackets',gens:expands,facts:['Expand: multiply every term inside by the term outside: 3(2<i>x</i> − 5) = 6<i>x</i> − 15','Factorise: take out the highest common factor: 6<i>x</i> + 15 = 3(2<i>x</i> + 5)','Check a factorisation by expanding it again.']},
      {id:'equations',name:'Solving equations',gens:eqs,facts:['Do the same to both sides.','Undo in reverse order: + and − first, then × and ÷.','Unknowns on both sides: take away the smaller <i>x</i> term from both sides first.']},
      {id:'further-indices',name:'Further indices',gens:furthers,facts:['3<i>x</i><sup>2</sup> × 4<i>x</i><sup>5</sup> = 12<i>x</i><sup>7</sup> (multiply numbers, add powers)','12<i>x</i><sup>7</sup> ÷ 4<i>x</i><sup>3</sup> = 3<i>x</i><sup>4</sup> (divide numbers, subtract powers)','(2<i>x</i><sup>3</sup>)<sup>2</sup> = 4<i>x</i><sup>6</sup> (the power applies to the number too)']},
      {id:'reciprocal',name:'Reciprocal',gens:recips,facts:[`The reciprocal of 5 is ${fr(1,5)}. The reciprocal of ${fr(2,3)} is ${fr(3,2)}.`,'A number × its reciprocal = 1.','0 has no reciprocal.']}
    ]}
  ];
  TC.util={gcd,red,F,pshow,pmul};
})();
