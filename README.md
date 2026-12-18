# Aadhunik Water Care Services • Enterprise Platform & Billing ERP (v2.0)

Complete end-to-end production-grade full-stack application with:
- **Admin Login Portal** protecting both **Physical Bill ERP** and **Site Progress Pipeline** (`/admin/login` gate).
- **Interactive Site Progress Board** allowing owners to add new jobs, move jobs across stages (`<` / `>` or dropdown), edit stage details, and directly trigger billing on completion.
- **Exact Physical A4 Bill ERP**:
  - Center-aligned Entity Header (Name, Address, Mobile) with conditional logo for `AADHUNIK WATER CARE SERVICES`.
  - Zero pre-filled default rows (starts clean with `+ Add Row`).
  - Reorderable custom columns (`←` / `→` buttons to swap column positions, e.g., 3rd to 1st) + Delete column (`×`) + Delete row (`Trash` icon).
  - Real-time automatic **Amount in Words** conversion in both **English** (Indian Lakhs/Crores system) and **Hindi** (Devanagari).
  - Full 100% localization toggle: selecting **English** renders every label/header/footer in English; selecting **Hindi** renders every label/header/footer in Hindi.
  - High-contrast dark ink styling (`#09090B` / `#1E293B`) optimized for crisp Black & White laser printing.
  - True **A4 Sheet Sizing** (`210mm x 297mm`) with auto-font compression as rows grow, and automatic multi-page A4 sheet pagination when content exceeds single-page capacity.
  - Circular blue/dark rubber ink stamp showing **only the given person's name** (no company name in stamp).

---

## Database Schema & Setup (PostgreSQL)

- **Database Name:** `aadhunik_db`
- **SQL Setup Script:** `database/schema.sql`
- **Tables:**
  1. `admin_users` (Admin credentials & roles)
  2. `bills` (Master `.cdr` & `.pdf` metadata, JSON rows/columns, 15-day purge timestamps)
  3. `site_jobs` (Kanban site progress cards & stages)
  4. `customer_snapshots` (Active client snapshot CRM & recurring cleaning cycles)
  5. `banners` (Owner default & promotional campaign posters/videos)

---

## Quick Start (Local Development)

### 1. Database Setup
```sql
CREATE DATABASE aadhunik_db;
```
Run `database/schema.sql` (or let Spring Boot JPA `ddl-auto: update` create the tables automatically).

### 2. Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8080`.
Default Admin Login: `admin` / `aadhunik@2026`

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/`.
