# Dine Suite POS - Project Overview

**Monorepo containing a complete restaurant POS system with cloud portal integration.**

## Project Structure

```
dinesuite-pos/
├── dinesuite-pos/          # Electron-based POS application (React + Vite)
├── dinesuite-backend/      # Node.js/Express API server with Prisma ORM
├── dinesuite-portal/       # Next.js cloud portal for hotel management
└── implementation_plan.md  # Detailed 7-issue implementation plan
```

---

## System Architecture

### 1. **dinesuite-pos** - Desktop POS Application
- **Tech Stack:** React 19, TypeScript, Vite, Electron 40
- **State Management:** Zustand
- **Database:** Better-SQLite3 (local)
- **Key Features:**
  - Table management and order billing
  - KOT (Kitchen Order Ticket) printing
  - Thermal printer integration (ESC-POS)
  - PDF bill generation (pdfkit)
  - Offline-first with cloud sync

### 2. **dinesuite-backend** - Central API Server
- **Tech Stack:** Node.js, Express 5, Prisma 5
- **Database:** PostgreSQL
- **Key Features:**
  - Hotel and menu management APIs
  - Order sync from POS devices
  - User authentication (JWT)
  - Dashboard analytics
  - Incremental sync support

### 3. **dinesuite-portal** - Cloud Management Portal
- **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript
- **UI:** Tailwind CSS, Framer Motion, Lucide icons
- **Key Features:**
  - Multi-hotel management
  - Order tracking and reporting
  - Menu configuration
  - Employee management
  - Subscription/billing management

---

## Building and Running

### POS Application (`dinesuite-pos/`)
```bash
cd dinesuite-pos
npm install
npm run dev        # Run Electron app with Vite dev server
npm run build      # Build for production
npm run lint       # Run ESLint
```

### Backend Server (`dinesuite-backend/`)
```bash
cd dinesuite-backend
npm install
npx prisma generate    # Generate Prisma client
npx prisma migrate     # Run migrations
npm run dev            # Run with nodemon (auto-reload)
npm run start          # Production start
```

### Cloud Portal (`dinesuite-portal/`)
```bash
cd dinesuite-portal
npm install
npm run dev        # Next.js dev server (port 3000)
npm run build      # Production build
npm run start      # Production start
npm run lint       # ESLint
```

---

## Key Configuration Files

| File | Purpose |
|------|---------|
| `dinesuite-backend/.env` | DATABASE_URL, JWT_SECRET, PORT |
| `dinesuite-portal/.env` | NEXT_PUBLIC_API_URL |
| `dinesuite-pos/.env` | API_SERVER_URL |
| `dinesuite-backend/prisma/schema.prisma` | Database schema (Hotels, Orders, Menu, etc.) |

---

## Development Conventions

### Code Style
- **TypeScript:** Strict mode enabled across all projects
- **React:** Functional components with hooks
- **Naming:** camelCase for variables/functions, PascalCase for components/types
- **Files:** `.ts` for logic, `.tsx` for React components

### Architecture Patterns
- **POS:** Zustand stores for state, custom hooks for business logic
- **Backend:** Route-based modular structure (`/server/routes/*.routes.js`)
- **Portal:** Next.js App Router with server components where possible

### Database
- **Prisma ORM** with PostgreSQL
- **SyncSource enum** tracks whether data originated from CLOUD or POS
- **Soft deletes** via `deletedAt` columns on most tables

---

## Critical Implementation Context

The project has an active **7-issue implementation plan** documented in `implementation_plan.md`:

1. **Round-off functionality** - Add auto round-off toggle to billing page
2. **Discount calculation** - Fix printed bill amounts after discounts
3. **Bill print data** - Ensure print data matches billing page calculations
4. **Subtotal layout** - Show subtotal after discount clearly
5. **Waived off unification** - Combine round-off + manual waiver into single column
6. **Order time sync** - Display actual order time in cloud portal
7. **Today filter** - Use businessDate (not createdAt) for date filtering

**Estimated effort:** ~11 hours total across 2-3 development sessions.

---

## Database Schema Overview

### Core Entities
- **Hotel** - Multi-tenant hotel/restaurant configuration
- **MenuCategory / MenuItem** - Menu structure with food types (VEG/NON_VEG/EGG/LIQUOR)
- **Order / OrderItem** - Order transactions with tax and discount tracking
- **Table / Area** - Floor plan and table management
- **Employee / WorkShift** - Staff management with PIN-based auth
- **Customer** - CRM with loyalty points and credit limits
- **Expense** - Expense tracking
- **SubscriptionPayment** - Hotel subscription billing

### Sync Architecture
- POS devices sync orders to cloud via `/pos/orders/live` endpoint
- `SyncSource` enum tracks data origin
- Incremental sync supported via `/pos/sync/incremental`

---

## API Endpoints (Key Routes)

| Route | Purpose |
|-------|---------|
| `POST /auth/*` | Authentication |
| `GET /pos/orders/live` | Fetch orders for sync |
| `POST /pos/sync/incremental` | Incremental data sync |
| `GET /hotel/:id/menu` | Menu retrieval |
| `POST /billing/*` | Bill creation and settlement |
| `GET /dashboard/stats` | Analytics data |

---

## Testing Practices

- No formal test suite currently configured
- Manual testing via implementation plan checklist
- ESLint configured for code quality

---

## Common Tasks

### Adding a new menu item field
1. Update `MenuItem` in `prisma/schema.prisma`
2. Run `npx prisma migrate dev`
3. Update POS frontend types in `src/types.d.ts`
4. Update portal forms as needed

### Modifying bill calculation logic
1. Update `prepareBillData()` in `dinesuite-pos/src/lib/printUtils.ts`
2. Ensure consistency with `BillingPage.tsx` calculations
3. Update both PDF and ESC-POS printer output in `printerService.cjs`

### Adding new sync fields
1. Add field to Prisma schema
2. Update sync route in `pos.orders.routes.js`
3. Update POS billing repository `billing.repo.cjs`
4. Update portal order display logic

---

## Known Technical Debt

- No automated tests (unit/integration)
- Backend uses CommonJS while frontend uses ES modules
- Printer service uses mixed callback/promise patterns
- Some calculation logic duplicated between POS and print utilities
