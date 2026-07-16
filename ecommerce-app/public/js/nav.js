async function renderNav() {
  const user = getUser();
  const navUser = document.getElementById('nav-user');
  const cartCount = document.getElementById('cart-count');

  if (user) {
    navUser.innerHTML = `
      <span class="nav-user">Hi, ${escapeHtml(user.name.split(' ')[0])}</span>
      <a href="/orders.html">Orders</a>
      <a href="#" id="logout-link">Log out</a>
    `;
    document.getElementById('logout-link').addEventListener('click', (e) => {
      e.preventDefault();
      clearSession();
      window.location.href = '/index.html';
    });

    try {
      const { items } = await api('/cart');
      const count = items.reduce((sum, i) => sum + i.quantity, 0);
      cartCount.textContent = count > 0 ? count : '';
    } catch (err) {
      // not logged in or network issue — ignore silently for the badge
    }
  } else {
    navUser.innerHTML = `<a href="/login.html">Log in</a> <a href="/register.html">Sign up</a>`;
    cartCount.textContent = '';
  }
}

document.addEventListener('DOMContentLoaded', renderNav);
