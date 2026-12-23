/* =====================================================
   ДЕКОР КАТАЛОГУ (Д1–Д8), демо
   Вмикається атрибутом data-decor на <body>: data-decor="d1 d2 d5"
   d1 край банера, d2 край підвалу, d3 картка-лист, d4 саморізи,
   d5 профіль у картці, d6 металеві заголовки, d7 хвиля під заголовком, d8 краї екрана.
   Форма хвилі залежить від вибраної категорії, як у меню.
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const section = document.querySelector(".catalog-section"), intro = document.querySelector(".catalog-intro"), footer = document.querySelector("body > footer"), grid = document.getElementById("catalog-products");
    if (!section || !grid) return;
    const NS = "http://www.w3.org/2000/svg", calm = matchMedia("(prefers-reduced-motion: reduce)");

    // ---------- форма хвилі: ширина однієї хвилі в пікселях, 1 — верх, 0 — низ
    const trap = (top, slope) => x => x < top ? 1 : x < top + slope ? 1 - (x - top) / slope : x < 1 - slope ? 0 : (x - 1 + slope) / slope;
    const FORM = {
        "metal-tile": { f: x => (.5 + .5 * Math.cos(x * 2 * Math.PI)) ** .75, w: 92, a: 1 }, "profnastil": { f: trap(.24, .16), w: 104, a: 1 },
        "facade": { f: trap(.42, .08), w: 58, a: .8 }, "accessories": { f: x => Math.abs(x - .5) * 2, w: 26, a: .75 }
    };
    const category = () => document.querySelector(".category-button.active")?.dataset.category || "profnastil";
    let from = category(), to = from, bend = 1, frame = 0;
    const one = (c, x, k) => { const q = FORM[c] || FORM.profnastil; return q.f(((x / (q.w * k)) % 1 + 1.12) % 1) * q.a; };
    const at = (x, k = 1) => bend >= 1 ? one(to, x, k) : one(from, x, k) * (1 - bend) + one(to, x, k) * bend;
    const row = (W, k = 1, step = 4) => { const out = []; for (let x = 0; x < W; x += step) out.push([x, at(x, k)]); out.push([W, at(W, k)]); return out; };
    const across = (pts, y, amp) => pts.map(([x, v]) => `${x} ${(y - v * amp).toFixed(1)}`).join("L");
    const down = (pts, x, amp) => pts.map(([y, v]) => `${(x + v * amp).toFixed(1)} ${y}`).join("L");
    const flip = pts => [...pts].reverse();
    const make = (cls, parent, n, first) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("class", "decor " + cls); s.setAttribute("aria-hidden", "true"); s.innerHTML = "<path/>".repeat(n); first ? parent.prepend(s) : parent.append(s); return s; };
    const set = (s, ...d) => d.forEach((v, i) => s.children[i].setAttribute("d", v));

    // ---------- елементи
    const top = make("decor-top", intro, 3), low = footer && make("decor-low", footer, 2), edge = make("decor-edge", section, 3), left = make("decor-side left", section, 2), right = make("decor-side right", section, 2);
    const h2 = section.querySelector(".catalog-heading h2"), title = make("decor-title", h2.parentElement, 2); h2.after(title);
    section.querySelectorAll(".catalog-categories, .catalog-filters, .catalog-stats").forEach(box => ["lt", "rt", "rb", "lb"].forEach(k => { const e = document.createElement("i"); e.className = "decor-screw " + k; e.setAttribute("aria-hidden", "true"); box.append(e); }));
    let card = null;

    const drawEdge = () => { if (!card) return; const W = card.offsetWidth + 1, p = row(W, .62, 3), y = 15; set(edge, `M0 -1L${across(p, y + 11, 11)}L${W} -1Z`, `M0 -2V${y - at(0, .62) * 11}L${across(p, y, 11)}L${W} -2Z`, "M" + across(p, y, 11)); };
    const draw = () => {
        const on = document.body.dataset.decor || "", W = document.documentElement.clientWidth;
        if (on.includes("d1")) { const p = row(W), y = 24, H = 50; set(top, `M0 ${H}L${across(p, y + 13, 15)}L${W} ${H}Z`, `M${across(p, y + 3, 15)}L${across(flip(p), y + 13, 15)}Z`, "M" + across(p, y + 1.5, 15)); }
        if (low && on.includes("d2")) { const p = row(W), y = 30, H = 42; set(low, `M0 ${H}L${across(p, y, 15)}L${W} ${H}Z`, `M${across(p, y - 13, 15)}L${across(flip(p), y - 3, 15)}Z`); }
        if (on.includes("d7")) { const p = row(330, .56, 2); set(title, "M" + across(p, 12, 9), "M" + across(p, 19, 9)); }
        if (on.includes("d8") && W >= 1300) { const H = section.offsetHeight, p = row(H, .8, 5); set(left, `M0 0L${down(p, 10, 11)}L0 ${H}Z`, `M${down(p, 13, 11)}L${down(flip(p), 21, 11)}Z`); set(right, `M0 0L${down(p, 10, 11)}L0 ${H}Z`, `M${down(p, 13, 11)}L${down(flip(p), 21, 11)}Z`); }
        if (on.includes("d3")) drawEdge();
    };

    // ---------- Д5: справжній профіль у картці, усі в одному масштабі
    const WALL = { "FA-002": [52, 5, 54, 8], "FA-003": [70, 8.75, 18, 9], "FA-004": [104, 12.5, 35, 14], "FA-005": [69, 18, 34, 16.5], "FA-006": [70, 18, 30, 18], "FA-007": [65, 22.5, 31, 19] };
    const lines = () => {
        if (!(document.body.dataset.decor || "").includes("d5")) return; const cards = [...grid.children].filter(c => c.classList.contains("catalog-product-card")), MM = 520, tile = category() === "metal-tile";
        const list = cards.map(c => {
            const code = c.querySelector(".catalog-product-article")?.textContent.trim(), d = c.querySelector(".catalog-product-image").drawingData, w = WALL[code]; if (tile) return { c, tile };
            const [t, s, l, h] = d?.wave ? [...d.wave, d.height] : w || [], unit = d?.unit || (t && [[0, h], [t, h], [t + s, 0], [t + s + l, 0]]); return unit ? { c, unit, step: d?.step || t + 2 * s + l, h: d?.height || h } : { c };
        });
        const tall = Math.max(0, ...list.map(q => q.h || 0));
        list.forEach(({ c, unit, step, tile }) => {
            let s = c.querySelector(".decor-line"); if (!unit && !tile) return s?.remove(); const info = c.querySelector(".catalog-product-info"), W = Math.round(c.clientWidth - 2 * parseFloat(getComputedStyle(info).paddingLeft)), k = W / MM, H = tile ? 26 : Math.ceil(tall * k) + 12;
            if (!s) s = make("decor-line", info, 2, true); s.setAttribute("width", W); s.setAttribute("height", H); s.setAttribute("viewBox", `0 0 ${W} ${H}`);
            const pts = []; if (tile) for (let x = 2; x <= W - 2; x += 3) pts.push([x, H - 9 - one("metal-tile", x, W / 460) * 12]); else for (let n = -1; n * step < MM + step; n++) unit.forEach(([x, h]) => { const X = 2 + (n * step + x + 16) * k; if (X > 2 && X < W - 2) pts.push([X, H - 8 - h * k]); });
            if (!tile) { const y = x => { const u = (((x - 2) / k - 16) % step + step) % step, loop = [...unit, [step, unit[0][1]]], j = loop.findIndex(([a]) => a >= u), a = loop[Math.max(0, j - 1)], b = loop[Math.max(0, j)]; return H - 8 - (a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1)) * k; }; pts.unshift([2, y(2)]); pts.push([W - 2, y(W - 2)]); }
            const l = dy => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${(y + dy).toFixed(1)}`).join("L"); set(s, l(5), l(0));
        });
    };

    // ---------- події
    const change = () => { const c = category(); if (c === to) return; from = to; to = c; const t0 = performance.now(); cancelAnimationFrame(frame); const step = t => { const x = calm.matches ? 1 : Math.min(1, (t - t0) / 620); bend = x * x * (3 - 2 * x); draw(); if (x < 1) frame = requestAnimationFrame(step); }; step(t0); };
    new MutationObserver(change).observe(section.querySelector(".catalog-categories"), { subtree: true, attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => { card = null; section.append(edge); edge.classList.remove("on"); lines(); requestAnimationFrame(draw); }).observe(grid, { childList: true });
    new MutationObserver(() => { lines(); draw(); }).observe(document.body, { attributes: true, attributeFilter: ["data-decor"] });
    grid.addEventListener("pointerover", e => { const c = e.target.closest(".catalog-product-card"); if (!c || c === card || !(document.body.dataset.decor || "").includes("d3")) return; card = c; edge.classList.remove("on"); c.append(edge); drawEdge(); requestAnimationFrame(() => edge.classList.add("on")); });
    grid.addEventListener("pointerleave", () => { edge.classList.remove("on"); card = null; });
    let timer = 0; addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { lines(); draw(); }, 120); }); addEventListener("load", () => { lines(); draw(); });
    new ResizeObserver(() => draw()).observe(section);
    lines(); draw();
});
