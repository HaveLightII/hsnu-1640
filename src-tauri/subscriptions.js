function subscriptionId(input) {
  const value = input.trim();
  const valid = /^[A-Za-z0-9_-]+$/;
  if (valid.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.origin === "https://drive.google.com" && url.pathname === "/open") {
      const id = url.searchParams.get("id") || "";
      return valid.test(id) ? id : "";
    }
    if (url.origin !== "https://docs.google.com") return "";
    const match = url.pathname.match(/^\/spreadsheets\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]+)(?:\/(?:edit|view|preview|copy|htmlview))?\/?$/);
    return match ? match[1] : "";
  } catch (_) { return ""; }
}

async function startBoards(isApp) {
  const defaults = await loadDefaultText();
  const byId = id => document.getElementById(id);
  const sitePreferencesKey = `classBoard:subscriptions:v1:${sheetId}`;
  const preferencesKey = isApp ? "bulletinBoard:app:subscriptions:v1" : sitePreferencesKey;
  const cacheKey = id => `classBoard:snapshot:v1:${id}`;
  const boards = new Map();
  let defaultId;
  let currentId;
  let canSave = true;

  function readPreferences() {
    try {
      let saved = localStorage.getItem(preferencesKey);
      const migrate = isApp && saved === null;
      if (migrate) saved = localStorage.getItem(sitePreferencesKey);
      const value = JSON.parse(saved);
      if (Array.isArray(value?.items) && value.items.every(item =>
        typeof item?.id === "string" && /^[A-Za-z0-9_-]+$/.test(item.id) && typeof item.name === "string")) {
        if (migrate) {
          try { localStorage.setItem(preferencesKey, saved); } catch (_) {}
        }
        return value;
      }
    } catch (_) {}
    return isApp ? {items: []} : {items: [{id: sheetId, name: ""}], defaultId: sheetId};
  }

  function persist() {
    const items = Array.from(boards.values(), ({id, name}) => ({id, name}));
    try {
      localStorage.setItem(preferencesKey, JSON.stringify({items, defaultId}));
      canSave = true;
    } catch (_) { canSave = false; }
  }

  function feedback(key, values) {
    byId("subscriptionMessage").textContent = [
      key ? t(key, values) : "", canSave ? "" : t("subscriptions.unsaved")
    ].filter(Boolean).join(" ");
  }

  function nameOf(board) {
    if (board.id !== sheetId) return board.name || board.id;
    const labels = board.data?.labels || board.labels || defaults;
    return board.name || labels["subscriptions.home"];
  }

  function drawChoices() {
    const current = byId("currentBoard");
    const preferred = byId("defaultBoard");
    current.replaceChildren();
    preferred.replaceChildren();
    const counts = new Map();
    for (const entry of boards.values()) counts.set(nameOf(entry), (counts.get(nameOf(entry)) || 0) + 1);
    for (const entry of boards.values()) {
      const name = nameOf(entry);
      for (const select of [current, preferred]) {
        const option = document.createElement("option");
        option.textContent = counts.get(name) === 1 ? name : `${name} (${entry.id})`;
        option.value = entry.id;
        select.appendChild(option);
      }
    }
    current.value = currentId || "";
    preferred.value = defaultId || "";
    byId("subscriptionChoices").hidden = !boards.size;
    if (!isApp) byId("restoreBoard").hidden = boards.has(sheetId);
  }

  function restoreCache(entry) {
    if (!isApp) return;
    try {
      const snapshot = JSON.parse(localStorage.getItem(cacheKey(entry.id)));
      if (!Number.isSafeInteger(snapshot?.savedAt) || snapshot.savedAt <= 0) return;
      const board = parseBoardSheet(snapshot.boardCsv);
      entry.data = {board, ...readSheetText(snapshot.textCsv, defaults, false)};
      entry.savedAt = snapshot.savedAt;
    } catch (_) {}
  }

  function updateStatus(entry) {
    if (!isApp) return;
    const time = entry.savedAt ? new Date(entry.savedAt).toLocaleString("zh-TW") : "";
    let key;
    if (entry.controller) key = entry.data ? "syncingCached" : "syncing";
    else if (entry.error) key = entry.data ? "syncCached" : "syncFailed";
    else key = entry.unsaved ? "syncUnsaved" : "syncTime";
    byId("refreshButton").disabled = Boolean(entry.controller);
    byId("syncStatus").textContent = t(key, {time, error: entry.error && errorText(entry.error)});
  }

  function showCurrent() {
    const entry = boards.get(currentId);
    byId("noSubscriptions").hidden = Boolean(entry);
    for (const section of document.querySelectorAll(".board-section")) section.hidden = !entry;
    if (isApp) byId("syncRow").hidden = !entry;
    if (entry?.data) {
      renderBoard(entry.data, isApp ? String(entry.savedAt) : "", entry.id === sheetId ? resourceBase : null);
    } else {
      applyBoardText(entry?.labels || defaults);
      let message = t("loading");
      if (entry?.error) message = isApp ? t("retryHint", {refresh: t("refresh")})
        : t("loadError", {error: errorText(entry.error)});
      showBoardError(message);
    }
    if (entry) updateStatus(entry);
    drawChoices();
  }

  function accept(entry, {snapshot, data}) {
    entry.data = data;
    entry.savedAt = snapshot.savedAt;
    entry.error = null;
    if (isApp) {
      try {
        localStorage.setItem(cacheKey(entry.id), JSON.stringify(snapshot));
        entry.unsaved = false;
      } catch (_) { entry.unsaved = true; }
    }
  }

  async function refresh(entry, reconnect = false) {
    if (entry.controller) {
      if (reconnect) entry.reconnect = true;
      return;
    }
    const controller = new AbortController();
    entry.controller = controller;
    entry.error = null;
    if (entry.id === currentId) updateStatus(entry);
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const result = await fetchBoardSnapshot(entry.id, defaults, {
        signal: controller.signal,
        requireText: entry.data?.legacy === false,
        onText: labels => {
          if (entry.data || boards.get(entry.id) !== entry) return;
          entry.labels = labels;
          if (currentId === entry.id) showCurrent();
        }
      });
      if (boards.get(entry.id) === entry) accept(entry, result);
    } catch (error) {
      entry.error = error;
    } finally {
      clearTimeout(timeout);
      entry.controller = null;
      if (boards.get(entry.id) === entry) {
        if (entry.id === currentId) showCurrent();
        else if (entry.id === sheetId) drawChoices();
        if (entry.reconnect) {
          entry.reconnect = false;
          void refresh(entry);
        }
      }
    }
  }

  function syncPreferences(resetCurrent = false) {
    const {items, defaultId: storedDefault} = readPreferences();
    const ids = new Set(items.map(item => item.id));
    for (const entry of boards.values()) {
      if (ids.has(entry.id)) continue;
      boards.delete(entry.id);
      entry.controller?.abort();
    }
    for (const {id, name} of items) {
      const entry = boards.get(id);
      if (entry) entry.name = name;
      else {
        const added = {id, name};
        restoreCache(added);
        boards.set(id, added);
      }
    }
    defaultId = boards.has(storedDefault) ? storedDefault : boards.keys().next().value;
    if (resetCurrent || !boards.has(currentId)) currentId = defaultId;
    showCurrent();
  }

  function refreshBoards(reconnect = false) {
    const entries = isApp ? Array.from(boards.values()) : [boards.get(currentId)].filter(Boolean);
    return Promise.all(entries.map(entry => refresh(entry, reconnect)));
  }

  byId("subscriptionsButton").addEventListener("click", () => {
    const panel = byId("subscriptionPanel");
    panel.hidden = !panel.hidden;
    byId("subscriptionsButton").setAttribute("aria-expanded", String(!panel.hidden));
  });
  byId("currentBoard").addEventListener("change", event => {
    if (!boards.has(event.target.value)) return;
    currentId = event.target.value;
    feedback();
    showCurrent();
    void refresh(boards.get(currentId));
  });
  byId("defaultBoard").addEventListener("change", event => {
    if (!boards.has(event.target.value)) return;
    defaultId = event.target.value;
    persist();
    feedback();
  });
  byId("restoreBoard")?.addEventListener("click", () => {
    byId("subscriptionSource").value = sheetId;
    byId("subscriptionSource").focus();
  });
  byId("unsubscribeButton").addEventListener("click", () => {
    const entry = boards.get(currentId);
    if (!entry) return;
    const name = nameOf(entry);
    boards.delete(entry.id);
    entry.controller?.abort();
    if (isApp) {
      try { localStorage.removeItem(cacheKey(entry.id)); } catch (_) {}
    }
    if (defaultId === entry.id) defaultId = boards.keys().next().value;
    currentId = defaultId;
    persist();
    showCurrent();
    feedback("subscriptions.removed", {name});
    if (currentId) void refresh(boards.get(currentId));
  });
  byId("subscriptionForm").addEventListener("submit", async event => {
    event.preventDefault();
    const button = byId("subscribeButton");
    if (button.disabled) return;
    const source = byId("subscriptionSource");
    const nameField = byId("subscriptionName");
    const id = subscriptionId(source.value);
    if (!id) return feedback("subscriptions.invalid");
    if (boards.has(id)) return feedback("subscriptions.duplicate");
    const name = nameField.value.trim();
    button.disabled = source.disabled = nameField.disabled = true;
    feedback("subscriptions.checking");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const result = await fetchBoardSnapshot(id, defaults, {signal: controller.signal});
      if (boards.has(id)) return feedback("subscriptions.duplicate");
      const {labels, legacy} = result.data;
      const suggestedName = !legacy && (labels.subtitle || labels.pageTitle);
      const entry = {id, name: name || (!isApp && id === sheetId ? "" : suggestedName || id)};
      boards.set(id, entry);
      if (!defaultId) defaultId = id;
      currentId = id;
      accept(entry, result);
      persist();
      source.value = nameField.value = "";
      showCurrent();
      feedback("subscriptions.added", {name: nameOf(entry)});
    } catch (error) {
      feedback("subscriptions.failed", {error: errorText(error)});
    } finally {
      clearTimeout(timeout);
      button.disabled = source.disabled = nameField.disabled = false;
    }
  });

  window.addEventListener("storage", event => {
    if (event.key !== preferencesKey && event.key !== null) return;
    syncPreferences();
    refreshBoards();
  });
  if (isApp) {
    byId("refreshButton").addEventListener("click", () => refreshBoards());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshBoards();
    });
    window.addEventListener("online", () => refreshBoards(true));
  }
  byId("sheetIdExample").append("https://docs.google.com/spreadsheets/d/",
    element("strong", "", isApp ? "YOUR_SHEET_ID" : sheetId), "/edit");
  syncPreferences(true);
  byId("subscriptionsButton").disabled = false;
  refreshBoards();
}
