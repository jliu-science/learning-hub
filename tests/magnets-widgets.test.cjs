const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../physics/magnets-widgets.js'), 'utf8');

function harness() {
  const nodes = new Map(), choices = new Map(), timers = new Map(), frames = new Map(), docEvents = {};
  let nextTimer = 1, nextFrame = 1, now = 0, rangeInput, emClips = null, emBtns = [];
  function node(id) {
    if (!nodes.has(id)) nodes.set(id, {
      id, innerHTML: '', textContent: '', disabled: false, value: 0, isConnected: true, children: [], events: {}, style: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(type, fn) { this.events[type] = fn; },
      dispatchEvent(ev) { if (ev.type === 'input' && rangeInput) rangeInput([Number(this.value)]); },
      insertAdjacentHTML(_position, html) { this.innerHTML += html; }
    });
    return nodes.get(id);
  }
  const el = {
    innerHTML: '', isConnected: true,
    querySelector(selector) {
      if (selector === '.kit-range input') return node('__range_input');
      if (selector === '#lb-st') return node('lb-st');
      return node(selector.replace(/^#/, ''));
    },
    querySelectorAll(selector) {
      if (selector === '.emclip') {
        if (!emClips) emClips = Array.from({ length: 20 }, () => ({ style: {} }));
        return emClips;
      }
      if (selector === '.embtn') {
        emBtns = [...node('emctl').innerHTML.matchAll(/class="embtn" data-d="(-?\d+)"/g)].map(m => ({ dataset: { d: m[1] }, onclick: null }));
        return emBtns;
      }
      return [];
    }
  };
  const Kit = {
    choices(box, labels, onPick, start) { choices.set(box.id, { labels, set: onPick }); if (start != null) onPick(start); },
    range(_l, _min, _max, _s, v) { node('__range_input').value = v; return '<input type="range">'; },
    ranges(_el, fn) { rangeInput = fn; },
    cue() {}
  };
  const context = {
    window: { Kit },
    Event: class Event { constructor(type) { this.type = type; } },
    document: { addEventListener(type, fn) { docEvents[type] = fn; } },
    performance: { now: () => now },
    setTimeout(fn, delay) { const id = nextTimer++; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame(fn) { const id = nextFrame++; frames.set(id, fn); return id; },
    cancelAnimationFrame(id) { frames.delete(id); }
  };
  vm.runInNewContext(source, context, { filename: 'magnets-widgets.js' });
  function tick() {
    const [id, job] = timers.entries().next().value || [];
    assert.ok(job, 'expected pending timer');
    timers.delete(id); job.fn();
  }
  function frame(dt = 40) {
    const [id, fn] = frames.entries().next().value || [];
    assert.ok(fn, 'expected pending frame');
    frames.delete(id); now += dt; fn(now);
  }
  return {
    widgets: context.window.MagnetWidgets, el, node, choices, timers, frames, tick, frame, docEvents,
    clips: () => emClips || [], btn: d => emBtns.find(b => b.dataset.d === String(d)),
    input: v => rangeInput([v])
  };
}

test('bell phases keep the held push separate from the make and break contact', () => {
  const h = harness(); h.widgets.bellSim(h.el, {});
  const svg = () => h.node('bsvg').innerHTML;
  assert.match(svg(), /rotate\(0 238 74\)/);
  assert.match(svg(), /not magnetic/);
  h.node('bstage').events.pointerdown({ preventDefault() {}, target: { closest: s => s === '#bpush' } });
  h.frame(); // t0 sets baseline
  assert.match(svg(), /stroke="#dc2626"/);
  assert.match(svg(), /rotate\(0 238 74\)/);
  h.frame(40); h.frame(40); // a advances to 0.48 > 0.32: contact breaks
  assert.match(svg(), /stroke="#64748b"/);
  for (let i = 0; i < 4; i++) h.frame(40); // strikes gong at a >= 1
  assert.equal(h.node('brn').textContent, 1);
  for (let i = 0; i < 4; i++) h.frame(40); // swings back below 0.32: remakes circuit
  assert.match(svg(), /stroke="#dc2626"/);
  h.docEvents.pointerup();
  for (let i = 0; i < 25 && h.frames.size; i++) h.frame(40);
  assert.equal(h.frames.size, 0);
  assert.match(svg(), /not magnetic/);
});

test('electromagnet pickup stops on switch off, retains on steel core, and resets on change', () => {
  const h = harness(); h.widgets.buildEM(h.el, {});
  h.node('emsw').onclick(); // iron core, 12 coils -> starts 250 ms timer
  assert.equal(h.timers.size, 1);
  h.tick();
  h.node('emsw').onclick(); // switch off iron -> drops clips immediately
  h.tick();
  assert.equal(h.timers.size, 0);
  assert.doesNotMatch(h.node('emq').innerHTML, /steel/);
  assert.match(h.clips()[0].style.transform, /398px/);
  h.choices.get('emtabs').set(2); // type of core tab (starts iron)
  h.btn(1).onclick(); // step to steel
  h.node('emsw').onclick(); // switch on steel
  h.tick(); // initial 250 ms
  h.tick(); // picks up clip 1
  h.node('emsw').onclick(); // switch off steel -> stays magnetic
  h.tick();
  assert.equal(h.timers.size, 0);
  assert.match(h.node('emcirc').innerHTML, /steel core stays magnetic/);
  assert.match(h.clips()[0].style.transform, /236px/);
  h.btn(-1).onclick(); // change back to iron clears held clips
  assert.match(h.clips()[0].style.transform, /398px/);
  h.node('emsw').onclick();
  h.el.isConnected = false;
  h.tick();
  assert.equal(h.timers.size, 0);
});

test('breaker contacts touch normally, separate when tripped, and retrip at high current', () => {
  const h = harness(); h.widgets.breaker(h.el, {});
  const svg = () => h.node('cbsvg').innerHTML;
  assert.match(svg(), /rotate\(-?0 196 150\)/);
  assert.match(svg(), />ON</);
  h.input(8); h.tick();
  for (let i = 0; i < 30 && h.frames.size; i++) h.frame(40);
  assert.match(svg(), /OFF: tripped/);
  assert.match(svg(), /rotate\(-13\.9\d+ 196 150\)|rotate\(-14(\.0+)? 196 150\)/);
  assert.match(svg(), /rotate\(7\.9\d+ 350 252\)|rotate\(8(\.0+)? 350 252\)/);
  h.node('cbreset').onclick();
  h.frame(40);
  assert.match(svg(), />ON</);
  h.tick();
  for (let i = 0; i < 30 && h.frames.size; i++) h.frame(40);
  assert.match(svg(), /OFF: tripped/);
});
