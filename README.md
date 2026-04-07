# ⚖️ Lexigo – Legal Case Management System

A full-stack MERN application designed to manage legal case intake, track hearing preparation tasks, and monitor hearing readiness through a real-time dashboard.

---

## 🚀 Tech Stack

* **Frontend:** React + TypeScript
* **Backend:** Node.js + Express + TypeScript
* **Database:** MongoDB
* **API:** REST

---

## ✨ Features

### 📁 Case Management

* Create, view, update, and delete cases
* Fields include title, client, court, type, hearing date, stage, and notes

### 📋 Hearing Task Tracker

* Add tasks under each case
* Toggle status (Pending / Completed)
* Edit and delete tasks
* Priority levels (Low, Medium, High)

### 📊 Dashboard Summary

* Total active cases
* Hearings in next 7 days
* Pending and completed tasks

### 🔍 Search & Filter

* Search by case title or client name (case-insensitive)
* Filter by stage
* Filter hearings in next 7 days
* Combine filters

### ⚠️ Validation & Error Handling

* Frontend + backend validation
* Consistent error responses
* Toast notifications for feedback
* Network error handling

### 🎨 UX Improvements

* Loading states
* Optimistic UI updates
* Toast notifications (auto-dismiss)
* Empty states

---

## 🏗️ Project Structure

```
Lexigo/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── api.ts
    │   ├── types.ts
    │   ├── App.tsx
    │   └── main.tsx
    └── package.json
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository

```bash
git clone <your-repo-link>
cd Lexigo
```

### 2️⃣ Backend Setup

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file:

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

* **Frontend filtering** used for search & filters (faster for small datasets)
* **Optimistic updates** for delete and toggle actions
* **Pessimistic updates** for create and edit operations
* **Cascade delete**: deleting a case removes all its tasks
* **Manual dashboard refresh** after each mutation for consistency

---

## ⚠️ Assumptions

* No authentication required
* Single-user system
* Dataset expected to be small (<100 cases)

---

## 🚧 Known Limitations

* No pagination
* No real-time sync across tabs
* No role-based backend enforcement (frontend only if implemented)

---

## 🤖 AI Usage Log

* Used AI to generate initial boilerplate and UI structure
* Manually refined validation, API logic, and state management
* Fixed issues related to date filtering and optimistic updates
* Verified all logic through manual testing

---

## 🎥 Demo

👉 Add your demo video link here

---

## 📌 Future Improvements

* Add authentication & role-based access
* Implement pagination
* Add notifications
* GraphQL integration

---

## 👨‍💻 Author

Yaswanth Rajana
