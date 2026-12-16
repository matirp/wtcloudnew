# DineSync — Mess Management System with Face Recognition
## Complete Project Description

---

## 1. Project Overview

**DineSync** is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application designed for any general mess facility — residential messes, corporate canteens, hostel dining halls, or tiffin services that serve meals to a subscriber base on a plan basis. It digitizes daily mess operations — from owner authentication and subscriber management to contactless face-recognition meal check-ins, payment tracking, leave management, and upcoming menu planning.

The application runs **100% locally** (Vite dev server + Express REST API + local MongoDB) without any external cloud dependencies.

---

## 2. Problem Statement

Managing a mess facility manually creates several operational problems:

- **Attendance fraud & duplicate check-ins** — Paper registers allow fake or duplicate entries with no verification that a person has an active subscription.
- **No payment tracking** — Cash payments recorded in notebooks lack transaction history and make it hard to track pending dues.
- **No leave refund system** — When subscribers are absent, they lose meal credits permanently without a structured leave/refund workflow.
- **Manual menu planning** — Planning upcoming meals on paper makes it difficult to keep daily operations organized.

---

## 3. Solution

**DineSync** provides an all-in-one local web dashboard for mess owners:

- **Landing Page & Owner Auth**: Scrollable landing page (**Home**, **Features**, **How It Works**) with **Login** and **Register Your Mess** popup modals, blurred backdrop, password visibility toggle, and Dark/Light mode toggle.
- **Face Recognition Scanner**: Live webcam (`getUserMedia`) + `face-api.js` matching against enrolled 128-d face descriptors with strict threshold (`0.45`) and ambiguity margin checks, plus manual numeric **Mess ID** fallback.
- **Digital Meal Check-in**: Auto-detects the current meal slot (Breakfast / Lunch / Dinner), decrements one meal credit, and blocks duplicate check-ins for the same slot and day.
- **Customer Management**: Full CRUD for subscribers with sequential numeric Mess IDs (`1`, `2`, `3`, …), compulsory face enrollment for new subscribers, and client/server validation.
- **Attendance Log**: Filterable table of all check-ins by date, meal slot, or Mess ID.
- **Upcoming Menu Planner**: Read-only display of Today's Menu and inline editing for upcoming days (Breakfast, Lunch, Dinner).
- **Payments & Leaves**: Record payments, monitor pending dues, and approve/reject leave requests.
- **Owner Profile**: Dedicated profile page showing the owner's name, mess name, email, role, and **Sign Out**.

---

## 4. Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 (Vite), Bootstrap 5, `react-bootstrap`, React Router v6, Context API (`AuthContext`, `ThemeContext`), `face-api.js` |
| **Typography** | Google Fonts: `Plus Jakarta Sans` (headings/brand), `Inter` (body), `JetBrains Mono` (monospace) |
| **Backend** | Node.js, Express.js, Mongoose, `jsonwebtoken` (JWT), `bcryptjs`, `cors`, `morgan`, `dotenv` |
| **Database** | MongoDB (local `mongodb://127.0.0.1:27017/mess`) |
| **Testing** | Jest + Supertest + `mongodb-memory-server` (backend), Vitest + Testing Library (frontend) |

---

## 5. Architecture & Folder Structure

