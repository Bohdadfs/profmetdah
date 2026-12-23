
document.addEventListener("DOMContentLoaded", () => {

    // Перевіряємо наявність даних
    if (typeof products === "undefined") {
        document.getElementById("catalog-products").innerHTML =
            '<p class="catalog-empty">Не вдалося завантажити товари. Перевір файл products-data.js.</p>';
        return;
    }

    const productsContainer = document.getElementById("catalog-products");
    const searchInput = document.getElementById("catalog-search");
    const sortSelect = document.getElementById("catalog-sort");
    const paginationContainer = document.getElementById("catalog-pagination");
    const resultsCount = document.getElementById("catalog-results-count");
    const resetButton = document.getElementById("reset-filters");

    const filterContainers = {
        group: document.getElementById("filter-group"),
        color: document.getElementById("filter-colors"),
        thickness: document.getElementById("filter-thickness"),
        coating: document.getElementById("filter-coating"),
        manufacturer: document.getElementById("filter-manufacturer")
    };

    let currentCategory = "metal-tile";
    let currentPage = 1;
    const productsPerPage = 12;
    // Вибраний колір профнастилу
let selectedMetalColor = "#681b27";

    // Категорії, де зображення перефарбовується у вибраний колір RAL
    const ralCategories = ["profnastil", "metal-tile", "facade"];

    // КОЛЬОРИ МЕТАЛУ RAL
    // hex — відтінок; light і contrast — яскравість фото під цей колір:
    // без них білий, чорний і сірий вийшли б однаково сірими.
    // shadow — тінь, щоб білий лист не губився на білому фоні.
    // only — у яких категоріях показувати (без нього — у всіх).
    const profnastilOnly = ["profnastil", "facade"];

    const metalColors = {
        "RAL 3005": { hex: "#681b27" },
        "RAL 7024": { hex: "#45494c" },
        "RAL 8017": { hex: "#513326" },
        "RAL 6005": { hex: "#07543a" },
        "RAL 5005": { hex: "#07519a" },
        "RAL 7016": { hex: "#373f43", light: 0.84, only: profnastilOnly },
        "RAL 8019": { hex: "#3f3a3a", light: 0.80, only: profnastilOnly },
        "RAL 6020": { hex: "#354733", light: 0.86, only: profnastilOnly },
        "RAL 9005": { hex: "#0a0a0a", light: 0.40, contrast: 1.12, only: profnastilOnly },
        "RAL 9003": { hex: "#f4f4f4", light: 2.30, contrast: 0.50, shadow: 0.35, only: profnastilOnly }
    };

    function getMetalColorNames(category) {
        return Object.keys(metalColors).filter(name =>
            !metalColors[name].only || metalColors[name].only.includes(category)
        );
    }

    // Фарбуємо фото у вибраний колір: відтінок + яскравість
    function applyMetalColor(imageWrapper) {
        const color = Object.values(metalColors).find(item => item.hex === selectedMetalColor) || {};

        imageWrapper.style.setProperty("--metal-color", selectedMetalColor);
        imageWrapper.style.setProperty("--metal-light", color.light || 1);
        imageWrapper.style.setProperty("--metal-contrast", color.contrast || 1);
        imageWrapper.style.setProperty("--metal-shadow", color.shadow || 0);
    }

    // JPG-фото (без прозорого фону) не перефарбовуємо
    function isRecolorable(product) {
        return (
            ralCategories.includes(product.category) &&
            !/\.jpe?g$/i.test(product.image)
        );
    }

    function createEmptyFilters() {
        return {
            group: [],
            color: [],
            thickness: [],
            coating: [],
            manufacturer: []
        };
    }

    let selectedFilters = createEmptyFilters();


    // ЗНАЧЕННЯ ХАРАКТЕРИСТИКИ ТОВАРУ
    // Товар може мати одне значення (color: "RAL 8017")
    // або кілька (colors: ["RAL 3005", "RAL 8017"])

    const pluralKeys = {
        color: "colors",
        thickness: "thicknesses",
        coating: "coatings",
        manufacturer: "manufacturers"
    };

    function getProductValues(product, key) {
        const many = product[pluralKeys[key]];

        if (Array.isArray(many)) {
            return many;
        }

        return product[key] ? [product[key]] : [];
    }

    function matchesFilter(product, key) {
        return (
            selectedFilters[key].length === 0 ||
            getProductValues(product, key).some(value =>
                selectedFilters[key].includes(value)
            )
        );
    }

    function pluralColors(count) {
        const lastTwo = count % 100;
        const last = count % 10;

        if (lastTwo >= 11 && lastTwo <= 14) return `${count} кольорів`;
        if (last === 1) return `${count} колір`;
        if (last >= 2 && last <= 4) return `${count} кольори`;
        return `${count} кольорів`;
    }

    // Ціна: "726 грн", "від 186 грн/м²" або "Ціна за запитом"
    function formatPrice(product) {
        const value = Number(product.price);

        if (!value) {
            return "Ціна за запитом";
        }

        const prefix = product.priceFrom ? "від " : "";
        const unit = product.priceUnit ? `/${product.priceUnit}` : "";

        return `${prefix}${value.toLocaleString("uk-UA")} грн${unit}`;
    }

    // Кольори для маленьких зразків у фільтрі (приблизні відтінки)
    const swatchColors = {
        "RAL 1015": "#e6d2b5", "RAL 3005": "#681b27", "RAL 3009": "#6d342d", "RAL 3011": "#781f19",
        "RAL 5005": "#07519a", "RAL 6005": "#07543a", "RAL 6020": "#354733", "RAL 7004": "#969992",
        "RAL 7016": "#373f43", "RAL 7024": "#45494c", "RAL 8004": "#8e402a", "RAL 8017": "#513326",
        "RAL 8019": "#3f3a3a", "RAL 9003": "#f4f4f4", "RAL 9005": "#0a0a0a", "RAL 9006": "#a5a5a5",
        "RAL 9016": "#f6f6f6", "Алюмоцинк": "#b9bcc0", "Оцинк": "#c4c7cb", "Венге": "#4a3326",
        "Золотий дуб 3D": "#b5813e", "Бежевий": "#d9c7a5", "Білий": "#f4f2ec", "Горіх": "#7a4e2d",
        "Графітовий": "#45494c", "Дерево Вінчестер": "#a0703f", "Золотий дуб": "#b5813e",
        "Коричневий": "#5a3a26", "Світла сосна": "#d8b783", "Світло-сірий": "#c9cbcc",
        "Темний дуб": "#4f3423", "Червоне дерево": "#6a2a1f", "Червоне дерево тік": "#7d3b22", "Яблуня": "#c48a5a"
    };

    function getSwatchColor(value) {
        const ral = (value.match(/RAL\s*\d{4}/) || [])[0];
        return swatchColors[ral ? ral.replace(/\s+/, " ") : value] || null;
    }

    // Таблиця характеристик у картці (до 3 рядків)
    function getSpecs(product) {
        const rows = [];
        const thicknesses = getProductValues(product, "thickness");
        const coatings = getProductValues(product, "coating");

        if (product.waveHeight) rows.push(["Висота хвилі", product.waveHeight]);
        if (product.usefulWidth) rows.push(["Ширина корисна", product.usefulWidth]);
        if (product.profile) rows.push(["Профіль", product.profile]);
        if (product.group && !product.waveHeight) rows.push(["Тип", product.group]);

        if (thicknesses.length === 1) {
            rows.push(["Товщина", `${thicknesses[0]} мм`]);
        } else if (thicknesses.length > 1) {
            rows.push(["Товщина", `${thicknesses[0]}–${thicknesses[thicknesses.length - 1]} мм`]);
        }

        if (coatings.length === 1) {
            rows.push(["Покриття", coatings[0]]);
        } else if (coatings.length > 1) {
            rows.push(["Покриття", `${coatings.length} види`]);
        }

        if (Array.isArray(product.colors)) {
            rows.push(["Кольорів", String(product.colors.length)]);
        } else if (product.color && !isRecolorable(product)) {
            rows.push(["Колір", product.color]);
        }

        return rows.slice(0, 3);
    }

    // Товари без ціни при сортуванні йдуть у кінець
    function priceForSort(product, direction) {
        const value = Number(product.price);

        if (!value) {
            return direction === "asc" ? Infinity : -Infinity;
        }

        return value;
    }

    // Короткий опис під назвою товару
    function getCharacteristicsText(product) {
        const parts = [];

        if (product.group) {
            parts.push(product.group);
        }

        if (Array.isArray(product.colors)) {
            parts.push(pluralColors(product.colors.length));
        } else if (product.color) {
            parts.push(product.color);
        }

        const thicknesses = getProductValues(product, "thickness");

        if (thicknesses.length === 1) {
            parts.push(`${thicknesses[0]} мм`);
        } else if (thicknesses.length > 1) {
            parts.push(`${thicknesses[0]}–${thicknesses[thicknesses.length - 1]} мм`);
        }

        const coatings = getProductValues(product, "coating");

        if (coatings.length && !product.group) {
            parts.push(coatings.join(" / "));
        }

        return parts.join(" · ");
    }


    // ОТРИМАННЯ ТОВАРІВ ПОТОЧНОЇ КАТЕГОРІЇ

    function getCategoryProducts() {
        return products.filter(product =>
            product.category === currentCategory
        );
    }


    // СТВОРЕННЯ ФІЛЬТРІВ

    function createFilters() {

        const categoryProducts = getCategoryProducts();

        const filterSettings = [
            {
                key: "group",
                property: "group",
                container: filterContainers.group
            },
            {
                key: "color",
                property: "color",
                container: filterContainers.color
            },
            {
                key: "thickness",
                property: "thickness",
                container: filterContainers.thickness
            },
            {
                key: "coating",
                property: "coating",
                container: filterContainers.coating
            },
            {
                key: "manufacturer",
                property: "manufacturer",
                container: filterContainers.manufacturer
            }
        ];

        filterSettings.forEach(filter => {

            if (!filter.container) {
                return;
            }

            const values = [
                ...new Set(
                    categoryProducts
                        .flatMap(product => getProductValues(product, filter.property))
                        .filter(Boolean)
                )
            ];

            // Типи товарів лишаємо в порядку, як у products-data.js
            if (filter.key !== "group") {
                values.sort((a, b) => a.localeCompare(b, "uk", { numeric: true }));
            }

            if (
    filter.key === "color" &&
    ralCategories.includes(currentCategory)
) {
    values.splice(0, values.length, ...getMetalColorNames(currentCategory));
}

            filter.container.innerHTML = "";

            values.forEach(value => {

                const label = document.createElement("label");

                const checkbox = document.createElement("input");
                checkbox.type =
    filter.key === "color" &&
    ralCategories.includes(currentCategory)
        ? "radio"
        : "checkbox";

if (checkbox.type === "radio") {
    checkbox.name = "profnastil-ral-color";
}
                checkbox.value = value;
                checkbox.checked = selectedFilters[filter.key].includes(value);

                checkbox.addEventListener("change", () => {

    if (checkbox.type === "radio") {
        selectedFilters[filter.key] = [value];
    } else if (checkbox.checked) {
        selectedFilters[filter.key].push(value);
    } else {
        selectedFilters[filter.key] =
            selectedFilters[filter.key].filter(item => item !== value);
    }

    if (filter.key === "color" && checkbox.checked) {
        selectedMetalColor = metalColors[value]?.hex || selectedMetalColor;
    }

    currentPage = 1;
    renderProducts();
});

                const text = document.createElement("span");
                text.textContent = value;

                label.appendChild(checkbox);

                if (filter.key === "color") {
                    const swatch = document.createElement("span");
                    swatch.className = "filter-swatch";
                    swatch.style.background = getSwatchColor(value) || "#cfcfcf";
                    label.appendChild(swatch);

                    // Для металочерепиці/профнастилу/фасадів одразу позначаємо колір, у який зараз пофарбовані фото
                    if (
                        checkbox.type === "radio" &&
                        selectedFilters.color.length === 0 &&
                        getSwatchColor(value) === selectedMetalColor
                    ) {
                        checkbox.checked = true;
                    }
                }

                label.appendChild(text);

                filter.container.appendChild(label);
            });

            // Ховаємо групу фільтрів, якщо в категорії немає варіантів
            const filterGroup = filter.container.closest(".filter-group");

            if (filterGroup) {
                // Фільтр «Тип товару» має сенс лише коли типів кілька
                const minValues = filter.key === "group" ? 2 : 1;
                filterGroup.hidden = values.length < minValues;
            }
        });
    }


    // ФІЛЬТРАЦІЯ ТОВАРІВ

    function getFilteredProducts() {

        const searchText = searchInput.value.trim().toLowerCase();

        let filtered = getCategoryProducts().filter(product => {

            const matchesSearch =
                product.name.toLowerCase().includes(searchText) ||
                product.article.toLowerCase().includes(searchText) ||
                (product.group || "").toLowerCase().includes(searchText);

            const matchesGroup = matchesFilter(product, "group");

            const matchesColor =
    ralCategories.includes(currentCategory) ||
    matchesFilter(product, "color");

            const matchesThickness = matchesFilter(product, "thickness");

            const matchesCoating = matchesFilter(product, "coating");

            const matchesManufacturer = matchesFilter(product, "manufacturer");

            return (
                matchesSearch &&
                matchesGroup &&
                matchesColor &&
                matchesThickness &&
                matchesCoating &&
                matchesManufacturer
            );
        });


        // СОРТУВАННЯ

        switch (sortSelect.value) {

            case "price-asc":
                filtered.sort((a, b) =>
                    priceForSort(a, "asc") - priceForSort(b, "asc")
                );
                break;

            case "price-desc":
                filtered.sort((a, b) =>
                    priceForSort(b, "desc") - priceForSort(a, "desc")
                );
                break;

            case "name-asc":
                filtered.sort((a, b) =>
                    a.name.localeCompare(b.name, "uk")
                );
                break;
        }

        return filtered;
    }


    // ВІДОБРАЖЕННЯ КАРТОК ТОВАРІВ

    function renderProducts() {

        const filteredProducts = getFilteredProducts();

        const totalPages = Math.max(
            1,
            Math.ceil(filteredProducts.length / productsPerPage)
        );

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const startIndex = (currentPage - 1) * productsPerPage;

        const visibleProducts = filteredProducts.slice(
            startIndex,
            startIndex + productsPerPage
        );

        resultsCount.textContent = filteredProducts.length
            ? `Показано ${startIndex + 1}–${startIndex + visibleProducts.length} з ${filteredProducts.length}`
            : "Показано 0 з 0";

        productsContainer.innerHTML = "";

        if (visibleProducts.length === 0) {

            productsContainer.innerHTML = `
                <div class="catalog-empty">
                    За вашим запитом товарів не знайдено.
                    Спробуйте змінити параметри пошуку або фільтри.
                </div>
            `;

            paginationContainer.innerHTML = "";
            return;
        }


        visibleProducts.forEach((product, index) => {

            const card = document.createElement("article");
            card.className = "catalog-product-card";

            // Верхній рядок картки: порядковий номер і артикул
            const head = document.createElement("div");
            head.className = "catalog-card-head";

            const number = document.createElement("span");
            number.className = "catalog-card-index";
            number.textContent = String(startIndex + index + 1);

            const article = document.createElement("span");
            article.className = "catalog-product-article";
            article.textContent = product.article;

            head.appendChild(number);
            head.appendChild(article);

            const imageWrapper = document.createElement("div");
            imageWrapper.className = "catalog-product-image";

            if (isRecolorable(product)) {
    imageWrapper.classList.add("metal-color-enabled");
    applyMetalColor(imageWrapper);
}
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            image.loading = "lazy";

            // 3D-зображення на прозорому фоні показуємо повністю, без обрізання
            if (product.source) {
                imageWrapper.classList.add("is-render");
            }

            // Якщо фото не завантажилось — показуємо запасне
            image.addEventListener("error", () => {
                const fallback = product.category === "facade"
                    ? "../images/products/product-facade.jpg"
                    : "../images/products/accessories.jpg";

                if (!image.src.endsWith(fallback.replace("..", ""))) {
                    imageWrapper.classList.remove("is-render", "metal-color-enabled");
                    image.src = fallback;
                }
            }, { once: true });

        if (isRecolorable(product)) {
    imageWrapper.style.setProperty(
        "--metal-mask",
        `url("${image.src}")`
    );
}

            imageWrapper.appendChild(image);

            const info = document.createElement("div");
            info.className = "catalog-product-info";

            const title = document.createElement("h3");
            title.textContent = product.name;

            // Таблиця характеристик
            const specs = document.createElement("dl");
            specs.className = "catalog-specs";

            getSpecs(product).forEach(([name, value]) => {
                const row = document.createElement("div");
                const dt = document.createElement("dt");
                const dd = document.createElement("dd");
                dt.textContent = name;
                dd.textContent = value;
                row.appendChild(dt);
                row.appendChild(dd);
                specs.appendChild(row);
            });

            // Нижній рядок: ціна і кнопка запиту
            const foot = document.createElement("div");
            foot.className = "catalog-card-foot";

            const price = document.createElement("p");
            price.className = "catalog-product-price";
            price.textContent = formatPrice(product);

            if (!Number(product.price)) {
                price.classList.add("is-on-request");
            }

            const request = document.createElement("a");
            request.className = "catalog-request";
            request.href = "../index.html#contacts";
            request.textContent = "+ Запит";
            request.setAttribute("aria-label", `Запит ціни: ${product.name}`);

            foot.appendChild(price);
            foot.appendChild(request);

            info.appendChild(title);
            info.appendChild(specs);
            info.appendChild(foot);

            card.appendChild(head);
            card.appendChild(imageWrapper);
            card.appendChild(info);

            productsContainer.appendChild(card);
        });

        renderPagination(totalPages);
    }


    // ПАГІНАЦІЯ

    function renderPagination(totalPages) {

        paginationContainer.innerHTML = "";

        if (totalPages <= 1) {
            return;
        }

        for (let page = 1; page <= totalPages; page++) {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = String(page);

            if (page === currentPage) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                currentPage = page;
                renderProducts();

                document
                    .querySelector(".catalog-results")
                    .scrollIntoView({ behavior: "smooth", block: "start" });
            });

            paginationContainer.appendChild(button);
        }
    
        if (currentPage < totalPages) {
            const next = document.createElement("button");
            next.type = "button";
            next.className = "catalog-pagination-next";
            next.textContent = "Далі →";
            next.addEventListener("click", () => {
                currentPage += 1;
                renderProducts();
                document
                    .querySelector(".catalog-results")
                    .scrollIntoView({ behavior: "smooth", block: "start" });
            });
            paginationContainer.appendChild(next);
        }
    }


    // ПЕРЕМИКАННЯ КАТЕГОРІЙ

    document.querySelectorAll(".category-button").forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".category-button").forEach(item =>
                item.classList.remove("active")
            );

            button.classList.add("active");

            currentCategory = button.dataset.category;
            currentPage = 1;

            selectedFilters = createEmptyFilters();

            // Якщо вибраного кольору в цій категорії немає — повертаємо перший
            const available = getMetalColorNames(currentCategory).map(name => metalColors[name].hex);

            if (ralCategories.includes(currentCategory) && !available.includes(selectedMetalColor)) {
                selectedMetalColor = available[0];
            }

            createFilters();
            renderProducts();
        });
    });


    // ПОШУК

    searchInput.addEventListener("input", () => {
        currentPage = 1;
        renderProducts();
    });


    // СОРТУВАННЯ

    sortSelect.addEventListener("change", () => {
        currentPage = 1;
        renderProducts();
    });


    // ОЧИЩЕННЯ ФІЛЬТРІВ

    resetButton.addEventListener("click", () => {

        selectedFilters = createEmptyFilters();

        searchInput.value = "";
        sortSelect.value = "default";
        currentPage = 1;

        createFilters();
        renderProducts();
    });


    // ЛІЧИЛЬНИКИ: товари в категоріях і загальна статистика

    document.querySelectorAll("[data-count-for]").forEach(counter => {
        const count = products.filter(product =>
            product.category === counter.dataset.countFor
        ).length;
        counter.textContent = String(count);
    });

    const ralCodes = new Set();
    products.forEach(product => {
        getProductValues(product, "color").forEach(value => {
            const code = (value.match(/RAL\s*\d{4}/) || [])[0];
            if (code) ralCodes.add(code.replace(/\s+/, " "));
        });
    });

    const setStat = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setStat("stat-categories", document.querySelectorAll(".category-button").length);
    setStat("stat-products", products.length);
    setStat("stat-colors", ralCodes.size);


    // ЗАПУСК КАТАЛОГУ

    createFilters();
    renderProducts();

});
