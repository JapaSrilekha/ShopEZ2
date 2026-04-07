/*
  products.js
  Handles product listing and product detail pages.
*/

let _allProducts = [];

function renderProductCard(product) {
  return `
    <div class="col-sm-6 col-md-4 col-lg-3 mb-4">
      <div class="card h-100 shadow-sm">
        <img src="${product.image}" class="card-img-top" alt="${product.name}" />
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${product.name}</h5>
          <p class="card-text text-muted mb-3">${formatCurrency(product.price)}</p>
          <div class="mt-auto">
            <a href="product-details.html?id=${product.id}" class="btn btn-outline-primary mb-2">View details</a>
            <button type="button" class="btn btn-primary w-100 btn-add-to-cart" data-product-id="${product.id}">Add to cart</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderProducts(products) {
  if (!products.length) {
    $("#product-list").html(
      '<div class="col-12"><div class="alert alert-warning">No products match your search. Try another keyword.</div></div>'
    );
    return;
  }
  const html = products.map(renderProductCard).join("");
  $("#product-list").html(html);
}

function initHomePage() {
  loadProducts()
    .then((products) => {
      const featured = products.slice(0, 4);
      const html = featured.map(renderProductCard).join("");
      $("#featured-products").html(html);
    })
    .catch(() => {
      $("#featured-products").html("<div class='col-12'><div class='alert alert-danger'>Unable to load products.</div></div>");
    });
}

function initProductsPage() {
  loadProducts()
    .then((products) => {
      _allProducts = products;
      renderProducts(products);
      initSearch();
    })
    .catch(() => {
      $("#product-list").html("<div class='col-12'><div class='alert alert-danger'>Unable to load products.</div></div>");
    });
}

function initSearch() {
  $(document).on("input", "#product-search", function () {
    const term = $(this).val().trim().toLowerCase();
    const filtered = _allProducts.filter((product) => {
      return (
        product.name.toLowerCase().includes(term) ||
        (product.description || "").toLowerCase().includes(term)
      );
    });
    renderProducts(filtered);
  });
}

function initProductDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get("id");
  const productId = rawId ? parseInt(rawId, 10) : NaN;
  if (!productId) {
    renderProductNotFound();
    return;
  }

  loadProducts()
    .then((products) => {
      const product = findProductById(products, productId);
      if (!product) {
        renderProductNotFound();
        return;
      }
      renderProductDetails(product);
    })
    .catch(() => {
      renderProductNotFound();
    });
}

function renderProductNotFound() {
  $("#product-details").html(
    `
      <div class="col-12">
        <div class="alert alert-warning">
          Product not found. <a href="products.html" class="alert-link">Browse products</a>.
        </div>
      </div>
    `
  );
}

function renderProductDetails(product) {
  const html = `
    <div class="col-12 mb-4">
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb mb-0">
          <li class="breadcrumb-item"><a href="index.html">Home</a></li>
          <li class="breadcrumb-item"><a href="products.html">Products</a></li>
          <li class="breadcrumb-item active" aria-current="page">${product.name}</li>
        </ol>
      </nav>
    </div>
    <div class="col-12 col-lg-5 mb-4 mb-lg-0">
      <div class="card">
        <img src="${product.image}" class="card-img-top" alt="${product.name}" />
      </div>
    </div>
    <div class="col-12 col-lg-7">
      <div class="card shadow-sm">
        <div class="card-body">
          <h2 class="card-title">${product.name}</h2>
          <p class="text-muted mb-2">${formatCurrency(product.price)}</p>
          <p class="card-text">${product.description}</p>
          <div class="d-flex flex-column flex-sm-row gap-2 align-items-start align-items-sm-center">
            <div class="input-group" style="max-width: 140px;">
              <span class="input-group-text">Qty</span>
              <input type="number" min="1" step="1" value="1" class="form-control" id="product-qty" />
            </div>
            <button class="btn btn-primary" id="add-to-cart-btn">Add to cart</button>
          </div>
          <p class="mt-3 text-muted small">Add the product to your cart and proceed to checkout when ready.</p>
        </div>
      </div>
    </div>
  `;
  $("#product-details").html(html);

  $("#add-to-cart-btn").on("click", function () {
    const quantity = parseInt($("#product-qty").val(), 10) || 1;
    addToCart(product.id, quantity);
    showToast("Added to cart", `${product.name} (${quantity} qty) has been added to your cart.`);
  });
}

$(document).on("click", ".btn-add-to-cart", function () {
  const id = parseInt($(this).data("product-id"), 10);
  if (!id) return;
  addToCart(id, 1);
  showToast("Added to cart", "Product has been added to your cart.");
});

