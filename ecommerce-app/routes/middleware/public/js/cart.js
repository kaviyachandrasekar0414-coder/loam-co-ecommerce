function showAlert(message, type = 'error') {
  const slot = document.getElementById('alert-slot');
  slot.innerHTML = `<div class="alert alert-${type}">${escapeHtml(message)}</div>`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cartItemRow(item) {
  return `
    <div class="cart-item" data-id="${item.id}">
      <div class="media">${item.image}</div>
      <div>
        <div class="name">${escapeHtml(item.name)}</div>
        <div class="unit-price">${money(item.price)} each</div>
        <button class="remove-link" data-remove="${item.id}">Remove</button>
      </div>
      <div class="qty-control">
        <button type="button" data-decrement="${item.id}">−</button>
        <input type="number" min="1" max="${item.stock}" value="${item.quantity}" data-qty="${item.id}">
        <button type="button" data-increment="${item.id}">+</button>
      </div>
      <div class="price">${money(item.price * item.quantity)}</div>
    </div>
  `;
}

function checkoutForm(total) {
  return `
    <div class="summary-card">
      <h3>Order summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>${money(total)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>Free</span></div>
      <div class="summary-row summary-total"><span>Total</span><span>${money(total)}</span></div>

      <form id="checkout-form" style="margin-top:20px">
        <div class="field">
          <label for="shippingName">Full name</label>
          <input id="shippingName" required>
        </div>
        <div class="field">
          <label for="shippingAddress">Street address</label>
          <input id="shippingAddress" required>
        </div>
        <div class="field">
          <label for="shippingCity">City</label>
          <input id="shippingCity" required>
        </div>
        <div class="field">
          <label for="shippingZip">ZIP / postal code</label>
          <input id="shippingZip" required>
        </div>
        <button class="btn btn-gold btn-block" type="submit">Place order</button>
      </form>
    </div>
  `;
}

async function refreshCart() {
  const root = document.getElementById('cart-root');

  if (!getToken()) {
    root.innerHTML = `
      <div class="empty-state">
        <h3>You're not logged in</h3>
        <p>Log in to view your cart and check out.</p>
        <a class="btn btn-primary" href="/login.html?next=/cart.html">Log in</a>
      </div>`;
    return;
  }

  try {
    const { items, total } = await api('/cart');
    if (items.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is empty</h3>
          <p>Browse our plants, pots, and tools to find something for your space.</p>
          <a class="btn btn-primary" href="/index.html">Shop products</a>
        </div>`;
      return;
    }

    root.innerHTML = `
      <div class="cart-layout">
        <div class="cart-items">${items.map(cartItemRow).join('')}</div>
        ${checkoutForm(total)}
      </div>
    `;
    attachCartHandlers();
  } catch (err) {
    root.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

async function updateQty(id, qty) {
  try {
    await api(`/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity: qty }) });
    await refreshCart();
    renderNav();
  } catch (err) {
    showAlert(err.message);
    refreshCart();
  }
}

function attachCartHandlers() {
  document.querySelectorAll('[data-increment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.querySelector(`[data-qty="${btn.dataset.increment}"]`);
      const next = Math.min(parseInt(input.max, 10), parseInt(input.value, 10) + 1);
      updateQty(btn.dataset.increment, next);
    });
  });
  document.querySelectorAll('[data-decrement]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.querySelector(`[data-qty="${btn.dataset.decrement}"]`);
      const next = Math.max(1, parseInt(input.value, 10) - 1);
      updateQty(btn.dataset.decrement, next);
    });
  });
  document.querySelectorAll('[data-qty]').forEach((input) => {
    input.addEventListener('change', () => {
      updateQty(input.dataset.qty, Math.max(1, parseInt(input.value, 10) || 1));
    });
  });
  document.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/cart/${btn.dataset.remove}`, { method: 'DELETE' });
        await refreshCart();
        renderNav();
      } catch (err) {
        showAlert(err.message);
      }
    });
  });

  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Placing order…';
      try {
        const { order } = await api('/orders', {
          method: 'POST',
          body: JSON.stringify({
            shippingName: document.getElementById('shippingName').value,
            shippingAddress: document.getElementById('shippingAddress').value,
            shippingCity: document.getElementById('shippingCity').value,
            shippingZip: document.getElementById('shippingZip').value,
          }),
        });
        window.location.href = `/orders.html?placed=${order.id}`;
      } catch (err) {
        showAlert(err.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Place order';
      }
    });
  }
}

refreshCart();
