// =========================================
// АНІМАЦІЇ САЙТУ (демо)
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- 1. які елементи з'являються при прокрутці
    const groups = [
        [".products .section-heading > *", ""],
        [".advantage-item", ""],
        [".advantages-note", ""],
        [".about-x-content > *", "anim-left"],
        [".about-x-facts li", ""],
        [".about-x-media", "anim-right"],
        [".production .container > *", ""],
        [".svc-head", ""],
        [".svc-steps li", ""],
        [".svc-intro p, .svc-divider", ""],
        [".installation-item", ""],
        [".svc-cta, .installation-cta", "anim-zoom"],
        [".works-head", ""],
        [".works-gallery, .works-track", ""],
        [".faq-title", ""],
        [".faq-item", ""],
        [".contacts .container > *", ""],
        [".footer-column", ""]
    ];

    const targets = [];
    groups.forEach(([sel, extra]) => {
        const els = document.querySelectorAll(sel);
        els.forEach((el, i) => {
            if (el.classList.contains("anim-reveal")) return;
            el.classList.add("anim-reveal");
            if (extra) el.classList.add(extra);
            // елементи однієї групи з'являються по черзі
            el.style.setProperty("--anim-delay", `${Math.min(i, 6) * 0.09}s`);
            targets.push(el);
        });
    });

    // ---------- 3. червона лінія під заголовками секцій
    document.querySelectorAll(".svc-head h2, .works-head-text h2, .products .section-heading h2").forEach(h => {
        if (h.nextElementSibling && h.nextElementSibling.classList.contains("anim-line")) return;
        const line = document.createElement("span");
        line.className = "anim-line";
        const align = getComputedStyle(h).textAlign;
        if (align === "left" || align === "start") line.style.margin = "16px 0 0";
        h.after(line);
        targets.push(line);
    });

    // ---------- 4. туман над дахами
    const products = document.querySelector(".products");
    if (products) {
        products.classList.add("anim-fog");
        targets.push(products);
    }

    // ---------- 2. лічильники у фактах
    const counters = [];
    document.querySelectorAll(".about-x-facts strong").forEach(el => {
        const m = el.textContent.match(/\d+/);
        if (!m) return;
        const end = parseInt(m[0], 10);
        const start = end > 1900 ? end - 30 : 0;
        el.dataset.tpl = el.textContent.replace(m[0], "{n}");
        el.dataset.start = start;
        el.dataset.end = end;
        el.textContent = el.dataset.tpl.replace("{n}", start);
        counters.push(el);
    });

    const runCounter = el => {
        const start = +el.dataset.start, end = +el.dataset.end, t0 = performance.now(), dur = 1600;
        const step = now => {
            const p = Math.min((now - t0) / dur, 1);
            const e = 1 - Math.pow(1 - p, 3);
            el.textContent = el.dataset.tpl.replace("{n}", Math.round(start + (end - start) * e));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    if (reduce || !("IntersectionObserver" in window)) {
        targets.forEach(el => el.classList.add("is-visible"));
        counters.forEach(el => (el.textContent = el.dataset.tpl.replace("{n}", el.dataset.end)));
        return;
    }

    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(el => io.observe(el));

    const cio = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            runCounter(en.target);
            cio.unobserve(en.target);
        });
    }, { threshold: 0.6 });
    counters.forEach(el => cio.observe(el));

    // ---------- 6. паралакс фону з дахами
    if (products) {
        let ticking = false;
        const update = () => {
            const r = products.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight) {
                const off = Math.max(-30, Math.min(70, r.top * 0.12));
                products.style.backgroundPosition = `0 0, 0 ${off.toFixed(1)}px`;
            }
            ticking = false;
        };
        addEventListener("scroll", () => {
            if (!ticking) { ticking = true; requestAnimationFrame(update); }
        }, { passive: true });
        update();
    }

    // ---------- плашка демо з кнопкою «Показати ще раз»
    if (document.body.dataset.animDemo !== undefined) {
        const badge = document.createElement("div");
        badge.className = "anim-demo-badge";
        badge.innerHTML = 'ДЕМО АНІМАЦІЙ <button type="button">Показати ще раз</button>';
        badge.querySelector("button").addEventListener("click", () => location.reload());
        document.body.appendChild(badge);
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        scrollTo(0, 0);
    }
});
