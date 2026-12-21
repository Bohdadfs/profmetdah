// =========================================
// ЩЕ ЕФЕКТИ (демо, набір 3)
// =========================================
(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- 1. лоадер «прокатний стан» (показуємо одразу)
    if (!reduce) {
        const mill = document.createElement("div");
        mill.className = "fx-mill";
        mill.innerHTML = `
            <svg viewBox="0 0 640 120">
                <defs><linearGradient id="fxMillG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#eef0f2"/><stop offset=".5" stop-color="#9aa1a9"/><stop offset="1" stop-color="#5d636b"/>
                </linearGradient></defs>
                <path class="fx-mill-sheet" fill="url(#fxMillG)"/>
                <g class="fx-mill-rolls">
                    <circle cx="320" cy="34" r="24" fill="#2a2d33" stroke="#444" stroke-width="2"/>
                    <circle cx="320" cy="92" r="24" fill="#2a2d33" stroke="#444" stroke-width="2"/>
                    <line class="r1" x1="300" y1="34" x2="340" y2="34" stroke="#d71920" stroke-width="3"/>
                    <line class="r2" x1="300" y1="92" x2="340" y2="92" stroke="#d71920" stroke-width="3"/>
                </g>
            </svg>
            <img src="images/logo-light.png" alt="">`;
        const mount = () => document.body.prepend(mill);
        if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
        const path = mill.querySelector(".fx-mill-sheet");
        const r1 = mill.querySelector(".r1"), r2 = mill.querySelector(".r2");
        const P = 40, RIB = 22, BASE = 72, TH = 6;
        const trap = x => {
            const f = ((x % P) + P) % P / P;
            return f < .3 ? 0 : f < .4 ? (f - .3) / .1 : f < .65 ? 1 : f < .75 ? 1 - (f - .65) / .1 : 0;
        };
        const t0 = performance.now(), DUR = 2300;
        const frame = now => {
            const t = Math.max(0, now - t0) / DUR;
            const shift = (now - t0) * 0.16;
            const top = [], bot = [];
            for (let x = 0; x <= 640; x += 2) {
                // правіше від валів лист уже профільований (рух зліва направо)
                const k = Math.min(1, Math.max(0, (x - 320) / 40));
                const h = RIB * trap(x - shift) * k;
                top.push(`${x},${BASE - h}`); bot.push(`${x},${BASE - h + TH}`);
            }
            path.setAttribute("d", `M${top.join(" L")} L${bot.reverse().join(" L")} Z`);
            const a = (now - t0) / 90;
            r1.setAttribute("transform", `rotate(${a * 57} 320 34)`);
            r2.setAttribute("transform", `rotate(${-a * 57} 320 92)`);
            if (t > 0.55) mill.classList.add("fx-logo");
            if (t < 1) requestAnimationFrame(frame);
            else { mill.classList.add("fx-done"); setTimeout(() => mill.remove(), 700); }
        };
        requestAnimationFrame(frame);
    }

    document.addEventListener("DOMContentLoaded", () => {
        const io = (els, cb, th = 0.3) => {
            const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cb(e.target); o.unobserve(e.target); } }), { threshold: th });
            els.forEach(el => o.observe(el));
        };

        // ---------- 2. морфінг профілю
        const heading = document.querySelector(".products .section-heading");
        if (heading) {
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("class", "fx-morph");
            svg.setAttribute("viewBox", "0 0 300 54");
            svg.innerHTML = '<path fill="none" stroke="#17191e" stroke-width="2.4" stroke-linejoin="round"/>';
            const cap = document.createElement("span");
            cap.className = "fx-morph-cap";
            const actions = heading.querySelector(".products-actions");
            heading.insertBefore(svg, actions);
            heading.insertBefore(cap, actions);
            const p = svg.firstElementChild;
            const names = ["ПРОФНАСТИЛ", "МЕТАЛОЧЕРЕПИЦЯ", "ФАЛЬЦЕВА ПОКРІВЛЯ"];
            const prof = x => { const f = (x % 37.5) / 37.5; return f < .28 ? 0 : f < .38 ? (f - .28) / .1 : f < .62 ? 1 : f < .72 ? 1 - (f - .62) / .1 : 0; };
            const tile = x => Math.pow(0.5 + 0.5 * Math.cos((x / 50) * 2 * Math.PI), 1.3);
            // фальц: широкі рівні панелі з дрібними ребрами жорсткості і високий вузький замок із загином зверху
            const seam = x => {
                const u = ((x % 75) + 75) % 75;
                if (u > 33 && u <= 35) return 0.82 * (u - 33) / 2;            // ліва стінка замка
                if (u > 35 && u <= 39) return 0.82 + 0.18 * Math.sin(Math.PI * (u - 35) / 4); // заокруглений верх
                if (u > 39 && u <= 41.5) return 0.6;                           // загин замка
                if (u > 41.5 && u <= 43) return 0.6 * (1 - (u - 41.5) / 1.5);  // права стінка
                if ((u > 12 && u < 18) || (u > 56 && u < 62)) {                // ребра жорсткості
                    const c = u < 30 ? 15 : 59;
                    return 0.07 * Math.cos(Math.PI * (u - c) / 6);
                }
                return 0;
            };
            const shapes = [prof, tile, seam];
            const N = 300, start = performance.now();
            let lastIdx = -1;
            const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            const loop = now => {
                const T = Math.max(0, now - start) / 1000, seg = 3.2, i = Math.floor(T / seg) % 3, local = (T % seg) / seg;
                const m = local < .65 ? 0 : ease((local - .65) / .35);
                const A = shapes[i], Bf = shapes[(i + 1) % 3];
                const pts = [];
                for (let x = 0; x <= N; x += 1) {
                    const h = A(x) * (1 - m) + Bf(x) * m;
                    pts.push(`${x},${(40 - h * 26).toFixed(2)}`);
                }
                p.setAttribute("d", "M" + pts.join(" L"));
                const idx = m > .5 ? (i + 1) % 3 : i;
                if (idx !== lastIdx) { cap.textContent = names[idx]; lastIdx = idx; }
                requestAnimationFrame(loop);
            };
            requestAnimationFrame(loop);
        }

        // ---------- 3. креслення в банері «Допоможемо підібрати»
        const contacts = document.querySelector(".contacts");
        if (contacts) {
            contacts.classList.add("fx-draw");
            io([contacts], el => el.classList.add("fx-drawn"), 0.25);
        }

        // ---------- 5. біжучий рядок постачальників
        const note = document.querySelector(".advantages-note");
        if (note) {
            const brands = ["ArcelorMittal", "U.S. Steel Košice", "Провідні європейські виробники"];
            const items = [...brands, ...brands, ...brands, ...brands].map(b => `<span>${b}</span>`).join("");
            note.classList.add("fx-ticker");
            note.innerHTML = `<strong class="fx-ticker-label">Наша сталь:</strong><div class="fx-ticker-view"><div class="fx-ticker-track">${items}</div></div>`;
        }

        // ---------- 6. шапка, що зменшується
        const header = document.querySelector(".header");
        if (header) {
            const upd = () => header.classList.toggle("fx-header-fixed", scrollY > 260);
            addEventListener("scroll", upd, { passive: true }); upd();
        }

        // ---------- 7. кнопка «нагору»
        const top = document.createElement("button");
        top.className = "fx-top";
        top.type = "button";
        top.setAttribute("aria-label", "Нагору");
        top.innerHTML = '<svg viewBox="0 0 26 26"><path d="M3 15 L13 6 L23 15" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 20 L18 20" stroke="#d71920" stroke-width="2.6" stroke-linecap="round"/></svg>';
        top.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
        document.body.appendChild(top);
        addEventListener("scroll", () => top.classList.toggle("fx-show", scrollY > 900), { passive: true });

        // ---------- 8. завіса між сторінками
        const curtain = document.createElement("div");
        curtain.className = "fx-curtain";
        curtain.innerHTML = '<img src="images/logo-light.png" alt="">';
        document.body.appendChild(curtain);
        document.addEventListener("click", e => {
            const a = e.target.closest("a[href]");
            if (!a || e.ctrlKey || e.metaKey || a.target === "_blank") return;
            const href = a.getAttribute("href");
            if (!/\.html(\?|#|$)/.test(href) || href.startsWith("#")) return;
            e.preventDefault();
            curtain.classList.add("fx-in");
            setTimeout(() => { location.href = a.href; }, 600);
        });
        addEventListener("pageshow", () => curtain.classList.remove("fx-in"));

        // ---------- 9. свій курсор (лише для мишки)
        if (window.matchMedia("(pointer: fine)").matches && !reduce) {
            const ring = document.createElement("div"); ring.className = "fx-cursor";
            const dot = document.createElement("div"); dot.className = "fx-cursor-dot";
            document.body.append(ring, dot);
            let mx = -100, my = -100, rx = -100, ry = -100;
            addEventListener("mousemove", e => {
                mx = e.clientX; my = e.clientY;
                dot.style.transform = `translate(${mx}px, ${my}px)`;
                ring.classList.toggle("fx-hover", !!e.target.closest("a, button, img, .works-item"));
            });
            const follow = () => {
                rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
                ring.style.transform = `translate(${rx}px, ${ry}px)`;
                requestAnimationFrame(follow);
            };
            requestAnimationFrame(follow);
        }

        // ---------- 10. заголовки по словах
        const split = el => {
            const walk = node => {
                [...node.childNodes].forEach(n => {
                    if (n.nodeType === 3) {
                        const frag = document.createDocumentFragment();
                        n.textContent.split(/(\s+)/).forEach(part => {
                            if (!part) return;
                            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
                            const w = document.createElement("span"); w.className = "fx-w";
                            const inner = document.createElement("span"); inner.textContent = part;
                            w.appendChild(inner); frag.appendChild(w);
                        });
                        n.replaceWith(frag);
                    } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
                });
            };
            walk(el);
            el.querySelectorAll(".fx-w > span").forEach((s, i) => { s.style.transitionDelay = `${i * 0.07}s`; });
            el.classList.add("fx-words");
        };
        const heads = [...document.querySelectorAll(".works-head-text h2, .faq-title h2, .contacts .section-heading h2")];
        heads.forEach(split);
        io(heads, el => el.classList.add("fx-words-in"), 0.5);

        // ---------- 11. галерея «Наші роботи»
        document.querySelectorAll(".works-gallery .works-item").forEach(item => {
            if (item.querySelector(".fx-cap")) return;
            const num = (item.querySelector(".works-num") || {}).textContent || "";
            const cap = document.createElement("span");
            cap.className = "fx-cap";
            cap.innerHTML = `<b>${num}</b>Переглянути фото`;
            item.appendChild(cap);
        });
    });
})();
