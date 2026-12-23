/* =====================================================
   КАТАЛОГ «ОСІ»: малює тонкі лінії по краях колонок і рядів
   Стилі — у catalog-axes.css
===================================================== */
(() => {
    const section = document.querySelector(".catalog-section");
    const grid = document.getElementById("catalog-products");
    if (!section || !grid) return;

    const layout = section.querySelector(".catalog-layout");
    const sidebar = section.querySelector(".catalog-sidebar");
    // короткі підписи в рядку характеристик; профіль не показуємо, бо він уже є в назві
    const SHORT = { "Висота хвилі": "хвиля", "Ширина корисна": "корисна", "Кольорів": "кольорів" };

    let lines = [];     // { el, vertical, at }
    let hovered = null;

    const cards = () => [...grid.querySelectorAll(".catalog-product-card")];
    const add = (vertical, at, from = 0) => {
        const el = document.createElement("i");
        el.className = "axis " + (vertical ? "axis-v" : "axis-h");
        el.setAttribute("aria-hidden", "true");
        el.style[vertical ? "left" : "top"] = at + "px";
        if (!vertical) el.style.left = from + "px";
        section.append(el);
        lines.push({ el, vertical, at });
    };

    const draw = () => {
        lines.forEach(line => line.el.remove());
        lines = [];

        const zero = section.getBoundingClientRect(), box = grid.getBoundingClientRect(), side = sidebar.getBoundingClientRect();
        const x = value => Math.round(value - zero.left), y = value => Math.round(value - zero.top - section.clientTop);
        const columns = new Set([x(side.left), x(box.left), x(box.right)]), rows = new Set();

        cards().forEach(card => {
            const r = card.getBoundingClientRect();
            columns.add(x(r.right));
            rows.add(y(r.top));
            rows.add(y(r.bottom));
        });

        // сусідні лінії з різницею в піксель — це одна лінія
        const unique = set => [...set].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 1);
        unique(columns).forEach(v => add(true, v));
        add(false, y(layout.getBoundingClientRect().top));      // під заголовком — через усю сторінку
        unique(rows).forEach(v => add(false, v, x(box.left)));  // між рядами — від товарів і до краю
        light();
    };

    // лінії навколо картки під мишкою
    const light = () => {
        const card = hovered && hovered.isConnected ? hovered.getBoundingClientRect() : null, zero = section.getBoundingClientRect();
        lines.forEach(({ el, vertical, at }) => {
            const near = value => Math.abs(value - at) < 2.5;
            el.classList.toggle("hot", !!card && (vertical
                ? near(card.left - zero.left) || near(card.right - zero.left)
                : near(card.top - zero.top - section.clientTop) || near(card.bottom - zero.top - section.clientTop)));
        });
    };

    const label = () => cards().forEach(card => card.querySelectorAll(".catalog-specs > div").forEach(row => {
        const name = row.querySelector("dt").textContent.trim(), value = row.querySelector("dd");
        if (SHORT[name]) value.dataset.short = SHORT[name];
        row.classList.toggle("same-as-name", name === "Профіль");
    }));

    let queued = 0;
    const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(draw); };

    if (matchMedia("(hover: hover)").matches) {
        grid.addEventListener("mouseover", event => {
            const card = event.target.closest(".catalog-product-card");
            if (card !== hovered) { hovered = card; light(); }
        });
        grid.addEventListener("mouseleave", () => { hovered = null; light(); });
    }

    // нова категорія, фільтр чи сторінка — товари інші, лінії малюємо заново
    new MutationObserver(() => { label(); later(); }).observe(grid, { childList: true });
    const size = new ResizeObserver(later);
    size.observe(section);
    size.observe(grid);

    label();
    later();
})();
