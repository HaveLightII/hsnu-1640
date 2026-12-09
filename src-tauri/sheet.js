function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;

    for (let index = text.charCodeAt(0) === 0xfeff ? 1 : 0; index < text.length; index += 1) {
        const ch = text[index];
        if (quoted) {
            if (ch !== '"') {
                cell += ch;
            } else if (text[index + 1] === '"') {
                cell += '"';
                index += 1;
            } else {
                quoted = false;
            }
        } else if (ch === '"') {
            quoted = true;
        } else if (ch === ',') {
            row.push(cell);
            cell = '';
        } else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && text[index + 1] === '\n') {
                index += 1;
            }
            row.push(cell);
            rows.push(row);
            row = [];
            cell = '';
        } else {
            cell += ch;
        }
    }
    if (quoted) throw new SheetError("csvQuotes");
    if (cell !== '' || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }
    return rows;
}

function parseBoardSheet(csv) {
    const [header = [], ...rows] = parseCsv(csv);
    const columns = ["類別", "日期", "科目", "範圍", "內容", "名稱", "網址", "圖片", "提示"];
    const index = Object.fromEntries(columns.map(name => [name, header.indexOf(name)]));
    for (const name of columns) {
        if (index[name] < 0 || header.lastIndexOf(name) !== index[name]) {
            throw new SheetError("boardColumn", {column: name});
        }
    }

    const board = {exams: [], homework: [], matters: [], links: [], calendar: {url: ""}};
    rows.forEach((cells, i) => {
        if (cells.every(value => !value.trim())) return;
        const get = name => (cells[index[name]] || "").trim();
        const type = get("類別");
        const url = get("網址");
        if (type === "行事曆") {
            board.calendar.url = url;
        } else if (type === "連結") {
            board.links.push({label: get("名稱"), url, image: get("圖片"), hint: get("提示")});
        } else {
            if (!["小考", "作業", "事項"].includes(type)) {
                throw new SheetError("boardType", {row: i + 2});
            }
            const date = get("日期");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                throw new SheetError("boardDate", {row: i + 2});
            }
            if (type === "小考") {
                board.exams.push({date, subject: get("科目"), range: get("範圍")});
            } else {
                const list = type === "作業" ? board.homework : board.matters;
                list.push({date, item: get("內容"), link: url});
            }
        }
    });
    return board;
}

class SheetError extends Error {
    constructor(key, values) {
        super(key);
        this.values = values;
    }
}

function parseInterfaceText([header = [], ...rows]) {
    const keyIndex = header.indexOf("鍵");
    const textIndex = header.indexOf("文字");
    if (keyIndex < 0 || textIndex < 0 ||
        header.lastIndexOf("鍵") !== keyIndex || header.lastIndexOf("文字") !== textIndex) {
        throw new SheetError("textColumns");
    }
    const labels = Object.create(null);
    rows.forEach((cells, i) => {
        if (cells.every(value => !value.trim())) return;
        const key = (cells[keyIndex] || "").trim();
        if (!key || key in labels) throw new SheetError("textKey", {row: i + 2});
        labels[key] = cells[textIndex] || "";
    });
    return labels;
}

async function fetchCsv(url, signal) {
    const response = await fetch(url.href, {cache: "no-store", credentials: "omit", signal});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
}

function readSheetText(csv, defaults, requireText) {
    const rows = parseCsv(csv);
    // Google returns the first worksheet when the requested name doesn't exist.
    if (!requireText && rows[0]?.includes("類別") && !rows[0].includes("鍵")) {
        parseBoardSheet(csv);
        return {labels: defaults, legacy: true};
    }
    const labels = parseInterfaceText(rows);
    for (const key of Object.keys(defaults)) {
        if (key in labels) continue;
        // Boards and snapshots created before subscriptions have no wording for these controls.
        if (key.startsWith("subscriptions.")) labels[key] = defaults[key];
        else throw new SheetError("missingText", {key});
    }
    return {labels, legacy: false};
}

async function fetchBoardSnapshot(sheetId, defaults, {signal, requireText = false, onText} = {}) {
    const base = `https://docs.google.com/spreadsheets/d/${sheetId}/`;
    const board = new URL("export?format=csv", base);
    const labels = new URL("gviz/tq", base);
    labels.search = new URLSearchParams({tqx: "out:csv", sheet: "介面文字", headers: "1"});
    const version = String(Date.now());
    for (const url of [board, labels]) url.searchParams.set("v", version);

    const textRequest = fetchCsv(labels, signal).then(textCsv => {
        const text = readSheetText(textCsv, defaults, requireText);
        if (onText) onText(text.labels);
        return {textCsv, text};
    });
    const [boardResponse, textResponse] = await Promise.allSettled([fetchCsv(board, signal), textRequest]);
    if (textResponse.status === "rejected") throw textResponse.reason;
    if (boardResponse.status === "rejected") throw boardResponse.reason;
    const boardCsv = boardResponse.value;
    const {textCsv, text} = textResponse.value;
    return {
        snapshot: {boardCsv, textCsv, savedAt: Date.now()},
        data: {board: parseBoardSheet(boardCsv), ...text}
    };
}
