/* =====================================================
   АНІМАЦІЇ КАТАЛОГУ (А1–А16), демо
   Які ввімкнено, каже window.catalogMotion.set(["a1", "a4"]).
   Підключати після products-catalog.js і product-drawings.js.
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const section = document.querySelector(".catalog-section"), grid = document.getElementById("catalog-products"), colors = document.getElementById("filter-colors");
    if (!section || !grid) return;

    const on = new Set(), has = k => on.has(k);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = () => [...grid.children].filter(e => e.classList.contains("catalog-product-card") && !e.classList.contains("mo-gone"));
    const code = c => c.querySelector(".catalog-product-article")?.textContent || "";
    const box = c => c.querySelector(".catalog-product-image");
    const make = (cls, parent, html = "") => { const e = document.createElement("div"); e.className = cls; e.setAttribute("aria-hidden", "true"); e.innerHTML = html; parent.append(e); return e; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const seen = e => { const r = e.getBoundingClientRect(); return r.bottom > -40 && r.top < innerHeight + 40; };
    const ready = img => Promise.race([img.complete && img.naturalWidth ? Promise.resolve(true) : new Promise(r => { img.addEventListener("load", () => r(true), { once: true }); img.addEventListener("error", () => r(false), { once: true }); }), wait(2500)]);

    // де саме у блоці лежить фото
    const place = w => {
        const s = getComputedStyle(w), img = w.querySelector("img"), l = parseFloat(s.paddingLeft), t = parseFloat(s.paddingTop), W = w.clientWidth - l - parseFloat(s.paddingRight), H = w.clientHeight - t - parseFloat(s.paddingBottom);
        const k = Math.min(W / (img.naturalWidth || 3), H / (img.naturalHeight || 2)), iw = (img.naturalWidth || 3) * k, ih = (img.naturalHeight || 2) * k;
        w.style.setProperty("--mo-in", `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`);
        w.style.setProperty("--mo-shape", `url("${img.src}")`);
        return { x: l + (W - iw) / 2, y: t + (H - ih) / 2, w: iw, h: ih };
    };
    // контур листа за прозорістю фото: лівий і правий край кожного рядка, у частках
    const shapes = new Map();
    const shape = img => {
        if (shapes.has(img.src)) return shapes.get(img.src);
        const W = 120, H = 80, c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data, rows = [];
        for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 90) { if (a < 0) a = x; b = x; } rows.push(a < 0 ? null : [a / W, (b + 1) / W]); }
        const top = rows.findIndex(Boolean), low = H - 1 - [...rows].reverse().findIndex(Boolean);
        const s = { top: top / H, low: (low + 1) / H, at: v => rows[Math.max(top, Math.min(low, Math.round(v * H)))] || [.1, .9] };
        shapes.set(img.src, s); return s;
    };

    // ---------- А1. прокат: рівний лист проходить під валом і стає профілем
    const roll = async (card, i) => {
        const w = box(card), img = w.querySelector("img");
        w.classList.add("mo-hide"); img.loading = "eager";
        if (!await ready(img) || !card.isConnected || !img.naturalWidth) return w.classList.remove("mo-hide");
        const p = place(w), s = shape(img), flat = make("mo-flat", w), bar = make("mo-roll", w);
        w.classList.remove("mo-hide");
        const T = 950, t0 = performance.now() + Math.min(i, 11) * 85, pad = parseFloat(getComputedStyle(w).paddingTop);
        const step = t => {
            if (!card.isConnected) return;
            let k = Math.max(0, Math.min(1, (t - t0) / T)); k = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
            const v = s.top + (s.low - s.top) * k, y = p.y + v * p.h, [a, b] = s.at(Math.min(v, s.low - .07));
            flat.style.clipPath = `inset(${y - pad}px 0 0 0)`;
            bar.style.cssText = `left:${p.x + a * p.w - 9}px; width:${(b - a) * p.w + 18}px; top:${y - 9}px; background-position: 0 0, 0 ${-k * 180}px`;
            if (k < 1) return requestAnimationFrame(step);
            flat.remove(); bar.classList.add("off"); setTimeout(() => bar.remove(), 260);
        };
        requestAnimationFrame(step);
    };

    // ---------- А2. кран опускає лист на стропах
    const crane = async (card, i) => {
        const w = box(card), img = w.querySelector("img");
        w.classList.add("mo-hide"); img.loading = "eager";
        if (!await ready(img) || !card.isConnected || !img.naturalWidth) return w.classList.remove("mo-hide");
        const p = place(w), s = shape(img), [a, b] = s.at(s.top + .02), y = p.y + s.top * p.h, x0 = p.x + (a + (b - a) * .14) * p.w, x1 = p.x + (b - (b - a) * .14) * p.w, cx = (x0 + x1) / 2, hy = y - 46;
        const sling = make("mo-sling", w, `<svg width="${w.clientWidth}" height="${w.clientHeight}"><path d="M${cx} -400V${hy - 12}M${x0} ${y + 3}L${cx} ${hy}L${x1} ${y + 3}"/><path class="hook" d="M${cx} ${hy - 14}v6a7 7 0 1 1 -7 7"/><circle cx="${x0}" cy="${y + 3}" r="3.500"/><circle cx="${x1}" cy="${y + 3}" r="3.500"/></svg>`);
        w.style.setProperty("--mo-d", Math.min(i, 11) * .11 + "s"); w.style.setProperty("--mo-o", `${cx}px ${hy - 60}px`);
        w.classList.remove("mo-hide"); w.classList.add("mo-crane");
        await wait(1500 + Math.min(i, 11) * 110);
        w.classList.remove("mo-crane"); sling.classList.add("off"); await wait(600); sling.remove();
    };

    // ---------- А3. великий перегляд: фото виростає з картки
    let big = null;
    const openBig = card => {
        if (big) return;
        const w = box(card), r = w.getBoundingClientRect(), dlg = document.createElement("dialog"), draw = w.querySelector("svg.drawing");
        dlg.className = "mo-big";
        dlg.innerHTML = '<button class="mo-x" type="button" aria-label="Закрити">×</button><div class="mo-stage"></div><div class="mo-side"><p class="mo-code"></p><h3></h3></div>';
        const photo = w.cloneNode(true); photo.querySelectorAll(":not(img), img.drawing").forEach(e => e.remove()); photo.classList.remove("show-drawing", "has-drawing", "mo-hide"); photo.classList.add("mo-photo");
        const stage = dlg.querySelector(".mo-stage"), side = dlg.querySelector(".mo-side"); stage.append(photo);
        dlg.querySelector(".mo-code").textContent = code(card); dlg.querySelector("h3").textContent = card.querySelector("h3").textContent;
        side.append(card.querySelector(".catalog-specs").cloneNode(true));
        if (draw) { const d = draw.cloneNode(true); d.classList.add("mo-draw"); side.append(d); }
        side.append(card.querySelector(".catalog-card-foot").cloneNode(true));
        dlg.tabIndex = -1; document.body.append(dlg); dlg.showModal(); dlg.focus(); document.documentElement.style.overflow = "hidden";
        big = { dlg, id: code(card) };
        const fly = (from, back) => {
            const q = photo.getBoundingClientRect(), k = Math.min(from.width / q.width, from.height / q.height), a = `translate(${from.left + from.width / 2 - q.left - q.width / 2}px, ${from.top + from.height / 2 - q.top - q.height / 2}px) scale(${k})`;
            return photo.animate(back ? [{ transform: "none" }, { transform: a }] : [{ transform: a }, { transform: "none" }], { duration: calm.matches ? 1 : back ? 340 : 560, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }).finished;
        };
        w.classList.add("mo-ghost"); fly(r); requestAnimationFrame(() => dlg.classList.add("on"));
        const close = async () => {
            if (!big) return; big = null; dlg.classList.remove("on"); dlg.classList.add("out");
            const c = cards().find(x => code(x) === dlg.querySelector(".mo-code").textContent) || card;
            await fly(box(c).getBoundingClientRect(), true); box(c).classList.remove("mo-ghost"); w.classList.remove("mo-ghost"); dlg.close(); dlg.remove(); document.documentElement.style.overflow = "";
        };
        dlg.addEventListener("cancel", e => { e.preventDefault(); close(); });
        dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".mo-x")) close(); });
        big.close = close;
    };

    // ---------- А4. валик: фарбує весь ряд за один прохід
    let old = new Map(), painting = 0;
    const paint = () => {
        const rect = grid.getBoundingClientRect(), id = ++painting, input = colors.querySelector("input:checked"), hex = input ? getComputedStyle(input.parentElement.querySelector(".filter-swatch")).backgroundColor : "#681b27";
        grid.querySelectorAll(".mo-roller").forEach(e => e.remove());
        const jobs = cards().filter(c => old.has(code(c)) && seen(c)).map(c => { const w = box(c), o = old.get(code(c)); o.classList.add("mo-old"); w.append(o); const r = w.getBoundingClientRect(); return { o, x: r.left - rect.left, w: r.width }; });
        const y = Math.max(0, -rect.top), bar = make("mo-roller", grid); bar.style.setProperty("--c", hex); bar.style.top = y + "px"; bar.style.height = Math.min(rect.height, innerHeight - rect.top) - y + "px";
        const T = 1250, t0 = performance.now(), W = grid.clientWidth;
        const step = t => {
            let k = Math.min(1, (t - t0) / T); k = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
            const x = -30 + k * (W + 60); bar.style.transform = `translateX(${x - 26}px)`; bar.style.setProperty("--turn", -k * 420 + "px");
            jobs.forEach(j => { j.o.style.clipPath = `inset(0 0 0 ${Math.max(0, Math.min(j.w, x - j.x))}px)`; });
            if (k < 1 && id === painting) return requestAnimationFrame(step);
            jobs.forEach(j => j.o.remove()); bar.remove();
        };
        requestAnimationFrame(step);
    };

    // ---------- А5. сонце: світло йде за мишкою по всіх листах
    const sunAt = (x, y) => cards().forEach(c => {
        const w = box(c); if (!w.querySelector(".mo-sun")) { if (/\.jpe?g$/i.test(w.querySelector("img").src)) return; place(w); make("mo-sun", w); make("mo-shade", w); }
        const r = w.getBoundingClientRect(), p = parseFloat(getComputedStyle(w).paddingLeft); w.style.setProperty("--sx", x - r.left - p + "px"); w.style.setProperty("--sy", y - r.top - p + "px");
    });
    const sunOff = () => { grid.classList.remove("mo-sunny"); };

    // ---------- А6. дощ: краплі стікають по листу
    let rain = null;
    const rainOff = () => { if (rain) { cancelAnimationFrame(rain.f); const c = rain.c; c.style.opacity = 0; setTimeout(() => c.remove(), 300); rain = null; } };
    const rainOn = card => {
        const w = box(card), img = w.querySelector("img");
        if (rain?.card === card) return; rainOff();
        if (!img.naturalWidth || /\.jpe?g$/i.test(img.src) || w.classList.contains("has-drawing")) return;
        const p = place(w), s = shape(img), c = document.createElement("canvas"), D = Math.min(2, devicePixelRatio || 1), W = w.clientWidth, H = w.clientHeight, g = c.getContext("2d");
        c.className = "mo-rain"; c.width = W * D; c.height = H * D; w.append(c); g.scale(D, D);
        const R = Math.random, at = (u, v) => { const q = s.top + (s.low - s.top) * v, [a, b] = s.at(q); return [p.x + (a + (b - a) * u) * p.w, p.y + q * p.h]; };
        const fall = Array.from({ length: 34 }, () => ({ x: R() * W * 1.1, y: R() * H, v: 620 + R() * 260 })), run = [], drip = [], ring = [];
        let last = performance.now(), me = rain = { card, c, f: 0 };
        const step = t => {
            const dt = Math.min(.04, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H); g.lineCap = "round";
            g.strokeStyle = "rgba(104,122,140,.42)"; g.lineWidth = 1; g.beginPath();
            fall.forEach(d => { d.y += d.v * dt; d.x -= d.v * .12 * dt; if (d.y > H) { d.y = -20 - R() * 40; d.x = R() * W * 1.15; } g.moveTo(d.x, d.y); g.lineTo(d.x + 2, d.y - 15); }); g.stroke();
            if (run.length < 46 && R() < .8) { const u = .02 + R() * .96, v = R() * .75; run.push({ u, v, s: .05, w: 1.300 + R() * 1.300 }); const [x, y] = at(u, v); ring.push({ x, y, a: 0 }); }
            for (let i = ring.length; i--;) { const o = ring[i]; o.a += dt * 3.200; if (o.a > 1) { ring.splice(i, 1); continue; } g.strokeStyle = `rgba(255,255,255,${.8 * (1 - o.a)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(o.x, o.y, 2 + 7 * o.a, 1 + 3 * o.a, 0, 0, 7); g.stroke(); }
            for (let i = run.length; i--;) {
                const o = run[i]; o.s += dt * .75; o.v += o.s * dt;
                if (o.v >= 1) { const [x, y] = at(o.u, 1); drip.push({ x, y, v: 40, w: o.w }); run.splice(i, 1); continue; }
                const [x, y] = at(o.u, o.v), [x0, y0] = at(o.u, Math.max(0, o.v - .05 - o.s * .16));
                const q = g.createLinearGradient(x0, y0, x, y); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(1, "rgba(255,255,255,.72)");
                g.strokeStyle = q; g.lineWidth = o.w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
                g.fillStyle = "rgba(20,30,42,.35)"; g.beginPath(); g.arc(x + .8, y + 1, o.w * 1.050, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, o.w * .9, 0, 7); g.fill();
            }
            for (let i = drip.length; i--;) { const o = drip[i]; o.v += 900 * dt; o.y += o.v * dt; if (o.y > H + 8) { drip.splice(i, 1); continue; } g.fillStyle = "rgba(96,120,144,.75)"; g.beginPath(); g.ellipse(o.x, o.y, o.w * .8, o.w * 1.700, 0, 0, 7); g.fill(); }
            if (rain === me) me.f = requestAnimationFrame(step);
        };
        me.f = requestAnimationFrame(step);
    };

    // ---------- А7. на свої місця: картки переїжджають, а не блимають
    let from = new Map();
    const remember = () => { from = new Map(cards().map(c => [code(c), { r: c.getBoundingClientRect(), c: c.cloneNode(true) }])); };
    const move = () => {
        const g = grid.getBoundingClientRect(), now = new Set();
        cards().forEach((c, i) => {
            const k = code(c), a = from.get(k), b = c.getBoundingClientRect(); now.add(k);
            if (a) {
                const dx = a.r.left - b.left, dy = a.r.top - b.top; if (!dx && !dy) return;
                c.classList.add("mo-move"); c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * .5}px, ${dy * .5 - 14}px) scale(1.030)`, offset: .45 }, { transform: "none" }], { duration: 720, delay: i * 18, easing: "cubic-bezier(.35,.05,.2,1)", fill: "backwards" }).finished.finally(() => c.classList.remove("mo-move"));
            } else c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 260, easing: "ease-out", fill: "backwards" });
        });
        from.forEach(({ r, c }, k) => {
            if (now.has(k) || r.bottom < 0 || r.top > innerHeight) return;
            c.classList.add("mo-gone"); c.style.cssText += `;left:${r.left - g.left}px;top:${r.top - g.top}px;width:${r.width}px;height:${r.height}px`; grid.append(c);
            c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.94)" }], { duration: 300, easing: "ease-in", fill: "forwards" }).finished.finally(() => c.remove());
        });
    };

    // ---------- А8. саморізи: запит «прикручує» картку
    const picked = new Set(), SCREW = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.500" fill="#23272c"/><circle cx="20" cy="20" r="16" fill="#aeb6bd"/><circle cx="20" cy="20" r="16" fill="none" stroke="#e9edf0" stroke-width="1.500" stroke-dasharray="34 80" transform="rotate(200 20 20)"/><path d="M20 8.500 30 14.250V25.750L20 31.500 10 25.750V14.250Z" fill="#8b949c" stroke="#5e666e" stroke-width="1"/><path d="M20 8.500 30 14.250 20 20 10 14.250Z" fill="#c9d0d6"/><path d="M10 14.250 20 20V31.500L10 25.750Z" fill="#9fa8b0"/></svg>';
    const tray = make("mo-tray", document.body); tray.removeAttribute("aria-hidden"); tray.setAttribute("aria-live", "polite"); tray.hidden = true;
    const word = n => n % 10 === 1 && n % 100 !== 11 ? "товар" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "товари" : "товарів";
    const drawTray = () => { tray.hidden = !has("a8") || !picked.size; tray.textContent = `У запиті ${picked.size} ${word(picked.size)}`; };
    const label = (card, yes) => { const a = card.querySelector(".catalog-request"); a.textContent = yes ? "✓ У запиті" : "+ Запит"; a.classList.toggle("mo-added", yes); };
    // саморізи лежать окремим шаром над таблицею, на перетині її ліній
    const mine = card => [...grid.querySelectorAll(".mo-screw")].filter(e => e.dataset.of === code(card));
    const screws = (card, quick) => { const x = card.offsetLeft, y = card.offsetTop, X = x + card.offsetWidth, Y = y + card.offsetHeight; [[x, y], [X, y], [X, Y], [x, Y]].forEach(([a, b], i) => { const e = make("mo-screw" + (quick ? " quick" : ""), grid, SCREW); e.dataset.of = code(card); e.style.left = a - 13 + "px"; e.style.top = b - 13 + "px"; e.style.setProperty("--mo-d", i * .12 + "s"); }); };
    addEventListener("resize", () => { if (has("a8") && picked.size) { grid.querySelectorAll(".mo-screw").forEach(e => e.remove()); cards().forEach(c => picked.has(code(c)) && screws(c, true)); } });
    const fasten = card => {
        const k = code(card);
        if (picked.delete(k)) { label(card, false); mine(card).forEach(e => { e.classList.add("off"); setTimeout(() => e.remove(), 520); }); }
        else { picked.add(k); label(card, true); screws(card); }
        drawTray();
    };


    // ---------- А9. гільйотина: старий лист відрізає, новий подається згори
    let before = [];
    const cut = async (card, i) => {
        const w = box(card), img = w.querySelector("img"), prev = before[i];
        w.classList.add("mo-hide"); img.loading = "eager";
        const halves = prev ? ["up", "down"].map(k => { const h = prev.cloneNode(true); h.className += " mo-cut " + k; w.append(h); return h; }) : [];
        const ok = await ready(img) && card.isConnected && img.naturalWidth;
        const blade = make("mo-blade", w), o = d => ({ duration: d, fill: "both" }), late = Math.min(i, 11) * 75;
        await wait(late);
        await blade.animate([{ transform: "translateY(-70px)" }, { transform: `translateY(${w.clientHeight * .5 - 34}px)` }], { ...o(210), easing: "cubic-bezier(.6,0,1,.7)" }).finished;
        halves[1]?.animate([{ transform: "none" }, { transform: `translateY(${w.clientHeight}px) rotate(5deg)` }], { ...o(420), easing: "cubic-bezier(.5,0,.9,.6)" });
        halves[0]?.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-14px)", opacity: 0 }], { ...o(260), easing: "ease-in" });
        blade.animate([{ transform: `translateY(${w.clientHeight * .5 - 34}px)` }, { transform: "translateY(-70px)" }], { ...o(380), delay: 90, easing: "ease-in-out" }).finished.then(() => blade.remove());
        await wait(200); if (!card.isConnected) return;
        w.classList.remove("mo-hide");
        if (ok) { w.style.setProperty("--mo-h", w.clientHeight + "px"); w.classList.add("mo-feed"); await wait(620); w.classList.remove("mo-feed"); }
        halves.forEach(h => h.remove());
    };

    // ---------- А10. рулон: стара сторінка змотується, під нею нова
    let sheet = null;
    const windUp = () => {
        const host = grid.parentElement, page = sheet; sheet = null; if (!page) return;
        host.querySelectorAll(".mo-page, .mo-coil").forEach(e => e.remove());
        page.style.top = grid.offsetTop + "px"; page.style.width = grid.offsetWidth + "px"; page.style.left = grid.offsetLeft + "px"; host.append(page);
        const coil = make("mo-coil", host, "<i></i><i></i>"), r0 = page.getBoundingClientRect(), y1 = Math.min(r0.height, innerHeight - r0.top), y0 = Math.max(0, -r0.top), T = 1150, t0 = performance.now();
        coil.style.left = grid.offsetLeft - 12 + "px"; coil.style.width = grid.offsetWidth + 24 + "px";
        const step = t => {
            let k = Math.min(1, (t - t0) / T); k = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
            const y = y1 + (y0 - y1) * k, h = 30 + 46 * Math.sqrt(k);
            page.style.clipPath = `inset(0 0 ${r0.height - y}px 0)`; coil.style.height = h + "px"; coil.style.top = grid.offsetTop + y - h / 2 + "px"; coil.style.setProperty("--turn", k * 900 + "deg"); coil.style.setProperty("--slide", -k * 700 + "px");
            if (k < 1 && page.isConnected) return requestAnimationFrame(step);
            page.remove(); coil.classList.add("off"); setTimeout(() => coil.remove(), 420);
        };
        requestAnimationFrame(step);
    };

    // ---------- А11. шари листа
    const LAYERS = ["Сталь", "Цинк", "Ґрунт", "Полімер"];
    let layered = null;
    const layersOff = () => { if (layered) { const w = layered; layered = null; w.classList.remove("open"); setTimeout(() => { if (layered !== w) { w.classList.remove("mo-lay"); w.querySelectorAll(".mo-layer, .mo-names").forEach(e => e.remove()); } }, 420); } };
    const layersOn = card => {
        const w = box(card); if (layered === w || !w.classList.contains("metal-color-enabled")) return; layersOff();
        w.querySelectorAll(".mo-layer, .mo-names").forEach(e => e.remove());
        layered = w; const p = place(w), s = shape(w.querySelector("img")), H = w.clientHeight, mid = (s.top + s.low) / 2, gap = Math.min(44, H * .165), size = .66;
        w.style.setProperty("--gap", gap + "px"); w.style.setProperty("--size", size); w.style.setProperty("--fix", (p.y + mid * p.h - H / 2) * -1 + "px");
        LAYERS.slice(0, 3).forEach((n, i) => make("mo-layer l" + i, w));
        const half = (s.low - s.top) * p.h * size / 2, x = v => w.clientWidth / 2 - w.clientWidth * .1 + (s.at(v)[1] - .5) * p.w * size + 3;
        make("mo-names", w, LAYERS.map((n, i) => `<span style="top:${H / 2 + (1.5 - i) * gap + (i < 3 ? half - gap * .5 : 0)}px;left:${x(i < 3 ? s.low - .08 : mid)}px">${n}</span>`).join(""));
        w.classList.add("mo-lay"); void w.offsetWidth; w.classList.add("open");
    };

    // ---------- А12. порівняти хвилі: усі профілі в одному масштабі
    const N = 220, MM = 250;
    const profile = d => {
        const [top, slope, low] = d.wave || [], unit = d.unit || [[0, d.height], [top, d.height], [top + slope, 0], [top + slope + low, 0]], step = d.step || top + 2 * slope + low, loop = [...unit, [unit[0][0] + step, unit[0][1]]];
        return Array.from({ length: N + 1 }, (_, i) => { const u = (i / N * MM + step - 14) % step, j = loop.findIndex(([a]) => a >= u); if (j <= 0) return loop[0][1]; const [a, b] = loop[j - 1], [c, e] = loop[j]; return b + (e - b) * (u - a) / (c - a || 1); });
    };
    let cmp = null;
    const cmpOff = () => { if (cmp) { cancelAnimationFrame(cmp.f); cmp = null; grid.classList.remove("mo-cmp-on"); grid.querySelectorAll(".mo-cmp").forEach(e => { e.classList.add("off"); setTimeout(() => e.remove(), 300); }); } };
    const cmpOn = card => {
        const d = box(card).drawingData; if (!d || !d.height) return cmpOff(); if (cmp?.card === card) return;
        const now = profile(d), prev = cmp?.shown || now.map(() => 0); if (cmp) cancelAnimationFrame(cmp.f);
        const me = cmp = { card, shown: prev, f: 0 }, name = card.querySelector("h3").textContent.replace(/^(Профнастил|Фальц-настил)( несучий)?\s+/, "");
        grid.classList.add("mo-cmp-on");
        const items = cards().filter(c => box(c).drawingData?.height && seen(c)).map(c => {
            const w = box(c), W = w.clientWidth, H = w.clientHeight, k = (W - 28) / MM, own = box(c).drawingData, base = Math.round(H * .68), line = v => "M" + v.map((h, i) => `${(14 + i / N * (W - 28)).toFixed(1)} ${(base - h * k).toFixed(1)}`).join("L");
            let e = w.querySelector(".mo-cmp:not(.off)"); if (!e) { e = make("mo-cmp", w, `<svg width="${W}" height="${H}"><path class="base" d="M14 ${base}H${W - 14}"/><path class="own" pathLength="1" d="${line(profile(own))}"/><path class="his"/></svg><p></p>`); }
            e.classList.toggle("self", c === card); const diff = Math.round((own.height - d.height) * 10) / 10, mm = v => String(v).replace(".", ",") + " мм";
            e.querySelector("p").innerHTML = c === card ? `<b>${name}: ${mm(d.height)}</b>` : `<span>${mm(own.height)}</span> <b>${diff === 0 ? "така сама хвиля за висотою" : (diff > 0 ? "вища на " : "нижча на ") + mm(Math.abs(diff))}</b>`;
            return [e.querySelector(".his"), line];
        });
        const t0 = performance.now(), step = t => { let k = Math.min(1, (t - t0) / 420); k = 1 - (1 - k) ** 3; me.shown = prev.map((a, i) => a + (now[i] - a) * k); items.forEach(([p, line]) => p.setAttribute("d", line(me.shown))); if (k < 1 && cmp === me) me.f = requestAnimationFrame(step); };
        me.f = requestAnimationFrame(step);
    };

    // ---------- А13. сніг: лягає на лист, а коли мишка пішла, з'їжджає
    let snow = null;
    const NX = 150, NY = 100, field = (() => { const g = (w, h) => Array.from({ length: (w + 1) * (h + 1) }, Math.random), a = g(9, 7), b = g(26, 18), c = g(70, 48), at = (m, w, h, x, y) => { x *= w; y *= h; const i = x | 0, j = y | 0, u = x - i, v = y - j, q = (p, o) => m[(j + o) * (w + 1) + i + p]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v; }; return Float32Array.from({ length: NX * NY }, (_, k) => { const x = k % NX / NX, y = (k / NX | 0) / NY; return .45 * at(a, 9, 7, x, y) + .35 * at(b, 26, 18, x, y) + .2 * at(c, 70, 48, x, y); }); })();
    const snowOff = now => { if (!snow) return; if (now) { cancelAnimationFrame(snow.f); snow.c.remove(); } else snow.leave = performance.now(); snow = null; };
    const snowOn = card => {
        const w = box(card), img = w.querySelector("img"); if (snow?.card === card) return; snowOff();
        if (!img.naturalWidth || /\.jpe?g$/i.test(img.src)) return; w.querySelectorAll(".mo-snow").forEach(e => e.remove());
        const p = place(w), s = shape(img), W = w.clientWidth, H = w.clientHeight, D = Math.min(2, devicePixelRatio || 1), c = document.createElement("canvas"), g = c.getContext("2d"), grey = document.createElement("canvas"), cov = document.createElement("canvas"), cg = cov.getContext("2d"), small = document.createElement("canvas"), sg = small.getContext("2d"), pix = sg.createImageData(NX, NY);
        c.className = "mo-snow"; c.width = W * D; c.height = H * D; w.append(c); cov.width = p.w * D; cov.height = p.h * D; small.width = NX; small.height = NY; grey.width = cov.width; grey.height = cov.height; { const q = grey.getContext("2d"); q.filter = "grayscale(1) brightness(2.4) contrast(1.3)"; q.drawImage(img, 0, 0, grey.width, grey.height); }
        const R = Math.random, fl = Array.from({ length: 60 }, () => ({ x: R() * W, y: R() * H - H, r: .8 + R() * 1.900, v: 36 + R() * 46, q: R() * 7 })), lumps = [], me = snow = { card, c, f: 0, leave: 0 };
        let last = performance.now(); const t0 = last; let level = 0;
        const step = t => {
            const dt = Math.min(.04, (t - last) / 1000), gone = me.leave ? (t - me.leave) / 1000 : 0; last = t; if (!me.leave) level = Math.min(1, (t - t0) / 3400);
            const lim = .18 + level * .46, slide = gone * gone * 420; for (let i = 0; i < NX * NY; i++) { const y = (i / NX | 0) / NY, a = (lim - field[i] - .06 * y) * 9; pix.data[i * 4] = pix.data[i * 4 + 1] = 250; pix.data[i * 4 + 2] = 255; pix.data[i * 4 + 3] = a <= 0 ? 0 : a >= 1 ? 246 : a * 246; }
            sg.putImageData(pix, 0, 0); cg.globalCompositeOperation = "source-over"; cg.clearRect(0, 0, cov.width, cov.height); cg.imageSmoothingQuality = "high"; cg.drawImage(small, 0, slide * D, cov.width, cov.height); cg.globalCompositeOperation = "destination-in"; cg.drawImage(img, 0, 0, cov.width, cov.height); cg.globalCompositeOperation = "source-atop"; cg.globalAlpha = .34; cg.drawImage(grey, 0, 0); cg.globalAlpha = 1;
            g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.shadowColor = "rgba(40,60,84,.5)"; g.shadowBlur = 3 * D; g.shadowOffsetY = 1.5 * D; g.drawImage(cov, p.x, p.y, p.w, p.h); g.restore();
            if (me.leave && slide < p.h && lumps.length < 90) for (let i = 0; i < 4; i++) { const u = R(), [a, b] = s.at(s.low - .03); lumps.push({ x: p.x + (a + (b - a) * u) * p.w, y: p.y + s.low * p.h, v: 60 + R() * 60, r: 2 + R() * 4 }); }
            g.fillStyle = "#fff"; g.strokeStyle = "rgba(120,140,164,.55)"; g.lineWidth = .7;
            fl.forEach(f => { f.y += f.v * dt; f.x += Math.sin(t / 700 + f.q) * 9 * dt; if (f.y > H && !me.leave) { f.y = -6; f.x = R() * W; } g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.stroke(); });
            lumps.forEach(f => { f.v += 700 * dt; f.y += f.v * dt; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.stroke(); });
            if (gone > 1.100 || !c.isConnected) return c.remove(); me.f = requestAnimationFrame(step);
        };
        me.f = requestAnimationFrame(step);
    };

    // ---------- А14. вантажівка: товари лягають у кузов
    const load = new Map(), truck = document.createElement("button"); truck.type = "button"; truck.className = "mo-truck"; truck.hidden = true;
    truck.innerHTML = '<span class="mo-truck-say" aria-live="polite"></span><span class="mo-road"><svg viewBox="0 0 300 120" aria-hidden="true"><g class="pile"></g><path d="M10 78H206V88H10Z" fill="#2b3036"/><path d="M10 78V50M206 78V34" stroke="#2b3036" stroke-width="5"/><path d="M212 88V34h34c7 0 11 3 14 9l12 22 14 5c4 2 6 5 6 9v9Z" fill="#c83232"/><path d="M226 42h19c4 0 6 2 8 5l9 17h-36Z" fill="#dfe7ee"/><path d="M10 88H292V95H10Z" fill="#17191e"/><g class="wh"><circle cx="58" cy="98" r="17"/><path d="M58 88v20M48 98h20"/></g><g class="wh"><circle cx="100" cy="98" r="17"/><path d="M100 88v20M90 98h20"/></g><g class="wh"><circle cx="250" cy="98" r="17"/><path d="M250 88v20M240 98h20"/></g></svg></span>';
    document.body.append(truck);
    const pile = () => { truck.querySelector(".pile").innerHTML = [...load.values()].slice(-9).map((c, i) => `<path d="M20 ${74 - i * 7}${"l5 -5h7l5 5h5".repeat(8)}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`).join(""); truck.querySelector(".mo-truck-say").textContent = load.size ? `На машині ${load.size} ${word(load.size)}. Відправити?` : "Додай товар у запит"; truck.hidden = !has("a14"); };
    const toTruck = async card => {
        const k = code(card), a = card.querySelector(".catalog-request"), set = yes => { a.textContent = yes ? "✓ На машині" : "+ Запит"; a.classList.toggle("mo-added", yes); };
        if (load.delete(k)) { set(false); return pile(); }
        const w = box(card), r = w.getBoundingClientRect(), t = truck.querySelector("svg").getBoundingClientRect(), f = w.cloneNode(true); f.querySelectorAll(":not(img)").forEach(e => e.remove()); f.classList.remove("has-drawing", "show-drawing"); f.classList.add("mo-fly");
        f.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(f); set(true);
        const x = t.left + t.width * .36 - r.left - r.width / 2, y = t.top + t.height * .5 - r.top - r.height / 2, z = t.width * .62 / r.width;
        load.set(k, w.classList.contains("metal-color-enabled") ? w.style.getPropertyValue("--metal-color") || "#9aa3ab" : "#9aa3ab");
        await f.animate([{ transform: "none" }, { transform: `translate(${x * .45}px, ${Math.min(y * .3, 0) - 90}px) scale(.8)`, offset: .45 }, { transform: `translate(${x}px, ${y}px) scale(${z}, ${z * .3})`, opacity: 1, offset: .95 }, { transform: `translate(${x}px, ${y}px) scale(${z}, ${z * .1})`, opacity: 0 }], { duration: calm.matches ? 1 : 780, easing: "cubic-bezier(.4,.1,.3,1)" }).finished; f.remove(); pile();
        truck.querySelector("svg").animate([{ transform: "none" }, { transform: "translateY(4px)" }, { transform: "none" }], 240);
    };
    truck.addEventListener("click", async () => {
        if (!load.size || truck.classList.contains("go")) return; truck.classList.add("go"); truck.querySelector(".mo-truck-say").textContent = "Поїхали!";
        await wait(1500); load.clear(); cards().forEach(c => { const a = c.querySelector(".catalog-request"); a.textContent = "+ Запит"; a.classList.remove("mo-added"); }); pile(); truck.classList.remove("go"); truck.classList.add("back"); await wait(700); truck.classList.remove("back");
    });

    // ---------- А15. рулетка: міряє каталог, поки гортаєш
    const lay = section.querySelector(".catalog-layout"), tape = make("mo-tape", lay, '<div class="mo-tape-band"></div><div class="mo-tape-case"></div><div class="mo-tape-end"><b></b></div>'); let tapeH = 0, tapeF = 0;
    for (let i = 1; i < 60; i++) tape.firstChild.insertAdjacentHTML("beforeend", `<span style="top:${i * 100}px">${i * 10}</span>`);
    const measure = () => {
        tapeF = 0; if (!has("a15")) return; const g = grid.getBoundingClientRect(), l = lay.getBoundingClientRect(), H = g.height, want = Math.max(26, Math.min(H, innerHeight * .62 - g.top)), go = () => { tapeH += (want - tapeH) * .2; if (Math.abs(want - tapeH) < .6) tapeH = want; tape.style.setProperty("--len", tapeH + "px"); };
        tape.style.top = g.top - l.top + "px"; tape.style.left = g.left - l.left - 28 + "px"; go();
        const all = cards().length, n = cards().filter(c => c.offsetTop < tapeH - 40).length, first = Number(grid.querySelector(".catalog-card-index")?.textContent) || 1, total = document.getElementById("catalog-results-count").textContent.match(/\d+$/)?.[0] || all;
        tape.querySelector("b").textContent = `${Math.min(Number(total), first - 1 + Math.max(1, n))} з ${total}`; if (tapeH !== want) tapeF = requestAnimationFrame(measure);
    };
    const askTape = () => { if (!tapeF) tapeF = requestAnimationFrame(measure); };
    addEventListener("scroll", askTape, { passive: true }); addEventListener("resize", askTape);

    // ---------- А16. профіль у меню: край плашки повторює форму товару
    const menu = section.querySelector(".catalog-categories"), plate = document.createElementNS("http://www.w3.org/2000/svg", "svg"), K = 90; plate.classList.add("mo-plate"); plate.innerHTML = "<path/>"; menu.append(plate);
    const trap = (n, a, b) => u => { const x = (u * n) % 1; return x < a ? 1 : x < b ? 1 - (x - a) / (b - a) : x < a + b ? 0 : (x - a - b) / (1 - a - b || 1); };
    const EDGE = { "metal-tile": u => (.5 + .5 * Math.cos(u * 3 * 2 * Math.PI)) ** .8, profnastil: trap(3, .3, .45), facade: trap(6, .25, .4), accessories: u => Math.abs(((u * 7) % 1) - .5) * 2 };
    let plateNow = null, plateF = 0;
    const slide = quick => {
        cancelAnimationFrame(plateF); if (!has("a16")) return; const b = menu.querySelector(".category-button.active"), f = EDGE[b.dataset.category] || (() => 0), to = { y: b.offsetTop, h: b.offsetHeight, e: Array.from({ length: K + 1 }, (_, i) => f(i / K)) }, from = plateNow || to, W = menu.clientWidth, t0 = performance.now();
        const step = t => {
            const x = quick ? 1 : Math.min(1, (t - t0) / 620), k = 1 - Math.pow(1 - x, 3) * Math.cos(x * 5), m = Math.min(1, x * 1.3), mix = (a, b2, q) => a + (b2 - a) * q;
            plateNow = { y: mix(from.y, to.y, k), h: mix(from.h, to.h, m), e: from.e.map((v, i) => mix(v, to.e[i], m)) };
            plate.firstChild.setAttribute("d", `M0 ${plateNow.y}L` + plateNow.e.map((v, i) => `${(W + 3 + v * 12).toFixed(1)} ${(plateNow.y + plateNow.h * i / K).toFixed(1)}`).join("L") + `L0 ${plateNow.y + plateNow.h}Z`);
            if (x < 1) plateF = requestAnimationFrame(step);
        };
        step(t0);
    };
    addEventListener("resize", () => slide(true));

    // ---------- чому каталог перемалювався
    let why = "start";
    const mark = r => { why = r; const turn = r === "category" || r === "page"; if (has("a9") && turn) before = cards().map(c => { const o = box(c).cloneNode(true); o.querySelectorAll(":not(img)").forEach(e => e.remove()); o.classList.remove("has-drawing", "show-drawing"); return o; }); if (has("a10") && turn) { sheet = grid.cloneNode(true); sheet.removeAttribute("id"); sheet.classList.add("mo-page"); sheet.setAttribute("aria-hidden", "true"); } if (r === "category") requestAnimationFrame(() => slide()); layersOff(); cmpOff(); snowOff(true); if (has("a4") && r === "color") old = new Map(cards().filter(c => box(c).classList.contains("metal-color-enabled")).map(c => { const o = box(c).cloneNode(true); o.querySelectorAll(":not(img)").forEach(e => e.remove()); o.classList.remove("has-drawing", "show-drawing"); return [code(c), o]; })); if (has("a7") && (r === "sort" || r === "filter")) remember(); };
    document.addEventListener("click", e => {
        if (e.target.closest(".category-button")) mark("category");
        else if (e.target.closest("#catalog-pagination button")) mark("page");
        else if (e.target.closest("#reset-filters")) mark("filter");
        const a = e.target.closest(".catalog-request");
        if (a && has("a14")) { const c = a.closest(".catalog-product-card"); if (c && grid.contains(c)) { e.preventDefault(); toTruck(c); } return; }
        if (a && has("a8")) { const c = a.closest(".catalog-product-card"); if (c) { e.preventDefault(); fasten(c); } return; }
        const w = e.target.closest(".catalog-product-image"), c = w?.closest(".catalog-product-card");
        if (c && has("a3") && grid.contains(c) && !e.target.closest("button")) openBig(c);
    }, true);
    document.addEventListener("change", e => { if (e.target.closest("#filter-colors") && e.target.type === "radio") mark("color"); else if (e.target.closest(".catalog-filters")) mark("filter"); else if (e.target.id === "catalog-sort") mark("sort"); }, true);
    document.addEventListener("input", e => { if (e.target.id === "catalog-search") mark("filter"); }, true);

    const drawn = () => {
        const r = why; why = ""; rainOff();
        if (has("a8")) cards().forEach(c => { if (picked.has(code(c)) && !mine(c).length) { label(c, true); screws(c, true); } });
        askTape();
        if (has("a14")) cards().forEach(c => { if (load.has(code(c))) { const a = c.querySelector(".catalog-request"); a.textContent = "✓ На машині"; a.classList.add("mo-added"); } });
        if (!r || calm.matches) return;
        if (r === "category" || r === "page" || r === "start") { if (has("a1")) cards().forEach(roll); else if (has("a2")) cards().forEach(crane); else if (has("a9")) { cards().forEach(cut); before = []; } else if (has("a10") && r !== "start") windUp(); }
        if (r === "color" && has("a4")) paint();
        if ((r === "sort" || r === "filter") && has("a7")) move();
    };
    new MutationObserver(list => { if (list.some(m => [...m.addedNodes].some(n => n.classList?.contains("catalog-product-card") && !n.classList.contains("mo-gone")))) drawn(); }).observe(grid, { childList: true });

    grid.addEventListener("pointermove", e => { if (has("a5") && e.pointerType !== "touch") { grid.classList.add("mo-sunny"); sunAt(e.clientX, e.clientY); } });
    grid.addEventListener("pointerleave", () => { sunOff(); rainOff(); layersOff(); cmpOff(); snowOff(); });
    grid.addEventListener("pointerover", e => { const c = e.target.closest(".catalog-product-card"); if (!c) return; if (has("a6")) rainOn(c); if (has("a11")) layersOn(c); if (has("a12")) cmpOn(c); if (has("a13")) snowOn(c); });

    window.catalogMotion = {
        set(list) {
            on.clear(); list.forEach(k => on.add(k)); section.dataset.motion = list.join(" ");
            sunOff(); rainOff(); layersOff(); cmpOff(); snowOff(true); big?.close(); picked.clear(); drawTray(); load.clear(); pile(); plateNow = null; slide(true); tapeH = 0; askTape();
            grid.querySelectorAll(".mo-sun, .mo-shade, .mo-screw").forEach(e => e.remove()); cards().forEach(c => c.querySelector(".mo-added") && label(c, false));
        },
        cards, box, code, openBig, sunAt, sunOff, rainOn, rainOff, layersOn, layersOff, cmpOn, cmpOff, snowOn, snowOff, truck, sunny: () => grid.classList.add("mo-sunny"), close: () => big?.close()
    };
});
