// Regression tests for the chemistry "Apply it" marking: wrong, reversed or contradictory answers
// must lose the matching points, and natural correct answers must keep full marks.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const c = {svgIcon: () => ''};
c.window = c;
c.EnergyWidgets = new Proxy({}, {get: () => () => {}});
c.Kit = new Proxy({}, {get: () => () => {}});
vm.createContext(c);
const run = file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), c);
run('assets/engine.js');
c.Engine.start = topic => { c.topic = topic; };
run('chemistry/energy-widgets.js');
run('chemistry/energy-data.js');
run('chemistry/energy-marks.js');
const section = id => id === 'final' ? c.topic.final : c.topic.lessons.find(l => l.id === id);
const mark = (id, i, answer) => {
  const q = section(id).apply[i];
  return Array.from(c.Engine.markAnswer(answer, c.MARKS[id][i], q.scenario + ' ' + q.question), p => p.ok ? '1' : '0').join('');
};
const expect = cases => { for (const [id, i, answer, want] of cases) assert.equal(mark(id, i, answer), want, `${id} Q${i + 1}: ${answer}`); };

test('every model answer gets full marks', () => {
  for (const id of [...c.topic.lessons.map(l => l.id), 'final']) section(id).apply.forEach((q, i) => {
    assert.equal(mark(id, i, q.model), '1'.repeat(q.points.length), `${id} Q${i + 1}`);
  });
});

test('l1 Q1 cold pack: direction of energy and temperature', () => {
  expect([
    ['l1', 0, 'It is endothermic so it takes in heat from the ankle which makes it cooler.', '111'],
    ['l1', 0, 'The ammonium nitrate dissolving takes in energy from the ankle so the ankle gets cold. This is an endothermic reaction.', '111'],
    ['l1', 0, 'Endothermic. The ankle gives energy to the pack so the ankle gets cold.', '111'],
    ['l1', 0, 'Endothermic, the cold pack takes in energy from the injury so the injury goes cold.', '111'],
    ['l1', 0, 'It is endothermic, so energy goes from the pack into the ankle and the ankle temperature goes down.', '101'],
    ['l1', 0, 'Endothermic means it gives out energy. Energy goes from the ankle into the pack, temperature falls.', '011'],
    ['l1', 0, 'It is exothermic and endothermic. energy taken from the ankle so temperature goes down', '011'],
    ['l1', 0, 'It is endothermic so it gives out energy to the ankle which makes it hotter.', '000'],
  ]);
});

test('l1 Q2 model warmer / model cooler: all valid open-choice combinations and loopholes', () => {
  const warmers = c.THERMO_MODELS.filter(m => m.type === 'exo');
  const coolers = c.THERMO_MODELS.filter(m => m.type === 'endo');
  for (const w of warmers) {
    for (const k of coolers) {
      const a1 = `Model warmer: ${w.n} is exothermic, rising from ${w.start} to ${w.end} degrees. Model cooler: ${k.n} is endothermic, falling from ${k.start} to ${k.end} degrees.`;
      const a2 = `For the model cooler I choose ${k.n} because it cools by ${Math.abs(k.delta)} °C. For the model warmer I choose ${w.n} because it warms by ${w.delta} °C.`;
      assert.equal(mark('l1', 1, a1), '1111', `combo ${w.id} + ${k.id}`);
      assert.equal(mark('l1', 1, a2), '1111', `reversed order ${k.id} + ${w.id}`);
    }
  }
  expect([
    // synonyms and chemical formulas
    ['l1', 1, 'Hand warmer: sodium acetate because it warms up from 21 to 36 °C. Cold pack: dissolving urea because it cools down from 21 to 14 °C.', '1111'],
    ['l1', 1, 'Model warmer: Zn + CuSO4 gives out energy (+12 °C). Model cooler: MgSO4 dissolves endothermically (−4 °C).', '1111'],
    ['l1', 1, 'Model warmer: crystallising sodium ethanoate is exothermic and warms up. Model cooler: dissolving Epsom salt is endothermic and cools down.', '1111'],
    // partial credit
    ['l1', 1, 'Model warmer: crystallising sodium ethanoate rises by 15 °C. Model cooler: dissolving urea.', '1110'],
    ['l1', 1, 'Model warmer: dissolving urea. Model cooler: dissolving Epsom salt cools to 17 °C.', '0011'],
    // Codex-reported wrong temperature / delta / reversed-range counterexamples
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 99 degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose from 21 to 99 degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12.5 degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose from 33 to 21 degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    // extra numeric boundary counterexamples (swapped end/delta, wrong sign, reversed cooler range)
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 33 degrees. Model cooler: dissolving urea fell from 14 to 21 degrees.', '1010'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose to 12 degrees. Model cooler: dissolving Epsom salt fell by 17 degrees.', '1010'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution (−12 °C, exothermic). Model cooler: dissolving urea (+7 °C, endothermic).', '1010'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution (21 °C). Model cooler: dissolving urea (21 °C).', '1010'],
    // mismatched temperatures across models lose evidence point
    ['l1', 1, 'Model warmer: zinc + copper sulfate because it rises from 21 to 36 °C. Model cooler: dissolving urea because it falls from 21 to 17 °C.', '1010'],
    // reversed temperatures lose the reason points
    ['l1', 1, 'Warmer: zinc + copper sulfate because it drops to 33 °C. Cooler: dissolving urea because it rises to 14 °C.', '1010'],
    ['l1', 1, 'Crystallising sodium ethanoate for the warmer because it falls 15 and dissolving Epsom salt for the cooler because it rises 4.', '1010'],
    // bare choice: 'model warmer' itself is not a reason
    ['l1', 1, 'Crystallising sodium ethanoate for the model warmer and dissolving urea for the model cooler.', '1010'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate. Model cooler: dissolving Epsom salt.', '1010'],
    // swapped roles
    ['l1', 1, 'Crystallising sodium ethanoate for the model cooler and dissolving urea for the model warmer.', '0000'],
    // negated choices
    ['l1', 1, 'Do not use crystallising sodium ethanoate for the model warmer. Do not use dissolving urea for the model cooler.', '0000'],
    // contradictory exo/endo labels
    ['l1', 1, 'Crystallising sodium ethanoate warmer endothermic. Dissolving urea cooler exothermic.', '1010'],
  ]);
});

