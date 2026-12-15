# Mess Management System with Face Recognition
## Complete Project Description

---

## 1. Project Overview

The Mess Management System with Face Recognition is a full-stack web application designed for any mess facility — college hostels, corporate offices, factory canteens, hospital cafeterias, military messes, or any organization that serves meals to a fixed subscriber base on a plan basis. It digitizes the entire mess operation — from identifying subscribers at the counter using face recognition to tracking meal plans, payments, leave requests, and daily menus. The system is deployed on Amazon Web Services and accessible from any device through a web browser.

The system is general-purpose by design. Any organization that:
- Serves meals to a known set of subscribers
- Charges a periodic fee for meal access
- Needs to track who ate what and when
- Wants to prevent unauthorized access to meals

can deploy and use this system without any code changes.

The project was built as part of a college Web Technology course (frontend, backend, database, face recognition) and Cloud Computing Foundations Lab (AWS EC2, S3, DocumentDB, CloudFront, VPC, Security Groups).

---

## 2. Problem Statement

Managing any mess facility manually creates several operational problems:

**Attendance fraud** — Paper registers allow fake and duplicate entries. There is no way to verify that the person eating actually has a valid subscription.

**No payment tracking** — Payments are collected in cash and recorded in notebooks. There is no transaction history, no way to know outstanding amounts, and no audit trail.

**Subscriber invisibility** — Subscribers have no way to check how many meals they have remaining, when their subscription expires, or whether their payment is cleared.

**No leave system** — When subscribers are absent, they lose those meal credits permanently with no refund mechanism.

**No digital menu** — Subscribers find out what is being served only when they arrive at the counter. There is no advance notice or weekly planning.

**No notice system** — Announcements like mess closures or fee deadlines are communicated verbally with no central record.

---

## 3. Solution

A web application that handles everything the mess admin does daily, applicable to any mess facility:

- **Face Recognition** at the counter identifies subscribers automatically — no card, no ID needed
- **Digital meal tracking** ensures each subscriber can only check in once per slot per day
- **Payment records** with full transaction history and auto-calculated outstanding amounts
- **Leave management** with automatic meal credit refunds on approval
- **Daily menu** with food images and a weekly calendar view
- **Notice board** with priority levels shown on the dashboard
- **Cloud deployment** on AWS so it is accessible from any device anywhere

### Who Can Use This System

| Organization Type | Subscribers | Use Case |
|---|---|---|
| College / University hostel | Students | Daily 3-meal tracking for residents |
| Corporate office | Employees | Subsidized canteen meal management |
| Factory / Industrial unit | Workers | Shift-wise meal tracking |
| Hospital | Staff and patients | Dietary plan and meal management |
| Military / Defence | Personnel | Regimental mess management |
| Paying guest accommodation | Residents | Meal subscription tracking |

---

## 4. Tech Stack

### Frontend
- **React 18** with Vite build tool
- **Bootstrap 5** and **React-Bootstrap** for UI components
- **Bootstrap Icons** for all icons (CDN, no install needed)
- **Inter** font from Google Fonts
- **React Router DOM v6** for client-side routing
- **Axios** for HTTP requests to the backend
- **face-api.js** for in-browser face recognition (TensorFlow.js based)

### Backend
- **Node.js 18** runtime
- **Express.js** REST API framework
- **Mongoose** ODM for MongoDB/DocumentDB
- **CORS** for cross-origin request handling
- **Morgan** for HTTP request logging
- **dotenv** for environment variable management

### Database
- **MongoDB** (local development)
- **Amazon DocumentDB** (production — MongoDB 6.0 compatible, managed by AWS)

### Cloud (AWS — ap-south-1 Mumbai)
- **EC2 t3.micro** — runs the Node.js backend server
- **S3** — two buckets: face model weights and React frontend
- **Amazon DocumentDB** — managed cloud database
- **CloudFront** — HTTPS CDN serving the React frontend globally
- **VPC + Security Groups** — network isolation and access control
- **IAM Role** — EC2 access to S3 without hardcoded credentials
- **Elastic IP** — permanent IP for EC2 (15.252.170.204)
- **PM2** — process manager keeping the server alive on EC2

### Development Tools
- **Git + GitHub** — version control (branches: main, cloud-deployment)
- **Jest + Supertest** — backend testing (24 tests)
- **Vitest + Testing Library** — frontend testing (9 tests)
- **MongoDB Memory Server** — in-memory database for backend tests
- **Nodemon** — auto-restart in development

