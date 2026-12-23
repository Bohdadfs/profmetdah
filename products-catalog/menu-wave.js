/* =====================================================
   МЕНЮ КАТЕГОРІЙ: два листи внахлест
   Низ вибраного рядка — хвиля профілю: темний лист, під ним червоний.
   Форма залежить від категорії й плавно переходить з однієї в іншу.
   Стилі — у menu-wave.css. Якщо скрипт не завантажився, меню лишається звичайним.
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const menu = document.querySelector(".catalog-section .catalog-categories");
    if (!menu) return;

    const NS = "http://www.w3.org/2000/svg", POINTS = 240;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const buttons = [...menu.querySelectorAll(".category-button")];
    const active = () => menu.querySelector(".category-button.active") || buttons[0];

    // ---------- форма хвилі: 1 — верх, 0 — низ
    const trapezoid = (top, slope) => x =>
        x < top ? 1 : x < top + slope ? 1 - (x - top) / slope : x < 1 - slope ? 0 : (x - 1 + slope) / slope;

    const FORMS = {
        "metal-tile":  { wave: x => (.5 + .5 * Math.cos(x * 2 * Math.PI)) ** .75, count: 5, height: 1 },   // черепиця
        "profnastil":  { wave: trapezoid(.24, .16), count: 5, height: 1 },                                 // профнастил
        "facade":      { wave: trapezoid(.42, .08), count: 9, height: .75 },                               // стіновий лист
        "accessories": { wave: x => Math.abs(x - .5) * 2, count: 18, height: .7 }                          // різьба самореза
    };

    const curves = Object.fromEntries(buttons.map(button => {
        const form = FORMS[button.dataset.category] || FORMS.profnastil;
        const points = Float32Array.from({ length: POINTS + 1 }, (_, i) =>
            form.wave((i / POINTS * form.count + .12) % 1) * form.height);
        return [button.dataset.category, points];
    }));

    const stateOf = button => ({ y: button.offsetTop, h: button.offsetHeight, wave: curves[button.dataset.category] });

    // ---------- малюнок
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "menu-wave");
    svg.setAttribute("aria-hidden", "true");
    const sheets = '<path class="sheet-red"/><path class="sheet-dark"/><path class="sheet-gap"/>';
    svg.innerHTML = `<g class="menu-wave-hint">${sheets}</g><g class="menu-wave-now">${sheets}</g>`;
    menu.append(svg);
    menu.classList.add("has-wave");
    const hint = svg.querySelector(".menu-wave-hint"), current = svg.querySelector(".menu-wave-now");

    const draw = (group, state) => {
        const W = menu.clientWidth, HEIGHT = 13;
        // в останньому рядку хвиля трохи нижче, щоб не перетинати рамку меню
        const last = 4 * Math.max(0, Math.min(1, (state.y + state.h - menu.clientHeight + 24) / 24));
        const line = drop => Array.from(state.wave, (v, i) =>
            `${(-1 + (W + 2) * i / POINTS).toFixed(1)} ${(state.y + state.h + drop + last - v * HEIGHT).toFixed(1)}`);
        const sheet = drop => `M-1 ${state.y}H${W + 1}L${line(drop).reverse().join("L")}Z`;
        group.children[0].setAttribute("d", sheet(16));
        group.children[1].setAttribute("d", sheet(7));
        group.children[2].setAttribute("d", "M" + line(8).join("L"));
    };

    // ---------- рух
    let now = null, frame = 0, moving = false;

    const move = instantly => {
        cancelAnimationFrame(frame);
        const button = active(), from = now, start = performance.now();
        const jump = instantly || !from || calm.matches;

        const step = time => {
            const x = jump ? 1 : Math.min(1, (time - start) / 620);
            const to = stateOf(button);
            const slide = jump ? 1 : 1 - (1 - x) ** 3 * Math.cos(x * 4.6);
            const q = jump ? 1 : Math.min(1, x * 1.35), bend = q * q * (3 - 2 * q);
            now = jump ? to : {
                y: from.y + (to.y - from.y) * slide,
                h: from.h + (to.h - from.h) * bend,
                wave: to.wave.map((v, i) => from.wave[i] + (v - from.wave[i]) * bend)
            };
            draw(current, now);
            moving = x < 1;
            if (moving) frame = requestAnimationFrame(step);
        };
        step(start);
    };

    // вибрали іншу категорію
    let chosen = active();
    new MutationObserver(() => {
        if (active() === chosen) return;
        chosen = active();
        hint.classList.remove("on");
        move();
    }).observe(menu, { subtree: true, attributes: true, attributeFilter: ["class"] });

    // під мишкою блідо видно форму іншої категорії
    buttons.forEach(button => {
        button.addEventListener("pointerenter", event => {
            if (event.pointerType === "touch" || button === active()) return;
            draw(hint, stateOf(button));
            hint.classList.add("on");
        });
        button.addEventListener("pointerleave", () => hint.classList.remove("on"));
    });

    // змінилась ширина меню або довантажився шрифт
    new ResizeObserver(() => { if (!moving) move(true); }).observe(menu);
    document.fonts?.ready.then(() => { if (!moving) move(true); });
    move(true);
});
