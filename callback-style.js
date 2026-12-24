// =========================================
// СТИЛЬНІ ВІКНА ДЗВІНКА: С1–С37
// =========================================
(() => {
    const PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, small = () => innerWidth < 761;

    // ---------- час: Пн–Пт 08:30–17:00, крок пів години
    const FROM = 8.5, LAST = 16.5, SLOTS = Array.from({ length: 17 }, (_, i) => FROM + i / 2), HOURS = [8.5, 9, 10, 11, 12, 13, 14, 15, 16];
    const lab = t => `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`;
    const MON = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"], WD = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], ON = ["", "у понеділок", "у вівторок", "у середу", "у четвер", "у пʼятницю"];
    const now = () => { if (window.CS_DEMO) return 7; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };   // у демці вільні всі години
    const free = (d, t) => d.n > 0 || t > now() + .25;
    function nearest() {
        const o = [], b = new Date();
        for (let n = 0; o.length < 4; n++) { const d = new Date(b.getFullYear(), b.getMonth(), b.getDate() + n); if (d.getDay() % 6 && (n || now() + .25 < LAST)) o.push({ n, name: n === 0 ? "Сьогодні" : n === 1 ? "Завтра" : `${WD[d.getDay()]}, ${d.getDate()}`, when: n === 0 ? "сьогодні" : n === 1 ? "завтра" : `${ON[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}` }); }
        return o;
    }
    let days, S, root = null, kind = "c1", timers = [], loop = 0, last = null;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const about = t => Math.floor(t) === 11 ? "об" : "о", when = () => `${S.day.when} ${about(S.t)}\u00a0${lab(S.t)}`;
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

    // ---------- шматки розмітки
    const dayB = () => days.map((d, i) => `<button type="button" data-day="${i}">${d.name}</button>`).join("");
    const hourB = (l = HOURS) => l.map(t => `<button type="button" data-time="${t}">${lab(t)}</button>`).join("");
    const TEL = `<input class="cs-tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="067 000 00 00" aria-label="Ваш номер телефону">`;
    const ERR = `<div class="cs-err" role="alert"></div>`, X = `<button type="button" class="cs-x" aria-label="Закрити"></button>`, THX = `<div class="cs-thx" aria-live="polite"><p></p></div>`;
    const send = (t = "Чекаю на дзвінок") => `<button type="submit" class="cs-send">${t}</button>`;
    const range = `<input type="range" min="0" max="16" step="1" aria-label="Година">`;
    const win = inner => `<div class="cs-win" role="dialog" aria-modal="true" aria-label="Замовити дзвінок" tabindex="-1"><form novalidate>${inner}</form></div>`;

    // ---------- перетягування і плавне значення часу
    function drag(el, move, start) { let on = false; el.addEventListener("pointerdown", e => { on = true; el.setPointerCapture(e.pointerId); if (start) start(e); move(e, true); }); el.addEventListener("pointermove", e => on && move(e, false)); ["pointerup", "pointercancel"].forEach(n => el.addEventListener(n, () => { on = false; })); }
    const angle = (e, el) => { const b = el.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
    const turn = d => ((d + 540) % 360) - 180;
    function spin(el, perHour, sign = 1) { let a = 0, v = 0; drag(el, (e, first) => { const n = angle(e, el); if (!first) { v += turn(n - a) * sign / perHour; setT(clamp(v, FROM, LAST)); } a = n; }, () => { v = S.t; }); }
    let g = 0;
    function glide(f) { cancelAnimationFrame(loop); let p = glide.p || performance.now(); const to = () => glide.at == null ? S.t : glide.at, step = n => { if (!root) return; const d = Math.min(.05, Math.max(0, n - p) / 1000), T = to(); p = glide.p = n; g += (T - g) * (1 - Math.exp(-d * (glide.k || 9))); if (Math.abs(T - g) < .003) g = T; f(g); if (g !== T) loop = requestAnimationFrame(step); else glide.p = 0; }; if (calm()) { g = to(); f(g); } else loop = requestAnimationFrame(step); }

    // ---------- С5: лінза для країв скла (працює в Chrome і Edge, в інших браузерах — звичайне розмиття)
    function lens(w, h, r) {
        const c = document.createElement("canvas"), k = .5, W = c.width = Math.round(w * k), H = c.height = Math.round(h * k), x = c.getContext("2d"), im = x.createImageData(W, H), E = 46;
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const px = i / k - w / 2, py = j / k - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy), d = r - len - Math.min(Math.max(qx, qy), 0);
            let nx = 0, ny = 0; if (d < E) { const m = Math.pow(1 - clamp(d, 0, E) / E, 2.2); if (len > .01) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py); nx *= -m; ny *= -m; }
            const o = (j * W + i) * 4; im.data[o] = 128 + nx * 127; im.data[o + 1] = 128 + ny * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
        }
        x.putImageData(im, 0, 0); return c.toDataURL();
    }

    // ---------- С8: будинок в ізометрії і його тінь
    const iso = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z];
    const hull = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = l => { const r = []; for (const p of l) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return h(P).concat(h(P.slice().reverse())); };
    const sunAt = t => ({ a: (45 + (12.5 - t) / 4 * 98) * Math.PI / 180, l: .62 + 1.15 * Math.pow((t - 12.5) / 4, 2) });
    function house(t) {
        const s = $(".st svg"), C = small() ? [300, 250] : [318, 292], K = small() ? 74 : 66, pt = (x, y, z) => { const p = iso(x, y, z); return [C[0] + p[0] * K, C[1] + p[1] * K]; }, str = P => P.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
        const { a, l } = sunAt(t), sx = Math.cos(a), sy = Math.sin(a), sh = P => hull(P.map(([x, y, z]) => [x + z * l * sx, y + z * l * sy])).map(p => pt(p[0], p[1], 0));
        const w = 1.35, d = .85, H = .95, R = 1.75, o = .16, box = [[-w, -d], [w, -d], [w, d], [-w, d]];
        const roofS = [[-w - o, -d - o, H - .1], [w + o, -d - o, H - .1], [-w - o, d + o, H - .1], [w + o, d + o, H - .1], [-w - o, 0, R], [w + o, 0, R]], ch = [[-.75, -.42], [-.45, -.42], [-.45, -.12], [-.75, -.12]];
        const sun = [-sx, -sy], lit = (nx, ny) => clamp(.5 + .5 * (nx * sun[0] + ny * sun[1]), 0, 1), mix = (A, B, k) => `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
        const wall = k => mix([148, 157, 167], [250, 250, 249], k), roof = k => mix([140, 12, 18], [232, 48, 55], k), eve = ss(14.5, 16.5, t), mor = 1 - ss(8.5, 10.5, t), glass = mix([112, 128, 144], [255, 196, 92], eve);
        const poly = (P, f, x = "") => `<polygon points="${str(P)}" fill="${f}" ${x}/>`, seams = [];
        for (let i = 1; i < 9; i++) { const x = -w - o + (2 * w + 2 * o) * i / 9; const A = pt(x, 0, R), B = pt(x, d + o, H - .1); seams.push(`<path d="M${A} L${B}" stroke="rgba(70,0,4,.45)" stroke-width="1.6"/><path d="M${A[0] + 1.6} ${A[1]} L${B[0] + 1.6} ${B[1]}" stroke="rgba(255,255,255,.22)" stroke-width="1"/>`); }
        const winY = (x0, x1, z0, z1) => poly([[x0, d, z0], [x1, d, z0], [x1, d, z1], [x0, d, z1]].map(p => pt(...p)), glass, 'stroke="#2d333a" stroke-width="2.4"');
        const cone = (x, y, r, h) => { const P = Array.from({ length: 14 }, (_, i) => [x + Math.cos(i / 14 * 6.283) * r, y + Math.sin(i / 14 * 6.283) * r, .12]); P.push([x, y, h]); return P; }, T1 = cone(-2.15, .9, .42, 1.65), T2 = cone(-1.95, 1.75, .3, 1.1);
        const tree = P => { const b = P.slice(0, -1).map(p => pt(...p)), top = pt(...P[P.length - 1]), m = hull([...b, top]), xs = b.map(p => p[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2 + (sun[0] - sun[1]) * -9, lo = Math.max(...b.map(p => p[1])); return poly(m, mix([32, 74, 50], [70, 128, 84], .55)) + `<polygon points="${top} ${mid},${lo} ${Math.max(...xs)},${(Math.min(...b.map(p => p[1])) + lo) / 2}" fill="rgba(6,28,16,.34)"/>`; };
        const shade = `rgba(${Math.round(24 + 30 * eve)},${Math.round(30 + 4 * mor)},${Math.round(44 + 20 * mor)},${(.36 - .08 * (eve + mor)).toFixed(3)})`;
        let marks = ""; for (let h = 9; h <= 16; h++) { const q = sunAt(h), p = pt(Math.cos(q.a) * 3.35, Math.sin(q.a) * 3.35, 0), on = Math.abs(S.t - h) < .3; marks += `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" data-h="${h}" class="${on ? "on" : ""}">${h}</text>`; }
        const ring = Array.from({ length: 61 }, (_, i) => { const q = sunAt(FROM + i / 60 * 8); return pt(Math.cos(q.a) * 2.95, Math.sin(q.a) * 2.95, 0); }), tip = pt(Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0);
        s.innerHTML = `<polyline points="${str(ring)}" fill="none" stroke="#c2c8cd" stroke-width="1.6"/><g fill="${shade}" style="filter:blur(1.2px)">${`<polygon points="${str(sh([...box.map(p => [...p, 0]), ...roofS]))}"/><polygon points="${str(sh([...ch.map(p => [...p, 1.1]), ...ch.map(p => [...p, 2.05])]))}"/><polygon points="${str(sh(T1))}"/><polygon points="${str(sh(T2))}"/>`}</g>
            <circle cx="${tip[0]}" cy="${tip[1]}" r="7" fill="#d71920"/>${marks}
            ${tree(T1)}${poly([[-w, d, 0], [w, d, 0], [w, d, H], [-w, d, H]].map(p => pt(...p)), wall(lit(0, 1)))}${poly([[w, -d, 0], [w, d, 0], [w, d, H], [w, 0, R - .1], [w, -d, H]].map(p => pt(...p)), wall(lit(1, 0)))}
            ${winY(-1.05, -.35, .22, .72)}${winY(-.15, .55, .22, .72)}${poly([[.78, d, 0], [1.12, d, 0], [1.12, d, .72], [.78, d, .72]].map(p => pt(...p)), "#2d333a")}${poly([[w, .38, .2], [w, -.38, .2], [w, -.38, .78], [w, 0, 1.12], [w, .38, .78]].map(p => pt(...p)), glass, 'stroke="#2d333a" stroke-width="2.4"')}
            ${poly([[-.45, -.42, 1.1], [-.45, -.12, 1.1], [-.45, -.12, 2.05], [-.45, -.42, 2.05]].map(p => pt(...p)), mix([60, 66, 73], [150, 157, 164], lit(1, 0)))}${poly([[-.75, -.12, 1.1], [-.45, -.12, 1.1], [-.45, -.12, 2.05], [-.75, -.12, 2.05]].map(p => pt(...p)), mix([60, 66, 73], [150, 157, 164], lit(0, 1)))}${poly(ch.map(p => pt(...p, 2.05)), "#3c434b")}
            ${poly([[-w - o, 0, R], [w + o, 0, R], [w + o, d + o, H - .1], [-w - o, d + o, H - .1]].map(p => pt(...p)), roof(.25 + .75 * lit(0, 1)))}${seams.join("")}<polyline points="${str([[w + o, d + o, H - .1], [w + o, 0, R], [w + o, -d - o, H - .1]].map(p => pt(...p)))}" fill="none" stroke="#7d0b11" stroke-width="6" stroke-linejoin="round"/><path d="M${pt(-w - o, 0, R)} L${pt(w + o, 0, R)}" stroke="#f0656a" stroke-width="3" stroke-linecap="round"/><path d="M${pt(-w - o, d + o, H - .1)} L${pt(w + o, d + o, H - .1)}" stroke="#7d0b11" stroke-width="5" stroke-linecap="round"/>${tree(T2)}`;
        const st = $(".cs-win"); st.style.setProperty("--sx", 34 - (sx - sy) * 24 + "%"); st.style.setProperty("--sc", mix([255, 255, 255], eve > mor ? [255, 206, 158] : [255, 222, 214], Math.max(eve, mor) * .9));
    }

    // ---------- вікна
    const V = {
        c1: {
            html: () => win(`<i class="bg"></i><i class="ln h" style="top:0"></i><i class="ln h" style="bottom:0;--d:.06s"></i><i class="ln v" style="left:0;--d:.12s"></i><i class="ln v" style="right:0;--d:.18s"></i><i class="ln in v" style="left:36%;--d:.55s"></i><i class="ln in h" style="top:92px;--d:.65s"></i><i class="ln in h" style="bottom:116px;--d:.75s"></i>${X}
                <div class="a"><h2><div class="up"><div>Коли Вам</div></div><div class="up"><div style="--i:1"><b>передзвонити?</b></div></div></h2><div class="bar"></div><p class="fd" style="--i:7">Або зателефонуйте самі,<br>Пн–Пт 08:30–17:00<a href="tel:+380681048767">+38 (068) 104-87-67</a></p></div>
                <div class="b"><div class="days fd" style="--i:3">${dayB()}</div><div class="tm"><div class="up"><output data-out="time" style="display:block;--i:4"></output></div><div class="tk fd" style="--i:5">${SLOTS.map(t => `<button type="button" data-time="${t}" class="${t % 1 ? "" : "w"}" aria-label="${lab(t)}">${t % 1 ? "" : t}</button>`).join("")}</div></div><div class="ph fd" style="--i:6"><label>${TEL}${ERR}</label>${send()}</div></div>${THX}`),
            sync() { $$(".tk button").forEach(b => { b.textContent = +b.dataset.time % 1 ? "" : b.dataset.time; }); }
        },
        c2: {
            html: () => win(`<div class="sc" style="background-image:url(images/hero/house-day.webp)"></div><div class="sc m" style="background-image:url(images/hero/house-morning.webp)"></div><div class="sc e" style="background-image:url(images/products/banner.jpg)"></div><div class="sh"></div>${X}<h2><div class="up"><div>Коли Вам</div></div><div class="up"><div style="--i:1">передзвонити?</div></div></h2>
                <svg class="arc fd" style="--i:4" aria-hidden="true"><path/></svg><div class="sun"><output data-out="time"></output></div>${range}
                <div class="ft"><div class="days fd" style="--i:4">${dayB()}</div><div class="ln2 fd" style="--i:5"><label>${TEL}</label>${send()}</div>${ERR}</div>${THX}`),
            init() { $("input[type=range]").addEventListener("input", e => setT(FROM + e.target.value / 2)); g = FROM; },
            sync() { glide.k = 5; $("input[type=range]").value = (S.t - FROM) * 2; glide(t => {
                const w = $(".cs-win").clientWidth, h = $(".cs-win").clientHeight, k = (t - FROM) / 8, y0 = h * (small() ? .56 : .60), top = h * (small() ? .30 : .24), px = v => w * (.07 + .86 * v), py = v => y0 - (y0 - top) * Math.sin(Math.PI * v);
                if (V.c2.w !== w + "x" + h || !$(".arc path").getAttribute("d")) { V.c2.w = w + "x" + h; $(".arc path").setAttribute("d", "M" + Array.from({ length: 41 }, (_, i) => `${px(i / 40).toFixed(1)} ${py(i / 40).toFixed(1)}`).join(" L")); }
                const mo = 1 - ss(9, 11.5, t), ev = ss(14, 16.4, t), sun = $(".sun"); $(".sc.m").style.opacity = mo; $(".sc.e").style.opacity = ev; sun.style.transform = `translate(${px(k)}px, ${py(k)}px)`; sun.style.setProperty("--sun", ev > .02 ? `rgb(255,${Math.round(246 - 86 * ev)},${Math.round(226 - 150 * ev)})` : `rgb(255,${Math.round(246 - 34 * mo)},${Math.round(226 - 22 * mo)})`);
            }); }
        },
        // ---------- С11: сонце йде по дузі, а будинок росте від фундаменту до даху
        c11: {
            n: 41, dir: "images/hero/build/", stages: [[0, "Фундамент"], [2.5, "Каркас"], [12.5, "Крокви"], [20.9, "Обшивка даху"], [22.7, "Мембрана і лати"], [25, "Стіни і вікна"], [29, "Покрівля"], [36, "Дім готовий"]],
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas><div class="sh"></div>${X}<h2><div class="up"><div>Коли Вам</div></div><div class="up"><div style="--i:1">передзвонити?</div></div></h2><div class="stg fd" style="--i:4" aria-hidden="true"><i></i><span></span></div>
                <svg class="arc fd" style="--i:4" aria-hidden="true"><path/></svg><div class="sun"><output></output></div>${range.replace('step="1"', 'step="any"')}
                <div class="ft"><div class="days fd" style="--i:4">${dayB()}</div><div class="ln2 fd" style="--i:5"><label>${TEL}</label>${send()}</div>${ERR}</div>${THX}`),
            // кадри вантажаться лише тоді, коли вікно відкрили: спершу кожен четвертий, потім решта
            load() {
                const v = V.c11, dir = v.dir + (small() ? "s/" : ""); if (v.im && v.from === dir) return; v.from = dir; const im = v.im = Array(v.n).fill(null), q = [5, 0, 10, 20, 30, 40, 15, 25, 35]; for (const st of [2, 1]) for (let i = 0; i < v.n; i += st) if (!q.includes(i)) q.push(i);
                let k = 0; const next = () => { const i = q[k++]; if (i === undefined) return; const m = new Image(); m.onload = () => { im[i] = m; if (v.im === im && root && kind === "c11") { v.last = ""; v.paint(); } next(); }; m.onerror = next; m.src = `${dir}${String(i).padStart(2, "0")}.webp`; }; for (let i = 0; i < 4; i++) next();
            },
            near(i) { const im = V.c11.im; for (let d = 0; d < V.c11.n; d++) { if (im[i - d]) return im[i - d]; if (im[i + d]) return im[i + d]; } return null; },
            paint() {
                const v = V.c11, c = $(".cv"), r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; v.last = ""; }
                const f = clamp(v.f || 0, 0, v.n - 1), i = Math.floor(f), a = ss(.15, .85, f - i), key = i + "/" + a.toFixed(2); if (key === v.last) return; v.last = key;
                const x = c.getContext("2d"), put = (m, al) => { if (!m) return; const s = Math.max(w / m.naturalWidth, h / m.naturalHeight), W = m.naturalWidth * s, H = m.naturalHeight * s; x.globalAlpha = al; x.drawImage(m, (w - W) * (v.dir === v.from ? .5 : .3), (h - H) * .45, W, H); }, A = v.near(i), B = a > .01 ? v.near(Math.min(i + 1, v.n - 1)) : null; put(A, 1); if (B && B !== A) put(B, a); x.globalAlpha = 1;
            },
            init() {
                const v = V.c11, r = $("input[type=range]"); let used = false; g = FROM; v.last = ""; v.stage = ""; v.f = 0; v.load();
                const go = () => { used = true; glide.at = FROM + r.value / 2; setT(glide.at); v.sync(); }, end = () => { if (glide.at != null) { glide.at = null; v.sync(); } };
                r.addEventListener("input", go); ["change", "pointerup", "pointercancel"].forEach(n => r.addEventListener(n, end));
                r.addEventListener("keydown", e => { const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]; if (d) { e.preventDefault(); used = true; setT(S.t + d); } });
                // сонце саме трохи зрушує, щоб було видно, що його можна тягнути
                if (!calm()) { later(() => { if (!used) { glide.at = Math.min(LAST, S.t + 1.4); v.sync(); } }, 2300); later(() => { if (!used) { glide.at = null; v.sync(); } }, 3500); }
            },
            sync() { const v = V.c11, r = $("input[type=range]"), hand = glide.at != null; glide.k = v.end ? 1.5 : r.matches(":active") ? 16 : hand ? 3.4 : 5; if (!hand) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(t => {
                const w = $(".cv").clientWidth, h = $(".cv").clientHeight, k = (t - FROM) / 8, y0 = h * .66, top = h * (small() ? .36 : .24), px = u => w * (.07 + .86 * u), py = u => y0 - (y0 - top) * Math.sin(Math.PI * u);
                if (v.w !== w + "x" + h) { v.w = w + "x" + h; $(".arc path").setAttribute("d", "M" + Array.from({ length: 41 }, (_, i) => `${px(i / 40).toFixed(1)} ${py(i / 40).toFixed(1)}`).join(" L")); }
                // кожна година стоїть рівно на одному кадрі
                const j = k * 16, a = Math.floor(j), at = i => Math.round(i * (v.n - 1) / 16 + .01); v.f = at(a) + (at(Math.min(a + 1, 16)) - at(a)) * (j - a); v.paint();
                const st = v.stages.filter(e => v.f >= e[0] - .02).pop()[1]; if (st !== v.stage) { v.stage = st; const b = $(".stg"), all = [...b.querySelectorAll("span")], o = all.pop(), q = document.createElement("span"); all.forEach(e => e.remove()); q.textContent = st; if (o.textContent) { o.className = "off"; setTimeout(() => o.remove(), 320); q.className = "new"; } else o.remove(); b.append(q); requestAnimationFrame(() => requestAnimationFrame(() => q.classList.remove("new"))); } $(".stg i").style.transform = `scaleX(${(v.f / (v.n - 1)).toFixed(3)})`;
                const slot = clamp(Math.round(t * 2) / 2, FROM, LAST), out = $(".sun output"), late = !free(S.day, slot); out.textContent = lab(hand || late ? slot : S.t); out.classList.toggle("no", late); out.style.left = `${23 + clamp(px(k), 50, w - 50) - px(k)}px`;
                const mo = 1 - ss(9, 11.5, t), ev = ss(15, 16.5, t), sun = $(".sun"); sun.style.transform = `translate(${px(k)}px, ${py(k)}px)`; sun.style.setProperty("--sun", ev > .02 ? `rgb(255,${Math.round(246 - 86 * ev)},${Math.round(226 - 150 * ev)})` : `rgb(255,${Math.round(246 - 34 * mo)},${Math.round(226 - 22 * mo)})`);
            }); },
            sent() { const v = V.c11; v.end = true; glide.at = LAST; v.sync(); }
        },
        c3: {
            html: () => win(`${X}<div class="top"><h2 class="fd">Коли Вам передзвонити?</h2><div class="days fd" style="--i:1">${dayB()}</div></div><div class="big" role="img" data-label><div class="k">${[0, 1, 2, 3, 4].map(i => i === 2 ? `<div class="rl c">:</div>` : `<div class="rl"><div>${Array.from({ length: 10 }, (_, n) => `<b>${n}</b>`).join("")}</div></div>`).join("")}</div></div>
                <div class="st fd" style="--i:4"><div class="ar"><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button></div>${TEL}${send()}${ERR}</div>${THX}`),
            init() { const b = $(".big"); let y = 0, acc = 0; drag(b, (e, f) => { if (!f) { acc += (y - e.clientY) / 46; while (Math.abs(acc) >= 1) { setT(S.t + Math.sign(acc) * .5); acc -= Math.sign(acc); } } y = e.clientY; }, () => { acc = 0; }); let q = 0; b.addEventListener("wheel", e => { e.preventDefault(); const n = performance.now(); if (n - q > 90 && Math.abs(e.deltaY) > 3) { q = n; setT(S.t - Math.sign(e.deltaY) * .5); } }, { passive: false }); },
            sync() { const d = lab(S.t).replace(":", ""), put = () => $$(".rl:not(.c) > div").forEach((e, i) => e.style.setProperty("--n", d[i])); $(".big").setAttribute("aria-label", lab(S.t)); if (V.c3.first) { V.c3.first = false; later(put, 120); } else put(); }
        },
        c4: {
            html: () => win(`<div class="pn pm"><div class="fr"><div class="days">${dayB()}</div><div class="hr">${hourB()}</div></div></div>
                <div class="pn pl"><div class="fr"><h2>Коли Вам передзво&shy;нити?</h2></div><div class="bk"></div></div>
                <div class="pn pr"><div class="fr"><output data-out="time"></output><div class="dy" data-out="day"></div>${TEL}${ERR}${send()}</div><div class="bk cv"><img src="images/logo-light.png" alt="ПрофМетДах"><p>Замовте дзвінок</p><div class="pic"></div></div></div>${X}<div class="cs-thx thm" aria-live="polite"><p></p></div>`),
            sent() { $(".cv p").textContent = `Дякуємо! Передзвонимо ${when()}`; }
        },
        c5: {
            html: () => win(`<div class="gl"></div>${X}<div class="in"><h2>Коли Вам передзвонити?</h2><div class="days">${dayB()}</div><div class="sl"><i><output data-out="time"></output></i>${range}</div><div class="ph"><label>${TEL}</label><button type="submit" class="cs-send" aria-label="Чекаю на дзвінок">${PHONE}</button></div>${ERR}</div>${THX}`),
            init() {
                $("input[type=range]").addEventListener("input", e => setT(FROM + e.target.value / 2));
                const w = $(".cs-win"), gl = $(".gl"); let x = 0, y = 0, mx = 0, my = 0;
                if (/Chrome\//.test(navigator.userAgent)) { const W = w.offsetWidth, H = w.offsetHeight, r = parseFloat(getComputedStyle(w).borderRadius); root.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="csLens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="${lens(W, H, r)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/><feDisplacementMap in="b" in2="m" scale="120" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`); gl.style.backdropFilter = "url(#csLens) saturate(1.45)"; }
                w.addEventListener("pointerdown", e => { if (e.target.closest("button, input, label, .sl, .days")) return; w.setPointerCapture(e.pointerId); x = e.clientX - mx; y = e.clientY - my; root.classList.add("free"); const mv = q => { mx = q.clientX - x; my = q.clientY - y; root.style.setProperty("--mx", mx + "px"); root.style.setProperty("--my", my + "px"); }, up = () => { w.removeEventListener("pointermove", mv); root.classList.remove("free"); }; w.addEventListener("pointermove", mv); w.addEventListener("pointerup", up, { once: true }); w.addEventListener("pointercancel", up, { once: true }); });
            },
            sync() { $("input[type=range]").value = (S.t - FROM) * 2; $(".sl").style.setProperty("--v", (S.t - FROM) / 8); }
        },
        c6: {
            html: () => { const at = (d, r) => { const a = d * Math.PI / 180; return [330 + Math.sin(a) * r, 330 - Math.cos(a) * r].map(v => v.toFixed(1)); }; let s = ""; for (let i = 0; i <= 32; i++) { const d = i * 9, big = (i - 2) % 4 === 0; s += `<path d="M${at(d, 318)} L${at(d, big ? 294 : 306)}" stroke="#14161a" stroke-width="${big ? 4 : 1.8}"/>`; } for (let h = 9; h <= 16; h++) { const d = (h - FROM) * 36, p = at(d, 262); s += `<text x="${p[0]}" y="${p[1]}" transform="rotate(${d} ${p[0]} ${p[1]})" dy="9" data-h="${h}">${h}</text>`; }
                return win(`<div class="rm"></div><svg class="dl" viewBox="0 0 660 660" aria-hidden="true"><g>${s}</g></svg><div class="mk"></div><div class="fc"><h2>Коли Вам передзвонити?</h2><output><b data-out="time"></b></output><div class="days">${dayB()}</div>${TEL}${ERR}<button type="submit" class="cs-send" aria-label="Чекаю на дзвінок">${PHONE}</button></div>${X}${THX}`); },
            init() { const d = $(".dl"); g = V.c6.first ? 24 : FROM; spin(d, 36, -1); d.addEventListener("wheel", e => { e.preventDefault(); setT(S.t + Math.sign(e.deltaY) * .5); }, { passive: false }); },
            sync() { glide.k = 7; glide(t => $(".dl g").setAttribute("transform", `rotate(${(-(t - FROM) * 36).toFixed(2)} 330 330)`)); $$(".dl text").forEach(e => e.classList.toggle("on", +e.dataset.h === S.t)); }
        },
        c7: {
            html: () => win(`<div class="hd"><h2>Коли Вам передзвонити?</h2><span>Телефонуємо Пн–Пт, 08:30–17:00</span></div>${X}<div class="scn"><div class="r1"><span data-out="day"></span><span>+38</span></div><output data-out="time"></output>${TEL}${ERR}</div>
                <div class="ct"><div class="kn" role="slider" aria-label="Година" tabindex="0"><svg viewBox="0 0 190 190" aria-hidden="true">${SLOTS.map((t, i) => { const a = (-135 + i * 16.875) * Math.PI / 180, r = t % 1 ? 86 : 82; return `<path d="M${95 + Math.sin(a) * 92} ${95 - Math.cos(a) * 92} L${95 + Math.sin(a) * r} ${95 - Math.cos(a) * r}" stroke="#30353a" stroke-width="${t % 1 ? 1.5 : 3}"/>`; }).join("")}</svg><div class="kb"></div></div><div class="days">${dayB()}</div></div>
                <div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-key="${n}">${n}</button>`).join("")}<button type="button" class="bs" data-key="c" aria-label="Стерти все">С</button><button type="button" data-key="0">0</button><button type="button" class="bs" data-key="b" aria-label="Стерти цифру">←</button>${send()}</div>`),
            init() {
                const k = $(".kn"); spin(k, 33.75); k.addEventListener("wheel", e => { e.preventDefault(); setT(S.t - Math.sign(e.deltaY) * .5); }, { passive: false }); k.addEventListener("keydown", e => { const d = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5 }[e.key]; if (d) { e.preventDefault(); setT(S.t + d); } });
                $$("[data-key]").forEach(b => b.addEventListener("click", () => { const n = b.dataset.key; phone(n === "c" ? "" : n === "b" ? S.tel.slice(0, -1) : S.tel + n); }));
                $(".cs-tel").addEventListener("keydown", e => { const b = $(`[data-key="${e.key === "Backspace" ? "b" : e.key}"]`); if (b) { b.classList.add("p"); later(() => b.classList.remove("p"), 130); } });
            },
            sync() { $(".kb").style.setProperty("--k", -135 + (S.t - FROM) * 33.75 + "deg"); $(".kn").setAttribute("aria-valuetext", lab(S.t)); },
            sent() { const s = $(".scn"), t = `ДЯКУЄМО!\nПЕРЕДЗВОНИМО\n${when().toUpperCase()}`; s.innerHTML = `<div style="white-space:pre-line;font-size:${small() ? 21 : 29}px;line-height:1.45;font-weight:500"></div>`; const e = s.firstChild; let i = 0; const f = () => { e.textContent = t.slice(0, i) + (i < t.length ? "█" : ""); if (i++ < t.length) later(f, 34); }; f(); }
        },
        c8: {
            html: () => win(`<div class="st"><svg viewBox="0 0 600 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg></div><div class="fm"><h2><div class="up"><div>Коли Вам</div></div><div class="up"><div style="--i:1">передзвонити?</div></div></h2><p class="nt fd" style="--i:2">Пересуньте тінь будинку на потрібну годину.</p><div class="wh fd" style="--i:3" data-out="when"></div><div class="days fd" style="--i:4">${dayB()}</div><label class="fd" style="--i:5">${TEL}</label><button type="submit" class="cs-send fd" style="--i:6">Чекаю на дзвінок</button>${ERR}</div>${X}${THX}`),
            init() { const s = $(".st svg"); g = FROM; if (small()) s.setAttribute("viewBox", "0 40 600 440"); drag(s, e => { const m = s.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), C = small() ? [300, 250] : [318, 292], X = (p.x - C[0]) / .866, Y = (p.y - C[1]) / .5, gx = (X + Y) / 2, gy = (Y - X) / 2; let a = Math.atan2(gy, gx) * 180 / Math.PI; if (a < -120) a += 360; setT(clamp(Math.round((12.5 - (a - 45) / 98 * 4) * 2) / 2, FROM, LAST)); }); },
            sync() { glide.k = 6; glide(house); }
        },
        c9: {
            html: () => win(`<div class="im"></div>${X}<div class="in"><h2><div class="up"><div>Коли</div></div><div class="up"><div style="--i:1">Вам дзво-</div></div><div class="up"><div style="--i:2">нити?</div></div></h2><div class="sp"></div><div class="wk fd" style="--i:5"><div class="days">${dayB()}</div></div><div class="hs fd" style="--i:6">${hourB(SLOTS)}</div><div class="ph fd" style="--i:7">${TEL}${send()}</div>${ERR}</div>${THX}`),
            init() { const h = $(".hs"); let q = 0; h.addEventListener("scroll", () => { clearTimeout(q); q = setTimeout(() => { if (!root || kind !== "c9") return; const c = h.scrollLeft + h.clientWidth / 2, b = $$(".hs button").reduce((m, x) => Math.abs(x.offsetLeft + x.offsetWidth / 2 - c) < Math.abs(m.offsetLeft + m.offsetWidth / 2 - c) ? x : m); if (+b.dataset.time !== S.t) setT(+b.dataset.time); }, 110); }); },
            sync() { const h = $(".hs"), b = $(`.hs [data-time="${S.t}"]`), x = b.offsetLeft + b.offsetWidth / 2 - h.clientWidth / 2; if (Math.abs(h.scrollLeft - x) > 3) h.scrollTo({ left: x, behavior: V.c9.first ? "auto" : "smooth" }); V.c9.first = false; }
        },
        c10: {
            html: () => win(`<div class="dk"></div><div class="lt"></div><div class="gw"></div>${X}<div class="ct"><h2><div class="up"><div>Коли Вам</div></div><div class="up"><div style="--i:1">передзвонити?</div></div></h2><div class="days fd" style="--i:4">${dayB()}</div><div class="hr fd" style="--i:5">${hourB()}</div><div class="ph fd" style="--i:6">${TEL}${send()}</div>${ERR}</div>${THX}`),
            init() {
                const w = $(".cs-win"), t0 = performance.now(), me = root; let x = 0, y = 0, tx = null, ty = 0;
                w.addEventListener("pointermove", e => { if (e.pointerType === "touch" && e.target.closest("button,input")) return; const b = w.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; });
                const f = n => { if (me !== root || !root.isConnected) return; const s = Math.max(0, n - t0) / 1000, W = w.clientWidth, H = w.clientHeight, k = ss(.2, 1.9, s); let ax, ay; if (tx !== null) { ax = tx; ay = ty; } else { ax = W * (-.2 + .92 * k + .09 * Math.sin(s * .5) * k); ay = H * (.62 - .24 * k + .1 * Math.sin(s * .8) * k); } const q = s < .1 ? 1 : .11; x += (ax - x) * q; y += (ay - y) * q; root.style.setProperty("--x", x.toFixed(1) + "px"); root.style.setProperty("--y", y.toFixed(1) + "px"); requestAnimationFrame(f); };
                if (!calm()) requestAnimationFrame(f);
            }
        }
    };


    // =========================================
    // С12–С19
    // =========================================
    const H2 = `<h2><div class="up"><div>Коли Вам</div></div><div class="up"><div style="--i:1">передзвонити?</div></div></h2>`, RNG = range.replace('step="1"', 'step="any"');
    const PCT = t => clamp((t - FROM) / (LAST - FROM), 0, 1), TWO = 6.28318530718;
    const pics = {}; function pic(src, cb) { let m = pics[src]; if (!m) { m = pics[src] = new Image(); m.src = src; } if (cb) { if (m.complete && m.naturalWidth) cb(m); else m.addEventListener("load", () => cb(m), { once: true }); } return m; }
    const ready = m => m && m.complete && m.naturalWidth > 0;
    function fit(c, max = 1.5) { const r = max < 1 ? max : Math.min(devicePixelRatio || 1, max), w = Math.max(1, Math.round(c.clientWidth * r)), h = Math.max(1, Math.round(c.clientHeight * r)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return r; }
    // цикл малювання, поки вікно відкрите: f(секунди від відкриття, крок)
    function run(f) { const me = root; let t0 = 0, p = 0; const k = n => { if (me !== root || !me.isConnected) return; if (!t0) t0 = p = n; const d = Math.min(.05, (n - p) / 1000); p = n; f((n - t0) / 1000, d); requestAnimationFrame(k); }; requestAnimationFrame(k); }
    // час іде за пальцем, а після відпускання стає на найближчу вільну годину
    const hand = t => { glide.at = clamp(t, FROM, LAST); setT(glide.at); V[kind].sync(); }, drop = () => { if (glide.at != null && !root.classList.contains("sent")) { glide.at = null; V[kind].sync(); } };
    function slider(r) { r.addEventListener("input", () => hand(FROM + r.value / 2)); ["change", "pointerup", "pointercancel"].forEach(n => r.addEventListener(n, drop)); keys(r); }
    function keys(el) { el.addEventListener("keydown", e => { const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]; if (d) { e.preventDefault(); setT(S.t + d); } }); }
    function pull(el, dt) { let v = 0, x = 0, y = 0; drag(el, (e, first) => { if (!first) { v += dt(e.clientX - x, e.clientY - y); hand(v); } x = e.clientX; y = e.clientY; }, () => { v = g; }); ["pointerup", "pointercancel"].forEach(n => el.addEventListener(n, drop)); let q = 0; el.addEventListener("wheel", e => { e.preventDefault(); const n = performance.now(); if (n - q > 90 && Math.abs(e.deltaY) > 3) { q = n; setT(S.t + Math.sign(e.deltaY) * .5); } }, { passive: false }); }
    // сонце/диск/шари самі трохи зрушують, щоб було видно, що їх можна тягнути
    function nudge(by = 1.4, at = 2300) { if (calm()) return; later(() => { if (glide.at == null && !V[kind].used) { glide.at = clamp(S.t + by, FROM, LAST); V[kind].sync(); } }, at); later(() => { if (!V[kind].used) drop(); }, at + 1200); }
    const shown = () => lab(glide.at == null ? S.t : clamp(Math.round(g * 2) / 2, FROM, LAST));

    // ---------- маленький шейдер на весь екран
    function shader(c, frag, v2 = false) {
        const x = c.getContext(v2 ? "webgl2" : "webgl", { alpha: false, antialias: false }); if (!x) return null; const mk = (t, s) => { const o = x.createShader(t); x.shaderSource(o, s); x.compileShader(o); if (!x.getShaderParameter(o, x.COMPILE_STATUS)) { console.warn(x.getShaderInfoLog(o)); return null; } return o; };
        const p = x.createProgram(), a = mk(x.VERTEX_SHADER, v2 ? "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}" : "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}"), b = mk(x.FRAGMENT_SHADER, frag); if (!a || !b) return null; x.attachShader(p, a); x.attachShader(p, b); x.bindAttribLocation(p, 0, "p"); x.linkProgram(p); if (!x.getProgramParameter(p, x.LINK_STATUS)) return null; x.useProgram(p);
        x.bindBuffer(x.ARRAY_BUFFER, x.createBuffer()); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW); x.enableVertexAttribArray(0); x.vertexAttribPointer(0, 2, x.FLOAT, false, 0, 0); const u = {}; const U = n => u[n] === undefined ? (u[n] = x.getUniformLocation(p, n)) : u[n];
        return { x, set(n, ...v) { x[`uniform${v.length}f`](U(n), ...v); }, tex(i, n, src, mip) { x.activeTexture(x.TEXTURE0 + i); const t = x.createTexture(); x.bindTexture(x.TEXTURE_2D, t); x.pixelStorei(x.UNPACK_FLIP_Y_WEBGL, true); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, src); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MAG_FILTER, x.LINEAR); if (mip) { x.generateMipmap(x.TEXTURE_2D); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR_MIPMAP_LINEAR); } else x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR); x.uniform1i(U(n), i); return t; }, redo(i, t, src) { x.activeTexture(x.TEXTURE0 + i); x.bindTexture(x.TEXTURE_2D, t); x.pixelStorei(x.UNPACK_FLIP_Y_WEBGL, true); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, src); }, draw() { x.viewport(0, 0, c.width, c.height); x.drawArrays(x.TRIANGLES, 0, 3); } };
    }
    const SMALLIMG = 1280 / 720;      // усі фото 16:9

    Object.assign(V, {
        // ---------- С12: чотири пори року над тим самим дахом
        c12: {
            src: ["images/hero/season/winter.webp", "images/hero/season/spring.webp", "images/hero/season/summer.webp", "images/hero/season/autumn.webp", "images/products/banner.jpg"],
            sea: p => ss(.07, .185, p) + ss(.36, .47, p) + ss(.62, .74, p) + ss(.85, 1, p),
            html: () => win(`<canvas class="gl" aria-hidden="true"></canvas><canvas class="pt" aria-hidden="true"></canvas><div class="sh"></div>${X}<div class="ttl"><h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><div class="up"><output class="big" style="--i:2"></output></div></div>
                <div class="yr fd" style="--i:4"><div class="ln"><i></i></div>${RNG}<div class="nm" aria-hidden="true"><span>Зима</span><span>Весна</span><span>Літо</span><span>Осінь</span></div></div>
                <div class="ft"><div class="days fd" style="--i:4">${dayB()}</div><div class="ln2 fd" style="--i:5"><label>${TEL}</label>${send()}</div>${ERR}</div>${THX}`),
            init() {
                const v = V.c12, c = $(".gl"), pt = $(".pt"), q = pt.getContext("2d"), r = $("input[type=range]"); g = FROM; v.used = false; slider(r); r.addEventListener("pointerdown", () => { v.used = true; }); nudge(2.2, 2100);
                const G = shader(c, `precision highp float;varying vec2 v;uniform sampler2D a,b,c,d,e;uniform float s;uniform vec4 m;uniform vec2 sz;
                    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
                    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
                    float f(vec2 p){return n(p)*.52+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*9.1)*.07;}
                    void main(){vec2 u=v*m.xy+m.zw;vec3 A=texture2D(a,u).rgb,B=texture2D(b,u).rgb,C=texture2D(c,u).rgb,D=texture2D(d,u).rgb,E=texture2D(e,u).rgb;
                    float z=f(u*vec2(16.,9.)*1.15);z=smoothstep(.22,.78,z);
                    float k=clamp(s,0.,1.),w=.17;float melt=smoothstep(z-w,z+w,k*(1.+2.*w)-w);vec3 o=mix(A,B,melt);
                    k=clamp(s-1.,0.,1.);o=mix(o,C,smoothstep(z*.4,z*.4+.6,k));k=clamp(s-2.,0.,1.);o=mix(o,D,smoothstep(z*.55,z*.55+.45,k));k=clamp(s-3.,0.,1.);o=mix(o,E,k*k*(3.-2.*k));gl_FragColor=vec4(o,1.);}`);
                let left = v.src.length; const two = G ? null : c.getContext("2d"); v.src.forEach((s, i) => pic(s, m => { if (G && root && c.isConnected) G.tex(i, "abcde"[i], m); left--; }));
                // сніг, пелюстки, листя
                const P = Array.from({ length: small() ? 90 : 190 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .35 + Math.random() * .65, a: Math.random() * TWO, k: i })), LC = ["#c8511b", "#e08a1e", "#b8371b", "#d9a72c", "#8f3a16"];
                run((s, d) => {
                    if (left > 0) return; const R = fit(c), w = c.width, h = c.height, A = w / h, B = SMALLIMG, sea = v.sea(PCT(g)); let mx = 1, my = 1; if (A > B) my = B / A; else mx = A / B; const z = 1 - .06 * ss(0, 3, s); mx *= z / .94 * .96; my *= z / .94 * .96; mx = Math.min(1, mx); my = Math.min(1, my);
                    const ox = (1 - mx) * (small() ? .34 : .5), oy = (1 - my) * .55; if (G) { G.set("s", sea); G.set("m", mx, my, ox, oy); G.draw(); } else { const i = Math.min(3, Math.floor(sea)), k = sea - i, put = (m, al) => { two.globalAlpha = al; two.drawImage(m, ox * m.naturalWidth, (1 - my - oy) * m.naturalHeight, mx * m.naturalWidth, my * m.naturalHeight, 0, 0, w, h); }; put(pics[v.src[i]], 1); put(pics[v.src[i + 1]], k); }
                    fit(pt); q.clearRect(0, 0, w, h); if (calm()) return; const sn = 1 - ss(.35, 1.15, sea), pe = ss(.55, .95, sea) * (1 - ss(1.3, 1.8, sea)), le = ss(2.35, 2.85, sea) * (1 - ss(3.7, 4, sea));
                    for (const p of P) {
                        const f = p.k / P.length; let on = 0; if (f < sn) on = 1; else if (f < pe * .16) on = 2; else if (f < le * .26) on = 3; if (!on && !p.on) continue; if (on !== p.on && p.y > .02 && p.y < 1) { on = p.on || (p.y = -.05, on); } 
                        const sp = [0, .13, .07, .15][on] || .1; p.y += d * sp * (.5 + p.z); p.x += d * (.02 + .022 * Math.sin(s * .7 + p.a)) * (on === 1 ? 1 : 1.8); if (p.y > 1.03) { p.y = -.04; p.x = Math.random() * 1.1 - .1; p.on = 0; on = 0; } if (p.x > 1.04) p.x = -.03; p.on = on; if (!on) continue;
                        const X0 = (p.x + .012 * Math.sin(s * 1.3 + p.a)) * w, Y0 = p.y * h; if (on === 1) { const rr = (1 + 2.9 * p.z * p.z) * R; q.globalAlpha = .35 + .6 * p.z; q.fillStyle = "#fff"; q.beginPath(); q.arc(X0, Y0, rr, 0, TWO); q.fill(); }
                        else { const l = (on === 3 ? 7 + 9 * p.z : 3 + 4 * p.z) * R; q.save(); q.translate(X0, Y0); q.rotate(p.a + s * (on === 3 ? 1.1 : .8) * (p.k % 2 ? 1 : -1)); q.scale(1, .35 + .6 * Math.abs(Math.sin(s * 1.7 + p.a))); q.globalAlpha = .92; q.fillStyle = on === 3 ? LC[p.k % 5] : "#fbd5e2"; q.beginPath(); q.moveTo(-l, 0); q.quadraticCurveTo(-l * .2, -l * .75, l, 0); q.quadraticCurveTo(-l * .2, l * .75, -l, 0); q.fill(); q.restore(); }
                    }
                });
            },
            sync() { const v = V.c12, r = $("input[type=range]"), sent = root.classList.contains("sent"); glide.k = v.end ? 1.4 : r.matches(":active") ? 16 : glide.at != null ? 3 : 5; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); if (sent && !v.end) return; glide(t => { const p = PCT(t); $(".yr").style.setProperty("--p", p.toFixed(4)); $(".big").textContent = v.end ? lab(S.t) : shown(); $$(".nm span").forEach((e, i) => e.classList.toggle("on", (p < .13 ? 0 : p < .42 ? 1 : p < .68 ? 2 : 3) === i)); }); },
            sent() { V.c12.end = true; glide.at = LAST; V.c12.sync(); }
        },
        // ---------- С13: дощ за вікном, час намальований пальцем на запітнілому склі
        c13: {
            html: () => win(`<canvas class="gl" aria-hidden="true"></canvas><div class="fr"></div>${X}<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><output class="sr" data-out="time"></output>
                <div class="ft"><div class="hr fd" style="--i:3">${hourB()}</div><div class="row fd" style="--i:4"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}</div>${ERR}</div>${THX}`),
            init() {
                const v = V.c13, c = $(".gl"), w0 = $(".cs-win"); g = FROM; v.txt = ""; v.old = ""; v.at = 0; v.wipe = []; v.nf = 0; v.t1 = 0; v.q = 1;
                const G = shader(c, `#version 300 es
                    precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,k;uniform float t,r;uniform vec4 m;uniform vec2 z;
                    vec3 h3(float p){vec3 q=fract(vec3(p)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract(vec3((q.x+q.y)*q.z,(q.x+q.z)*q.y,(q.y+q.z)*q.x));}
                    float h1(float n){return fract(sin(n*12345.564)*7658.76);}
                    float saw(float b,float x){return smoothstep(0.,b,x)*smoothstep(1.,b,x);}
                    vec2 run(vec2 u,float t){vec2 U=u;u.y+=t*.62;vec2 q=vec2(5.,1.),g=q*2.;vec2 id=floor(u*g);u.y+=h1(id.x);id=floor(u*g);vec3 n=h3(id.x*35.2+id.y*2376.1);vec2 s=fract(u*g)-vec2(.5,0.);float x=n.x-.5,y=U.y*17.;float wg=sin(y+sin(y));x+=wg*(.5-abs(x))*(n.z-.5);x*=.7;float ti=fract(t+n.z);y=(saw(.85,ti)-.5)*.9+.5;vec2 p=vec2(x,y);float d=length((s-p)*q.yx);float M=smoothstep(.36,.0,d);float R=sqrt(smoothstep(1.,y,s.y)),cd=abs(s.x-x),T=smoothstep(.21*R,.13*R*R,cd),F=smoothstep(-.02,.02,s.y-y);T*=F*R*R;y=U.y;float T2=smoothstep(.2*R,.0,cd),D=max(0.,(sin(y*(1.-y)*120.)-s.y))*T2*F*n.z;y=fract(y*10.)+(s.y-.5);float dd=length(s-vec2(x,y));D=smoothstep(.3,0.,dd);return vec2(M+D*R*F,T);}
                    float dots(vec2 u,float t){u*=38.;vec2 id=floor(u);u=fract(u)-.5;vec3 n=h3(id.x*107.45+id.y*3543.654);vec2 p=(n.xy-.5)*.7;float d=length(u-p),f=saw(.025,fract(t*.35+n.z));return smoothstep(.3,0.,d)*fract(n.z*10.)*f;}
                    vec2 drops(vec2 u,float t,float l0,float l1,float l2){float s=dots(u,t)*l0;vec2 a=run(u,t)*l1,b=run(u*1.85,t)*l2;float c=s+a.x+b.x;return vec2(smoothstep(.3,1.,c),max(a.y*l0,b.y*l1));}
                    void main(){vec2 u=(v-.5)*vec2(z.x/z.y,1.),U=v*m.xy+m.zw;float T=t*.22,ra=r;float l0=smoothstep(-.5,1.,ra)*2.,l1=smoothstep(.2,.75,ra),l2=smoothstep(0.,.5,ra);
                    u*=.92;vec2 e=vec2(.0016,0.);vec2 c=drops(u,T,l0,l1,l2);float w=texture(k,v).r;c.x*=1.-.55*w;float cx=drops(u+e,T,l0,l1,l2).x*(1.-.55*w),cy=drops(u+e.yx,T,l0,l1,l2).x*(1.-.55*w);vec2 n=vec2(cx-c.x,cy-c.x);
                    float fog=mix(3.2,5.3,.35+.65*ra)*(1.-w);float f=mix(fog,0.,clamp(smoothstep(.1,.22,c.x)+c.y*.86,0.,1.));
                    vec2 q=U+n*.62*m.xy;vec3 C=textureLod(a,q,f).rgb;C+=(textureLod(a,q+vec2(.004,0.),f).rgb+textureLod(a,q-vec2(.004,0.),f).rgb-2.*C)*.25;
                    float y=dot(C,vec3(.3,.59,.11));vec3 wet=mix(vec3(y),C,.62)*vec3(.70,.84,1.02)*.86;C=mix(C,wet,ra);float mk=(1.-w)*(1.-smoothstep(.08,.24,c.x))*(1.-c.y*.55);vec3 fogc=mix(vec3(.60,.55,.54),vec3(.50,.56,.64),ra)*(.62+.5*smoothstep(-.1,.9,v.y));C=mix(C,fogc,mk*(.46+.12*ra));C=mix(C*1.04,C*.92,1.-w);C+=.16*w*(1.-w)*vec3(.9,1.,1.1);C*=1.-.62*(1.-smoothstep(.0,.40,v.y));o=vec4(C,1.);}`, true);
                const k = document.createElement("canvas"), K = k.getContext("2d", { willReadFrequently: false }); k.width = 560; k.height = 350; let tx = null, okk = false; const im = pic("images/products/banner.jpg", m => { if (!c.isConnected) return; if (G) { G.tex(0, "a", m, true); tx = G.tex(1, "k", k); } else { c.replaceWith(Object.assign(document.createElement("div"), { className: "gl no" })); w0.classList.add("flat"); } okk = !!G; });
                w0.addEventListener("pointermove", e => { if (e.target.closest("button, input, label")) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; v.wipe.push({ x, y, px: v.lx ?? x, py: v.ly ?? y, a: 1 }); v.lx = x; v.ly = y; if (v.wipe.length > 140) v.wipe.shift(); }); w0.addEventListener("pointerleave", () => { v.lx = v.ly = undefined; });
                let ra = 1; const word = (s, a, from) => { if (!s || a <= 0) return; K.save(); K.globalAlpha = a; K.font = `700 ${small() ? 150 : c.clientHeight < 640 ? 158 : 178}px Manrope, sans-serif`; K.textAlign = "center"; K.textBaseline = "middle"; K.fillStyle = "#fff"; K.shadowColor = "#fff"; K.shadowBlur = 7; const y = k.height * (small() ? .36 : c.clientHeight < 640 ? .45 : .40); if (from < 1) { K.beginPath(); K.rect(0, 0, k.width * (.08 + .86 * from), k.height); K.clip(); } const sy = (c.width / c.height || 1.6) / (k.width / k.height); K.scale(1, sy); K.fillText(s, k.width / 2, y / sy); K.restore(); };
                run((s, d) => {
                    if (!okk) return; v.nf++; if (s - v.t1 >= 1) { if (s > 1.6 && v.nf < 26 && v.nf > 4) v.q = Math.max(.5, v.q * .75); v.nf = 0; v.t1 = s; }   /* слабкий пристрій: малюємо дрібніше */
                    fit(c, (small() ? 1.5 : 1.25) * v.q); const A = c.width / c.height; let mx = 1, my = 1; if (A > SMALLIMG) my = SMALLIMG / A; else mx = A / SMALLIMG; ra += ((v.end ? 0 : 1 - .96 * ss(.05, 1, PCT(S.t))) - ra) * (1 - Math.exp(-d * 1.6));
                    K.globalCompositeOperation = "source-over"; K.fillStyle = "#000"; K.fillRect(0, 0, k.width, k.height); const a = clamp((s - v.at) / .8, 0, 1); if (!v.end) { word(v.old, 1 - ss(0, .45, a), 1); word(v.txt, 1, ss(.12, 1, a)); }
                    // патьоки під цифрами
                    if (!v.end) { K.fillStyle = "#fff"; const gr = ss(.8, 7, s - v.at); for (let i = 0; i < 7; i++) { const x = k.width * (.23 + .09 * i + .02 * Math.sin(i * 5.1 + v.seed)), l = gr * (18 + 60 * Math.abs(Math.sin(i * 2.3 + v.seed))); K.globalAlpha = .75; K.beginPath(); K.ellipse(x, k.height * (small() ? .47 : .60) + l / 2, 1.7, l / 2 + 1, 0, 0, TWO); K.fill(); K.beginPath(); K.arc(x, k.height * (small() ? .47 : .60) + l, 2.9, 0, TWO); K.fill(); } K.globalAlpha = 1; }
                    K.lineCap = "round"; K.strokeStyle = "#fff"; for (const p of v.wipe) { p.a -= d * .22; if (p.a <= 0) continue; K.globalAlpha = Math.min(1, p.a * 1.6) * .9; K.lineWidth = small() ? 46 : 34; K.beginPath(); K.moveTo(p.px * k.width, p.py * k.height); K.lineTo(p.x * k.width + .01, p.y * k.height); K.stroke(); } K.globalAlpha = 1; while (v.wipe.length && v.wipe[0].a <= 0) v.wipe.shift();
                    if (v.end) { v.cl = Math.min(1, (v.cl || 0) + d * .55); const e = ss(0, 1, v.cl); K.globalAlpha = e; K.fillStyle = "#fff"; K.fillRect(0, 0, k.width, k.height); K.globalAlpha = 1; }
                    G.redo(1, tx, k); G.set("t", calm() ? 40 : 40 + s); G.set("r", ra); G.set("z", c.width, c.height); G.set("m", mx, my, (1 - mx) * (small() ? .33 : .5), (1 - my) * .55); G.draw();
                });
                v.clock = performance.now(); v.cl = 0;
            },
            sync() { const v = V.c13, n = lab(S.t); if (v.txt !== n && !v.end) { v.old = v.txt; v.txt = n; v.at = v.old ? (performance.now() - v.clock) / 1000 : .7; v.seed = S.t * 1.7; } },
            sent() { V.c13.end = true; }
        },
        // ---------- С14: шари даху лягають один на одного
        c14: {
            nm: ["Підшивка", "Пароізоляція", "Утеплювач", "Мембрана", "Лати", "Профнастил"], n: [.05935, -.20439], a: [[.8559, .6405], [.8567, .6377], [.8623, .6185], [.8678, .5997], [.8717, .5862], [.8843, .5758]],
            html: () => win(`<div class="st" aria-hidden="true"><canvas></canvas><div class="lb">${V.c14.nm.map(n => `<span>${n}</span>`).join("")}</div></div>${X}<div class="tx">${H2}<output class="big fd" style="--i:3"></output><div class="sl fd" style="--i:3">${RNG}<i></i></div><div class="days fd" style="--i:4">${dayB()}</div><label class="fd" style="--i:5">${TEL}</label><div class="fd" style="--i:6">${send()}</div>${ERR}</div>${THX}`),
            init() {
                const v = V.c14, st = $(".st"), c = $(".st canvas"), x = c.getContext("2d"), r = $("input[type=range]"), L = $$(".lb span"), sil = []; g = FROM; v.used = false; v.boom = 0; slider(r); st.addEventListener("pointerdown", () => { v.used = true; }); r.addEventListener("pointerdown", () => { v.used = true; }); pull(st, (dx, dy) => dy / 42); nudge(1.6);
                v.ln = 1; const im = v.nm.map((_, i) => pic(`images/callback/roof/${i}.webp`, m => { const a = [9, 26].map(q => { const k = document.createElement("canvas"), n = k.width = k.height = Math.round(1300 / q), y = k.getContext("2d"); y.drawImage(m, 2, 2, n - 4, n - 4); y.globalCompositeOperation = "source-in"; y.fillStyle = "#0a1626"; y.fillRect(0, 0, n, n); return k; }); sil[i] = a; }));
                run((s, d) => {
                    if (!im.every(ready) || sil.length < 6 || sil.includes(undefined)) return; const R = fit(c), W = c.width / R, H = c.height / R, sm = small(), S = sm ? Math.min(W * .92, H * 1.02) : Math.min(W * (W < 620 ? .745 : .775), H * .84), ox = W * -.015, oy = H * (sm ? .28 : .235), p = PCT(g), ent = calm() ? 1 : ss(.1, 1.5, s); x.setTransform(R, 0, 0, R, 0, 0); x.clearRect(0, 0, W, H);
                    let z = 0; const P = [[ox, oy]], gap = [0]; for (let i = 1; i < 6; i++) { const b = .03 + .158 * (i - 1), k = clamp((p - b) / .19, 0, 1), q = k < 1 ? k * k * (1.6 - .6 * k) : 1; gap[i] = .30 * (1 - q) * (1 + (calm() ? 0 : .035 * Math.sin(s * 1.1 + i * .9))) * (2.1 - 1.1 * ent); z += gap[i]; P[i] = [ox + v.n[0] * z * S, oy + v.n[1] * z * S]; }
                    x.globalAlpha = .55; x.globalCompositeOperation = "source-over"; const gs = (k, i, dx, dy, a) => { x.globalAlpha = a; x.drawImage(sil[i][k], P[i][0] + dx - S * .004, P[i][1] + dy, S, S); };
                    for (let i = 0; i < 6; i++) {
                        if (i) { x.globalCompositeOperation = "source-atop"; let cum = gap[i] || 0; const h = S * cum; x.globalAlpha = 1; const dx = h * .18, dy = h * .205 + S * .006; gs(cum > .05 ? 1 : 0, i, dx, dy, .46 - Math.min(.20, cum * .8)); x.globalCompositeOperation = "source-over"; }
                        x.globalAlpha = 1; x.drawImage(im[i], P[i][0], P[i][1], S, S);
                    }
                    x.globalCompositeOperation = "destination-over"; gs(1, 0, S * .02, S * .035, .5); gs(0, 0, S * .006, S * .012, .35); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
                    // підписи: тягнуться до свого шару й не налазять один на одного
                    const A = v.a.map((a, i) => [P[i][0] + a[0] * S, P[i][1] + a[1] * S]), lh = sm ? 19 : 27, Y = A.map(a => a[1]); for (let i = 1; i < 6; i++) Y[i] = Math.min(Y[i], Y[i - 1] - lh); const mid = (A[0][1] - Y[0] + A[5][1] - Y[5]) / 2; for (let i = 0; i < 6; i++) Y[i] += mid * .8 + (sm ? 6 : 10); const lx = sm ? W - 104 : W - 128;
                    if (sm) { let la = 0; for (let i = 0; i < 6; i++) if (gap[i] < .012) la = i; else break; L.forEach((e, i) => { e.style.transform = `translate(${(W - 18).toFixed(1)}px, ${(H + 40).toFixed(1)}px) translate(-100%, -50%)`; e.classList.toggle("cu", i === la); }); return; } v.ln = clamp((v.ln ?? 1) + (v.end ? -d * 3 : d * 3), 0, 1); x.globalAlpha = v.ln; x.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const on = gap[i] < .012 ? 1 : 0; x.strokeStyle = on ? "rgba(20,24,30,.62)" : "rgba(20,24,30,.30)"; x.beginPath(); x.moveTo(A[i][0] + 3, A[i][1]); x.lineTo(lx - 22, Y[i]); x.lineTo(lx - 8, Y[i]); x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(A[i][0] + 3, A[i][1], 2.6, 0, TWO); x.fill(); L[i].style.transform = `translate(${lx.toFixed(1)}px, ${Y[i].toFixed(1)}px) translateY(-50%)`; L[i].classList.toggle("on", !!on); } x.globalAlpha = 1;
                });
            },
            sync() { const v = V.c14, r = $("input[type=range]"); glide.k = v.end ? 1.7 : r.matches(":active") || glide.at != null && v.used ? 14 : glide.at != null ? 3 : 5; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(t => { $(".sl").style.setProperty("--p", PCT(t).toFixed(4)); $(".big").textContent = v.end ? lab(S.t) : shown(); }); },
            sent() { V.c14.end = true; glide.at = LAST; V.c14.sync(); }
        },
        // ---------- С15: архітектурний макет на поворотному колі, години вигравірувані на борті
        c15: {
            n: 65,
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas><div class="tn" aria-hidden="true"></div>${RNG}${X}<div class="tx">${H2}<div class="days fd" style="--i:3">${dayB()}</div><label class="fd" style="--i:4">${TEL}</label><div class="fd" style="--i:5">${send()}</div>${ERR}</div><output class="sr" data-out="time"></output>${THX}`),
            // усі ракурси лежать в одному файлі: спершу 65 довжин, далі самі картинки підряд
            load() { const v = V.c15, src = `images/callback/model${small() ? "-s" : ""}.bin`; if (v.from === src) return; v.from = src; const im = v.im = Array(v.n).fill(null); fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { const len = new Uint32Array(b, 0, v.n); let o = v.n * 4; len.forEach((l, i) => { const m = new Image(), u = URL.createObjectURL(new Blob([b.slice(o, o + l)], { type: "image/webp" })); o += l; m.onload = () => { im[i] = m; v.last = -1; }; m.src = u; }); }).catch(() => { if (v.from === src) v.from = ""; }); },
            init() {
                const v = V.c15, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"); g = FROM; v.last = -1; v.used = false; v.load(); keys(r); r.addEventListener("pointerdown", () => { v.used = true; }); pull(r, dx => dx / (small() ? 62 : 152)); r.addEventListener("input", () => { r.value = (S.t - FROM) * 2; }); nudge(1.7);
                run(() => { const R = fit(c), w = c.width, h = c.height, i = Math.round(PCT(g) * (v.n - 1)); let m = null; for (let d = 0; d < v.n && !m; d++) m = v.im[i - d] || v.im[i + d]; const key = i + "/" + w + "/" + h + "/" + (m ? m.src : ""); if (!m || key === v.last) return; v.last = key; const s = Math.max(w / m.naturalWidth, h / m.naturalHeight), W = m.naturalWidth * s, H = m.naturalHeight * s; x.drawImage(m, (w - W) * (small() ? .5 : 1), (h - H) * .5, W, H); });
            },
            sync() { const v = V.c15, r = $("input[type=range]"); glide.k = v.end ? 1.3 : glide.at != null && v.used ? 18 : glide.at != null ? 2.6 : 4.5; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(t => { const p = PCT(t), e = ss(.60, .92, p); $(".cs-win").style.setProperty("--e", e.toFixed(3)); $(".cs-win").classList.toggle("nt", p > .74); }); },
            sent() { V.c15.end = true; glide.at = LAST; V.c15.sync(); }
        },
        // ---------- С16: саморіз закручується, глибина показує годину
        c16: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}${H2}<div class="mk" aria-hidden="true"><output></output></div><div class="ft"><div class="days fd" style="--i:3">${dayB()}</div><label class="fd" style="--i:4">${TEL}</label><div class="fd" style="--i:5">${send()}</div>${ERR}</div>${THX}`),
            init() {
                const v = V.c16, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"), base = pic("images/callback/screw/base.webp"), sp = pic("images/callback/screw/spin.webp"), CH = []; g = FROM; v.foot = $(".ft").offsetHeight; v.used = false; keys(r); let U = 60, pg = null, kick = 0; pull(r, (dx, dy) => dy / (U * 3.38 / 8)); r.addEventListener("pointerdown", () => { v.used = true; }); r.addEventListener("input", () => { r.value = (S.t - FROM) * 2; }); nudge(1.5);
                run((s, d) => {
                    if (!ready(base) || !ready(sp)) return; const R = fit(c), W = c.width / R, HH = c.height / R, sm = small(), H = HH - v.foot, ent = calm() ? 1 : ss(0, 1.1, s); U = sm ? Math.min(W / 5.8, H / 9) : Math.min(W / 13.5, H / 9); const cx = W * (sm ? .39 : .53), y0 = H - U * 3.62, p = PCT(g), up = 3.5 * .9659 * (1 - p) * U + (1 - ent) * H * .7, dp = pg == null ? 0 : p - pg; pg = p; x.setTransform(R, 0, 0, R, 0, 0); x.clearRect(0, 0, W, HH); kick *= Math.exp(-d * 9);
                    const bw = 15 * U, bh = 10 * U, by = y0 - 3.94 * U + kick, tile = (k, fl) => { x.save(); x.translate(cx + k * bw, by); if (fl) x.scale(-1, 1); x.drawImage(base, -bw / 2, 0, bw, bh); const e = by + .836 * bh, q = base.naturalHeight; if (e < HH + 2) { x.translate(0, 2 * (e - by)); x.scale(1, -1); x.drawImage(base, 0, q * .56, base.naturalWidth, q * .276, -bw / 2, .56 * bh, bw, .276 * bh); } x.restore(); }; if (cx > bw / 2 - 1) tile(-.998, true); if (W - cx > bw / 2 - 1) tile(.998, true); tile(0, false);
                    // тінь на металі й отвір
                    const near = 1 - Math.min(1, up / (3.4 * U)); x.save(); x.translate(cx, y0 - .06 * U + kick); x.scale(1, .30); let G2 = x.createRadialGradient(0, 0, 0, 0, 0, U * (.5 + .55 * near)); G2.addColorStop(0, `rgba(0,0,0,${.75})`); G2.addColorStop(.45, `rgba(0,0,0,${.35 + .3 * near})`); G2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = G2; x.beginPath(); x.arc(0, 0, U * 1.2, Math.PI, TWO); x.fill(); x.restore();
                    const turn = 35 * p / 2.05 * 36, k = ((Math.round(turn) % 36) + 36) % 36, sw = 1.872 * U, sh = 5.2 * U, fw = sp.naturalWidth / 12, fh = sp.naturalHeight / 3, sx = (k % 12) * fw, sy = Math.floor(k / 12) * fh, Y = y0 - up - .25 * sh + kick;
                    // у деревині навколо саморіза темний слід
                    x.save(); x.beginPath(); x.rect(cx - U, y0 + .03 * U + kick, 2 * U, H); x.clip(); const tip = y0 - up + 3.5 * .9659 * U; if (tip > y0) { const L = x.createLinearGradient(cx - U * .42, 0, cx + U * .42, 0); L.addColorStop(0, "rgba(40,18,6,0)"); L.addColorStop(.26, "rgba(40,18,6,.62)"); L.addColorStop(.74, "rgba(40,18,6,.62)"); L.addColorStop(1, "rgba(40,18,6,0)"); x.fillStyle = L; x.beginPath(); x.moveTo(cx - U * .42, y0); x.lineTo(cx + U * .42, y0); x.lineTo(cx + U * .42, Math.max(y0, tip - U * .5)); x.lineTo(cx, tip + U * .10); x.lineTo(cx - U * .42, Math.max(y0, tip - U * .5)); x.fill(); } x.restore();
                    x.drawImage(sp, sx, sy, fw, fh, cx - sw / 2, Y, sw, sh);
                    // стружка: спершу метал, потім дерево
                    if (!calm() && ent > .98 && dp > .0006 && p > .01 && p < .985 && CH.length < 90) for (let i = 0; i < Math.min(4, dp * 420); i++) { const m = p < .09, a = -Math.PI / 2 + (Math.random() - .5) * 2.2, f = 90 + Math.random() * 190; CH.push({ x: cx + (Math.random() - .5) * U * .4, y: y0 - 3, u: Math.cos(a) * f, w: Math.sin(a) * f, r: Math.random() * TWO, o: (Math.random() - .5) * 16, l: 5 + Math.random() * 9, c: m ? "#dfe5ea" : ["#e7bb7c", "#cf9a57", "#f2d09a"][i % 3], t: 0 }); }
                    for (let i = CH.length - 1; i >= 0; i--) { const q = CH[i]; q.t += d; q.w += 760 * d; q.x += q.u * d; q.y += q.w * d; q.r += q.o * d; const vw = Math.abs(q.x - cx) / U, fl = y0 - 3 - (vw > 3.1 ? Math.min(1.9, (vw - 3.1) * .9) * U : 0); if (q.y > fl && q.w > 0) { q.y = fl; q.w *= -.22; q.u *= .5; q.o *= .4; } const al = 1 - ss(1.5, 2.6, q.t); if (al <= 0) { CH.splice(i, 1); continue; } x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.globalAlpha = al; x.strokeStyle = q.c; x.lineWidth = 2.1; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, q.l * .5, 0, 4.1); x.stroke(); x.restore(); }
                    if (v.end && p > .995 && !v.hit) { v.hit = true; kick = 5; }
                    const mk = $(".mk"); mk.style.transform = `translate(${(cx + (sm ? U * 1.05 : U * 1.22)).toFixed(1)}px, ${Math.min(y0 - up - U * .45, y0 - U * 1.35).toFixed(1)}px) translateY(-50%)`; mk.style.opacity = ent > .9 ? 1 : 0;
                });
            },
            sync() { const v = V.c16, r = $("input[type=range]"); v.hit = false; glide.k = v.end ? 2 : glide.at != null && v.used ? 20 : glide.at != null ? 2.8 : 5; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(() => { $(".mk output").textContent = v.end ? lab(S.t) : shown(); }); },
            sent() { V.c16.end = true; glide.at = LAST; V.c16.sync(); }
        },
        // ---------- С17: телефон покаже, як це буде: ми подзвонимо у вибрану годину
        c17: {
            html: () => win(`${X}<div class="tx">${H2}<div class="days fd" style="--i:3">${dayB()}</div><label class="fd" style="--i:4">${TEL}</label><div class="fd" style="--i:5">${send()}</div>${ERR}</div>
                <div class="pw"><div class="ph"><i class="b1"></i><i class="b2"></i><i class="b3"></i><div class="sc"><div class="wl"></div><div class="dt" data-out="day"></div><div class="rl"><div>${SLOTS.map(t => `<b>${lab(t)}</b>`).join("")}</div></div>${RNG}<div class="cl"><img src="images/callback/mark.webp" alt=""><div><b>ПрофМетДах</b><span>Дзвонить Вам</span></div><em class="no">${PHONE}</em><em class="ys">${PHONE}</em></div>${THX}</div><div class="gs"></div></div></div>`),
            init() {
                const v = V.c17, w = $(".cs-win"), P = $(".ph"), r = $("input[type=range]"); g = FROM; v.used = false; keys(r); pull(r, (dx, dy) => -dy / 118); r.addEventListener("pointerdown", () => { v.used = true; }); r.addEventListener("input", () => { r.value = (S.t - FROM) * 2; }); nudge(1, 2400); let x = 0, y = 0, tx = -.25, ty = .05;
                w.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; const b = w.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; }); if (!calm() && !small()) run((s, d) => { const k = 1 - Math.exp(-d * 5); x += (tx - x) * k; y += (ty - y) * k; P.style.setProperty("--ry", (-9 + x * 17).toFixed(2) + "deg"); P.style.setProperty("--rx", (3 - y * 11).toFixed(2) + "deg"); P.style.setProperty("--gx", (50 + x * 90).toFixed(1) + "%"); });
            },
            sync() { const v = V.c17, r = $("input[type=range]"), E = $$(".rl b"); glide.k = glide.at != null && v.used ? 20 : 7; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); const C = $(".cl"); C.classList.remove("rg"); void C.offsetWidth; C.classList.add("rg"); glide(t => { const f = (t - FROM) * 2; $(".rl > div").style.transform = `translateY(${(-f).toFixed(3)}em)`; E.forEach((e, i) => { const q = Math.abs(i - f); e.style.opacity = q > 2.4 ? 0 : Math.max(.0, 1 - q * .74); e.style.transform = `scale(${(1 - Math.min(1, q) * .42).toFixed(3)})`; e.classList.toggle("off", !free(S.day, SLOTS[i])); }); }); }
        },
        // ---------- С18: талон, година пробивається компостером, корінець відривається
        c18: {
            html: () => win(`<div class="tk"><div class="mn"><div class="pp"></div><div class="in"><h2>Талон на дзвінок</h2><div class="gr" role="group" aria-label="Година">${hourB(SLOTS)}</div><div class="dw"><div class="days">${dayB()}</div><p>ПрофМетДах<br>+38 (068) 104-87-67</p></div></div></div><div class="sb"><div class="pp"></div><div class="in"><output class="big" data-out="time"></output><div class="dy" data-out="day"></div><label>${TEL}</label>${send()}${ERR}</div></div></div><i class="ds"></i>${X}${THX}`),
            init() { const v = V.c18; v.h = null; v.teeth(); $(".sb").addEventListener("animationend", () => 0); },
            // зубці по краях — профіль нашого листа
            teeth() {
                const edge = (w, h, L, R) => { const P = [], n = Math.round(h / 34), s = h / n, d = 9, side = (x, dir, rev) => { const q = []; for (let i = 0; i < n; i++) { const y = i * s; q.push([x, y + s * .14], [x + d * dir, y + s * .30], [x + d * dir, y + s * .70], [x, y + s * .86]); } return rev ? q.reverse() : q; }; P.push([0, 0], [w, 0]); if (R) P.push(...side(w, -1)); P.push([w, h], [0, h]); if (L) P.push(...side(0, 1, true)); return `polygon(${P.map(p => p.map(z => z.toFixed(1) + "px").join(" ")).join(",")})`; };
                const m = $(".mn"), b = $(".sb"), sm = small(); if (sm) { m.querySelector(".pp").style.clipPath = b.querySelector(".pp").style.clipPath = ""; return; } m.querySelector(".pp").style.clipPath = edge(m.offsetWidth, m.offsetHeight, true, false); b.querySelector(".pp").style.clipPath = edge(b.offsetWidth, b.offsetHeight, false, true);
            },
            sync() {
                const v = V.c18, m = $(".mn"), b = $(`[data-time="${S.t}"]`); v.teeth(); if (!b) return; const put = (r0, r1, ms, f) => { if (calm() || ms === 0) { m.style.setProperty("--hr", r1 + "px"); if (f) f(); return; } const t0 = performance.now(), me = root; const k = n => { if (me !== root) return; const a = clamp((n - t0) / ms, 0, 1); m.style.setProperty("--hr", (r0 + (r1 - r0) * a).toFixed(2) + "px"); if (a < 1) requestAnimationFrame(k); else if (f) f(); }; requestAnimationFrame(k); };
                const R = small() ? 15 : 21, at = () => { const x = b.offsetLeft + b.offsetWidth / 2, y = b.offsetTop + b.offsetHeight / 2; let e = b.offsetParent, X0 = x, Y0 = y; while (e && e !== m) { X0 += e.offsetLeft; Y0 += e.offsetTop; e = e.offsetParent; } m.style.setProperty("--hx", X0 + "px"); m.style.setProperty("--hy", Y0 + "px"); return [X0, Y0]; };
                if (v.h === null) { v.h = S.t; at(); later(() => { v.punch(at(), R); put(0, R, 60); }, calm() ? 0 : 1250); } else if (v.h !== S.t) { v.h = S.t; put(R, 0, 110, () => { const p = at(); v.punch(p, R); put(0, R, 60); }); } else at();
            },
            sent() { if (small()) $(".mn").style.setProperty("--hr", "0px"); },
            // вибитий кружечок паперу відлітає
            punch(p, R) { if (calm()) return; const d = $(".ds"), a = $(".mn").getBoundingClientRect(), b = $(".cs-win").getBoundingClientRect(), x = a.left - b.left + p[0], y = a.top - b.top + p[1]; d.style.cssText = `width:${2 * R}px;height:${2 * R}px;margin:${-R}px`; d.animate([{ transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1 }, { transform: `translate(${x + 26}px,${y - 46}px) rotate(120deg) scaleY(.6)`, opacity: 1, offset: .22, easing: "ease-in" }, { transform: `translate(${x + 74}px,${y + 360}px) rotate(560deg) scaleY(.8)`, opacity: 0 }], { duration: 950, easing: "ease-out" }); const m = $(".mn"); m.animate([{ transform: "none" }, { transform: "translateY(4px) scale(.997)" }, { transform: "none" }], { duration: 190 }); }
        },
        // ---------- С19: увесь екран — профнастил, кожне ребро — пів години
        c19: {
            look: { base: "#4a535c", on: "#c4141b", big: true },
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<h2 class="fd" style="--i:4">Коли Вам передзвонити?</h2><div class="hs fd" style="--i:5" aria-hidden="true">${HOURS.filter(t => t % 1 === 0).map(t => `<span style="--k:${(t - FROM) * 2}">${t}</span>`).join("")}</div><output class="sr" data-out="time"></output><div class="ft fd" style="--i:6"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}${ERR}</div>${THX}`),
            init() {
                const v = V.c19, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"), T = document.createElement("canvas"), q = T.getContext("2d"), M = document.createElement("canvas"); g = FROM; v.used = false; v.D = null; v.reel = []; slider(r); r.addEventListener("pointerdown", () => { v.used = true; }); r.addEventListener("input", () => { v.used = true; }); nudge(2, 2300); let lx = .3, tx = .3, key = "", done1 = 0; const lk = V[kind].look; $(".cs-win").addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; });
                const met = (W, H, P, o) => { M.width = W; M.height = 4; const y = M.getContext("2d"), G = y.createLinearGradient(0, 0, W, 0), n = Math.ceil((W - o) / P) + 1; const st = [[0, 150], [.10, 158], [.17, 176], [.20, 238], [.30, 232], [.335, 206], [.36, 200], [.60, 192], [.64, 196], [.665, 210], [.70, 96], [.80, 84], [.83, 118], [.90, 140], [1, 150]]; for (let i = -1; i < n; i++) for (const [a, l] of st) { const X0 = (o + (i + a) * P) / W; if (X0 >= 0 && X0 <= 1) G.addColorStop(X0, `rgb(${l},${l},${l})`); } y.fillStyle = G; y.fillRect(0, 0, W, 4); };
                run((s, d) => {
                    const R = fit(c, 1.5), W = c.width, H = c.height, sm = small(), n = 17, P = W / (n + (sm ? .6 : 1.4)), o = (W - n * P) / 2, e = Math.min(P * .16, 13 * R) * (v.end ? .4 : 1), ks = W + "x" + H; lx += (tx - lx) * (1 - Math.exp(-d * 4)); $(".cs-win").style.setProperty("--P", P / R + "px"); $(".cs-win").style.setProperty("--o", o / R + "px"); if (ks !== key) { key = ks; T.width = W; T.height = H; met(W, H, P, o); }
                    // фарба: спершу плоский малюнок, потім згинаємо його по профілю
                    q.globalCompositeOperation = "source-over"; q.fillStyle = lk.base; q.fillRect(0, 0, W, H); const f = PCT(g) * 16; for (let i = 0; i < n; i++) { const a = v.end ? ss(0, 1, clamp(v.fl * 2.2 - Math.abs(i - f) * .09, 0, 1)) : clamp(1 - Math.abs(i - f), 0, 1); if (a > .01) { q.globalAlpha = a; q.fillStyle = lk.on; q.fillRect(o + (i + .17) * P, 0, P * .66, H); q.globalAlpha = 1; } } if (v.end) v.fl = Math.min(1.6, (v.fl || 0) + d * .8);
                    q.fillStyle = "#f4f5f5"; q.textBaseline = "alphabetic"; q.textAlign = "center"; const txt = lab(clamp(Math.round(g * 2) / 2, FROM, LAST)).replace(":", "");
                    if (!lk.big) { /* час показує саме вікно */ } else if (!v.end) { const fs = sm ? Math.min(W * .335, H * .26) : Math.min(W * .30, H * .55); q.font = `800 ${fs}px Manrope, sans-serif`; const dw = fs * .60, cw = fs * .30, by = H * (sm ? .43 : .60) + fs * .02, x0 = W / 2 - (4 * dw + cw) / 2; q.save(); q.beginPath(); q.rect(0, by - fs * .80, W, fs * .88); q.clip(); [0, 1, 2, 3].forEach(i => { const c0 = v.reel[i] || (v.reel[i] = { a: txt[i], b: txt[i], k: 1 }); if (c0.b !== txt[i] && c0.k >= 1) { c0.a = c0.b; c0.b = txt[i]; c0.k = 0; } c0.k = Math.min(1, c0.k + d * (calm() ? 99 : 5.5)); const k = ss(0, 1, c0.k), X0 = x0 + dw * (i + .5) + (i > 1 ? cw : 0); q.fillText(c0.b, X0, by + (1 - k) * fs * .9); if (k < 1) q.fillText(c0.a, X0, by - k * fs * .9); }); q.fillText(":", x0 + dw * 2 + cw / 2, by - fs * .045); q.restore(); }
                    else { const L = sm ? ["Дякуємо!", "Передзвонимо", S.day.when.split(",")[0], `${about(S.t)} ${lab(S.t)}`] : ["Дякуємо! Передзвонимо", when().replace("\u00a0", " ")]; q.font = `800 100px Manrope, sans-serif`; const mw = Math.max(...L.map(t => q.measureText(t).width)), fs = Math.min(100 * W * (sm ? .86 : .80) / mw, H * .22); q.font = `800 ${fs}px Manrope, sans-serif`; q.globalAlpha = ss(.25, .9, v.fl || 0); L.forEach((t, i) => q.fillText(t, W / 2, H / 2 + (i - (L.length - 1) / 2) * fs * 1.12 + fs * .35)); q.globalAlpha = 1; }
                    // згин: верх ребра зсунутий, схили скошені
                    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; const seg = (a, b, ya, yb) => { a = Math.max(0, a); b = Math.min(W, b); const w = b - a; if (w <= 0) return; const k = (yb - ya) / w; x.setTransform(1, k, 0, 1, 0, ya - a * k); x.drawImage(T, a, 0, w + .6, H, a, 0, w + .6, H); }; x.drawImage(T, 0, 0); for (let i = -1; i <= n; i++) { const X0 = o + i * P; seg(X0 + .17 * P, X0 + .335 * P, 0, -e); seg(X0 + .335 * P, X0 + .665 * P, -e, -e); seg(X0 + .665 * P, X0 + .83 * P, -e, 0); } x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(T, 0, H - e - 1, W, e + 1, 0, H - e - 1, W, e + 1);
                    x.globalCompositeOperation = "multiply"; x.globalAlpha = v.end ? 1 - .42 * ss(.2, 1, v.fl || 0) : 1; x.drawImage(M, 0, 0, W, 4, 0, 0, W, H); x.globalAlpha = 1; const vg = x.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, "#d9dde0"); vg.addColorStop(.35, "#fff"); vg.addColorStop(1, "#8b9094"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
                    x.globalCompositeOperation = "screen"; const L2 = x.createRadialGradient(lx * W, H * .30, 0, lx * W, H * .30, Math.max(W, H) * .42); L2.addColorStop(0, "rgba(120,130,140,.42)"); L2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = L2; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "source-over";
                });
            },
            sync() { const v = V.c19, r = $("input[type=range]"); glide.k = r.matches(":active") ? 18 : glide.at != null ? 3.4 : 6; if (v.end) return; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); $(".hs").style.setProperty("--t", S.t); glide(t => { $$(".hs span").forEach(e => e.classList.toggle("on", Math.abs((t - FROM) * 2 - +e.style.getPropertyValue("--k")) < .5)); }); },
            sent() { const v = V.c19; v.end = true; v.fl = 0; }
        }
    });
    Object.assign(V, {
        // ---------- С20: паркан, кожна штахета — пів години
        c20: {
            html: () => win(`<div class="bg"></div><div class="bg e"></div><div class="ry"></div><div class="fn" aria-hidden="true"><u></u><u></u>${SLOTS.map((t, i) => `<i style="--i:${i}"><b>${lab(t)}</b></i>`).join("")}</div>${RNG}${X}<div class="tp fd" style="--i:2"><h2>Коли Вам передзвонити?</h2><output class="big"></output></div><div class="ft"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}${ERR}</div>${THX}`),
            init() { const v = V.c20, r = $("input[type=range]"); g = FROM; v.used = false; slider(r); r.addEventListener("pointerdown", () => { v.used = true; }); v.E = $$(".fn i"); later(() => root.classList.add("rdy"), calm() ? 0 : 1700); nudge(2.4); },
            sync() { const v = V.c20, r = $("input[type=range]"); glide.k = r.matches(":active") ? 15 : glide.at != null ? 3 : 6; if (v.end) return; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(t => { const f = (t - FROM) * 2; v.E.forEach((e, i) => { const d = i - f, a = Math.exp(-d * d / 5.5); e.style.setProperty("--h", a.toFixed(3)); e.style.setProperty("--r", clamp(1 - Math.abs(d), 0, 1).toFixed(3)); }); $(".bg.e").style.opacity = ss(.35, 1, PCT(t)); $(".big").textContent = shown(); }); },
            sent() { const v = V.c20; v.end = true; cancelAnimationFrame(loop); const f = (S.t - FROM) * 2; v.E.forEach((e, i) => later(() => { e.style.setProperty("--h", ".62"); e.style.setProperty("--r", "1"); }, Math.abs(i - f) * 55)); $(".bg.e").style.opacity = 1; }
        },
        // ---------- С21: до і після, межа ділить каркас і готовий дім
        c21: {
            html: () => win(`<div class="im a"></div><div class="im b"></div><div class="sh"></div><span class="nm l">Готовий дім</span><span class="nm r">Каркас</span><div class="dv" aria-hidden="true"><output></output><i></i></div>${RNG}${X}<h2 class="fd" style="--i:2">Коли Вам передзвонити?</h2><div class="ft fd" style="--i:4"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}</div>${ERR}${THX}`),
            init() { const v = V.c21, r = $("input[type=range]"); g = FROM; v.used = false; slider(r); r.addEventListener("pointerdown", () => { v.used = true; }); nudge(3); },
            sync() { const v = V.c21, r = $("input[type=range]"); glide.k = v.end ? 2.2 : r.matches(":active") ? 18 : glide.at != null ? 3 : 5; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(t => { const p = PCT(t), x = v.end ? .08 + 1.0 * p : .08 + .84 * p; $(".cs-win").style.setProperty("--x", (x * 100).toFixed(2) + "%"); $(".dv output").textContent = v.end ? lab(S.t) : shown(); $(".nm.l").style.opacity = (small() ? ss(.36, .44, x) : ss(.16, .24, x)); $(".nm.r").style.opacity = 1 - (small() ? ss(.66, .74, x) : ss(.82, .90, x)); }); },
            sent() { V.c21.end = true; glide.at = LAST; V.c21.sync(); }
        },
        // ---------- С22: вода з ринви наповнює вікно до вибраної години
        c22: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas><div class="pp" aria-hidden="true"><i></i></div>${RNG}${X}<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><output class="sr" data-out="time"></output><div class="ft fd" style="--i:4"><div class="days">${dayB()}</div><div class="ln2"><label>${TEL}</label>${send()}</div>${ERR}</div>${THX}`),
            init() {
                const v = V.c22, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"), B = []; g = FROM; v.used = false; keys(r); r.addEventListener("input", () => { r.value = (S.t - FROM) * 2; }); r.addEventListener("pointerdown", () => { v.used = true; }); let H = 600, pl = null, am = 0, fl = 0, tl = 0, sl = 0; pull(r, (dx, dy) => -dy / (H * .56 / 8)); nudge(2);
                run((s, d) => {
                    const R = fit(c), W = c.width / R, sm = small(); H = c.height / R; x.setTransform(R, 0, 0, R, 0, 0); const p = PCT(g), lv = v.end ? 1.12 : .30 + .54 * p, ent = calm() ? 1 : ss(0, 1.6, s), y0 = H * (1 - (v.end ? (fl = Math.min(1.12, Math.max(fl, .30 + .54 * p) + d * .42)) : lv * ent)); const vel = pl == null || !d ? 0 : (pl - y0) / d; pl = y0; am += (Math.min(1, Math.abs(vel) / 420) - am) * (1 - Math.exp(-d * (Math.abs(vel) / 420 > am ? 9 : .9))); tl += (clamp(vel / 900, -1, 1) - tl) * (1 - Math.exp(-d * 3));
                    const wv = (X0, k) => y0 + (4 + 17 * am) * Math.sin(X0 * .0085 + s * 2.1 + k) + (3 + 9 * am) * Math.sin(X0 * .019 - s * 2.9 + k * 2) + tl * 26 * Math.cos(X0 / W * Math.PI), path = k => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 8) x.lineTo(i, wv(i, k)); x.lineTo(W, wv(W, k)); x.lineTo(W, H); x.closePath(); };
                    x.fillStyle = "#eef2f4"; x.fillRect(0, 0, W, H); const fs = sm ? W * .335 : Math.min(W * .30, H * .52), ty = H * (sm ? .36 : .435), txt = v.end ? "" : shown(), draw = col => { x.fillStyle = col; x.font = `800 ${fs}px Manrope, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; try { x.letterSpacing = `${-fs * .05}px`; } catch (e) { } x.fillText(txt, W / 2, ty); }; draw("#15191f");
                    // струмінь із труби, поки рівень росте
                    sl += ((vel > 14 || (ent < 1 && !calm()) ? 1 : 0) - sl) * (1 - Math.exp(-d * 7)); const px = W * (sm ? .86 : .945), pw = sm ? 11 : 19; if (sl > .02) { x.fillStyle = "rgba(29,112,160,.88)"; x.beginPath(); const e = pw * sl, y1 = sm ? 92 : 118; x.moveTo(px - e * .8, y1); x.quadraticCurveTo(px - e * .6, (y1 + y0) / 2, px - e - 3 * Math.sin(s * 17), y0 + 14); x.lineTo(px + e + 3 * Math.sin(s * 15), y0 + 14); x.quadraticCurveTo(px + e * .6, (y1 + y0) / 2, px + e * .8, y1); x.fill(); }
                    x.fillStyle = "rgba(94,170,208,.55)"; path(1.9); x.fill(); x.save(); path(0); const G = x.createLinearGradient(0, y0, 0, H); G.addColorStop(0, "#1d78ac"); G.addColorStop(.5, "#0f527e"); G.addColorStop(1, "#0a3454"); x.fillStyle = G; x.fill(); x.clip(); draw("#fff"); x.fillStyle = "rgba(255,255,255,.12)"; if (sl > .1 && B.length < 60) for (let i = 0; i < 2; i++) B.push({ x: px + (Math.random() - .5) * 60, y: y0 + 20 + Math.random() * 60, r: 2 + Math.random() * 7, u: (Math.random() - .5) * 60, w: 60 + Math.random() * 90 }); if (Math.random() < .03 && B.length < 60) B.push({ x: Math.random() * W, y: H + 8, r: 2 + Math.random() * 5, u: 0, w: -40 });
                    for (let i = B.length - 1; i >= 0; i--) { const q = B[i]; q.w += (-90 - q.w) * d * 2.2; q.u *= 1 - d; q.x += (q.u + 9 * Math.sin(s * 3 + i)) * d; q.y += q.w * d; if (q.y < wv(q.x, 0) + q.r) { B.splice(i, 1); continue; } x.beginPath(); x.arc(q.x, q.y, q.r, 0, TWO); x.fill(); } x.restore(); x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= W; i += 8) x.lineTo(i, wv(i, 0)); x.stroke();
                });
            },
            sync() { const v = V.c22, r = $("input[type=range]"); glide.k = glide.at != null && v.used ? 14 : glide.at != null ? 3 : 4; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); if (!v.end) glide(() => { }); },
            sent() { V.c22.end = true; }
        },
        // ---------- С23: табло з головок саморізів
        c23: {
            F: { 0: "0110 1001 1001 1001 1001 1001 0110", 1: "0010 0110 0010 0010 0010 0010 0111", 2: "0110 1001 0001 0010 0100 1000 1111", 3: "1110 0001 0001 0110 0001 0001 1110", 4: "1001 1001 1001 1111 0001 0001 0001", 5: "1111 1000 1110 0001 0001 1001 0110", 6: "0110 1000 1000 1110 1001 1001 0110", 7: "1111 0001 0010 0010 0100 0100 0100", 8: "0110 1001 1001 0110 1001 1001 0110", 9: "0110 1001 1001 0111 0001 0001 0110", ok: "00000001 00000011 00000110 10001100 11011000 01110000 00100000" },
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${X}<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><output class="sr" data-out="time"></output><div class="bt fd" style="--i:3"><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button></div><div class="ft fd" style="--i:4"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}</div>${ERR}${THX}`),
            init() {
                const v = V.c23, c = $(".cv"), x = c.getContext("2d"); let N = 0, M = 0, U = 0, C = [], SP = null, key = "", old = "", mx = -999, my = -999; v.tx = ""; c.addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }); c.addEventListener("pointerleave", () => { mx = -999; }); let q0 = 0, acc = 0; c.addEventListener("wheel", e => { e.preventDefault(); const n = performance.now(); if (n - q0 > 90 && Math.abs(e.deltaY) > 3) { q0 = n; setT(S.t + Math.sign(e.deltaY) * .5); } }, { passive: false }); let lx = 0; drag(c, (e, f) => { if (!f) { acc += (e.clientX - lx) / 44; while (Math.abs(acc) >= 1) { setT(S.t + Math.sign(acc) * .5); acc -= Math.sign(acc); } } lx = e.clientX; }, () => { acc = 0; });
                const sprite = (u, col, hi, lo) => Array.from({ length: 12 }, (_, k) => { const o = document.createElement("canvas"), n = o.width = o.height = Math.ceil(u), y = o.getContext("2d"), m = n / 2, a0 = k * 5 * Math.PI / 180; y.fillStyle = "rgba(0,0,0,.42)"; y.beginPath(); y.arc(m + u * .03, m + u * .06, u * .42, 0, TWO); y.fill(); let G = y.createLinearGradient(0, m - u * .4, 0, m + u * .4); G.addColorStop(0, hi); G.addColorStop(.5, col); G.addColorStop(1, lo); y.fillStyle = G; y.beginPath(); y.arc(m, m, u * .40, 0, TWO); y.fill(); y.fillStyle = "rgba(0,0,0,.28)"; y.beginPath(); y.arc(m, m, u * .295, 0, TWO); y.fill(); for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 3, b = a + Math.PI / 3, l = Math.cos((a + b) / 2 + 2.2); y.fillStyle = l > 0 ? hi : lo; y.globalAlpha = .35 + .65 * Math.abs(l); y.beginPath(); y.moveTo(m, m); y.lineTo(m + Math.cos(a) * u * .27, m + Math.sin(a) * u * .27); y.lineTo(m + Math.cos(b) * u * .27, m + Math.sin(b) * u * .27); y.fill(); } y.globalAlpha = 1; y.fillStyle = col; y.beginPath(); for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 3; y.lineTo(m + Math.cos(a) * u * .205, m + Math.sin(a) * u * .205); } y.fill(); return o; });
                const map = t => { const on = new Set(), put = (f, X0, Y0) => V.c23.F[f].split(" ").forEach((l, j) => [...l].forEach((b, i) => b === "1" && on.add((Y0 + j) * N + X0 + i))), oy = Math.floor((M - 7) / 2); if (t === "ok") put("ok", Math.floor((N - 8) / 2), oy); else { const w = N > 26 ? 6 : 5; let X0 = Math.floor((N - (w > 5 ? 25 : 21)) / 2); [...t].forEach(ch => { if (ch === ":") { on.add((oy + 2) * N + X0); on.add((oy + 4) * N + X0); X0 += w - 3; } else { put(ch, X0, oy); X0 += w; } }); } return on; };
                run((s, d) => {
                    const R = fit(c), W = c.width, H = c.height; if (key !== W + "x" + H) { key = W + "x" + H; U = W / (small() ? 23 : 29); N = Math.round(W / U); M = Math.max(9, Math.floor(H / U)); C = Array.from({ length: N * M }, () => ({ k: 0, to: 0, a: Math.random() * 60, w: 0, at: 0 })); SP = [sprite(U, "#2c333a", "#525c66", "#171b20"), sprite(U, "#d3161e", "#ff6d70", "#7c0a10")]; old = ""; }
                    const t = v.end ? "ok" : lab(S.t); if (t !== old) { old = t; const on = map(t); C.forEach((q, i) => { const to = on.has(i) ? 1 : 0; if (q.to !== to) { q.to = to; q.at = s + (calm() ? 0 : (i % N) * .022 + Math.floor(i / N) * .03 + (s < 1 ? .5 : 0)); } }); }
                    x.fillStyle = "#20252b"; x.fillRect(0, 0, W, H); const oy = (H - M * U) / 2, X1 = mx * R, Y1 = (my * R) - oy; C.forEach((q, i) => { const cx = (i % N + .5) * U, cy = (Math.floor(i / N) + .5) * U; if (s >= q.at && q.k !== q.to) { q.w = Math.max(q.w, 520); q.k += Math.sign(q.to - q.k) * Math.min(Math.abs(q.to - q.k), d * 4.5 + (calm() ? 1 : 0)); } const h = Math.hypot(cx - X1, cy - Y1) / U; if (h < 1.9) q.w = Math.max(q.w, 260 * (1.9 - h)); q.w *= Math.exp(-d * 3.2); q.a = (q.a + q.w * d) % 60; const k = Math.floor(q.a / 5) % 12, z = Math.sin(q.k * Math.PI) * .16 + 1 + q.k * .09; const put = (n, al) => { x.globalAlpha = al; x.drawImage(SP[n][k], cx - U * z / 2, oy + cy - U * z / 2, U * z, U * z); }; if (q.k < 1) put(0, 1); if (q.k > 0) put(1, q.k); }); x.globalAlpha = 1;
                });
            },
            sync() { },
            sent() { V.c23.end = true; }
        },
        // ---------- С24: ваші фото стоять каруселлю, кожна картка — своя година
        c24: {
            html: () => win(`${X}<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><div class="cr">${SLOTS.map((t, i) => `<div class="cd" data-i="${i}"><i style="background-image:url(images/callback/cards/${i % 8}.webp)"></i><b>${lab(t)}</b></div>`).join("")}</div>${RNG}<output class="sr" data-out="time"></output><div class="ft fd" style="--i:4"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}</div>${ERR}${THX}`),
            init() { const v = V.c24, r = $("input[type=range]"); g = FROM - 2; v.used = false; v.E = $$(".cd"); keys(r); r.addEventListener("input", () => { r.value = (S.t - FROM) * 2; }); r.addEventListener("pointerdown", () => { v.used = true; }); let mv = 0; pull(r, dx => { mv += Math.abs(dx); return -dx / (small() ? 190 : 330); }); r.addEventListener("pointerdown", () => { mv = 0; }, true); r.addEventListener("click", e => { if (mv > 6) return; const b = $(".cr").getBoundingClientRect(), k = (e.clientX - b.left - b.width / 2) / (small() ? 95 : 165); if (Math.abs(k) > 1) setT(S.t + Math.sign(k) * (Math.abs(k) > 2.2 ? 1 : .5)); }); nudge(1, 2500); },
            sync() { const v = V.c24, r = $("input[type=range]"); if (v.end) return; glide.k = glide.at != null && v.used ? 16 : 6; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); glide(t => { const f = (t - FROM) * 2, w = small() ? 150 : 268; v.E.forEach((e, i) => { const q = i - f, a = Math.abs(q), n = Math.min(1, a) * Math.sign(q); if (a > 4.6) { e.style.visibility = "hidden"; return; } e.style.visibility = "visible"; e.style.zIndex = 50 - Math.round(a * 5); e.style.transform = `translate(-50%, -50%) translateX(${(n * w + (q - n) * w * .42).toFixed(1)}px) translateZ(${(-Math.min(1, a) * 170 - Math.max(0, a - 1) * 90).toFixed(1)}px) rotateY(${(-n * 48).toFixed(1)}deg)`; e.style.setProperty("--k", clamp(1 - a, 0, 1).toFixed(3)); e.style.opacity = 1 - ss(3.4, 4.6, a); }); }); },
            sent() { const v = V.c24; v.end = true; cancelAnimationFrame(loop); const e = v.E[(S.t - FROM) * 2]; v.E.forEach(o => o.classList.toggle("go", o !== e)); e.classList.add("full"); }
        },
        // ---------- С25: сталевий куб, на кожній грані один крок
        c25: {
            html: () => win(`${X}<div class="sn"><div class="cb"><div class="fc f0"><h2>Коли Вам передзвонити?</h2><div class="days">${dayB()}</div></div><div class="fc f1"><button type="button" class="bk" data-go="0"></button><h3>О котрій?</h3><div class="hr">${hourB(SLOTS)}</div></div><div class="fc f2"><button type="button" class="bk" data-go="1"></button><h3>На який номер?</h3><label>${TEL}</label>${ERR}${send()}</div><div class="fc f3"><p></p></div><div class="fc ft_"></div><div class="fc fb_"></div></div><div class="fl"></div></div><output class="sr" data-out="time"></output><div class="thx2" aria-live="polite"></div>`),
            init() {
                const v = V.c25, C = $(".cb"); v.st = 0; let mx = 0, my = 0, x = 0, y = 0; v.go = k => { v.st = k; C.style.setProperty("--a", -90 * k + "deg"); C.classList.remove("tw"); void C.offsetWidth; C.classList.add("tw"); $$(".fc").forEach((f, i) => { f.inert = i !== k; }); $$(".bk").forEach(b => { b.textContent = b.dataset.go === "0" ? S.day.name : lab(S.t); }); if (k === 2) later(() => { if (!small()) $(".cs-tel").focus({ preventScroll: true }); }, 820); }; v.go(0);
                root.addEventListener("click", e => { const b = e.target.closest("[data-day],[data-time],[data-go]"); if (!b || !b.dataset) return; if (b.dataset.go) return v.go(+b.dataset.go); later(() => v.go(b.dataset.day ? 1 : 2), 170); });
                $(".cs-win").addEventListener("pointermove", e => { if (e.pointerType === "touch") return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }); if (!calm()) run((s, d) => { const k = 1 - Math.exp(-d * 4); x += (mx - x) * k; y += (my - y) * k; $(".sn").style.setProperty("--ry", (-15 + x * 20).toFixed(2) + "deg"); $(".sn").style.setProperty("--rx", (-11 - y * 12).toFixed(2) + "deg"); });
            },
            sync() { },
            sent() { $(".f3 p").textContent = $(".thx2").textContent = `Дякуємо! Передзвонимо ${when()}`; V.c25.go(3); }
        }
    });

    // ---------- кольори для намальованих сцен
    const RGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mixc = (a, b, k) => { const A = RGB(a), B = RGB(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
    const ramp = (st, p) => { let i = 0; while (i < st.length - 2 && p > st[i + 1][0]) i++; const a = st[i], b = st[i + 1]; return mixc(a[1], b[1], clamp((p - a[0]) / (b[0] - a[0]), 0, 1)); };
    const FB = (i = 4) => `<div class="fb fd" style="--i:${i}"><div class="days">${dayB()}</div><label>${TEL}</label>${send()}${ERR}</div>`;
    const HF = `<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2>`;
    const quiet = r => { r.addEventListener("input", () => { r.value = (S.t - FROM) * 2; }); r.addEventListener("pointerdown", () => { V[kind].used = true; }); keys(r); };
    const poly = (x, p, f) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } };
    const follow = (hk = 16, k = 5) => { const v = V[kind], r = $("input[type=range]"); glide.k = v.end ? 1.8 : glide.at != null && v.used ? hk : glide.at != null ? 3 : k; if (glide.at == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); };

    Object.assign(V, {
        // ---------- С26: вулиця, у кожного будинку своя година
        c26: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<div class="tp">${HF}<output class="big fd" style="--i:2"></output></div>${FB()}${THX}`),
            init() {
                const v = V.c26, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"); g = FROM; v.used = false; quiet(r); let ST = 240, mv = 0, all = 0, W = 1; r.addEventListener("pointerdown", () => { mv = 0; }, true); pull(r, dx => { mv += Math.abs(dx); return -dx / ST * .5; }); r.addEventListener("click", e => { if (mv > 6) return; const b = c.getBoundingClientRect(), k = Math.round((e.clientX - b.left - b.width / 2) / ST); if (k) setT(S.t + k * .5); }); nudge(1);
                const RF = ["#8d1a20", "#3b444d", "#5a3426", "#1f4a36", "#b3221c", "#59626b", "#23415f", "#7a4a2a"], BD = ["#f1efe9", "#d9c7a8", "#e6e9eb", "#c98f63", "#f6f3ea", "#b9c3c9", "#e9d9c0"];
                const house = (i, X0, Y, s, lit, nd) => {
                    i += 7; const T = [0, 1, 2, 3, 1, 0, 2][i % 7], D = h => mixc(h, "#18233c", nd * .60), rf = D(RF[(i * 3 + 1) % 8]), rd = D(mixc2(RF[(i * 3 + 1) % 8], .22)), bd = D(BD[(i * 5) % 7]), bs = D(mixc2(BD[(i * 5) % 7], .16)), dk = D("#2a3038"); x.save(); x.translate(X0, Y); x.scale(s, s);
                    const wn = (a, b, w, h, n = 2) => { x.fillStyle = dk; x.fillRect(a - 3, b - 3, w + 6, h + 6); x.fillStyle = mixc("#9fb2c2", "#ffc861", lit); if (lit < .5 && nd > .1) x.fillStyle = mixc("#8fa1b1", "#26344d", nd); x.fillRect(a, b, w, h); x.fillStyle = dk; for (let k = 1; k < n; k++) x.fillRect(a + w * k / n - 1, b, 2, h); x.fillRect(a, b + h * .42, w, 2); if (lit > .1) { x.save(); x.globalCompositeOperation = "lighter"; const G = x.createRadialGradient(a + w / 2, b + h / 2, 0, a + w / 2, b + h / 2, w * 1.5); G.addColorStop(0, `rgba(255,170,60,${.34 * lit})`); G.addColorStop(1, "rgba(255,150,40,0)"); x.fillStyle = G; x.fillRect(a - w, b - h, w * 3, h * 3); x.restore(); } };
                    const seams = (p, a, b, n) => { x.save(); poly(x, p, rf); x.clip(); x.strokeStyle = rd; x.lineWidth = 2; for (let k = 0; k <= n; k++) { x.beginPath(); x.moveTo(a[0][0] + (a[1][0] - a[0][0]) * k / n, a[0][1] + (a[1][1] - a[0][1]) * k / n); x.lineTo(b[0][0] + (b[1][0] - b[0][0]) * k / n, b[0][1] + (b[1][1] - b[0][1]) * k / n); x.stroke(); } x.restore(); };
                    const door = a => { x.fillStyle = dk; x.fillRect(a, -58, 32, 58); x.fillStyle = mixc("#6b4a34", "#ffbe5c", lit * .35); x.fillRect(a + 4, -54, 24, 54); }, chim = (a, b) => { x.fillStyle = D("#8a5140"); x.fillRect(a, b, 20, 46); x.fillStyle = dk; x.fillRect(a - 3, b - 6, 26, 8); };
                    x.fillStyle = "rgba(0,0,0,.16)"; x.beginPath(); x.ellipse(0, 2, 118, 8, 0, 0, TWO); x.fill();
                    if (T === 0) { chim(38, -212); x.fillStyle = bd; poly(x, [[-84, 0], [-84, -112], [0, -196], [84, -112], [84, 0]], bd); poly(x, [[0, -214], [104, -110], [92, -100], [0, -192]], rf); poly(x, [[0, -214], [-104, -110], [-92, -100], [0, -192]], rd); wn(-62, -84, 46, 46); door(24); wn(-15, -158, 30, 30); }
                    else if (T === 1) { chim(46, -196); x.fillStyle = bd; x.fillRect(-100, -98, 200, 98); seams([[-116, -94], [116, -94], [98, -172], [-98, -172]], [[-116, -94], [116, -94]], [[-98, -172], [98, -172]], 13); x.fillStyle = dk; x.fillRect(-116, -96, 232, 5); wn(-82, -74, 44, 42); wn(44, -74, 40, 42); door(-16); }
                    else if (T === 2) { chim(-54, -222); x.fillStyle = bd; x.fillRect(-92, -150, 184, 150); x.fillStyle = bs; x.fillRect(-92, -78, 184, 5); seams([[-108, -146], [108, -146], [44, -208], [-44, -208]], [[-108, -146], [108, -146]], [[-44, -208], [44, -208]], 12); x.fillStyle = dk; x.fillRect(-108, -148, 216, 5); wn(-74, -130, 36, 36); wn(-18, -130, 36, 36); wn(38, -130, 36, 36); wn(-74, -58, 42, 38); wn(34, -58, 40, 38); door(-16); }
                    else { poly(x, [[-94, 0], [-94, -118], [94, -168], [94, 0]], bd); poly(x, [[-94, 0], [-94, -118], [-20, -138], [-20, 0]], D("#4b3a30")); poly(x, [[-110, -112], [-110, -126], [112, -186], [112, -170]], rf); wn(2, -132, 76, 58, 3); wn(2, -52, 76, 40, 3); door(-74); }
                    x.restore();
                }, mixc2 = (h, k) => { const q = RGB(h); return "#" + q.map(n => Math.round(n * (1 - k)).toString(16).padStart(2, "0")).join(""); };
                run((s, d) => {
                    const R = fit(c), H = c.height / R, sm = small(), f = (g - FROM) * 2, p = PCT(g); W = c.width / R; x.setTransform(R, 0, 0, R, 0, 0); ST = sm ? 200 : 262; if (v.end) all = Math.min(1, all + d * .9); const nd = v.end ? Math.max(ss(.55, 1, p), ss(0, 1, all) * .9) : ss(.55, 1, p), G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, ramp([[0, "#7f97c4"], [.3, "#4f9bd6"], [.62, "#5a93c4"], [.85, "#3d4a80"], [1, "#1a2347"]], v.end ? Math.max(p, all) : p)); G.addColorStop(1, ramp([[0, "#ffd9c0"], [.3, "#dff0f8"], [.62, "#ffe3b8"], [.85, "#ff9d6a"], [1, "#b8586a"]], v.end ? Math.max(p, all) : p)); x.fillStyle = G; x.fillRect(0, 0, W, H);
                    const gy = H * (sm ? .86 : .84); x.fillStyle = `rgba(255,${Math.round(244 - 90 * nd)},${Math.round(214 - 120 * nd)},.95)`; x.beginPath(); x.arc(W * (.38 + .50 * p), H * (.50 - .30 * Math.sin(Math.PI * (.12 + .80 * p))) + all * 200, sm ? 20 : 34, 0, TWO); x.fill();
                    const hill = (k, col, b, a) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 14; i += 14) { const u = (i + f * ST * k) * .0042; x.lineTo(i, b - a * (.55 * Math.sin(u) + .3 * Math.sin(u * 2.3 + 1) + .15 * Math.sin(u * 5.1))); } x.lineTo(W + 14, H); x.fill(); }; hill(.12, mixc("#a9bdd2", "#3a3f66", nd), gy - 92, 44); hill(.28, mixc("#7fa07f", "#26364a", nd), gy - 34, 26);
                    x.fillStyle = mixc("#5f8a4d", "#1b2b33", nd); x.fillRect(0, gy - 4, W, H); x.fillStyle = mixc("#b9bcc0", "#3a4152", nd); x.fillRect(0, gy + 12, W, 20); x.fillStyle = mixc("#62676e", "#20242f", nd); x.fillRect(0, gy + 32, W, H); x.fillStyle = mixc("#f1f1ec", "#7d8496", nd); for (let i = -1; i < W / 80 + 2; i++) x.fillRect(i * 80 - (f * ST) % 80, gy + 56, 40, 4);
                    const s0 = sm ? .80 : 1.08; for (let i = Math.floor(f - W / ST / 2) - 1; i <= f + W / ST / 2 + 1; i++) { const X0 = W / 2 + (i - f + .5) * ST; x.fillStyle = mixc(i % 2 ? "#3f7047" : "#57884a", "#1a2d36", nd); x.beginPath(); if (i % 3) { x.arc(X0, gy - 46 * s0, 25 * s0, 0, TWO); x.arc(X0 - 13 * s0, gy - 28 * s0, 19 * s0, 0, TWO); x.arc(X0 + 14 * s0, gy - 28 * s0, 18 * s0, 0, TWO); } else { for (let k = 0; k < 3; k++) { x.moveTo(X0, gy - (112 - k * 28) * s0); x.lineTo(X0 + (15 + k * 7) * s0, gy - (62 - k * 26) * s0); x.lineTo(X0 - (15 + k * 7) * s0, gy - (62 - k * 26) * s0); } } x.fill(); x.fillStyle = mixc("#6b4c36", "#1d2028", nd); x.fillRect(X0 - 3 * s0, gy - 12 * s0, 6 * s0, 14 * s0); }
                    for (let i = -4; i < 21; i++) { const q = i - f; if (Math.abs(q) > W / ST / 2 + 1.2) continue; const ex = i < 0 || i > 16; const near = clamp(1 - Math.abs(q), 0, 1), lit = Math.max(near, v.end ? ss(Math.abs(q) * .12, Math.abs(q) * .12 + .35, all) : (((i + 7) * 7) % 5 < 3 ? ss(.72, .95, p) * .9 : 0)), sc = s0 * (1 + .20 * ss(0, 1, near)), X0 = W / 2 + q * ST; house(i, X0, gy + 6, sc, lit, nd); if (ex) continue; x.font = `800 ${(sm ? 14 : 17) * (1 + .3 * near)}px Manrope, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; const y = gy + (sm ? 46 : 52), w = x.measureText(lab(SLOTS[i])).width + 18; x.fillStyle = near > .5 ? "#c4141b" : "rgba(255,255,255,.92)"; x.beginPath(); x.roundRect(X0 - w / 2, y - 14 * (1 + .25 * near), w, 28 * (1 + .25 * near), 5); x.fill(); x.fillStyle = near > .5 ? "#fff" : "#14161a"; x.globalAlpha = free(S.day, SLOTS[i]) ? 1 : .4; x.fillText(lab(SLOTS[i]), X0, y + 1); x.globalAlpha = 1; }
                    // дим із комина вибраного будинку
                    if (!calm()) for (let k = 0; k < 7; k++) { const u = (s * .22 + k / 7) % 1; x.fillStyle = `rgba(255,255,255,${.30 * (1 - u) * ss(0, .15, u)})`; const m = Math.round(f), T = [0, 1, 2, 3, 1, 0, 2][m % 7]; if (T === 3) break; x.beginPath(); x.arc(W / 2 + (m - f) * ST + ([48, 56, -44][T] + 16 * Math.sin(u * 5 + s)) * s0 * 1.2, gy - ([218, 202, 230][T] + u * 90) * s0 * 1.2, (6 + 16 * u) * s0, 0, TWO); x.fill(); }
                });
            },
            sync() { follow(); glide(() => { $(".big").textContent = V.c26.end ? lab(S.t) : shown(); }); },
            sent() { V.c26.end = true; }
        },
        // ---------- С27: шайби з годинами сиплються у вікно, вибрану можна натиснути або кинути
        c27: {
            html: () => win(`<canvas class="cv"></canvas><div class="ks">${RNG}</div>${X}${HF}<output class="sr" data-out="time"></output>${FB()}${THX}`),
            init() {
                const v = V.c27, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"); keys(r); let hold = null, mx = 0, my = 0, mv = 0, W = 0, H = 0, px = 0, py = 0; const B = SLOTS.map((t, i) => ({ t, x: 0, y: 0, u: 0, w: 0, r: 0, a: (i % 5 - 2) * .3, o: 0, born: .25 + ((i * 7) % 17) * .07 }));
                const at = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; c.addEventListener("pointerdown", e => { [mx, my] = at(e); mv = 0; hold = B.filter(b => Math.hypot(b.x - mx, b.y - my) < b.r).pop() || null; if (hold) c.setPointerCapture(e.pointerId); }); c.addEventListener("pointermove", e => { const [a, b] = at(e); mv += Math.hypot(a - mx, b - my); mx = a; my = b; if (!hold) c.style.cursor = B.some(q => Math.hypot(q.x - a, q.y - b) < q.r) ? "grab" : ""; }); const up = () => { if (hold && mv < 7 && free(S.day, hold.t)) setT(hold.t); hold = null; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", () => { hold = null; });
                run((s, d) => {
                    const R = fit(c); W = c.width / R; H = c.height / R; const sm = small(), r0 = sm ? Math.min(W * .072, 27) : Math.min(W * .046, H * .098), r1 = sm ? W * .185 : Math.min(W * .112, H * .235), fl = v.end ? H + 900 : H - 6; if (!v.set) { v.set = true; B.forEach((b, i) => { b.x = W * (.10 + .80 * ((i * 5) % 17) / 16); b.y = -80 - ((i * 7) % 17) * 26; b.r = r0; }); }
                    B.forEach(b => { b.r += ((b.t === S.t ? r1 : r0) - b.r) * (1 - Math.exp(-d * 9)); }); const n = 4, h = Math.min(d, .034) / n; for (let q = 0; q < n && d; q++) {
                        for (const b of B) { if (s < b.born) continue; if (b === hold) { b.u = (mx - b.x) * 14; b.w = (my - b.y) * 14; } else if (v.end && b.t === S.t) { b.u += ((W / 2 - b.x) * 60 - b.u * 14) * h; b.w += ((H * .34 - b.y) * 60 - b.w * 14) * h; } else b.w += 2300 * h; b.u = clamp(b.u, -2600, 2600); b.w = clamp(b.w, -2600, 2600); b.x += b.u * h; b.y += b.w * h; b.o += (b.u / b.r - b.o) * h * 5; b.a += b.o * h * .5; b.a += -b.a * h * 2.4;
                            if (b.x < b.r) { b.x = b.r; b.u = Math.abs(b.u) * .35; } if (b.x > W - b.r) { b.x = W - b.r; b.u = -Math.abs(b.u) * .35; } if (b.y > fl - b.r) { b.y = fl - b.r; b.w = -Math.abs(b.w) * .28; b.u *= .985; } }
                        for (let i = 0; i < 17; i++) for (let j = i + 1; j < 17; j++) { const a = B[i], b = B[j]; if (v.end && (a.t === S.t || b.t === S.t)) continue; const dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy) || 1, m = a.r + b.r + 2; if (D >= m) continue; const ma = a.r * a.r, mb = b.r * b.r, k = (m - D) / D / (ma + mb); a.x -= dx * k * mb; a.y -= dy * k * mb; b.x += dx * k * ma; b.y += dy * k * ma; const nx = dx / D, ny = dy / D, vn = (b.u - a.u) * nx + (b.w - a.w) * ny; if (vn < 0) { const J = -1.22 * vn / (ma + mb); a.u -= J * mb * nx; a.w -= J * mb * ny; b.u += J * ma * nx; b.w += J * ma * ny; } }
                    }
                    x.setTransform(R, 0, 0, R, 0, 0); x.clearRect(0, 0, W, H); for (const b of B) { if (b.y > H + 300) continue; const on = b.t === S.t, ok = free(S.day, b.t), r2 = b.r; x.save(); x.translate(b.x, b.y); x.globalAlpha = ok ? 1 : .42; x.fillStyle = "rgba(20,30,42,.22)"; x.beginPath(); x.arc(3, 6, r2, 0, TWO); x.fill(); let G = x.createLinearGradient(0, -r2, 0, r2); (on ? ["#f0474e", "#c4141b", "#7e0a0f"] : ["#fbfcfd", "#c3cad1", "#858e98"]).forEach((q, i) => G.addColorStop(i / 2, q)); x.fillStyle = G; x.beginPath(); x.arc(0, 0, r2, 0, TWO); x.fill(); G = x.createLinearGradient(0, -r2 * .8, 0, r2 * .8); (on ? ["#a30f15", "#d61c24"] : ["#aab2ba", "#e9edf0"]).forEach((q, i) => G.addColorStop(i, q)); x.fillStyle = G; x.beginPath(); x.arc(0, 0, r2 * .84, 0, TWO); x.fill(); x.rotate(b.a); x.fillStyle = on ? "#fff" : "#1b2026"; x.font = `800 ${r2 * .56}px Manrope, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(lab(b.t), 0, r2 * .04); x.restore(); }
                }); v.set = false;
            },
            sync() { const r = $("input[type=range]"); r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", lab(S.t)); },
            sent() { V.c27.end = true; }
        },
        // ---------- С28: банер на розтяжках, тканина хвилюється від вітру й мишки
        c28: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<h2 class="sr">Коли Вам передзвонити?</h2><output class="sr" data-out="time"></output>${FB(6)}${THX}`),
            init() {
                const v = V.c28, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"), T = document.createElement("canvas"), q = T.getContext("2d"); g = FROM; v.used = false; quiet(r); pull(r, dx => dx / (small() ? 46 : 96)); nudge(1.5); let key = "", old = "", cur = "", k = 1, mx = -9, bump = 0, lx = 0; $(".cs-win").addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; bump = Math.min(1, bump + Math.abs(e.clientX - lx) / 500); lx = e.clientX; });
                run((s, d) => {
                    const R = fit(c), W = c.width, H = c.height, sm = small(), bw = W * (sm ? .90 : .84), bh = H * (sm ? .64 : .76), x0 = (W - bw) / 2, y0 = H * (sm ? .17 : .12), t = v.end ? "ok" : shown(), ent = calm() ? 1 : ss(.1, 1.1, s); bump *= Math.exp(-d * 1.4); if (t !== cur) { old = cur; cur = t; k = old ? 0 : 1; key = ""; } if (k < 1 || key !== W + "x" + H) {
                        k = Math.min(1, k + (calm() ? 1 : d * 4.5)); key = W + "x" + H; if (T.width !== Math.round(bw) || T.height !== Math.round(bh)) { T.width = Math.round(bw); T.height = Math.round(bh); } const w = T.width, h = T.height; q.fillStyle = "#c8161d"; q.fillRect(0, 0, w, h); q.fillStyle = "#fff"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillRect(0, h * .055, w, 3 * R); q.fillRect(0, h * .945 - 3 * R, w, 3 * R); const e = ss(0, 1, k);
                        const put = (z, dy) => { if (!z) return; if (z === "ok") { const L = sm ? ["Дякуємо!", "Передзвонимо", S.day.when.split(",")[0], `${about(S.t)} ${lab(S.t)}`] : ["Дякуємо! Передзвонимо", when().replace("\u00a0", " ")]; q.font = "800 100px Manrope, sans-serif"; const fs = Math.min(100 * w * .86 / Math.max(...L.map(l => q.measureText(l).width)), h * .24); q.font = `800 ${fs}px Manrope, sans-serif`; L.forEach((l, i) => q.fillText(l, w / 2, h * .5 + dy + (i - (L.length - 1) / 2) * fs * 1.14)); } else { q.font = `700 ${h * (sm ? .075 : .088)}px Manrope, sans-serif`; q.fillText("Коли Вам передзвонити?", w / 2, h * .175 + (z === cur && old !== "ok" ? 0 : dy)); q.font = `800 ${Math.min(h * .70, w * .335)}px Manrope, sans-serif`; q.fillText(z, w / 2, h * .575 + dy); } };
                        q.save(); q.beginPath(); q.rect(0, h * .055 + 3 * R, w, h * .89 - 6 * R); q.clip(); if (k < 1 && old) { if (old !== "ok" && cur !== "ok") { q.fillRect(0, 0, 0, 0); } put(old, -h * e); } put(cur, old ? h * (1 - e) : 0); q.restore();
                    }
                    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); const A = bh * (calm() ? .02 : .028 + .05 * bump), hang = (1 - ent) * -H * 1.2, F = u => { const w = Math.sin(u * 7.2 - s * 2.3) * .62 + Math.sin(u * 13.7 - s * 3.7 + 1) * .30 + Math.sin(u * 23 - s * 5.1) * .10; return w * A * (.45 + .55 * Math.sin(Math.PI * u)) + bump * bh * .10 * Math.exp(-((u - mx) ** 2) / .012) * Math.sin(s * 9); };
                    // розтяжки
                    x.strokeStyle = "#cfd5da"; x.lineWidth = 2.5 * R; const P = [[0, 0], [1, 0], [0, 1], [1, 1]]; P.forEach(([a, b]) => { const X0 = x0 + bw * a, Y0 = y0 + hang + bh * b; x.beginPath(); x.moveTo(X0 + (a ? -12 : 12) * R, Y0 + (b ? -12 : 12) * R + F(a) * (b ? .9 : .3)); x.lineTo(a ? W + 20 : -20, Y0 + (b ? 1 : -1) * H * .16); x.stroke(); });
                    const st = Math.max(2, Math.round(2 * R)), w = T.width, sag = u => bh * .035 * Math.sin(Math.PI * u); for (let i = 0; i < w; i += st) { const u = i / w, f = F(u), sl = (F(u + .004) - f) / .004 / bh, ya = y0 + hang + sag(u) + f * .3, yb = y0 + hang + bh + sag(u) * .7 + f * .95; x.drawImage(T, i, 0, st, T.height, x0 + i, ya, st + .7, yb - ya); const l = clamp(-sl * 1.05, -1, 1); x.fillStyle = l > 0 ? `rgba(255,235,225,${l * .34})` : `rgba(30,0,6,${-l * .52})`; x.fillRect(x0 + i, ya, st + .7, yb - ya); }
                    P.forEach(([a, b]) => { const X0 = x0 + bw * a + (a ? -14 : 14) * R, Y0 = y0 + hang + bh * b + (b ? -14 : 14) * R + F(a) * (b ? .9 : .3); x.fillStyle = "#e6eaed"; x.beginPath(); x.arc(X0, Y0, 8 * R, 0, TWO); x.fill(); x.fillStyle = "#33393f"; x.beginPath(); x.arc(X0, Y0, 3.6 * R, 0, TWO); x.fill(); });
                });
            },
            sync() { follow(); if (!V.c28.end) glide(() => { }); },
            sent() { V.c28.end = true; }
        },
        // ---------- С29: вантажівка везе листи від заводу до Вашого дому
        c29: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<div class="tp">${HF}<output class="big fd" style="--i:2"></output></div>${FB()}${THX}`),
            init() {
                const v = V.c29, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"); g = FROM; v.used = false; quiet(r); let KM = 330, pg = null, vel = 0, lit = 0; pull(r, dx => dx / (KM * .62)); nudge(1.3);
                run((s, d) => {
                    const R = fit(c), W = c.width / R, H = c.height / R, sm = small(), p = PCT(g), u = g - FROM; x.setTransform(R, 0, 0, R, 0, 0); KM = sm ? 230 : 340; const z = sm ? .62 : 1, gy = H * (sm ? .80 : .80), tx = W * ((sm ? .30 : .24) + (sm ? -.08 : .26) * p), cam = u * KM - tx, sx = w => w - cam; if (pg == null) pg = g; const V0 = d ? (g - pg) / d : 0; pg = g; vel += (V0 - vel) * (1 - Math.exp(-d * 6)); if (v.end && g > LAST - .3) lit = Math.min(1, lit + d * 1.4);
                    x.fillStyle = "#f2f4f5"; x.fillRect(0, 0, W, H); x.fillStyle = "#e01d25"; x.beginPath(); x.arc(W * (sm ? .74 : .72), gy - (sm ? 150 : 230) + 60 * p, sm ? 62 : 120, 0, TWO); x.fill();
                    const hill = (k, col, b, a, m) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, gy); for (let i = 0; i <= W + 10; i += 10) { const q = (i + cam * k) * .0052 * m; x.lineTo(i, gy - b - a * (.6 * Math.sin(q) + .3 * Math.sin(q * 2.1 + 2) + .12 * Math.sin(q * 5.7))); } x.lineTo(W + 10, gy); x.fill(); }; hill(.10, "#d3d9de", 84 * z, 46 * z, 1); hill(.24, "#b4bdc5", 40 * z, 28 * z, 1.4);
                    const tree = (X0, h, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k < 3; k++) { x.moveTo(X0, gy - h * (1 - k * .24)); x.lineTo(X0 + h * (.14 + k * .06), gy - h * (.52 - k * .20)); x.lineTo(X0 - h * (.14 + k * .06), gy - h * (.52 - k * .20)); } x.fill(); x.fillRect(X0 - 2, gy - 12, 4, 12); }; for (let i = Math.floor(cam * .55 / 86) - 1; i < (cam * .55 + W) / 86 + 1; i++) tree(i * 86 - cam * .55 + 24 * Math.sin(i * 9.7), (58 + 34 * Math.abs(Math.sin(i * 3.3))) * z, "#7f8a94");
                    // завод на початку дороги
                    const fx = sx(-190 * z); if (fx > -420) { x.save(); x.translate(fx, gy); x.scale(z, z); x.fillStyle = "#2b3138"; x.fillRect(-330, -150, 420, 150); for (let i = 0; i < 4; i++) poly(x, [[-330 + i * 105, -150], [-330 + i * 105, -206], [-225 + i * 105, -150]], "#1d2227"); x.fillStyle = "#3b434b"; for (let i = 0; i < 20; i++) x.fillRect(-330 + i * 21, -150, 4, 150); x.fillStyle = "#e01d25"; x.fillRect(-300, -128, 300, 42); x.fillStyle = "#fff"; x.font = "800 27px Manrope, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ПрофМетДах", -150, -106); x.fillStyle = "#14181c"; x.fillRect(-40, -78, 100, 78); x.restore(); }
                    // дім у кінці
                    const hx = sx(8 * KM + (sm ? 200 : 350)); if (hx < W + 260) { x.save(); x.translate(hx, gy); x.scale(z, z); x.fillStyle = "#fff"; x.fillRect(-104, -104, 208, 104); x.strokeStyle = "#2b3138"; x.lineWidth = 4; x.strokeRect(-104, -104, 208, 104); x.fillStyle = "#2b3138"; x.fillRect(48, -196, 24, 60); poly(x, [[-128, -100], [128, -100], [104, -180], [-104, -180]], "#e01d25"); x.strokeStyle = "#a30f15"; x.lineWidth = 2.5; for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo(-128 + i * 256 / 14, -100); x.lineTo(-104 + i * 208 / 14, -180); x.stroke(); } const wl = mixc("#c9d2d9", "#ffc552", lit); [[-82, 46], [34, 46]].forEach(q => { x.fillStyle = "#2b3138"; x.fillRect(q[0] - 4, -80, q[1] + 8, 50); x.fillStyle = wl; x.fillRect(q[0], -76, q[1], 42); x.fillStyle = "#2b3138"; x.fillRect(q[0] + q[1] / 2 - 1.5, -76, 3, 42); }); x.fillStyle = "#2b3138"; x.fillRect(-18, -66, 36, 66); x.restore(); }
                    x.fillStyle = "#2b3138"; x.fillRect(0, gy, W, H - gy); x.fillStyle = "#f2f4f5"; for (let i = Math.floor(cam / 70) - 1; i < (cam + W) / 70 + 1; i++) x.fillRect(i * 70 - cam, gy + (sm ? 26 : 40), 36, 4);
                    // стовпчики з годинами
                    for (let i = 0; i < 17; i++) { const X0 = sx(i * KM / 2 + (sm ? 148 : 236)); if (X0 < -60 || X0 > W + 60) continue; const big = i % 2, t = lab(SLOTS[i]); x.fillStyle = "#14181c"; x.fillRect(X0 - 2, gy - (big ? 74 : 34) * z, 4, (big ? 74 : 34) * z); if (big) { const w = (sm ? 54 : 76), h = sm ? 26 : 34; x.fillStyle = Math.abs(i - u * 2) < .5 ? "#e01d25" : "#fff"; x.strokeStyle = "#14181c"; x.lineWidth = 3; x.beginPath(); x.roundRect(X0 - w / 2, gy - 74 * z - h, w, h, 4); x.fill(); x.stroke(); x.fillStyle = Math.abs(i - u * 2) < .5 ? "#fff" : "#14181c"; x.font = `800 ${sm ? 15 : 20}px Manrope, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, X0, gy - 74 * z - h / 2 + 1); } }
                    // вантажівка
                    const j = calm() ? 0 : Math.min(1, Math.abs(vel) * .8) * 1.6 * Math.sin(s * 31), tilt = clamp(-vel * .012, -.035, .035), a = u * KM / (21 * z); x.save(); x.translate(tx, gy + (sm ? 12 : 18)); x.scale(z * 1.18, z * 1.18); if (vel < -.4) { /* назад */ } x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(0, 1, 150, 6, 0, 0, TWO); x.fill(); x.save(); x.translate(0, -26 + j); x.rotate(tilt);
                    x.fillStyle = "#14181c"; x.fillRect(-150, -12, 268, 13); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? "#59636d" : "#3e4750"; x.fillRect(-146, -20 - i * 6, 178, 5); } x.fillStyle = "#e01d25"; x.fillRect(-112, -75, 9, 64); x.fillRect(-18, -75, 9, 64); x.fillStyle = "#14181c"; x.fillRect(34, -84, 6, 74); x.fillStyle = "#e01d25"; x.beginPath(); x.roundRect(46, -92, 76, 92, [10, 20, 6, 4]); x.fill(); x.fillStyle = "#14181c"; x.beginPath(); x.roundRect(72, -80, 44, 36, [4, 13, 2, 2]); x.fill(); x.fillStyle = "#7d8993"; poly(x, [[80, -80], [92, -80], [78, -44], [72, -44], [72, -58]], "#59636d"); x.fillStyle = "#a30f15"; x.fillRect(46, -34, 76, 4); x.fillStyle = "#fff"; x.fillRect(114, -24, 10, 11); x.fillStyle = "#14181c"; x.fillRect(112, -8, 16, 9); x.fillStyle = "#fff"; x.font = "800 14px Manrope, sans-serif"; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.restore();
                    for (const wx of [-108, -62, 86]) { x.save(); x.translate(wx, -21); x.fillStyle = "#0c0e10"; x.beginPath(); x.arc(0, 0, 21, 0, TWO); x.fill(); x.fillStyle = "#cbd2d8"; x.beginPath(); x.arc(0, 0, 11, 0, TWO); x.fill(); x.rotate(a); x.fillStyle = "#3e4750"; for (let i = 0; i < 5; i++) { x.rotate(TWO / 5); x.beginPath(); x.arc(0, -6.6, 2.2, 0, TWO); x.fill(); } x.restore(); } x.restore();
                    if (!calm() && Math.abs(vel) > .5) { x.fillStyle = "rgba(180,189,197,.55)"; for (let i = 0; i < 5; i++) { const q = (s * 1.7 + i / 5) % 1; x.beginPath(); x.arc(tx - (vel > 0 ? 1 : -1) * (165 + q * 70) * z, gy + 8 - q * 22, (4 + q * 11) * z, 0, TWO); x.fill(); } }
                });
            },
            sync() { follow(); glide(() => { $(".big").textContent = V.c29.end ? lab(S.t) : shown(); }); },
            sent() { V.c29.end = true; glide.at = LAST; V.c29.sync(); }
        },
        // ---------- С30: чотири дні — чотири панелі, вибрана розкривається
        c30: {
            html: () => win(`<div class="ps">${days.map((d, i) => `<div class="p" style="--i:${i};background-image:url(images/callback/cards/${[6, 2, 0, 3][i]}.webp)"><button type="button" class="cv_" data-day="${i}"><b>${d.name}</b></button><div class="in"><h3>${d.name}</h3><div class="hr">${hourB(SLOTS)}</div></div></div>`).join("")}</div>${X}<div class="fb"><h2>Коли Вам передзвонити?</h2><label>${TEL}</label>${send()}${ERR}</div>${THX}`),
            init() { }, sync() { $$(".p").forEach((p, i) => { const on = days[i] === S.day; p.classList.toggle("op", on); p.querySelector(".in").inert = !on; }); }
        },
        // ---------- С31: будинок із друкарських крапок, година вибита червоним
        c31: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><output class="sr" data-out="time"></output>${FB()}${THX}`),
            init() {
                const v = V.c31, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"); g = FROM; v.used = false; quiet(r); pull(r, dx => dx / (small() ? 46 : 110)); nudge(1.5); let mx = -999, my = 0, key = "", G = null, N = 0, M = 0, C = 9, L = [], MA = null, MB = null, tx = "", at = 0; $(".cs-win").addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }); r.addEventListener("pointerleave", () => { mx = -999; });
                const im = [pic("images/hero/house-day.webp"), pic("images/products/banner.jpg")], t = document.createElement("canvas"), q = t.getContext("2d", { willReadFrequently: true }), lum = () => { const D = q.getImageData(0, 0, N, M).data, o = new Float32Array(N * M); for (let i = 0; i < o.length; i++) o[i] = (D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11) / 255; return o; }, mask = z => { q.fillStyle = "#000"; q.fillRect(0, 0, N, M); q.fillStyle = "#fff"; q.textAlign = "center"; q.textBaseline = "middle"; if (z === "ok") { q.strokeStyle = "#fff"; q.lineWidth = N * .035; q.lineCap = q.lineJoin = "round"; q.beginPath(); q.moveTo(N * .42, M * .40); q.lineTo(N * .48, M * .54); q.lineTo(N * .60, M * .25); q.stroke(); } else { q.font = `800 ${Math.min(N * .30, M * .50)}px Manrope, sans-serif`; q.fillText(z, N / 2, M * (small() ? .60 : .56)); } return lum(); };
                run((s, d) => {
                    if (!im.every(ready)) return; const R = fit(c), W = c.width / R, H = c.height / R; C = small() ? 6.2 : 8.6; if (key !== W + "x" + H) { key = W + "x" + H; N = Math.ceil(W / C); M = Math.ceil(H / C); t.width = N; t.height = M; L = im.map(m => { const k = Math.max(N / m.naturalWidth, M / m.naturalHeight), w = m.naturalWidth * k, h = m.naturalHeight * k; q.drawImage(m, (N - w) * (small() ? .4 : .5), (M - h) * .35, w, h); return lum(); }); tx = ""; MA = null; } const z = v.end ? "ok" : shown(); if (z !== tx) { MA = MB || new Float32Array(N * M); MB = mask(z); if (!tx) MA = new Float32Array(N * M); tx = z; at = s; }
                    x.setTransform(R, 0, 0, R, 0, 0); x.fillStyle = "#f3f5f6"; x.fillRect(0, 0, W, H); const p = PCT(g), e = ss(.25, 1, p) * .6, K = new Path2D(), D = new Path2D(), ent = calm() ? 9 : s; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const o = j * N + i, X0 = (i + (j % 2 ? .75 : .25)) * C, Y0 = (j + .5) * C, tt = clamp((s - at) * 2.6 - i / N * .9, 0, 1), m = MA[o] + (MB[o] - MA[o]) * tt, l = L[0][o] * (1 - e) + L[1][o] * e, h = Math.hypot(X0 - mx, Y0 - my), w = h < 110 ? (1 - h / 110) ** 2 : 0, in_ = ss(0, .5, ent * 1.3 - Math.hypot(i / N - .5, j / M - .5) * 1.1); let a = Math.sqrt(1 - Math.pow(l, .75)) * .74 * C; if (m > .5) { a = C * (.40 + .24 * (1 - l) + .10 * Math.sin(s * 3 + i * .35 + j * .2)); } a = a * in_ * (1 + w * .75); if (a < .45) continue; const T = m > .5 ? K : D; T.moveTo(X0 + a, Y0); T.arc(X0, Y0, a, 0, TWO); }
                    x.fillStyle = "#1b2026"; x.fill(D); x.fillStyle = "#dc1a22"; x.fill(K);
                });
            },
            sync() { follow(); glide(() => { }); },
            sent() { V.c31.end = true; }
        },
        // ---------- С32: рельєф із ліній, час піднімається над полем
        c32: {
            html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<h2 class="fd" style="--i:1">Коли Вам передзвонити?</h2><output class="sr" data-out="time"></output>${FB()}${THX}`),
            init() {
                const v = V.c32, c = $(".cv"), x = c.getContext("2d"), r = $("input[type=range]"); g = FROM; v.used = false; quiet(r); pull(r, dx => dx / (small() ? 46 : 120)); nudge(1.5); const N = 340, t = document.createElement("canvas"), q = t.getContext("2d", { willReadFrequently: true }); let M = 60, A = null, B = null, cur = "", key = "", mx = -9, my = 0; $(".cs-win").addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height; });
                const mk = (z, W, H) => { t.width = N; t.height = M; q.fillStyle = "#000"; q.fillRect(0, 0, N, M); q.save(); q.scale(N / W, M / H); q.fillStyle = q.strokeStyle = "#fff"; q.textAlign = "center"; q.textBaseline = "middle"; if (z === "ok") { q.lineWidth = Math.min(W, H) * .075; q.lineCap = q.lineJoin = "round"; q.beginPath(); q.moveTo(W / 2 - H * .15, H * .46); q.lineTo(W / 2 - H * .03, H * .58); q.lineTo(W / 2 + H * .18, H * .32); q.stroke(); } else { q.font = `800 ${Math.min(W * .32, H * .52)}px Manrope, sans-serif`; q.fillText(z, W / 2, H * .55); } q.restore(); const D = q.getImageData(0, 0, N, M).data, o = new Float32Array(N * M); for (let i = 0; i < o.length; i++) o[i] = D[i * 4] / 255; for (let k = 0; k < 2; k++) for (let j = 0; j < M; j++) { let p = o[j * N]; for (let i = 1; i < N - 1; i++) { const u = o[j * N + i]; o[j * N + i] = (p + u * 2 + o[j * N + i + 1]) / 4; p = u; } } return o; };
                run((s, d) => {
                    const R = fit(c), W = c.width / R, H = c.height / R, sm = small(), z = v.end ? "ok" : shown(); M = sm ? 58 : 64; if (key !== W + "x" + H) { key = W + "x" + H; cur = ""; A = new Float32Array(N * M); } if (z !== cur) { cur = z; B = mk(z, W, H); } const k = calm() ? 1 : 1 - Math.exp(-d * 6), ent = calm() ? 1 : ss(.2, 1.8, s); for (let i = 0; i < A.length; i++) A[i] += (B[i] - A[i]) * k;
                    x.setTransform(R, 0, 0, R, 0, 0); x.fillStyle = "#15181c"; x.fillRect(0, 0, W, H); const st = H * .97 / M, up = st * (sm ? 2.0 : 2.2); x.lineJoin = "round"; for (let j = 0; j < M; j++) { const y = H * .045 + j * st, P = new Path2D(), Q = []; let red = null; for (let i = 0; i < N; i++) { const u = i / (N - 1), m = A[j * N + i], n = Math.sin(u * 9 + j * .33 + s * .8) * Math.sin(u * 4.3 - j * .21 - s * .5), hv = Math.exp(-((u - mx) ** 2 * (W / H) ** 2 + (j / M - my) ** 2) / .012), Y = y - (m * up * ent + (n * .5 + .5) * st * .55 + hv * st * 2.4), X0 = u * W; i ? P.lineTo(X0, Y) : P.moveTo(X0, Y); Q.push(Y); }
                        const F = new Path2D(P); F.lineTo(W, y + st * 1.5); F.lineTo(0, y + st * 1.5); F.closePath(); x.fillStyle = "#15181c"; x.fill(F); x.strokeStyle = "rgba(226,232,238,.34)"; x.lineWidth = 1.1; x.stroke(P); x.strokeStyle = "#ff3b43"; x.lineWidth = sm ? 2.6 : 4.2; x.beginPath(); let on = false; for (let i = 0; i < N; i++) { if (A[j * N + i] > .45) { on ? x.lineTo(i / (N - 1) * W, Q[i]) : x.moveTo(i / (N - 1) * W, Q[i]); on = true; } else on = false; } x.stroke(); }
                });
            },
            sync() { follow(); glide(() => { }); },
            sent() { V.c32.end = true; }
        },
        // ---------- С33: відривний календар
        c33: {
            pg(i) { const b = new Date(), D = new Date(b.getFullYear(), b.getMonth(), b.getDate() + days[i].n), W = ["неділя", "понеділок", "вівторок", "середа", "четвер", "пʼятниця", "субота"]; return `<div class="pg" data-i="${i}"><small>${MON[D.getMonth()]}</small><b>${D.getDate()}</b><span>${days[i].n < 2 ? days[i].name.toLowerCase() + ", " : ""}${W[D.getDay()]}</span></div>`; },
            html: () => win(`${X}<div class="cl"><i class="br"></i><div class="sk"></div><button type="button" class="tr" aria-label="Наступний день"></button></div><div class="tx">${H2}<div class="days fd" style="--i:3">${dayB()}</div><div class="hr fd" style="--i:4">${hourB(SLOTS)}</div><label class="fd" style="--i:5">${TEL}</label><div class="fd" style="--i:6">${send()}</div>${ERR}</div>${THX}`),
            init() { const v = V.c33; v.at = -1; $(".tr").addEventListener("click", () => { const k = (days.indexOf(S.day) + 1) % 4; $(`.days [data-day="${k}"]`).click(); }); },
            sync() { const v = V.c33, k = days.indexOf(S.day), s = $(".sk"); if (v.at === k) return; const old = s.querySelector(".pg:not(.off)"), t = document.createElement("template"); t.innerHTML = v.pg(k); const n = t.content.firstElementChild; if (!old || calm()) { s.replaceChildren(n); v.at = k; return; } const fwd = k > v.at || k === 0 && v.at === 3; v.at = k; const fall = [{ transform: "none", offset: 0 }, { transform: "perspective(900px) rotateX(38deg) translateY(-6px)", offset: .28 }, { transform: "perspective(900px) translate(60px, 60px) rotateX(20deg) rotate(9deg)", offset: .5 }, { transform: "perspective(900px) translate(190px, 900px) rotateX(10deg) rotate(38deg)" }]; if (fwd) { old.classList.add("off"); s.prepend(n); old.animate(fall, { duration: 900, easing: "cubic-bezier(.4,.05,.8,.6)" }).onfinish = () => old.remove(); } else { s.append(n); n.animate(fall.slice().reverse().map((f, i) => ({ transform: f.transform, offset: [0, .5, .74, 1][i] })), { duration: 700, easing: "cubic-bezier(.2,.6,.3,1)" }).onfinish = () => old.remove(); } },
            sent() { const s = $(".sk"), o = s.querySelector(".pg"), d = document.createElement("div"); d.className = "pg ok"; d.innerHTML = `<b>Дякуємо!</b><span>Передзвонимо ${when()}</span>`; s.prepend(d); if (o) { o.classList.add("off"); o.animate([{ transform: "none" }, { transform: "perspective(900px) rotateX(38deg)", offset: .28 }, { transform: "perspective(900px) translate(190px, 900px) rotate(38deg)" }], { duration: calm() ? 1 : 950, easing: "cubic-bezier(.4,.05,.8,.6)", fill: "forwards" }).onfinish = () => o.remove(); } }
        },
        // ---------- С34: будівельний рівень, бульбашка показує годину
        c34: {
            html: () => win(`<div class="lv"><div class="rb"></div>${X}${HF}<div class="vl"><div class="tk_">${SLOTS.map((t, i) => `<i style="--i:${i}"${i % 2 ? "" : ' class="s"'}></i>${i % 2 ? `<b style="--i:${i}">${t}</b>` : ""}`).join("")}</div><div class="bb"></div><div class="gl_"></div>${RNG}</div><output class="big"></output>${FB(4)}${THX}</div>`),
            init() {
                const v = V.c34, r = $("input[type=range]"); g = FROM; v.used = false; quiet(r); pull(r, dx => dx / ($(".vl").clientWidth * .90 / 8)); nudge(2); let x = 0, w = 0, a = 0, b = 0; run((s, d) => { const T = v.end ? .5 : PCT(g), h = Math.max(d, .001), n = 3; for (let i = 0; i < n; i++) { w += ((T - x) * 60 - w * 5.2) * h / n; x += w * h / n; const Z = v.end ? 0 : (T - .5) * -3.8; b += ((Z - a) * 46 - b * 6.5) * h / n; a += b * h / n; } if (calm()) { x = T; a = 0; } const L = $(".lv"); L.style.setProperty("--x", clamp(x, -.02, 1.02).toFixed(4)); L.style.setProperty("--a", a.toFixed(3) + "deg"); L.style.setProperty("--q", clamp(1 + Math.abs(w) * .22, 1, 1.45).toFixed(3)); });
            },
            sync() { follow(14, 6); glide(() => { $(".big").textContent = V.c34.end ? lab(S.t) : shown(); }); },
            sent() { V.c34.end = true; }
        },
        // ---------- С35: дверний дзвінок: натиснули — і двері відчинились
        c35: {
            html: () => win(`<div class="wl"></div><div class="lt"></div><div class="dr"><div class="rm_"></div><div class="lf"><i></i><i></i><i></i><u></u></div></div>${X}<div class="tx">${H2}<div class="pl"><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button><output data-out="time"></output><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button></div><div class="days">${dayB()}</div><label>${TEL}</label>${ERR}<button type="submit" class="cs-send"><i>${PHONE}</i><span>Чекаю на дзвінок</span></button></div>${THX}`),
            init() { const p = $(".pl output"); let a = 0, x = 0; drag(p, (e, f) => { if (!f) { a += (e.clientX - x) / 34; while (Math.abs(a) >= 1) { setT(S.t + Math.sign(a) * .5); a -= Math.sign(a); } } x = e.clientX; }, () => { a = 0; }); let q = 0; $(".pl").addEventListener("wheel", e => { e.preventDefault(); const n = performance.now(); if (n - q > 90) { q = n; setT(S.t + Math.sign(e.deltaY) * .5); } }, { passive: false }); }
        }
    });

    // ---------- С36: те саме, що С19, але у вікні; С37: теперішнє вікно сайту, зроблене з профнастилу
    V.c36 = Object.create(V.c19);
    V.c37 = Object.assign(Object.create(V.c19), {
        look: { base: "#cd1a22", on: "#2b323a", big: false },
        html: () => win(`<canvas class="cv" aria-hidden="true"></canvas>${RNG}${X}<div class="co"><p class="fd" style="--i:1">Залиште заявку, і ми зателефонуємо Вам.</p><h2 class="fd" style="--i:2">Хочете, передзвонимо Вам точно в:</h2><div class="rw fd" style="--i:3"><div class="pl"><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button><output data-out="time"></output><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button></div><div class="days">${dayB()}</div></div><div class="ln2 fd" style="--i:4"><label>${TEL}</label>${send()}</div>${ERR}</div><div class="hs fd" style="--i:5" aria-hidden="true">${HOURS.filter(t => t % 1 === 0).map(t => `<span style="--k:${(t - FROM) * 2}">${t}</span>`).join("")}</div>${THX}`)
    });

    // ---------- спільна робота
    function sync() {
        const o = { time: lab(S.t), when: `Передзвонимо ${when()}`, day: S.day.n < 2 ? S.day.name : S.day.when.replace(/^у /, "").replace(/^./, m => m.toUpperCase()) };
        $$("[data-out]").forEach(e => { e.textContent = o[e.dataset.out]; });
        $$("[data-day]").forEach(b => { const on = days[b.dataset.day] === S.day; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        $$("[data-time]").forEach(b => { const on = +b.dataset.time === S.t; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.disabled = !free(S.day, +b.dataset.time); });
        $$("[data-step]").forEach(b => { const t = S.t + +b.dataset.step; b.disabled = t < FROM || t > LAST || !free(S.day, t); });
        if (V[kind].sync) V[kind].sync();
    }
    function setT(t) { t = clamp(Math.round(t * 2) / 2, FROM, LAST); while (!free(S.day, t) && t < LAST) t += .5; if (t !== S.t) { S.t = t; sync(); } }
    const err = t => { $(".cs-err").textContent = t; };
    function phone(v) { let d = v.replace(/\D/g, ""); if (d.startsWith("380")) d = d.slice(2); d = d.slice(0, 10); S.tel = d; const i = $(".cs-tel"); i.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(" "); if (d.length === 10) err(""); }
    function submit(e) { e.preventDefault(); if (S.tel.length !== 10 || S.tel[0] !== "0") { err("Впишіть 10 цифр, наприклад 067 000 00 00"); if (!(kind === "c7" && small())) $(".cs-tel").focus({ preventScroll: true }); return; } done(); }
    // Тут підключається справжня відправка. У демці номер нікуди не йде.
    function done() { $$(".cs-thx p").forEach(p => { p.textContent = `Дякуємо! Передзвонимо ${when()}`; }); if (V[kind].sent) V[kind].sent(); root.classList.add("sent"); }
    function open(k = kind) {
        last = document.activeElement; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(loop); if (root) root.remove();
        kind = k; days = nearest(); S = { day: days[0], t: 10, tel: "" }; if (!free(S.day, S.t)) S.t = SLOTS.find(t => free(S.day, t)); Object.values(V).forEach(v => { v.first = true; v.w = ""; v.end = false; }); glide.at = null; glide.p = 0;
        const t = document.createElement("template"); t.innerHTML = `<div class="cs ${k}">${V[k].html()}</div>`; root = t.content.firstElementChild; document.body.append(root);
        $("form").addEventListener("submit", submit); $(".cs-x").addEventListener("click", close); root.addEventListener("pointerdown", e => { if (e.target === root) close(); });
        root.addEventListener("click", e => { const b = e.target.closest("[data-day], [data-time], [data-step]"); if (!b || !b.type) return; if (b.dataset.day) { S.day = days[b.dataset.day]; if (!free(S.day, S.t)) S.t = SLOTS.find(x => free(S.day, x)); sync(); } else setT(b.dataset.time ? +b.dataset.time : S.t + +b.dataset.step); });
        $(".cs-tel").addEventListener("input", e => phone(e.target.value));
        const c = document.getElementById("floatingCall"); if (c) { const a = c.getBoundingClientRect(), z = root.getBoundingClientRect(); root.style.setProperty("--gx", a.left + a.width / 2 - z.left - z.width / 2 + "px"); root.style.setProperty("--gy", a.top + a.height / 2 - z.top - z.height / 2 + "px"); }
        if (V[k].init) V[k].init(); sync(); root.getBoundingClientRect(); root.classList.add("on"); document.body.style.overflow = "hidden"; $(".cs-win").focus({ preventScroll: true });
    }
    function close() { if (!root || !root.classList.contains("on")) return; timers.forEach(clearTimeout); timers = []; root.classList.remove("on", "sent"); document.body.style.overflow = ""; cancelAnimationFrame(loop); const r = root; setTimeout(() => { if (r === root && !r.classList.contains("on")) { r.remove(); root = null; } }, 700); if (last && last.focus) last.focus({ preventScroll: true }); }
    addEventListener("keydown", e => {
        if (!root || !root.classList.contains("on")) return; if (e.key === "Escape") return close(); if (e.key !== "Tab") return;
        const f = $$("button, input, a, [tabindex='0']").filter(x => !x.disabled && x.offsetParent), a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === $(".cs-win"))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", () => { if (root && root.classList.contains("on")) sync(); });
    window.callbackStyle = { open, close, sent() { if (root) done(); }, get isOpen() { return !!root && root.classList.contains("on"); } };
})();