---

## 5. Features

### Face Scanner
The core feature. When a subscriber approaches the counter:
1. The webcam activates and face-api.js loads three neural network model files from S3
2. Two JavaScript intervals run simultaneously:
   - **Tracking loop (200ms)** — continuously detects faces and draws a coloured bounding box on a canvas overlay. Yellow while searching, green after a match
   - **Matching loop (700ms)** — extracts a 128-dimension face descriptor from the live video frame and computes Euclidean distance against all enrolled students. Distance below 0.6 is a match
3. On match, the subscriber card appears showing name, Mess ID, plan, meals remaining, payment status, and validity
4. The admin selects the meal slot (auto-detected from time of day, with manual override) and clicks Check In
5. The server validates: active account, valid subscription, meals remaining, slot in plan, no duplicate for today
6. If all checks pass: meals decremented, attendance logged, duplicate blocked at database level

**Fallback modes:**
- **Photo upload** — upload a JPEG/PNG, face extracted and matched against enrolled students. Works on HTTP (no camera needed)
- **Manual ID lookup** — type the Mess ID (e.g. MESS-0001) to bypass face recognition entirely

**Re-enrollment** — if recognition fails, a 5-frame averaged descriptor can be captured directly from the scanner page without navigating away

### Customer Management
- Full CRUD — add, view, edit, delete subscribers
- **Auto-generated Mess ID** — sequential format MESS-0001, MESS-0002... generated by a pre-validate Mongoose hook
- **Three fixed plan tiers:**
  - Full Board: 90 meals, Breakfast + Lunch + Dinner, 30-day validity
  - Lunch Only: 30 meals, Lunch only, 30-day validity
  - Breakfast + Dinner: 60 meals, Breakfast + Dinner, 30-day validity
- Validity date and meal credits auto-calculated from plan on creation
- Plan change triggers automatic recomputation of meals and validity
- **One-click renewal** — extends validity 30 days from current expiry, resets meal credits to full plan amount
- **Face enrollment** — capture descriptor from webcam (5 frames averaged) or upload a photo. Stored as a 128-number array in the database
- **Soft delete** (deactivate) or hard delete (permanent)
- Search by name, Mess ID, or email
- Filter by active/inactive/expired/payment status
- **Colour-coded avatar** initials with consistent colour per subscriber name

### Attendance Log
- Every check-in logged with subscriber name, Mess ID, meal slot, date string, and timestamp
- **Duplicate prevention** at two levels:
  1. Application-level pre-check returning 409 Conflict
  2. Database-level compound unique index on `(customer, date, mealSlot)`
- Filterable by date, meal slot, and Mess ID
- Default view shows today's logs

### Payment Manager
- Record Cash, UPI, Card, or Other payments against any subscriber
- Full transaction history per subscriber
- **Auto-calculated payment status** — compares sum of all transactions against plan cost:
  - Full Board: ₹3,000
  - Lunch Only: ₹1,200
  - Breakfast + Dinner: ₹2,200
- Status auto-updates to Paid, Partial, or Pending after each transaction
- Summary view: total collected, total outstanding, pending subscribers
- Delete mis-recorded payments

### Leave Management
- Admin applies leave for a specific subscriber, meal slot, and date
- Three statuses: Pending, Approved, Rejected
- **On approval** — MongoDB `$inc` operator automatically adds 1 meal credit back to the subscriber's account
- Rejected or deleted leaves get no refund
- Filterable by date and status
- Shows pending approval count

### Meal Menu
- Admin posts breakfast, lunch, and dinner items for any date
- **Food images** from Unsplash loaded alongside menu text
- Weekly calendar view showing next 7 days
- Today's menu shown on the dashboard with food photography
- Upsert model — editing today's menu updates the existing record

### Notice Board
- Three priority levels: Normal (grey), Important (amber), Urgent (red)
- Show/hide individual notices without deleting them
- Active notices appear on the main dashboard
- Priority-based colour coding throughout

### Dashboard
- **Hero banner** with real mess photograph and greeting (Good Morning/Afternoon/Evening)
- **6 stat cards:** Active Subscribers, Expired Subscriptions, Low Meals (≤5), Pending Payments, Faces Enrolled, Today's Check-ins
- **Today's check-ins** per slot with initials avatars of recent subscribers
- **Today's menu** with food photographs inline
- **Active notices** with priority colour coding

