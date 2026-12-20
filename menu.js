// =====================================================
// МОБІЛЬНЕ МЕНЮ («бургер»): відкриття і закриття
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("navigation");

    if (!toggle || !nav) return;

    const setOpen = open => {
        nav.classList.toggle("active", open);
        toggle.classList.toggle("active", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
    };

    toggle.addEventListener("click", () => {
        setOpen(!nav.classList.contains("active"));
    });

    // закриваємо меню після вибору пункту
    nav.addEventListener("click", event => {
        if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) setOpen(false);
    });
});
