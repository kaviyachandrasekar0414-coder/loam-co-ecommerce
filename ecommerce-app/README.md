# Loam & Co. — a simple full-stack e-commerce store

A demo online store (plants, pots & garden tools) built with **Express.js**, **SQLite** (via `better-sqlite3`), and plain **HTML/CSS/JS** on the frontend. Built to satisfy a typical "Task 1: Simple E-commerce Store" brief: product listings, product detail pages, shopping cart, user registration/login, order processing, and a database for products/users/orders.

## Features

- **Product catalog** — grid of products with category filter and live search
- **Product detail page** — full description, price, stock, quantity picker
- **Auth** — register / log in with hashed passwords (bcrypt) + JWT sessions
- **Cart** — add/update/remove items, persisted per user in the database
- **Checkout / order processing** — collects shipping details, validates stock, creates an order + order line items in a single DB transaction, decrements stock, clears the cart
- **Order history** — logged-in users can see their past orders

## Tech stack

| Layer     | Choice |
|-----------|--------|
| Backend   | Node.js + Express.js |
| Database  | SQLite via `better-sqlite3` (single file, zero setup) |
| Auth      | `bcryptjs` for password hashing, `jsonwebtoken` for sessions |
| Frontend  | Vanilla HTML / CSS / JS (no framework, no build step) |

## Project structure

```
ecommerce-app/
├── server.js               # Express app entry point
├── db/
│   ├── database.js         # SQLite connection + schema
│   ├── seed.js             # Sample product data
│   └── store.db            # created automatically on first run
├── middleware/
│   └── auth.js             # JWT auth middleware
├── routes/
│   ├── auth.js              # /api/auth/register, /login, /me
│   ├── products.js          # /api/products, /api/products/:id
│   ├── cart.js               # /api/cart (GET/POST/PUT/DELETE)
│   └── orders.js             # /api/orders (checkout, history, detail)
└── public/                  # static frontend
    ├── index.html            # product listing
    ├── product.html           # product detail
    ├── cart.html               # cart + checkout form
    ├── login.html / register.html
    ├── orders.html             # order history
    ├── css/style.css
    └── js/ (api.js, nav.js, main.js, product.js, cart.js, auth.js, orders.js)
```

## Getting started

**Requirements:** Node.js 18+ and npm.

```bash
cd ecommerce-app
npm install
cp .env.example .env      # then edit JWT_SECRET to something random
npm run seed               # populates the database with 12 sample products
npm start
```

Open **http://localhost:3000** in your browser.

> `better-sqlite3` compiles a small native binding during `npm install`. If your environment doesn't have build tools, install them first (`sudo apt install build-essential python3` on Debian/Ubuntu, or use `npm install --build-from-source=false` if a prebuilt binary is available for your platform).

## How it works

1. **Browse** products on the homepage, filter by category or search.
2. **Register / log in** — passwords are hashed with bcrypt, and a JWT is issued and stored in `localStorage`, sent as `Authorization: Bearer <token>` on every API call.
3. **Add to cart** — cart rows are stored per-user in the `cart_items` table (not `localStorage`), so your cart follows you across devices/browsers as long as you're logged in.
4. **Check out** — fill in shipping details on the cart page. The server re-validates stock, then in a single database transaction: creates the `orders` row, creates `order_items` rows, decrements `products.stock`, and clears the cart.
5. **View order history** on the Orders page.

## API reference

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | – | Create an account |
| POST | `/api/auth/login` | – | Log in, returns JWT |
| GET  | `/api/auth/me` | ✓ | Current user |
| GET  | `/api/products` | – | List products (`?category=`, `?search=`) |
| GET  | `/api/products/categories` | – | Distinct categories |
| GET  | `/api/products/:id` | – | Product detail |
| GET  | `/api/cart` | ✓ | Current user's cart |
| POST | `/api/cart` | ✓ | Add item `{ productId, quantity }` |
| PUT  | `/api/cart/:id` | ✓ | Update quantity `{ quantity }` |
| DELETE | `/api/cart/:id` | ✓ | Remove item |
| POST | `/api/orders` | ✓ | Place order `{ shippingName, shippingAddress, shippingCity, shippingZip }` |
| GET  | `/api/orders` | ✓ | Order history |
| GET  | `/api/orders/:id` | ✓ | Order detail |

## Extending it

- Add an **admin panel** to create/edit products (currently seeded via `db/seed.js`).
- Add **product images** (currently emoji placeholders) by storing image URLs and swapping `.product-media`'s content for an `<img>` tag.
- Add **payment integration** (Stripe test mode) inside the `/api/orders` POST handler before creating the order.
- Swap SQLite for Postgres/MySQL by replacing `db/database.js` — the rest of the app talks to it through plain SQL, so the change is isolated.

## Notes

This was built and syntax-checked in a sandboxed environment without internet access, so `npm install` and a live run could not be executed here — install and run it locally following the steps above.
