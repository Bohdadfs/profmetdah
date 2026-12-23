/* =====================================================
   АНІМАЦІЇ ЛОГОТИПА (тільки сторінка каталогу)
   Логотип стоїть, а час від часу оживає. Покази йдуть по черзі:
   1) книжка — замість напису з'являється каталог і гортається;
   2) монтаж даху — червоний дах збирається шарами.
   Малюється на полотні поверх логотипа.
   Без цього файлу логотип працює як звичайно.
===================================================== */
(() => {
    // ---- НАЛАШТУВАННЯ ----
    const FIRST = 6;            // через скільки секунд після відкриття сторінки перший показ
    const EVERY = 20;           // раз на скільки секунд починається наступна анімація
    const BOOK = 10.4;          // скільки секунд триває книжка
    const ROOF = 8.8;           // скільки секунд триває монтаж даху
    const PHOTOS = "logo-products.webp";    // 12 товарів однією картинкою: 4 в ряд, 3 ряди
    const SPREADS = [[0, 3], [1, 4], [2, 5], [6, 7], [9, 10]];   // розвороти: номери товарів зліва і справа (рахунок з 0)

    const box = document.querySelector(".header .logo-animation");
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const folder = document.currentScript.src;
    const PAD = 16, WORD = 850 / 2048;      // запас навколо логотипа; де в logo-base.png починається напис
    const RED = "#c83232", DARK = "#8e211d", PAGE_W = 45, PAGE_H = 42;
    // частини логотипа: зліва, зверху, ширина (як у style.css)
    const parts = { "logo-base": [0, 0, 1], "roof-dark": [.0249, .1015, .2559], "roof-gray": [.0845, .2428, .165], "roof-red": [.1333, .2671, .3105] };

    const canvas = document.createElement("canvas"), c = canvas.getContext("2d"), photos = new Image();
    canvas.className = "logo-book";
    canvas.setAttribute("aria-hidden", "true");
    let W = 230, H = 51, D = 2, frame = 0;

    const clamp = v => Math.max(0, Math.min(1, v)), part = (t, a, b) => clamp((t - a) / (b - a));
    const smooth = x => x * x * (3 - 2 * x), fast = x => x ** 3, back = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
    const rect = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };

    const resize = () => {
        W = box.clientWidth; H = box.clientHeight; D = Math.min(3, Math.max(2, devicePixelRatio || 1));
        canvas.style.cssText = `left:${-PAD}px;top:${-PAD}px;width:${W + 2 * PAD}px;height:${H + 2 * PAD}px`;
        canvas.width = Math.round((W + 2 * PAD) * D); canvas.height = Math.round((H + 2 * PAD) * D);
        c.imageSmoothingQuality = "high";
    };

    const clear = () => {
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
        c.setTransform(D, 0, 0, D, PAD * D, PAD * D);
    };

    // логотип: word — видимість напису, skip — яку частину не малювати
    const drawLogo = (word = 1, skip = "") => {
        for (const img of box.querySelectorAll("img")) {
            const name = Object.keys(parts).find(k => img.src.includes(k));
            if (!name || name === skip || !img.naturalWidth) continue;
            const [x, y, w] = parts[name], h = w * W * img.naturalHeight / img.naturalWidth;
            if (name !== "logo-base") { c.drawImage(img, x * W, y * H, w * W, h); continue; }
            const cut = img.naturalWidth * WORD;
            c.drawImage(img, 0, 0, cut, img.naturalHeight, 0, 0, WORD * W, h);
            c.globalAlpha = word;
            c.drawImage(img, cut, 0, img.naturalWidth - cut, img.naturalHeight, WORD * W, 0, W - WORD * W, h);
            c.globalAlpha = 1;
        }
    };

    // ---------- 1. КНИЖКА ----------

    // одна сторінка: side 0 — ліва, 1 — права
    const drawPage = (photo, side) => {
        const x = side ? 0 : -PAGE_W, shade = c.createLinearGradient(0, 0, side ? PAGE_W : -PAGE_W, 0);
        shade.addColorStop(0, "#c9d0d7"); shade.addColorStop(.16, "#fff"); shade.addColorStop(1, "#f1f4f7");
        rect(x, -PAGE_H / 2, PAGE_W, PAGE_H, shade);
        const cell = photos.naturalWidth / 4, high = cell * 2 / 3;
        c.drawImage(photos, photo % 4 * cell, Math.floor(photo / 4) * high, cell, high, x + PAGE_W / 2 - 19, -4.5 - 38 / 3, 38, 38 * 2 / 3);
        rect(x + 5, 12, 20, 1.7, RED); rect(x + 5, 15.4, 30, 1.2, "#aab4be");
    };

    const drawCover = () => {
        rect(0, -PAGE_H / 2 - 1.2, PAGE_W + 1.2, PAGE_H + 2.4, RED); rect(2.6, -PAGE_H / 2 - 1.2, .8, PAGE_H + 2.4, DARK);
        c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(13, -4); c.lineTo(24, -12); c.lineTo(35, -4); c.stroke();
        rect(21.6, -4.4, 4.8, 4.8, "#fff");
        c.font = "800 7.6px Manrope, sans-serif"; c.textAlign = "center"; c.fillText("КАТАЛОГ", 24, 11);
    };

    // лист, що перегортається: k від 0 (лежить справа) до 1 (лежить зліва)
    const turn = (k, draw) => {
        c.save();
        c.transform(Math.abs(Math.cos(Math.PI * k)) + .001, (k < .5 ? -1 : 1) * Math.sin(Math.PI * k) * .16, 0, 1, 0, 0);
        draw();
        rect(k < .5 ? 0 : -PAGE_W, -PAGE_H / 2, PAGE_W, PAGE_H, `rgba(20,28,38,${Math.sin(Math.PI * k) * .28})`);
        c.restore();
    };

    // один кадр: t від 0 до 1
    const drawBook = t => {
        const show = back(part(t, .03, .1)) * (1 - part(t, .91, .96) ** 3);
        const word = 1 - smooth(part(t, .01, .06)) * (1 - smooth(part(t, .93, .98)));
        const open = smooth(part(t, .14, .22)) * (1 - smooth(part(t, .83, .9)));
        const flips = SPREADS.slice(1).map((_, i) => .29 + i * .52 / (SPREADS.length - 1)).map(a => smooth(part(t, a, a + .09)));
        const done = flips.filter(q => q >= 1).length, flip = flips.find(q => q > 0 && q < 1) || 0;

        clear(); drawLogo(word);
        if (show <= .02) return;

        c.scale(W / 230, W / 230); c.translate(143 + 22 * open, 26); c.scale(show, show);
        if (open > .5) rect(-PAGE_W - 1.2, -PAGE_H / 2 - 1.2, PAGE_W * 2 + 2.4, PAGE_H + 2.4, DARK);
        else rect(-.6, -PAGE_H / 2 - 1.2, PAGE_W + 1.8, PAGE_H + 2.4, DARK);
        drawPage(SPREADS[done + (flip ? 1 : 0)][1], 1);
        if (open >= 1) drawPage(SPREADS[done][0], 0);
        else turn(open, open > .5 ? () => drawPage(SPREADS[done][0], 0) : drawCover);
        if (flip) turn(flip, () => flip < .5 ? drawPage(SPREADS[done][1], 1) : drawPage(SPREADS[done + 1][0], 0));
    };

    // ---------- 2. МОНТАЖ ДАХУ ----------

    // точка на червоному даху в розмірах логотипа 230×51: side 0 — лівий схил, 1 — правий;
    // u — від карниза (0) до коника (1), v — від низу (0) до верху (1) смуги даху
    const spot = (side, u, v) => {
        const [topX, topY, lowX, lowY] = side ? [102, 39.1, 90.8, 39.1] : [30.7, 40.3, 40.9, 40.5];
        const ax = lowX + (67.5 - lowX) * u, ay = lowY + (21.7 - lowY) * u, bx = topX + (67.5 - topX) * u, by = topY + (13.6 - topY) * u;
        return [ax + (bx - ax) * v, ay + (by - ay) * v];
    };
    const path = points => { c.beginPath(); points.forEach(p => c.lineTo(...p)); };
    const strip = (side, u0, u1, v0, v1) => path([spot(side, u0, v0), spot(side, u1, v0), spot(side, u1, v1), spot(side, u0, v1)]);
    const layer = (side, u0, u1, v0, v1, color) => { strip(side, u0, u1, v0, v1); c.fillStyle = color; c.fill(); };
    const stroke = (points, color, width) => { path(points); c.strokeStyle = color; c.lineWidth = width; c.stroke(); };

    const SHEETS = 4;   // листів на кожному схилі

    const drawRoof = t => {
        const red = box.querySelector('img[src*="roof-red"]'), [px, py, pw] = parts["roof-red"], k = 230 / W;
        const redRoof = () => c.drawImage(red, px * W * k, py * H * k, pw * 230, pw * 230 * red.naturalHeight / red.naturalWidth);
        const ready = part(t, .9, .93);     // у кінці листи плавно стають звичайним дахом
        clear(); drawLogo(1, "roof-red"); c.scale(1 / k, 1 / k);

        for (const side of [0, 1]) {
            // крокви, плівка, решетування
            if (t > .16 && ready < 1) {
                const wood = smooth(part(t, .17, .28)), film = smooth(part(t, .3, .4));
                if (wood > 0) { layer(side, 0, wood, 0, .4, "#c58c50"); stroke([spot(side, 0, .2), spot(side, wood, .2)], "#a06c37", .5); }
                if (film > 0) layer(side, 0, film, .4, .56, "#56b1ff");
                for (let i = 0; i < 8; i++) {
                    const up = back(part(t, .42 + i * .014, .46 + i * .014));
                    if (up > 0) layer(side, .03 + i * .12, .085 + i * .12, .56, .56 + .24 * up, "#eac08a");
                }
            }
            // листи: спочатку знімаються від коника донизу, потім лягають від карниза догори
            for (let i = 0; i < SHEETS; i++) {
                const off = t < .3, away = fast(part(t, .02 + (SHEETS - 1 - i) * .022, .1 + (SHEETS - 1 - i) * .022)), on = part(t, .56 + i * .075, .635 + i * .075);
                const alpha = off ? 1 - away : clamp(on * 3), dy = off ? -26 * away : -24 * (1 - back(on)), dx = (side ? 1 : -1) * (off ? 16 * away : 9 * (1 - back(on)));
                if (alpha <= 0) continue;
                c.save(); c.globalAlpha = alpha; c.translate(dx, dy);
                strip(side, i / SHEETS - (i ? .004 : .05), (i + 1) / SHEETS + (i === SHEETS - 1 ? .03 : .004), -.06, 1.06); c.save(); c.clip(); redRoof(); c.restore();
                if (!off && i && ready < 1) { c.globalAlpha = alpha * (1 - ready); stroke([spot(side, i / SHEETS, .06), spot(side, i / SHEETS, .94)], "rgba(255,190,180,.75)", .5); }
                c.restore();
            }
        }
        if (ready > 0) { c.globalAlpha = ready; redRoof(); c.globalAlpha = 1; }
    };

    // ---------- ПОКАЗ ПО ЧЕРЗІ ----------

    const SHOWS = [[drawBook, BOOK], [drawRoof, ROOF]];
    let turnNumber = 0;

    const play = () => {
        const [draw, length] = SHOWS[turnNumber++ % SHOWS.length];
        cancelAnimationFrame(frame); resize();
        const start = performance.now(); let last = 0;
        const step = now => {
            if (now - last > 14) {      // не частіше 60 кадрів за секунду
                last = now; const t = clamp((now - start) / length / 1000);
                draw(t); box.classList.add("book-on");
                if (t >= 1) { box.classList.remove("book-on"); return wait(Math.max(1, EVERY - length)); }
            }
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    };

    // якщо вкладка схована або шапки не видно, показ пропускаємо
    const wait = seconds => setTimeout(() => !document.hidden && box.getBoundingClientRect().bottom > 0 ? play() : wait(3), seconds * 1000);

    photos.onload = () => { box.append(canvas); wait(FIRST); };
    addEventListener("load", () => { photos.src = new URL(PHOTOS, folder); });
})();