---

## 6. Architecture

### Local Development
```
Browser (localhost:5173)
        │
        ▼
React + Vite dev server
        │  /api proxy
        ▼
Node.js + Express (localhost:5000)
        │
        ▼
MongoDB (localhost:27017)
```

### Production on AWS
```
Browser
  │
  ▼
CloudFront (HTTPS CDN)
  ├── /api/*  ──────────────────────────────────────────► EC2 t3.micro
  │                                                        (Node.js + Express)
  │                                                               │
  └── /* (React frontend from S3)                                ▼
                                                        Amazon DocumentDB
                                                     (MongoDB 6.0 compatible)

S3 Bucket 1: mess-face-models-pritam
  └── face-api.js model weights (loaded directly by browser)

VPC + Security Groups:
  EC2:        port 22 (SSH), port 5000 (API)
  DocumentDB: port 27017 (from EC2 security group only)

IAM Role: EC2 → S3 read access (no hardcoded credentials)
Elastic IP: 15.252.170.204 (permanent, never changes on stop/start)
```

---

## 7. Project Structure

```
wtcloudnew/
├── server/                          Node.js + Express backend
│   ├── server.js                    Entry point — mounts all routes
│   ├── config/
│   │   └── db.js                    MongoDB/DocumentDB connection with TLS support
│   ├── models/
│   │   ├── Customer.js              Auto messId, plan hooks, face descriptor
│   │   ├── Attendance.js            Compound unique index (customer,date,slot)
│   │   ├── Payment.js               Payment transactions
│   │   ├── Leave.js                 Leave requests with approval
│   │   ├── Notice.js                Notice board posts
│   │   └── Menu.js                  Daily meal menus
│   ├── routes/
│   │   ├── customerRoutes.js        CRUD + /faces + /stats + /:id/renew
│   │   ├── attendanceRoutes.js      /checkin + GET /
│   │   ├── paymentRoutes.js         record + summary + delete
│   │   ├── leaveRoutes.js           apply + approve/reject + delete
│   │   ├── noticeRoutes.js          CRUD
│   │   └── menuRoutes.js            upsert + week view
│   ├── middleware/
│   │   └── error.js                 Centralized error handler
│   ├── utils/
│   │   ├── plans.js                 Plan tiers, meal calculations, slot resolver
│   │   └── seedData.js              Seeds 20 subscribers + 7 days data
│   └── tests/                       Jest + Supertest (24 tests)
│
├── client/                          React + Vite frontend
│   ├── index.html                   Loads Bootstrap Icons CDN + Inter font
│   ├── vite.config.js               Dev proxy /api → localhost:5000
│   ├── .env.development             Local model and API URLs
│   ├── .env.production              S3 model URL + CloudFront API URL
│   ├── public/
│   │   └── models/                  face-api.js weight files
│   └── src/
│       ├── App.jsx                  Sidebar layout + all routes
│       ├── index.css                Complete design system
│       ├── api/                     Axios modules per resource
│       ├── components/
│       │   ├── Navbar.jsx           Fixed dark sidebar with nav groups
│       │   ├── Scanner/             Webcam scanner, faceApi.js, FaceCapture
│       │   ├── Customers/           CustomerList, CustomerForm
│       │   ├── Attendance/          Dashboard, AttendanceLog
│       │   └── Mess/                MenuBoard, NoticeBoard, LeaveManager, PaymentManager
│       └── utils/
│           ├── slot.js              Plan definitions, slot resolver, formatters
│           └── validation.js        Client-side form validators
│
├── AWS_GUIDE.md                     AWS setup and operations guide
├── PROJECT_DESCRIPTION.md           This file
└── README.md                        Quick start instructions
```

---