test('l1 Q2 English number words, negation/correction and extra numeric boundaries', () => {
  expect([
    // Codex-reported English number-word counterexamples
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by ninety-nine degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by seven degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by fifteen degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by twenty degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by zero degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    // Valid English number words (including compounds and pronoun "one" guard)
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by twelve degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose from twenty-one to thirty-three degrees. Model cooler: dissolving urea fell by seven degrees.', '1111'],
    ['l1', 1, 'Model warmer: crystallising sodium ethanoate rose by fifteen degrees. Model cooler: dissolving Epsom salt cooled by four degrees.', '1111'],
    ['l1', 1, 'Choose one warmer: zinc + copper sulfate rose by twelve degrees. Choose one cooler: dissolving urea fell from twenty one to fourteen degrees.', '1111'],
    // Negation and correction expressions
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees, not 99 degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by twelve degrees, not ninety-nine degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose from 21 to 33 degrees instead of 21 to 99. Model cooler: dissolving urea fell by 7 degrees rather than 15.', '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 99 degrees, not 12 degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    // Extra non-overfit numeric word boundaries (decimals, signs, reversed word ranges, large compounds, negated verb)
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by twelve point five degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by minus twelve degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose from thirty-three to twenty-one degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by one hundred and twelve degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by one degree. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution did not rise by twelve degrees. Model cooler: dissolving urea fell from 21 to 14 degrees.', '1011'],
  ]);
});

test('l1 Q2 cross-sentence start/final temperature and negated warming/cooling contradictions', () => {
  const goodCooler = ' Model cooler: dissolving urea fell from 21 to 14 degrees.';
  const goodWarmer = 'Model warmer: zinc + copper sulfate solution rose from 21 to 33 degrees. ';
  expect([
    // Codex-reported cross-sentence warmer contradictions (must lose warmer reason -> 1011)
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees. The final temperature was 21 degrees.' + goodCooler, '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees. It started at 33 degrees.' + goodCooler, '1011'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees. It did not get warmer.' + goodCooler, '1011'],
    // Corresponding valid cross-sentence warmer answers (must keep 1111)
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees. The final temperature was 33 degrees.' + goodCooler, '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees. It started at 21 degrees.' + goodCooler, '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution rose by 12 degrees. It got warmer.' + goodCooler, '1111'],
    ['l1', 1, 'Model warmer: zinc + copper sulfate solution. It got warmer.' + goodCooler, '1111'],
    // Symmetric cross-sentence cooler contradictions (must lose cooler reason -> 1110)
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. The final temperature was 21 degrees.', '1110'],
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. It started at 14 degrees.', '1110'],
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. It did not get cooler.', '1110'],
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. Temperature stayed the same.', '1110'],
    // Symmetric valid cross-sentence cooler answers (must keep 1111)
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. The final temperature was 14 degrees.', '1111'],
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. It started at 21 degrees.', '1111'],
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea fell by 7 degrees. It got cooler.', '1111'],
    ['l1', 1, goodWarmer + 'Model cooler: dissolving urea. It got cooler.', '1111'],
  ]);
});

