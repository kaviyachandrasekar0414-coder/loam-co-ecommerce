const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function getCart(userId) {
  return db
    .prepare(
      `SELECT c.id, c.quantity, p.id AS product_id, p.name, p.price, p.image, p.stock
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?
       ORDER BY c.id DESC`
    )
    .all(userId);
}

router.get('/', (req, res) => {
  const items = getCart(req.user.id);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ items, total });
});

router.post('/', (req, res) => {
  const { productId, quantity } = req.body;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  if (product.stock < qty) {
    return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
  }

  const existing = db
    .prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?')
    .get(req.user.id, productId);

  if (existing) {
    const newQty = existing.quantity + qty;
    if (newQty > product.stock) {
      return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
    }
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)').run(
      req.user.id,
      productId,
      qty
    );
  }

  const items = getCart(req.user.id);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.status(201).json({ items, total });
});

router.put('/:id', (req, res) => {
  const { quantity } = req.body;
  const qty = parseInt(quantity, 10);

  const item = db
    .prepare('SELECT * FROM cart_items WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);
  if (!item) {
    return res.status(404).json({ error: 'Cart item not found.' });
  }

  if (!qty || qty < 1) {
    db.prepare('DELETE FROM cart_items WHERE id = ?').run(item.id);
  } else {
    const product = db.prepare('SELECT stock FROM products WHERE id = ?').get(item.product_id);
    if (qty > product.stock) {
      return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
    }
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(qty, item.id);
  }

  const items = getCart(req.user.id);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ items, total });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  const items = getCart(req.user.id);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ items, total });
});

module.exports = router;
