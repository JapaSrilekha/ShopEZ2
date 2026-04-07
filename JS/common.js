/*
  common.js
  Shared utilities for ShopEZ pages.
*/

const STORAGE_CART_KEY = "shopEZ_cart";

function initCommon() {
  updateCartCount();
  updateFooterYear();
  setActiveNav();
  initBackToTop();
}

function updateFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

function setActiveNav() {
  const path = window.location.pathname.split("/").pop().toLowerCase();
  const links = document.querySelectorAll(".navbar-nav .nav-link");
  links.forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (href.toLowerCase() === path || (href === "index.html" && path === "")) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });
}

function initBackToTop() {
  const button = document.createElement("button");
  button.className = "back-to-top";
  button.type = "button";
  button.setAttribute("aria-label", "Back to top");
  button.innerHTML = "<span aria-hidden=\"true\">&uarr;</span>";
  document.body.appendChild(button);

  const toggleVisibility = () => {
    if (window.scrollY > 350) {
      button.classList.add("show");
    } else {
      button.classList.remove("show");
    }
  };

  window.addEventListener("scroll", toggleVisibility);
  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function getCart() {
  const saved = localStorage.getItem(STORAGE_CART_KEY);
  if (!saved) return [];
  try {
    const cart = JSON.parse(saved);
    if (Array.isArray(cart)) return cart;
  } catch (_e) {
    // ignore invalid JSON
  }
  return [];
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + (item.quantity || 0), 0);
  $("#cart-count").text(count);
}

function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity = (existing.quantity || 0) + quantity;
  } else {
    cart.push({ id: productId, quantity: quantity });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

function updateCartQuantity(productId, quantity) {
  const cart = getCart();
  const target = cart.find((item) => item.id === productId);
  if (!target) return;
  target.quantity = Math.max(0, parseInt(quantity, 10) || 0);
  if (target.quantity === 0) {
    return removeFromCart(productId);
  }
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(STORAGE_CART_KEY);
  updateCartCount();
}

function formatCurrency(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function loadProducts() {
  return $.getJSON("data/products.json");
}

function findProductById(products, id) {
  return products.find((p) => p.id === id);
}

function showToast(title, message) {
  const toastId = `toast-${Date.now()}`;
  const html = `
    <div class="toast align-items-center text-bg-primary border-0" role="alert" aria-live="assertive" aria-atomic="true" id="${toastId}">
      <div class="d-flex">
        <div class="toast-body">
          <strong>${title}</strong><br />
          ${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>
  `;
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.bottom = "1rem";
  container.style.right = "1rem";
  container.style.zIndex = "1080";
  container.innerHTML = html;
  document.body.appendChild(container);
  const toastEl = container.querySelector(".toast");
  const toast = new bootstrap.Toast(toastEl, { delay: 2200 });
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => container.remove());
}
