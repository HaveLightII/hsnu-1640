const assert = require('node:assert/strict');
const {openPage, flush, ok, read, defaults, fixture, settings} = require('./board-page.cjs');

(async () => {
  const config = JSON.parse(read('src-tauri/tauri.conf.json'));
  assert.deepEqual(config.build.frontendDist, ['index.html','sheet.js','board.js','subscriptions.js','subscriptions.css','interface-text.csv']);
  const capability = JSON.parse(read('src-tauri/capabilities/default.json'));
  assert.ok(capability.permissions.some(permission => permission.identifier === 'opener:allow-open-url'));
  const labels = defaults.replace(/^pageTitle,.*$/m, 'pageTitle,"班級公告, <b>第一版</b>"')
    .replace('在瀏覽器開啟行事曆', '開啟班曆').replace('本次取得時間：', '更新於 ')
    .replace('更新失敗：{error}。顯示 {time} 的資料。', '離線 {time}（{error}）');
  const remote = (csv, text) => url => ok(url.pathname.endsWith('/export') ? csv : text);
  const offline = () => ({ok:false, status:503});
  const prefsKey = 'bulletinBoard:app:subscriptions:v1';
  const prefs = JSON.stringify({items:[{id:settings.sheetId, name:'測試佈告欄'}], defaultId:settings.sheetId});
  const subscribed = () => new Map([[prefsKey, prefs]]);
  const page = openPage({app:true, storage:subscribed(), request:remote(fixture, labels)});
  await flush();
  assert.equal(page.requests.length, 2);
  assert.equal(page.ids.refreshButton.disabled, false);
  assert.equal(page.timers.size, 0);
  assert.equal(page.texts.pageTitle[0].textContent, '班級公告, <b>第一版</b>');
  assert.equal(page.ids.examList.childNodes.length, 1);
  assert.match(page.ids.examList.textContent, /<img/);
  assert.equal(page.ids.homeworkList.childNodes[0].childNodes[1].textContent, '國文作文\n第二段');
  assert.equal(page.ids.quickLinks.childNodes.length, 2);
  const image = new URL(page.ids.quickLinks.childNodes[0].childNodes[0].src);
  assert.match(image.searchParams.get('v'), /^\d+$/);
  image.search = '';
  assert.equal(image.href, new URL('qr/test.png', settings.syncUrl).href);
  assert.equal(page.ids.calendarWrap.childNodes[1].textContent, '開啟班曆');
  assert.match(page.ids.syncStatus.textContent, /^更新於 /);
  assert.equal(page.storage.size, 2);
  const key = 'classBoard:snapshot:v1:' + settings.sheetId;
  const saved = page.storage.get(key);
  const snapshot = JSON.parse(saved);
  assert.equal(snapshot.textCsv, labels);
  assert.equal(snapshot.boardCsv, fixture);
  assert.ok(snapshot.savedAt > 0);
  const click = {target:{closest:() => ({href:'https://example.com/open'})}, preventDefault() {}};
  page.documentEvents.click(click);
  await flush();
  assert.deepEqual(page.opened, ['https://example.com/open']);

  const cold = openPage({app:true, storage:subscribed(), request:offline});
  await flush();
  assert.match(cold.ids.syncStatus.textContent, /更新失敗.*HTTP 503/);
  assert.match(cold.ids.examList.textContent, /無法取得遠端資料/);
  const restored = openPage({app:true, storage:page.storage, request:offline});
  await flush();
  assert.equal(restored.ids.examList.textContent, page.ids.examList.textContent);
  assert.equal(restored.texts.pageTitle[0].textContent, page.texts.pageTitle[0].textContent);
  assert.match(restored.ids.syncStatus.textContent, /^離線 .+（HTTP 503）/);
  for (const [csv, text] of [
    ['<html>Login</html>', labels], [fixture, '<html>Login</html>'], [fixture, '鍵,文字\npageTitle,X'],
    [fixture, labels + 'pageTitle,重複\n'], [fixture, fixture]
  ]) {
    restored.setResponse(remote(csv, text));
    await restored.ids.refreshButton.events.click();
    assert.equal(restored.storage.get(key), saved);
    assert.equal(restored.texts.pageTitle[0].textContent, '班級公告, <b>第一版</b>');
    assert.match(restored.ids.syncStatus.textContent, /^離線 /);
  }

  const stale = openPage({app:true, storage:subscribed().set(key, '{broken'), request:offline});
  await flush();
  assert.match(stale.ids.examList.textContent, /無法取得遠端資料/);
  const wrongSheet = openPage({app:true, storage:subscribed().set(key + '-other', saved), request:offline});
  await flush();
  assert.match(wrongSheet.ids.examList.textContent, /無法取得遠端資料/);
  const blocked = openPage({app:true, request:remote(fixture, labels), storage:{
    get() { throw Error(); }, set() { throw Error(); }
  }});
  await flush();
  assert.equal(blocked.requests.length, 0);
  blocked.ids.subscriptionSource.value = settings.sheetId;
  await blocked.ids.subscriptionForm.events.submit({preventDefault() {}});
  assert.match(blocked.ids.examList.textContent, /最近/);
  assert.match(blocked.ids.syncStatus.textContent, /裝置無法儲存/);

  page.setResponse((url, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener('abort', () => reject(Object.assign(new Error(), {name:'AbortError'})));
  }));
  const pending = page.ids.refreshButton.events.click();
  const count = page.requests.length;
  assert.equal(page.ids.refreshButton.disabled, true);
  await page.ids.refreshButton.events.click();
  assert.equal(page.requests.length, count);
  const [timer] = page.timers.values();
  assert.equal(timer.delay, 15000);
  timer.callback();
  await pending;
  assert.match(page.ids.syncStatus.textContent, /連線逾時（15 秒）/);
  assert.equal(page.storage.get(key), saved);

  const updated = remote(fixture.replace('國文作文', '新作業'), labels.replace('第一版','第二版'));
  page.setResponse(updated);
  page.document.visibilityState = 'hidden';
  page.documentEvents.visibilitychange();
  assert.equal(page.requests.length, count);
  page.document.visibilityState = 'visible';
  page.documentEvents.visibilitychange();
  page.windowEvents.online(); // a reconnect during the foreground refresh gets a trailing sync
  await flush();
  assert.equal(page.requests.length, count + 4);
  assert.match(page.ids.homeworkList.textContent, /新作業/);
  assert.match(page.storage.get(key), /第二版/);
  page.windowEvents.online();
  await flush();
  assert.equal(page.requests.length, count + 6);
  console.log('App 測試通過');
})().catch(error => { console.error(error); process.exitCode = 1; });
