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
        }
    };

    const grid = document.getElementById("catalog-products");
    if (!grid) return;

    // ---------- малювання
    const n1 = v => v.toFixed(1);
    const tick = (x, y) => `M${n1(x - 4)} ${n1(y + 4)}L${n1(x + 4)} ${n1(y - 4)}`;
    const path = pts => "M" + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L");

    // одна-дві хвилі крупно; нуль — лівий край верхньої полиці
    const wavePoints = d => {
        const [top, slope, low] = d.wave, step = top + 2 * slope + low;
        const h = x => {
            const u = ((x % step) + step) % step;
            if (u <= top) return d.height;
            if (u <= top + slope) return d.height * (1 - (u - top) / slope);
            return u <= top + slope + low ? 0 : d.height * (u - top - slope - low) / slope;
        };
        const xs = [d.from, d.to];
        for (let k = -2; k < 5; k++) [0, top, top + slope, top + slope + low].forEach(q => { const x = k * step + q; if (x > d.from && x < d.to) xs.push(x); });
        return xs.sort((a, b) => a - b).map(x => [x, h(x)]);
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
        const yUp = yTop - 16, yDown = yLow + (tight ? 20 : 24), xH = W - 24;
        const s = (W - 36) / d.total, yS = H - (tight ? 44 : 48), SX = x => 18 + x * s;
        let x = 0; const sheet = [[0, d.start], ...d.sheet.map(([dx, h]) => [x += dx, h])];
        return `<svg class="drawing" viewBox="0 0 ${W} ${H}" role="img" aria-label="Креслення: висота хвилі ${d.height} мм, корисна ширина ${d.useful} мм, загальна ширина ${d.total} мм">
            <path class="line" pathLength="1" d="${path(wavePoints(d).map(([a, h]) => [X(a), Y(h)]))}"/>
            <path class="line thin" pathLength="1" d="${path(sheet.map(([a, h]) => [SX(a), yS - h * s]))}"/>
            <g class="dims">
                ${!tight && d.bottom2 ? d.bottom2.map(([a, b, t]) => dim(X(a), X(b), yDown + 18, yLow + 4, t)).join("") : ""}
                ${d.top.map(([a, b, t]) => dim(X(a), X(b), yUp, yTop - 4, t)).join("")}
                ${d.bottom.map(([a, b, t]) => dim(X(a), X(b), yDown, yLow + 4, t)).join("")}
                <path class="ext" d="M${n1(X(d.to) + 3)} ${n1(yLow)}H${xH + 6}M${n1(X(d.to) + 3)} ${n1(yTop)}H${xH + 6}"/>
                <path class="dim" d="M${xH} ${n1(yLow + 6)}V${n1(yTop - 6)}${tick(xH, yLow)}${tick(xH, yTop)}"/>
                <text x="${xH}" y="${n1(yTop - 11)}">${d.height}</text>
                ${wide(SX(d.usefulFrom), SX(d.usefulFrom + d.useful), yS + 16, yS + 4, `корисна ${d.useful}`)}
                ${wide(SX(0), SX(d.total), yS + (tight ? 33 : 35), yS + 4, `загальна ${d.total}`)}
            </g></svg>`;
    };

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
