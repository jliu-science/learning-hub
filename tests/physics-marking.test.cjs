const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

function load(base) {
  const c = {svgIcon: () => ''}; c.window = c;
  c[base === 'forces' ? 'ForcesWidgets' : 'MagnetWidgets'] = new Proxy({}, {get: () => () => {}});
  c.Kit = new Proxy({}, {get: () => () => {}});
  vm.createContext(c);
  const run = file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), c);
  run('assets/engine.js'); c.Engine.start = t => { c.topic = t; };
  run(`physics/${base}-data.js`); run(`physics/${base}-marks.js`);
  c.mark = (lesson, index, answer) => {
    const q = (lesson === 'final' ? c.topic.final : c.topic.lessons.find(l => l.id === lesson)).apply[index];
    return c.Engine.markAnswer(answer, c.MARKS[lesson][index], (q.scenario + ' ' + q.question).replace(/<[^>]+>/g, ' '));
  };
  c.score = (...args) => c.mark(...args).filter(r => r.ok).length;
  return c;
}

for (const base of ['forces', 'magnets']) test(`${base}: all thirteen model answers earn their intended points`, () => {
  const c = load(base);
  for (const section of [...c.topic.lessons, {...c.topic.final, id: 'final'}]) section.apply.forEach((q, i) => {
    assert.equal(c.score(section.id, i, q.model), q.points.length, `${section.id} problem ${i + 1}`);
  });
});

test('magnet outcomes must match the numbered tests or correct pole relationship', () => {
  const c = load('magnets');
  for (const wrong of ['Test 1 repels. Test 2 attracts.', 'Like poles attract. Unlike poles repel.']) {
    assert.equal(c.score('final', 0, wrong), 0, wrong);
  }
  for (const correct of ['Test 1 attracts. Test 2 repels.', 'Test 1: they attract. Test 2: they repel.',
    'Unlike poles attract and like poles repel.']) {
    assert.equal(c.score('final', 0, correct), 2, correct);
  }
});

test('unlabelled magnet poles and loudspeaker require specific pole/attraction-repulsion physics', () => {
  const c = load('magnets');
  assert.equal(c.score('l1', 0, 'End X is north-seeking because like poles repel. End Y is south-seeking so the compass needle points towards End Y as unlike poles attract.'), 4);
  assert.equal(c.score('l1', 0, 'End X is south-seeking and End Y is north-seeking. The compass needle is repelled because like poles attract.'), 0);
  assert.equal(c.score('l3', 0, 'A changing current makes the coil an electromagnet. The permanent magnet attracts and repels it so the cone moves in and out to make sound.'), 4);
  assert.equal(c.mark('l3', 0, 'A changing current makes the coil an electromagnet. The permanent magnet only repels it so the cone moves in and out to make sound.')[1].ok, false);
});

test('fair testing requires keeping the control variables constant', () => {
  const c = load('forces');
  assert.equal(c.score('l1', 3, 'Change the area, mass and height for each parachute.'), 0);
  assert.equal(c.score('l1', 3, 'Keep the area, mass and height the same.'), 3);
  assert.equal(c.score('l1', 3, 'Change the material but keep the area, mass and height the same.'), 3);
});

test('elastic-limit claims must describe permanent deformation', () => {
  const c = load('forces');
  const prefix = '9 cm. Double the force doubles the extension. ';
  for (const wrong of ['Beyond the elastic limit it will return to its original length.',
    'Beyond the elastic limit it is unsafe.',
    'It stays permanently stretched. Beyond the elastic limit it will return to its original length.']) {
    assert.equal(c.mark('l2', 2, prefix + wrong)[2].ok, false, wrong);
  }
  assert.equal(c.mark('l2', 2, prefix + 'It will not return to its original length.')[2].ok, true);
  assert.equal(c.mark('final', 1, 'The cord is in tension and has an extension. Beyond its elastic limit it will return to its original length.')[2].ok, false);
});

test('the calculated moment needs moment units, not force units', () => {
  const c = load('forces');
  assert.equal(c.score('l3', 0, '12 x 0.4 = 4.8 N'), 1);
  for (const unit of ['Nm', 'N m', 'N·m', 'newton metres']) {
    assert.equal(c.score('l3', 0, '12 x 0.4 = 4.8 ' + unit), 2, unit);
  }
});

test('equilibrium cannot be explained using unbalanced forces or the wrong fluid', () => {
  const c = load('forces');
  assert.equal(c.score('final', 0, 'It has a constant speed because the forces are unbalanced. Air resistance is equal to friction.'), 0);
  assert.equal(c.score('final', 0, 'It moves at steady speed with balanced equal and opposite forces. Water resistance acts against its motion.'), 3);
});

