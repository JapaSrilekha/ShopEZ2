/*
  cart.js
  Handles cart page functionality.
*/

function initCartPage() {
  renderCart();
}

function renderCart() {
  const cart = getCart();
  if (!cart.length) {
    $("#cart-content").html(
      `
      <div class="empty-state text-center">
        <h3>Your cart is empty</h3>
        <p class="text-muted">Add products from the catalog to see them here.</p>
        <a href="products.html" class="btn btn-primary">Browse Products</a>
      </div>
    `
    );
    return;
  }

  loadProducts().then((products) => {
    const rows = cart
      .map((cartItem) => {
        const product = findProductById(products, cartItem.id);
        if (!product) return "";
        const subtotal = product.price * cartItem.quantity;
        return `
          <tr data-product-id="${product.id}">
            <td class="align-middle">
              <div class="d-flex align-items-center">
                <img src="${product.image}" alt="${product.name}" class="me-3" style="width: 70px; height: 70px; object-fit: contain; border-radius: 8px; background: #fff;" />
                <div>
                  <a href="product-details.html?id=${product.id}" class="fw-semibold text-decoration-none">${product.name}</a>
                  <div class="text-muted-small">${formatCurrency(product.price)} each</div>
                </div>
              </div>
            </td>
            <td class="align-middle" style="width: 140px;">
              <input type="number" min="1" step="1" value="${cartItem.quantity}" class="form-control qty-input" data-product-id="${product.id}" />
            </td>
            <td class="align-middle">${formatCurrency(subtotal)}</td>
            <td class="align-middle">
              <button class="btn btn-sm btn-outline-danger btn-remove" data-product-id="${product.id}">Remove</button>
            </td>
          </tr>
        `;
      })
      .join("");

    const total = cart.reduce((sum, cartItem) => {
      const prod = findProductById(products, cartItem.id);
      if (!prod) return sum;
      return sum + prod.price * cartItem.quantity;
    }, 0);

    $("#cart-content").html(
      `
      <div class="table-responsive">
        <table class="table align-middle">
          <thead class="table-light">
            <tr>
              <th scope="col">Product</th>
              <th scope="col" style="width: 140px;">Quantity</th>
              <th scope="col">Subtotal</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 mt-4">
        <div>
          <button class="btn btn-outline-secondary" id="clear-cart">Clear cart</button>
        </div>
        <div class="text-end">
          <div class="fs-5">
            Total: <strong>${formatCurrency(total)}</strong>
          </div>
          <a href="checkout.html" class="btn btn-primary mt-2">Proceed to Checkout</a>
        </div>
      </div>
    `
    );
  });
}

$(document).on("click", ".btn-remove", function () {
  const productId = parseInt($(this).data("product-id"), 10);
  if (!productId) return;
  removeFromCart(productId);
  renderCart();
  showToast("Removed", "Item removed from your cart.");
});

$(document).on("change", ".qty-input", function () {
  const productId = parseInt($(this).data("product-id"), 10);
  const qty = parseInt($(this).val(), 10);
  if (!productId) return;
  updateCartQuantity(productId, qty);
  renderCart();
});

$(document).on("click", "#clear-cart", function () {
  if (!confirm("Clear all items from your cart?")) return;
  clearCart();
  renderCart();
  showToast("Empty cart", "All items have been removed from your cart.");
});
