/* Offline interaction smoke tests. Mocks the vendor API; no live data is sent. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const asset = name => fs.readFileSync(path.join(__dirname, '../docs/assets', name), 'utf8');

function element() {
  return {
    handlers: {}, attrs: {}, children: [], hidden: true, disabled: false,
    addEventListener(name, fn) { this.handlers[name] = fn; },
    removeEventListener(name) { delete this.handlers[name]; },
    setAttribute(name, value) { this.attrs[name] = value; },
    replaceChildren(...nodes) { this.children = nodes; },
    querySelector() { return null; },
    remove() { this.removed = true; },
    focus() { this.focused = true; }
  };
}
const button = element(), status = element(), target = element();
const added = [], timers = [];
const context = {
  window: element(),
  document: {
    getElementById: id => ({'load-form': button, 'form-status': status, 'hubspot-professional-form': target}[id]),
    createElement: element,
    head: {append: script => added.push(script)}
  },
  setTimeout: fn => (timers.push(fn), timers.length - 1),
  clearTimeout: i => { timers[i] = null; }
};
vm.runInNewContext(asset('contact.js'), context);
assert.equal(button.hidden, false);
assert.equal(added.length, 0, 'No third-party request before the user clicks');
button.handlers.click();
assert.equal(button.disabled, true);
assert.equal(added[0].src, 'https://js.hsforms.net/forms/embed/v2.js');
added[0].onerror();
assert.equal(button.disabled, false);
assert.match(status.textContent, /could not load/);
button.handlers.click();
timers[1]();
assert.equal(button.disabled, false);
assert.equal(target.children.length, 0);
button.handlers.click();
context.window.hbspt = {forms: {create(options) {
  assert.equal(options.portalId, '248264506');
  assert.equal(options.formId, '48bc89bf-e667-4b06-a611-2761f15f9b0e');
  assert.equal(options.region, 'na2');
  assert.match(options.target, /^#professional-form-attempt-/);
  context.window.handlers["hs-form-event:on-ready"]({detail: {formId: options.formId}});
}}};
added[2].onload();
assert.equal(button.hidden, true);
assert.match(status.textContent, /form loaded/);

const classes = new Set(), menu = element(), anchor = element();
const nav = {
  classList: {toggle: (key, on) => on ? classes.add(key) : classes.delete(key), contains: key => classes.has(key)},
  querySelector: () => menu,
  querySelectorAll: () => [anchor]
};
const doc = element();
doc.querySelector = () => nav;
doc.documentElement = {classList: {add: key => classes.add(key)}};
let resize;
vm.runInNewContext(asset('menu.js'), {
  document: doc,
  matchMedia: () => ({addEventListener: (_, callback) => { resize = callback; }})
});
assert.equal(classes.has('enhanced'), true);
menu.handlers.click();
assert.equal(menu.attrs['aria-expanded'], 'true');
doc.handlers.keydown({key: 'Escape'});
assert.equal(menu.attrs['aria-expanded'], 'false');
assert.equal(menu.focused, true);
menu.handlers.click();
anchor.handlers.click();
assert.equal(menu.attrs['aria-expanded'], 'false');
menu.handlers.click();
resize({matches: true});
assert.equal(menu.attrs['aria-expanded'], 'false');
console.log('PASS: menu keyboard/resize behavior and professional form privacy, error, retry, timeout and mocked success.');
