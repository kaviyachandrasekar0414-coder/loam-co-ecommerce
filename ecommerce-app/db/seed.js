const db = require('./database');

const products = [
  { name: 'Fiddle Leaf Fig', description: 'A statement floor plant with broad, glossy leaves. Bright, indirect light and weekly watering keep it thriving.', price: 48.00, category: 'Plants', image: '🌿', stock: 14 },
  { name: 'Terracotta Pot, 8"', description: 'Hand-thrown unglazed terracotta with a drainage hole and matching saucer.', price: 22.00, category: 'Pots', image: '🪴', stock: 30 },
  { name: 'Snake Plant', description: 'Nearly indestructible, low-light tolerant, and one of the best air-purifying plants around.', price: 26.00, category: 'Plants', image: '🌱', stock: 22 },
  { name: 'Copper Watering Can', description: '1.5L brushed copper watering can with a long spout for precise, tidy watering.', price: 34.00, category: 'Tools', image: '🚿', stock: 18 },
  { name: 'Monstera Deliciosa', description: 'Iconic split-leaf philodendron. Loves humidity and a moss pole to climb.', price: 39.00, category: 'Plants', image: '🍃', stock: 10 },
  { name: 'Ceramic Planter, Sand', description: 'Matte sand-glazed stoneware planter, 6", fits most desk and shelf plants.', price: 28.00, category: 'Pots', image: '🏺', stock: 25 },
  { name: 'Hand Trowel Set', description: 'Forged steel trowel and cultivator with oiled ash handles. Built to last decades.', price: 19.00, category: 'Tools', image: '🛠️', stock: 40 },
  { name: 'Pothos, Golden', description: 'Fast-growing trailing vine, perfect for shelves and hanging baskets. Very forgiving.', price: 18.00, category: 'Plants', image: '🌿', stock: 35 },
  { name: 'Woven Plant Basket', description: 'Hand-woven seagrass basket sleeve, fits pots up to 10" in diameter.', price: 24.00, category: 'Decor', image: '🧺', stock: 20 },
  { name: 'Pruning Shears', description: 'Bypass pruning shears with a locking mechanism, ideal for stems up to 1/2".', price: 21.00, category: 'Tools', image: '✂️', stock: 28 },
  { name: 'ZZ Plant', description: 'Waxy, upright leaves and near-zero maintenance. Tolerates low light and neglect.', price: 32.00, category: 'Plants', image: '🪴', stock: 16 },
  { name: 'Plant Mister', description: 'Fine-mist glass spray bottle for humidity-loving plants like ferns and calathea.', price: 16.00, category: 'Tools', image: '💦', stock: 33 },
];

const insert = db.prepare(`
  INSERT INTO products (name, description, price, category, image, stock)
  VALUES (@name, @description, @price, @category, @image, @stock)
`);

const seed = db.transaction((rows) => {
  db.prepare('DELETE FROM products').run();
  for (const row of rows) insert.run(row);
});

seed(products);
console.log(`Seeded ${products.length} products into store.db`);
