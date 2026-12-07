# Skenetic Social AI — by Skenetic Digital

AI Social Media Marketing SaaS Platform built with React.js (JavaScript), Vite, Tailwind CSS, Node.js, Express.js, and MySQL.

## Quick Setup (Stage 1)

### 1. Database Setup
1. Ensure MySQL 8+ is running.
2. Copy `backend/.env.example` to `backend/.env` and update `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET`.
3. Initialize all 19 tables and seed default subscription plans:
   ```bash
   cd backend
   npm install
   npm run db:init
   ```

### 2. Run Backend API
```bash
cd backend
npm run dev
```
The API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Run Frontend App
```bash
cd frontend
npm install
npm run dev
```
The app runs on `http://localhost:5173`.
