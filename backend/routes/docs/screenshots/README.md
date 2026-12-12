# 🛍️ ShopNest

A full-stack electronics e-commerce store built with the **MERN** stack (MongoDB, Express, React, Node.js).

🔗 **Live demo:** https://shopnest-omega-two.vercel.app

> The backend runs on a free Render plan, so the first request after a period of inactivity can take 30–50 seconds while the server wakes up.

## Screenshots

| Home | Shop |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Shop](docs/screenshots/shop.png) |

| Product detail | Admin dashboard |
|---|---|
| ![Product](docs/screenshots/product.png) | ![Admin](docs/screenshots/admin.png) |

## Features

**Customers**
- Register and log in (JWT authentication, hashed passwords)
- Browse products with search, category and brand filters, and sorting
- Product detail page with specifications
- Shopping cart that is saved in the browser
- Checkout with cash on delivery
- "My Orders" page with order status
- Reviews and star ratings (one review per product, verified-purchase badge)
- Price display in **USD or Ethiopian Birr (ETB)**
- Dark and light mode

**Admin**
- Dashboard with revenue, orders, products and users
- Add, edit and delete products
- Upload product images from the device (Cloudinary)
- Manage orders and update their status, with a notification badge for new orders
- Users directory

**Security**
- Passwords hashed with bcrypt
- Role-based access control (user / admin) checked on the server
- Rate limiting on login and register, secure headers (Helmet), CORS allow-list
- Input validation, and prices calculated on the server (never trusted from the client)

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Images | Cloudinary, Multer |
| Hosting | Vercel (frontend), Render (backend) |

## Project structure

```
ShopNest/
├── backend/
│   ├── middleware/     # auth: protect, adminOnly
│   ├── models/         # User, Product, Order, Review
│   ├── routes/         # auth, products, orders, reviews, admin, upload
│   └── server.js
└── frontend/
    └── src/
        ├── components/ # Navbar, Footer, ProductCard, Reviews, ...
        ├── context/    # Auth, Cart, Currency, Theme
        └── pages/      # Home, Shop, ProductDetail, Cart, Checkout, Admin, ...
```

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/products`, `/api/products/:id` | Public |
| POST / PUT / DELETE | `/api/products` | Admin |
| POST | `/api/orders` | Logged in |
| GET | `/api/orders/mine` | Logged in |
| GET / PUT / DELETE | `/api/orders` | Admin |
| GET | `/api/reviews/:productId` | Public |
| POST / DELETE | `/api/reviews/...` | Logged in |
| POST | `/api/upload` | Admin |
| GET | `/api/admin/stats`, `/api/admin/users` | Admin |

## Run it locally

**Requirements:** Node.js 18+, a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, and a free [Cloudinary](https://cloudinary.com) account (only needed for image upload).

```bash
git clone https://github.com/kenaatinaf7-collab/mern_e-commerce.git
cd mern_e-commerce
```

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values
npm start
```

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## Environment variables

`backend/.env`

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `ADMIN_EMAIL` | The account that registers with this email becomes admin |
| `CLIENT_URL` | Frontend URL(s) allowed by CORS, separated by commas |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |

`frontend/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend URL, for example `http://localhost:5000` |
| `VITE_USD_TO_ETB` | USD to ETB exchange rate used for display |

## Deployment

- **Frontend:** Vercel, with the root directory set to `frontend`
- **Backend:** Render web service, with the root directory set to `backend`
- **Database:** MongoDB Atlas

## Author

**Kenaatinaf** — [GitHub](https://github.com/kenaatinaf7-collab)