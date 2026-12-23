/* =====================================================
   ПРОФІЛЬ У МЕНЮ КАТЕГОРІЙ (М1–М18), демо
   Вигляд вмикається атрибутом data-menu на <section class="catalog-section">:
   kray, nyz, liniia, lyst, riadky, prokat, pachka, ramka, zliva;
   хвиля знизу: nyz-chysta, nyz-svitla, nyz-chervona, nyz-ral, nyz-dva, nyz-tovsta, nyz-velyka, nyz-bizhyt, nyz-blok.
   Форма хвилі залежить від категорії й плавно переходить з однієї в іншу.
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const section = document.querySelector(".catalog-section"), menu = section?.querySelector(".catalog-categories"), colors = document.getElementById("filter-colors");
    if (!menu) return;
    const NS = "http://www.w3.org/2000/svg", K = 240, calm = matchMedia("(prefers-reduced-motion: reduce)");
    const buttons = [...menu.querySelectorAll(".category-button")], active = () => menu.querySelector(".category-button.active") || buttons[0];

    const svg = document.createElementNS(NS, "svg"); svg.classList.add("mp"); svg.setAttribute("aria-hidden", "true"); svg.innerHTML = '<defs><linearGradient id="mp-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f5f7"/><stop offset=".55" stop-color="#aab3ba"/><stop offset="1" stop-color="#5e676f"/></linearGradient></defs><g class="ghost"></g><g class="main"></g>'; menu.append(svg);
    const cv = document.createElement("canvas"); cv.className = "mp-sheet"; cv.setAttribute("aria-hidden", "true"); menu.append(cv);
    const ghost = svg.querySelector(".ghost"), main = svg.querySelector(".main");

    // ---------- форми: 1 — верх хвилі, 0 — низ
    const trap = (top, slope) => x => x < top ? 1 : x < top + slope ? 1 - (x - top) / slope : x < 1 - slope ? 0 : (x - 1 + slope) / slope;
    const FORM = {
        "metal-tile": { f: x => (.5 + .5 * Math.cos(x * 2 * Math.PI)) ** .75, wide: 5, big: 3, tall: 3, a: 1 },
        "profnastil": { f: trap(.24, .16), wide: 5, big: 3, tall: 3, a: 1 },
        "facade": { f: trap(.42, .08), wide: 9, big: 6, tall: 5, a: .75 },
        "accessories": { f: x => Math.abs(x - .5) * 2, wide: 18, big: 10, tall: 7, a: .7 }
    };
    const curve = (cat, dir) => { const q = FORM[cat] || FORM.profnastil, n = q[dir]; return Float32Array.from({ length: K + 1 }, (_, i) => q.f((i / K * n + .12) % 1) * q.a); };
    const CURVES = Object.fromEntries(buttons.map(b => [b.dataset.category, { e: curve(b.dataset.category, "wide"), v: curve(b.dataset.category, "tall"), b: curve(b.dataset.category, "big") }]));
    const stateOf = b => ({ y: b.offsetTop, h: b.offsetHeight, ...CURVES[b.dataset.category], tile: +(b.dataset.category === "metal-tile"), screw: +(b.dataset.category === "accessories") });

    const pt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const across = (e, x0, x1, base, amp) => Array.from(e, (v, i) => pt(x0 + (x1 - x0) * i / K, base - v * amp)).join("L");
    const down = (v, x, y, h, amp) => Array.from(v, (q, i) => pt(x + q * amp, y + h * i / K)).join("L");
    const path = (g, k, d, cls) => { let p = g.children[k]; if (!p) { p = document.createElementNS(NS, "path"); g.append(p); } p.setAttribute("class", cls); p.setAttribute("d", d); };
    const ral = () => { const i = colors?.querySelector('input[type="radio"]:checked')?.parentElement.querySelector(".filter-swatch"); return ((i ? getComputedStyle(i).backgroundColor : "rgb(104,27,39)").match(/\d+/g) || [104, 27, 39]).slice(0, 3).map(Number); };

    const small = () => innerWidth < 760;

    // в останньому рядку хвиля трохи нижче, щоб не перетинати рамку меню
    const last4 = s => 4 * Math.max(0, Math.min(1, (s.y + s.h - menu.clientHeight + 24) / 24));
    const slab = (s, W, e, over, amp) => `M-1 ${s.y}H${W + 1}L${across(Float32Array.from(e).reverse(), W + 1, -1, s.y + s.h + over + last4(s), amp)}Z`, rim = (s, W, e, over, amp) => "M" + across(e, -1, W + 1, s.y + s.h + over + last4(s), amp);

    // хвиля, що біжить: розганяється після натискання й під мишкою, потім стає
    let phase = 0, speed = 0, hover = false, run = 0;
    const roll = e => e.map((_, i) => { const x = (i + phase * K) % K, j = x | 0; return e[j] + (e[(j + 1) % K] - e[j]) * (x - j); });
    const spin = push => {
        if (section.dataset.menu !== "nyz-bizhyt" || calm.matches) return; speed = Math.max(speed, push); if (run) return; let last = performance.now();
        const step = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; speed += ((hover ? .09 : 0) - speed) * Math.min(1, dt * 1.9); phase = (phase + speed * dt) % 1; if (!busy && now) paint(main, now, 1, active()); run = (hover || speed > .004) && section.dataset.menu === "nyz-bizhyt" ? requestAnimationFrame(step) : 0; };
        run = requestAnimationFrame(step);
    };
    menu.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { hover = true; spin(0); } }); menu.addEventListener("pointerleave", () => { hover = false; });

    // ---------- вигляди: g — куди малюємо, s — стан, p — хід 0…1
    const DRAW = {
        kray(g, s, W) { path(g, 0, `M0 ${s.y}L${down(s.v, W + (small() ? 1 : 3), s.y, s.h, small() ? 10 : 12)}L0 ${s.y + s.h}Z`, "plate"); },
        nyz(g, s, W) {
            const base = s.y + s.h + 7 + last4(s); path(g, 0, `M-1 ${s.y}H${W + 1}L${across(Float32Array.from(s.e).reverse(), W + 1, -1, base, 13)}Z`, "plate");
            path(g, 1, "M" + across(s.e, -1, W + 1, base, 13), "edge");
        },
        // хвиля знизу: спільний малюнок, далі відрізняються кольором, шарами й розміром
        "nyz-chysta"(g, s, W) { path(g, 0, slab(s, W, s.e, 8, 14), "plate"); },
        "nyz-svitla"(g, s, W) { path(g, 0, slab(s, W, s.e, 7, 13), "tint"); path(g, 1, rim(s, W, s.e, 7, 13), "edge"); },
        "nyz-chervona"(g, s, W) { path(g, 0, slab(s, W, s.e, 7, 13), "red"); path(g, 1, rim(s, W, s.e, 7, 13), "ink"); },
        "nyz-ral"(g, s, W) { const c = ral(), l = c[0] * .3 + c[1] * .59 + c[2] * .11; path(g, 0, slab(s, W, s.e, 7, 13), "any"); path(g, 1, rim(s, W, s.e, 7, 13), "rim"); g.children[0].style.fill = `rgb(${c})`; g.children[1].style.stroke = `rgb(${c.map(v => Math.round(l > 150 ? v * .72 : v + (255 - v) * .42))})`; menu.classList.toggle("mp-dark", l > 150); },
        "nyz-dva"(g, s, W) { path(g, 0, slab(s, W, s.e, 16, 13), "red"); path(g, 1, slab(s, W, s.e, 7, 13), "plate"); path(g, 2, rim(s, W, s.e, 8, 13), "gap"); },
        "nyz-tovsta"(g, s, W) { const t = 8, b = s.y + s.h + 5 + last4(s); path(g, 0, `M${across(s.e, -4, W + 4, b, 13)}L${across(Float32Array.from(s.e).reverse(), W + 4, -4, b + t, 13)}Z`, "steel"); path(g, 1, `M-4 ${s.y}H${W + 4}L${across(Float32Array.from(s.e).reverse(), W + 4, -4, b, 13)}Z`, "plate"); },
        "nyz-velyka"(g, s, W) { path(g, 0, slab(s, W, s.b, 12, 24), "plate"); path(g, 1, rim(s, W, s.b, 12, 24), "edge fat"); },
        "nyz-bizhyt"(g, s, W) { const e = g === main ? roll(s.e) : s.e; path(g, 0, slab(s, W, e, 7, 13), "plate"); path(g, 1, rim(s, W, e, 7, 13), "edge"); },
        "nyz-blok"(g, s, W) { const H = menu.clientHeight; if (g === main) path(g, 0, `M0 ${s.y}H${W}V${s.y + s.h}H0Z`, "plate"); const k = g === main ? 1 : 0; path(g, k, `M-.5 ${H}V${H + 11}M${W + .5} ${H}V${H + 11}`, k ? "frame" : "none"); path(g, k + 1, `M-1 ${H}L${across(s.e, -1, W + 1, H + 13, 13)}L${W + 1} ${H}Z`, k ? "paper" : "none"); path(g, k + 2, "M" + across(s.e, -1, W + 1, H + 13, 13), "edge"); },
        liniia(g, s, W) { path(g, 0, "M" + across(s.e, 16, W - 16, s.y + s.h - 5, 10), "line"); },
        riadky(g, s, W, p, b) { if (g === ghost) return; buttons.forEach((q, i) => { const c = CURVES[q.dataset.category].e, on = q === b, sh = on ? Math.round((1 - p) ** 2 * K * .9) : 0, e = sh ? Float32Array.from(c, (_, j) => c[(j + sh) % K]) : c; path(g, i, "M" + across(e, 16, W - 16, q.offsetTop + q.offsetHeight - 6, 9), on ? "line" : "faint"); }); },
        prokat(g, s, W, p) {
            const x = -8 + (W + 16) * p, n = Math.max(1, Math.round(K * Math.min(1, Math.max(0, x / W)))), cutE = Array.from(s.e).slice(0, n + 1), X = i => W * i / K;
            const top = cutE.map((v, i) => pt(X(i), s.y + 9 - v * 9)).join("L"), low = cutE.map((v, i) => pt(X(i), s.y + s.h + 4 - v * 9)).reverse().join("L"), flat = p < 1 ? `M${pt(Math.max(0, x), s.y + s.h / 2 - 3)}H${W}V${s.y + s.h / 2 + 3}H${Math.max(0, x)}Z` : "M0 0";
            path(g, 0, `M${top}L${low}Z`, "plate"); path(g, 1, flat, "flat");
            const r = p > 0 && p < 1 ? 10 : 0, c = y => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; path(g, 2, r ? c(s.y - 3) + c(s.y + s.h + 3) : "M0 0", "wheel"); path(g, 3, r ? [s.y - 3, s.y + s.h + 3].map(y => { const a = p * 14, q = [Math.cos(a) * 6, Math.sin(a) * 6]; return `M${x - q[0]} ${y - q[1]}L${x + q[0]} ${y + q[1]}M${x + q[1]} ${y - q[0]}L${x - q[1]} ${y + q[0]}`; }).join("") : "M0 0", "spoke");
        },
        pachka(g, s, W, p) {
            if (g === ghost) return; const [r, a, b] = ral(), lum = r * .3 + a * .59 + b * .11;
            path(g, 0, `M0 ${s.y}H${W}V${s.y + s.h}H0Z`, "soft");
            for (let i = 0; i < 5; i++) { const q = Math.max(0, Math.min(1, p * 2.4 - i * .28)), k = q * q * (3 - 2 * q); path(g, i + 1, "M" + across(s.e, 18, W - 18, s.y + s.h - 11 - i * 7 - (1 - k) * 26, 13), "pack"); g.children[i + 1].style.cssText = `opacity:${k};stroke:rgb(${[r, a, b].map(v => Math.round(lum > 200 ? v * (i % 2 ? .82 : .7) : v + (255 - v) * (i % 2 ? .22 : 0))).join()})`; }
        },
        ramka(g, s, W) { const H = menu.clientHeight; path(g, 0, `M${W} 0V${s.y}L${down(s.v, W, s.y, s.h, small() ? 10 : 16)}L${W} ${s.y + s.h}V${H}`, "frame"); path(g, 1, `M${W} ${s.y}L${down(s.v, W, s.y, s.h, small() ? 10 : 16)}L${W} ${s.y + s.h}`, "bend"); path(g, 2, `M0 ${s.y}H${W}L${down(s.v, W, s.y, s.h, small() ? 10 : 16)}L0 ${s.y + s.h}Z`, "tint"); },
        zliva(g, s, W) { path(g, 0, `M-1 ${s.y}L${down(s.v, 7, s.y, s.h, 9)}L-1 ${s.y + s.h}Z`, "strip"); path(g, 1, `M${down(s.v, 7, s.y, s.h, 9)}L${W} ${s.y + s.h}V${s.y}Z`, "tint"); }
    };

    // М4: справжній лист у вибраному кольорі, світло зліва
    const sheet = (s, W) => {
        const D = Math.min(2, devicePixelRatio || 1), M = 8, w = W + 2 * M, h = Math.round(s.h) + 16, c = cv.getContext("2d"), [r, g, b] = ral();
        if (cv.width !== Math.round(w * D) || cv.height !== Math.round(h * D)) { cv.width = Math.round(w * D); cv.height = Math.round(h * D); cv.style.width = w + "px"; cv.style.height = h + "px"; }
        cv.style.transform = `translate(${-M}px, ${s.y - 3}px)`; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
        const at = u => { const q = Math.max(0, Math.min(K, u * K)), i = q | 0; return s.e[i] + ((s.e[i + 1] ?? s.e[i]) - s.e[i]) * (q - i); }, tone = k => [r, g, b].map(v => Math.round(k < 1 ? v * k : v + (255 - v) * Math.min(.75, (k - 1) * .8))).join();
        const PW = cv.width, rib = 1 - s.screw;
        for (let x = 0; x < PW; x++) {
            const u = x / PW, e = at(u) * rib, d = (at(u + .006) - at(u - .006)) * rib, k = .92 + .2 * e + Math.max(-.42, Math.min(.5, d * .9)), y1 = (h - 6 - e * 6) * D;
            c.fillStyle = `rgb(${tone(k)})`; c.fillRect(x, (3 - e * 3) * D, 1, y1 - (3 - e * 3) * D); c.fillStyle = `rgb(${tone(k * .5)})`; c.fillRect(x, y1, 1, 2.4 * D);
            if (s.tile > .02) { const m = (h * .5 - e * 7) * D; c.fillStyle = `rgba(0,0,0,${.5 * s.tile})`; c.fillRect(x, m, 1, 3.5 * D); c.fillStyle = `rgba(255,255,255,${.22 * s.tile})`; c.fillRect(x, m - 1.5 * D, 1, 1.5 * D); }
        }
        if (s.screw > .02) for (const [x, y] of [[14, 13], [w - 14, 13], [14, h - 17], [w - 14, h - 17]]) { const q = 6.5 * s.screw * D, X = x * D, Y = y * D; c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.arc(X, Y + D, q + 1.5 * D, 0, 7); c.fill(); c.fillStyle = "#b4bcc3"; c.beginPath(); c.arc(X, Y, q, 0, 7); c.fill(); c.fillStyle = "#6d767e"; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(X + Math.cos(i * 1.0472 + s.screw * 5) * q * .62, Y + Math.sin(i * 1.0472 + s.screw * 5) * q * .62); c.fill(); }
        menu.classList.toggle("mp-dark", (r * .3 + g * .59 + b * .11) > 150);
    };

    // ---------- рух
    let now = null, frame = 0, busy = false;
    const paint = (g, s, p, b) => { const m = section.dataset.menu, W = menu.clientWidth; if (m === "lyst") { if (g === main) sheet(s, W); } else DRAW[m]?.(g, s, W, p, b); };
    const clear = g => { g.innerHTML = ""; };
    const move = quick => {
        cancelAnimationFrame(frame); const m = section.dataset.menu; if (!m) return clear(main);
        const b = active(), from = now && { ...now }, t0 = performance.now(), slow = m === "prokat" ? 760 : m === "pachka" ? 1000 : m === "riadky" ? 900 : 620, jump = quick || calm.matches || (!from && m !== "pachka");
        const step = t => {
            const x = jump ? 1 : Math.min(1, (t - t0) / slow), to = stateOf(b), k = m === "prokat" || m === "pachka" || jump ? 1 : 1 - (1 - x) ** 3 * Math.cos(x * 4.6), q = jump ? 1 : Math.min(1, x * 1.35), z = q * q * (3 - 2 * q), mix = (a, c, f) => a + (c - a) * f;
            now = m === "prokat" || m === "pachka" || jump ? to : { y: mix(from.y, to.y, k), h: mix(from.h, to.h, z), e: to.e.map((v, i) => mix(from.e[i], v, z)), v: to.v.map((v, i) => mix(from.v[i], v, z)), b: to.b.map((v, i) => mix(from.b[i], v, z)), tile: mix(from.tile, to.tile, z), screw: mix(from.screw, to.screw, z) };
            paint(main, now, m === "prokat" ? x * x * (3 - 2 * x) : x, b); busy = x < 1; if (busy) frame = requestAnimationFrame(step);
        };
        step(t0);
    };
    let last = active();
    new MutationObserver(() => { const b = active(); if (b !== last) { last = b; clear(ghost); move(); spin(.75); } }).observe(menu, { subtree: true, attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => { clear(main); clear(ghost); now = null; menu.classList.remove("mp-dark"); move(section.dataset.menu !== "pachka"); }).observe(section, { attributes: true, attributeFilter: ["data-menu"] });
    // наведення: блідий слід показує, яка форма буде
    buttons.forEach(b => { b.addEventListener("pointerenter", e => { clear(ghost); if (e.pointerType !== "touch" && b !== active() && !["prokat", "nyz-blok"].includes(section.dataset.menu)) paint(ghost, stateOf(b), 1, b); }); b.addEventListener("pointerleave", () => clear(ghost)); });
    colors?.addEventListener("change", () => requestAnimationFrame(() => move(true))); if (colors) new MutationObserver(() => { if (now && !busy) move(true); }).observe(colors, { childList: true });
    new ResizeObserver(() => { if (section.dataset.menu && !busy) move(true); }).observe(menu.parentElement);
    document.fonts?.ready.then(() => move(true)); move(true);
});
