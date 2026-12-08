# UrbanEase — Easy Urban Management

**UrbanEase** is a full-stack MERN (MongoDB, Express.js, React.js + Vite, Node.js, Tailwind CSS) Smart Society Governance Platform inspired by MyGate and ApartmentAdda. Built for residential communities such as **Greenwood Residency, Hyderabad**, UrbanEase unifies flat maintenance billing, financial transparency, complaint resolution, one-flat-one-vote polling, digital notice boards, and admin governance into a calm, high-contrast, accessible web application.

---

## Brand & Color Theme
- **Brand:** `UrbanEase` — *Easy Urban Management*
- **Strict 3-Color Palette:**
  - **Lavender (Primary Accent):** `#7C5DFA` / `#8B5CF6` (hover `#6D28D9`) and soft tints (`#F3E8FF`, `#EDE9FE`)
  - **Charcoal (Dark Neutral & Primary Text):** `#1E1E2E` / `#27273A`
  - **Pale White (Canvas & Elevated Surfaces):** `#FAFAFC` / `#F8F9FB` paired with `#FFFFFF` cards and `#E5E7EB` borders

---

## Tech Stack
- **Frontend (`/client`):** React 18, Vite, React Router DOM, Tailwind CSS, Axios, Lucide Icons
- **Backend (`/server`):** Node.js, Express.js, Mongoose (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`

---

## Project Structure
```text
urbanease/
├── client/                 # React.js + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/            # Axios instance with clean VITE_API_URL handling
│   │   ├── components/     # Navbar, Footer, UrbanEaseLogo, StatusBadge, ProtectedRoute
│   │   ├── context/        # AuthContext (JWT session & role state)
│   │   ├── pages/          # All 8 functional modules + Landing/Auth views
│   │   └── utils/          # INR currency & date formatters
│   ├── .env.example
│   └── vercel.json
├── server/                 # Node.js + Express + MongoDB REST API
│   ├── config/             # Mongoose DB connection
│   ├── controllers/        # Modular route controllers
│   ├── middleware/         # JWT protect & requireAdmin guards
│   ├── models/             # User, Complaint, Poll, MaintenanceBill, Expense, Notice
│   ├── routes/             # REST API routes
│   ├── seed/               # Auto-seed realistic Greenwood Residency data on startup
│   ├── utils/              # Dynamic overdue late-fee calculation
│   ├── app.js
│   ├── server.js
│   └── .env.example
├── PRD.md                  # Complete Product Requirements & Architecture Document
└── README.md
```

---

## Demo Credentials (Auto-Seeded on First Startup)

When the server starts against an empty MongoDB database, it automatically seeds **Greenwood Residency, Hyderabad** (Flats `A-101` to `B-304`, maintenance bills in INR `₹`, overdue late fees, society expenses, complaints, polls, and notices).

| Role | Name | Flat | Email | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Rajeshwar Rao | A-101 | `admin@urbanease.in` | `Admin@123` |
| **Resident (Approved)** | Ananya Deshmukh | A-102 | `ananya.a102@urbanease.in` | `Resident@123` |
| **Resident (Approved)** | Karthik Reddy | A-201 | `karthik.a201@urbanease.in` | `Resident@123` |
| **Resident (Pending)** | Arjun Kulkarni | B-202 | `arjun.b202@urbanease.in` | `Resident@123` |

> **Tip:** The Login page (`/login`) also provides one-click **"Fill Demo Admin"** and **"Fill Demo Resident"** buttons.

---

## Setup & Installation

### 1. Configure Environment Variables

**Server (`/server/.env`):**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/urbanease
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
SOCIETY_NAME=Greenwood Residency, Hyderabad
```

**Client (`/client/.env`):**
```env
VITE_API_URL=http://localhost:5000
```

### 2. Install Dependencies & Run

**Start the Backend (`/server`):**
```bash
cd server
npm install
npm run dev
```

**Start the Frontend (`/client`):**
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Production Build & Deployment Notes
- **Frontend (Vercel):** Set Root Directory to `client`, Build Command `npm run build`, Output Directory `dist`, and environment variable `VITE_API_URL` pointing to your deployed backend URL (trailing slashes are normalized automatically).
- **Backend (Render / Railway / Node Host):** Set Root Directory to `server`, Start Command `npm start`, and configure `MONGO_URI` (MongoDB Atlas), `JWT_SECRET`, and `CLIENT_URL`.
