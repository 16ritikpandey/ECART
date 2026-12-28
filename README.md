# ECART

A full-stack e-commerce store with a customer storefront and a separate admin dashboard.

**Live:** https://ecart-nu-indol.vercel.app

## Features

- Email and password login, plus Google sign-in with Firebase
- Product collections, search, cart and order history
- Cash on delivery and Razorpay checkout, with payment status checked on the server
- Admin dashboard to add and list products and manage orders
- Product images stored on Cloudinary
- Voice-controlled navigation using the Web Speech API

## Screenshots

Taken from a local run with sample data.

**Home page**

![Home page](docs/screenshots/home.jpg)

**Product collection with filters**

![Product collection with filters](docs/screenshots/collection.png)

**Admin orders**

![Admin orders](docs/screenshots/admin-orders.png)

## Tech stack

- **Frontend and admin:** React 19, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), JWT
- **Services:** Razorpay, Cloudinary, Firebase Authentication

## Project structure

```
frontend/   customer storefront
admin/      admin dashboard
backend/    REST API
```

## Run locally

```bash
git clone https://github.com/16ritikpandey/ECART.git
cd ECART/backend
npm install
npm run dev
```

Run `npm install` and `npm run dev` in `frontend` and `admin` too, each in its own terminal.

Create `backend/.env`:

```env
PORT=8000
MONGODB_URL=
JWT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
FRONTEND_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
CLOUDINARY_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

In `admin/.env`, set `VITE_SERVER_URL=http://localhost:8000`.

Create `frontend/.env`:

```env
VITE_SERVER_URL=http://localhost:8000
VITE_RAZORPAY_KEY_ID=
```
