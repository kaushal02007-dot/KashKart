# KashKart - E-Commerce & Order Management System (MERN)

A full-stack shopping platform: customers browse, search, filter, wishlist, checkout and track orders; admins manage products, categories, inventory, orders and customers from a protected dashboard.

**Stack:** React 18 + Vite, Tailwind CSS, React Router, Axios, Context API, Lucide, Recharts · Node, Express, MongoDB/Mongoose, JWT, bcryptjs, Multer + Cloudinary, PDFKit.

## Demo accounts (after seeding)
| Role | Email | Password |
|---|---|---|
| Admin | admin@kashkart.com | Admin@123 |
| Customer | customer@kashkart.com | Customer@123 |

## Project structure
```
kashkart/
├── client/                      React app (Vercel)
│   └── src/
│       ├── components/          Navbar, Footer, ProductCard, Rating, Skeleton, Modal, EmptyState, ProtectedRoute
│       ├── context/             Auth, Cart, Wishlist, Toast providers (global state)
│       ├── hooks/               useFetch (GET + loading/error), useDebounce
│       ├── layouts/             MainLayout (storefront), AdminLayout (sidebar dashboard)
│       ├── pages/               Home, Products, ProductDetails, Cart, Wishlist, Login, Register,
│       │                        Checkout, MyOrders, OrderDetails, Profile
│       │   └── admin/           Dashboard, AdminProducts, AdminCategories, AdminOrders,
│       │                        AdminCustomers, AdminInventory
│       ├── services/api.js      Axios instance + JWT interceptor
│       └── utils/format.js      Currency/date helpers
└── server/                      Express API (Render)
    ├── config/db.js             MongoDB connection
    ├── models/                  User, Product, Category, Cart, Wishlist, Order, Review
    ├── controllers/             Business logic per resource
    ├── routes/                  REST routes
    ├── middleware/              auth (protect/adminOnly), upload (Multer), error handler
    ├── utils/                   cloudinary, generateToken, seed.js
    └── server.js                App entry, CORS, route mounting
```

## Run locally
Prerequisites: Node 18+, a MongoDB Atlas cluster (or local MongoDB).

```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # then fill MONGO_URI and JWT_SECRET
npm run seed                # sample categories, products, admin + customer
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```
Cloudinary keys are optional locally: in the admin product form you can paste image URLs instead of uploading files.

## API reference
| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` · `PUT /api/auth/profile` |
| Products | `GET /api/products` (search, category, minPrice, maxPrice, sort, inStock, featured, page, limit) · `GET /:id` · `POST` `PUT /:id` `DELETE /:id` (admin, multipart) |
| Categories | `GET` · `POST` `PUT /:id` `DELETE /:id` (admin) |
| Cart | `GET` · `POST {productId, quantity}` · `PUT /:productId {quantity}` · `DELETE /:productId` |
| Wishlist | `GET` · `POST {productId}` · `DELETE /:productId` |
| Orders | `POST` · `GET /my-orders` · `GET /:id` · `GET /:id/invoice` (PDF) · `GET` (admin) · `PUT /:id/status` |
| Reviews | `POST` · `GET /:productId` · `GET /:productId/eligibility` |
| Admin | `GET /api/admin/dashboard` · `/analytics` · `/customers` · `/customers/:id/orders` · `PUT /customers/:id` |

## Security and business rules (good viva talking points)
- Passwords hashed with **bcrypt** (pre-save hook); never returned (`select: false`).
- **JWT** in `Authorization: Bearer`; `protect` middleware verifies it and rejects deactivated users.
- **RBAC:** `adminOnly` guards every admin route; users can only view their own orders; the frontend `ProtectedRoute adminOnly` is UX only, the backend is the real gate. Registration always creates `customer`.
- **Totals are computed on the server** from the server-side cart and DB prices (client prices are never trusted). Shipping ₹49 (free ≥ ₹999) + 5% GST.
- **Stock safety:** atomic `findOneAndUpdate({stock: {$gte: qty}})` prevents overselling; stock can't go negative (schema `min: 0`); failed orders roll back reserved stock; cancelling restores stock.
- **Reviews:** only for products in a *Delivered* order; unique index `(user, product)` blocks duplicates; average rating recalculated.
- **Low stock:** each product has `lowStockThreshold`; alerts show as a bell badge, dashboard widget and highlighted Inventory rows.
- CORS limited to `CLIENT_URL`; secrets live only in server env vars; central error handler.

## Deployment
### 1. GitHub
```bash
cd kashkart
git init && git add . && git commit -m "KashKart MERN capstone"
git branch -M main
git remote add origin https://github.com/<you>/kashkart.git
git push -u origin main
```
`.env` files are git-ignored. Never commit secrets.

### 2. MongoDB Atlas
1. Create a free M0 cluster → **Database Access**: add a user with a strong password.
2. **Network Access**: allow `0.0.0.0/0` (Render uses dynamic IPs).
3. Copy the connection string, add `/kashkart` as the database name → this is `MONGO_URI`.
4. Seed once from your machine with that `MONGO_URI` in `server/.env`: `npm run seed`.

### 3. Backend on Render
1. New → **Web Service** → connect the GitHub repo. Root Directory `server`, Build `npm install`, Start `npm start` (or use the included `render.yaml` Blueprint).
2. Environment variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL, no trailing slash; can be added after step 4), optional `CLOUDINARY_*`.
3. Deploy, then open `https://<service>.onrender.com/`: you should see `{"status":"ok"}`. (Free instances sleep; first request can take ~50s.)

### 4. Frontend on Vercel
1. New Project → import the repo → Root Directory `client`, framework Vite (build `npm run build`, output `dist`).
2. Environment variable: `VITE_API_URL=https://<service>.onrender.com/api`.
3. Deploy. `client/vercel.json` rewrites all routes to `index.html` so React Router deep links work.
4. Go back to Render and set `CLIENT_URL=https://<your-app>.vercel.app`, then redeploy (CORS).

## Testing checklist
Register → login → search/filter → add to cart & wishlist → checkout (COD) → view order + download invoice → login as admin → move order to *Delivered* → login as customer and review the product → check dashboard charts, low-stock bell, inventory edits, customer deactivation (deactivated users cannot log in).

## Notes
- Card/UPI payments are simulated for demonstration; COD is the real flow. Integrating Razorpay/Stripe would be the natural extension.
- Newsletter signup is front-end only (toast confirmation).
