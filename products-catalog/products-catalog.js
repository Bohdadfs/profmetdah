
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
        color: document.getElementById("filter-colors"),
        thickness: document.getElementById("filter-thickness"),
        coating: document.getElementById("filter-coating"),
        manufacturer: document.getElementById("filter-manufacturer")
    };

    let currentCategory = "metal-tile";
    let currentPage = 1;
    const productsPerPage = 6;
    // Вибраний колір профнастилу
let selectedMetalColor = "#681b27";

    let selectedFilters = {
        color: [],
        thickness: [],
        coating: [],
        manufacturer: []
    };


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

            const values = [
                ...new Set(
                    categoryProducts
                        .map(product => product[filter.property])
                        .filter(Boolean)
                )
            ].sort();

            if (
    filter.key === "color" &&
    ["profnastil", "metal-tile"].includes(currentCategory)
) {
    values.splice(0, values.length,
        "RAL 3005",
        "RAL 7024",
        "RAL 8017",
        "RAL 6005",
        "RAL 5005"
    );
}

            filter.container.innerHTML = "";

            values.forEach(value => {

                const label = document.createElement("label");

                const checkbox = document.createElement("input");
                checkbox.type =
    filter.key === "color" &&
    ["profnastil", "metal-tile"].includes(currentCategory)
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
        const ralColors = {
            "RAL 3005": "#681b27",
            "RAL 7024": "#45494c",
            "RAL 8017": "#513326",
            "RAL 6005": "#07543a",
            "RAL 5005": "#07519a"
        };

        selectedMetalColor = ralColors[value] || selectedMetalColor;
    }

    currentPage = 1;
    renderProducts();
});

                const text = document.createElement("span");
                text.textContent = value;

                label.appendChild(checkbox);
                label.appendChild(text);

                filter.container.appendChild(label);
            });

            if (values.length === 0) {
                filter.container.innerHTML =
                    '<span class="catalog-filter-empty">Немає варіантів</span>';
            }
        });
    }


    // ФІЛЬТРАЦІЯ ТОВАРІВ

    function getFilteredProducts() {

        const searchText = searchInput.value.trim().toLowerCase();

        let filtered = getCategoryProducts().filter(product => {

            const matchesSearch =
                product.name.toLowerCase().includes(searchText) ||
                product.article.toLowerCase().includes(searchText);

            const matchesColor =
    ["profnastil", "metal-tile"].includes(currentCategory) ||
    selectedFilters.color.length === 0 ||
    selectedFilters.color.includes(product.color);

            const matchesThickness =
                selectedFilters.thickness.length === 0 ||
                selectedFilters.thickness.includes(product.thickness);

            const matchesCoating =
                selectedFilters.coating.length === 0 ||
                selectedFilters.coating.includes(product.coating);

            const matchesManufacturer =
                selectedFilters.manufacturer.length === 0 ||
                selectedFilters.manufacturer.includes(product.manufacturer);

            return (
                matchesSearch &&
                matchesColor &&
                matchesThickness &&
                matchesCoating &&
                matchesManufacturer
            );
        });


        // СОРТУВАННЯ

        switch (sortSelect.value) {

            case "price-asc":
                filtered.sort((a, b) => a.price - b.price);
                break;

            case "price-desc":
                filtered.sort((a, b) => b.price - a.price);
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

        const visibleProducts = filteredProducts;

        resultsCount.textContent =
            `Знайдено товарів: ${filteredProducts.length}`;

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


        visibleProducts.forEach(product => {

            const card = document.createElement("article");
            card.className = "catalog-product-card";

            const imageWrapper = document.createElement("div");
            imageWrapper.className = "catalog-product-image";

            if (
    product.category === "profnastil" ||
    product.category === "metal-tile"
) {
    imageWrapper.classList.add("metal-color-enabled");
    imageWrapper.style.setProperty("--metal-color", selectedMetalColor);
}
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            image.loading = "lazy";

        if (
    product.category === "profnastil" ||
    product.category === "metal-tile"
) {
    imageWrapper.style.setProperty(
        "--metal-mask",
        `url("${image.src}")`
    );
}

            imageWrapper.appendChild(image);

            const info = document.createElement("div");
            info.className = "catalog-product-info";

            const article = document.createElement("div");
            article.className = "catalog-product-article";
            article.textContent = `Артикул: ${product.article}`;

            const title = document.createElement("h3");
            title.textContent = product.name;

            const price = document.createElement("p");
            price.className = "catalog-product-price";
            price.textContent =
                `${Number(product.price).toLocaleString("uk-UA")} грн`;

            const characteristics = document.createElement("div");
            characteristics.className = "catalog-product-characteristics";

            characteristics.textContent =
                `${product.color} · ${product.thickness} мм · ${product.coating}`;

            info.appendChild(article);
            info.appendChild(title);
            info.appendChild(characteristics);
            info.appendChild(price);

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
            button.textContent = page;

            if (page === currentPage) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                currentPage = page;
                renderProducts();
            });

            paginationContainer.appendChild(button);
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

            selectedFilters = {
                color: [],
                thickness: [],
                coating: [],
                manufacturer: []
            };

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

        selectedFilters = {
            color: [],
            thickness: [],
            coating: [],
            manufacturer: []
        };

        searchInput.value = "";
        sortSelect.value = "default";
        currentPage = 1;

        createFilters();
        renderProducts();
    });


    // ЗАПУСК КАТАЛОГУ

    createFilters();
    renderProducts();

});