test('l1 Q3/Q4 melting ice and burning ethanol', () => {
  expect([
    ['l1', 2, 'Melting is endothermic. The ice needs energy to melt so it takes heat from the glass and from your hand, which makes your hand feel cold.', '111'],
    ['l1', 2, 'Melting is endothermic because ice takes in energy from the drink, glass and hand. The glass feels cold because heat leaves your hand.', '111'],
    ['l1', 2, 'Melting is exothermic. The ice gives out energy to the drink and your hand feels cold from it.', '000'],
    ['l1', 2, 'Melting is endothermic because the ice takes in energy from the surroundings. The glass feels cold because the ice transfers cold to your hand.', '100'],
    ['l1', 2, 'Melting is endothermic. The ice gives out energy to your hand so your hand feels hot.', '100'],
    ['l1', 3, 'Exothermic, because the burning ethanol gives energy to the water and the water\'s temperature goes up.', '11'],
    ['l1', 3, 'It is exothermic because it takes in energy from the water and the water goes up', '10'],
    ['l1', 3, 'It is exothermic because energy is taken in from the surroundings and temperature falls to the water', '10'],
    ['l1', 3, 'It is endothermic. Energy is transferred to the water so its temperature rises.', '01'],
  ]);
});

test('l2 freezing (Maya): a wrong conclusion never scores the conclusion point', () => {
  expect([
    ['l2', 1, 'Maya is wrong. Ice has less energy than water, so the ice is lower down on the diagram. The arrow goes down because energy is given out to the surroundings, so freezing is exothermic.', '111'],
    ['l2', 1, 'Maya thinks freezing is endothermic but it is exothermic. The water gives out energy as it freezes, so the ice is lower than the water and the arrow points down.', '111'],
    ['l2', 1, 'Maya is wrong. Water loses energy when it freezes to the surroundings. Exothermic.', '111'],
    ['l2', 1, 'Freezing is endothermic. Ice has less energy than water. Energy given out.', '110'],
    ['l2', 1, 'Freezing is endothermic because ice has less energy; the products are lower; energy is given out. Exothermic is wrong.', '110'],
    ['l2', 1, 'Freezing is exothermic so it takes in energy from the surroundings. Ice has more energy, lower down.', '000'],
    ['l2', 1, 'Freezing is endothermic. Ice has less energy and the arrow points down, energy given out to the surroundings, exothermic', '110'],
    ['l2', 1, 'Maya is right because freezing is endothermic. Products are lower and the arrow points down.', '110'],
    ['l2', 0, 'The student is only partly right. State Y is higher so energy is taken in (endothermic), but melting also has an upward diagram.', '111'],
    ['l2', 0, 'The student is right, it must be boiling because boiling is exothermic and the arrow points down.', '000'],
    ['l2', 0, 'State Y is higher so energy is taken in and it is endothermic. So it must be boiling.', '100'],
  ]);
});

test('l2 fuels: Fuel D or Fuel E ranked highest loses the ranking points (Fuel C 54 MJ/kg is highest)', () => {
  expect([
    ['l2', 2, 'I would choose Fuel C because it gives the most energy per kg: 54 MJ compared with 37 MJ for Fuel D and 25 MJ for Fuel E. They should also think about the cost.', '111'],
    ['l2', 2, 'Fuel C has the highest energy, 54 MJ/kg, which is more than Fuel D (37) and Fuel E (25). Another factor is how much pollution it makes.', '111'],
    ['l2', 2, 'Fuel D releases the most energy per kg. Fuel C 54, Fuel D 37, Fuel E 25 MJ/kg. Cost matters.', '001'],
    ['l2', 2, 'Fuel D releases the most energy per kg (37), Fuel C is 54 and Fuel E is 25. Pollution is a factor.', '001'],
    ['l2', 2, 'Fuel D releases the most energy per kg, more than Fuel C (54) and Fuel E (25).', '000'],
    ['l2', 2, 'Fuel D has the most energy because 37 is more than 54. Fuel C 54. cost', '001'],
    ['l2', 2, 'Fuel E gives the most energy, 25 MJ, and is cheap. Fuel D 37 and Fuel C 54 are less.', '001'],
    ['l2', 2, 'Fuel C 54, Fuel D 37, Fuel E 25. Fuel E releases the most energy per kg. Cost.', '001'],
  ]);
});

