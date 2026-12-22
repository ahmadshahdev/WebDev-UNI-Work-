# Reclaim — Campus Lost & Found + Claim Verification Portal

**Reclaim** is a full-stack web application built for campus communities (KUST) to report lost or found items, search and filter listings across categories, and verify ownership claims through a centralized admin dashboard.

---

## Tech Stack

* **Backend:** Node.js, Express.js, `pg` (node-postgres), `cors`, `dotenv`
* **Database:** PostgreSQL (3NF-normalized relational schema)
* **Frontend:** HTML5, Vanilla JavaScript (ES6+), Tailwind CSS (v4 Play CDN), custom CSS

---

## Key Features

* **Live Home Dashboard (`index.html`):** Displays real-time counters (Total Reports, Open Items, Returned Items) and the 6 most recent lost/found reports.
* **Browse, Search & Filter (`items.html`):** Full-text debounced search across title, description, and location, combined with filters for Report Type (`lost` / `found`), Category, and Status (`open` / `claimed` / `returned`).
* **Report & Edit Items (`report.html`):** Dual-purpose form supporting both creating new lost/found reports (`POST /api/items`) and editing existing reports (`PUT /api/items/:id`), with client-side validation.
* **Item Details & Claim Verification (`item-detail.html`):** Shows full item metadata, reporter contact info, existing claims for that item, and a validated **Submit Ownership Claim** form (`POST /api/claims`).
* **Admin Dashboard (`dashboard.html`):** KPI overview cards plus management tables to approve/reject ownership claims (auto-updating the parent item status to `claimed` on approval), mark items as `returned`, edit, or delete records.
* **Centralized Error Handling:** Backend middleware translates PostgreSQL error codes (`22P02`, `23503`, `23505`, `23514`) into clean, consistent HTTP JSON responses.

---

## Project Structure

```text
final-project/
├── Backend/
│   ├── sql/
│   │   ├── schema.sql              # 3NF table definitions & constraints
│   │   └── seed.sql                # Sample campus data for testing
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # PostgreSQL Pool & connection test
│   │   ├── controllers/
│   │   │   ├── categoryController.js
│   │   │   ├── claimController.js
│   │   │   ├── itemController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js     # Centralized PG & HTTP error handler
│   │   │   └── validate.js         # Positive integer :id validator
│   │   ├── routes/
│   │   │   ├── categoryRoutes.js
│   │   │   ├── claimRoutes.js
│   │   │   ├── itemRoutes.js
│   │   │   └── userRoutes.js
│   │   └── server.js               # Express entry point
│   ├── .env                        # Local environment variables (gitignored)
│   └── package.json
├── Frontend/
│   ├── assets/
│   │   ├── css/
│   │   │   └── styles.css          # Theme variables, scrollbars & animations
│   │   └── js/
│   │       ├── api.js              # API wrapper, alerts, date & badge helpers
│   │       ├── dashboard.js        # Admin KPIs, claim & item actions
│   │       ├── detail.js           # Single item view & claim submission
│   │       ├── items.js            # Home stats & Browse/Filter logic
│   │       └── report.js           # Create & edit item form logic
│   └── pages/
│       ├── index.html
│       ├── items.html
│       ├── report.html
│       ├── item-detail.html
│       └── dashboard.html
├── .gitignore
└── Readme.md
```


# Database Schema (3NF)

The PostgreSQL database consists of 4 normalized tables:

1. users: Stores campus users (id, full_name, email, phone, role: 'student' or 'admin').

2. categories: Lookup table for item categories (id, name).

3. items: Lost and found reports referencing users(id) and categories(id) (id, user_id, category_id, title, description, item_type, location, event_date, status).

4. claims: Ownership verification requests referencing items(id) and users(id) (id, item_id, claimant_id, proof_description, status, created_at).


# API Endpoints
- Base URL: http://localhost:5000/api

| Resource | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/` | Check API status and version |
| **Categories** | `GET` | `/api/categories` | Get all categories |
| | `GET` | `/api/categories/:id` | Get a single category |
| | `POST` | `/api/categories` | Create a new category |
| | `PUT` | `/api/categories/:id` | Update a category name |
| | `DELETE` | `/api/categories/:id` | Delete a category (restricted if in use) |
| **Items** | `GET` | `/api/items` | Get all items (supports `?type=`, `?category_id=`, `?status=`, `?search=`) |
| | `GET` | `/api/items/:id` | Get a single item with reporter & category info |
| | `POST` | `/api/items` | Create a new lost/found report |
| | `PUT` | `/api/items/:id` | Update item details or status |
| | `DELETE` | `/api/items/:id` | Delete an item (cascades to its claims) |
| **Claims** | `GET` | `/api/claims` | Get all claims (supports `?item_id=`, `?status=`) |
| | `GET` | `/api/claims/:id` | Get a single claim |
| | `POST` | `/api/claims` | Submit an ownership claim |
| | `PUT` | `/api/claims/:id` | Update claim status (auto-marks item `claimed` if `approved`) |
| | `DELETE` | `/api/claims/:id` | Delete/withdraw a claim |
| **Users** | `GET` | `/api/users` | Get all users |
| | `GET` | `/api/users/:id` | Get a single user |
| | `POST` | `/api/users` | Register/create a user |
| | `DELETE` | `/api/users/:id` | Delete a user |


# Setup & Installation

1. Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (with pgAdmin or psql CLI)
- VS Code with the Live Server extension (for serving the frontend)

2. Database Setup
- Create a PostgreSQL database named reclaim_db.
- Run the schema script, then the seed script (one-time setup):
```
psql -U postgres -d reclaim_db -f Backend/sql/schema.sql
psql -U postgres -d reclaim_db -f Backend/sql/seed.sql
```
(Alternatively, paste and execute schema.sql followed by seed.sql in pgAdmin's Query Tool.)

3. Backend Configuration
- Navigate to the Backend/ directory and install dependencies:
```
PowerShell
cd Backend
npm install
```
- Create a .env file inside Backend/:
```
PORT=5000
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=reclaim_db
```

- Start the server:
```
node src/server.js
```
Confirm the terminal prints:
```
PostgreSQL connected at ...
Server running on http://localhost:5000
```

4. Frontend Setup
- No npm install is required for the frontend.
- Open Frontend/pages/index.html using VS Code Live Server (runs at http://127.0.0.1:5500).
- If deploying the backend to a remote URL, update API_BASE_URL in Frontend/assets/js/api.js.

# Design System & Color Palette
## Design System & Color Palette

| Role | Color Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Primary | Emerald Teal | `#0D9488` | Main buttons, links, headers, active states |
| Primary Dark | Deep Teal | `#0F766E` | Hover states, brand accents |
| Secondary | Soft Mint | `#5EEAD4` | Light accents, secondary actions |
| Accent | Warm Coral | `#F97316` | "Lost" reports, alerts, primary CTAs |
| Background | Soft Off-White | `#F8FAFC` | Main app background |
| Surface | Pure White | `#FFFFFF` | Cards, forms, modals |
| Text Primary | Dark Slate | `#1E293B` | Headings and main copy |
| Text Secondary | Cool Gray | `#64748B` | Descriptions, placeholders, metadata |
| Border | Light Gray | `#E2E8F0` | Card borders and dividers |


## Author: Syed Ahmad Shah

- CS241 Web Development Term Project

### GitHub: [ahmadshahdev](https://github.com/ahmadshahdev)

### Linkedin: [Syed Ahmad Shah](www.linkedin.com/in/dev-ahmadshah)