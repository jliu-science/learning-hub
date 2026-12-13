const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../physics/forces-widgets.js'), 'utf8');

function harness() {
  const nodes = new Map(), choices = new Map(), svgDrags = new Map(), drags = [], frames = new Map();
  let nextFrame = 1, now = 0, rangeInput;
  function makeNode(id) {
    return {
      id, innerHTML: '', textContent: '', children: [], attributes: {}, style: {}, chips: [], dataset: {},
      isConnected: true, disabled: false, value: 0, events: {},
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute(name, value) { this.attributes[name] = value; },
      appendChild(child) { this.chips.push(child); this.children.push(child); },
      addEventListener(type, fn) { this.events[type] = fn; },
      insertAdjacentHTML(_pos, html) { this.innerHTML += html; },
      dispatchEvent(ev) { if (ev.type === 'input' && rangeInput) rangeInput([Number(this.value)]); },
      animate() { return { cancel() {} }; }
    };
  }
  function node(id) {
    if (!nodes.has(id)) nodes.set(id, makeNode(id));
    return nodes.get(id);
  }
  node('spst').children = Array.from({ length: 3 }, () => ({ classList: { toggle() {} } }));
  node('pbst').children = Array.from({ length: 3 }, () => ({ classList: { toggle() {} } }));
  const el = {
    innerHTML: '', isConnected: true,
    querySelector(selector) {
      if (selector === '.kit-range input') return node('__range_input');
      if (selector === '.kit-range') return node('__range');
      return node(selector.replace(/^#/, ''));
    },
    querySelectorAll(selector) { return selector === '#spw .chip' ? node('spw').chips : []; }
  };
  const Kit = {
    range(_l, _min, _max, _s, v) { node('__range_input').value = v; return '<input type="range">'; },
    ranges(_el, cb) { rangeInput = cb; },
    choices(box, labels, cb, start) { choices.set(box.id, { labels, set: cb }); if (start != null) cb(start); },
    svgDrag(target, _svg, spec) { svgDrags.set(target.id, spec); },
    cue() {},
    arrow(x1, y1, x2, y2) { return `<arrow x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
  };
  const context = {
    window: { Kit },
    Event: class Event { constructor(type) { this.type = type; } },
    Engine: { drag(chip, spec) { drags.push({ chip, ...spec }); } },
    document: {
      body: { contains() { return true; } },
      createElementNS() { return { setAttribute() {}, remove() {} }; }
    },
    MutationObserver: class { observe() {} disconnect() {} },
    performance: { now: () => now },
    setTimeout(fn) { fn(); return 1; },
    requestAnimationFrame(fn) { const id = nextFrame++; frames.set(id, fn); return id; },
    cancelAnimationFrame(id) { frames.delete(id); }
  };
  vm.runInNewContext(source, context, { filename: 'forces-widgets.js' });
  function frame(dt = 16) {
    const [id, callback] = frames.entries().next().value || [];
    assert.ok(callback, 'expected a pending animation frame');
    frames.delete(id); now += dt; callback(now);
  }
  const U = {
    toast() {},
    h(_tag, _props, label) {
      const b = makeNode(Symbol()); b.label = label; b.textContent = label; return b;
    }
  };
  return {
    widgets: context.window.ForcesWidgets, el, U, node, choices, svgDrags, drags, frames, frame,
    input: (...values) => rangeInput(values)
  };
}

test('book continues at steady speed when push falls to match friction', () => {
  const h = harness(); h.widgets.pushBook(h.el, h.U);
  h.input(5); h.frame();
  const before = h.node('pbbook').attributes.transform;
  h.input(4); h.frame();
  const after = h.node('pbbook').attributes.transform;
  assert.notEqual(after, before);
  assert.equal(h.node('pbf').textContent, '4 N (sliding)');
  assert.equal(h.node('pbr').textContent, '0 N');
  assert.match(h.node('pbv').innerHTML, /steady speed/);
});

test('leaf checkpoints pause drag until answered, reach equilibrium, and reset cleanly', () => {
  const h = harness(); h.widgets.leaf(h.el, h.U);
  const drag = h.svgDrags.get('lfleaf');
  assert.ok(drag, 'expected interactive leaf drag');
  drag.move(95, 245); // hits checkpoint 1
  assert.equal(h.node('lfopts').children.length, 3);
  h.node('lfopts').children[1].onclick(); // wrong choice stays at checkpoint 1
  assert.equal(h.node('lfopts').children.length, 3);
  h.node('lfopts').children[0].onclick(); // Weight
  drag.move(95, 245); // checkpoint 2
  h.node('lfopts').children[0].onclick(); // Weight
  drag.move(95, 245); // checkpoint 3
  h.node('lfopts').children[2].onclick(); // Equal
  drag.move(95, 245); // finish fall
  assert.equal(h.node('lfres').textContent, 'zero (balanced)');
  assert.equal(h.node('lfa').textContent, '100%');
  h.node('lfr').onclick();
  assert.equal(h.node('lfa').textContent, '0%');
  assert.equal(h.node('lfres').textContent, 'down');
});

test('spring unload retains permanent extension; one new weight measures from original length', () => {
  const h = harness(); h.widgets.springLab(h.el, h.U);
  for (let i = 0; i < 9; i++) assert.equal(h.drags[i].onDrop(h.drags[i].chip), true);
  assert.equal(h.node('spl').textContent, '23.0 cm');
  assert.equal(h.node('spe').textContent, '17.0 cm');
  h.node('spoff').onclick();
  assert.equal(h.node('spl').textContent, '9.5 cm');
  assert.equal(h.node('spe').textContent, '3.5 cm');
  assert.match(h.node('spv').innerHTML, /did <b>not<\/b> go back to its original length/);
  assert.match(h.node('spgraph').innerHTML, /cx="0" cy="215"/);
  assert.equal(h.drags[0].onDrop(h.drags[0].chip), true);
  assert.equal(h.node('spl').textContent, '11.0 cm');
  assert.equal(h.node('spe').textContent, '5.0 cm');
  assert.match(h.node('spv').innerHTML, /Extension = <b>5 cm<\/b>/);
  assert.match(h.node('spgraph').innerHTML, /cx="24" cy="200"/);
  h.node('spnew').onclick();
  assert.equal(h.node('spl').textContent, '6.0 cm');
  assert.equal(h.node('spe').textContent, '0.0 cm');
  assert.match(h.node('spgraph').innerHTML, /translate\(0 250\)/);
});

test('door push opens past 4.8 Nm and stays within SVG viewBox', () => {
  const h = harness(); h.widgets.door(h.el, h.U);
  h.svgDrags.get('dhand').move(370, 196);
  h.input(20);
  for (let i = 0; i < 120 && h.frames.size; i++) h.frame();
  const svg = h.node('dsvg').innerHTML;
  assert.match(h.node('dcalc').innerHTML, /20 N × 1\.00 m/);
  assert.match(h.node('dcalc').innerHTML, /= 20 Nm/);
  assert.match(h.node('dv').innerHTML, /door swings open/);
  assert.ok(h.el.innerHTML.includes('<g id="dleaf"></g>'));
  for (const m of h.node('dleaf').innerHTML.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)) {
    const x = Number(m[1]), y = Number(m[2]);
    assert.ok(x >= 0 && x <= 560 && y >= 0 && y <= 380, `door coordinate out of bounds: ${x}, ${y}`);
  }
});
