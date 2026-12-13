/* ===== Auto-marking rules for the written "Apply it" questions (Chemical energy) =====
   MARKS[lesson][question] = one rule per marking point, in the same order as the points.
   A rule is a list of groups; the point is awarded if EVERY group has at least one of its words in the answer.
   Words match the start of a word, so 'endotherm' matches endothermic.
   {all, also, reject}: 'also' adds a relation test; any 'reject' match (wrong or reversed claim) loses the point. */
(function(){
const ENDO=['endotherm','takes in','take in','taken in','absorb'];
const EXO=['exotherm','gives out','give out','given out','releas'];
const FROM=['from the','from your','out of the','away from','leaves','lose','loses','losing','lost','taken from','takes energy','takes heat','takes the heat','takes the energy','absorb','moves out','to the pack','into the pack','to the cold pack','into the mixture'];
const TO=['to the','into the','to your','warms','heats','gives','transfer'];
const DOWN=['decreas','down','drop','fall','lower','cool','colder','cold','chill','reduc','less'];
const UP=['increas','rise','rose','goes up','hotter','warmer','higher','heat up','heats up'];
const has=(part,words,hit)=>words.some(word=>hit(part,word));
const anyPart=(parts,re)=>parts.some(p=>re.test(p));
// A positive (not negated) word anywhere, e.g. 'exothermic' in an answer that also says endothermic.
const claims=(parts,words,hit)=>parts.some(p=>has(p,words,hit));

/* ---- bonds: who takes in / gives out, and which is bigger ---- */
// Up to five ordinary words between a bond verb and its energy verb; stops at than/and/so, negations, numbers and the other bond verb.
const GAP='(?: (?!and (?!(?:oxygen|water|chlorine|fluorine|hydrogen|nitrogen|carbon)\\b))(?!(?:than|so|but|because|less|more|whereas|while|then|therefore|not|never|doesn|don|isn|break\\w*|broken|mak\\w*|made|form\\w*)\\b)[a-z]+){0,7}';
const BREAK_OUT=new RegExp('\\b(?:break\\w*|broken)'+GAP+' (?:gives?|giving|given|gave|releas\\w*|exotherm\\w*)\\b|\\b(?:releas\\w*|gives? out|given out) (?:when|by|in) (?:breaking|bonds? break)');
const MAKE_IN=new RegExp('\\b(?:mak\\w*|made|form\\w*)'+GAP+' (?:takes?|taking|taken|took|needs?|needed|requir\\w*|absorb\\w*|uses?|endotherm\\w*)\\b|\\b(?:taken in|takes? in|needed|required) (?:when|by|in|for|to) (?:making|make|forming)\\b');
const RIGHT_CMP=[
  /\bmore (?:energy )?(?:is )?(?:given out|gives? out|releas\w*)\b.*\bthan\b/,
  /\b(?:less|smaller|lower) (?:energy )?(?:is )?(?:needed|required|taken in|takes? in|used)\b.*\bthan\b/,
  /\b(?:mak|form)\w*(?: (?!than\b)[a-z0-9]+){0,4} (?:more|greater|bigger|larger|higher)(?: energy)? than\b/,
  /\bbreak\w*(?: (?!than\b)[a-z0-9]+){0,4} (?:less|smaller|lower)(?: energy)? than\b/
];
const WRONG_CMP=[
  /\b(?:less|smaller|lower) (?:energy )?(?:is )?(?:given out|gives? out|releas\w*)\b.*\bthan\b/,
  /\bmore (?:energy )?(?:is )?(?:needed|required|taken in|takes? in|used)\b.*\bthan\b/,
  /\b(?:mak|form)\w*(?: (?!than\b)[a-z0-9]+){0,4} (?:less|smaller|lower)(?: energy)? than\b/,
  /\bbreak\w*(?: (?!than\b)[a-z0-9]+){0,4} (?:more|greater|bigger|larger|higher)(?: energy)? than\b/
];
const wrongEnergyComparison=parts=>parts.some(p=>WRONG_CMP.some(re=>re.test(p)));
const rightEnergyComparison=parts=>parts.some(p=>RIGHT_CMP.some(re=>re.test(p)));
const bondClauses=answer=>String(answer).toLowerCase().split(/[.,;\n]|\b(?:whereas|while|than)\b|\band\s+(?=(?:the\s+)?(?:break\w*|mak\w*|form\w*|energy\s+(?:released|needed|required))\b)|\band\s+(?=\d+\s*(?:kj\S*\s*)?(?:to|for)\s+(?:break|mak|form))/).map(part=>part.replace(/[^a-z0-9]+/g,' ').trim()).filter(Boolean).map(p=>' '+p+' ');
const bondNumber=(answer,number,role,hit)=>bondClauses(answer).some(part=>hit(part,number)&&has(part,role==='break'?['break','broken']:['make','making','made','form'],hit));
const makeCalcOk=(answer,unit,n,total)=>new RegExp(`\\b(?:${n}\\s*[×x*]\\s*${unit}|${unit}\\s*[×x*]\\s*${n}|${unit}\\s*\\+\\s*${unit})\\s*=\\s*${total}(?!\\.?\\d)`,'i').test(String(answer));
const badMakeCalc=(answer,unit,n,total)=>{
  const s=String(answer);
  for(const r of s.matchAll(new RegExp(`\\b(?:${n}\\s*[×x*]\\s*${unit}|${unit}\\s*[×x*]\\s*${n}|${unit}\\s*\\+\\s*${unit})\\s*=\\s*([+−-]?\\d+(?:\\.\\d+)?)`,'gi'))){
    if(Number(r[1].replace('−','-'))!==total) return true;
  }
  return false;
};
const badBreakCalc=(answer,a,b,total)=>{
  const s=String(answer);
  for(const r of s.matchAll(new RegExp(`\\b(?:${a}\\s*\\+\\s*${b}|${b}\\s*\\+\\s*${a})\\s*=\\s*([+−-]?\\d+(?:\\.\\d+)?)`,'gi'))){
    if(Number(r[1].replace('−','-'))!==total) return true;
  }
  return false;
};
const toKj=(val,unit='')=>/^\s*j(?:\b|\/|\s*mol)/i.test(unit)?val/1000:val;
const UNIT_RE_B='\\s*(k?j(?:\\s*(?:\\/\\s*mol|mol\\s*[⁻-]?\\s*1))?)?';
const badBondOverall=(answer,breakVal,makeVal)=>{
  const s=String(answer).replace(/(\d),(\d{3})\b/g,'$1$2'), expected=breakVal-makeVal, absExp=Math.abs(expected);
  // 1. Explicit break - make = result must match signed expected value (with J -> kJ conversion)
  for(const r of s.matchAll(new RegExp(`\\b${breakVal}\\s*[-−]\\s*${makeVal}\\s*=\\s*([+−-]?\\d+(?:\\.\\d+)?)${UNIT_RE_B}`,'gi'))){
    const val=toKj(Number(r[1].replace('−','-')),r[2]||'');
    if(val!==expected||(expected<0&&!/^[-−]/.test(r[1]))) return true;
  }
  // 2. Explicit make - break = result (magnitude of release/absorption) must match absExp
  for(const r of s.matchAll(new RegExp(`\\b${makeVal}\\s*[-−]\\s*${breakVal}\\s*=\\s*([+−-]?\\d+(?:\\.\\d+)?)${UNIT_RE_B}`,'gi'))){
    const val=toKj(Math.abs(Number(r[1].replace('−','-'))),r[2]||'');
    if(val!==absExp) return true;
  }
  // 3. Explicit overall/net/energy change statement must match signed expected value (with J -> kJ conversion)
  for(const r of s.matchAll(new RegExp(`(?:\\b(?:overall|net)\\s+(?:energy\\s+)?change|\\benergy\\s+change(?:\\s+overall)?|\\bΔ\\s*h|\\bdelta\\s*h)\\s*(?:is|was|of|=|:)?\\s*([+−-]?\\d+(?:\\.\\d+)?)${UNIT_RE_B}(.{0,28})`,'gi'))){
    const rawVal=r[1], unit=r[2]||'', tail=r[3]||'', val=toKj(Number(rawVal.replace('−','-')),unit);
    if(/^\s*[-−+]\s*\d/.test(tail)) continue;
    const unsignedRelease=expected<0&&!/^[+−-]/.test(rawVal)&&val===absExp&&/\b(?:releas\w*|given out|gives? out|exotherm\w*)\b/i.test(tail);
    if(!unsignedRelease&&val!==expected) return true;
  }
  // 4. Explicit overall released / absorbed numeric claim (active and passive)
  for(const r of s.matchAll(new RegExp(`\\b(?:overall|net)\\b.{0,25}\\b(?:releas\\w*|gives? out|given out)\\s+([+−-]?\\d+(?:\\.\\d+)?)${UNIT_RE_B}|\\b(?:releas\\w*|gives? out|given out)\\s+([+−-]?\\d+(?:\\.\\d+)?)${UNIT_RE_B}\\s*(?:of\\s+energy\\s+)?overall\\b`,'gi'))){
    const rawVal=r[1]||r[3], unit=r[2]||r[4]||'', val=toKj(Number(rawVal.replace('−','-')),unit);
    if(expected<0&&(val!==absExp||/^[+−-]/.test(rawVal))) return true;
    if(expected>0) return true;
  }
  if(expected<0&&/\b(?:overall|net)\b.{0,35}\b(?:takes? in|taken in|absorb(?:s|ed|ing)?)\b|\b(?:takes? in|taken in|absorb(?:s|ed|ing)?)\b.{0,25}\b(?:overall|net)\b/i.test(s)) return true;
  // 5. Any explicitly signed kJ or J value must be a physically valid signed quantity (+breakVal, -makeVal, or expected in kJ)
  const validSigned=new Set([breakVal,-makeVal,expected]);
  for(const r of s.matchAll(/([+−-])\s*(\d+(?:\.\d+)?)\s*(k?j(?:\s*(?:\/\s*mol|mol\s*[⁻-]?\s*1))?)\b/gi)){
    const val=toKj(Number((r[1]==='−'?'-':r[1])+r[2]),r[3]);
    if(!validSigned.has(val)) return true;
  }
  return false;
};
const swappedBonds=(answer,parts)=>anyPart(parts,BREAK_OUT)||anyPart(parts,MAKE_IN);
const wrongRelation=(parts,small,large,answer='')=>new RegExp('\\b'+small+'\\s+(?:is\\s+)?(?:greater|bigger|higher|more|larger)\\s+than\\s+'+large+'\\b|\\b'+large+'\\s+(?:is\\s+)?(?:less|smaller|lower)\\s+than\\s+'+small+'\\b').test(parts.join(' '))||new RegExp('\\b'+small+'\\s*>\\s*'+large+'\\b|\\b'+large+'\\s*<\\s*'+small+'\\b').test(answer)||wrongEnergyComparison(parts);
const relation=(parts,small,large,hit,answer='')=>{
  if(wrongRelation(parts,small,large,answer)) return false;
  const right=new RegExp('\\b'+small+'\\s+(?:is\\s+)?(?:less|smaller|lower)\\s+than\\s+'+large+'\\b|\\b'+large+'\\s+(?:is\\s+)?(?:greater|bigger|higher|more|larger)\\s+than\\s+'+small+'\\b');
  return right.test(parts.join(' '))||new RegExp('\\b'+small+'\\s*<\\s*'+large+'\\b|\\b'+large+'\\s*>\\s*'+small+'\\b').test(answer)||rightEnergyComparison(parts);
};
// Conclusion: exothermic / energy given out overall, with no endothermic claim and no reversed comparison.
const bondConclusion=(small,large)=>({all:[['exotherm','overall energy','energy given out overall','given out overall','gives out energy overall']],
  reject:[(a,parts,hit)=>claims(parts,['endotherm'],hit),(a,parts)=>wrongRelation(parts,small,large,a)]});

/* ---- open-choice model warmer / model cooler: generated from window.THERMO_MODELS ---- */
const getModels=()=>window.THERMO_MODELS||[];
const tokenOf=id=>'model_'+id.replace(/[^a-z0-9]+/g,'_');
const packText=answer=>{
  let out=String(answer);
  getModels().forEach(m=>{ out=out.replace(m.match,' '+tokenOf(m.id)+' '); });
  return out;
};
const MODEL_TOKEN=/\bmodel_[a-z0-9_]+\b/;
const substOf=t=>(t.match(MODEL_TOKEN)||[])[0]||null;
const USE='(?:the\\s+)?(?:model_[a-z0-9_]+|model\\s+warm|model\\s+cool|hand\\s*warm|cold\\s*pack|cool\\s*pack|warmer|cooler)';
const packClauses=answer=>{
  const out=[]; let last=null;
  packText(answer).split(/(?<!\d)\.|\.(?!\d)|[;!?\n]+/).forEach(sentence=>{
    const rawSegs=sentence.split(new RegExp(',\\s*(?=(?:and\\s+|but\\s+)?'+USE+')|\\b(?:and|but|whereas|while)\\s+(?='+USE+')','i'))
      .flatMap(s=>s.split(/(?=\bmodel_[a-z0-9_]+\b)/i));
    const merged=[]; let carry='';
    rawSegs.forEach(s=>{ if(!MODEL_TOKEN.test(s.toLowerCase())) carry+=' '+s; else { merged.push(carry+' '+s); carry=''; } });
    if(carry.trim()){ if(merged.length) merged[merged.length-1]+=' '+carry; else merged.push(carry); }
    merged.forEach(raw=>{
      if(!raw.trim()) return;
      const text=' '+raw.toLowerCase().replace(/[^a-z0-9_]+/g,' ')+' ';
      const s=substOf(text);
      if(s) last=s;
      out.push({text, raw:raw.toLowerCase(), sub:s||last});
    });
  });
  return out;
};
const LINK_V='(?:get|gets|got|getting|become|becomes|became|becoming|feel|feels|felt|grow|grows|grew|turn|turns|turned)';
const ADJ_LB=`(?<!\\b${LINK_V}\\s+(?:(?:much|a bit|even|slightly|any)\\s+)?)`;
const HOT=new RegExp(`\\b(?:model\\s+warmer|${ADJ_LB}warmer|(?:model\\s+)?warming\\s+(?:pack|product|change|choice))\\b|\\bhand\\s?warm\\w*`);
const COLD=new RegExp(`\\b(?:model\\s+cooler|${ADJ_LB}cooler|(?:model\\s+)?cooling\\s+(?:pack|product|change|choice))\\b|\\b(?:cold|ice|cool)\\s?packs?\\b`);
const ROLE_STRIP=new RegExp(`\\b(?:model\\s+warmer|model\\s+cooler|${ADJ_LB}warmer|${ADJ_LB}cooler|hand\\s?warm\\w*|(?:cold|ice|cool)\\s?packs?|model_[a-z0-9_]+)\\b`,'g');
const NEG_ASSIGN=/\b(?:not|never|avoid|don t|do not|shouldn t|should not|wouldn t|would not|cannot|can t)\s+(?:\w+\s+){0,4}(?:use|choose|pick|select|suit|good|for)\b/;
const UP_R=['increas','rise','rising','rose','risen','goes up','go up','went up','gets hot','get hot','hot','heats','heat up','heating up','warm','exotherm','gives out','give out','giving out','gives off','give off','releas','higher','biggest rise','largest rise'];
const DOWN_R=['decreas','down','drop','fall','fell','lower','cool','cold','chill','reduc','endotherm','takes in','take in','taken in','absorb','biggest fall','largest fall'];
const assignedTo=(answer,tok,use,hit)=>packClauses(answer).some(c=>{
  if(c.sub!==tok) return false;
  if(NEG_ASSIGN.test(c.text)) return false;
  const re=use==='warm'?HOT:COLD;
  const m=c.text.match(re);
  return !!(m&&hit(c.text,m[0]));
});
const NUM_U={zero:0,nought:0,nil:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19};
const NUM_T={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const TENS_RE='(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)';
const UNIT_RE='(?:one|two|three|four|five|six|seven|eight|nine)';
const TEEN_RE='(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)';
const HUNDRED_RE=new RegExp(`\\b(?:${UNIT_RE}\\s+)?hundred(?:(?:\\s+and\\s+|[\\s-]+)(?:${TENS_RE}(?:[\\s-]+${UNIT_RE})?|${TEEN_RE}|${UNIT_RE}))?\\b`,'gi');
const COMPOUND_RE=new RegExp(`\\b${TENS_RE}(?:[\\s-]+${UNIT_RE})?\\b`,'gi');
const SINGLE_NUM_RE=/\b(?:zero|nought|nil|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/gi;
const parseIntWords=phrase=>{
  let n=0;
  for(const w of phrase.toLowerCase().replace(/-/g,' ').split(/\s+/)){
    if(!w||w==='and') continue;
    if(w==='hundred') n=(n||1)*100;
    else if(w in NUM_T) n+=NUM_T[w];
    else if(w in NUM_U) n+=NUM_U[w];
  }
  return String(n);
};
const wordsToNums=str=>String(str)
  .replace(HUNDRED_RE,parseIntWords)
  .replace(COMPOUND_RE,parseIntWords)
  .replace(SINGLE_NUM_RE,w=>String(NUM_U[w.toLowerCase()]))
  .replace(/(?<=\b(?:by|to|from|of|plus|minus|negative|positive|point)\s+|[+−-]\s*)one\b/gi,'1')
  .replace(/\bone(?=\s+(?:degrees?(?:\s*c)?\b|°\s*c\b|point\b))/gi,'1')
  .replace(/(\d+)\s+point\s+(\d+(?:\s+\d+)*)/gi,(_,a,b)=>a+'.'+b.replace(/\s+/g,''))
  .replace(/\bpoint\s+(\d+(?:\s+\d+)*)/gi,(_,b)=>'0.'+b.replace(/\s+/g,''))
  .replace(/\b(?:minus|negative)\s+(\d+(?:\.\d+)?)\b/gi,'-$1')
  .replace(/\b(?:plus|positive)\s+(\d+(?:\.\d+)?)\b/gi,'+$1');
const NUM_UNIT='(?:\\s*(?:°?\\s*c\\b|degrees?(?:\\s*c)?\\b))?';
const NUM_VAL='[+−-]?\\d+(?:\\.\\d+)?';
const NUM_EXPR=`(?:(?:from\\s+)?${NUM_VAL}${NUM_UNIT}\\s*(?:to|then|→|->|–|-)\\s*${NUM_VAL}${NUM_UNIT}|(?:by|to|from)?\\s*${NUM_VAL}${NUM_UNIT})`;
const DISCLAIM_RE=new RegExp(`\\b(?:not|rather\\s+than|instead\\s+of)\\s+${NUM_EXPR}(?:(?:,\\s*|\\s+)(?:or|nor)\\s+${NUM_EXPR})*`,'gi');
const stripDisclaimedNums=s=>s.replace(DISCLAIM_RE,' ');
const NEG_VERB_W='(?:did not|didn[\' ]?t|does not|doesn[\' ]?t|do not|don[\' ]?t|will not|won[\' ]?t|would not|wouldn[\' ]?t|cannot|can[\' ]?t|never|is not|isn[\' ]?t|was not|wasn[\' ]?t|not)';
const NEG_UP=new RegExp(`\\b${NEG_VERB_W}\\s+(?:rise|rising|increase|increasing|warm(?:\\s+up)?|warming(?:\\s+up)?|heat(?:\\s+up)?|heating(?:\\s+up)?|go(?:ing)?\\s+up|give\\s+out|giving\\s+out|release\\w*|exotherm\\w*|${LINK_V}\\s+(?:(?:any|much|even)\\s+)?(?:hot|hotter|warm|warmer|higher))\\b|\\bno\\s+(?:temperature\\s+)?(?:rise|increase|warming|heating)\\b`,'i');
const NEG_DOWN=new RegExp(`\\b${NEG_VERB_W}\\s+(?:fall|falling|drop|dropping|decrease|decreasing|cool(?:\\s+down)?|cooling(?:\\s+down)?|go(?:ing)?\\s+down|take\\s+in|taking\\s+in|absorb\\w*|endotherm\\w*|${LINK_V}\\s+(?:(?:any|much|even)\\s+)?(?:cold|colder|cool|cooler|lower))\\b|\\bno\\s+(?:temperature\\s+)?(?:fall|drop|decrease|cooling)\\b`,'i');
const NO_CHANGE=new RegExp(`\\b(?:${NEG_VERB_W}\\s+change|(?:stayed|remained|stays|remains)\\s+(?:the\\s+)?same|no\\s+(?:temperature\\s+)?change)\\b`,'i');
const START_TEMP_RE=/\b(?:(?:start(?:s|ed|ing)?|began|begins?|beginning|initial(?:ly)?)\s+(?:temp(?:erature)?\s+)?(?:was|is|of|at|=|:)?|temp(?:erature)?\s+(?:start(?:s|ed|ing)?|began|begins?)\s+(?:at|was|is)?)\s*(\d+(?:\.\d+)?)\b/g;
const END_TEMP_RE=/\b(?:(?:final|end(?:s|ed|ing)?|finish(?:es|ed|ing)?|reach(?:es|ed|ing)?)\s+(?:temp(?:erature)?\s+)?(?:was|is|of|at|up at|down at|=|:)?|temp(?:erature)?\s+(?:end(?:s|ed|ing)?|finish(?:es|ed|ing)?|reach(?:es|ed|ing)?)\s+(?:at|up at|down at|was|is)?)\s*(\d+(?:\.\d+)?)\b/g;
const badTempFor=(raw,m)=>{
  const s=stripDisclaimedNums(wordsToNums(raw.replace(ROLE_STRIP,' ')));
  const absD=Math.abs(m.delta);
  if((m.delta>0?NEG_UP.test(s):NEG_DOWN.test(s))||(m.delta!==0&&NO_CHANGE.test(s))) return true;
  // 1. Explicit start -> end range must match exact start and end in order (rejects 33 to 21, 21 to 99, etc.)
  for(const r of s.matchAll(/(?:\bfrom\s+)?(\d+(?:\.\d+)?)\s*(?:°?\s*c\b|degrees?(?:\s*c)?\b)?\s*(?:to|then|→|->|–)\s*(\d+(?:\.\d+)?)\b/g)){
    if(Number(r[1])!==m.start||Number(r[2])!==m.end) return true;
  }
  for(const r of s.matchAll(/\bfrom\s+(\d+(?:\.\d+)?)\s*(?:°?\s*c\b|degrees?(?:\s*c)?\b)?\s*-\s*(\d+(?:\.\d+)?)\b/g)){
    if(Number(r[1])!==m.start||Number(r[2])!==m.end) return true;
  }
  // 2. Explicit starting/initial temperature must equal m.start; explicit final/ending temperature must equal m.end
  for(const r of s.matchAll(/\bfrom\s+(\d+(?:\.\d+)?)\b/g)) if(Number(r[1])!==m.start) return true;
  for(const r of s.matchAll(/\bto\s+(\d+(?:\.\d+)?)\b/g)) if(Number(r[1])!==m.end) return true;
  for(const r of s.matchAll(START_TEMP_RE)) if(Number(r[1])!==m.start) return true;
  for(const r of s.matchAll(END_TEMP_RE)) if(Number(r[1])!==m.end) return true;
  // 3. Explicit delta ('by X', 'rise/fall/change of X', etc.) must equal abs(m.delta) with compatible sign
  for(const r of s.matchAll(/\b(?:by|(?:change|rise|fall|increase|decrease|drop)(?:s|d|ed|n)?\s+of)\s*([+−-]?\d+(?:\.\d+)?)\b/g)){
    const rawVal=r[1], sign=rawVal[0], num=Number(rawVal.replace(/[+−-]/,''));
    if(sign==='+'&&m.delta<0) return true;
    if((sign==='-'||sign==='−')&&m.delta>0) return true;
    if(num!==absD) return true;
  }
  // 4. Standalone signed delta (+12, -7, −4) must match sign and magnitude of m.delta
  for(const r of s.matchAll(/(?<![0-9]\s)(?<![0-9.])([+−-])\s*(\d+(?:\.\d+)?)\b/g)){
    const sign=r[1], num=Number(r[2]);
    if(sign==='+'&&m.delta<0) return true;
    if((sign==='-'||sign==='−')&&m.delta>0) return true;
    if(num!==absD) return true;
  }
  // 5. Any number mentioned in this model's clause must be one of {start, end, abs(delta)} (rejects 99, 12.5, other models' values)
  const allowed=new Set([m.start,m.end,absD]);
  for(const r of s.matchAll(/\b\d+(?:\.\d+)?\b/g)){
    if(!allowed.has(Number(r[0]))) return true;
  }
  return false;
};
const ownTempEvidence=(raw,m)=>{
  const s=stripDisclaimedNums(wordsToNums(raw.replace(ROLE_STRIP,' '))), d=Math.abs(m.delta);
  if(m.delta>0?NEG_UP.test(s):NEG_DOWN.test(s)) return false;
  const rangeRe=new RegExp(`\\b${m.start}\\s*(?:°?\\s*c\\b|degrees?(?:\\s*c)?\\b)?\\s*(?:to|then|→|->|–)\\s*${m.end}\\b`);
  const signRe=m.delta>0?new RegExp(`\\+\\s*${d}(?!\\.?\\d)`):new RegExp(`[−-]\\s*${d}(?!\\.?\\d)`);
  const endRe=new RegExp(`\\bto\\s+${m.end}(?!\\.?\\d)`);
  const byRe=new RegExp(`\\bby\\s+[+−-]?${d}(?!\\.?\\d)`);
  return rangeRe.test(s)||signRe.test(s)||endRe.test(s)||byRe.test(s);
};
const validChoices=(answer,role,hit)=>{
  const models=getModels(), wantType=role==='warm'?'exo':'endo', otherRole=role==='warm'?'cool':'warm';
  const wrongAssigned=models.some(m=>m.type!==wantType&&assignedTo(answer,tokenOf(m.id),role,hit));
  if(wrongAssigned) return [];
  return models.filter(m=>m.type===wantType&&assignedTo(answer,tokenOf(m.id),role,hit)&&!assignedTo(answer,tokenOf(m.id),otherRole,hit));
};
const openChoice=role=>({check:(answer,_parts,hit)=>validChoices(answer,role,hit).length>0});
const openReason=role=>({check:(answer,_parts,hit)=>{
  const chosen=validChoices(answer,role,hit);
  if(!chosen.length) return false;
  const good=role==='warm'?UP_R:DOWN_R, bad=role==='warm'?DOWN_R:UP_R;
  const allClauses=packClauses(answer);
  return chosen.some(m=>{
    const tok=tokenOf(m.id);
    const cs=allClauses.filter(c=>c.sub===tok).map(c=>{
      const t=c.text.replace(ROLE_STRIP,' ');
      return {good:has(t,good,hit)||ownTempEvidence(c.raw,m), bad:has(t,bad,hit)||badTempFor(c.raw,m)};
    });
    return cs.some(c=>c.good&&!c.bad)&&!cs.some(c=>c.bad);
  });
}});

/* ---- fuels (simulated Fuel C 54, Fuel D 37, Fuel E 25) ---- */
const FACTOR=/\b(?:cost|price|cheap|expensive|pollut|carbon dioxide|co2|renewable|run out|stor|safe|availab|smoke|environment|climate|deliver)/;
const fuelError=parts=>parts.some(part=>
  /\bfuel c\b.{0,55}\b(?:least|lowest|smallest|less than|lower than)\b|\bfuel c(?: 54)?(?: mj)? (?:are|is) (?:less|lower|smaller)\b/.test(part)||
  /\b54\b\s+(?:mj\s+)?(?:is\s+)?(?:less|lower|smaller)\s+than\s+(?:37|25)\b|\b(?:37|25)\s+(?:mj\s+)?(?:is\s+|are\s+)?(?:more|greater|bigger|higher|larger)\s+than\s+54\b/.test(part)||
  /\b(?:fuel d|fuel e)\b(?:(?! fuel c| 54)[ a-z0-9]){0,40}?\b(?:most|highest|biggest|largest|greatest)\b|\b(?:most|highest|biggest|largest|greatest) (?:energy )?(?:per kg )?(?:is|comes from|is from) (?:from )?(?:fuel d|fuel e)\b/.test(part)||
  /\b(?:fuel d|fuel e) (?:is|would be) (?:the )?best\b/.test(part)&&!FACTOR.test(part));

/* ---- burning fuel under water ---- */
const reverseTransfer=parts=>parts.some(part=>/\b(?:energy|heat)\b(?: \w+){0,4} from (?:the )?(?:water|beaker)\b|\b(?:energy|heat)\b(?: (?!distance)\w+){0,6} (?:in)?to (?:the )?(?:flame|fuel|burner|ethanol|propanol)\b|\bwater (?:gives|loses|transfers|releases|gave|lost) (?:out )?(?:its )?(?:energy|heat)|\b(?:fuel|flame|burner|ethanol|propanol|combustion)\w* (?:takes?|absorbs?|gains?) (?:in )?(?:energy|heat)/.test(part));
const IV=/\b(?:independent(?: variable)?|chang\w*|var(?:y|ies|ied|ying)|alter\w*|different)\b(?: (?!same\b)[a-z]+){0,5} (?:fuels?|ethanol|propanol)\b|\b(?:fuels?|ethanol|propanol)(?: [a-z]+){0,3} (?:is|are|gets?) (?:changed|varied|different|the independent)/;
const IV_WRONG=/\bindependent variable (?:is|was|would be|will be) (?!(?:the |a )?(?:type|kind|fuel|which|what|different|ethanol|propanol)\b)|\bkeep (?:the )?(?:type of fuel|kind of fuel|fuel type|fuel) (?:the )?same\b|\bsame (?:type of fuel|kind of fuel|fuel type)\b/;
// Each choice is one distinct controlled variable, even when several synonyms occur.
const CONTROLS=[
  {all:[['volume of water','mass of water','amount of water','water volume','water mass','how much water']],patterns:[/\b(?:volume|mass|amount) and (?:the )?(?:initial|starting|start) temperature of (?:the )?water\b/]},
  [['starting temperature','start temperature','initial temperature']],
  [['mass of fuel','amount of fuel','fuel mass','same fuel amount','volume of fuel','fuel volume','how much fuel']],
  [['burning time','burn time','heating time','time it burns','time burning','time for burning','time to burn','time it is heated','how long']],
  [['distance','height','flame beaker gap']],
  [['same beaker','same container']]
];
const NOT_SAM=/\b(?:maya|sam|student|think|thinks|thought|says|said|believes)\b/;
window.MARKS = {
  l1:[
    [ {all:[ENDO],reject:[(a,parts,hit)=>claims(parts,['exotherm'],hit),(a,parts)=>anyPart(parts,/\bendotherm\w*(?: \w+){0,4} (?:gives?|giving|given|releas\w*) (?:out )?(?:energy|heat)?/)]},
      {all:[['energy','heat'],FROM],reject:[/\b(?:from|out of) (?:the )?(?:cold )?(?:pack|mixture|ammonium nitrate|urea)\b/,/\b(?:gives?|giving|given|releas\w*|transfer\w*) (?:out )?(?:energy |heat )?(?:in)?to (?:the |your )?(?:wrist|ankle|injury|leg|foot|arm|skin)\b/]},
      {all:[DOWN],also:(a,parts,hit)=>parts.some(p=>has(p.replace(/\b(?:cold|ice) packs?\b/g,' '),DOWN,hit)),reject:[(a,parts,hit)=>claims(parts,['hotter','warmer','heats up','heat up','goes up','rise','increas'],hit)]} ],
    [ openChoice('warm'), openReason('warm'), openChoice('cool'), openReason('cool') ],
    [ {all:[ENDO],reject:[(a,parts,hit)=>claims(parts,['exotherm'],hit),/\bmelt\w*(?: \w+){0,3} (?:gives?|releases?) (?:out )?(?:energy|heat)/]},
      {all:[['energy','heat'],['ice','drink','glass','hand','surround'],['take','taking','took','absorb','from','gain','need','in from','energy in','heat in','into the ice','to the ice','to melt']],
       reject:[/\bice\b(?: \w+){0,2} (?:gives?|giving|releases?|transfers?) (?:out )?(?:energy|heat|cold)/,/\b(?:energy|heat) (?:\w+ ){0,3}from (?:the )?ice\b/]},
      {all:[['hand','skin','finger'],['from your','from the hand','from my','leaves','lose','loses','losing','lost','taken from','takes energy','takes heat','takes the heat','takes the energy','away from','out of','transferred from','goes from','moves from','flows from']],
       reject:[/\b(?:transfers?|transferring|gives?|giving|moves?|passes|goes) (?:the )?cold\b|\bcold (?:goes|moves|is transferred|transfers|passes|flows)\b/,/\b(?:ice|glass|drink)\b(?: \w+){0,2} (?:gives?|releases?|transfers?) (?:out )?(?:energy|heat) (?:in)?to (?:your |the )?(?:hand|skin|finger)/,/\b(?:hand|skin|finger)s? (?:feels?|gets?|is|becomes?) (?:hot|warm)/]} ],
    [ {all:[EXO],reject:[(a,parts,hit)=>claims(parts,['endotherm'],hit)]},
      {all:[['water','surround','beaker'],UP.concat(TO)],reject:[(a,parts,hit)=>claims(parts,['takes in','take in','taken in','absorb'],hit),/\bfrom (?:the )?water\b/,
        (a,parts,hit)=>parts.some(p=>hit(p,'water')&&has(p,['colder','cool','fall','drop','decreas','goes down'],hit))]} ]
  ],
  l2:[
    [ {all:[['higher','above','up','more energy','endotherm'],ENDO.concat(['energy in','in from'])],
       reject:[(a,parts,hit)=>parts.some(p=>!/\b(?:condens|freez)/.test(p)&&has(p,['exotherm','given out','gives out','lower','points down','point down'],hit))]},
      {check:(a,parts)=>!parts.some(p=>/\bstudent (?:is|was) (?:completely |fully )?(?:right|correct)\b|\b(?:it )?must be boiling\b|\bonly (?:be )?boiling\b/.test(p))&&parts.some(p=>/\b(?:partly|partially|wrong|incorrect|not enough|cannot|can t|could also|not the only|not uniquely|either|other|without (?:state )?labels?)\b/.test(p))},
      {all:[['melt','solid to liquid','sublim']],reject:[(a,parts)=>parts.some(p=>/\b(?:freez\w*|condens\w*)\b.{0,25}\b(?:endotherm\w*|takes? in|points? up)\b/.test(p))]} ],
    [ {all:[['ice','product','solid','end','water','freez'],['less energy','lower','less than','below','loses','lose','lost']],
       reject:[/\bice (?:has|stores|contains|is) (?:got )?more\b/,/\b(?:ice|products?|solid|end) (?:\w+ )?(?:is |are )?(?:higher|above)\b/,/\barrow (?:\w+ )?up\b/]},
      {all:[['down','given out','gives out','give out','releas','out to','to the surround','loses','lose','lost']],
       reject:[(a,parts,hit)=>claims(parts.filter(p=>!NOT_SAM.test(p)),['takes in','take in','taken in','absorb'],hit),/\barrow (?:\w+ )?up\b/]},
      {all:[['exotherm']],reject:[/\b(?:maya|sam) (?:is|was) (?:right|correct)\b/,/\bexotherm\w* (?:is|was) (?:wrong|incorrect)\b/,
        (a,parts,hit)=>claims(parts.filter(p=>!NOT_SAM.test(p)),['endotherm','takes in','take in','taken in','absorb'],hit)]} ],
    [
      {all:[['fuel c'],['most','highest','biggest','more','largest','greatest','best','top']],reject:[(a,parts)=>fuelError(parts)]},
      {check:(answer,parts,hit)=>parts.some(p=>hit(p,'54')&&(hit(p,'37')||hit(p,'25'))),reject:[(a,parts)=>fuelError(parts)]},
      [['cost','price','cheap','expensive','pollut','carbon dioxide','co2','renewable','non renewable','run out','store','storage','safe','availab','smoke','environment','climate','deliver']]
    ]
  ],
  l3:[
    [ {check:(a,parts)=>!parts.some(p=>/\bsam (?:is|was) (?:right|correct)\b|\bthere is only one h cl\b/.test(p))&&parts.some(p=>/\b(?:two|2|twice|double|multiply|multiplied|times 2|x 2|coefficient)\b/.test(p)&&/\b(?:h cl|hcl|432|bond|bonds|2hcl)\b/.test(p))},
      {check:(answer,parts,hit)=>(bondNumber(answer,'864','make',hit)||makeCalcOk(answer,432,2,864))&&!bondNumber(answer,'679','make',hit)&&!badMakeCalc(answer,432,2,864),reject:[swappedBonds]},
      {check:(answer,parts,hit)=>{if(badBreakCalc(answer,436,243,679)||badMakeCalc(answer,432,2,864)) return false; const own=parts.filter(p=>!NOT_SAM.test(p)); return relation(own.length?own:parts,'679','864',hit,answer);}},
      {all:[['exotherm','overall energy','energy given out overall','given out overall','gives out energy overall']],
       reject:[(a,parts,hit)=>claims(parts.filter(p=>!NOT_SAM.test(p)),['endotherm'],hit),(a,parts)=>wrongRelation(parts.filter(p=>!NOT_SAM.test(p)),'679','864',a),/\bsam (?:is|was) (?:right|correct)\b/,a=>badBondOverall(a,679,864),a=>badBreakCalc(a,436,243,679),a=>badMakeCalc(a,432,2,864)]} ],
    [ {check:(a,parts)=>{const raw=String(a); return !/\b594\s*[-−]\s*530\b|\b64\b|\bless energy (?:is )?released\b/i.test(raw)&&(/\b(?:594\s*\+\s*530|530\s*\+\s*594)\b/.test(raw)||parts.some(p=>/\badd\w*\b.{0,20}\b(?:530|594)\b|\b(?:more|greater|bigger|larger)\b.{0,30}\b(?:mak|form|releas|594)\b/.test(p)));}},
      {all:[['1124']],reject:[/\b(?:one|single|each)\s+(?:h ?f|bond)\s+(?:is|equals)\s+1124\b|\b1124\s*(?:kj\s*mol\s*)?(?:for|per)\s+(?:one|each)\s+(?:h ?f|bond)\b/]},
      {check:(a,parts)=>parts.some(p=>/\b(?:divide\w*|half|halve\w*|two h f|2 h f|two bonds?|2 bonds?|2hf)\b/.test(p))||/(?:÷|\/)\s*2\b/.test(String(a))},
      {all:[['562']],reject:[/\b(?:total|both|two)\b.{0,20}\b562\b|\b562\b.{0,20}\b(?:in total|for both|for two)\b/]} ],
    [ {all:[['bond'],['break','broken','split']],reject:[/\bbonds? (?:\w+ ){0,3}(?:are |is |being |get )?(?:made|formed)\b|\b(?:mak|form)\w* (?:new )?bonds?\b(?! in (?:nitrogen )?monoxide| in no\b)/]},
      {all:[['energy','endotherm'],['need','take','require','absorb','endotherm','supply','supplie','provide','give','gives','enough']],
       also:(a,parts,hit)=>parts.some(p=>has(p,['break','broken','split'],hit)&&has(p,['energy','endotherm'],hit)),reject:[(a,parts)=>anyPart(parts,BREAK_OUT)]},
      {all:[['hot','heat','temperature','engine'],['energy','supply','supplie','provide','give','enough']],reject:[/\b(?:engine|it) (?:is |being )?cold\b/,/\bcatalyst\w*(?: \w+){0,2} (?:makes?|heats?) (?:the )?engine/]},
      {all:[['platinum','rhodium','catalyst','catalytic converter'],['harm','less','clean','safe','pollut','converts','converting','converted','change','turn','speed','faster','react','break down','breaks down']],
       reject:[/\bcatalyst\w*(?: \w+){0,3} (?:is |are |gets )?used up\b/,/\bcatalyst\w*(?: \w+){0,2} (?:gives?|provides?|supplies?) (?:the )?(?:energy|heat)/]} ]
  ],
  final:[
    [ {all:[['exotherm']],reject:[(a,parts,hit)=>claims(parts,['endotherm'],hit)]},
      {all:[['energy','heat'],['water','surround','beaker'],UP.concat(['to the','transfer','into the','goes to','gives'])],reject:[(a,parts)=>reverseTransfer(parts)]},
      {check:(a,parts)=>parts.some(p=>(/\b(?:volume|amount|mass)\s+(?:of\s+)?water\b|\bwater\s+(?:volume|amount|mass)\b|\bhow much water\b/.test(p)||(/\b100\b/.test(p)&&/\b150\b/.test(p)))&&!/\b(?:water\s+(?:volume|amount)|volume of water)\b.{0,20}\b(?:already|was|were)\s+(?:the\s+)?same\b/.test(p))},
      {check:(a,parts)=>parts.some(p=>(/\b(?:distance|height|gap|closer|further|farther)\b/.test(p)||(/\b2\s*cm\b/.test(p)&&/\b5\s*cm\b/.test(p)))&&!/\b(?:distance|height)\b.{0,20}\b(?:already|was|were)\s+(?:the\s+)?same\b/.test(p))},
      {check:(a,parts)=>!parts.some(p=>IV_WRONG.test(p))&&parts.some(p=>/\b(?:keep|use|make|set|hold)\b.{0,35}\b(?:same|equal|constant|identical|100|2 cm)\b|\b(?:same|equal)\b.{0,25}\b(?:volume|amount|water|distance|height|both|control)\b/.test(p))} ],
    [ {check:(a,parts)=>!parts.some(p=>/\b(?:reaction )?q\b.{0,35}\b(?:exotherm\w*|lower|gives? out)\b/.test(p))&&parts.some(p=>/\b(?:reaction )?q\b.{0,45}\b(?:endotherm\w*|higher|takes? in|absorb\w*)\b|\b(?:endotherm\w*|higher|takes? in)\b.{0,30}\b(?:reaction )?q\b/.test(p))},
      {check:(a,parts)=>!parts.some(p=>/\b(?:reaction )?p\b.{0,35}\b(?:endotherm\w*|higher|takes? in)\b/.test(p))&&parts.some(p=>/\b(?:reaction )?p\b.{0,45}\b(?:exotherm\w*|lower|gives? out|releas\w*)\b|\b(?:exotherm\w*|lower|gives? out)\b.{0,30}\b(?:reaction )?p\b/.test(p))},
      {check:(a,parts)=>!parts.some(p=>/\b(?:choose|use|pick|recommend|select)\b.{0,20}\b(?:reaction )?p\b|\b(?:reaction )?p\b.{0,25}\b(?:to cool|cools? the beaker|best for cooling)\b/.test(p))&&parts.some(p=>/\b(?:choose|use|pick|recommend|select|better|best)\b.{0,25}\b(?:reaction )?q\b|\b(?:reaction )?q\b.{0,35}\b(?:cool\w*|colder|lower\w* (?:the )?temp)\b/.test(p))} ],
    [ {all:[['break','broken'],['take','taking','taken','need','requir','absorb','endotherm','energy in']],
       also:(a,parts)=>anyPart(parts,/\b(?:break\w*|broken)(?: [a-z]+){0,8} (?:takes?|taking|taken|took|needs?|needed|requir\w*|absorb\w*|endotherm\w*|uses?)\b|\b(?:taken in|takes? in|take in|needed|required|absorbed|endotherm\w*)(?: [a-z]+){0,4} (?:break\w*|broken)\b/)&&anyPart(parts,/\b(?:energy|heat|endotherm)/),reject:[(a,parts)=>anyPart(parts,BREAK_OUT)]},
      {all:[['make','mak','made','form'],['out','give','giving','releas','exotherm']],
       also:(a,parts)=>anyPart(parts,/\b(?:mak\w*|made|form\w*)(?: [a-z]+){0,8} (?:gives?|giving|given|gave|releas\w*|exotherm\w*)\b|\b(?:gives? out|given out|give out|releas\w*)(?: [a-z]+){0,4} (?:making|make|forming|forms?|made|formed)\b/)&&anyPart(parts,/\b(?:energy|heat|exotherm)/),reject:[(a,parts)=>anyPart(parts,MAKE_IN)]},
      {all:[['more','greater','bigger','larger','less','smaller']],also:(a,parts)=>rightEnergyComparison(parts),reject:[(a,parts)=>wrongEnergyComparison(parts)]},
      {all:[['product','arrow','diagram','line','graph','reactant','carbon dioxide'],['lower','below','down','higher','above']],
       also:(a,parts)=>anyPart(parts,/\b(?:products?|carbon dioxide|end)\b(?: [a-z]+){0,5} (?:lower|below)\b|\b(?:arrow|diagram|line|graph|it)\b(?: [a-z]+){0,3} (?:down|downwards?)\b|\breactants?\b(?: [a-z]+){0,3} (?:higher|above)\b/),
       reject:[/\b(?:products?|carbon dioxide)\b(?: [a-z]+){0,3} (?:higher|above)\b/,/\breactants?\b(?: [a-z]+){0,3} (?:lower|below)\b/,/\barrow\b(?: [a-z]+){0,2} up\b/]} ]
  ]
};
})();
