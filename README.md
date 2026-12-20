# GreenBasket

GreenBasket is a full-stack grocery ordering and delivery platform designed to provide a smooth shopping experience for customers while giving Store Managers and Administrators dedicated tools to manage products, orders, stores, users, and platform operations.

## Overview

GreenBasket allows customers to:

- Browse grocery products and stores
- Search and filter products
- View detailed product information
- Add products to a persistent shopping cart
- Place orders with delivery information
- Choose available payment methods
- Track orders and view order history
- Get grocery recommendations through an AI-powered shopping assistant

The platform also provides separate dashboards for Store Managers and Administrators.

## Key Features

### Customer

- User registration and login
- Browse grocery products
- Product search and filtering
- Pagination
- Product details
- Persistent shopping cart
- Checkout and delivery information
- Order placement
- Cash on Delivery and Stripe payment support
- Order tracking
- Order history
- AI-powered Grocery Shopping Assistant

### Store Manager

- Dedicated Store Manager dashboard
- Product management
- Add, edit, and delete products
- Product inventory management
- Order management
- View order details
- Update order status
- Store-related management features

### Administrator

- Admin dashboard
- Platform statistics and analytics
- Dynamic charts
- User management
- Store management
- Store Manager assignment
- Category management
- Transaction monitoring
- Product and order insights

## AI Grocery Shopping Assistant

GreenBasket includes an AI-powered Grocery Shopping Assistant built with Google's Gemini API.

The assistant can help customers discover suitable grocery products based on their requests and available product information.

For security, the Gemini API key is kept on the backend and is never exposed to the client.

## Technology Stack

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
- Stripe
- Google Gemini API

### Development Tools

- Git
- GitHub
- ESLint
- npm

## Project Structure

```text
greenbasket/
├── client/
│   ├── public/
│   ├── src/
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