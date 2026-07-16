let currentCategory = '';
let searchTimer = null;

function productCard(p) {
  const low = p.stock > 0 && p.stock <= 5;
  const out = p.stock === 0;
  return `
    <div class="product-card">
      <span class="product-tag">${escapeHtml(p.category)}</span>
      <a href="/product.html?id=${p.id}">
        <div class="product-media">${p.image}</div>
        <div class="product-body">
          <h3>${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.description)}</p>
          <div class="product-foot">
            <span class="price">${money(p.price)}</span>
            <span class="stock-note ${low ? 'low' : ''}">${out ? 'Out of stock' : low ? `Only ${p.stock} left` : 'In stock'}</span>
          </div>
        </div>
      </a>
    </div>
  `;
}

async function loadCategories() {
  const { categories } = await api('/products/categories');
  const row = document.getElementById('filter-row');
  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = 'filter-pill';
    btn.dataset.category = cat;
    btn.textContent = cat;
    row.insertBefore(btn, document.getElementById('search-box'));
  });

  row.addEventListener('click', (e) => {
    if (!e.target.matches('.filter-pill')) return;
    document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    e.target.classList.add('active');
    currentCategory = e.target.dataset.category || '';
    loadProducts();
  });
}

async function loadProducts() {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<p>Loading products…</p>';
  const search = document.getElementById('search-box').value.trim();

  const params = new URLSearchParams();
  if (currentCategory) params.set('category', currentCategory);
  if (search) params.set('search', search);

  try {
    const { products } = await api(`/products?${params.toString()}`);
    if (products.length === 0) {
      grid.innerHTML = `<div class="empty-state"><h3>No products found</h3><p>Try a different search or category.</p></div>`;
      return;
    }
    grid.innerHTML = products.map(productCard).join('');
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

document.getElementById('search-box').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadProducts, 300);
});

loadCategories().then(loadProducts);