test('l3 bond energies: stoichiometry error diagnosis and inverse H-F calculation', () => {
  expect([
    // l3 Q1: diagnose Sam's missing factor of 2 in 2HCl
    ['l3', 0, 'Sam forgot there are two H-Cl bonds in 2HCl. Making bonds releases 2 x 432 = 864 kJ/mol. Since 679 is less than 864, more energy is released making bonds than needed to break them, so the reaction is exothermic.', '1111'],
    ['l3', 0, 'Sam only counted one H-Cl bond instead of multiplying 432 by 2. Make = 864 kJ/mol. Breaking (679) takes in less than making (864) releases. Exothermic.', '1111'],
    // Codex-reported multi-line valid calculation + symbol variants (×, x, *, -, −) and release vs signed change
    ['l3', 0, 'Sam forgot there are two H-Cl bonds.\n2 × 432 = 864 kJ/mol.\nThe energy change is 679 − 864 = −185 kJ/mol.\nMaking bonds releases more energy than breaking them takes in, so it is exothermic.', '1111'],
    ['l3', 0, 'Sam missed the 2 in 2HCl.\n2 * 432 = 864 kJ/mol\n679 - 864 = -185 kJ/mol\nSince 679 < 864, it is exothermic.', '1111'],
    ['l3', 0, 'There are two H-Cl bonds, so 2 x 432 = 864 kJ/mol. 864 - 679 = 185 kJ/mol is released overall; breaking needs less energy than making releases, so it is exothermic.', '1111'],
    ['l3', 0, 'Sam forgot to double 432 for two H-Cl bonds. Making = 864 kJ. Overall it releases 185 kJ/mol because 864 > 679, so the reaction is exothermic.', '1111'],
    // Equivalent energy-change phrasings & unit conversions (kJ/mol, kJ mol⁻¹, J/mol)
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. The energy change is −185 kJ/mol.', '1111'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. 185 kJ/mol is released.', '1111'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. It gives out 185 kJ/mol of energy.', '1111'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. The energy change is −185 kJ mol⁻¹.', '1111'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. The energy change is −185000 J/mol.', '1111'],
    // Passive overall absorption & wrong unit magnitude (J/mol instead of kJ/mol)
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. Overall, 185 kJ/mol is absorbed.', '1110'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic. The overall energy change is −185 J/mol.', '1110'],
    // Codex-reported wrong overall energy change values/signs must lose conclusion mark while keeping valid step credit
    ['l3', 0, section('l3').apply[0].model.replace('−185', '−999'), '1110'],
    ['l3', 0, section('l3').apply[0].model.replace('−185', '+185'), '1110'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds.\n2 * 432 = 864 kJ/mol.\nThe energy change is 679 - 864 = +185 kJ/mol.\nMaking releases more than breaking takes in, so exothermic.', '1110'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. Overall change is −200 kJ/mol. 679 < 864 so exothermic.', '1110'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. Overall it releases 200 kJ/mol. 679 < 864 so exothermic.', '1110'],
    // Wrong 864 or wrong 679 calculations lose corresponding points
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 860 kJ/mol. 679 < 864, so exothermic.', '1000'],
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 436 + 243 = 700 kJ/mol. 2 × 432 = 864 kJ/mol. 679 < 864, so exothermic.', '1100'],
    // Contradictory exothermic + endothermic conclusion
    ['l3', 0, 'Sam forgot there are two H-Cl bonds. 2 × 432 = 864 kJ/mol. 679 < 864, so it is exothermic and endothermic.', '1110'],
    ['l3', 0, 'Sam is right, 679 > 432 so it is endothermic.', '0000'],
    ['l3', 0, 'Two H-Cl bonds make 864 kJ/mol. Energy to break (679) is less than energy released (864), so it is endothermic.', '1110'],
    ['l3', 0, 'Two H-Cl bonds make 864. Breaking bonds gives out 679 and making bonds takes in 864. Exothermic.', '1001'],
    // l3 Q2: inverse calculation for H-F bond energy (break 594, overall -530 -> make 1124 -> one H-F = 562)
    ['l3', 1, 'Exothermic means making bonds releases more energy than breaking takes in: 594 + 530 = 1124 kJ/mol total. Since 2HF has two H-F bonds, divide by 2: 1124 / 2 = 562 kJ/mol.', '1111'],
    ['l3', 1, 'Add 530 to 594 to get 1124 kJ/mol for making two bonds. Half of 1124 is 562 kJ/mol.', '1111'],
    ['l3', 1, '594 - 530 = 64 kJ/mol, divided by 2 is 32 kJ/mol.', '0010'],
    ['l3', 1, '594 + 530 = 1124 kJ/mol for one H-F bond.', '1000'],
  ]);
});

