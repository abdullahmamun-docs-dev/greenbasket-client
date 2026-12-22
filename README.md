# GreenBasket

**GreenBasket** is a full-stack smart grocery marketplace and delivery platform designed to provide a smooth, secure, and responsive shopping experience for customers while providing dedicated management tools for Store Managers and Administrators.

The frontend is built with React and Vite and communicates with a secure Node.js/Express backend through REST APIs.

---

## 🔗 Project Links

- **Live Application:** https://greenbasket-client-kp90.onrender.com
- **Client Repository:** https://github.com/abdullahmamun-docs-dev/greenbasket-client
- **Server Repository:** https://github.com/abdullahmamun-docs-dev/greenbasket-server

---

## 🎯 Project Purpose

GreenBasket provides an online grocery shopping experience where customers can:

- Browse grocery products
- Search and filter products
- View detailed product information
- Manage a persistent shopping cart
- Apply available discounts and coupons
- Place grocery orders
- Choose Cash on Delivery or Stripe payment
- Track orders
- Manage their profile
- Use an AI-powered Grocery Shopping Assistant

The platform also provides dedicated dashboards and management tools for Store Managers and Administrators.

---

## ✨ Key Features

### 👤 Customer

- User registration and login
- Google authentication
- Password validation
- Browse grocery products
- Product search and filtering
- Category filtering
- Shop pagination
- Product details
- Persistent shopping cart
- Wishlist
- Checkout and delivery information
- Coupon and discount support
- Cash on Delivery
- Stripe payment
- Payment success, failure, and cancellation handling
- Order tracking
- Order history
- Customer order cancellation
- Profile management
- AI-powered Grocery Shopping Assistant
- Responsive mobile-friendly interface

### 🏪 Store Manager

- Dedicated Store Manager dashboard
- Store-specific product management
- Add products
- Edit products
- Delete products
- Product inventory management
- Store-specific order management
- View order details
- Update order status
- Store profile management
- Dashboard statistics
- Sales and stock information

### 🛡️ Administrator

- Admin dashboard
- Platform statistics
- Dynamic analytics charts
- User management
- Store management
- Store Manager assignment
- Category management
- Transaction monitoring
- Product management
- Order monitoring
- Product and order analytics
- Manager account activation/deactivation

---

## 🤖 AI Grocery Shopping Assistant

GreenBasket includes an AI-powered **Grocery Shopping Assistant** using the Google Gemini API.

The assistant can help customers:

- Ask grocery-related questions
- Discover suitable grocery products
- Find alternative products
- Get weekly shopping suggestions
- Receive meal-based grocery recommendations
- Understand product units and quantities

For security, the Gemini API key is stored on the backend and is never exposed to the browser.

---

## 🎟️ Coupon & Discount

GreenBasket supports coupon-based discounts during checkout.

Supported functionality includes:

- Percentage discounts
- Fixed discounts
- Minimum order amount
- Maximum discount limits
- Coupon expiration
- Usage limits
- Coupon activation/deactivation
- Coupon validation
- Discount calculation
- Secure server-side coupon verification

Coupon values are validated by the backend before the order is created.

---

## ❤️ Wishlist

Customers can save products to a wishlist for quick access later.

Wishlist functionality includes:

- Add products to wishlist
- Remove products from wishlist
- Wishlist item count
- Dedicated wishlist page
- Persistent wishlist state

---

## 💳 Payment

GreenBasket supports:

- Cash on Delivery
- Stripe Checkout

The frontend sends the order request to the backend, while payment amount calculation and Stripe session creation are handled securely by the server.

Payment flow includes:

- Checkout
- Payment processing state
- Successful payment handling
- Failed payment handling
- Cancelled payment handling
- Order payment status updates

---

## ⚡ Loading & Error Handling

The application provides dedicated user feedback for different loading and error scenarios.

### Loading States

- Shop/product loading
- Product details loading
- Customer dashboard loading
- My Orders loading
- Payment processing loading
- Submission loading

### Empty States

- No products
- No search results
- Empty cart
- No orders
- No relevant data

### Error Handling

- API error messages
- Custom error page
- Custom 404 page
- React Error Boundary
- Reload/recovery option
- Back navigation where appropriate

---

## 🧩 Assignment Challenges Implemented

The project includes the major challenge requirements:

### Authentication & Authorization

- JWT authentication
- Protected routes
- Role-based access
- Customer / Store Manager / Administrator permissions

### Advanced Search & Filtering

- Product search
- Category filtering
- Price/product filtering
- Pagination

### MongoDB Aggregation

Dashboard statistics use MongoDB aggregation for relevant analytics and reporting.

### Shop Pagination

The Shop page supports pagination with multiple product pages and navigation controls.

---

## 🎨 UI & User Experience

The frontend is designed with a clean and consistent grocery marketplace experience.