```text
wtcloudnew/
├── server/                         # Node.js + Express + Mongoose REST API
│   ├── server.js                   # Express app & route mounting
│   ├── config/db.js                # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification middleware
│   │   └── error.js                # Centralized error handler
│   ├── models/
│   │   ├── User.js                 # Owner / user accounts (with messName)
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
│   ├── utils/                      # plans.js, seed.js, seedData.js
│   └── tests/                      # Jest + Supertest + mongodb-memory-server
└── client/                         # React + Vite + Bootstrap 5
    ├── index.html                  # Google Fonts & title (DineSync)
    ├── vite.config.js              # Dev proxy (/api -> http://localhost:5000)
    ├── public/models/              # face-api.js weight files
    └── src/
        ├── App.jsx                 # Auth-gated routing
        ├── main.jsx                # BrowserRouter + ThemeProvider + AuthProvider
        ├── index.css               # Custom styles, typography, animations & modal blur
        ├── context/                # AuthContext.jsx, ThemeContext.jsx
        ├── api/                    # Axios instance (with JWT interceptor) & API modules
        ├── utils/                  # slot.js, validation.js
        └── components/
            ├── Auth/               # AuthPage.jsx, Profile.jsx
            ├── Navbar.jsx          # Sidebar navigation
            ├── Attendance/         # Dashboard.jsx, AttendanceLog.jsx
            ├── Scanner/            # Scanner.jsx, FaceCapture.jsx, FaceOverlay.jsx, faceApi.js
            ├── Customers/          # CustomerList.jsx, CustomerForm.jsx
            └── Mess/               # MenuBoard.jsx, PaymentManager.jsx, LeaveManager.jsx
```

---

## 6. Subscription Plans (30-Day Validity)

| Plan | Meals | Allowed Slots |
|---|---|---|
| **Full Board** | 90 | Breakfast + Lunch + Dinner |
| **Lunch Only** | 30 | Lunch |
| **Breakfast + Dinner** | 60 | Breakfast + Dinner |

---

## 7. Course Syllabus & Practicals Coverage

| Practical | Syllabus Topic | How DineSync Covers It |
|---|---|---|
| **Practical No. 01** | **HTML, CSS & Bootstrap** — Responsive single-page web application using HTML/CSS and a framework | Built with React + Vite (`client/index.html`, `client/src/index.css`) and **Bootstrap 5 / `react-bootstrap`** (`Row`, `Col`, `Card`, `Modal`, `Navbar`, `table-responsive`). Includes custom CSS animations (`fadeInUp`, `floatSlow`, `.card-hover`, `.img-zoom`), Google Fonts, and a Dark/Light mode toggle. |
| **Practical No. 02** | **JavaScript Programming** — JSON, arrays, validation, and interactive web applications | Uses JavaScript arrays and JSON objects for meal plans, meal slots (`Breakfast`, `Lunch`, `Dinner`), customer lists, attendance logs, and upcoming menus. Interactive UI state updates, filtering, and validation with error messages before saving. |
| **Practical No. 03** | **Client-Side Validation** — HTML5 validation attributes (`required`, `min`, `max`, `pattern`, `type="email"`) & custom JS validation | Implemented in `AuthPage.jsx` (Login & Register modals), `CustomerForm.jsx`, and `validation.js` using both HTML5 attributes (`required`, `type="email"`, `minLength={6}`, `pattern="\d{10}"`) and custom JavaScript validation with inline `Form.Control.Feedback` error messages. |
| **Practical No. 04** | **Server-Side Web Application Development (Node.js & Express.js)** — Routing, middleware, request-response handling, server-side validation | Implemented in `server/server.js` and `server/routes/` with Express routing, middleware (`cors`, `morgan`, `auth.js`, `error.js`), JWT authentication, password hashing (`bcryptjs`), and structured JSON validation/error responses. |
| **Practical No. 05** | **RESTful API & MongoDB Integration** — CRUD operations using MongoDB through RESTful APIs, database connectivity & validation | Implemented with Mongoose schemas (`User`, `Customer`, `Attendance`, `Menu`, `Payment`, `Leave`) and full CRUD REST endpoints (`/api/auth`, `/api/customers`, `/api/attendance`, `/api/menu`, `/api/payments`, `/api/leaves`) ready for testing in Postman. |
| **Mini Project** | **Full Stack Web Application Development** — Integrating frontend, backend, database, and RESTful APIs | Complete end-to-end **MERN** stack integration connecting the React + Context API frontend (`AuthContext`, `ThemeContext`, Axios) to the Express + JWT + MongoDB backend, plus in-browser `face-api.js` recognition and Jest/Vitest test suites. |