test('l3 engine: bonds broken need energy; catalyst makes gases less harmful', () => {
  expect([
    ['l3', 2, 'The bonds in nitrogen and oxygen need to be broken, and breaking bonds takes in energy. The engine is very hot so it gives enough energy. In normal air there is not enough energy. The catalytic converter has platinum and rhodium which turn the harmful gases into less harmful ones.', '1111'],
    ['l3', 2, 'The hot engine gives energy to break bonds. The catalytic converter uses platinum to speed up gases becoming less harmful.', '1111'],
    ['l3', 2, 'The bonds in nitrogen and oxygen break giving out energy. Hot engine supplies energy. Platinum rhodium catalyst.', '1010'],
    ['l3', 2, 'Bonds are made in nitrogen and oxygen which needs energy, the hot engine supplies energy and catalyst platinum', '0010'],
    ['l3', 2, 'Nitrogen and oxygen bonds break in the engine because it is cold, and the catalyst is used up.', '1000'],
    ['l3', 2, 'bond break energy hot engine platinum', '1010'],
  ]);
});

test('final Q1 spirit burner log: transfer direction, two unfair flaws, and fix', () => {
  expect([
    ['final', 0, 'Combustion is exothermic: energy is transferred from the fuel to the water so it gets hotter. The test is unfair because the volume of water changed (100 vs 150 cm3) and the distance from the burner to the beaker changed (2 cm vs 5 cm). Keep both the same so only the fuel type changes.', '11111'],
    ['final', 0, 'Burning is exothermic because heat goes to the water and the temperature rises. Two unfair variables: different amounts of water and different burner heights. Fix it by using the same volume of water and the same distance for both fuels.', '11111'],
    ['final', 0, 'Combustion is exothermic. Heat transfers from the water to the flame so the water temperature rises. Water volume and distance changed; keep both the same.', '10111'],
    ['final', 0, 'Exothermic. Energy goes to the water so the temperature rises. Water volume changed, and keep the type of fuel the same.', '11100'],
    ['final', 0, 'Endothermic. Energy goes from water to flame. Both water volume and distance were already the same.', '00000'],
  ]);
});

test('final Q2 Reaction P vs Reaction Q energy diagrams and cooling decision', () => {
  expect([
    ['final', 1, 'Reaction Q is endothermic because its products are higher than its reactants, taking in energy. Reaction P is exothermic because its products are lower, giving out energy. Choose Reaction Q to cool the beaker.', '111'],
    ['final', 1, 'Q is endothermic (products higher) and P is exothermic (products lower). Use Reaction Q to cool the beaker because it takes in energy from the surroundings.', '111'],
    ['final', 1, 'Reaction Q is exothermic and Reaction P is endothermic. Choose Reaction P to cool the beaker.', '000'],
    ['final', 1, 'Reaction Q is endothermic because products are higher. Reaction P is exothermic because products are lower. Choose Reaction P to cool the beaker.', '110'],
  ]);
});

test('final Q3 methane bonds', () => {
  expect([
    ['final', 2, 'Breaking bonds takes in energy. Making bonds gives out energy. More energy is given out making the new bonds than is taken in breaking the old ones, so overall energy is given out. Products lower than reactants.', '1111'],
    ['final', 2, 'Bond breaking takes in energy. Bond making gives out energy. Making releases more than breaking needs. Arrow down.', '1111'],
    ['final', 2, 'Breaking the bonds in methane and oxygen takes in energy. Making the new bonds in carbon dioxide and water gives out energy. More energy is given out than taken in, so it is exothermic. On the diagram the products are lower than the reactants and the arrow points down.', '1111'],
    ['final', 2, 'Breaking bonds needs energy and new bonds give out energy when they form. More energy is given out than taken in. Arrow points down.', '1111'],
    ['final', 2, 'Breaking bonds takes in energy; making bonds gives out energy. Less energy is needed to break than released. The reactants are higher than the products.', '1111'],
    ['final', 2, 'Break bonds takes in energy, make bonds gives out energy. Less energy released making than needed breaking. Products higher than reactants.', '1100'],
    ['final', 2, 'Breaking bonds gives out energy. Making bonds takes in energy. More energy is taken in breaking than given out making. Products lower, arrow down.', '0001'],
    ['final', 2, 'Breaking the bonds in methane and oxygen gives out energy. Making bonds in carbon dioxide and water takes in energy. More energy given out than taken in. Products lower.', '0011'],
    ['final', 2, 'Bond breaking takes energy in. Bond making gives energy out. Less energy is released making than is needed for breaking. Products lower.', '1101'],
    ['final', 2, 'break in make out more lower', '0000'],
  ]);
});
