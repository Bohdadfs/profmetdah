/* ДЕМО: поведінка варіантів Р13–Р23 */
(() => {
    const grid = document.getElementById("catalog-products"), section = document.querySelector(".catalog-section");
    if (!grid || !section) return;
    // форма хвилі кожного профілю: [висота, точки однієї хвилі, крок], міліметри
    const PROFILES = {"PK-20":[19,[[0,19],[31,19],[53.5,0],[117.5,0]],140.0],"PS-7":[7,[[0,7],[89,7],[93.5,0],[112.5,0]],117.0],"PS-12":[12,[[0,12],[51,12],[71,0],[120,0]],140],"PK-18":[16.5,[[0,16.5],[34,16.5],[52,0],[121,0]],139],"PK-18+":[18,[[0,18],[30,18],[48,0],[118,0]],136],"PK-45":[44,[[0,44],[30,44],[76.5,0],[110.5,0],[119,8],[127.5,0],[161.5,0]],208],"PK-57":[57,[[0,57],[45,57],[86.5,0],[136.5,0],[147.5,11],[158.5,0],[208.5,0]],250],"PK-35":[35,[[0,35],[41.6,35],[77.3,0],[120.3,0],[129.8,8.5],[139.3,0],[182.3,0]],218],"PK-75":[75,[[0,75],[39,75],[46.4,54.6],[55.6,50],[72.2,0],[114,0],[116,3.5],[119.5,5],[123,3.5],[125,0],[166.8,0],[183.4,50],[192.6,54.6]],200],"PK-92":[92,[[0,92],[31,92],[40,87],[50,92],[81,92],[100,70.5],[130,22.5],[140,14.3],[148,0],[179,0],[196,5],[213,0],[243,0],[251,14.3],[261,22.5],[291,70.5]],310],"FN-KL":[19,[[0,19],[10,19],[17.25,0],[35.25,0],[42.5,19],[52.5,19],[59.75,0],[347.75,0]],355],"FN-TR":[19,[[0,19],[10,19],[17.25,0],[35.25,0],[42.5,19],[52.5,19],[59.75,0],[144.95,0],[146.95,2],[166.45,2],[168.45,0],[239.05,0],[241.05,2],[260.55,2],[262.55,0],[347.75,0]],355],"FA-002":[8,[[0,8],[52,8],[57,0],[111,0]],116],"FA-003":[9,[[0,9],[70,9],[78.75,0],[96.75,0]],105.5],"FA-004":[14,[[0,14],[104,14],[116.5,0],[151.5,0]],164.0],"FA-005":[16.5,[[0,16.5],[69,16.5],[87,0],[121,0]],139],"FA-006":[18,[[0,18],[70,18],[88,0],[118,0]],136],"FA-007":[19,[[0,19],[65,19],[87.5,0],[118.5,0]],141.0]};
    const body = document.body, $ = (s, root = document) => root.querySelector(s), $$ = (s, root = document) => [...root.querySelectorAll(s)];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(hover: hover)").matches;
    const make = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = "x2 " + cls; e.innerHTML = html; return e; };
    const cards = () => $$(".catalog-product-card", grid), article = card => $(".catalog-product-article", card)?.textContent.trim();
    const height = card => { const p = PROFILES[article(card)]; return p ? p[0] : null; };
    const seen = typeof IntersectionObserver === "function" ? new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target.dataset.seen); seen.unobserve(e.target); } }), { threshold: .35 }) : null;
    const watch = (e, cls) => { e.dataset.seen = cls; if (seen && !calm) seen.observe(e); else e.classList.add(cls); };
    const rows = () => { const m = new Map(); cards().filter(c => c.offsetParent).forEach(c => { const y = c.offsetTop; if (!m.has(y)) m.set(y, []); m.get(y).push(c); }); return [...m.values()]; };
    let bin = [];   // що прибрати, коли варіант вимикають
    const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); bin.push(() => el.removeEventListener(type, fn, opt)); };

    const V = {
        // осі: вертикалі по краях колонок, горизонталі по краях рядів
        osi: {
            on() { const h2 = $(".catalog-heading h2"), old = h2.innerHTML, [a, ...b] = h2.textContent.trim().split(" "); h2.innerHTML = `${a} <b>${b.join(" ")}</b>`; bin.push(() => { h2.innerHTML = old; }); on(grid, "mouseover", e => this.hot(e.target.closest(".catalog-product-card"))); on(grid, "mouseleave", () => this.hot(null)); },
            hot(card) { $$(".osi-line", section).forEach(l => l.classList.remove("hot")); if (!card) return; const r = card.getBoundingClientRect(), s = section.getBoundingClientRect(); $$(".osi-line", section).forEach(l => { const p = +l.dataset.p, near = (a, b) => Math.abs(a - b) < 2; if (l.classList.contains("v") ? near(p, r.left - s.left) || near(p, r.right - s.left) : near(p, r.top - s.top) || near(p, r.bottom - s.top)) l.classList.add("hot"); }); },
            layout() { $$(".osi-line", section).forEach(l => l.remove()); const s = section.getBoundingClientRect(), xs = new Set(), ys = new Set(), side = $(".catalog-sidebar").getBoundingClientRect(), g = grid.getBoundingClientRect(); xs.add(Math.round(side.left - s.left)); xs.add(Math.round(g.left - s.left)); xs.add(Math.round(g.right - s.left)); (rows()[0] || []).forEach(c => xs.add(Math.round(c.getBoundingClientRect().right - s.left))); ys.add(Math.round($(".catalog-layout").getBoundingClientRect().top - s.top)); rows().forEach(r => { const b = r[0].getBoundingClientRect(); ys.add(Math.round(b.top - s.top)); ys.add(Math.round(b.bottom - s.top)); }); xs.forEach(x => { const l = make("i", "osi-line v"); l.style.left = x + "px"; l.dataset.p = x; section.append(l); }); ys.forEach(y => { const l = make("i", "osi-line h"); l.style.top = y + "px"; if (y > Math.min(...ys)) l.style.left = Math.round(g.left - s.left) + "px"; l.dataset.p = y; section.append(l); }); }
        },
        // фільтри смугою зверху і лінійка висоти хвилі
        smuha: {
            on() {
                const groups = $$(".filter-group"); this.lo = 0; this.hi = 100;
                groups.forEach(g => { if ($("#filter-colors", g)) { g.classList.add("dots"); return; } const h = $("h4", g); h.tabIndex = 0; h.setAttribute("role", "button"); h.setAttribute("aria-expanded", "false"); const flip = () => { const open = !g.classList.contains("open"); groups.forEach(x => { x.classList.remove("open"); $("h4", x).setAttribute("aria-expanded", "false"); }); g.classList.toggle("open", open); h.setAttribute("aria-expanded", open); }; on(h, "click", flip); on(h, "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }); bin.push(() => { h.removeAttribute("tabindex"); h.removeAttribute("role"); h.removeAttribute("aria-expanded"); }); });
                on(document, "click", e => { if (!e.target.closest(".filter-group")) groups.forEach(g => g.classList.remove("open")); }); on(document, "keydown", e => { if (e.key === "Escape") groups.forEach(g => g.classList.remove("open")); });
                bin.push(() => { groups.forEach(g => g.classList.remove("open", "dots")); cards().forEach(c => c.classList.remove("too-high")); });
            },
            cards(list) {
                const known = list.map(height).filter(Boolean), old = $(".ruler"); if (!known.length) { old?.remove(); return; }
                if (!old) {
                    const r = make("div", "ruler", '<span>Висота хвилі</span><div class="ruler-track"><svg aria-hidden="true"></svg><input type="range" min="0" max="100" value="0" aria-label="Висота хвилі від, мм"><input type="range" min="0" max="100" value="100" aria-label="Висота хвилі до, мм"></div><output></output>'); $(".catalog-filters").append(r); const [a, b] = $$("input", r); a.value = this.lo; b.value = this.hi;
                    const go = e => { if (+a.value > +b.value) { if (e.target === a) a.value = b.value; else b.value = a.value; } this.lo = +a.value; this.hi = +b.value; this.apply(); }; a.addEventListener("input", go); b.addEventListener("input", go);
                }
                this.apply();
            },
            apply() {
                const list = cards(), fit = list.filter(c => { const h = height(c), ok = h == null || (h >= this.lo && h <= this.hi); c.classList.toggle("too-high", !ok); return ok; }); const r = $(".ruler"); if (!r) return;
                let g = ""; for (let v = 0; v <= 100; v++) { const big = v % 10 === 0, x = v + "%"; g += `<line x1="${x}" x2="${x}" y1="27" y2="${big ? 40 : v % 5 ? 32 : 36}" stroke="${v >= this.lo && v <= this.hi ? "#1b1d1f" : "#b6bdc5"}" stroke-width="${big ? 2 : 1}"/>`; if (big) g += `<text x="${x}" y="55">${v}</text>`; } $("svg", r).innerHTML = `<rect x="${this.lo}%" y="24" width="${this.hi - this.lo}%" height="3" fill="#c83232"/>` + g;
                $("output", r).innerHTML = `${this.lo}–${this.hi} мм, підходить <b>${fit.length}</b> з ${list.length}`;
            }
        },
        // тільки фото і перемикач густоти
        foto: {
            on() { const icon = n => `<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true">${Array.from({ length: n * n }, (_, i) => { const s = 22 / n; return `<rect x="${i % n * s + 1}" y="${(i / n | 0) * s + 1}" width="${s - 2.4}" height="${s - 2.4}"/>`; }).join("")}</svg>`, d = make("div", "density", `<button type="button" data-n="3" aria-label="Великі фото">${icon(2)}</button><button type="button" data-n="6" aria-label="Більше товарів у ряд">${icon(3)}</button>`); $(".catalog-sort").prepend(d); const set = n => { body.dataset.density = n; $$("button", d).forEach(b => b.setAttribute("aria-pressed", b.dataset.n === n)); }; d.addEventListener("click", e => { const b = e.target.closest("button"); if (b) set(b.dataset.n); }); set("3"); bin.push(() => delete body.dataset.density); }
        },
        // світло йде за мишкою
        prozhektor: { on() { on(grid, "mousemove", e => { const c = e.target.closest(".catalog-product-card"); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }); on(grid, "mouseout", e => { const c = e.target.closest(".catalog-product-card"); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--mx"); c.style.removeProperty("--my"); } }); bin.push(() => cards().forEach(c => { c.style.removeProperty("--mx"); c.style.removeProperty("--my"); })); } },
        // дах і димар на кожній картці
        budynky: { cards(list) { list.forEach(c => { if ($(".gable", c)) return; const e = make("div", "gable-wrap", '<svg class="gable" viewBox="0 0 400 96" preserveAspectRatio="none" aria-hidden="true"><path class="pipe" d="M292 4h22v44h-22z"/><path class="wall" d="M14 90L200 14L386 90V96H14z"/><path class="roof" d="M0 82L200 0L400 82V97L200 15L0 97z"/><path class="edge" d="M0 82L200 0L400 82V85L200 3L0 85z"/></svg><span class="smoke" aria-hidden="true"><i></i><i></i><i></i></span>'); c.prepend(e); }); } },
        // рулетка під кожним рядом
        ruletka: {
            on() { on(grid, "mousemove", e => { const r = grid.getBoundingClientRect(), x = clampX(e.clientX - r.left, r.width), y = e.clientY - r.top + 0; $$(".tape", grid).forEach(t => { const m = $(".tape-mark", t), hit = y > +t.dataset.top && y < t.offsetTop + 44; m.style.opacity = hit ? 1 : 0; if (hit) { m.style.left = x + "px"; m.firstChild.textContent = (x / 10).toFixed(1).replace(".", ",") + " см"; } }); }); on(grid, "mouseleave", () => $$(".tape-mark", grid).forEach(m => { m.style.opacity = 0; })); },
            layout() { const was = $$(".tape.out", grid).length; $$(".tape", grid).forEach(t => t.remove()); const w = grid.clientWidth; let g = ""; for (let x = 0; x <= w; x += 10) { const big = x % 100 === 0, half = x % 50 === 0; g += `<line x1="${x}" x2="${x}" y1="0" y2="${big ? 14 : half ? 11 : 7}" stroke="#1b1d1f" stroke-width="${big ? 1.6 : 1}"/>`; if (big && x && x < w - 20) g += `<text x="${x}" y="27"${x % 500 ? "" : ' class="red"'}>${x / 10}</text>`; } rows().forEach((r, i) => { const t = make("div", "tape", `<svg aria-hidden="true">${g}</svg><span class="tape-hook"></span><span class="tape-mark"><span></span></span>`), low = Math.max(...r.map(c => c.offsetTop + c.offsetHeight)); t.style.top = low + 24 + "px"; t.dataset.top = r[0].offsetTop; grid.append(t); if (i < was) t.classList.add("out"); else watch(t, "out"); }); }
        },
        // під карткою лежать листи всіх кольорів
        stopka: {
            cards(list) { const colors = $$("#filter-colors label").filter(l => $("input[type=radio]", l)).map(l => ({ name: l.textContent.trim(), color: getComputedStyle($(".filter-swatch", l)).backgroundColor, on: $("input", l).checked })); $$(".stack", grid).forEach(s => s.remove()); if (!colors.length) return; list.forEach(c => { if (!$(".metal-color-enabled", c)) return; const s = make("div", "stack"); s.style.setProperty("--n", colors.length); colors.forEach((k, i) => { const b = document.createElement("button"), [r, g, z] = k.color.match(/\d+/g).map(Number); b.type = "button"; b.style.cssText = `--i:${i};background:${k.color}`; b.className = (r + g + z > 600 ? "dark " : "") + (k.on ? "on" : ""); b.innerHTML = `<span>${k.name}</span>`; b.setAttribute("aria-label", "Показати колір " + k.name); if (!mouse) b.tabIndex = -1; b.addEventListener("click", () => { const l = $$("#filter-colors label").find(x => x.textContent.trim() === k.name); $("input", l)?.click(); }); s.append(b); }); c.append(s); }); },
            on() { on(document.getElementById("filter-colors"), "change", () => setTimeout(() => this.cards(cards()), 30)); }
        },
        // справжній розріз листа, усі в одному масштабі: ширина картки = 420 мм
        rozriz: { cards(list) { const L = 420; list.forEach(c => { if ($(".cross", c)) return; const p = PROFILES[article(c)], tile = /^MT-/.test(article(c) || ""); let d, h = 10, note = ""; if (p) { const [top, unit, step] = p, pts = [[...unit, [step, unit[0][1]]]][0], at = x => { const u = ((x % step) + step) % step; for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, m] = pts[i - 1], [b, n] = pts[i]; return m + (n - m) * (u - a) / (b - a || 1); } return pts[0][1]; }, all = new Set([0, L]), off = -unit[1][0] / 2; for (let k = -1; k * step < L + step; k++) unit.forEach(([a]) => { const x = k * step + a - off * 0 - step * .2; if (x > 0 && x < L) all.add(+x.toFixed(2)); }); h = top; d = "M" + [...all].sort((a, b) => a - b).map(x => `${x} ${(top - at(x + step * .2)).toFixed(2)}`).join("L"); note = `<span>Розріз листа</span><b>${String(top).replace(".", ",")} мм</b>`; } else if (tile) { h = 20; d = "M"; for (let x = 0; x <= L; x += 2) d += `${x ? "L" : ""}${x} ${(20 - 20 * (.5 + .5 * Math.cos(x / L * Math.PI * 10)) ** .75).toFixed(1)}`; } else d = `M0 5H${L}`; const e = make("div", "cross", `<svg viewBox="0 0 ${L} ${h}" aria-hidden="true"><path pathLength="1" d="${d}"/></svg><p>${note}</p>`); c.append(e); watch(e, "seen"); }); },
            // у ряду розрізи стоять на одному рівні, щоб кнопки не стрибали
            layout() { rows().forEach(r => { const all = r.map(c => $(".cross", c)).filter(Boolean); all.forEach(e => { e.style.minHeight = ""; }); const m = Math.max(...all.map(e => e.offsetHeight)); all.forEach(e => { e.style.minHeight = m + "px"; }); }); } },
        // список: фото товару їде за мишкою
        spysok: {
            on() { if (!mouse) return; const p = make("div", "peek"); body.append(p); let x = 0, y = 0, tx = 0, ty = 0, f = 0, last = null; const move = () => { x += (tx - x) * .16; y += (ty - y) * .16; p.style.transform = `translate(${x}px, ${y}px)`; f = Math.abs(tx - x) + Math.abs(ty - y) > .4 ? requestAnimationFrame(move) : 0; }; on(grid, "mousemove", e => { const c = e.target.closest(".catalog-product-card"); if (!c || innerWidth < 1001) return; if (c !== last) { last = c; p.replaceChildren($(".catalog-product-image", c).cloneNode(true)); $$(".drawing, .drawing-toggle", p).forEach(d => d.remove()); p.firstChild.classList.remove("show-drawing", "has-drawing"); } const fresh = p.style.opacity !== "1"; tx = Math.min(innerWidth - 430, e.clientX + 34); ty = Math.max(10, Math.min(innerHeight - 290, e.clientY - 135)); if (e.target.closest(".catalog-card-foot")) tx = e.clientX - 520; if (fresh || calm) { x = tx; y = ty; } p.style.opacity = 1; if (!f) f = requestAnimationFrame(move); }); on(grid, "mouseleave", () => { p.style.opacity = 0; last = null; }); }
        },
        // колонка під мишкою ширшає
        rozsuvna: {
            on() { on(grid, "mouseover", e => { const c = e.target.closest(".catalog-product-card"); if (c && innerWidth > 1000 && mouse) this.set(cards().filter(k => k.offsetParent).indexOf(c) % this.n); }); on(grid, "mouseleave", () => this.set(-1)); bin.push(() => { grid.style.gridTemplateColumns = ""; }); },
            layout() { grid.style.gridTemplateColumns = ""; this.n = innerWidth > 1000 ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0; this.now = null; this.set(-1); },
            set(i) { if (!this.n || i === this.now) return; this.now = i; grid.style.gridTemplateColumns = Array.from({ length: this.n }, (_, k) => k === i ? "minmax(0, 1.9fr)" : "minmax(0, 1fr)").join(" "); }
        }
    };
    const clampX = (x, w) => Math.max(0, Math.min(w, x));

    let key = "", queued = 0;
    const own = n => n.nodeType !== 1 || n.classList.contains("x2");
    const refresh = () => { const v = V[key]; if (!v) return; v.cards?.(cards()); v.layout?.(); };
    const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(refresh); };
    const change = () => { const next = body.dataset.lines || ""; if (next === key) return; bin.forEach(f => f()); bin = []; document.querySelectorAll(".x2").forEach(e => e.remove()); key = next; V[key]?.on?.(); refresh(); };
    new MutationObserver(change).observe(body, { attributes: true, attributeFilter: ["data-lines"] });
    new MutationObserver(list => { if (list.some(m => [...m.addedNodes, ...m.removedNodes].some(n => !own(n)))) later(); }).observe(grid, { childList: true });
    let w = innerWidth; addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; later(); } }); addEventListener("load", later); document.fonts?.ready.then(later);
    new ResizeObserver(() => { if (key === "osi") later(); }).observe(grid);
    change();
})();
