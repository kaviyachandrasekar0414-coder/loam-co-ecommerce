const params = new URLSearchParams(window.location.search);
const productId = params.get('id');

function showAlert(message, type = 'error') {
  const slot = document.getElementById('alert-slot');
  slot.innerHTML = `<div class="alert alert-${type}">${escapeHtml(message)}</div>`;
  setTimeout(() => { slot.innerHTML = ''; }, 4000);
}

async function loadProduct() {
  const grid = document.getElementById('detail-grid');
  if (!productId) {
    grid.innerHTML = `<div class="empty-state"><h3>Product not found</h3></div>`;
    return;
  }
  try {
    const { product: p } = await api(`/products/${productId}`);
    document.title = `${p.name} — Loam & Co.`;
    const out = p.stock === 0;

    grid.innerHTML = `
      <div class="detail-media">${p.image}</div>
      <div class="detail-info">
        <span class="eyebrow">${escapeHtml(p.category)}</span>
        <h1>${escapeHtml(p.name)}</h1>
        <div class="detail-price">${money(p.price)}</div>
        <p>${escapeHtml(p.description)}</p>
        <p class="stock-note ${p.stock <= 5 && !out ? 'low' : ''}">
          ${out ? 'Out of stock' : `${p.stock} in stock`}
        </p>
        <div class="qty-row">
          <div class="qty-control">
            <button type="button" id="qty-minus">−</button>
            <input type="number" id="qty-input" value="1" min="1" max="${p.stock}">
            <button type="button" id="qty-plus">+</button>
          </div>
          <button class="btn btn-primary" id="add-to-cart-btn" ${out ? 'disabled' : ''}>
            ${out ? 'Out of stock' : 'Add to cart'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('qty-minus').addEventListener('click', () => {
      const input = document.getElementById('qty-input');
      input.value = Math.max(1, parseInt(input.value, 10) - 1);
    });
    document.getElementById('qty-plus').addEventListener('click', () => {
      const input = document.getElementById('qty-input');
      input.value = Math.min(p.stock, parseInt(input.value, 10) + 1);
    });

    document.getElementById('add-to-cart-btn').addEventListener('click', async () => {
      if (!getToken()) {
        window.location.href = `/login.html?next=/product.html?id=${p.id}`;
        return;
      }
      const qty = parseInt(document.getElementById('qty-input').value, 10) || 1;
      try {
        await api('/cart', { method: 'POST', body: JSON.stringify({ productId: p.id, quantity: qty }) });
        showAlert('Added to cart.', 'success');
        renderNav();
      } catch (err) {
        showAlert(err.message);
      }
    });
  } catch (err) {
    grid.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>${escapeHtml(err.message)}</p></div>`;
  }
}

loadProduct();
