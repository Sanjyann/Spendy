# Spendy
<<<<<<< HEAD

**Personal Finance, Simplified.**

Spendy is a full-stack personal finance management web application designed to help individuals track income and expenses, manage categories, enforce monthly budgets, monitor savings goals, visualize financial analytics, and stay informed through proactive notifications.

---

## Brand & Visual Identity

- **Application Name:** Spendy
- **Tagline:** Personal Finance, Simplified.
- **Primary Brand Color:** Emerald Green (`#079B68`)
- **UI Principles:** Clean, consistent layout across all views, high-readability typography, responsive dashboard cards, and interactive financial charts.

---

## Technology Stack

### Frontend
- **Framework:** React.js with Vite
- **Language:** JavaScript (ES Modules, `.js` / `.jsx`)
- **Styling:** Tailwind CSS
- **Routing:** React Router (`react-router-dom`)
- **HTTP Client:** Axios
- **Data Visualization:** Recharts
- **Icons:** Lucide React

### Backend
- **Language:** Python (3.11+)
- **Framework:** Flask & Flask REST API
- **ORM:** SQLAlchemy (`Flask-SQLAlchemy`)
- **Authentication:** `Flask-JWT-Extended`

### Database
- **Relational Database:** MySQL

### Security
- **Password Hashing:** `bcrypt`
- **Authentication:** Stateless JWT access/refresh tokens via `Flask-JWT-Extended`
- **Validation:** Server-side request schema & field validation
- **Authorization:** Strict user-level ownership checks on every protected resource

---

## Planned Application Modules

1. **Authentication & User Security**
   - User registration, login, password hashing with `bcrypt`, JWT issuance, and protected route middleware.
2. **Financial Dashboard**
   - Real-time summary of total balance, monthly income, monthly expenses, net savings rate, recent transactions, budget utilization, and interactive cashflow charts.
3. **Income & Expense Tracking**
   - Create, edit, and delete income and expense entries with amount, date, category, payment method/account, and notes.
4. **Transaction History**
   - Searchable, filterable (by type, category, date range, amount), and paginated ledger of all user transactions.
5. **Category Management**
   - Default and user-defined income/expense categories with custom icons and color tags, protected by user ownership.
6. **Monthly Budgets**
   - Per-category monthly spending caps with live progress bars, remaining balance calculations, and overspending indicators.
7. **Savings Goals**
   - Target savings milestones with target amounts, current contributions, target dates, and progress tracking.
8. **Financial Analytics**
   - Interactive Recharts visualizations covering income vs. expense trends, category breakdown, monthly net savings, and spending patterns.
9. **Notifications**
   - Automated alerts for approaching/exceeded monthly budgets, savings goal milestones, and account activity with read/unread state management.
10. **User Account Settings**
    - Profile updates, preferred currency/locale settings, password change (verified with `bcrypt`), and notification preferences.

---

## Project Structure

### Current Workspace State (Preserved Starter Files)
The existing workspace contains an initial Vite + React template at the root:
- `index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`, `metadata.json`, `.env.example`, `.gitignore`, and `src/` (`App.tsx`, `main.tsx`, `index.css`).

### Target Separated Architecture
As development progresses phase-by-phase, the frontend and backend will remain cleanly separated:

```text
spendy/
├── README.md
├── .env.example
├── .gitignore
├── metadata.json
├── backend/                     # Python Flask REST API
│   ├── app.py                   # Flask application factory & entry point
│   ├── config.py                # Environment-driven configuration (MySQL, JWT, CORS)
│   ├── extensions.py            # SQLAlchemy, JWTManager, bcrypt, CORS instances
│   ├── requirements.txt         # Python dependencies
│   ├── models/                  # SQLAlchemy ORM models
│   │   ├── user.py
│   │   ├── category.py
│   │   ├── transaction.py
│   │   ├── budget.py
│   │   ├── savings_goal.py
│   │   └── notification.py
│   ├── routes/                  # Modular Flask Blueprints
│   │   ├── auth.py
│   │   ├── dashboard.py
│   │   ├── transactions.py
│   │   ├── categories.py
│   │   ├── budgets.py
│   │   ├── goals.py
│   │   ├── analytics.py
│   │   ├── notifications.py
│   │   └── settings.py
│   ├── utils/                   # Validation helpers, decorators, error handlers
│   └── tests/                   # Backend API & authorization tests
└── frontend/                    # React.js (JavaScript) + Vite + Tailwind CSS
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/                 # Axios client & JWT interceptors
        ├── context/             # Auth & app state context
        ├── components/          # Reusable UI components (Sidebar, Cards, Modals, Charts)
        ├── pages/               # Route views (Dashboard, Transactions, Budgets, Goals, etc.)
        └── utils/               # Formatters (currency, dates) & constants
```

*(Note: During frontend refactoring in Phase 4, the existing root Vite TypeScript template will be transitioned cleanly into the JavaScript-based `frontend/` setup while preserving root preview compatibility as needed.)*

---

## Development Roadmap

### Phase 1 — Backend Foundation, MySQL Schema & Authentication
- Configure Flask application factory, environment variables, and MySQL connection via SQLAlchemy.
- Define core database models (`User`, `Category`, `Transaction`, `Budget`, `SavingsGoal`, `Notification`).
- Implement `bcrypt` password hashing, `Flask-JWT-Extended` auth endpoints (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`), and server-side validation.
- Verify database initialization and auth security tests.

### Phase 2 — Categories & Income/Expense Transaction APIs
- Implement CRUD endpoints for `Categories` (including default seed categories per new user) and `Transactions` (filtering, pagination, search, sorting).
- Enforce strict user-level authorization (`user_id` ownership checks) on all queries and mutations.
- Test all endpoints and edge-case validations.

### Phase 3 — Monthly Budgets, Savings Goals, Notifications & Analytics APIs
- Implement CRUD and progress aggregation endpoints for `Budgets` and `SavingsGoals` (including goal contributions).
- Implement automatic budget/milestone notification triggers and `Notifications` read/mark-all-read endpoints.
- Build `Dashboard` summary and `Analytics` aggregation endpoints powered by real MySQL queries.
- Implement `Settings` endpoints for profile, currency preference, and password updates.

### Phase 4 — Frontend Foundation, Design System & Core Views (JavaScript + React)
- Set up React Router, Axios instance with JWT auth interceptors, Tailwind CSS theme (`#079B68` primary), and reusable layout/navigation components matching the visual reference.
- Build Login/Register pages and protected routes.
- Build the **Financial Dashboard**, **Income & Expense Tracking**, **Transaction History**, and **Category Management** views connected to the Flask API.

### Phase 5 — Budgets, Savings Goals, Analytics, Notifications & Account Settings UI
- Build **Monthly Budgets**, **Savings Goals**, **Financial Analytics** (Recharts), **Notifications**, and **Account Settings** pages.
- Perform full end-to-end integration testing, security review, responsive QA, and final documentation updates.
=======
A personal expense tracking application built with React, Python Flask and MySQL.
>>>>>>> 7c257c85aae207eb71f0d5eb6f74eac75217025e
