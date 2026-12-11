# Quick Connect — Hyperlocal City Discovery, Ordering & Booking Platform

**Quick Connect** is a full-stack **MERN** (MongoDB, Express.js, React + Vite, Node.js) web application built to help newcomers moving into a city instantly discover and connect with nearby daily essentials, shopkeepers, salons, banks, cabs, autos, personal drivers, and hotels—supporting **Home Delivery**, **Pick up from Shop**, and instant ride or appointment bookings.

- **GitHub Repository**: https://github.com/sanjeevkulkarniofficial/connect_quick_Frigga
- **Local App URL (Frontend)**: `http://localhost:5173`
- **Local API Health Check (Backend)**: `http://localhost:5000/api/health`

---

## Features & Functionality

### 1. Customer Experience
- **Discovery Home**: Top navigation with city and area selectors, live keyword search, category quick-pills (`Shopkeeper`, `Daily Essentials`, `Salon`, `Bank`, `Cab`, `Auto`, `Driver`, `Hotel`), and fulfillment filters (`Home Delivery`, `Shop Pickup`, `Verified Only`).
- **Vendor Storefront**: Full provider profile displaying verified status, average rating, community reviews, operating hours, contact details, and live product/service/ride catalog.
- **Persistent Cart & Checkout**: Vendor-grouped shopping cart drawer with quantity controls and an explicit per-vendor toggle between **Home Delivery** (with saved address selection and inline address creation) and **Pick up from Shop**.
- **Quick-Booking Modal**: Dedicated booking flow for **Cabs, Autos, and Drivers** (pickup/drop locations and time) and **Salons, Banks, and Hotels** (preferred date/time slot and unit count).
- **Account Hub**: Order and booking history with a visual step-by-step progress tracker, cancellation for pending orders (with automatic stock restoration), saved address management, profile updates, and vendor review submission.

### 2. Vendor Command Center
- **Overview Metrics**: Live KPIs for total orders/bookings, pending requests, total revenue, and active inventory items.
- **Order & Booking Management**: Live incoming request queue displaying customer contact info, **Home Delivery vs. Pick up from Shop** badges, delivery/route details, and one-click status transitions (`Confirmed`, `Preparing`, `Ready for Pickup`, `Out for Delivery`, `Completed`, `Cancelled`).
- **Inventory & Service Manager**: Full CRUD to create, edit, delete, restock, reprice, and toggle availability for products, services, and rides.
- **Vendor Profile Editor**: Update business name, category, description, city/area, operating hours, image URL, and delivery/pickup support.

### 3. Admin Control Plane
- **Platform Analytics**: Summary KPI cards (`Total Customers`, `Total Vendors`, `Total Orders`, `Gross Platform Value`), category-wise vendor/order/revenue breakdown, and recent activity feed.
- **Vendor & Customer Management**: Search/filter vendors by category or city, approve/verify vendor profiles, and suspend or activate vendor/customer accounts.
- **Global Order Monitor**: Platform-wide order and booking monitor filterable by status.

---

## Technologies Used

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide React, React Router DOM, Axios, Socket.IO Client, React Hot Toast, Context API (`AuthContext`, `SocketContext`, `CartContext`)
- **Backend**: Node.js, Express.js, Socket.IO, Mongoose, JSON Web Tokens (JWT), bcryptjs, express-validator, dotenv, cors
- **Database**: MongoDB (MongoDB Atlas or local `mongodb://127.0.0.1:27017/quickconnect`)

---

## Application Architecture

```text
+-------------------------------------------------------------------+
|                     React + Vite Client (:5173)                   |
|  - Discovery Home, Vendor Storefront, Checkout, Account Hub       |
|  - Vendor Command Center & Admin Control Plane                    |
|  - Context API (AuthContext + CartContext) & Axios Interceptors   |
+---------------------------------+---------------------------------+
                                  | REST API (JSON + JWT Bearer)
                                  v
+-------------------------------------------------------------------+
|                   Node.js + Express API (:5000)                   |
|  - Routes: /auth, /users, /vendors, /items, /orders, /reviews,    |
|            /admin                                                 |
|  - Middleware: JWT Protect, RBAC (customer/vendor/admin),         |
|                express-validator                                  |
+---------------------------------+---------------------------------+
                                  | Mongoose ODM
                                  v
+-------------------------------------------------------------------+
|                        MongoDB Database                           |
|  Collections: Users | Vendors | Items | Orders | Reviews          |
+-------------------------------------------------------------------+
```

### Folder Structure

```text
├── server/
│   ├── config/db.js & socket.js     # MongoDB connection & Socket.IO real-time rooms
│   ├── controllers/                 # Auth, User, Vendor, Item, Order, Review, Admin logic
│   ├── middleware/authMiddleware.js # JWT auth, RBAC & request validation
│   ├── models/                      # Mongoose schemas (User, Vendor, Item, Order, Review)
│   ├── routes/                      # Express REST API routers
│   ├── seed.js                      # Curated demo dataset seeder
│   ├── seedRandom.js                # Extended randomized dataset seeder
│   ├── server.js                    # Express entrypoint
│   └── .env.example
└── client/
    ├── src/
    │   ├── components/              # Navbar, VendorCard, CartDrawer, QuickBookModal, Trackers
    │   ├── context/                 # AuthContext, SocketContext & CartContext
    │   ├── layouts/                 # CustomerLayout & DashboardLayout
    │   ├── pages/                   # Discovery, Storefront, Checkout, Account, Vendor & Admin UIs
    │   ├── services/api.js          # Axios client & endpoint wrappers
    │   └── utils/categories.js      # Category metadata, currency & status helpers
    └── .env.example
```

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v18 or higher
- **MongoDB** (MongoDB Atlas URI or local MongoDB Community Server)

