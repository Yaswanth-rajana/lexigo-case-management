# ⚖️ Lexigo – Legal Case Management System

A full-stack MERN application designed to manage legal case intake, track hearing preparation tasks, and monitor hearing readiness through a real-time dashboard.

---

## 🚀 Tech Stack

* **Frontend:** React + TypeScript + Tailwind CSS
* **Backend:** Node.js + Express + TypeScript
* **Database:** MongoDB
* **API:** REST

---

## ✨ Features

### 📁 Case Management

* Create, view, update, and delete cases
* Fields: title, client, court, type, hearing date, stage, and notes

### 📋 Hearing Task Tracker

* Add tasks under each case
* Toggle status (Pending / Completed)
* Edit and delete tasks
* Priority levels (Low, Medium, High)

### 📊 Dashboard Summary

* Total active cases
* Hearings in next 7 days
* Pending and completed tasks
* Auto-refresh after CRUD operations

### 🔍 Search & Filter

* Case-insensitive search (title & client)
* Stage filter
* Hearing date filter (Next 7 Days)
* Combined filtering

### ⚠️ Validation & Error Handling

* Frontend + backend validation
* Consistent error responses (`{ error: { message } }`)
* Proper HTTP status codes (400, 404, 500)
* Toast notifications for feedback
* Network error handling

### 👤 Role-Based Access (Frontend Only)

* Toggle between **Admin** and **Intern**
* Admin → full access
* Intern → delete actions disabled
* Visual cues + status message for restricted actions

### 🎨 UX Improvements

* Clean dashboard layout
* Loading states
* Optimistic UI updates
* Toast notifications (auto-dismiss)
* Empty states and “No Results” handling
* Visual distinction for completed tasks
* Consistent spacing, hover effects, and focus states

---

## 🏗️ Architecture Overview

* **Frontend (React):**

  * Component-based UI
  * Local state management with hooks
  * API layer using Axios

* **Backend (Express):**

  * RESTful API design
  * Modular routes (cases, tasks, dashboard)
  * Centralized error handling middleware

* **Database (MongoDB):**

  * Normalized schema
  * Separate collections for Cases and Tasks
  * Reference-based linking via `caseId`

---

## 📁 Folder Structure

```
Lexigo/
├── backend/
│   ├── src/
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API route handlers
│   │   └── index.ts       # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/    # UI components (cards, filters, etc.)
    │   ├── api.ts         # Axios instance
    │   ├── types.ts       # TypeScript interfaces
    │   ├── App.tsx        # Main application logic
    │   └── main.tsx
    └── package.json
```

---

## ⚙️ Local Setup & Run Instructions

### 1️⃣ Clone Repository

```bash
git clone <your-repo-link>
cd Lexigo
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
npm run dev
```

Create `.env` file:

```
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm start
```

---

## 🔌 API Endpoints

### Cases

* `POST /api/cases`
* `GET /api/cases`
* `GET /api/cases/:id`
* `PUT /api/cases/:id`
* `DELETE /api/cases/:id`

### Tasks

* `POST /api/cases/:caseId/tasks`
* `GET /api/cases/:caseId/tasks`
* `PUT /api/tasks/:id`
* `DELETE /api/tasks/:id`
* `PATCH /api/tasks/:id/status`

### Dashboard

* `GET /api/dashboard/summary`

---

## 🧠 Key Design Decisions

* Frontend filtering for fast performance on small datasets
* Optimistic updates for delete & toggle actions
* Pessimistic updates for create & edit operations
* Cascade delete for maintaining data integrity
* Centralized error handling in backend

---

## ⚠️ Assumptions

* No authentication required
* Single-user environment
* Dataset expected to be small (<100 cases)

---

## 🚧 Known Limitations

* No pagination
* No backend role enforcement (frontend only)
* No real-time updates across sessions
* No automated tests implemented

---

## 🎯 Bonus Features & How to Review

### ✅ Role Handling

* Use role switcher in header
* Select “Intern” → delete buttons disabled

### ✅ UX Polish

* Hover effects on cards and buttons
* Focus states on inputs
* Improved empty states

### ✅ AI Usage Log

* See section below

---

## 🤖 AI Usage Log

* Used AI for initial scaffolding and UI layout ideas
* Manually refined validation, API structure, and state logic
* Debugged edge cases (date filtering, optimistic updates)
* Implemented role system and UX improvements with manual adjustments
* Verified all flows through manual testing

---

## 🎥 Demo

👉 Add your demo video link here

---

## 📌 Future Improvements

* Backend role-based access control
* Authentication (JWT)
* Pagination & scalability improvements
* GraphQL support
* Automated testing

---

## 👨‍💻 Author

Yaswanth Rajana
