const assert = require('node:assert/strict');
const {openPage, flush, ok, fixture, defaults, settings} = require('./board-page.cjs');

async function render(board, labels = defaults) {
  const page = openPage({request: url => url.pathname.endsWith('/export')
    ? (typeof board === 'string' ? ok(board) : board) : ok(labels)});
  await flush();
  return page;
}

(async () => {
  const {ids, requests, texts} = await render('\ufeff' + fixture.replaceAll('\n', '\r\n'));
  assert.deepEqual(Object.keys(texts).filter(key => key.endsWith('Heading')),
    ['examsHeading','homeworkHeading','mattersHeading','linksHeading','calendarHeading']);
  assert.equal(requests.length, 2);
  for (const {url, options} of requests) {
    assert.equal(url.hostname, 'docs.google.com');
    assert.ok(url.pathname.startsWith(`/spreadsheets/d/${settings.sheetId}/`));
    assert.match(url.searchParams.get('v'), /^\d+$/);
    assert.equal(options.cache, 'no-store');
    assert.equal(options.credentials, 'omit');
  }
  assert.equal(requests.find(r => r.url.pathname.endsWith('/export')).url.searchParams.get('format'), 'csv');
  assert.equal(requests.find(r => r.url.pathname.endsWith('/gviz/tq')).url.searchParams.get('sheet'), '介面文字');
  const base = new URL(settings.websiteSyncUrl, 'https://example.com/class-board/');
  assert.equal(ids.quickLinks.childNodes[0].childNodes[0].src, new URL('qr/test.png', base).href);
  assert.equal(ids.examList.childNodes.length, 1);
  assert.match(ids.examList.textContent, /<img src=x onerror=alert\(1\)>最近/);
  assert.match(ids.examList.textContent, /第一課, "複習"/);
  assert.equal(ids.homeworkList.childNodes.length, 1);
  assert.equal(ids.homeworkList.childNodes[0].childNodes[1].textContent, '國文作文\r\n第二段');
  assert.equal(ids.homeworkList.childNodes[0].childNodes[2].childNodes[0].href, 'https://example.com/homework');
  assert.equal(ids.noticeBar.childNodes[1].textContent, '2099-12-02 班會');
  const general = fixture.replace('科目,範圍', '主題,說明').replace(/^小考,/gm, '活動,').replace(/^作業,/gm, '待辦,');
  const community = await render(general);
  assert.equal(community.ids.examList.textContent, ids.examList.textContent);
  assert.equal(community.ids.homeworkList.textContent, ids.homeworkList.textContent.replaceAll('\r\n', '\n'));
  const mixedHeader = await render(general.replace('主題,說明', '主題,科目,說明'));
  assert.match(mixedHeader.ids.examList.textContent, /重複「主題」/);
  assert.equal(ids.quickLinks.childNodes.length, 2);
  assert.equal(ids.calendarWrap.childNodes.length, 1);
  assert.equal(ids.calendarWrap.childNodes[0].src, 'https://calendar.google.com/calendar/embed');
  const unsafe = await render(fixture.replace('https://example.com/homework', 'javascript:alert(1)'));
  assert.equal(unsafe.ids.homeworkList.childNodes[0].childNodes[2].childNodes.length, 0);

  const labels = '鍵,文字\n' + defaults.trimEnd().split('\n').slice(1)
    .map(row => row.split(',')[0] + ',sheet-' + row.split(',')[0]).join('\n');
  const custom = await render(fixture, labels.replace('sheet-qrAlt', 'QR {label}'));
  for (const [key, nodes] of Object.entries(custom.texts)) {
    for (const node of nodes) assert.equal(node.textContent, 'sheet-' + key);
  }
  assert.equal(custom.ids.themeToggle.title, 'sheet-switchToDark');
  custom.ids.themeToggle.events.click();
  assert.equal(custom.ids.themeToggle.title, 'sheet-switchToLight');
  assert.match(custom.ids.examList.textContent, /sheet-nextExam/);
  assert.match(custom.ids.examList.textContent, /sheet-weekday\d/);
  assert.match(custom.ids.noticeBar.textContent, /^sheet-noticeHeading/);
  assert.match(custom.ids.homeworkList.textContent, /sheet-relatedLink/);
  assert.equal(custom.ids.quickLinks.childNodes[0].childNodes[0].alt, 'QR 相對圖片');
  assert.equal(custom.ids.calendarWrap.childNodes[0].title, 'sheet-calendarTitle');

  const empty = fixture.split('\n')[0];
  const blank = await render(empty, labels.replace('sheet-footer', ''));
  assert.equal(blank.texts.footer[0].textContent, '');
  for (const [key, label] of Object.entries({calendarWrap:'Calendar', quickLinks:'Links',
    examList:'Exams', homeworkList:'Homework', matterList:'Matters'})) {
    assert.equal(blank.ids[key].textContent, 'sheet-empty' + label);
  }
  assert.equal((await render(empty, fixture)).ids.calendarWrap.textContent, '尚未設定行事曆');
  assert.match((await render('<html>Sign in</html>')).ids.examList.textContent, /試算表缺少/);
  assert.match((await render(fixture.replace('2099-12-01', '<img>'))).ids.examList.textContent, /第 2 列的日期/);
  assert.match((await render({ok:false, status:404}, labels.replace('sheet-loadError','ERROR {error}')))
    .ids.examList.textContent, /ERROR HTTP 404/);
  console.log('網站測試通過');
})().catch(error => { console.error(error); process.exitCode = 1; });
