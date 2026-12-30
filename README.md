# ECART

A full-stack e-commerce store with a customer storefront and a separate admin dashboard.

**Live:** https://ecart-nu-indol.vercel.app

**Admin dashboard:** https://ecart-admin-ritik.vercel.app (login required)

To look around without signing up, choose **Try demo account** on the login page. The demo is a shared customer account: online payment is off, orders use a sample address, and only its latest five orders are kept.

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
FIREBASE_PROJECT_ID=
```

`FIREBASE_PROJECT_ID` is optional. Set it only if you use your own Firebase project in `frontend/utils/Firebase.js`.

In `admin/.env`, set `VITE_SERVER_URL=http://localhost:8000`.

Create `frontend/.env`:

```env
VITE_SERVER_URL=http://localhost:8000
VITE_RAZORPAY_KEY_ID=
```

## Security

- Admin and customer tokens carry different claims, and admin routes check the admin role
- Google sign-in is verified on the server with the Firebase ID token
- Order totals are calculated from database prices, never from the request
- Passwords are hashed with bcrypt, and the hash is never returned by the API

## Tests

The backend tests use the Node.js test runner and need no database or API keys.

```bash
cd backend
npm test
npm run lint
```

GitHub Actions runs the tests, lint and builds on every push.
