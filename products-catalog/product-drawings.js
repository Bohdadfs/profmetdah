// =====================================================
// КРЕСЛЕННЯ ТОВАРУ ПРИ НАВЕДЕННІ
//
// Щоб додати креслення іншому товару, впиши його артикул нижче.
//   Готова картинка:   "MT-003": { image: "drawings/monterey.png" },
//   Профнастил:        за зразком PK-20, усі розміри в міліметрах
// Товари, яких тут немає, працюють як раніше.
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
    const repeat = (n, part) => Array.from({ length: n }, () => part).flat();

    const DRAWINGS = {
        // height — висота хвилі; sheet — увесь лист зліва направо: [крок, висота];
        // wave — верхня полиця, схил, нижня полиця; top / bottom — розмірні лінії: [від, до, підпис]
        "PK-20": {
            height: 19, useful: 1120, total: 1160, usefulFrom: 27.5, start: 19,
            sheet: [[5, 14], [9, 14], [6, 19], [7.5, 19], ...repeat(8, [[22.5, 0], [64, 0], [22.5, 19], [31, 19]]), [12.5, 8.4]],
            wave: [31, 22.5, 64], from: -46, to: 246,
            top: [[0, 31, 31], [31, 140, 110]], bottom: [[53.5, 117.5, 65]], bottom2: [[-22.5, 193.5, 217]]
        },
        "PS-7": {
            height: 7, useful: 1170, total: 1220, usefulFrom: 28.5, start: 7,
            sheet: [[28.5, 7], ...repeat(10, [[4.5, 0], [19, 0], [4.5, 7], [89, 7]]), [4.5, 0], [17, 0]],
            wave: [89, 4.5, 19], from: -22, to: 246,
            top: [[0, 89, 89], [117, 234, 117]], bottom: [[93.5, 112.5, 19]]
        },
        "PS-12": {
            height: 12, useful: 1120, total: 1205, usefulFrom: 61.5, start: 0,
            sheet: [[41.5, 0], [20, 12], ...repeat(8, [[51, 12], [20, 0], [49, 0], [20, 12]]), [23.5, 12]],
            wave: [51, 20, 49], from: -46, to: 246,
            top: [[0, 51, 51]], bottom: [[140, 211, 71]]
        },
        // профілі з ребром жорсткості описані точками однієї хвилі: unit — [від лівого краю верхньої полиці, висота]
        "PK-18": {
            height: 16.5, useful: 1110, total: 1170, usefulFrom: 21, start: 9,
            sheet: [[7, 0], [14, 16.5], [19, 16.5], [18, 0], ...repeat(8, [[69, 0], [18, 16.5], [34, 16.5], [18, 0]])],
            wave: [34, 18, 69], from: -46, to: 246,
            top: [[0, 34, 34], [34, 173, 139]], bottom: [[52, 121, 69]]
        },
        "PK-18+": {
            height: 18, useful: 1110, total: 1150, usefulFrom: 11, start: 10,
            sheet: [[11, 0], [18, 18], [15, 18], [18, 0], ...repeat(8, [[70, 0], [18, 18], [30, 18], [18, 0]])],
            wave: [30, 18, 70], from: -46, to: 246,
            top: [[0, 30, 30], [30, 166, 136]], bottom: [[48, 118, 70]]
        },
        "PK-45": {
            height: 44, useful: 1040, total: 1080, usefulFrom: 17, start: 44,
            sheet: [[17, 44], ...repeat(5, [[46.5, 0], [34, 0], [8.5, 8], [8.5, 0], [34, 0], [46.5, 44], [30, 44]]), [23, 22]],
            unit: [[0, 44], [30, 44], [76.5, 0], [110.5, 0], [119, 8], [127.5, 0], [161.5, 0]], step: 208, from: -58, to: 262,
            top: [[0, 30, 30], [30, 238, 210]], bottom: [[76.5, 161.5, 85]]
        },
        "PK-57": {
            height: 57, useful: 1000, total: 1040, usefulFrom: 24, start: 57,
            sheet: [[24, 57], ...repeat(4, [[41.5, 0], [50, 0], [11, 11], [11, 0], [50, 0], [41.5, 57], [45, 57]]), [16, 35]],
            unit: [[0, 57], [45, 57], [86.5, 0], [136.5, 0], [147.5, 11], [158.5, 0], [208.5, 0]], step: 250, from: -58, to: 340,
            top: [[0, 45, 40], [45, 295, 250]], bottom: [[86.5, 208.5, 117]]
        },
        "PK-35": {
            height: 35, useful: 1090, total: 1130, usefulFrom: 24, start: 35,
            sheet: [[8, 35], [5, 30], [5, 35], [6, 35], ...repeat(5, [[35.7, 0], [43, 0], [9.5, 8.5], [9.5, 0], [43, 0], [35.7, 35], [41.6, 35]]), [16, 17]],
            unit: [[0, 35], [41.6, 35], [77.3, 0], [120.3, 0], [129.8, 8.5], [139.3, 0], [182.3, 0]], step: 218, from: -50, to: 280,
            top: [[0, 41.6, 35], [41.6, 259.6, 218]], bottom: [[77.3, 182.3, 105]]
        },
        // у ПК-75 і ПК-92 на схилах є уступи — ребра жорсткості: хвиля показана крупніше,
        // тонкою лінією (fine), а лист під нею спрощений до рівних схилів; inner — розмір усередині хвилі
        "PK-75": {
            height: 75, useful: 800, total: 850, usefulFrom: 25, start: 63, fine: true,
            sheet: [[5.5, 75], [39, 75], ...repeat(4, [[33.2, 0], [94.6, 0], [33.2, 75], [39, 75]]), [5.5, 63]],
            unit: [[0, 75], [39, 75], [46.4, 54.6], [55.6, 50], [72.2, 0], [114, 0], [116, 3.5], [119.5, 5], [123, 3.5], [125, 0], [166.8, 0], [183.4, 50], [192.6, 54.6]], step: 200, from: -72, to: 340,
            top: [[0, 39, 40], [39, 239, 200]], inner: [[72.2, 166.8, 95]]
        },
        "PK-92": {
            height: 92, useful: 930, total: 955, usefulFrom: 16, start: 92, fine: true,
            sheet: [[16, 92], ...repeat(3, [[67, 0], [95, 0], [67, 92], [81, 92]]), [9, 82]],
            unit: [[0, 92], [31, 92], [40, 87], [50, 92], [81, 92], [100, 70.5], [130, 22.5], [140, 14.3], [148, 0], [179, 0], [196, 5], [213, 0], [243, 0], [251, 14.3], [261, 22.5], [291, 70.5]], step: 310, from: -72, to: 460,
            top: [[0, 81, 76], [81, 310, 238]], inner: [[148, 243, 105]]
        },
        "FN-KL": {
            height: 19, useful: 1065, total: 1095, usefulFrom: 17, start: 0,
            sheet: [[9.75, 0], [7.25, 19], [10, 19], [7.25, 0], ...repeat(3, [[288, 0], [7.25, 19], [10, 19], [7.25, 0], [18, 0], [7.25, 19], [10, 19], [7.25, 0]]).slice(0, -1), [3, 11]],
            unit: [[0, 19], [10, 19], [17.25, 0], [35.25, 0], [42.5, 19], [52.5, 19], [59.75, 0], [347.75, 0]], step: 355, from: -34, to: 424,
            top: [[0, 355, 355]], bottom: [[17.25, 35.25, 18], [59.75, 347.75, 288]]
        },
        "FN-TR": {
            height: 19, useful: 1065, total: 1095, usefulFrom: 17, start: 0,
            sheet: [[9.75, 0], [7.25, 19], [10, 19], [7.25, 0], ...repeat(3, [[85.2, 0], [2, 2], [19.5, 2], [2, 0], [70.6, 0], [2, 2], [19.5, 2], [2, 0], [85.2, 0], [7.25, 19], [10, 19], [7.25, 0], [18, 0], [7.25, 19], [10, 19], [7.25, 0]]).slice(0, -1), [3, 11]],
            unit: [[0, 19], [10, 19], [17.25, 0], [35.25, 0], [42.5, 19], [52.5, 19], [59.75, 0], [144.95, 0], [146.95, 2], [166.45, 2], [168.45, 0], [239.05, 0], [241.05, 2], [260.55, 2], [262.55, 0], [347.75, 0]], step: 355, from: -34, to: 424,
            top: [[0, 355, 355]], bottom: [[17.25, 35.25, 18], [168.45, 239.05, "70,6"]], bottom2: [[59.75, 347.75, 288]]
        }
    };

    // ---------- малювання
    const n1 = v => v.toFixed(1);
    const tick = (x, y) => `M${n1(x - 4)} ${n1(y + 4)}L${n1(x + 4)} ${n1(y - 4)}`;
    const path = pts => "M" + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L");

    // одна-дві хвилі крупно; нуль — лівий край верхньої полиці
    const wavePoints = d => {
        const [top, slope, low] = d.wave || [];
        const unit = d.unit || [[0, d.height], [top, d.height], [top + slope, 0], [top + slope + low, 0]];
        const step = d.step || top + 2 * slope + low;
        const loop = [...unit, [unit[0][0] + step, unit[0][1]]];
        const h = x => {
            const u = ((x % step) + step) % step, i = loop.findIndex(([a]) => a >= u);
            if (i <= 0) return loop[0][1];
            const [x0, h0] = loop[i - 1], [x1, h1] = loop[i];
            return h0 + (h1 - h0) * (u - x0) / (x1 - x0);
        };
        const pts = [[d.from, h(d.from)], [d.to, h(d.to)]];
        for (let k = -2; k < 5; k++) unit.forEach(([a, b]) => { const x = k * step + a; if (x > d.from && x < d.to) pts.push([x, b]); });
        return pts.sort((a, b) => a[0] - b[0]);
    };

    // розмірна лінія з виносками, підпис над лінією
    const dim = (x0, x1, y, edge, label) => {
        const out = x1 - x0 < 34 ? 7 : 0, past = y > edge ? 5 : -5;
        return `<path class="ext" d="M${n1(x0)} ${n1(edge)}V${n1(y + past)}M${n1(x1)} ${n1(edge)}V${n1(y + past)}"/><path class="dim" d="M${n1(x0 - out)} ${n1(y)}H${n1(x1 + out)}${tick(x0, y)}${tick(x1, y)}"/><text x="${n1((x0 + x1) / 2)}" y="${n1(y - 5)}">${label}</text>`;
    };
    // довга лінія, підпис у розриві
    const wide = (x0, x1, y, edge, label) => {
        const c = (x0 + x1) / 2, half = label.length * 3.7 + 5;
        return `<path class="ext" d="M${n1(x0)} ${n1(edge)}V${n1(y + 5)}M${n1(x1)} ${n1(edge)}V${n1(y + 5)}"/><path class="dim" d="M${n1(x0)} ${n1(y)}H${n1(c - half)}M${n1(c + half)} ${n1(y)}H${n1(x1)}${tick(x0, y)}${tick(x1, y)}"/><text x="${n1(c)}" y="${n1(y + 4)}">${label}</text>`;
    };

    const drawProfile = (d, W, H) => {
        const tight = H < 178, k = (W - 62) / (d.to - d.from);
        const yTop = tight ? 38 : 50, yLow = yTop + d.height * k, X = x => 12 + (x - d.from) * k, Y = h => yLow - h * k;
        const yUp = yTop - 16, xH = W - 24;
        const s = (W - 36) / d.total, yS = H - (tight ? 44 : 48), SX = x => 18 + x * s;
        // у високих профілів нижні розміри піднімаємо, щоб не торкались листа під ними
        const yDown = Math.min(yLow + (tight ? 20 : 24), yS - d.height * s - 9);
        let x = 0; const sheet = [[0, d.start], ...d.sheet.map(([dx, h]) => [x += dx, h])];
        return `<svg class="drawing" viewBox="0 0 ${W} ${H}" role="img" aria-label="Креслення: висота хвилі ${d.height} мм, корисна ширина ${d.useful} мм, загальна ширина ${d.total} мм">
            <path class="line" pathLength="1"${d.fine ? ' style="stroke-width:2"' : ""} d="${path(wavePoints(d).map(([a, h]) => [X(a), Y(h)]))}"/>
            <path class="line thin" pathLength="1" d="${path(sheet.map(([a, h]) => [SX(a), yS - h * s]))}"/>
            <g class="dims">
                ${!tight && d.bottom2 ? d.bottom2.map(([a, b, t]) => dim(X(a), X(b), yDown + 18, yLow + 4, t)).join("") : ""}
                ${d.top.map(([a, b, t]) => dim(X(a), X(b), yUp, yTop - 4, t)).join("")}
                ${(d.bottom || []).map(([a, b, t]) => dim(X(a), X(b), yDown, yLow + 4, t)).join("")}
                ${(d.inner || []).map(([a, b, t]) => dim(X(a), X(b), yLow - 9, yLow - 9, t)).join("")}
                <path class="ext" d="M${n1(X(d.to) + 3)} ${n1(yLow)}H${xH + 6}M${n1(X(d.to) + 3)} ${n1(yTop)}H${xH + 6}"/>
                <path class="dim" d="M${xH} ${n1(yLow + 6)}V${n1(yTop - 6)}${tick(xH, yLow)}${tick(xH, yTop)}"/>
                <text x="${xH}" y="${n1(yTop - 11)}">${d.heightLabel || String(d.height).replace(".", ",")}</text>
                ${wide(SX(d.usefulFrom), SX(d.usefulFrom + d.useful), yS + 16, yS + 4, `корисна ${d.useful}`)}
                ${wide(SX(0), SX(d.total), yS + (tight ? 33 : 35), yS + 4, `загальна ${d.total}`)}
            </g></svg>`;
    };

    // ті самі креслення показує сторінка «Документації» (geometry.html)
    window.ProfileDrawings = { data: DRAWINGS, draw: drawProfile };

    const grid = document.getElementById("catalog-products");
    if (!grid) return;

    // ---------- картки
    const show = (box, on) => {
        box.classList.toggle("show-drawing", on);
        const b = box.querySelector(".drawing-toggle");
        b.textContent = on ? "Фото" : "Креслення"; b.setAttribute("aria-pressed", on);
    };

    const render = box => {
        const d = box.drawingData, old = box.querySelector(".drawing");
        if (old) old.remove();
        if (d.image) {
            box.insertAdjacentHTML("beforeend", '<img class="drawing" alt="Креслення товару" loading="lazy">');
            box.querySelector("img.drawing").src = d.image;
            return;
        }
        const touch = matchMedia("(hover: none)").matches;
        box.insertAdjacentHTML("beforeend", drawProfile(d, box.clientWidth, box.clientHeight - (touch ? 46 : 0)));
    };

    const prepare = card => {
        const code = card.querySelector(".catalog-product-article"), box = card.querySelector(".catalog-product-image");
        const d = code && DRAWINGS[code.textContent.trim()];
        if (!d || !box || box.drawingData) return;
        box.drawingData = d;
        box.classList.add("has-drawing");
        const b = document.createElement("button");
        b.type = "button"; b.className = "drawing-toggle"; b.textContent = "Креслення"; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => show(box, !box.classList.contains("show-drawing")));
        box.appendChild(b);
        render(box);
        card.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") show(box, true); });
        card.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") show(box, false); });
    };

    const prepareAll = () => grid.querySelectorAll(".catalog-product-card").forEach(prepare);
    new MutationObserver(prepareAll).observe(grid, { childList: true });
    prepareAll();

    let timer = 0;
    addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => grid.querySelectorAll(".has-drawing").forEach(render), 200); });
});