The application includes:

- Responsive layout
- Mobile-friendly navigation
- Professional product cards
- Consistent buttons and forms
- Loading indicators
- Skeleton/loading feedback
- Toast notifications
- Empty states
- Error states
- Animated UI interactions
- Dashboard charts
- Responsive dashboards

---

## 🛠️ Technology Stack

### Frontend

- React
- Vite
- React Router
- Axios
- React Hook Form
- TanStack Query
- Recharts
- Framer Motion
- Lucide React
- Sonner
- React Markdown

### Backend

- Node.js
- Express.js
- MongoDB
- JWT Authentication
- bcryptjs
- Stripe
- Google Gemini API

### Development Tools

- Git
- GitHub
- ESLint
- npm

---

## 📦 Main Frontend Packages

The frontend uses packages including:

```text
react
react-dom
react-router-dom
axios
react-hook-form
@tanstack/react-query
recharts
framer-motion
lucide-react
sonner
react-markdown
```

---

## 🏗️ Application Architecture

```text
GreenBasket
│
├── React + Vite Client
│   │
│   ├── Pages
│   ├── Components
│   ├── Context
│   ├── Services
│   └── Routing
│
└── Node.js + Express Server
    │
    ├── Authentication
    ├── Products
    ├── Stores
    ├── Categories
    ├── Orders
    ├── Payments
    ├── Coupons
    └── AI Assistant
         │
         ├── MongoDB
         ├── Stripe
         └── Google Gemini API
```

---

## 📁 Project Structure

```text
greenbasket/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── services/
│   ├── .env
│   ├── package.json
│   └── README.md
│
└── server/
    ├── middleware/
    ├── routes/
    ├── scripts/
    ├── .env
    ├── package.json
    └── server.js
```

> **Important:** `.env` files contain sensitive configuration and must never be committed to GitHub.

---

## 🌱 Environment Variables

Create a `.env` file inside the `client` directory.

Example:

```env
VITE_API_URL=http://localhost:5000/api
```

The production API URL should be configured through the deployment environment rather than hardcoded into application code.

Never expose backend-only secrets such as:

- MongoDB credentials
- JWT secret
- Stripe secret key
- Gemini API key

---

## 🚀 Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/abdullahmamun-docs-dev/greenbasket-client.git
```

### 2. Open the Client Directory

```bash
cd greenbasket-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start the Development Server

```bash
npm run dev
```

The Vite development server will normally be available at:

```text
http://localhost:5173
```

### 6. Build for Production

```bash
npm run build
```

---

## 🔒 Security

The frontend follows security-conscious practices including:

- Protected routes
- JWT-based authentication flow
- Role-based route access
- Backend API validation
- Secure payment flow
- Server-side order price calculation
- Server-side coupon validation
- Environment-based API configuration
- No backend secrets exposed in the client

Sensitive credentials are never stored directly in the frontend source code.

---

## 📋 Assignment Requirements Coverage

| Requirement | Client Support |
|---|---|
| Responsive design | Implemented |
| Navbar & Footer | Implemented |
| Hero / Homepage sections | Implemented |
| Featured products | Implemented |
| Offers / benefits | Implemented |
| Product browsing | Implemented |
| Product search | Implemented |
| Product filtering | Implemented |
| Product details | Implemented |
| Cart | Implemented |
| Authentication | Implemented |
| Role-based dashboards | Implemented |
| Store Manager dashboard | Implemented |
| Admin dashboard | Implemented |
| Checkout | Implemented |
| Cash on Delivery | Implemented |
| Stripe payment | Implemented |
| Payment callbacks/redirects | Implemented |
| Order history | Implemented |
| Order cancellation | Implemented |
| Profile management | Implemented |
| AI Assistant | Gemini integration |
| Loading states | Implemented |
| Empty states | Implemented |
| Error handling | Implemented |
| Custom 404 | Implemented |
| Error Boundary | Implemented |
| Search/filter challenge | Implemented |
| MongoDB aggregation support | Backend implemented |
| Shop pagination | Implemented |
| Wishlist | Implemented |
| Coupon / Discount | Implemented |

---

## 📌 Project Status

GreenBasket is a full-stack grocery marketplace and delivery application developed for:

**Assignment-10_CAT_0007**

The application includes customer shopping functionality, Store Manager tools, Administrator dashboards, secure payment processing, coupon support, AI-powered grocery assistance, responsive UI, loading/empty/error states, and production deployment.

### Current Production Application

**Live:** https://greenbasket-client-kp90.onrender.com

---

## 👨‍💻 Author

**Abdullah Al Mamun**

Fresher | Botany Honours Student | Full-Stack Web Development Learner

---

## 📄 License

This project was developed as part of an academic/assignment submission and is intended for educational and portfolio purposes.