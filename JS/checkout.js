/*
  checkout.js
  Handles the checkout simulation.
*/

function initCheckoutPage() {
  const cart = getCart();
  if (!cart.length) {
    $("#checkout-content").html(
      `
      <div class="empty-state text-center">
        <h3>Your cart is empty</h3
        <p class="text-muted">Add items to your cart before checking out.</p>
        <a href="products.html" class="btn btn-primary">Browse Products</a>
      </div>
      `
    );
    return;
  }

  loadProducts().then((products) => {
    const items = cart
      .map((cartItem) => {
        const product = findProductById(products, cartItem.id);
        if (!product) return null;
        return {
          ...product,
          quantity: cartItem.quantity,
          subtotal: product.price * cartItem.quantity,
        };
      })
      .filter(Boolean);

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    const itemsHtml = items
      .map((item) => {
        return `
          <div class="d-flex justify-content-between align-items-start border-bottom py-2">
            <div>
              <div class="fw-semibold">${item.name}</div>
              <div class="text-muted-small">Qty: ${item.quantity} × ${formatCurrency(item.price)}</div>
            </div>
            <div class="fw-semibold">${formatCurrency(item.subtotal)}</div>
          </div>
        `;
      })
      .join("");

    $("#checkout-content").html(
      `
      <div class="row">
        <div class="col-lg-6">
          <div class="card mb-4">
            <div class="card-body">
              <h3 class="h5 mb-3">Your Information</h3>
              <form id="checkout-form" novalidate>
                <div class="mb-3">
                  <label for="customer-name" class="form-label">Name</label>
                  <input type="text" class="form-control" id="customer-name" required />
                  <div class="invalid-feedback">Please enter your name.</div>
                </div>
                <div class="mb-3">
                  <label for="customer-email" class="form-label">Email</label>
                  <input type="email" class="form-control" id="customer-email" required />
                  <div class="invalid-feedback">Please enter a valid email address.</div>
                </div>
                <div class="mb-3">
                  <label for="customer-address" class="form-label">Shipping Address</label>
                  <textarea class="form-control" id="customer-address" rows="3" required></textarea>
                  <div class="invalid-feedback">Please enter a shipping address.</div>
                </div>
                <button type="submit" class="btn btn-primary">Place order</button>
              </form>
            </div>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="card mb-4">
            <div class="card-body">
              <h3 class="h5 mb-3">Order Summary</h3>
              ${itemsHtml}
              <div class="d-flex justify-content-between mt-3 pt-2 border-top">
                <span class="fw-semibold">Total</span>
                <span class="fw-semibold">${formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
    );

    $("#checkout-form").on("submit", function (event) {
      event.preventDefault();
      const form = this;
      if (!form.checkValidity()) {
        $(form).addClass("was-validated");
        return;
      }

      const order = {
        name: $("#customer-name").val().trim(),
        email: $("#customer-email").val().trim(),
        address: $("#customer-address").val().trim(),
        items,
        total,
        placedAt: new Date().toISOString(),
      };

      clearCart();
      renderOrderConfirmation(order);
    });
  });
}

function renderOrderConfirmation(order) {
  $("#checkout-content").html(
    `
    <div class="card text-center">
      <div class="card-body">
        <h2 class="card-title">Thank you for your order!</h2>
        <p class="card-text">Your order has been placed successfully. A confirmation has been sent to <strong>${order.email}</strong>.</p>
        <div class="mb-4">
          <p class="mb-1"><strong>Name:</strong> ${order.name}</p>
          <p class="mb-1"><strong>Address:</strong> ${order.address}</p>
          <p class="mb-1"><strong>Order total:</strong> ${formatCurrency(order.total)}</p>
        </div>
        <a href="products.html" class="btn btn-primary">Continue shopping</a>
      </div>
    </div>
  `
  );
}
