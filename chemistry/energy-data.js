/* ===== Chemical energy: original KS3 practice content ===== */
(function(){
const W = window.EnergyWidgets, K = window.Kit;
const THERMO = window.THERMO_MODELS || [];
const fmtThermoSummary = () => THERMO.map(m => `${m.n.toLowerCase()} (${m.kindLabel.toLowerCase()}) → ${m.end} °C`).join('; ');
const thermoStart = () => (THERMO[0] && THERMO[0].start) || 21;
const warmModels = () => THERMO.filter(m => m.type === 'exo');
const coolModels = () => THERMO.filter(m => m.type === 'endo');

const TONES = {
  pal:{ exo:['#dc2626','#fee2e2','#991b1b'], endo:['#0284c7','#e0f2fe','#075985'], level:['#7c3aed','#ede9fe','#5b21b6'],
        bond:['#059669','#d1fae5','#065f46'], catalyst:['#a16207','#fef3c7','#854d0e'], reaction:['#d97706','#fef3c7','#92400e'], fuel:['#ea580c','#ffedd5','#9a3412'] },
  rules:[ ['endo',/(endotherm|cold pack|takes? in|from the surround|melt|boil)/], ['exo',/(exotherm|combust|burn|hand warmer|gives? out|to the surround|freez|condens)/],
          ['level',/(energy level|diagram|reactant|product)/], ['catalyst',/(catalys|catalytic|platinum|rhodium|exhaust|pollut)/], ['bond',/(bond|atom|molecule)/],
          ['fuel',/(fuel|hydrogen|diesel|methane|coal|wood)/], ['reaction',/(reaction|change|dissolv|chemical|temperature|thermometer|surround)/] ]
};

const L1 = {
  id:'l1', code:'C1', short:'Exo & endo', title:'Exothermic and endothermic', ico:'exo', accent:'#dc2626',
  hook:'How does a cold pack get cold with no fridge? And why does a candle flame feel hot? It is all about which way energy moves.',
  goals:['Describe exothermic and endothermic changes','Use temperature readings to tell them apart'],
  keywords:[
    {word:'Exothermic change',t:'exo',def:'A change that gives out energy: it transfers energy TO the surroundings. In a test tube or beaker experiment, the temperature goes up.',example:"Freezing water transfers energy to the surroundings."},
    {word:'Exothermic reaction',t:'exo',def:'A chemical reaction that gives out energy to the surroundings, e.g. combustion (burning).',example:"A burning candle transfers energy to its surroundings."},
    {word:'Endothermic change',t:'endo',def:'A change that takes in energy: it transfers energy FROM the surroundings. In a test tube or beaker experiment, the temperature goes down.',example:"Melting ice takes in energy from its surroundings."},
    {word:'Endothermic reaction',t:'endo',def:'A chemical reaction that takes in energy from the surroundings, e.g. thermal decomposition or photosynthesis.',example:"Thermal decomposition takes in energy from its surroundings to break down a compound."},
    {word:'Combustion',t:'fuel',def:'Burning. A reaction with oxygen that gives out energy as heat and light. Always exothermic.',example:"Methane burns in oxygen."}
  ],
  summary:[
    ['reaction','All chemical reactions involve <b>energy transfers</b>. Changes of state and dissolving do too.'],
    ['exo','<b>Exothermic</b>: energy is <b>given out</b> (transferred <b>to</b> the surroundings). In a test tube or beaker experiment you see the <b>temperature increase</b>.'],
    ['endo','<b>Endothermic</b>: energy is <b>taken in</b> (transferred <b>from</b> the surroundings). In a test tube or beaker experiment you see the <b>temperature decrease</b>.'],
    ['exo','Changes that <b>give out</b> energy: combustion, <b>respiration</b>, <b>rusting</b>, <b>neutralisation</b>, freezing, condensing, some dissolving.'],
    ['endo','Changes that <b>take in</b> energy: <b>photosynthesis</b>, <b>thermal decomposition</b>, melting, <b>evaporation</b>, boiling, some dissolving. Not all of them make things colder: <b>photosynthesis</b> takes in energy from <b>light</b>.'],
    ['reaction','When ice melts, a salt dissolves or a liquid crystallises, no new substance is made: these are <b>physical changes</b>, not chemical reactions.'],
    ['endo','A modern instant <b>cold pack</b> can use <b>urea crystals dissolving in water</b> (physical change): it takes in energy from the injury, so the injury cools down.'],
    ['exo','In the simulated lab (starting at 21 °C), <b>zinc + copper sulfate solution</b> warms to <b>33 °C</b> (exothermic chemical reaction) and <b>crystallising sodium ethanoate</b> warms to <b>36 °C</b> (exothermic physical change).'],
    ['endo','In the simulated lab (starting at 21 °C), <b>dissolving urea</b> cools to <b>14 °C</b> and <b>dissolving Epsom salt</b> cools to <b>17 °C</b> (both endothermic physical changes).'],
    ['reaction','When the process is over, the mixture slowly returns to room temperature (21 °C).']
  ],
  memory:'<b>EXOthermic</b> = energy goes out, like an <b>exit</b>. <b>ENdothermic</b> = energy goes in, like an <b>entrance</b>.',
  fact:['','Safety note: a cold pack can cause cold burns if held straight on bare skin for too long. Always wrap it in a cloth and follow the instructions.'],
  widgets:[
    {title:'Thermometer lab',intro:'Choose a simulated change, mix the substances and watch the temperature. Then decide: exothermic or endothermic?',render:W.thermo},
    {title:'Sort the changes',intro:'Drag each change into the right box.',render:(el,U)=>U.sorter(el,{
      bins:[{id:'x',label:'Exothermic: energy out',t:'exo'},{id:'n',label:'Endothermic: energy in',t:'endo'}],
      items:[
        {label:'Burning a candle',bin:'x',why:'combustion gives out heat and light'},{label:'Respiration',bin:'x'},{label:'Rusting',bin:'x'},{label:'Neutralisation',bin:'x'},{label:'Water freezing into ice',bin:'x',why:'freezing gives out energy'},
        {label:'Steam condensing on a window',bin:'x'},{label:'Zinc + copper sulfate solution (simulated 21 → 33 °C)',bin:'x'},{label:'Crystallising sodium ethanoate (simulated 21 → 36 °C)',bin:'x'},
        {label:'A cold pack on an injury',bin:'n',why:'it takes energy from the injury'},{label:'Ice melting in a drink',bin:'n',why:'melting takes in energy'},{label:'Water boiling in a kettle',bin:'n'},
        {label:'Dissolving urea in water (simulated 21 → 14 °C)',bin:'n'},{label:'Dissolving Epsom salt in water (simulated 21 → 17 °C)',bin:'n'},{label:'Photosynthesis',bin:'n'},{label:'Thermal decomposition',bin:'n'},{label:'Evaporation',bin:'n'}
      ]})},
    {title:'Spell it',intro:'Read the clue and type the key word. The spelling has to be exact, just like in the test.',render:(el,U)=>K.spell(el,U,[
      {word:'exothermic',clue:'A change that transfers energy <b>to</b> the surroundings.'},
      {word:'endothermic',clue:'A change that transfers energy <b>from</b> the surroundings.'},
      {word:'combustion',clue:'Another word for burning.'},
      {word:'thermometer',clue:'The instrument you use to measure temperature.'},
      {word:'temperature',clue:'What you see go <b>down</b> on a thermometer during an endothermic change in a beaker.'}
    ])}
  ],
  quiz:[
    {q:'In an <b>exothermic</b> change, energy is transferred…',options:['to the surroundings','from the surroundings','into the thermometer only','nowhere, it is destroyed'],answer:0},
    {q:'You mix two substances in a beaker and the change is <b>endothermic</b>. The temperature you measure…',options:['decreases','increases','stays the same','doubles'],answer:0},
    {q:'Which of these is an <b>exothermic</b> change?',options:['Combustion of a fuel','Melting ice','Boiling water','A cold pack working'],answer:0},
    {q:'Which of these is an <b>endothermic</b> change?',options:['Melting','Freezing','Condensing','Burning'],answer:0,explain:'Melting and boiling take in energy. Freezing and condensing give it out.'},
    {q:'Which of these reactions is <b>endothermic</b>?',options:['Photosynthesis','Respiration','Rusting','Neutralisation'],answer:0,explain:'Photosynthesis and thermal decomposition take in energy. Respiration, rusting, combustion and neutralisation give it out.'},
    {q:'Ice melts in a glass. This is…',options:['a physical change, not a chemical reaction','an exothermic chemical reaction','a combustion reaction','a neutralisation reaction'],answer:0},
    {q:'In a simulation, a mixture cools from 21 °C to 14 °C. The change is…',options:['endothermic','exothermic','not a physical or chemical change','neither'],answer:0},
    {q:'In a simulation, zinc + copper sulfate solution warms from 21 °C to 33 °C. What does this show?',options:['The reaction is exothermic','The reaction is endothermic','Energy was taken in from the surroundings','The thermometer is broken'],answer:0},
    {type:'fill',q:'An instant cold pack contains urea crystals and water. When they mix, the pack gets cold. This is an ________ change.',answers:['endothermic']},
    {q:'After an exothermic reaction finishes, what happens to the temperature of the mixture?',options:['It slowly returns to room temperature','It keeps rising forever','It drops below 0 °C','It stays hot forever'],answer:0},
    {q:'In the simulated lab, crystallising sodium ethanoate warms to 36 °C while dissolving urea cools to 14 °C. Which physical change suits a reusable model <b>hand warmer</b>?',options:['Crystallising sodium ethanoate','Dissolving urea in water','Both are the same','Neither changes temperature'],answer:0,explain:'Crystallising sodium ethanoate is an exothermic physical change that transfers energy to its surroundings.'},
    {type:'fill',q:'An easy way to remember: EXOthermic, energy goes out like an e___.',answers:['exit']}
  ],
  apply:[
    {scenario:'Maya twists her wrist playing netball. A first-aider squeezes a cold pack and holds it on the wrist. Inside, urea crystals dissolve in water.',question:'Explain how the cold pack cools the wrist.',marks:3,
      chain:['What type of change?','Which way does energy move?','So what happens to the wrist?'],
      hints:['Does the pack get hotter or colder when it is used?'],
      model:'Dissolving urea crystals in water is endothermic. Energy is transferred from the surroundings (the injured wrist) to the mixture in the pack. So the wrist loses energy and its temperature goes down, which helps ease the swelling.',
      points:['Dissolving urea is endothermic','Energy transferred from the wrist / surroundings into the pack','So the temperature of the wrist decreases']},
    {scenario:`A fictional product team compares four simulated temperature changes (all starting at ${thermoStart()} °C): ${fmtThermoSummary()}. These are simulated model values, not measured results.`,question:'Choose one warming change for a model warmer and one cooling change for a model cooler. Justify each choice from the temperatures.',marks:4,
      chain:['Which processes warm up?','Pick one warmer + give its temperature rise','Which processes cool down?','Pick one cooler + give its temperature fall'],
      hints:['Either warming process is valid for the model warmer, and either cooling process is valid for the model cooler — match your explanation to the exact temperature change of the process you chose.'],
      model:`Model warmer: ${warmModels()[1]?warmModels()[1].n.toLowerCase():'crystallising sodium ethanoate'} is exothermic, rising from ${thermoStart()} °C to ${warmModels()[1]?warmModels()[1].end:36} °C (+${warmModels()[1]?warmModels()[1].delta:15} °C) (or ${warmModels()[0]?warmModels()[0].n.toLowerCase():'zinc + copper sulfate solution'}, rising by +${warmModels()[0]?warmModels()[0].delta:12} °C). Model cooler: ${coolModels()[0]?coolModels()[0].n.toLowerCase():'dissolving urea in water'} is endothermic, falling from ${thermoStart()} °C to ${coolModels()[0]?coolModels()[0].end:14} °C (−${coolModels()[0]?Math.abs(coolModels()[0].delta):7} °C) (or ${coolModels()[1]?coolModels()[1].n.toLowerCase():'dissolving Epsom salt in water'}, falling by −${coolModels()[1]?Math.abs(coolModels()[1].delta):4} °C). Actual consumer products also require safety checks.`,
      points:['Valid warming choice for the model warmer (crystallising sodium ethanoate OR zinc + copper sulfate solution)','Correct warming evidence for the chosen process (exothermic / temperature rise matching its data)','Valid cooling choice for the model cooler (dissolving urea OR dissolving Epsom salt)','Correct cooling evidence for the chosen process (endothermic / temperature fall matching its data)']},
    {scenario:'You hold a glass of drink with ice cubes in it. The glass feels cold and the ice slowly melts.',question:'Is melting ice exothermic or endothermic? Explain why the glass feels cold.',marks:3,
      hints:['Where does the ice get the energy it needs to melt from?'],
      model:'Melting is endothermic. The ice takes in energy from its surroundings: the drink, the glass and your hand. Energy is transferred away from your hand, so the glass feels cold.',
      points:['Melting is endothermic','Ice takes in energy from the surroundings / drink / glass','Energy leaves your hand so it feels cold']},
    {scenario:'Priya burns some ethanol under a beaker of water. The water gets hotter.',question:'Is burning ethanol exothermic or endothermic? Use her observation to explain.',marks:2,
      model:'It is exothermic. Combustion transfers energy to the surroundings, and we know this because the temperature of the water (part of the surroundings) increases.',
      points:['Exothermic','Energy transferred to the water / surroundings, so the temperature rises']}
  ]
};

const L2 = {
  id:'l2', code:'C2', short:'Energy diagrams', title:'Energy level diagrams', ico:'level', accent:'#7c3aed',
  hook:'An ice cube melts as energy is transferred from the drink. A simple diagram can show which store of energy is bigger, before and after.',
  goals:['Tell from a diagram if a change is exothermic or endothermic','Use diagrams to explain energy changes'],
  keywords:[
    {word:'Energy level diagram',t:'level',def:'A diagram showing the relative energy stored in the reactants and the products.',example:"When hydrogen burns, the level for water is lower than the level for hydrogen and oxygen."},
    {word:'Reactants',t:'level',def:'The substances at the start of a reaction. Drawn on the left of the diagram.',example:"Methane and oxygen are the reactants in complete combustion of methane."},
    {word:'Products',t:'level',def:'The substances made in a reaction. Drawn on the right of the diagram.',example:"Complete combustion of methane produces carbon dioxide and water."},
    {word:'Exothermic diagram',t:'exo',def:'Products LOWER than reactants. Arrow points DOWN. Energy given out to the surroundings.',example:"The product level is below the reactant level."},
    {word:'Endothermic diagram',t:'endo',def:'Products HIGHER than reactants. Arrow points UP. Energy taken in from the surroundings.',example:"The product level is above the reactant level."},
    {word:'MJ/kg',t:'fuel',def:'Megajoules per kilogram. For an exothermic reaction, the energy change is negative.',example:"In the simulated fuel set, burning 1 kg of Fuel C transfers 54 MJ to the surroundings (−54 MJ/kg)."}
  ],
  summary:[
    ['level','An <b>energy level diagram</b> shows the energy stored in the <b>reactants</b> (left) and the <b>products</b> (right). The vertical axis is energy, the horizontal axis is progress of reaction.'],
    ['exo','<b>Exothermic</b>: products are <b>lower</b> than reactants. The arrow points <b>down</b>: energy is given out to the surroundings.'],
    ['endo','<b>Endothermic</b>: products are <b>higher</b> than reactants. The arrow points <b>up</b>: energy is taken in from the surroundings.'],
    ['endo','<b>Melting</b> ice: liquid water stores more energy than ice, so melting is <b>endothermic</b>. Forces between water molecules are disrupted.'],
    ['exo','<b>Freezing</b> water: ice stores less energy, so water gives out energy as it freezes. Freezing is <b>exothermic</b>.'],
    ['fuel','In the simulated fuel set, burning 1 kg of <b>Fuel A</b> transfers −92 MJ/kg and <b>Fuel D</b> transfers −37 MJ/kg. Exothermic changes have <b>negative</b> values, endothermic changes have <b>positive</b> values.']
  ],
  memory:'Products go <b>down</b>, energy goes <b>out</b> (exo). Products go <b>up</b>, energy goes <b>in</b> (endo).',
  fact:['','Comparing fuels involves more than one number: engineers also check how cleanly a fuel burns and how safely it can be stored and transported.'],
  widgets:[
    {title:'Build the diagram',intro:'Decide if each change is exothermic or endothermic, then drag the products line to match.',render:W.levelBuilder},
    {title:'Compare fuels',intro:'Burn 1 kg of each fuel on the same energy level diagram. The lower the products line, the more energy is given out.',render:W.fuels},
    {title:'Read the diagram',intro:'Drag each clue into the box for the type of change it shows.',render:(el,U)=>U.sorter(el,{
      bins:[{id:'x',label:'Exothermic',t:'exo'},{id:'n',label:'Endothermic',t:'endo'}],
      items:[
        {label:'Products lower than reactants',bin:'x'},{label:'Arrow points down',bin:'x'},{label:'Energy change is negative (−)',bin:'x'},{label:'Reaction in a beaker: temperature rises',bin:'x'},{label:'Liquid water → ice',bin:'x'},
        {label:'Products higher than reactants',bin:'n'},{label:'Arrow points up',bin:'n'},{label:'Energy change is positive (+)',bin:'n'},{label:'Reaction in a beaker: temperature falls',bin:'n'},{label:'Ice → liquid water',bin:'n'}
      ]})}
  ],
  quiz:[
    {q:'On an energy level diagram, what is on the vertical axis?',options:['Energy','Time in seconds','Temperature only','Mass'],answer:0},
    {q:'The products are drawn <b>lower</b> than the reactants. The change is…',options:['exothermic','endothermic','neither','impossible to tell'],answer:0},
    {q:'In an endothermic reaction, which has more energy?',options:['The products','The reactants','They have the same','The catalyst'],answer:0},
    {q:'Why is melting ice endothermic?',options:['Energy is taken in to disrupt the forces holding the water molecules in a pattern','Energy is given out as the ice melts','The ice gets colder','Water molecules are destroyed'],answer:0},
    {q:'Which arrow shows an <b>exothermic</b> change on an energy level diagram?',options:['An arrow pointing down from reactants to products','An arrow pointing up from reactants to products','A flat arrow','No arrow at all'],answer:0},
    {q:'In the simulated fuel set, the energy change for burning 1 kg of Fuel A is −92 MJ/kg. The minus sign tells you it is…',options:['exothermic','endothermic','a mistake','a physical change'],answer:0},
    {q:'In the simulated fuel set, which fuel transfers more energy to the surroundings per kilogram when it burns?',options:['Fuel A (−92 MJ/kg)','Fuel D (−37 MJ/kg)','They are the same','You cannot tell'],answer:0},
    {type:'fill',q:'Freezing water gives out energy to the surroundings. Freezing is ________.',answers:['exothermic']},
    {q:'A simulated fuel table lists: Fuel D 37 MJ/kg, Fuel C 54 MJ/kg, Fuel E 25 MJ/kg. Which transfers the <b>most</b> energy per kg?',options:['Fuel C','Fuel D','Fuel E','All the same'],answer:0},
    {type:'order',q:'Put these simulated fuels in order, <b>most</b> energy per kilogram first.',items:['Fuel A (92 MJ/kg)','Fuel B (68 MJ/kg)','Fuel C (54 MJ/kg)','Fuel D (37 MJ/kg)','Fuel E (25 MJ/kg)']}
  ],
  apply:[
    {scenario:'An unlabelled energy level diagram for a pure substance shows State X drawn lower than State Y, with an arrow pointing up from State X to State Y. A student concludes: “The arrow points up, so this must be boiling.”',question:'Evaluate the student’s conclusion. Use energy ideas to explain what the diagram does show, and why it cannot uniquely identify boiling.',marks:3,
      chain:['What does the upward arrow show about energy?','Which changes of state take in energy?','Is boiling the only possibility?'],
      model:'The student is only partly right. Because State Y is higher than State X and the arrow points up, the substance takes in energy from the surroundings, so the change is endothermic. However, boiling is not the only endothermic change of state — melting (solid to liquid) also takes in energy, so without state labels the diagram could show either melting or boiling.',
      points:['State Y is higher / arrow points up: energy is taken in (endothermic)','The student cannot conclude it must be boiling from this diagram alone','Another endothermic change of state, such as melting, gives the same upward diagram']},
    {scenario:'Maya says: “Water gets colder when it freezes in a freezer, so freezing must be endothermic.”',question:'Use an energy level diagram idea to explain why Maya is wrong.',marks:3,
      hints:['Which stores more energy: liquid water or ice?'],
      model:'Ice stores less energy than liquid water, so on an energy level diagram the products (ice) are lower than the reactants (water). The arrow points down, which means energy is given out to the surroundings. So freezing is exothermic, not endothermic.',
      points:['Ice has less energy than liquid water / products lower','Arrow points down / energy given out to the surroundings','So freezing is exothermic']},
    {scenario:'An engineering group compares three fuels using simulated values per kg: Fuel C 54 MJ, Fuel D 37 MJ, Fuel E 25 MJ. These are fictional model figures for comparison.',question:'Compare the data and suggest which fuel transfers the most energy per kg. Give one other factor they should think about.',marks:3,
      model:'Fuel C transfers the most energy per kg (54 MJ), compared with 37 MJ for Fuel D and 25 MJ for Fuel E, so less fuel would be needed for the same energy output. Other factors: cost, whether it is renewable, how much pollution or carbon dioxide it makes, and how easy it is to store or deliver.',
      points:['Fuel C gives out the most energy per kg','Compares numbers (e.g. 54 vs 37 vs 25)','Another factor: cost / pollution / renewable / storage']}
  ]
};

const L3 = {
  id:'l3', code:'C3', short:'Bond energies', title:'Bond energies', ico:'bond', accent:'#059669',
  hook:'Inside a hot car engine, nitrogen and oxygen react even though they stay unreactive in the cool air around you. Why does that take so much energy?',
  goals:['State what happens to bonds in exothermic and endothermic reactions','Use bond energies to explain energy changes'],
  keywords:[
    {word:'Chemical bond',t:'bond',def:'A strong force that holds atoms together in molecules.',example:"Two hydrogen atoms are joined by a bond in H₂."},
    {word:'Bond energy',t:'bond',def:'The energy needed to break a bond. Measured in kJ/mol. Some bonds are stronger than others.',example:"A stronger bond needs more energy to break."},
    {word:'Bond breaking',t:'endo',def:'Takes IN energy from the surroundings. Always endothermic.',example:"Separating the atoms in H₂ requires energy."},
    {word:'Bond making',t:'exo',def:'Gives OUT energy to the surroundings. Always exothermic.',example:"Energy is transferred to the surroundings when bonds form between nitrogen and oxygen atoms to make nitrogen monoxide."},
    {word:'Catalyst',t:'catalyst',def:'A substance that speeds up a chemical reaction but is unchanged at the end.',example:"Platinum speeds up reactions in a catalytic converter and is unchanged at the end."},
    {word:'Catalytic converter',t:'catalyst',def:'Part of a car exhaust. Metals such as platinum and rhodium act as catalysts to turn harmful gases into less harmful ones.',example:"In a car’s catalytic converter, platinum and rhodium speed up reactions that make harmful exhaust gases less harmful."}
  ],
  summary:[
    ['bond','In a molecule, strong forces called <b>chemical bonds</b> hold the atoms together. The energy needed to break a bond is its <b>bond energy</b>.'],
    ['bond','In a diagram, bonds are drawn as lines. One line (C–H) is a <b>single bond</b>. Two lines (O=O) is a <b>double bond</b>.'],
    ['endo','<b>Bond breaking</b> takes in energy: it is <b>endothermic</b>.'],
    ['exo','<b>Bond making</b> gives out energy: it is <b>exothermic</b>.'],
    ['exo','<b>Exothermic</b> reaction: energy to break bonds is <b>less than</b> energy released making new bonds.'],
    ['endo','<b>Endothermic</b> reaction: energy to break bonds is <b>more than</b> energy released making new bonds.'],
    ['bond','H₂ + Cl₂ → 2HCl: break 436 + 243 = <b>679 kJ/mol</b>. Make 2 × 432 = <b>864 kJ/mol</b>. 679 &lt; 864, so it is <b>exothermic</b>.'],
    ['catalyst','N₂ + O₂ → 2NO happens in hot car engines (endothermic). A <b>catalytic converter</b> uses <b>platinum</b> and <b>rhodium</b> as <b>catalysts</b> to make exhaust gases less harmful.']
  ],
  memory:'<b>Break = take</b> (energy in). <b>Make = give</b> (energy out). Whichever is bigger wins.',
  widgets:[
    {title:'What is a bond?',intro:'One line or two? Pull atoms apart and feel how much energy each bond needs.',render:W.pullApart},
    {title:'Burning methane',intro:'Follow methane burning in oxygen. Break the bonds, make new ones, then compare.',render:W.methane},
    {title:'Bond energy calculator',intro:'Three steps: break the bonds (energy in), make new bonds (energy out), then compare the two.',render:W.bonds},
    {title:'Match the key words',intro:'Drag each description onto its word.',render:(el,U)=>U.matcher(el,[
      ['Chemical bond','Force that holds atoms together in a molecule'],['Bond energy','Energy needed to break a bond (kJ/mol)'],
      ['Bond breaking','Endothermic: energy taken in'],['Bond making','Exothermic: energy given out'],
      ['Catalyst','Speeds up a reaction but is unchanged at the end'],['Catalytic converter','Makes harmful exhaust gases less harmful']])},
    {title:'Spell it',intro:'Read the clue and type the word. Exact spelling.',render:(el,U)=>K.spell(el,U,[
      {word:'catalyst',clue:'A substance that speeds up a reaction but is unchanged at the end.'},
      {word:'catalytic converter',clue:'The part of a car exhaust that makes harmful gases less harmful (two words).'},
      {word:'chemical bond',clue:'A strong force that holds atoms together in a molecule (two words).'},
      {word:'platinum',clue:'A metal used as a catalyst in a catalytic converter. It starts with p.'},
      {word:'nitrogen monoxide',clue:'The pollutant, formula NO, made in a hot car engine (two words).'},
      {word:'molecule',clue:'A group of atoms held together by bonds, e.g. H₂.'}
    ])}
  ],
  quiz:[
    {q:'What is a chemical bond?',options:['A strong force that holds atoms together','A type of reaction','A unit of energy','A gas made in car engines'],answer:0},
    {q:'Breaking bonds is…',options:['endothermic','exothermic','neither','both at the same time'],answer:0},
    {q:'Making bonds is…',options:['exothermic','endothermic','neither','impossible'],answer:0},
    {q:'A reaction is <b>exothermic</b> if the energy needed to break bonds is…',options:['less than the energy released making new bonds','more than the energy released making new bonds','exactly zero','the same as the mass'],answer:0},
    {q:'The H–H bond energy is 436 kJ/mol and Cl–Cl is 243 kJ/mol. How much energy is needed to break both?',options:['679 kJ/mol','193 kJ/mol','864 kJ/mol','436 kJ/mol'],answer:0},
    {type:'fill',q:'Making the bonds in 2HCl releases 2 × 432 = ____ kJ/mol.',answers:['864']},
    {q:'Why does nitrogen react with oxygen in a car engine, but not in the air around you?',options:['The hot engine supplies the energy needed to break their bonds','The air has no oxygen','Nitrogen is a catalyst','Car engines are cold'],answer:0},
    {q:'What is a catalyst?',options:['A substance that speeds up a reaction but is unchanged at the end','A substance that is used up in a reaction','A type of fuel','A bond that never breaks'],answer:0},
    {q:'Which metals act as catalysts in a catalytic converter?',options:['Platinum and rhodium','Iron and copper','Sodium and calcium','Gold and silver'],answer:0},
    {q:'In the balanced equation H₂ + Br₂ → 2HBr, why must the H–Br bond energy be multiplied by 2?',options:['Because two H–Br bonds are made in 2HBr','Because breaking bonds is exothermic','Because hydrogen has two protons','Because catalysts double bond energy'],answer:0,explain:'The coefficient 2 in 2HBr means two H–Br bonds form, so twice the single H–Br bond energy is released.'}
  ],
  apply:[
    {scenario:'For H₂ + Cl₂ → 2HCl (bond energies: H–H 436 kJ/mol, Cl–Cl 243 kJ/mol, H–Cl 432 kJ/mol), Sam writes: “Break = 436 + 243 = 679 kJ/mol. Make = 432 kJ/mol. Since 679 > 432, the reaction is endothermic.”',question:'Find the mistake in Sam’s working, calculate the correct energy released when bonds form, and state the true overall energy change.',marks:4,
      chain:['How many H–Cl bonds form in 2HCl?','Recalculate energy released making bonds','Compare 679 with the corrected value','State exothermic or endothermic'],
      hints:['Check the coefficient 2 in front of HCl.'],
      model:'Sam only counted one H–Cl bond instead of two in 2HCl. The energy released making bonds is 2 × 432 = 864 kJ/mol (while breaking bonds takes in 679 kJ/mol). Because 679 kJ/mol is less than 864 kJ/mol, more energy is released making bonds than is needed to break them, so overall energy is given out and the reaction is exothermic (overall change −185 kJ/mol).',
      points:['Spot the mistake: Sam forgot to multiply H–Cl by 2 (two H–Cl bonds in 2HCl)','Correct bond-making energy: 2 × 432 = 864 kJ/mol','Compare: breaking (679) is less than making (864)','Conclusion: the reaction is exothermic']},
    {scenario:'In the reaction H₂ + F₂ → 2HF, breaking the H–H bond (436 kJ/mol) and F–F bond (158 kJ/mol) takes in 594 kJ/mol. Experiments show this reaction is exothermic and releases 530 kJ/mol overall (energy change −530 kJ/mol).',question:'Calculate the total energy released when the new bonds form, and use this to find the bond energy of one H–F bond. Show your working.',marks:4,
      chain:['Does making release more or less than 594 kJ/mol?','Find total energy released making bonds','How many H–F bonds are in 2HF?','Calculate one H–F bond energy'],
      hints:['Exothermic means making releases 530 kJ/mol more than breaking takes in.'],
      model:'Because the reaction is exothermic, making the new bonds releases more energy than breaking the old bonds takes in: 594 + 530 = 1124 kJ/mol in total. The balanced equation forms 2HF, which contains two H–F bonds, so we divide by 2: 1124 ÷ 2 = 562 kJ/mol for one H–F bond.',
      points:['Exothermic means making releases more than breaking (594 + 530)','Total energy released making bonds = 1124 kJ/mol','2HF contains two H–F bonds, so divide by 2','One H–F bond energy = 562 kJ/mol']},
    {scenario:'Inside a hot car engine, nitrogen and oxygen from the air react to make nitrogen monoxide, NO, which harms health and the environment.',question:'Explain why this reaction happens in the engine but not in normal air, and how a catalytic converter helps.',marks:4,
      chain:['What must happen to the bonds first?','Where does the energy come from?','What does the converter contain?'],
      model:'The bonds in nitrogen and oxygen molecules must be broken first, which needs energy (bond breaking is endothermic, and this reaction is endothermic overall). The hot engine supplies this energy; at normal temperatures there is not enough. A catalytic converter contains metals such as platinum and rhodium that act as catalysts, speeding up reactions that turn harmful exhaust gases into less harmful substances.',
      points:['Bonds in nitrogen / oxygen must be broken','Breaking bonds needs energy / endothermic','Hot engine supplies the energy','Catalytic converter: platinum / rhodium catalysts make gases less harmful']}
  ]
};

Engine.start({
  id:'chemical-energy', subject:'Chemistry', title:'Chemical energy', tones:TONES,
  lessons:[L1,L2,L3],
  final:{
    intro:'Mix it all together. These questions need ideas from more than one lesson, like the real assessment.',
    commandWords:[
      ['State / Name','Give a short answer. A word or phrase is enough.','Name one exothermic reaction.',
        {answer:'Combustion of methane.',points:['Name a reaction that gives out energy, such as combustion.']}],
      ['Describe','Say what happens in order.','Describe how the temperature of a cold pack changes when you activate it and then leave it at room temperature.',
        {answer:'The temperature falls at first. It then slowly rises back to the temperature of the surroundings.',points:['Describe the initial cooling.','Describe the gradual return to room temperature.']}],
      ['Explain','Give a reason and link it to the result.','Explain why the surroundings warm up when a candle burns.',
        {answer:'Burning is an exothermic reaction. Energy is transferred from the reaction to the surroundings, so their temperature rises.',points:['Identify combustion as exothermic.','Link the transfer of energy to the surroundings to their rise in temperature.']}],
      ['Suggest','Use the information given to choose a suitable answer.','In a simulation starting at 21 °C, dissolving urea cools to 14 °C and crystallising sodium ethanoate warms to 36 °C. Suggest which physical change to use in a model cold pack and explain why.',
        {answer:'Choose dissolving urea in water. The temperature falls by 7 °C (from 21 °C to 14 °C), so this endothermic physical change takes in energy from the surroundings.',points:['Choose dissolving urea in water.','Use the temperature fall (endothermic / takes in energy) to justify the choice.']}],
      ['Compare','Give a similarity and a difference.','Compare the energy level diagrams for exothermic and endothermic reactions.',
        {answer:'Both show the energy levels of the reactants and products. The products are lower than the reactants in an exothermic reaction but higher in an endothermic reaction.',points:['Identify what both diagrams show.','Place exothermic products below the reactants.','Place endothermic products above the reactants.']}],
      ['Calculate','Show your working and give the unit.','In a simulated fuel table, Fuel C transfers 54 MJ per kilogram when it burns. Calculate the energy transferred to the surroundings when 2 kg of Fuel C burns completely.',
        {answer:'Energy transferred = mass × energy transferred per kilogram.\n2 kg × 54 MJ/kg = 108 MJ.',points:['Multiply the mass by the energy transferred per kilogram.','Give the energy transferred as 108 MJ.']}]
    ],
    apply:[
      {scenario:'Two spirit burners are compared using a simulated lab log: Ethanol warmed 100 cm³ of water (start 20 °C, burner 2 cm below beaker) for 2 minutes; Propanol warmed 150 cm³ of water (start 20 °C, burner 5 cm below beaker) for 2 minutes. Both flames made the water hotter.',question:'Explain why burning both fuels is exothermic, identify two control variables that make this comparison unfair, and state how to fix the method.',marks:5,
        model:'Burning is exothermic because energy is transferred from the fuel to the water, so the water temperature rises. The test is unfair because two control variables changed: the volume of water (100 cm³ vs 150 cm³) and the distance from the burner to the beaker (2 cm vs 5 cm). To make it fair, keep the same volume of water (e.g. 100 cm³ for both) and the same burner-to-beaker distance (e.g. 2 cm for both), while only changing the type of fuel.',
        points:['Exothermic','Energy transferred to the water / surroundings, temperature rises','Spot unfair variable 1: different volumes of water (100 cm³ vs 150 cm³)','Spot unfair variable 2: different burner-to-beaker distances (2 cm vs 5 cm)','Fix: keep both control variables the same so only the fuel type changes']},
      {scenario:'Two reactions are drawn on the same energy scale. Reaction P has products much lower than reactants. Reaction Q has products higher than reactants. A lab technician needs a reaction that will cool a beaker without using ice, and must avoid overheating a heat-sensitive mixture.',question:'State which reaction is endothermic and which is exothermic, explain how the diagrams show this, and recommend which reaction to choose for cooling the beaker.',marks:3,
        model:'Reaction Q is endothermic because its products are higher than its reactants, so it takes in energy from the surroundings. Reaction P is exothermic because its products are lower than its reactants, so it gives out energy. Choose Reaction Q to cool the beaker, because taking in energy lowers the temperature of the surroundings.',
        points:['Reaction Q is endothermic (products higher than reactants, energy taken in)','Reaction P is exothermic (products lower than reactants, energy given out)','Choose Reaction Q to cool the beaker (lowers surroundings temperature)']},
      {scenario:'Methane burns: CH₄ + 2O₂ → CO₂ + 2H₂O. It is exothermic.',question:'Explain, in terms of bonds, why burning methane gives out energy. Sketch in words what its energy level diagram looks like.',marks:4,
        model:'Bonds in methane and oxygen are broken, which takes in energy. New bonds in carbon dioxide and water are made, which gives out energy. More energy is given out making the new bonds than is taken in breaking the old ones, so overall energy is given out. On the energy level diagram the products (carbon dioxide + water) are lower than the reactants (methane + oxygen), with an arrow pointing down.',
        points:['Breaking bonds takes in energy','Making bonds gives out energy','More energy released making than needed breaking','Diagram: products lower than reactants / arrow down']}
    ]
  }
});
})();
