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
    if (quoted) throw new Error('試算表 CSV 引號不完整');
    if (cell !== '' || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }
    return rows;
}

function parseBoardSheet(text) {
    const [header = [], ...rows] = parseCsv(text);
    const columns = ["類別", "日期", "科目", "範圍", "內容", "名稱", "網址", "圖片", "提示"];
    const index = Object.fromEntries(columns.map(name => [name, header.indexOf(name)]));
    for (const name of columns) {
        if (index[name] < 0 || header.lastIndexOf(name) !== index[name]) {
            throw new Error(`試算表缺少或重複「${name}」欄`);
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
                throw new Error(`試算表第 ${i + 2} 列的類別無效`);
            }
            const date = get("日期");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                throw new Error(`試算表第 ${i + 2} 列的日期須為 yyyy-mm-dd`);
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

async function loadBoardSheet(sheetId, signal) {
    const url = new URL(`https://docs.google.com/spreadsheets/d/${sheetId}/export`);
    url.searchParams.set("format", "csv");
    url.searchParams.set("v", String(Date.now()));
    const response = await fetch(url.href, {cache: "no-store", credentials: "omit", signal});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseBoardSheet(await response.text());
}
