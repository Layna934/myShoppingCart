"use strict";
// ---- Types ----------------------------------------------------------------
// ---- Data -------------------------------------------------------------
const PRODUCTS = [
    { id: 1, name: "Arrow of God", price: 4500, category: "Fiction", icon: "📗" },
    { id: 2, name: "Things Fall Apart", price: 4200, category: "Fiction", icon: "📕" },
    { id: 3, name: "Half of a Yellow Sun", price: 5200, category: "Fiction", icon: "📘" },
    { id: 4, name: "The Joys of Motherhood", price: 3800, category: "Fiction", icon: "📙" },
    { id: 5, name: "Leather Bound Journal", price: 6500, category: "Stationery", icon: "📓" },
    { id: 6, name: "Fountain Pen, Blue-Black", price: 3200, category: "Stationery", icon: "🖋️" },
    { id: 7, name: "Set of 3 Highlighters", price: 1500, category: "Stationery", icon: "🖍️" },
    { id: 8, name: "Ruled Notebook, A5", price: 1200, category: "Stationery", icon: "📔" },
    { id: 9, name: "Wall Calendar 2027", price: 2100, category: "Stationery", icon: "🗓️" },
    { id: 10, name: "Bookmark Set, Brass", price: 900, category: "Stationery", icon: "🔖" },
];
// ---- State --------------------------------------------------------------
const cart = new Map(); // productId -> qty
let searchTerm = "";
let sortOrder = "default";
// ---- Helpers --------------------------------------------------------------
function formatNaira(amount) {
    return "₦" + amount.toLocaleString("en-NG");
}
function getVisibleProducts() {
    let list = PRODUCTS.filter((p) => p.name.toLowerCase().includes(searchTerm.trim().toLowerCase()));
    if (sortOrder === "price-asc") {
        list = [...list].sort((a, b) => a.price - b.price);
    }
    else if (sortOrder === "price-desc") {
        list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
}
function getCartLines() {
    const lines = [];
    cart.forEach((qty, id) => {
        const product = PRODUCTS.find((p) => p.id === id);
        if (product)
            lines.push({ product, qty });
    });
    return lines;
}
function getCartTotal() {
    return getCartLines().reduce((sum, line) => sum + line.product.price * line.qty, 0);
}
function getCartCount() {
    let count = 0;
    cart.forEach((qty) => (count += qty));
    return count;
}
// ---- Actions ----------------------------------------------------------
function addToCart(id) {
    cart.set(id, (cart.get(id) ?? 0) + 1);
    renderCart();
    renderProducts();
}
function removeFromCart(id) {
    const qty = cart.get(id) ?? 0;
    if (qty <= 1) {
        cart.delete(id);
    }
    else {
        cart.set(id, qty - 1);
    }
    renderCart();
    renderProducts();
}
function removeLineEntirely(id) {
    cart.delete(id);
    renderCart();
    renderProducts();
}
// ---- Rendering --------------------------------------------------------
function renderProducts() {
    const grid = document.getElementById("product-grid");
    const products = getVisibleProducts();
    if (products.length === 0) {
        grid.innerHTML = `<p class="empty-note">No items match “${escapeHtml(searchTerm)}”. Try another title.</p>`;
        return;
    }
    grid.innerHTML = products
        .map((p) => {
        const inCartQty = cart.get(p.id) ?? 0;
        return `
        <article class="card" data-id="${p.id}">
          <div class="card-icon" aria-hidden="true">${p.icon}</div>
          <h3 class="card-title">${escapeHtml(p.name)}</h3>
          <p class="card-category">${escapeHtml(p.category)}</p>
          <p class="card-price">${formatNaira(p.price)}</p>
          <button class="btn-add" data-action="add" data-id="${p.id}">
            ${inCartQty > 0 ? `In cart · ${inCartQty}` : "Add to cart"}
          </button>
        </article>
      `;
    })
        .join("");
}
function renderCart() {
    const cartList = document.getElementById("cart-list");
    const cartTotal = document.getElementById("cart-total");
    const cartCount = document.getElementById("cart-count");
    const lines = getCartLines();
    cartCount.textContent = String(getCartCount());
    if (lines.length === 0) {
        cartList.innerHTML = `<p class="empty-note">Your basket is empty.</p>`;
        cartTotal.textContent = formatNaira(0);
        return;
    }
    cartList.innerHTML = lines
        .map((line) => `
        <div class="cart-line" data-id="${line.product.id}">
          <div class="cart-line-info">
            <span class="cart-line-name">${escapeHtml(line.product.name)}</span>
            <span class="cart-line-meta">${formatNaira(line.product.price)} × ${line.qty}</span>
          </div>
          <div class="cart-line-controls">
            <button class="btn-qty" data-action="dec" data-id="${line.product.id}" aria-label="Remove one">−</button>
            <span class="cart-line-qty">${line.qty}</span>
            <button class="btn-qty" data-action="inc" data-id="${line.product.id}" aria-label="Add one">+</button>
            <button class="btn-remove" data-action="remove" data-id="${line.product.id}" aria-label="Remove item">✕</button>
          </div>
        </div>
      `)
        .join("");
    cartTotal.textContent = formatNaira(getCartTotal());
}
function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}
// ---- Event wiring -------------------------------------------------------
function init() {
    renderProducts();
    renderCart();
    const grid = document.getElementById("product-grid");
    grid.addEventListener("click", (e) => {
        const target = e.target;
        const btn = target.closest("[data-action='add']");
        if (!btn)
            return;
        const id = Number(btn.dataset.id);
        addToCart(id);
    });
    const cartList = document.getElementById("cart-list");
    cartList.addEventListener("click", (e) => {
        const target = e.target;
        const btn = target.closest("button[data-action]");
        if (!btn)
            return;
        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;
        if (action === "inc")
            addToCart(id);
        else if (action === "dec")
            removeFromCart(id);
        else if (action === "remove")
            removeLineEntirely(id);
    });
    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value;
        renderProducts();
    });
    const sortSelect = document.getElementById("sort-select");
    sortSelect.addEventListener("change", () => {
        sortOrder = sortSelect.value;
        renderProducts();
    });
}
document.addEventListener("DOMContentLoaded", init);
