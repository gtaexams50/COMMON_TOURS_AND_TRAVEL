# Tours & Travel CRM

Production-grade Travel Agency CRM with two isolated portals:

- **Admin CRM** — travel business operations (leads, trips, payments, documents)
- **Developer Portal** — system settings, admin accounts, backups, integrations

**Roles:** `DEVELOPER` | `ADMIN` (no customer portal)

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | React, Vite, Tailwind CSS, Shadcn UI, React Router, Axios, React Hook Form, Zod, TanStack Query, Framer Motion, Lucide |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT (httpOnly cookies) |
| Integrations | Cloudinary, Gmail (Nodemailer), WhatsApp (wa.me click-to-chat) |

## Project Structure

```
ToursAndTravel/
├── frontend/     # React admin + developer portals
├── backend/      # Express REST API
└── docs/         # SRS and UI guidelines
```

## Prerequisites

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas URI

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI, JWT secrets (32+ chars), DEVELOPER_EMAIL/PASSWORD

npm install
npm run seed:developer
npm run dev
```

API runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
cp .env.example .env

npm install
npm run dev
```

App runs at `http://localhost:5173`

### 3. Login

Use the credentials from `DEVELOPER_EMAIL` / `DEVELOPER_PASSWORD` in backend `.env`.

- **Developer** → redirected to `/developer/dashboard`
- **Admin** accounts are created by Developer (Admin Accounts module — coming soon)

## Authentication

- Access token (15 min) + refresh token (7 days) in **httpOnly cookies**
- Developer and Admin portals are **strictly separated**
- No Razorpay — manual payment verification only

## API Endpoints (Phase 1–3)

```
GET  /api/v1/health
POST /api/v1/auth/login
POST /api/v1/auth/logout
POST /api/v1/auth/refresh
GET  /api/v1/auth/me
GET  /api/v1/admins              (Developer only — list admins)
POST /api/v1/admins              (Developer only — create admin)
PATCH /api/v1/admins/:id/status  (Developer only — activate/deactivate)
GET  /api/v1/search?q=...          (Admin only)
GET  /api/v1/notifications       (Admin only)
GET  /api/v1/whatsapp/config     (Public — phone + default message)
GET  /api/v1/whatsapp/link       (Public — ?message= optional override)
```

### WhatsApp (Contact on WhatsApp)

No Meta Business or Cloud API required. Set in backend `.env`:

```
WHATSAPP_PHONE_NUMBER=919876543210
WHATSAPP_DEFAULT_MESSAGE=Hello, I am interested in planning a trip.
```

Links use `https://wa.me/<phone>?text=<encoded_message>`. Mobile opens the app; desktop opens WhatsApp Web.

### Email (Gmail)

No queue or auto-mailer. Set in backend `.env`:

```
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=your-google-app-password
```

Send directly from any service or controller:

```js
import { sendEmail } from '../utils/email.js';

await sendEmail({
  to: 'customer@example.com',
  subject: 'Your quotation',
  text: 'Please find your quotation attached.',
  html: '<p>Please find your quotation attached.</p>', // optional
});
```

## Business Rules (critical)

1. Every enquiry creates a **Lead**, never a Customer directly
2. **Trip** is the central entity — owns payments, documents, communication
3. Customer → Trips → Payments (not Customer → Payments)
4. Payment **entries** (unlimited) → Total Paid → Remaining
5. No customer portal (no login/register/bookings for customers)

## Scripts

| Command | Location | Purpose |
|---------|----------|---------|
| `npm run dev` | frontend / backend | Start dev server |
| `npm run build` | frontend | Production build |
| `npm run seed:developer` | backend | Create first Developer account |
| `npm run create:admin` | backend | Create Admin account (Developer only — edit script file first) |

## Documentation

- `docs/SRS.md` — full system requirements
- `docs/UI_GUIDELINES.md` — design principles
