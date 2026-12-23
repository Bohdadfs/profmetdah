/* =====================================================
   СТОРІНКА «ДОКУМЕНТАЦІЇ»: список профілів, креслення, підрахунок листів, друк
   Розміри покрівельних профілів — у products-catalog/product-drawings.js,
   товщини і назви — у products-catalog/products-data.js.
   Тут описані тільки стінові профілі й металочерепиця.
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const list = document.getElementById("profiles-list"), $ = id => document.getElementById(id);
    if (!list || !window.ProfileDrawings) return;

    const repeat = (n, part) => Array.from({ length: n }, () => part).flat();
    const comma = v => String(v).replace(".", ",");

    // ---------- розміри, міліметри
    // стіновий профіль: h — висота, shelf — верхня полиця, slope — схил, low — низ, n — скільки хвиль
    const wall = ({ h, shelf, slope, low, n, first, last, useful, total, from }) => {
        const step = shelf + 2 * slope + low;
        return {
            height: h, useful, total, usefulFrom: from, start: first[0][1], wave: [shelf, slope, low],
            sheet: [...first, ...repeat(n, first.at(-1)[1] ? [[slope, 0], [low, 0], [slope, h], [shelf, h]] : [[slope, h], [shelf, h], [slope, 0], [low, 0]]), ...last],
            from: -.33 * step, to: 1.76 * step,
            top: [[0, shelf, comma(shelf)], [shelf, step, comma(step - shelf)]], bottom: [[shelf + slope, shelf + slope + low, comma(low)]]
        };
    };
    // металочерепиця за documents/geometry.pdf: крок 187, висота 23 + 15
    const tile = () => {
        const step = 187, h = 23, y = x => { const u = Math.abs(((x + step / 2) % step + step) % step - step / 2); return u < 62 ? h * (.5 + .5 * Math.cos(Math.PI * u / 62)) : 0; };
        const wave = [], sheet = [], shift = 40; for (let x = 0; x < step; x += 5) wave.push([x, y(x)]); for (let x = 5; x <= 1200; x += 5) sheet.push([5, y(x - shift)]);
        return { height: h, heightLabel: "23+15", useful: 1120, total: 1200, usefulFrom: shift, start: y(-shift), unit: wave, step, sheet, from: -70, to: 330, top: [[0, step, step]] };
    };

    const OWN = {
        "FA-002": wall({ h: 8, shelf: 52, slope: 5, low: 54, n: 10, first: [[13, 8]], last: [[5, 0], [27, 0]], useful: 1160, total: 1205, from: 13 }),
        "FA-003": wall({ h: 9, shelf: 70, slope: 8.75, low: 18, n: 11, first: [[14, 0]], last: [[8.75, 9], [11.75, 9]], useful: 1160, total: 1195, from: 14 }),
        "FA-004": wall({ h: 14, shelf: 104, slope: 12.5, low: 35, n: 7, first: [[16, 0]], last: [[12.5, 14], [3, 14]], useful: 1150, total: 1180, from: 16 }),
        "FA-005": wall({ h: 16.5, shelf: 69, slope: 18, low: 34, n: 8, first: [[25, 0]], last: [[18, 16.5], [15, 16.5]], useful: 1110, total: 1170, from: 25 }),
        "FA-006": wall({ h: 18, shelf: 70, slope: 18, low: 30, n: 8, first: [[20, 0]], last: [[18, 18], [24, 18]], useful: 1110, total: 1150, from: 20 }),
        // ПС-20 — за documents/geometry.pdf: той самий лист, що ПК-20, іншим боком
        "FA-007": { ...wall({ h: 19, shelf: 64, slope: 22.5, low: 31, n: 8, first: [[17, 0]], last: [[22.5, 19], [.5, 19]], useful: 1120, total: 1160, from: 17 }), top: [[0, 64, 65]], bottom: [[-22.5, 86.5, 110], [86.5, 117.5, 31]] },
        "TILE": tile()
    };
    const DATA = { ...window.ProfileDrawings.data, ...OWN };
    const goods = typeof products === "undefined" ? [] : products;

    const GROUPS = [
        ["Покрівельний профнастил", ["PK-20", "PS-7", "PS-12", "PK-18", "PK-18+", "PK-35", "PK-45", "PK-57", "PK-75", "PK-92"]],
        ["Фальц-настил", ["FN-KL", "FN-TR"]],
        ["Стіновий профнастил", ["FA-002", "FA-003", "FA-004", "FA-005", "FA-006", "FA-007"]],
        ["Металочерепиця", ["TILE"]]
    ];
    const product = code => goods.find(p => p.article === code) || {};
    // «Профнастил несучий ПК-57» → «ПК-57», «Фальц-настил Класік» → «Класік»
    const short = code => code === "TILE" ? "Металочерепиця" : (product(code).name || code).split(" ").at(-1);

    // ---------- список
    const mini = d => {
        const W = 420, step = d.step || d.wave[0] + 2 * d.wave[1] + d.wave[2], unit = d.unit || [[0, d.height], [d.wave[0], d.height], [d.wave[0] + d.wave[1], 0], [d.wave[0] + d.wave[1] + d.wave[2], 0]], pts = [];
        for (let k = -1; k * step < W + step; k++) unit.forEach(([x, h]) => pts.push([k * step + x - d.from * .5, 98 - h]));
        const cut = pts.filter(([x], i) => (pts[i + 1]?.[0] ?? 0) >= 0 && (pts[i - 1]?.[0] ?? 0) <= W);
        return `<svg viewBox="0 0 ${W} 100" aria-hidden="true"><defs><clipPath id="mini"><rect y="-10" width="${W}" height="120"/></clipPath></defs><path clip-path="url(#mini)" d="M${cut.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L")}"/></svg>`;
    };
    GROUPS.forEach(([title, codes]) => {
        const group = document.createElement("div");
        group.className = "profiles-group";
        group.innerHTML = `<h3>${title}</h3><div>${codes.map(c => `<button type="button" data-code="${c}" aria-pressed="false"><span>${short(c)}</span>${mini(DATA[c])}</button>`).join("")}</div>`;
        list.append(group);
    });

    // ---------- креслення
    const plural = n => { const a = n % 10, b = n % 100; return b > 10 && b < 15 ? "листів" : a === 1 ? "лист" : a > 1 && a < 5 ? "листи" : "листів"; };
    let now = "";

    const count = () => {
        const metres = parseFloat($("sheet-width").value.replace(",", ".")), n = Math.ceil(metres * 1000 / DATA[now].useful - 1e-9);
        $("sheet-result").innerHTML = metres > 0 && metres <= 500 ? `<b>${n}</b> ${plural(n)} у ряд` : "Введіть ширину від 0,5 до 500 м";
    };

    const draw = () => {
        // на телефоні креслення компактніше, щоб цифри лишались великими
        const small = $("sheet-drawing").clientWidth < 560, d = DATA[now], W = small ? 360 : 640;
        const wave = d.height * (W - 62) / (d.to - d.from), whole = d.height * (W - 36) / d.total;
        const H = Math.max(small ? 236 : 262, Math.round(wave + whole + (d.bottom2 ? 178 : 164)));     // вищому профілю — вищий аркуш
        $("sheet-drawing").innerHTML = window.ProfileDrawings.draw(d, W, H);
    };

    const show = code => {
        now = code;
        const d = DATA[code], p = product(code), group = GROUPS.find(([, codes]) => codes.includes(code))[0];
        list.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.code === code));
        $("sheet-name").textContent = short(code);
        $("sheet-kind").textContent = code === "TILE" ? "Профіль листа" : (/несучий/.test(p.name) ? "Несучий профнастил" : group);
        $("stamp-name").textContent = code === "TILE" ? short(code) : (p.name || short(code));

        const t = [...(p.thicknesses || [p.thickness])].filter(Boolean), mm = v => comma(v);
        const specs = [["Висота хвилі", d.heightLabel ? "38 мм <small>(23 + 15)</small>" : comma(d.height) + " мм"], ["Корисна ширина", d.useful + " мм"], ["Загальна ширина", d.total + " мм"]];
        if (t.length) specs.push(["Товщина металу", (t.length > 1 ? mm(t[0]) + "–" + mm(t.at(-1)) : mm(t[0])) + " мм"]);
        $("sheet-specs").innerHTML = specs.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
        $("sheet-side").textContent = group.startsWith("Стіновий") ? "Ширина стіни" : "Ширина схилу";
        draw();
        count();
    };

    list.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button) return;
        show(button.dataset.code);
        history.replaceState(null, "", "#" + button.dataset.code);
    });
    $("sheet-width").addEventListener("input", count);

    // посилання виду geometry.html#PK-45 одразу відкриває потрібний профіль
    const asked = decodeURIComponent(location.hash.slice(1));
    show(DATA[asked] ? asked : "PK-20");
    if (DATA[asked]) $("profiles").scrollIntoView();

    let width = innerWidth, timer = 0;
    addEventListener("resize", () => { if (innerWidth === width) return; width = innerWidth; clearTimeout(timer); timer = setTimeout(draw, 200); });

    // ---------- друк
    $("sheet-print").addEventListener("click", () => { document.body.classList.add("print-sheet"); print(); });
    addEventListener("afterprint", () => document.body.classList.remove("print-sheet"));

    document.querySelector('[data-count="profiles"]').textContent = list.querySelectorAll("button").length;
});


// ЗМІСТ СТОРІНКИ: скільки файлів і який розділ зараз на екрані
document.addEventListener("DOMContentLoaded", () => {
    document.querySelector('[data-count="files"]').textContent = document.querySelectorAll("#files-list > li").length;
    document.querySelectorAll(".colors li").forEach(li => { li.querySelector("span").dataset.code = "RAL " + li.querySelector("b").textContent; });

    const links = [...document.querySelectorAll(".docs-nav a")], parts = links.map(a => document.querySelector(a.hash));
    const mark = () => {
        const end = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
        let i = end ? parts.length - 1 : parts.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .4);
        links.forEach((a, k) => a.classList.toggle("active", k === Math.max(0, i)));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
});