### 1. Clone the Repository
```bash
git clone https://github.com/sanjeevkulkarniofficial/connect_quick_Frigga.git
cd connect_quick_Frigga
```

### 2. Configure Environment Variables
Create `.env` files from the templates:

```bash
# Backend (/server/.env)
cp server/.env.example server/.env

# Frontend (/client/.env)
cp client/.env.example client/.env
```

Set `MONGO_URI` and `JWT_SECRET` in `server/.env` (defaults to `mongodb://127.0.0.1:27017/quickconnect` if omitted).

### 3. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed Sample Data
```bash
cd server

# Curated dataset (10 vendors across all 8 categories)
npm run seed

# Or randomized extended dataset (16 vendors, 6 customers, 24 orders, 31 reviews)
npm run seed:random
```

---

## Instructions to Run the Application

Open two terminals from the project root:

**Terminal 1 — Start Backend API (`http://localhost:5000`)**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend Client (`http://localhost:5173`)**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Short Demonstration & Demo Credentials

### Demo Accounts (Password: `Password123!`)
You can sign in directly or use the one-click **Quick Demo Credentials** buttons on `/login`:

| Role | Email | Password | Redirects To |
| :--- | :--- | :--- | :--- |
| **Customer** | `aarav@quickconnect.io` | `Password123!` | `/` (Discovery Home) |
| **Vendor** | `neomart@quickconnect.io` | `Password123!` | `/vendor` (Vendor Dashboard) |
| **Admin** | `admin@quickconnect.io` | `Password123!` | `/admin` (Admin Control Plane) |

### End-to-End Walkthrough
1. **Customer Discovery & Ordering**: Browse `/`, filter by city (`Bengaluru`, `Mumbai`, `Hyderabad`, `Pune`) or category (`Shopkeeper`, `Daily Essentials`), open a vendor storefront (`/vendors/:id`), add products to the cart, open the slide-over Cart Drawer, proceed to `/checkout`, toggle between **Home Delivery** and **Pick up from Shop**, select/add an address, and place the order.
2. **Instant Ride & Slot Booking**: Open a **Cab**, **Auto**, **Driver**, **Salon**, **Bank**, or **Hotel** provider, click **Book Ride** or **Book Slot**, enter pickup/drop locations or a time slot in the Quick-Booking Modal, and confirm. Track live status on `/account` and submit a vendor review.
3. **Vendor Fulfillment & Stock Control**: Sign in as Vendor (`/vendor`), view KPI metrics, transition incoming orders (`Confirm` → `Preparing` → `Out for Delivery` / `Ready for Pickup` → `Completed`), and manage catalog stock/prices in **Inventory & Services**.
4. **Admin Governance**: Sign in as Admin (`/admin`) to inspect platform revenue and category breakdowns, verify/approve new vendors, suspend/activate accounts, and monitor all global orders.

---

## AI Development Experience — Using Code0

During the development of **Quick Connect**, **Code0** was used as an AI coding assistant to accelerate scaffolding, tighten backend validation and security, iterate on UI/UX polish, and troubleshoot environment-specific issues while maintaining clean modular code.

### Specific Tasks Where Code0 Was Used
1. **Mongoose Data Modeling & Rating Aggregation**: Designed the five interconnected schemas (`User`, `Vendor`, `Item`, `Order`, `Review`) and implemented `Review.calcAverageRating` Mongoose post-save/delete hooks (`server/models/Review.js`) so vendor ratings recalculate automatically whenever a customer submits a review.
2. **JWT Authentication, RBAC & Stock-Safe Order API**: Implemented role-based middleware (`protect`, `authorize`, `validateRequest` in `server/middleware/authMiddleware.js`) and transactional stock validation/restoration logic in `server/controllers/orderController.js` when orders are placed or cancelled.
3. **Multi-Vendor Cart, Real-Time WebSockets & Quick-Booking UI**: Built `CartContext.jsx`, `QuickBookModal.jsx`, and JWT-authenticated Socket.IO rooms (`server/config/socket.js` + `SocketContext.jsx`) so incoming vendor orders, customer status updates, stock changes, and reviews stream live across dashboards without page refreshes.
4. **Database Seeding & Atlas SRV DNS Troubleshooting**: Created both `seed.js` and `seedRandom.js` to populate realistic multi-city test records across all 8 categories, and diagnosed/resolved the Windows Node.js `querySrv ECONNREFUSED` DNS lookup failure for `mongodb+srv://` connections in `server/config/db.js`.
5. **Pearl White Glassmorphic Theme Refactor**: Refactored the styling system (`client/src/index.css`, `utils/categories.js`) and all role-based pages (`DiscoveryHome`, `VendorDashboard`, `AdminDashboard`, `AccountHubPage`) from a dark theme to a high-contrast Pearl White palette with responsive layouts and Framer Motion transitions.
