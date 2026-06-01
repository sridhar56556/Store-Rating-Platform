# Store Rating Platform

A premium full-stack web application designed to allow normal users to rate local stores, while administrators and store owners manage store data, ratings metrics, and accounts from tailored dashboards.

Built with **NestJS (Node.js)**, **MySQL (TypeORM)**, and **ReactJS (Vite + TailwindCSS)**.

---

## Project Structure

```
RateMyStore/                        # Workspace Root
├── README.md                       # Setup Guide
├── store-rating-platform/
    ├── backend/                    # NestJS Application
    │   ├── src/
    │   │   ├── auth/               # Register, Login, Change Password, JWT/Role guards
    │   │   ├── users/              # Admin users listing (filters/sorting) and details
    │   │   ├── stores/             # Store registrations and average star listings
    │   │   ├── ratings/            # Star rating submissions (1-5 stars) and updates
    │   │   ├── dashboard/          # Aggregation metrics for Admin and Store Owner views
    │   │   ├── seed/               # Startup seeder for Admin account
    │   │   ├── app.module.ts
    │   │   └── main.ts
    │   ├── .env                    # Database & JWT configurations
    │   └── package.json
    │
    └── frontend/                   # React Single Page App
        ├── src/
        │   ├── api/                # Axios interceptors (attaches/clears Bearer JWT tokens)
        │   ├── components/         # Navbar, ProtectedRoute, SortableTable, StarRating
        │   ├── pages/              # Login, Register, Dashboards, Users Lists, Add Forms
        │   ├── context/            # AuthContext provider (holds currentUser state)
        │   ├── App.jsx
        │   └── main.jsx
        ├── tailwind.config.js
        └── package.json
```

---

## How to Set Up and Run

### 1. Database Setup
Ensure that **MySQL** is running on your system (default port `3306`). 

If your MySQL root account has a password, please open the environment configuration file at `store-rating-platform/backend/.env` and update the `DB_PASSWORD` property to match:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=YOUR_PASSWORD_HERE
DB_NAME=store_rating_db
```

### 2. Launching the Backend
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd store-rating-platform/backend
   ```
2. Verify or create the database programmatically:
   ```bash
   node create-db.js
   ```
3. Start the NestJS development server:
   ```bash
   npm run start
   ```
   *(Or run `npm run start:dev` for live reload/watch mode)*

   The backend will bootstrap at [http://localhost:3000](http://localhost:3000), compile files, connect to MySQL, auto-generate tables, and seed the default admin account.

### 3. Launching the Frontend
1. Open another terminal and navigate to the frontend folder:
   ```bash
   cd store-rating-platform/frontend
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will spin up at [http://localhost:5173](http://localhost:5173).

---

## Seed Admin Credentials

Upon the initial launch, the system automatically checks and creates a default system administrator if no admin is present in the database:

* **Role**: Admin
* **Email**: `admin@platform.com`
* **Password**: `Admin@1234`