## 8. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server health check |
| GET | `/api/customers/stats` | Dashboard aggregate counts |
| GET | `/api/customers/faces` | Enrolled face descriptors for scanner |
| GET | `/api/customers/by-mess/:messId` | Lookup by Mess ID |
| GET | `/api/customers` | List (filters: search, active, planType, paymentStatus) |
| POST | `/api/customers` | Create subscriber |
| GET | `/api/customers/:id` | Get one |
| PUT | `/api/customers/:id` | Update (plan change recomputes meals + validity) |
| PUT | `/api/customers/:id/face` | Store face descriptor |
| POST | `/api/customers/:id/renew` | Renew 30-day subscription |
| DELETE | `/api/customers/:id` | Soft delete (`?hard=true` for permanent) |
| POST | `/api/attendance/checkin` | Check in with full validation |
| GET | `/api/attendance` | All logs (filters: date, mealSlot, messId) |
| POST | `/api/payments` | Record payment |
| GET | `/api/payments` | List transactions |
| GET | `/api/payments/summary` | Paid vs outstanding per subscriber |
| DELETE | `/api/payments/:id` | Delete transaction |
| POST | `/api/leaves` | Apply leave |
| GET | `/api/leaves` | List (filters: date, status, messId) |
| PATCH | `/api/leaves/:id` | Approve or reject |
| DELETE | `/api/leaves/:id` | Delete leave |
| GET | `/api/notices` | Active notices |
| POST | `/api/notices` | Create notice |
| PUT | `/api/notices/:id` | Update notice |
| DELETE | `/api/notices/:id` | Delete notice |
| GET | `/api/menu` | Today's menu |
| GET | `/api/menu/week` | Next 7 days menus |
| PUT | `/api/menu` | Upsert menu for a date |

---

## 9. Data Models

### Customer
```
messId          String    Auto-generated: MESS-0001, MESS-0002...
name            String    Required, min 2 chars
email           String    Unique, validated format
phone           String    Exactly 10 digits
planType        String    Full Board | Lunch Only | Breakfast + Dinner
startDate       Date      Defaults to creation date
validityDate    Date      Auto-calculated: startDate + 30 days
mealsRemaining  Number    Auto-calculated from plan tier
paymentStatus   String    Paid | Pending | Partial
faceDescriptor  [Number]  128-value face descriptor array (optional)
active          Boolean   Default true
```

### Attendance
```
customer        ObjectId  Reference to Customer
messId          String    Denormalized for read speed
name            String    Denormalized for read speed
mealSlot        String    Breakfast | Lunch | Dinner
date            String    YYYY-MM-DD local date string
timestamp       Date      Exact time of check-in

Unique index: { customer, date, mealSlot }
```

### Payment
```
customer        ObjectId  Reference to Customer
messId          String    Denormalized
amount          Number    Required, min 1
method          String    Cash | UPI | Card | Other
note            String    Optional description
```

### Leave
```
customer        ObjectId  Reference to Customer
messId          String    Denormalized
date            String    YYYY-MM-DD
mealSlot        String    Breakfast | Lunch | Dinner
status          String    pending | approved | rejected
reason          String    Optional

Unique index: { customer, date, mealSlot }
```

### Notice
```
title           String    Required
body            String    Required
priority        String    normal | important | urgent
active          Boolean   Default true
```

### Menu
```
date            String    YYYY-MM-DD (unique)
breakfast       String    Comma-separated items
lunch           String    Comma-separated items
dinner          String    Comma-separated items
```

---

## 10. Face Recognition Technical Details

### Models Used (from face-api.js)
- **TinyFaceDetector** (190KB) — fast real-time face detection
- **FaceLandmark68Net** (350KB) — 68-point facial landmark detection for alignment
- **FaceRecognitionNet** (6.2MB) — ResNet-34 architecture producing a 128-dimension descriptor

### Enrollment Process
1. Webcam opens in `FaceCapture` component
2. 5 frames captured at 300ms intervals
3. Each frame: `detectSingleFace().withFaceLandmarks().withFaceDescriptor()`
4. All 5 descriptors averaged element-wise for stability
5. Result: Float32Array(128) → converted to plain number array → stored in MongoDB

### Matching Process
1. Scanner fetches all enrolled subscribers via `GET /api/customers/faces`
2. Live video frame processed every 700ms
3. Face descriptor extracted from live frame
4. Euclidean distance computed against all enrolled descriptors:
   `distance = √(Σ(live[i] - stored[i])²)`
5. Best match below threshold **0.6** triggers identification
6. Photo upload follows same process but uses `detectSingleFace` on an `<img>` element

---

## 11. Cloud Implementation Details

### Environment-based Configuration
Two environment files control local vs cloud deployment:

**`.env.development` (local):**
```
VITE_MODEL_URL=/models
VITE_API_URL=/api
```

