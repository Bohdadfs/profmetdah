// =====================================================
// ПРОФНАСТИЛ: вигляд профілю (П1–П5) і варіанти запиту (З2–З4)
// Розміри профілів — з documents/geometry.pdf, у міліметрах
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("catalog-products");
    if (!grid || typeof products === "undefined") return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const by = new Map(products.map(p => [p.article, p]));
    const cards = () => [...grid.querySelectorAll(".catalog-product-card")];
    const art = c => c.querySelector(".catalog-product-article").textContent;
    const wrap = c => c.querySelector(".catalog-product-image");
    const rep = (n, a) => Array.from({ length: n }, () => a).flat();

    // h — висота, seg — переріз зліва направо [крок, висота], dims — підписи з креслення
    const PROFILES = {
        "PK-20": { file: "pk-20", h: 19, useful: 1120, total: 1160, start: 19, seg: [[5, 14], [9, 14], [6, 19], [7.5, 19], ...rep(8, [[22.5, 0], [64, 0], [22.5, 19], [31, 19]]), [12.5, 8.4]], wave: [31, 22.5, 64], up: [[0, 31, 31], [31, 140, 110]], down: [[53.5, 117.5, 65]] },
        "PS-7": { file: "ps-7", h: 7, useful: 1170, total: 1220, start: 7, seg: [[28.5, 7], ...rep(10, [[4.5, 0], [19, 0], [4.5, 7], [89, 7]]), [4.5, 0], [17, 0]], wave: [89, 4.5, 19], up: [[0, 89, 89], [117, 234, 117]], down: [[93.5, 112.5, 19]] },
        "PS-12": { file: "ps-12", h: 12, useful: 1120, total: 1205, start: 0, seg: [[41.5, 0], [20, 12], ...rep(8, [[51, 12], [20, 0], [49, 0], [20, 12]]), [23.5, 12]], wave: [51, 20, 49], up: [[0, 51, 51]], down: [[140, 211, 71]] }
    };
    Object.values(PROFILES).forEach(p => { let x = 0; p.pts = [[0, p.start], ...p.seg.map(([d, h]) => [x += d, h])]; });

    const chain = (x, segs) => segs.reduce((a, [d, h]) => { a.push([a[a.length - 1][0] + d, h]); return a; }, x);
    // шматок хвилі від a до b, початок координат — лівий край верхньої полиці
    const piece = (p, a, b) => {
        const [t, r, v] = p.wave, T = t + 2 * r + v, H = x => { const u = ((x % T) + T) % T; return u <= t ? p.h : u <= t + r ? p.h * (1 - (u - t) / r) : u <= t + r + v ? 0 : p.h * (u - t - r - v) / r; };
        const xs = [a, b]; for (let k = -2; k < 5; k++) [0, t, t + r, t + r + v].forEach(q => { const x = k * T + q; if (x > a && x < b) xs.push(x); });
        return xs.sort((m, n) => m - n).map(x => [x, H(x)]);
    };
    const tick = (x, y) => `M${x - 4} ${y + 4}L${x + 4} ${y - 4}`;
    const hdim = (x0, x1, y, from, label, cls = "", narrow = x1 - x0 < 40) => `<path class="e" d="M${x0} ${from}V${y + (y > from ? 5 : -5)}M${x1} ${from}V${y + (y > from ? 5 : -5)}"/><path class="d" d="M${x0 - (narrow ? 7 : 0)} ${y}H${x1 + (narrow ? 7 : 0)}${tick(x0, y)}${tick(x1, y)}"/><text class="${cls}" x="${(x0 + x1) / 2}" y="${y - 6}">${label}</text>`;
    const poly = (pts, X, Y) => "M" + pts.map(([x, h]) => `${X(x).toFixed(1)} ${Y(h).toFixed(1)}`).join("L");

    // ---------- П4. креслення
    const drawing = (p, W, H) => {
        const a = p.wave[1] > 10 ? -46 : -22, b = 246, k = (W - 66) / (b - a), X = x => 14 + (x - a) * k, y0 = 72 + p.h * k / 2, Y = h => y0 - h * k;
        const kf = (W - 40) / p.total, x0 = 20, yf = H - 48, u0 = p.file === "pk-20" ? 27.5 : p.file === "ps-7" ? 28.5 : 61.5;
        return `<svg class="pf-draw" viewBox="0 0 ${W} ${H}" role="img" aria-label="Переріз: висота хвилі ${p.h} мм, корисна ширина ${p.useful} мм, загальна ${p.total} мм">
            <path class="m" pathLength="1" d="${poly(piece(p, a, b), X, Y)}"/>
            <g class="g">${p.up.map(([m, n, l]) => hdim(X(m), X(n), Y(p.h) - 20, Y(p.h) - 4, l)).join("")}${p.down.map(([m, n, l]) => hdim(X(m), X(n), Y(0) + 26, Y(0) + 4, l)).join("")}
            <path class="e" d="M${X(b)} ${Y(0)}H${W - 20}M${X(b)} ${Y(p.h)}H${W - 20}"/><path class="d" d="M${W - 26} ${Y(0) + 6}V${Y(p.h) - 6}${tick(W - 26, Y(0))}${tick(W - 26, Y(p.h))}"/><text x="${W - 24}" y="${Y(p.h) - 13}">${p.h}</text></g>
            <path class="m" style="stroke-width:1.8" pathLength="1" d="${poly(p.pts, x => x0 + x * kf, h => yf - h * kf)}"/>
            <g class="g">${hdim(x0 + u0 * kf, x0 + (u0 + p.useful) * kf, yf + 21, yf + 3, "")}<text class="s" x="${W / 2}" y="${yf + 40}">корисна ${p.useful} · загальна ${p.total} мм</text></g></svg>`;
    };
    // ---------- П5. розріз під листом
    const strip = (p, W) => {
        const T = p.wave[0] + 2 * p.wave[1] + p.wave[2], a = -p.wave[1] - p.wave[2] / 2, b = a + T * 3, k = (W - 96) / (b - a), X = x => 14 + (x - a) * k, y0 = 34, Y = h => y0 - h * k;
        return `<svg class="pf-draw" viewBox="0 0 ${W} 58" aria-hidden="true"><path class="m" pathLength="1" d="${poly(piece(p, a, b), X, Y)}"/>
            <g class="g"><path class="e" d="M${X(b) + 3} ${Y(0)}h18M${X(b) + 3} ${Y(p.h)}h18"/><path class="d" d="M${X(b) + 14} ${Y(0) + 5}V${Y(p.h) - 5}${tick(X(b) + 14, Y(0))}${tick(X(b) + 14, Y(p.h))}"/><text x="${W - 31}" y="${(Y(0) + Y(p.h)) / 2 + 4}">${p.h} мм</text></g></svg>`;
    };

    // ---------- П3. лист, який крутиться
    const spin = (card, p) => {
        const w = wrap(card), cv = document.createElement("canvas"), c = cv.getContext("2d");
        cv.className = "pf-canvas"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Лист можна повертати мишкою"); w.appendChild(cv);
        const hex = w.style.getPropertyValue("--metal-color") || "#681b27", base = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
        const W = w.clientWidth, H = w.clientHeight, d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d;
        const L = 900, mid = p.total / 2, pts = p.pts.map(([x, h]) => [x - mid, h]);
        let yaw = -.45, pitch = .5, ty = yaw, tp = pitch, held = false, id = 0;
        const draw = () => {
            c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
            const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), D = 3000, S = Math.min(W / 1720, H / 940) * D;
            const pr = (x, y, z) => { const X = x * cy - y * sy, Y0 = x * sy + y * cy, Z = z - p.h / 2, Yd = Y0 * cp - Z * sp, Up = Y0 * sp + Z * cp; return [W / 2 + X * S / (D + Yd), H / 2 + 4 - Up * S / (D + Yd)]; };
            // де камера відносно хвиль — від цього залежить порядок малювання
            const camX = -D * cp * sy, q = [];
            for (let i = 0; i < pts.length - 1; i++) { const [x0, h0] = pts[i], [x1, h1] = pts[i + 1]; if (x1 - x0 > .01) q.push([x0, h0, x1, h1]); }
            q.sort((m, n) => Math.abs((n[0] + n[2]) / 2 - camX) - Math.abs((m[0] + m[2]) / 2 - camX));
            q.forEach(([x0, h0, x1, h1]) => {
                const len = Math.hypot(x1 - x0, h1 - h0), nx = -(h1 - h0) / len, nz = (x1 - x0) / len;
                const A = pr(x0, -L / 2, h0), B = pr(x1, -L / 2, h1), C = pr(x1, L / 2, h1), E = pr(x0, L / 2, h0);
                const lx = nx * cy, dif = Math.max(0, nz * .8 - lx * .62), s = .42 + .72 * dif, hot = Math.min(.95, Math.max(.05, .52 + lx * .55 + yaw * .5 - (pitch - .5) * .8));
                const col = (k, wh) => `rgb(${base.map(v => Math.min(255, v * k + wh)).join()})`;
                const g = c.createLinearGradient((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (C[0] + E[0]) / 2, (C[1] + E[1]) / 2);
                g.addColorStop(0, col(s * .8, 0)); g.addColorStop(Math.max(.01, hot - .2), col(s, 6)); g.addColorStop(hot, col(s * 1.25, 62 * dif + 14)); g.addColorStop(Math.min(.99, hot + .22), col(s * 1.08, 14)); g.addColorStop(1, col(s * 1.15, 18));
                c.beginPath(); [A, B, C, E].forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); c.fillStyle = g; c.strokeStyle = g; c.lineWidth = .8; c.fill(); c.stroke();
            });
            c.beginPath(); pts.forEach(([x, h], i) => { const [X, Y] = pr(x, -L / 2, h); i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
            c.lineJoin = "round"; c.lineWidth = 2.6; c.strokeStyle = "#2a2d31"; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = "#e3e6e9"; c.stroke();
        };
        const frame = now => {
            if (!cv.isConnected) return;
            if (!held) { ty = -.45 * Math.cos(now / 1900); tp = .5 + .1 * Math.sin(now / 2600); }
            yaw += (ty - yaw) * .12; pitch += (tp - pitch) * .12; draw(); id = requestAnimationFrame(frame);
        };
        const move = e => { const r = cv.getBoundingClientRect(); held = true; ty = ((e.clientX - r.left) / r.width - .5) * 2.1; tp = .26 + (1 - (e.clientY - r.top) / r.height) * .62; };
        cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", move);
        ["pointerleave", "pointercancel"].forEach(n => cv.addEventListener(n, () => { held = false; }));
        if (reduce) { draw(); return; }
        new IntersectionObserver(es => es.forEach(e => { cancelAnimationFrame(id); if (e.isIntersecting) id = requestAnimationFrame(frame); })).observe(cv);
    };

    // ---------- застосувати вигляд до картки
    let view = "";
    const dress = card => {
        const p = PROFILES[art(card)], w = wrap(card), img = w.querySelector("img");
        if (!p) return;
        if (!w._was) w._was = { src: img.getAttribute("src"), mask: w.style.getPropertyValue("--metal-mask") };
        w.querySelectorAll(".pf-canvas, .pf-draw").forEach(e => e.remove());
        w.classList.remove("pf-hide", "pf-both", "pf-swap"); w.classList.add("metal-color-enabled");
        const pic = src => { img.src = src; w.style.setProperty("--metal-mask", `url("${new URL(src, location.href).href}")`); void w.offsetWidth; w.classList.add("pf-swap"); };
        if (!view) { img.src = w._was.src; w.style.setProperty("--metal-mask", w._was.mask); return; }
        if (view === "p1" || view === "p5") pic(`catalog-3d/pn-${p.file}.webp`);
        if (view === "p2") pic(`catalog-3d/pn-${p.file}-sample.webp`);
        if (view === "p3" || view === "p4") { w.classList.add("pf-hide"); w.classList.remove("metal-color-enabled"); }
        if (view === "p3") spin(card, p);
        if (view === "p4") w.insertAdjacentHTML("beforeend", drawing(p, w.clientWidth, w.clientHeight));
        if (view === "p5") { w.classList.add("pf-both"); w.insertAdjacentHTML("beforeend", strip(p, w.clientWidth)); }
    };

    // =================================================
    // ЗАПИТ
    // =================================================
    let mode = "", cur = null; const items = new Map();
    const chip = document.createElement("button"); chip.type = "button"; chip.className = "rq-chip"; chip.hidden = true; chip.innerHTML = "Ваш запит <b>0</b>"; document.body.appendChild(chip);
    const form = document.createElement("aside"); form.className = "rq-form"; form.setAttribute("aria-label", "Ваш запит");
    form.innerHTML = '<header><h3>Бланк запиту</h3><button class="rq-x" type="button" aria-label="Закрити">×</button></header><ul class="rq-rows"></ul><footer><a href="tel:+380681048767">Зателефонувати</a><button type="button" class="rq-copy">Скопіювати список</button></footer>';
    document.body.appendChild(form);
    const dlg = document.createElement("dialog"); dlg.className = "rq-dlg"; document.body.appendChild(dlg);
    const sheets = n => { const a = n % 100, b = n % 10; return `${n} ${a > 10 && a < 15 ? "листів" : b === 1 ? "лист" : b > 1 && b < 5 ? "листи" : "листів"}`; };
    const color = () => { const i = document.querySelector("#filter-colors input:checked"); return i ? i.value : ""; };

    const refresh = fresh => {
        chip.hidden = !mode || !items.size; chip.querySelector("b").textContent = items.size;
        cards().forEach(c => {
            const a = c.querySelector(".catalog-request"), yes = mode && items.has(art(c)), w = wrap(c), st = w.querySelector(".rq-stamp");
            if (mode) { a.classList.toggle("rq-in", !!yes); a.textContent = yes ? "✓ Додано" : "+ Запит"; } else a.classList.remove("rq-in");
            if (st && !(yes && mode === "z4")) st.remove();
            if (yes && mode === "z4" && !st) w.insertAdjacentHTML("beforeend", `<span class="rq-stamp${fresh === art(c) ? " hit" : ""}">У ЗАПИТІ</span>`);
        });
        const ul = form.querySelector(".rq-rows"); ul.innerHTML = "";
        [...items].forEach(([k, it], i) => {
            const li = document.createElement("li"); if (k === fresh) li.className = "new";
            li.innerHTML = `<em>${String(i + 1).padStart(2, "0")}</em><div><span></span><small></small></div><div class="rq-q"><button type="button" aria-label="Менше">−</button><span>${it.qty}</span><button type="button" aria-label="Більше">+</button></div>`;
            li.querySelector("div > span").textContent = it.name; li.querySelector("small").textContent = [k, it.color, it.len && `по ${it.len} м`].filter(Boolean).join(" · ");
            const [m, n] = li.querySelectorAll("button");
            m.addEventListener("click", () => { if (--it.qty < 1) items.delete(k); refresh(); }); n.addEventListener("click", () => { it.qty++; refresh(); });
            ul.appendChild(li);
        });
        if (!items.size) form.classList.remove("open");
    };
    const put = (card, extra = {}) => { const k = art(card), p = by.get(k); items.set(k, { name: p.name, color: /metal-color|pf-hide/.test(wrap(card).className) ? color() : "", qty: 1, ...extra }); refresh(k); chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); };

    const calc = card => {
        const p = by.get(art(card)), use = parseFloat(p.usefulWidth) / 1000, hex = wrap(card).style.getPropertyValue("--metal-color") || "#8f97a0";
        dlg.innerHTML = `<header><h3 tabindex="-1" autofocus></h3><button class="rq-x" type="button" aria-label="Закрити">×</button></header><form class="rq-body" method="dialog"><div class="rq-fields">${use ? '<label>Ширина схилу, м<input name="w" inputmode="decimal" value="8"></label><label>Довжина листа, м<input name="l" inputmode="decimal" value="6"></label>' : '<label>Кількість<input name="n" inputmode="numeric" value="1"></label>'}</div>${use ? '<div class="rq-slope" aria-hidden="true"></div>' : "<br>"}<p class="rq-sum" aria-live="polite"></p><p class="rq-note"></p><button class="rq-main" type="submit">Додати в запит</button></form>`;
        dlg.querySelector("h3").textContent = p.name;
        const f = dlg.querySelector("form"), box = dlg.querySelector(".rq-slope"), sum = dlg.querySelector(".rq-sum"), note = dlg.querySelector(".rq-note"), num = v => parseFloat(String(v).replace(",", ".")) || 0; let res = null, last = -1;
        const upd = () => {
            if (!use) { res = { qty: Math.max(1, Math.round(num(f.n.value))) }; sum.textContent = `У запит піде: ${res.qty} шт.`; return; }
            const w = num(f.w.value), l = num(f.l.value), n = Math.ceil(w / use - 1e-9);
            if (!(w > 0 && l > 0 && n <= 200)) { res = null; sum.textContent = "Вкажи ширину й довжину в метрах"; note.textContent = ""; box.innerHTML = ""; last = -1; return; }
            res = { qty: n, len: String(l).replace(".", ",") };
            sum.textContent = `Потрібно ${sheets(n)} по ${res.len} м`; note.textContent = `Корисна ширина листа ${p.usefulWidth}, площа схилу ${(w * l).toFixed(1).replace(".0", "").replace(".", ",")} м². Точну кількість уточнимо після заміру.`;
            if (n !== last) { last = n; box.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--i:${Math.min(i, 24)};--c:${hex};left:${i * use / w * 100}%;width:${use / w * 100 + .3}%"></i>`).join(""); }
        };
        f.addEventListener("input", upd); f.addEventListener("submit", e => { if (!res) { e.preventDefault(); return; } put(card, res); });
        dlg.querySelector(".rq-x").addEventListener("click", () => dlg.close()); upd(); dlg.showModal();
    };
    const ask = card => {
        const k = art(card);
        if (mode === "z2") { calc(card); return; }
        if (items.has(k)) { items.delete(k); refresh(); return; }
        put(card);
        if (mode === "z3") form.classList.add("open");
        if (mode === "z4") { card.classList.remove("rq-shake"); void card.offsetWidth; card.classList.add("rq-shake"); }
    };
    grid.addEventListener("click", e => { const a = e.target.closest(".catalog-request"); if (a && mode) { e.preventDefault(); ask(a.closest(".catalog-product-card")); } });
    chip.addEventListener("click", () => form.classList.toggle("open"));
    form.querySelector(".rq-x").addEventListener("click", () => form.classList.remove("open"));
    form.querySelector(".rq-copy").addEventListener("click", async e => {
        const t = [...items].map(([k, i]) => `${k} ${i.name}${i.color ? ", " + i.color : ""}: ${i.qty} шт.${i.len ? ` по ${i.len} м` : ""}`).join("\n"), b = e.target;
        try { await navigator.clipboard.writeText(t); b.textContent = "Скопійовано"; } catch { b.textContent = "Не вдалося скопіювати"; } setTimeout(() => { b.textContent = "Скопіювати список"; }, 1800);
    });
    addEventListener("keydown", e => { if (e.key === "Escape") form.classList.remove("open"); });

    new MutationObserver(() => { cards().forEach(dress); refresh(); }).observe(grid, { childList: true });
    addEventListener("resize", () => { clearTimeout(cur); cur = setTimeout(() => cards().forEach(dress), 200); });
    window.profileFx = {
        view: v => { view = v; cards().forEach(dress); },
        request: m => { mode = m; form.classList.remove("open"); refresh(); },
        ask, close: () => { if (dlg.open) dlg.close(); form.classList.remove("open"); }, clear: () => { items.clear(); refresh(); }, cards, art
    };
});
