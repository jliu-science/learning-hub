const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
function load() {
  const c = {svgIcon: () => ''}; c.window = c;
  c.EnergyWidgets = new Proxy({}, {get: () => () => {}});
  c.Kit = new Proxy({}, {get: () => () => {}});
  vm.createContext(c);
  const run = file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), c);
  run('assets/engine.js'); c.Engine.start = topic => {c.topic = topic;};
  run('chemistry/energy-widgets.js');
  run('chemistry/energy-data.js'); run('chemistry/energy-marks.js');
  c.mark = (lesson, index, answer) => {
    const section = lesson === 'final' ? c.topic.final : c.topic.lessons.find(l => l.id === lesson);
    const q = section.apply[index];
    return Array.from(c.Engine.markAnswer(answer, c.MARKS[lesson][index], q.scenario + ' ' + q.question), p => p.ok);
  };
  return c;
}

test('pack choice and explanation must belong to the correct substance', () => {
  const c = load();
  assert.deepEqual(c.mark('l1', 1, 'Crystallising sodium ethanoate is for the model cooler because it makes temperature rise. Dissolving urea is for the model warmer because it makes temperature fall.'), [false, false, false, false]);
  assert.deepEqual(c.mark('l1', 1, 'Use crystallising sodium ethanoate in the model warmer: it is exothermic and rises by 15 degrees. Use dissolving urea in the model cooler: it is endothermic and falls by 7 degrees.'), [true, true, true, true]);
  assert.deepEqual(c.mark('l1', 1, 'Use zinc + copper sulfate solution for the warmer because it rises by 12 degrees and dissolving Epsom salt for the cooler because it falls by 4 degrees.'), [true, true, true, true]);
  assert.deepEqual(c.mark('l1', 1, 'Use crystallising sodium ethanoate for the warmer because it is endothermic and rises by 15 degrees. Use dissolving urea for the cooler because it is exothermic and falls by 7 degrees.'), [true, false, true, false]);
});

test('bond energy comparisons need the correct numerical relationship', () => {
  const c = load();
  assert.deepEqual(c.mark('l3', 0, 'Sam forgot two H-Cl bonds. Making releases 864. Since 679 is greater than 864, it is exothermic.'), [true, true, false, false]);
  assert.deepEqual(c.mark('l3', 0, 'Sam forgot two H-Cl bonds. Breaking takes 679 and making releases 864. Less energy is needed than released, so it is exothermic.'), [true, true, true, true]);
  for (const comparison of ['679 < 864', '864 > 679']) assert.deepEqual(c.mark('l3', 0, `Two H-Cl bonds make 864; ${comparison}; exothermic.`), [true, true, true, true]);
  for (const comparison of ['679 > 864', '864 < 679']) assert.deepEqual(c.mark('l3', 0, `Two H-Cl bonds make 864; ${comparison}; exothermic.`), [true, true, false, false]);
  assert.deepEqual(c.mark('l3', 1, 'Exothermic means making releases more: 594 + 530 = 1124 kJ/mol for two H-F bonds, divide by 2 = 562 kJ/mol.'), [true, true, true, true]);
  assert.deepEqual(c.mark('l3', 1, '594 - 530 = 64 kJ/mol for two bonds, divide by 2 = 32 kJ/mol.'), [false, false, true, false]);
});

test('fuel comparison rejects a reversed ranking', () => {
  const c = load();
  assert.deepEqual(c.mark('l2', 2, 'Fuel C has the least energy: 54 is less than 37 and 25. Cost matters too.'), [false, false, true]);
  assert.deepEqual(c.mark('l2', 2, 'Fuel C has the most energy per kg: 54 MJ compared with 37 for Fuel D and 25 for Fuel E. Consider cost.'), [true, true, true]);
});

test('combustion must transfer heat toward the water', () => {
  const c = load();
  assert.deepEqual(c.mark('final', 0, 'Combustion is exothermic, transferring energy from the water to the fuel so the water temperature rises. The volume of water and distance from burner to beaker changed; keep both the same.'), [true, false, true, true, true]);
  assert.deepEqual(c.mark('final', 0, 'Combustion is exothermic, transferring energy from the fuel to the water so the water temperature rises. The volume of water and distance from burner to beaker changed; keep both the same.'), [true, true, true, true, true]);
});

test('l1 Q2 rejects wrong temperatures, decimals, reversed ranges and wrong signs while keeping choice credit', () => {
  const c = load();
  const cooler = ' Model cooler: dissolving urea falls from 21 to 14 degrees.';
  for (const bad of [
    'Model warmer: zinc + copper sulfate solution rose by 99 degrees.' + cooler,
    'Model warmer: zinc + copper sulfate solution rose from 21 to 99 degrees.' + cooler,
    'Model warmer: zinc + copper sulfate solution rose by 12.5 degrees.' + cooler,
    'Model warmer: zinc + copper sulfate solution rose from 33 to 21 degrees.' + cooler,
    'Model warmer: zinc + copper sulfate solution rose by 33 degrees.' + cooler,
    'Model warmer: zinc + copper sulfate solution rose to 12 degrees.' + cooler,
    'Model warmer: zinc + copper sulfate solution (−12 °C).' + cooler
  ]) {
    assert.deepEqual(c.mark('l1', 1, bad), [true, false, true, true], bad);
  }
  assert.deepEqual(c.mark('l1', 1, 'Model warmer: zinc + copper sulfate solution rose from 21 to 33 degrees (+12 °C).' + cooler), [true, true, true, true]);
});