test('recycling separator rubric requires an explained non-magnetic material limitation', () => {
  const c = load('magnets');
  assert.equal(c.score('final', 1, 'An electromagnet can be strong and turned off. Aluminium cans are metal.'), 2);
  assert.equal(c.score('final', 1, 'Use an electromagnet because it can be switched off. Aluminium cans are non-magnetic so they would not be attracted.'), 4);
});

test('bell and breaker comparison needs a shared mechanism and reset difference', () => {
  const c = load('magnets');
  for (const answer of ['An electromagnet rings the bell.', 'Both use electromagnets. Bells ring.',
    'The bell rings again.', 'Both have an electromagnet that repels the iron catch.']) {
    assert.equal(c.score('l3', 1, answer), 0, answer);
  }
  const similarity = 'Both use an electromagnet that attracts iron and breaks the circuit. ';
  assert.equal(c.score('l3', 1, similarity), 1);
  for (const difference of ['The circuit breaker stays off until you press the reset button.',
    'The breaker must be manually reset.',
    'The bell circuit makes again by itself.',
    'The bell keeps making and breaking the circuit.']) {
    assert.equal(c.score('l3', 1, similarity + difference), 2, difference);
  }
  for (const wrong of ['The breaker resets automatically.',
    'The circuit breaker does not need a reset.',
    'The circuit breaker does not stay off.',
    'The breaker does not need to be reset.',
    'The bell circuit never makes again by itself.']) {
    assert.equal(c.mark('l3', 1, similarity + wrong)[1].ok, false, wrong);
  }
});

test('measuring a force: extension must be measured length minus original length', () => {
  const c = load('forces');
  const sum = a => c.mark('l2', 3, a)[1].ok;
  for (const right of [
    'Extension = measured length − original length.',
    'The extension is the measured length minus the original length.',
    'Take the original length away from the measured length.',
    'Subtract the original length from the new length.',
    'Work out the difference between the measured length and the original length.'
  ]) assert.equal(sum(right), true, right);
  for (const wrong of [
    'The extension is the original length minus measured length. Compare it to 1 N.',
    'Extension = original length − measured length.',
    'Subtract the measured length from the original length.',
    'Take the measured length away from the original length.',
    'The extension is the original length.',
    'Extension is measured length minus original length. Extension is original length minus measured length.',
    'Extension = measured length − original length, or original length − measured length.'
  ]) assert.equal(sum(wrong), false, wrong);
  assert.equal(c.score('l2', 3, 'The extension is the original length minus measured length. Compare it to 1 N.'), 2);
});

test('tennis ball: the ball itself must be squashed, not the ground, and not stretched', () => {
  const c = load('forces');
  const pts = a => [...c.mark('l2', 0, a)].map(r => r.ok);
  for (const right of [
    'The force of hitting the ground squashes the ball, so it changes shape: it deforms and is under compression.',
    'The ball changes shape. It is compressed.',
    'It deforms because it gets squashed (compression).',
    'The ball gets squashed when it hits the ground so it is under compression, then it bounces back.'
  ]) assert.deepEqual(pts(right), [true, true], right);
  for (const [wrong, want] of [
    ['The ball doesn\'t change shape. The ground gets squashed.', [false, false]],
    ['The ball stays the same shape because the ground is compressed.', [false, false]],
    ['The ball squashes the ground.', [false, false]],
    ['The ball is stretched so it is in tension and changes shape.', [true, false]],
    ['The ball is not squashed, it is in tension.', [false, false]]
  ]) assert.deepEqual(pts(wrong), want, wrong);
});

test('floor: bonds between particles are compressed and push back; breaking or stretching bonds is wrong', () => {
  const c = load('forces');
  const pts = a => [...c.mark('l2', 1, a)].map(r => r.ok);
  for (const right of [
    'The floor is a solid made of particles joined strongly by bonds in a regular pattern. Your weight pushes the particles together and the bonds are compressed by a very small amount. The bonds push back, giving a support force called the reaction force.',
    'The floor is made of particles held together by bonds. My weight squashes the bonds. They push back up on me with a reaction force.',
    'Bonds between the particles get compressed by your weight and push back (support force).'
  ]) assert.deepEqual(pts(right), [true, true, true], right);
  for (const [wrong, want] of [
    ['Chemical bonds break when you stand on the floor, which pushes you up.', [false, false, false]],
    ['The particles have no bonds. Your weight stretches them apart and the floor pulls you up with a reaction force.', [false, false, false]],
    ['Your weight pulls the bonds apart and they pull back.', [false, false, false]],
    ['The floor pushes you up.', [false, false, true]],
    ['Your weight pushes on the floor and the floor pushes back.', [false, false, true]]
  ]) assert.deepEqual(pts(wrong), want, wrong);
});
