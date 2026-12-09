const assert = require('node:assert/strict');
const {openPage, flush, ok, defaults, fixture, settings} = require('./board-page.cjs');

const home = settings.sheetId;
const other = 'another_class-123';
const oldLabels = defaults.split('\n').filter(line => !line.startsWith('subscriptions.')).join('\n');
function remote(url) {
  const id = url.pathname.split('/')[3];
  if (id === 'private') return {ok:false, status:403};
  const labels = id === other ? oldLabels + 'subscriptions.home,其他站台\n' : oldLabels;
  return ok(url.pathname.endsWith('/export') ? fixture.replace('班會', id) : labels);
}
async function add(page, source, name = '') {
  page.ids.subscriptionSource.value = source;
  page.ids.subscriptionName.value = name;
  await page.ids.subscriptionForm.events.submit({preventDefault() {}});
}
function choose(select, id) {
  select.value = id;
  select.events.change({target:select});
}
function options(select) { return select.childNodes.map(node => node.value); }

async function exercise(app) {
  const page = openPage({app, request:remote});
  await flush();
  const {ids} = page;
  assert.equal(ids.subscriptionPanel.hidden, true);
  ids.subscriptionsButton.events.click();
  assert.equal(ids.subscriptionPanel.hidden, false);
  assert.equal(ids.subscriptionsButton['aria-expanded'], 'true');
  assert.match(page.texts['subscriptions.helpId'][0].textContent, /\/d\/.*\/edit.*gid/);
  assert.deepEqual(options(ids.currentBoard), [home]);

  const count = page.requests.length;
  for (const input of ['https://example.com/spreadsheets/d/trick/edit',
    'https://docs.google.com/spreadsheets/d/e/2PACX/pubhtml', 'two words']) {
    await add(page, input);
    assert.match(ids.subscriptionMessage.textContent, /請貼上 Google/);
  }
  await add(page, `https://docs.google.com/spreadsheets/d/${home}/edit#gid=0`);
  assert.match(ids.subscriptionMessage.textContent, /已在訂閱清單/);
  assert.equal(page.requests.length, count);
  await add(page, 'private');
  assert.match(ids.subscriptionMessage.textContent, /無法訂閱.*HTTP 403/);
  assert.deepEqual(options(ids.currentBoard), [home]);

  await add(page, `https://docs.google.com/spreadsheets/u/0/d/${other}/edit?usp=sharing#gid=5`, '乙班');
  assert.deepEqual(options(ids.currentBoard), [home, other]);
  assert.deepEqual(options(ids.defaultBoard), [home, other]);
  assert.equal(ids.currentBoard.value, other);
  assert.equal(ids.defaultBoard.value, home);
  assert.equal(ids.currentBoard.childNodes[0].textContent, 'hsnu-1640');
  assert.equal(ids.defaultBoard.childNodes[0].textContent, 'hsnu-1640');
  assert.match(ids.matterList.textContent, new RegExp(other));
  assert.equal(ids.currentBoard.childNodes[1].textContent, '乙班');
  assert.equal(ids.quickLinks.childNodes[0].childNodes[0].src, undefined);
  assert.equal(ids.quickLinks.childNodes[1].childNodes[0].src, 'https://example.com/test.png');
  choose(ids.defaultBoard, other);
  choose(ids.currentBoard, home);
  await flush();
  assert.equal(ids.currentBoard.value, home);
  assert.equal(ids.defaultBoard.value, other);
  assert.match(ids.matterList.textContent, new RegExp(home));
  const restart = openPage({app, storage:page.storage, request:remote});
  await flush();
  assert.equal(restart.ids.currentBoard.value, other);
  assert.equal(restart.ids.defaultBoard.value, other);
  assert.match(restart.ids.matterList.textContent, new RegExp(other));
  assert.equal(restart.requests.length, app ? 4 : 2);

  if (app) {
    const offline = openPage({app, storage:page.storage, request:() => ({ok:false,status:503})});
    await flush();
    assert.match(offline.ids.matterList.textContent, new RegExp(other));
    choose(offline.ids.currentBoard, home);
    await flush();
    assert.match(offline.ids.matterList.textContent, new RegExp(home));
    assert.match(offline.ids.syncStatus.textContent, /更新失敗.*HTTP 503/);
  }
  const removeDefault = openPage({app, storage:new Map(page.storage), request:remote});
  await flush();
  removeDefault.ids.unsubscribeButton.events.click();
  assert.deepEqual(options(removeDefault.ids.defaultBoard), [home]);
  assert.equal(removeDefault.ids.currentBoard.value, home);
  assert.equal(removeDefault.ids.defaultBoard.value, home);

  // An older in-flight response must not paint over a newly selected board.
  const release = [];
  page.setResponse(url => new Promise(resolve => release.push(() => resolve(remote(url)))));
  choose(ids.currentBoard, other);
  page.setResponse(remote);
  choose(ids.currentBoard, home);
  await flush();
  release.forEach(finish => finish());
  await flush();
  assert.equal(ids.currentBoard.value, home);
  assert.match(ids.matterList.textContent, new RegExp(home));

  ids.unsubscribeButton.events.click();
  await flush();
  assert.equal(ids.defaultBoard.value, other);
  assert.equal(ids.currentBoard.value, other);
  assert.deepEqual(options(ids.currentBoard), [other]);
  ids.unsubscribeButton.events.click();
  const empty = openPage({app, storage:page.storage, request:remote});
  await flush();
  assert.equal(empty.requests.length, 0);
  assert.equal(empty.ids.noSubscriptions.hidden, false);
  assert.equal(empty.ids.restoreBoard.hidden, false);
  empty.ids.restoreBoard.events.click();
  assert.equal(empty.ids.subscriptionSource.value, home);
  await add(empty, home);
  assert.equal(empty.ids.currentBoard.value, home);
  assert.equal(empty.ids.defaultBoard.value, home);
  assert.equal(empty.ids.noSubscriptions.hidden, true);
  assert.equal(empty.ids.currentBoard.childNodes[0].textContent, 'hsnu-1640');
  empty.ids.unsubscribeButton.events.click();
  await add(empty, home, '我的班級');
  assert.equal(empty.ids.defaultBoard.childNodes[0].textContent, '我的班級');
}
(async () => {
  await exercise(false);
  await exercise(true);
  console.log('網站與 App 訂閱測試通過');
})().catch(error => { console.error(error); process.exitCode = 1; });
