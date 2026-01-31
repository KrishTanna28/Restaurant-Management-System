# FoodieHub - Restaurant Management System

A full-stack web application for restaurant ordering and management built with React and Node.js.

## Features

### Customer Side
- User registration and login
- Browse menu with category filters
- Search and vegetarian filter
- Shopping cart management
- Checkout with delivery details
- Order history tracking

### Admin Panel
- Dashboard with order statistics
- Accept/cancel incoming orders
- Update order status
- Add, edit, delete menu items
- Manage item availability

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Auth | JWT, bcryptjs |

## Quick Start

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## Environment Variables

Create `.env` in backend folder:
```
DB_HOST=65.21.84.242
DB_USER=webtwist_sastem
DB_PASSWORD=?!UgD34di217asx7
DB_NAME=webtwist_system
JWT_SECRET=your_secret_key
PORT=5000
```

## Database Setup

Run `backend/config/schema.sql` on your MySQL server to create tables.

## Demo Credentials

- **Admin:** admin@restaurant.com / admin123
- **Customer:** Register a new account

## API Endpoints

| Route | Description |
|-------|-------------|
| POST /api/auth/register | Register user |
| POST /api/auth/login | Login user |
| GET /api/menu | Get menu items |
| GET /api/cart | Get user cart |
| POST /api/orders/checkout | Place order |
| GET /api/orders/admin/all | Get all orders (admin) |

## Screenshots

The application includes:
- Home page with featured dishes
- Menu page with filters
- Shopping cart
- Checkout flow
- Order tracking
- Admin dashboard

## License

For educational purposes only.