**`.env.production` (AWS):**
```
VITE_MODEL_URL=https://mess-face-models-pritam.s3.ap-south-1.amazonaws.com
VITE_API_URL=https://dlhtiogb3f8sg.cloudfront.net/api
```

Changing these two values switches the entire app between local and cloud.

### DocumentDB TLS Configuration
```javascript
if (process.env.USE_DOCDB === 'true') {
  options.tls = true;
  options.tlsCAFile = 'global-bundle.pem';
  options.retryWrites = false;
}
await mongoose.connect(uri, options);
```

### CloudFront Routing
- `/*` → S3 frontend bucket (React app)
- `/api/*` → EC2:5000 (Express API, proxied through CloudFront so browser sees HTTPS)

### Security Group Rules

**EC2:**
| Port | Protocol | Source | Purpose |
|---|---|---|---|
| 22 | TCP | Admin IP | SSH access |
| 5000 | TCP | 0.0.0.0/0 | API traffic via CloudFront |

**DocumentDB:**
| Port | Protocol | Source | Purpose |
|---|---|---|---|
| 27017 | TCP | EC2 security group | Database access from EC2 only |

---

## 12. Course Outcomes Coverage

| CO | Description | Implementation |
|---|---|---|
| CO.1 | Categorize cloud services and models | EC2 = IaaS, S3 = IaaS, DocumentDB = PaaS, CloudFront = PaaS |
| CO.2 | Choose appropriate compute configuration | t3.micro chosen for lightweight Node.js API with burstable CPU for meal-time traffic |
| CO.3 | Distinguish storage services | S3 for objects, EBS for block (EC2 root), DocumentDB for documents |
| CO.4 | Choose suitable database service | DocumentDB over RDS/DynamoDB for MongoDB-compatible flexible document schema |
| CO.5 | Evaluate networking and security | Security Groups with least-privilege port rules, CORS, TLS for database |
| CO.6 | Examine networking and security choices | VPC isolation, public vs private bucket policies, CloudFront HTTPS proxy for API |

---

## 13. Test Results

### Backend (Jest + Supertest)
```
Test Suites: 4 passed
Tests:       24 passed

Coverage:
- Health endpoint: GET /api/health → 200 OK
- Customer CRUD: create, update, plan change recomputation
- Face descriptor: store and retrieve
- Attendance: valid check-in, duplicate prevention (409), wrong slot (400)
- Deactivated customer check-in: 403
- Attendance log filtering by date
```

### Frontend (Vitest)
```
Test Files: 2 passed
Tests:      9 passed

Coverage:
- Validation helpers: name, email, phone, password
- Slot resolver: meal window detection, allowed slots per plan
- todayStr format, isExpired utility
```

### Live System Verification
```
GET /api/health                     → {"status":"ok"} ✅
GET /api/customers                  → 20 customers ✅
DocumentDB TLS connection           → Connected ✅
S3 model weights                    → Loaded by browser ✅
Face recognition                    → Distance 0.42 (threshold 0.60) ✅
Duplicate check-in                  → 409 Conflict ✅
Leave approval meal refund          → mealsRemaining +1 ✅
CloudFront HTTPS                    → Webcam works ✅
```

---

## 14. Seed Data

Running `npm run seed:data` on the server populates:
- **20 subscribers** with realistic names, varying plans and payment statuses
- **~260 attendance records** across last 7 days at 75% attendance rate
- **20 payment transactions** matching payment statuses
- **~19 leave requests** with pending/approved/rejected mix
- **5 notices** including important and urgent announcements
- **8 menu entries** covering 3 days back and 4 days ahead

---

## 15. Running the Project

### Prerequisites
- Node.js 18+
- MongoDB running locally (`net start MongoDB` on Windows)
- Webcam (optional — Photo Match and Manual ID work without it)

### Local Development
```powershell
# Terminal 1 — Server
cd server
npm install
npm run seed:data
npm run dev

# Terminal 2 — Client
cd client
npm install
npm run dev
```
Open: http://localhost:5173

### Cloud (AWS)
See `AWS_GUIDE.md` for complete cloud setup and operations instructions.

Cloud website: https://dlhtiogb3f8sg.cloudfront.net

---

## 16. GitHub Repository

```
https://github.com/matirp/wtcloudnew

Branches:
  main              → local development version
  cloud-deployment  → AWS deployment version with DocumentDB TLS config
```
