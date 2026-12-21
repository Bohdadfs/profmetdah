// =========================================
// МОРФІНГ ПРОФІЛЮ: профнастил → металочерепиця → фальц
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

});
