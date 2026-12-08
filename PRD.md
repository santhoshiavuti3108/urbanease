# Product Requirements Document (PRD) — UrbanEase

**Product Name:** UrbanEase  
**Tagline:** Easy Urban Management  
**Category:** Smart Society Governance Platform (MERN Stack)  
**Reference Community:** Greenwood Residency, Hyderabad (Blocks A & B, Flats A-101 to B-304)

---

## 1. Executive Summary
UrbanEase replaces fragmented WhatsApp groups, paper registers, and opaque spreadsheets with a unified, transparent society management portal. Every resident household and Management Committee administrator gets role-appropriate access to maintenance billing, real-time financial transparency, repair ticketing, one-flat-one-vote community polling, and official announcements.

---

## 2. Design System & Accessibility Guidelines
- **Strict 3-Color Palette:**
  1. **Lavender:** `#7C5DFA` / `#8B5CF6` (hover `#6D28D9`) and soft tints (`#F3E8FF`, `#EDE9FE`, `#DDD6FE`) for primary actions, progress bars, active navigation states, and status highlights.
  2. **Charcoal:** `#1E1E2E` / `#27273A` for headings, primary body copy, footer background, high-contrast dark buttons, and urgent/overdue badges.
  3. **Pale White:** `#FAFAFC` / `#F8F9FB` page canvas, `#FFFFFF` elevated cards, and `#E5E7EB` hairline borders.
- **Accessibility:** Minimum `16px` base font size, clear focus outlines, high text contrast ratios, unambiguous status badges, and uncluttered layouts suitable for senior citizens and all age groups.

---

## 3. Core Functional Modules (8 Pages)

### 3.1 Landing & Role-Based Authentication (`/`, `/login`, `/register`)
- Hero showcase featuring **UrbanEase — Easy Urban Management**.
- Resident registration (`name`, `email`, `password`, `phone`, `flatNumber`, `block`, `residentType`) defaults to `status: "pending"` until approved by an Admin.
- JWT authentication (`7d` expiry) with bcrypt password hashing (`bcryptjs`). Pending or rejected users are blocked at login with clear status messages.
- One-click **Fill Demo Admin** and **Fill Demo Resident** buttons on `/login`.

### 3.2 Resident Dashboard (`/dashboard`)
- Displays resident name, Flat & Block badge, **Pinned Urgent Notices** banner, Pending Maintenance Dues card (INR `₹`), Active Complaints count, Open Polls awaiting flat vote, Quick Navigation cards, and recent flat activity.

### 3.3 Complaint Management System (`/complaints`)
- Categories: `Plumbing`, `Electrical`, `Security`, `Cleaning`, `Lift/Common Area`.
- Supports image URL attachment with live preview.
- Status workflow: `Open` → `In Progress` → `Resolved`.
- Admin assigns maintenance staff (e.g., `Ramesh - Plumber`, `Suresh - Electrician`, `Mahesh - Security`) and updates status/notes.
- Residents can submit a **1–5 star rating** and feedback comment once a ticket reaches `Resolved`.

### 3.4 Online Voting & Polls Module (`/voting`)
- Admin-only poll creation (title, description, ≥2 options, closing date).
- **Strict One-Vote-Per-Flat Enforcement:** Handled atomically in MongoDB via `findOneAndUpdate` checking `votedFlats: { $ne: flatNumber }`, returning HTTP `409 Conflict` on duplicate attempts from the same flat.
- Real-time percentage bars in Lavender and a dedicated **Closed Polls History Log**.

### 3.5 Finance & Maintenance Billing Module (`/finance`)
- Monthly flat bills breakdown: `Base Maintenance` + `Common Amenities` + dynamic overdue `Late Fee` (`₹25/day` past `dueDate`).
- Simulated Razorpay/Stripe payment checkout modal generating unique Transaction IDs (`TXN-UE-...`) and Receipt Numbers (`RCPT-GR-...`).
- Printable / downloadable **"UrbanEase — Easy Urban Management" Payment Receipt**.
- Society Expense Tracker (Admin add/delete) + **Income vs. Expense Financial Transparency Dashboard** visible to every resident.

### 3.6 Notice Board Module (`/notices`)
- Categorized notices: `Emergency`, `Events`, `Meeting`, `General`.
- Category filter bar, optional PDF/document link, simulated Email & SMS Alert badge (`notifiedFlatsCount`), and Admin post/delete actions.

### 3.7 Admin Governance Panel (`/admin`)
- Protected to `role: "admin"`.
- Approve/reject pending resident registrations.
- Searchable Resident Database with flat directory, contact info, and live payment status.
- One-click Monthly Maintenance Bill Generation across all approved flats (idempotent per flat/month/year).
- **Live Society KPIs Dashboard:**
  - Average Complaint Resolution Rate (%)
  - Maintenance Fee Collection Rate (%)
  - Voting Participation Rate (%)
  - Resident Engagement & Monthly Financial Transparency Score (%)

### 3.8 User Profile Page (`/profile`)
- Update resident name, phone number, and occupancy type (`Owner` / `Tenant`).
- Secure password change verifying current password via bcrypt.

---

## 4. Database Schema Overview (MongoDB / Mongoose)
- **`User`:** `name`, `email` (unique), `password` (hashed), `phone`, `flatNumber`, `block`, `role` (`resident|admin`), `status` (`pending|approved|rejected`), `residentType` (`Owner|Tenant`).
- **`Complaint`:** `title`, `category`, `description`, `imageUrl`, `flatNumber`, `block`, `raisedBy`, `status`, `assignedStaff`, `adminNotes`, `rating`, `feedbackComment`, `resolvedAt`.
- **`Poll`:** `title`, `description`, `options[{ text, votesCount }]`, `closingDate`, `isClosed`, `createdBy`, `votedFlats[String]`, `votes[{ flatNumber, userId, optionIndex, votedAt }]`.
- **`MaintenanceBill`:** `flatNumber`, `block`, `residentId`, `residentName`, `billingMonth`, `billingYear`, `billingLabel`, `baseMaintenance`, `commonAmenities`, `lateFeePerDay`, `lateFee`, `dueDate`, `status`, `totalAmount`, `transactionId`, `receiptNumber`, `paymentMethod`, `paidAt`, `paidBy`. Compound unique index on `(flatNumber, billingMonth, billingYear)`.
- **`Expense`:** `title`, `category`, `amount`, `expenseDate`, `vendor`, `invoiceNumber`, `notes`, `recordedBy`.
- **`Notice`:** `title`, `content`, `category`, `isPinned`, `attachmentUrl`, `attachmentLabel`, `notifyAlertSent`, `notifiedFlatsCount`, `postedBy`.

---

## 5. REST API Endpoints
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/change-password`
- **Dashboard:** `GET /api/dashboard`
- **Complaints:** `GET /api/complaints`, `POST /api/complaints`, `PUT /api/complaints/:id/admin`, `POST /api/complaints/:id/feedback`
- **Polls:** `GET /api/polls`, `POST /api/polls`, `POST /api/polls/:id/vote`, `PATCH /api/polls/:id/close`
- **Finance:** `GET /api/finance/summary`, `GET /api/finance/bills`, `POST /api/finance/bills/:id/pay`, `GET /api/finance/expenses`, `POST /api/finance/expenses`, `DELETE /api/finance/expenses/:id`
- **Notices:** `GET /api/notices`, `POST /api/notices`, `DELETE /api/notices/:id`
- **Admin:** `GET /api/admin/residents`, `PATCH /api/admin/residents/:id/status`, `POST /api/admin/bills/generate`, `GET /api/admin/kpis`
- **Health:** `GET /api/health`
