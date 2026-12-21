// =========================================
// ДОДАТКОВІ ЕФЕКТИ (демо)
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    // ---------- A. рулетка прокрутки
    const bar = document.createElement("div");
    bar.className = "fx-progress";
    bar.innerHTML = "<span></span>";
    document.body.appendChild(bar);
    const fill = bar.firstElementChild;
    const prog = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        fill.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    };
    addEventListener("scroll", prog, { passive: true });
    prog();

    if (reduce) return;

    // ---------- B. фото «шторкою»
    const wipes = document.querySelectorAll(".about-x-media img, .installation-item img");
    // спостерігаємо за батьком: обрізане фото браузер вважає невидимим
    const wio = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target._fxImg.classList.add("fx-shown"); wio.unobserve(e.target); }
    }), { threshold: 0.2 });
    wipes.forEach((img, i) => {
        img.classList.add("fx-wipe");
        img.style.transitionDelay = `${(i % 3) * 0.12}s`;
        img.parentElement._fxImg = img;
        wio.observe(img.parentElement);
    });

    if (!fine) return; // далі — ефекти для мишки

    // ---------- C. 3D-нахил карток послуг
    document.querySelectorAll(".installation-item").forEach(card => {
        card.classList.add("fx-tilt");
        const glare = document.createElement("span");
        glare.className = "fx-tilt-glare";
        card.appendChild(glare);
        card.addEventListener("mousemove", e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            card.style.transform = `perspective(900px) translateY(-6px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`;
            card.style.setProperty("--gx", `${x * 100}%`);
            card.style.setProperty("--gy", `${y * 100}%`);
        });
        card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });

    // ---------- G. «магнітні» кнопки
    document.querySelectorAll(".btn-primary, .catalog-main-button, .hero-order-btn").forEach(btn => {
        btn.classList.add("fx-magnet");
        btn.addEventListener("mousemove", e => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.3}px)`;
        });
        btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });

    // ---------- H. світло ліхтаря на темних блоках
    document.querySelectorAll(".production, .footer").forEach(sec => {
        if (getComputedStyle(sec).position === "static") sec.style.position = "relative";
        const spot = document.createElement("div");
        spot.className = "fx-spot";
        const ov = sec.querySelector(".production-overlay");
        if (ov) ov.after(spot); else sec.prepend(spot);
        sec.addEventListener("mousemove", e => {
            const r = sec.getBoundingClientRect();
            spot.style.setProperty("--sx", `${e.clientX - r.left}px`);
            spot.style.setProperty("--sy", `${e.clientY - r.top}px`);
        });
        sec.addEventListener("mouseleave", () => {
            spot.style.setProperty("--sx", "-999px");
            spot.style.setProperty("--sy", "-999px");
        });
    });
});
