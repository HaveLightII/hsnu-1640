// 在最小 DOM 測試替身中驗證渲染邏輯；不取代實際瀏覽器排版檢查。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const rootPath = path.resolve(__dirname, '..', process.argv[2] || '.');
const html = fs.readFileSync(path.join(rootPath, 'index.html'), 'utf8');
const sheetPath = html.match(/<script src="([^"]+sheet\.js)">/)[1];
const sheetScript = fs.readFileSync(path.join(rootPath, sheetPath), 'utf8');
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/board.csv'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element {
  constructor(tag) { this.tag = tag; this.childNodes = []; this.style = {}; this.text = ''; }
  replaceChildren(...nodes) { this.childNodes = nodes; this.text = ''; }
  appendChild(node) { this.childNodes.push(node); return node; }
  append(...nodes) { this.childNodes.push(...nodes); }
  set textContent(value) { this.text = value; this.childNodes = []; }
  get textContent() { return this.text + this.childNodes.map(node => node.textContent).join(''); }
  set innerHTML(value) { this.html = value; this.childNodes = []; }
  get innerHTML() { return this.html ?? this.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }
}
async function render(csv, ok = true) {
  let requestUrl;
  const nodes = Object.fromEntries(['examList','homeworkList','matterList','noticeBar','quickLinks','calendarWrap'].map(id => [id,new Element('div')]));
  const context = vm.createContext({
    document: {getElementById: id => nodes[id], createElement: tag => new Element(tag),
      createTextNode: text => ({textContent: text})},
    Date, URL, console, window: {location: {href:'https://example.com/class-board/'}},
    fetch: async url => { requestUrl = url; return {ok, status: 404, text: async () => csv}; },
  });
  vm.runInContext(sheetScript, context);
  vm.runInContext(script, context);
  await new Promise(resolve => setImmediate(resolve));
  return {...nodes, requestUrl};
}
(async () => {
  const headings = [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map(match => match[1]);
  assert.deepEqual(headings, ['近期小考','近期作業','近期事項','常用連結','行事曆']);
  let nodes = await render('\ufeff' + fixture.replaceAll('\n', '\r\n'));
  const settings = JSON.parse(fs.readFileSync(path.join(rootPath, 'project.json'), 'utf8'));
  const base = new URL(settings.websiteSyncUrl, 'https://example.com/class-board/');
  const requestUrl = new URL(nodes.requestUrl);
  requestUrl.searchParams.delete('v');
  assert.equal(requestUrl.href, `https://docs.google.com/spreadsheets/d/${settings.sheetId}/export?format=csv`);
  assert.equal(nodes.quickLinks.childNodes[0].childNodes[0].src, new URL('qr/test.png', base).href);
  assert.equal(nodes.examList.childNodes.length, 1);
  assert.ok(nodes.examList.childNodes[0].innerHTML.includes('&lt;img'));
  assert.equal(nodes.homeworkList.childNodes.length, 1);
  assert.equal(nodes.homeworkList.childNodes[0].childNodes[1].textContent, '國文作文\r\n第二段');
  assert.equal(nodes.homeworkList.childNodes[0].childNodes[2].childNodes[0].href, 'https://example.com/homework');
  assert.ok(nodes.examList.childNodes[0].innerHTML.includes('第一課, "複習"'));
  assert.equal(nodes.noticeBar.childNodes[1].textContent, '2099-12-02 班會');
  assert.equal(nodes.quickLinks.childNodes.length, 2);
  assert.equal(nodes.calendarWrap.childNodes[0].src, 'https://calendar.google.com/calendar/embed');
  nodes = await render(fixture.replace('https://example.com/homework', 'javascript:alert(1)'));
  assert.equal(nodes.homeworkList.childNodes[0].childNodes[2].childNodes.length, 0);
  const empty = fixture.split('\n')[0];
  nodes = await render(empty);
  assert.equal(nodes.calendarWrap.textContent, '尚未設定行事曆');
  assert.equal(nodes.quickLinks.textContent, '目前沒有常用連結');
  assert.equal(nodes.homeworkList.childNodes[0].textContent, '目前沒有近期作業');
  nodes = await render('<html>Sign in</html>');
  assert.match(nodes.examList.textContent, /試算表缺少/);
  nodes = await render(fixture.replace('2099-12-01', '<img>'));
  assert.match(nodes.examList.textContent, /第 2 列的日期/);
  nodes = await render(null, false);
  for (const id of ['examList','homeworkList','matterList','quickLinks','calendarWrap']) {
    assert.ok(nodes[id].textContent.includes('HTTP 404'));
  }
  console.log('前端邏輯驗證通過：區塊順序、資料、作業連結、跳脫、空狀態及錯誤狀態');
})().catch(error => { console.error(error); process.exitCode = 1; });
