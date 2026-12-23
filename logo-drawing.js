/* =====================================================
   АНІМАЦІЯ ЛОГОТИПА НА СТОРІНЦІ «ДОКУМЕНТАЦІЇ»
   Логотип стоїть, а час від часу стає кресленням із розмірами
   і знову кольоровим. Малюється на полотні поверх логотипа.
   Стилі — у geometry.css (.logo-drawing). Без цього файлу логотип звичайний.
===================================================== */
(() => {
    // ---- НАЛАШТУВАННЯ ----
    const FIRST = 4;        // через скільки секунд після відкриття сторінки перший показ
    const EVERY = 8;        // раз на скільки секунд повторювати
    const LENGTH = 5;       // скільки секунд триває анімація

    const box = document.querySelector(".header .logo-animation");
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const PAD = 16, LINE = "#eaf3fb", BLUE = "#8fc7f2";
    // частини логотипа: зліва, зверху, ширина (як у style.css)
    const parts = { "logo-base": [0, 0, 1], "roof-dark": [.0249, .1015, .2559], "roof-gray": [.0845, .2428, .165], "roof-red": [.1333, .2671, .3105] };

    const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
    canvas.className = "logo-drawing";
    canvas.setAttribute("aria-hidden", "true");
    let W = 230, H = 51, D = 2, frame = 0, outlines = [], outlineSize = "";

    const clamp = v => Math.max(0, Math.min(1, v)), part = (t, a, b) => clamp((t - a) / (b - a));
    const smooth = x => x * x * (3 - 2 * x);
    const images = () => Object.keys(parts).map(name => [name, box.querySelector(`img[src*="${name}"]`)]).filter(([, img]) => img && img.naturalWidth);

    const place = (g, name, img, dx = 0, dy = 0) => {
        const [x, y, w] = parts[name];
        g.drawImage(img, x * W + dx, y * H + dy, w * W, w * W * img.naturalHeight / img.naturalWidth);
    };
    const drawLogo = () => images().forEach(([name, img]) => place(c, name, img));

    // контур кожної частини тонкою лінією: частина, трохи збільшена, мінус вона сама
    const makeOutlines = () => images().map(([name, img]) => {
        const sheet = document.createElement("canvas"), g = sheet.getContext("2d"), thick = .62 * W / 230;
        sheet.width = canvas.width; sheet.height = canvas.height;
        g.setTransform(D, 0, 0, D, PAD * D, PAD * D); g.imageSmoothingQuality = "high";
        for (let i = 0; i < 12; i++) place(g, name, img, Math.cos(i * Math.PI / 6) * thick, Math.sin(i * Math.PI / 6) * thick);
        g.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 4; i++) place(g, name, img);
        g.globalCompositeOperation = "source-in"; g.fillStyle = LINE; g.fillRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD);
        return sheet;
    });

    const resize = () => {
        W = box.clientWidth; H = box.clientHeight; D = Math.min(3, Math.max(2, devicePixelRatio || 1));
        const size = [W, H, D].join();
        if (size === outlineSize) return;
        outlineSize = size;
        canvas.style.cssText = `left:${-PAD}px;top:${-PAD}px;width:${W + 2 * PAD}px;height:${H + 2 * PAD}px`;
        canvas.width = Math.round((W + 2 * PAD) * D); canvas.height = Math.round((H + 2 * PAD) * D);
        c.imageSmoothingQuality = "high";
        outlines = makeOutlines();
    };

    // малює лише в смузі від x0 до x1
    const inside = (x0, x1, draw) => {
        if (x1 <= x0) return;
        c.save(); c.beginPath(); c.rect(x0, -PAD, x1 - x0, H + 2 * PAD); c.clip(); draw(); c.restore();
    };
    const line = (points, width) => { c.strokeStyle = BLUE; c.lineWidth = width; c.beginPath(); points.forEach(p => c.lineTo(...p)); c.stroke(); };

    // розмірна лінія під логотипом, у розмірах логотипа 230×51; k — наскільки вже накреслена
    const dimension = (from, to, y, k) => {
        const middle = (from + to) / 2, half = (to - from) / 2 * k;
        [from, to].forEach(x => line([[x, 41], [x, 41 + 11 * k]], .6));
        line([[middle - half, y], [middle + half, y]], .7);
        if (k > .95) [[from, 1], [to, -1]].forEach(([x, side]) => {
            c.fillStyle = BLUE; c.beginPath(); c.moveTo(x, y); c.lineTo(x + side * 4, y - 1.4); c.lineTo(x + side * 4, y + 1.4); c.fill();
        });
    };

    // один кадр: t від 0 до 1
    const draw = t => {
        const left = -PAD, right = W + PAD;
        const erase = left + (right - left) * smooth(part(t, .02, .26));    // колір зникає зліва направо
        const paint = left + (right - left) * smooth(part(t, .76, .98));    // і так само повертається
        const dims = smooth(part(t, .28, .43)), seen = 1 - part(t, .72, .79);

        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
        c.setTransform(D, 0, 0, D, PAD * D, PAD * D);
        inside(left, paint, drawLogo);
        inside(erase, right, drawLogo);
        inside(paint, erase, () => { c.setTransform(1, 0, 0, 1, 0, 0); outlines.forEach(sheet => c.drawImage(sheet, 0, 0)); });

        if (dims > 0 && seen > 0) {
            c.save(); c.scale(W / 230, W / 230); c.globalAlpha = seen;
            dimension(5.8, 102, 49.5, dims);
            dimension(104.7, 223, 49.5, dims);
            c.setLineDash([6, 1.6, 1.2, 1.6]); line([[67.5, 13.6 - 20 * dims], [67.5, 27 + 20 * dims]], .6); c.setLineDash([]);   // вісь даху
            c.strokeStyle = BLUE; c.lineWidth = .7; c.beginPath(); c.arc(30.7, 40.3, 19, -.628 * dims, 0); c.stroke();             // кут нахилу
            c.globalAlpha = seen * part(t, .4, .47); c.fillStyle = LINE; c.font = "700 5.6px Manrope, sans-serif"; c.fillText("36°", 51.4, 39.6);
            c.restore();
        }
        // «лінійка», що їде по логотипу
        [[erase, part(t, .02, .26)], [paint, part(t, .76, .98)]].forEach(([x, k]) => { if (k > 0 && k < 1) line([[x, -6], [x, H + 6]], 1); });
    };

    const play = () => {
        cancelAnimationFrame(frame); resize();
        const start = performance.now(); let last = 0;
        const step = now => {
            if (now - last > 14) {      // не частіше 60 кадрів за секунду
                last = now;
                const t = clamp((now - start) / LENGTH / 1000);
                draw(t); box.classList.add("drawing-on");
                if (t >= 1) { box.classList.remove("drawing-on"); return wait(EVERY - LENGTH); }
            }
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    };

    // якщо вкладка схована або шапки не видно, показ чекає
    const wait = seconds => setTimeout(() => !document.hidden && box.getBoundingClientRect().bottom > 0 ? play() : wait(2), seconds * 1000);

    addEventListener("load", () => { box.append(canvas); wait(FIRST); });
})();
