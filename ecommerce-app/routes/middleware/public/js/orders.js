function orderCard(order, items) {
  const date = new Date(order.created_at).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
  return `
    <div class="order-card">
      <div class="order-head">
        <div>
          <span class="order-id">Order #${order.id}</span>
          <div style="font-size:0.8rem;color:#7A7F72">${date}</div>
        </div>
        <span class="order-status">${escapeHtml(order.status)}</span>
      </div>
      <div style="font-size:0.85rem;color:#5A6155;margin-bottom:8px">
        Shipping to ${escapeHtml(order.shipping_name)}, ${escapeHtml(order.shipping_address)}, ${escapeHtml(order.shipping_city)} ${escapeHtml(order.shipping_zip)}
      </div>
      ${items.map((i) => `
        <div class="order-line">
          <span>${i.quantity} × ${escapeHtml(i.product_name)}</span>
          <span>${money(i.price * i.quantity)}</span>
        </div>
      `).join('')}
      <div class="order-line" style="font-weight:700;border-top:1px solid var(--line);padding-top:8px;margin-top:6px">
        <span>Total</span><span>${money(order.total)}</span>
      </div>
    </div>
  `;
}

async function loadOrders() {
  const root = document.getElementById('orders-root');

  if (!getToken()) {
    root.innerHTML = `
      <div class="empty-state">
        <h3>You're not logged in</h3>
        <p>Log in to see your order history.</p>
        <a class="btn btn-primary" href="/login.html?next=/orders.html">Log in</a>
      </div>`;
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const placedId = params.get('placed');
  if (placedId) {
    document.getElementById('alert-slot').innerHTML =
      `<div class="alert alert-success">Order #${escapeHtml(placedId)} placed successfully. Thank you!</div>`;
  }

  try {
    const { orders } = await api('/orders');
    if (orders.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>No orders yet</h3>
          <p>Once you check out, your orders will show up here.</p>
          <a class="btn btn-primary" href="/index.html">Shop products</a>
        </div>`;
      return;
    }

    const withItems = await Promise.all(
      orders.map(async (order) => {
        const { items } = await api(`/orders/${order.id}`);
        return { order, items };
      })
    );

    root.innerHTML = withItems.map(({ order, items }) => orderCard(order, items)).join('');
  } catch (err) {
    root.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

loadOrders();
