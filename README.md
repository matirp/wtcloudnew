# MessMgmt — Mess Management System

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) **Mess Management System** with in-browser face recognition, JWT authentication, meal plan tracking, upcoming menu planning, payments, and leave management.

---

## Tech Stack

- **Frontend:** React 18 (Vite) + Bootstrap 5 + `react-bootstrap` + React Router v6 + Context API + [face-api.js](https://github.com/justadudewhohacks/face-api.js)
- **Backend:** Node.js + Express.js + Mongoose + JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`
- **Database:** MongoDB (local or Atlas)
- **Testing:** Jest + Supertest + `mongodb-memory-server` (backend), Vitest + Testing Library (frontend)

---

## Features

| Feature | Description |
|---|---|
| **Landing Page & Auth** | Responsive landing page with **Home & Login**, **Plans & Cost Calculator**, and **Features** tabs. Includes JWT-based manager login, a **Demo Quick Login (Admin)** button, and clickable **Admin Contact Details**. |
| **Dashboard** | Overview of active subscribers, expired subscriptions, low-meal alerts (`≤5`), pending payments, enrolled faces, today's check-ins, and today's menu. |
| **Face Scanner** | Live webcam (`getUserMedia`) + `face-api.js` matching against enrolled 128-d face descriptors, with fallback to manual numeric **Mess ID** lookup. |
| **Meal Check-in** | Auto-detects the current meal slot (Breakfast / Lunch / Dinner) with manual override. Decrements meal credits and prevents duplicate check-ins for the same slot and day. |
| **Customer Management** | Full CRUD for subscribers with sequential numeric Mess IDs (`1`, `2`, `3`, …), client- and server-side validation, and optional webcam face enrollment. |
| **Attendance Log** | Filterable log of all meal check-ins by date, meal slot, or Mess ID. |
| **Upcoming Menu Planner** | View Today's Menu and set Breakfast, Lunch, and Dinner for upcoming days. |
| **Payments & Leaves** | Record and track subscriber payments and manage subscriber leave requests. |

### Plan Tiers (30-Day Validity)

| Plan | Meals | Slots |
|---|---|---|
| Full Board | 90 | Breakfast + Lunch + Dinner |
| Lunch Only | 30 | Lunch |
| Breakfast + Dinner | 60 | Breakfast + Dinner |

---

## Folder Structure

```text
wtcloudnew/
├── server/                         # Node.js + Express + Mongoose REST API
│   ├── server.js                   # Express app & route mounting
│   ├── config/db.js                # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification middleware
│   │   └── error.js                # Centralized error handler
│   ├── models/
│   │   ├── User.js                 # Manager / user accounts
│   │   ├── Customer.js             # Subscribers & numeric messId generator
│   │   ├── Attendance.js           # Meal check-in records
│   │   ├── Menu.js                 # Daily & upcoming menus
│   │   ├── Payment.js              # Payment records
│   │   └── Leave.js                # Leave requests
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth (login, register, me)
│   │   ├── customerRoutes.js       # /api/customers
│   │   ├── attendanceRoutes.js     # /api/attendance
│   │   ├── menuRoutes.js           # /api/menu
│   │   ├── paymentRoutes.js        # /api/payments
│   │   └── leaveRoutes.js          # /api/leaves
│   ├── utils/
│   │   ├── plans.js                # Plan meal/validity helpers
│   │   ├── seed.js                 # Seeds default admin account
│   │   └── seedData.js             # Seeds sample mess data
│   └── tests/                      # Jest + Supertest + mongodb-memory-server
└── client/                         # React + Vite + Bootstrap 5
    ├── vite.config.js              # Dev proxy (/api -> http://localhost:5000)
    ├── public/models/              # face-api.js weight files
    └── src/
        ├── App.jsx                 # Auth-gated routing
        ├── main.jsx                # BrowserRouter + AuthProvider
        ├── index.css               # Custom styles & animations
        ├── context/AuthContext.jsx # Global auth state (JWT + user)
        ├── api/                    # Axios instance & API modules
        ├── utils/                  # slot.js, validation.js
        └── components/
            ├── Auth/AuthPage.jsx   # Landing page (Login, Plans Calculator, Features)
            ├── Navbar.jsx          # Sidebar navigation & logout
            ├── Attendance/         # Dashboard.jsx, AttendanceLog.jsx
            ├── Scanner/            # Scanner.jsx, FaceCapture.jsx, FaceOverlay.jsx, faceApi.js
            ├── Customers/          # CustomerList.jsx, CustomerForm.jsx
            └── Mess/               # MenuBoard.jsx, PaymentManager.jsx, LeaveManager.jsx
```

---

## API Endpoints

| Prefix | Purpose |
|---|---|
| `GET /api/health` | Server health check |
| `/api/auth` | `POST /login`, `POST /register`, `GET /me` |
| `/api/customers` | CRUD, stats, and face descriptor lookup |
| `/api/attendance` | Meal check-in and attendance logs |
| `/api/menu` | Get today's/weekly menu and save upcoming day menus |
| `/api/payments` | Record and list subscriber payments |
| `/api/leaves` | Create, list, and manage leave requests |

---

## Prerequisites

- **Node.js 18+**
- **MongoDB** (local `mongodb://127.0.0.1:27017/mess` or Atlas)
- A **webcam** for live face scanning and enrollment (manual Mess ID lookup works without one)

---

## Quick Start

### 1. Server Setup

```bash
cd server
npm install
cp .env.example .env
```

Minimum `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mess
JWT_SECRET=your_secret_key_here
```

Seed the default admin account (`admin@mess.local` / `admin123`) and start the server:
```bash
npm run seed
npm run dev                 # -> http://localhost:5000
```

### 2. Client Setup

```bash
cd client
npm install
npm run dev                 # -> http://localhost:5173
```

Open **http://localhost:5173** and sign in using the **Demo Quick Login (Admin)** button or your seeded admin credentials.

### 3. Face Recognition Model Weights

Download the weights from the `face-api.js` repository and place them in `client/public/models/`:
```text
https://github.com/justadudewhohacks/face-api.js/tree/master/weights
```

Required files:
- `tiny_face_detector_model-weights_manifest.json` & `tiny_face_detector_model-shard1`
- `face_landmark_68_model-weights_manifest.json` & `face_landmark_68_model-shard1`
- `face_recognition_model-weights_manifest.json`, `face_recognition_model-shard1` & `face_recognition_model-shard2`

Without the weights, face scanning is disabled, but **manual Mess ID lookup still works**.

---

## Running Tests & Build

```bash
# Backend tests (Jest + Supertest + mongodb-memory-server)
npm --prefix server test

# Frontend tests (Vitest)
npm --prefix client test

# Frontend production build
npm --prefix client run build
```
