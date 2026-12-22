// =====================================================
// ЕФЕКТИ КАТАЛОГУ (К1–К9)
// Які саме ввімкнено, каже атрибут data-fx на .catalog-section: data-fx="k1 k4"
// Підключати ПЕРЕД products-catalog.js, щоб побачити перше малювання карток
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
    const section = document.querySelector(".catalog-section");
    const grid = document.getElementById("catalog-products");
    if (!section || !grid || typeof products === "undefined") return;

    const on = new Set();
    const has = k => on.has(k);
    const byArticle = new Map(products.map(p => [p.article, p]));
    const cardsNow = () => [...grid.querySelectorAll(".catalog-product-card")];
    const articleOf = card => card.querySelector(".catalog-product-article").textContent;
    const wrapOf = card => card.querySelector(".catalog-product-image");
    const metal = w => w.classList.contains("metal-color-enabled") ? w.style.getPropertyValue("--metal-color") : "";

    // прямокутник, який фото реально займає всередині блоку
    const photoRect = w => {
        const img = w.querySelector("img"), W = w.clientWidth - 20, H = w.clientHeight - 20;
        const nw = img.naturalWidth || W, nh = img.naturalHeight || H;
        const cover = getComputedStyle(img).objectFit === "cover";
        const k = (cover ? Math.max : Math.min)(W / nw, H / nh);
        return { x: 10 + (W - nw * k) / 2, y: 10 + (H - nh * k) / 2, w: nw * k, h: nh * k, W, H };
    };
    const ready = img => img.complete && img.naturalWidth ? Promise.resolve() : new Promise((yes, no) => { img.addEventListener("load", () => yes(), { once: true }); img.addEventListener("error", no, { once: true }); });

    // ---------- К1
    const paint = (card, i, old) => {
        const w = wrapOf(card);
        if (!metal(w)) return;
        const e = document.createElement("span");
        e.className = "fx-paint";
        e.style.setProperty("--old", old);
        e.style.setProperty("--d", (i % 3) * .09 + Math.floor(i / 3) * .12 + "s");
        w.appendChild(e);
        e.addEventListener("animationend", () => e.remove());
    };

    // ---------- К2
    const lay = (card, i) => {
        card.style.setProperty("--d", i * .07 + "s");
        card.classList.add("fx-lay");
        card.addEventListener("animationend", e => { if (e.target === card) card.classList.remove("fx-lay"); });
    };

    // ---------- К3: контури рахуємо з самого фото
    const plan = async (card, i) => {
        const w = wrapOf(card), img = w.querySelector("img");
        img.loading = "eager";
        w.classList.add("fx-plan-wait");
        w.style.setProperty("--d", (i % 6) * .1 + "s");
        try { await ready(img); } catch { w.classList.remove("fx-plan-wait"); return; }      // фото не завантажилось — показуємо запасне
        if (!card.isConnected) return;
        const r = photoRect(w), W = r.W, H = r.H, cv = document.createElement("canvas");
        cv.className = "fx-plan";
        const S = 1.5, cw = cv.width = Math.round(W * S), ch = cv.height = Math.round(H * S);
        const c = cv.getContext("2d", { willReadFrequently: true });
        c.imageSmoothingQuality = "high";
        c.drawImage(img, (r.x - 10) * S, (r.y - 10) * S, r.w * S, r.h * S);
        const src = c.getImageData(0, 0, cw, ch), d = src.data, g = new Float32Array(cw * ch);
        for (let k = 0; k < g.length; k++) { const a = d[k * 4 + 3] / 255; g[k] = (d[k * 4] * .3 + d[k * 4 + 1] * .59 + d[k * 4 + 2] * .11) * a + 255 * (1 - a); }
        const out = c.createImageData(cw, ch), o = out.data;
        for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
            const k = y * cw + x;
            const gx = g[k - cw + 1] + 2 * g[k + 1] + g[k + cw + 1] - g[k - cw - 1] - 2 * g[k - 1] - g[k + cw - 1];
            const gy = g[k + cw - 1] + 2 * g[k + cw] + g[k + cw + 1] - g[k - cw - 1] - 2 * g[k - cw] - g[k - cw + 1];
            const v = Math.min(1, Math.max(0, (Math.hypot(gx, gy) - 34) / 190));
            o[k * 4] = 40; o[k * 4 + 1] = 52; o[k * 4 + 2] = 70; o[k * 4 + 3] = v * 255;
        }
        c.putImageData(out, 0, 0);
        w.appendChild(cv);
        requestAnimationFrame(() => w.classList.add("fx-plan-go"));
        cv.addEventListener("animationend", e => { if (e.animationName === "fxPlanOut") { cv.remove(); w.classList.remove("fx-plan-wait", "fx-plan-go"); } });
    };

    // ---------- К4
    const dims = card => {
        const p = byArticle.get(articleOf(card)), w = wrapOf(card);
        if (!p || !p.usefulWidth || w.querySelector(".fx-dim")) return;
        w.classList.add("fx-has-dim");
        ready(w.querySelector("img")).then(() => {
            const k = .76, r = photoRect(w), cx = w.clientWidth / 2, cy = w.clientHeight / 2;
            const x0 = cx + (Math.max(10, r.x) - cx) * k, x1 = cx + (Math.min(w.clientWidth - 10, r.x + r.w) - cx) * k;
            const y0 = cy + (Math.max(10, r.y) - cy) * k, y1 = cy + (Math.min(w.clientHeight - 10, r.y + r.h) - cy) * k;
            const yb = y1 + 16, xr = x1 + 14, tick = (x, y) => `M${x - 4} ${y + 4}L${x + 4} ${y - 4}`;
            const yw = y1 - 16;
            w.insertAdjacentHTML("beforeend", `<svg class="fx-dim" aria-hidden="true">
                <path class="ext" pathLength="1" d="M${x0} ${y1}V${yb + 5}"/><path class="ext" pathLength="1" d="M${x1} ${y1}V${yb + 5}"/>
                <path pathLength="1" d="M${(x0 + x1) / 2 - 36} ${yb}H${x0}"/><path pathLength="1" d="M${(x0 + x1) / 2 + 36} ${yb}H${x1}"/><path pathLength="1" d="${tick(x0, yb)}"/><path pathLength="1" d="${tick(x1, yb)}"/>
                <text x="${(x0 + x1) / 2}" y="${yb + 4.500}">${p.usefulWidth}</text>
                <path class="ext" pathLength="1" d="M${x1 - 6} ${yw}H${xr + 5}"/><path class="ext" pathLength="1" d="M${x1} ${y1}H${xr + 5}"/>
                <path pathLength="1" d="M${xr} ${yw}V${y1}"/><path pathLength="1" d="${tick(xr, yw)}"/><path pathLength="1" d="${tick(xr, y1)}"/>
                <text x="${Math.min(xr, w.clientWidth - 26)}" y="${yw - 9}">${p.waveHeight || ""}</text></svg>`);
        }).catch(() => {});
    };

    // ---------- К5
    const shine = card => {
        const w = wrapOf(card), img = w.querySelector("img");
        let e = w.querySelector(".fx-shine");
        if (!e) {
            e = document.createElement("span");
            e.className = "fx-shine";
            if (!/\.jpe?g$/i.test(img.src)) e.style.setProperty("--shape", `url("${img.src}")`);
            w.appendChild(e);
        }
        e.classList.remove("run"); void e.offsetWidth; e.classList.add("run");
    };

    // ---------- К6
    let lens = null;
    const lensOff = () => { if (lens) { lens.el.remove(); lens = null; } };
    const lensAt = (card, x, y) => {       // x, y — у межах блоку з фото
        const w = wrapOf(card), Z = 2.5;
        if (!lens || lens.card !== card) {
            lensOff();
            const el = document.createElement("div"), copy = w.cloneNode(true);
            el.className = "fx-lens"; el.setAttribute("aria-hidden", "true");
            copy.querySelectorAll("span, svg, canvas").forEach(n => n.remove());
            copy.style.width = w.offsetWidth + "px"; copy.style.height = w.offsetHeight + "px";
            el.appendChild(copy); card.appendChild(el);
            lens = { el, copy, card };
        }
        lens.el.style.transform = `translate(${w.offsetLeft + x}px, ${w.offsetTop + y}px)`;
        lens.copy.style.transform = `translate(${72 - x * Z}px, ${72 - y * Z}px) scale(${Z})`;
    };

    // ---------- К7
    const cart = document.createElement("div"), items = new Map();
    cart.className = "fx-cart"; cart.hidden = true;
    cart.innerHTML = '<div class="fx-cart-list" hidden><ul></ul><a href="tel:+380681048767">Зателефонувати й назвати список</a></div><button class="fx-cart-btn" type="button" aria-expanded="false">Ваш запит <b>0</b></button>';
    document.body.appendChild(cart);
    const list = cart.querySelector(".fx-cart-list"), cartBtn = cart.querySelector(".fx-cart-btn");
    const drawCart = () => {
        cart.hidden = !has("k7") || !items.size;
        if (!items.size) { list.hidden = true; cartBtn.setAttribute("aria-expanded", "false"); }
        cart.querySelector("b").textContent = items.size;
        const ul = cart.querySelector("ul"); ul.innerHTML = "";
        items.forEach((name, art) => {
            const li = document.createElement("li"), s = document.createElement("span"), b = document.createElement("button");
            s.textContent = `${art} ${name}`; b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", `Прибрати: ${name}`);
            b.addEventListener("click", () => { items.delete(art); drawCart(); marks(); });
            li.append(s, b); ul.appendChild(li);
        });
    };
    const marks = () => cardsNow().forEach(card => {
        const a = card.querySelector(".catalog-request"), yes = has("k7") && items.has(articleOf(card));
        a.classList.toggle("is-added", yes); a.textContent = yes ? "✓ Додано" : "+ Запит";
    });
    cartBtn.addEventListener("click", () => { list.hidden = !list.hidden; cartBtn.setAttribute("aria-expanded", !list.hidden); });
    const add = card => {
        const art = articleOf(card);
        if (items.has(art)) { items.delete(art); drawCart(); marks(); return; }
        items.set(art, byArticle.get(art).name);
        cart.hidden = false;
        const w = wrapOf(card), a = w.getBoundingClientRect(), b = cartBtn.getBoundingClientRect(), f = w.cloneNode(true);     // копіюємо весь блок, щоб летів вибраний колір
        f.querySelectorAll("span, svg, canvas").forEach(n => n.remove());
        f.classList.add("fx-fly"); f.style.left = a.left + "px"; f.style.top = a.top + "px"; f.style.width = a.width + "px"; f.style.height = a.height + "px"; f.style.boxSizing = "border-box";
        document.body.appendChild(f);
        const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
        f.animate([
            { transform: "none", opacity: 1 },
            { transform: `translate(${dx * .45}px, ${dy * .45 - 90}px) scale(.6) rotate(-8deg)`, opacity: 1, offset: .5 },
            { transform: `translate(${dx}px, ${dy}px) scale(.1) rotate(10deg)`, opacity: .4 }
        ], { duration: 750, easing: "cubic-bezier(.4, 0, .3, 1)" }).onfinish = () => {
            f.remove(); drawCart(); cart.classList.remove("bump"); void cart.offsetWidth; cart.classList.add("bump");
        };
        marks();
    };
    grid.addEventListener("click", e => {
        const a = e.target.closest(".catalog-request");
        if (a && has("k7")) { e.preventDefault(); add(a.closest(".catalog-product-card")); }
    });

    // ---------- К8
    const roll = () => document.querySelectorAll(".catalog-stats dd").forEach(dd => {
        const v = dd.dataset.v || dd.textContent.trim();
        if (!/^\d+$/.test(v)) return;
        dd.dataset.v = v; dd.setAttribute("aria-label", v); dd.innerHTML = "";
        [...v].forEach((n, i) => {
            const box = document.createElement("span"), col = document.createElement("span"), last = (i + 1) * 10 + +n;
            box.className = "fx-roll"; box.setAttribute("aria-hidden", "true");
            col.textContent = Array.from({ length: last + 1 }, (_, k) => k % 10).join("\n");
            col.style.setProperty("--n", last); col.style.setProperty("--i", i);
            box.appendChild(col); dd.appendChild(box); void box.offsetWidth;
            requestAnimationFrame(() => box.classList.add("run"));
        });
    });

    // ---------- К9
    const nav = document.querySelector(".catalog-categories"), slide = document.createElement("span");
    slide.className = "fx-slide"; slide.setAttribute("aria-hidden", "true"); nav.prepend(slide);
    const slideTo = () => { const b = nav.querySelector(".category-button.active"); if (b) { slide.style.height = b.offsetHeight + "px"; slide.style.transform = `translateY(${b.offsetTop}px)`; } };
    nav.addEventListener("click", () => requestAnimationFrame(slideTo));
    addEventListener("resize", slideTo);

    // ---------- картки перемалювались: розбираємось, чому саме
    let lastKey = "", lastColor = "";
    const rendered = () => {
        lensOff();
        const cards = cardsNow(), key = cards.map(articleOf).join(), first = cards.map(wrapOf).find(metal), color = first ? metal(first) : "";
        const recolor = key === lastKey && color && lastColor && color !== lastColor;
        cards.forEach((card, i) => {
            if (recolor && has("k1")) paint(card, i, lastColor);
            if (!recolor && has("k2")) lay(card, i);
            if (!recolor && has("k3")) plan(card, i);
            if (has("k4")) dims(card);
        });
        lastKey = key; lastColor = color; marks();
    };
    new MutationObserver(rendered).observe(grid, { childList: true });

    // ---------- мишка й дотик
    const cardAt = e => e.target.closest && e.target.closest(".catalog-product-card");
    const dimOn = (card, v) => { if (has("k4")) wrapOf(card).classList.toggle("fx-dim-on", v && wrapOf(card).classList.contains("fx-has-dim")); };
    let over = null;
    grid.addEventListener("pointerover", e => {
        const card = cardAt(e);
        if (card === over || e.pointerType === "touch") return;
        if (over && over.isConnected) dimOn(over, false);
        over = card;
        if (card) { dimOn(card, true); if (has("k5")) shine(card); }
    });
    grid.addEventListener("pointerleave", () => { if (over && over.isConnected) dimOn(over, false); over = null; lensOff(); });
    grid.addEventListener("pointermove", e => {
        if (!has("k6") || e.pointerType === "touch") return;
        const w = e.target.closest(".catalog-product-image");
        if (!w || w.closest(".fx-lens")) { lensOff(); return; }
        const r = w.getBoundingClientRect(); lensAt(w.closest(".catalog-product-card"), e.clientX - r.left, e.clientY - r.top);
    });
    grid.addEventListener("click", e => {          // на телефоні — дотик до фото
        if (matchMedia("(hover: hover)").matches) return;
        const w = e.target.closest(".catalog-product-image"); if (!w) return;
        const card = w.closest(".catalog-product-card"), r = w.getBoundingClientRect();
        dimOn(card, !w.classList.contains("fx-dim-on"));
        if (has("k5")) shine(card);
        if (has("k6")) lens && lens.card === card ? lensOff() : lensAt(card, e.clientX - r.left, e.clientY - r.top);
    });

    // ---------- вмикання
    const set = names => {
        on.clear(); names.forEach(n => on.add(n));
        for (let i = 1; i <= 9; i++) section.classList.toggle("fx-k" + i, has("k" + i));
        lensOff(); drawCart(); marks(); slideTo();
        if (has("k4")) cardsNow().forEach(dims);
        else grid.querySelectorAll(".fx-dim").forEach(d => { d.parentElement.classList.remove("fx-has-dim", "fx-dim-on"); d.remove(); });
        if (has("k8")) roll();
    };
    window.catalogFx = { set, shine, lensAt, lensOff, roll, dimOn, add, cardsNow, wrapOf };
    // products-catalog.js малює перші картки в цьому ж кадрі, тож вмикаємо одразу
    set((section.dataset.fx || "").split(/\s+/).filter(Boolean));
    if (has("k8")) setTimeout(roll, 0);
});
