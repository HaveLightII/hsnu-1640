const defaultsUrl = new URL("interface-text.csv", document.currentScript.src);
let boardText = Object.create(null);

function t(key, values = {}) {
  return (boardText[key] ?? "").replace(/\{(\w+)\}/g, (token, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : token);
}

function applyBoardText(labels) {
  boardText = labels;
  for (const node of document.querySelectorAll("[data-text]")) {
    node.textContent = t(node.dataset.text);
  }
  window.classBoardTheme.refresh();
}

function errorText(error) {
  if (error.name === "AbortError") return t("timeout");
  return error instanceof SheetError ? t(error.message, error.values) : error.message;
}

async function loadDefaultText() {
  const labels = parseInterfaceText(parseCsv(await fetchCsv(defaultsUrl)));
  applyBoardText(labels);
  return labels;
}

function todayString() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function dateCell(date) {
  const cell = element("div", "exam-date", date);
  const weekday = new Date(date + "T00:00:00").getDay();
  if (!Number.isNaN(weekday)) {
    cell.appendChild(element("span", "exam-weekday", t("weekday" + weekday)));
  }
  return cell;
}

function renderExams(rows) {
  const list = document.getElementById("examList");
  list.replaceChildren();

  const todayStr = todayString();

  const valid = rows
    .filter(r => r.date)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (valid.length === 0) {
    list.appendChild(element("li", "status-msg", t("emptyExams")));
    return;
  }

  let nextMarked = false;

  valid.forEach(row => {
    const li = document.createElement("li");
    const isPast = row.date < todayStr;
    const isNext = !isPast && !nextMarked;
    if (isNext) nextMarked = true;

    li.className = isPast ? "past" : (isNext ? "next" : "");

    const subject = element("div", "exam-subject", row.subject);
    if (isNext) subject.appendChild(element("span", "tag", t("nextExam")));
    li.append(dateCell(row.date), subject, element("div", "exam-range", row.range));
    list.appendChild(li);
  });
}

function renderNotice(rows) {
  const bar = document.getElementById("noticeBar");
  const todayStr = todayString();

  const upcoming = rows
    .filter(r => r.date && r.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (upcoming.length === 0) {
    bar.style.display = "none";
    return;
  }

  bar.replaceChildren();
  const label = document.createElement("span");
  label.className = "notice-label";
  label.textContent = t("noticeHeading");
  bar.appendChild(label);
  const first = upcoming[0];
  const item = document.createElement("span");
  item.className = "notice-item";
  item.textContent = `${first.date} ${first.item || first.range || ""}`;
  bar.appendChild(item);
  bar.style.display = "block";
}

function renderMatters(rows, listId, emptyKey) {
  const list = document.getElementById(listId);
  list.replaceChildren();

  const upcoming = rows
    .filter(row => row.date && row.date >= todayString())
    .sort((a, b) => a.date.localeCompare(b.date));

  if (upcoming.length === 0) {
    const li = document.createElement("li");
    li.className = "status-msg";
    li.textContent = t(emptyKey);
    list.appendChild(li);
    return;
  }

  upcoming.forEach(row => {
    const li = document.createElement("li");
    const itemCell = document.createElement("div");
    itemCell.className = "matter-item";
    itemCell.textContent = row.item || row.range || "";

    const linkCell = document.createElement("div");
    linkCell.className = "matter-link";
    const url = safeUrl(row.link);
    if (url) {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      anchor.textContent = t("relatedLink");
      linkCell.appendChild(anchor);
    }

    li.append(dateCell(row.date), itemCell, linkCell);
    list.appendChild(li);
  });
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch (_) { return ""; }
}

function renderLinks(rows, assetVersion, imageBase) {
  const container = document.getElementById("quickLinks");
  container.replaceChildren();
  rows.forEach(row => {
    const url = safeUrl(row.url);
    if (!url) return;
    const anchor = document.createElement("a");
    anchor.className = "quick-link";
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    const relativeQr = imageBase && /^qr\/[a-zA-Z0-9_.-]+$/.test(row.image);
    if (relativeQr || safeUrl(row.image)) {
      const image = document.createElement("img");
      const imageUrl = relativeQr ? new URL(row.image, imageBase) : new URL(row.image);
      if (assetVersion && imageBase && imageUrl.origin === new URL(imageBase).origin) {
        imageUrl.searchParams.set("v", assetVersion);
      }
      image.src = imageUrl.href;
      image.alt = t("qrAlt", {label: row.label});
      anchor.appendChild(image);
    }
    const text = document.createElement("span");
    text.className = "quick-link-text";
    for (const [field, className] of [["label", "quick-link-label"], ["hint", "quick-link-hint"]]) {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = row[field] || "";
      text.appendChild(span);
    }
    anchor.appendChild(text);
    container.appendChild(anchor);
  });
  if (!container.childNodes.length) container.textContent = t("emptyLinks");
}

function renderCalendar(calendar, externalLink) {
  const container = document.getElementById("calendarWrap");
  container.replaceChildren();
  const url = safeUrl(calendar.url);
  if (!url) {
    container.textContent = t("emptyCalendar");
    return;
  }
  const frame = document.createElement("iframe");
  frame.src = url;
  frame.title = t("calendarTitle");
  frame.loading = "lazy";
  container.appendChild(frame);
  if (!externalLink) return;
  const anchor = document.createElement("a");
  anchor.className = "calendar-external";
  anchor.href = url;
  anchor.textContent = t("openCalendar");
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  container.appendChild(anchor);
}

function renderBoard(data, appVersion = "", imageBase = resourceBase) {
  const {board, labels} = data;
  applyBoardText(labels);
  renderExams(board.exams);
  renderMatters(board.homework, "homeworkList", "emptyHomework");
  renderMatters(board.matters, "matterList", "emptyMatters");
  renderNotice(board.matters);
  renderLinks(board.links, appVersion, imageBase);
  renderCalendar(board.calendar, Boolean(appVersion));
}

function showBoardError(message) {
  document.getElementById("noticeBar").style.display = "none";
  for (const id of ["examList", "homeworkList", "matterList", "quickLinks", "calendarWrap"]) {
    document.getElementById(id).replaceChildren(element(id.endsWith("List") ? "li" : "p", "status-msg", message));
  }
}
