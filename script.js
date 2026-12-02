const cart = new Map();

function formatPrice(price) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(price);
}

function createProductCard(product) {
    const article = document.createElement("article");
    article.className = "product-card";
    article.innerHTML = `
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <div class="product-card-body">
            <p class="product-category">${product.category}</p>
            <h3>${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-card-footer">
                <strong>${formatPrice(product.price)}</strong>
                <button class="btn btn-small" type="button" data-add-to-cart="${product.id}">
                    Add to cart
                </button>
            </div>
        </div>
    `;
    return article;
}

function renderFeatured() {
    const grid = document.querySelector("#featured-grid");
    if (!grid) return;

    grid.replaceChildren(
        ...PRODUCTS.filter((product) => product.featured).map(createProductCard)
    );
}

function renderCategories() {
    const grid = document.querySelector("#category-grid");
    if (!grid) return;

    const categories = ["Living Room", "Dining", "Bedroom"];
    grid.replaceChildren(...categories.map((category) => {
        const link = document.createElement("a");
        link.className = "category-card";
        link.href = `shop.html?category=${encodeURIComponent(category)}`;
        link.innerHTML = `
            <strong>${category}</strong>
            <span>Shop collection</span>
        `;
        return link;
    }));
}

function renderShop() {
    const grid = document.querySelector("#shop-grid");
    if (!grid) return;

    const category = new URLSearchParams(window.location.search).get("category");
    const products = category
        ? PRODUCTS.filter((product) => product.category === category)
        : PRODUCTS;

    grid.replaceChildren(...products.map(createProductCard));
}

function renderCart() {
    const count = document.querySelector("[data-cart-count]");
    const itemsContainer = document.querySelector("[data-cart-items]");
    const totalContainer = document.querySelector("[data-cart-total]");
    if (!count || !itemsContainer || !totalContainer) return;

    const entries = Array.from(cart.entries());
    count.textContent = entries.reduce((sum, [, quantity]) => sum + quantity, 0);

    if (entries.length === 0) {
        itemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
        totalContainer.textContent = formatPrice(0);
        return;
    }

    let total = 0;
    itemsContainer.innerHTML = entries.map(([id, quantity]) => {
        const product = PRODUCTS.find((item) => item.id === id);
        if (!product) return "";
        total += product.price * quantity;
        return `
            <div class="cart-item">
                <div>
                    <strong>${product.name}</strong>
                    <span>${formatPrice(product.price)} x ${quantity}</span>
                </div>
                <button class="icon-btn" type="button" data-remove-from-cart="${id}" aria-label="Remove ${product.name}">&times;</button>
            </div>
        `;
    }).join("");
    totalContainer.textContent = formatPrice(total);
}

document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
        const id = Number(addButton.dataset.addToCart);
        cart.set(id, (cart.get(id) || 0) + 1);
        renderCart();
    }

    const removeButton = event.target.closest("[data-remove-from-cart]");
    if (removeButton) {
        const id = Number(removeButton.dataset.removeFromCart);
        cart.delete(id);
        renderCart();
    }

    if (event.target.closest("[data-cart-open]")) {
        document.querySelector("[data-cart]").hidden = false;
    }

    if (event.target.closest("[data-cart-close]")) {
        document.querySelector("[data-cart]").hidden = true;
    }
});

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(open));
    });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

renderFeatured();
renderCategories();
renderShop();
renderCart();