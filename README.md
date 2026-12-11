# Quick Connect — Hyperlocal City Discovery, Ordering & Booking Platform

Quick Connect is a full-stack **MERN** (MongoDB, Express.js, React + Vite, Node.js) web application designed for newcomers moving to a city. It provides a single platform to discover verified neighborhood essentials—shopkeepers, daily essentials, salons, banks, cabs, autos, personal drivers, and hotels—supporting **Home Delivery**, **Pick up from Shop**, and instant ride/service bookings.

---

## Core Features

### 1. Customer Experience
- **Discovery Home**: Filter providers by city, locality/area, search query, category (`Shopkeeper`, `Daily Essentials`, `Salon`, `Bank`, `Cab`, `Auto`, `Driver`, `Hotel`), and fulfillment capability (`Home Delivery`, `Shop Pickup`, `Verified`).
- **Vendor Storefront**: View full business details, operating hours, ratings, community reviews, and live product/service/ride catalogs.
- **Cart & Checkout**: Persistent shopping cart grouped by vendor with an explicit **Home Delivery** (saved address selector + add new address) vs. **Pick up from Shop** toggle.
- **Quick-Booking Modal**: Dedicated booking flow for **Cabs, Autos, Drivers** (pickup/drop locations & schedule) and **Salons, Banks, Hotels** (date/time slot & unit count).
- **Account Hub**: Visual step-by-step order status tracker, pending order cancellation, saved address book, profile management, and vendor review submission.

### 2. Vendor Dashboard
- **KPI Overview**: Total orders & bookings, pending requests, total revenue, and active inventory count.
- **Order & Booking Management**: Live queue showing customer contact info, **Home Delivery vs. Pick up from Shop** badges, delivery/route details, and one-click status transitions (`Confirmed`, `Preparing`, `Ready for Pickup`, `Out for Delivery`, `Completed`, `Cancelled`).
- **Inventory & Service Manager**: Full CRUD for products, services, and rides, including stock count, pricing, units, and availability toggles.
- **Business Profile Editor**: Update business info, operating hours, location, and delivery/pickup support.

### 3. Admin Control Plane
- **Platform Analytics**: KPIs (`Total Customers`, `Total Vendors`, `Total Orders`, `Gross Platform Value`), category breakdown, and recent activity feed.
- **Vendor & Customer Management**: Search/filter vendors by city or category, approve/verify vendors, and suspend or activate accounts.
- **Global Order Monitor**: Inspect all platform orders and bookings across statuses and fulfillment methods.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Axios, React Hot Toast, Context API
- **Backend**: Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), bcryptjs, express-validator, dotenv, cors
- **Database**: MongoDB (Atlas or local `mongodb://127.0.0.1:27017/quickconnect`)

---

## Project Structure

```text
├── server/
│   ├── config/db.js              # MongoDB connection setup
│   ├── controllers/              # Route business logic
│   ├── middleware/authMiddleware.js # JWT auth, RBAC & request validation
│   ├── models/                   # User, Vendor, Item, Order, Review schemas
│   ├── routes/                   # Express REST API routers
│   ├── seed.js                   # Standard demo dataset seeder
│   ├── seedRandom.js             # Extended randomized dataset seeder
│   ├── server.js                 # Express server entry point
│   └── .env.example
└── client/
    ├── src/
    │   ├── components/           # Navbar, VendorCard, CartDrawer, Modals, Trackers
    │   ├── context/              # AuthContext & CartContext
    │   ├── layouts/              # CustomerLayout & DashboardLayout
    │   ├── pages/                # Discovery, Storefront, Checkout, Account, Vendor & Admin Dashboards
    │   ├── services/api.js       # Axios client & API helpers
    │   └── utils/categories.js   # Category metadata, currency & status helpers
    └── .env.example
```

---

## Database Collections (Mongoose)

1. **`User`**: `name`, `email`, `password` (hashed), `phone`, `role` (`customer | vendor | admin`), `addresses[]`, `isActive`
2. **`Vendor`**: `userId` (ref `User`), `businessName`, `category`, `description`, `address`, `city`, `area`, `phone`, `operatingHours`, `rating`, `reviewCount`, `imageUrl`, `isVerified`, `supportsDelivery`, `supportsPickup`
3. **`Item`**: `vendorId` (ref `Vendor`), `name`, `type` (`product | service | ride`), `description`, `price`, `quantity`, `unit`, `isAvailable`, `imageUrl`
4. **`Order`**: `customerId` (ref `User`), `vendorId` (ref `Vendor`), `items[]`, `totalAmount`, `orderType`, `fulfillmentMethod`, `deliveryAddress`, `pickupLocation`, `dropLocation`, `scheduledTime`, `status`, `paymentStatus`
5. **`Review`**: `customerId` (ref `User`), `vendorId` (ref `Vendor`), `rating` (1–5), `comment`

---

## API Endpoints Overview

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Users**: `PUT /api/users/profile`, `POST /api/users/addresses`, `DELETE /api/users/addresses/:addressId`
- **Vendors**: `GET /api/vendors`, `GET /api/vendors/filters`, `GET /api/vendors/:id`, `GET /api/vendors/me`, `PUT /api/vendors/me`
- **Items**: `GET /api/items/vendor/:vendorId`, `GET /api/items/my`, `POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id`
- **Orders**: `POST /api/orders`, `GET /api/orders/my`, `PATCH /api/orders/:id/cancel`, `GET /api/orders/vendor`, `PATCH /api/orders/:id/status`
- **Reviews**: `GET /api/reviews/vendor/:vendorId`, `POST /api/reviews`
- **Admin**: `GET /api/admin/analytics`, `GET /api/admin/vendors`, `PATCH /api/admin/vendors/:id/verify`, `GET /api/admin/customers`, `PATCH /api/admin/users/:userId/toggle-active`, `GET /api/admin/orders`

---

## Local Setup & Running

### 1. Environment Variables
Create `.env` files from the provided templates:

```bash
# Backend (/server/.env)
cp server/.env.example server/.env

# Frontend (/client/.env)
cp client/.env.example client/.env
```

Update `MONGO_URI` and `JWT_SECRET` in `server/.env` if needed.

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed Sample Data

```bash
cd server

# Standard curated dataset (10 vendors across 8 categories)
npm run seed

# Or extended randomized dataset (16 vendors, 6 customers, 24 orders, 31 reviews)
npm run seed:random
```

### 4. Start Development Servers

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend Client (http://localhost:5173)
cd client
npm run dev
```

---

## Demo Credentials

All seeded demo accounts use the password **`Password123!`**:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `aarav@quickconnect.io` | `Password123!` |
| **Vendor** | `neomart@quickconnect.io` | `Password123!` |
| **Admin** | `admin@quickconnect.io` | `Password123!` |

*(You can also fill any of these with one click on the `/login` page.)*
