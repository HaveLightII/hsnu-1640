const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..', process.argv[2] || '.');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/board.csv'), 'utf8');
const defaults = read('src-tauri/interface-text.csv');
const settings = JSON.parse(read('project.json'));
const ok = body => ({ok: true, text: async () => body});
const flush = () => new Promise(resolve => setImmediate(resolve));

class Element {
  constructor() {
    this.childNodes = [];
    this.style = {};
    this.events = {};
    this.dataset = {};
    this.text = '';
    this.value = '';
  }
  focus() { this.focused = true; }
  replaceChildren(...nodes) { this.childNodes = nodes; this.text = ''; }
  appendChild(node) { this.childNodes.push(node); return node; }
  append(...nodes) { this.childNodes.push(...nodes); }
  addEventListener(name, handler) { this.events[name] = handler; }
  setAttribute(key, value) { this[key] = value; }
  set textContent(value) { this.text = value; this.childNodes = []; }
  get textContent() { return this.text + this.childNodes.map(node => node.textContent).join(''); }
}

function openPage({app = false, storage = new Map(), request} = {}) {
  const location = new URL(app ? 'http://tauri.localhost/' : 'https://example.com/class-board/');
  const html = read(app ? 'src-tauri/index.html' : 'index.html');
  const ids = {}, texts = {}, sections = [];
  const documentEvents = {}, windowEvents = {}, requests = [], timers = new Map(), opened = [], alerts = [];
  for (const match of html.matchAll(/<(?!script\b)[\w-]+\b[^>]*>/g)) {
    const tag = match[0];
    const node = new Element();
    node.hidden = / hidden[ >]/.test(tag);
    if (tag.includes('class="board-section"')) sections.push(node);
    const id = tag.match(/ id="([^"]+)"/)?.[1];
    if (id) ids[id] = node;
    const key = tag.match(/ data-text="([^"]+)"/)?.[1];
    if (key) {
      node.dataset.text = key;
      (texts[key] ??= []).push(node);
    }
  }
  ids.themeToggle.appendChild(texts.themeToggle[0]);
  const document = {
    visibilityState: 'visible', documentElement: new Element(),
    getElementById: id => ids[id],
    querySelectorAll: selector => selector === ".board-section" ? sections : Object.values(texts).flat(),
    createElement: () => new Element(),
    addEventListener: (name, handler) => { documentEvents[name] = handler; },
  };
  let timer = 0;
  const context = vm.createContext({
    document, Date, URL, URLSearchParams, AbortController, console,
    localStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key)},
    window: {
      location, matchMedia: () => ({matches: false}),
      __TAURI__: {opener: {openUrl: async url => { opened.push(url); }}},
      addEventListener: (name, handler) => { windowEvents[name] = handler; },
      alert: message => alerts.push(message),
    },
    setTimeout: (callback, delay) => { const id = ++timer; timers.set(id, {callback, delay}); return id; },
    clearTimeout: id => timers.delete(id),
    fetch: async (href, options) => {
      const url = new URL(href);
      if (url.origin === location.origin && url.pathname.endsWith('/interface-text.csv')) return ok(defaults);
      requests.push({url, options});
      return request ? request(url, options) : ok(url.pathname.endsWith('/export') ? fixture : defaults);
    },
  });
  for (const [, attributes, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    const src = attributes.match(/src="([^"]+)"/)?.[1];
    document.currentScript = {src: src && new URL(src, location).href};
    vm.runInContext(src ? read((app ? 'src-tauri/' : '') + src) : code, context);
  }
  return {ids, texts, document, documentEvents, windowEvents, requests, timers, opened, alerts, storage,
    setResponse: handler => { request = handler; }};
}

module.exports = {openPage, flush, ok, read, fixture, defaults, settings};
