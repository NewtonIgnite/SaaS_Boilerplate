# Multi-Tenant SaaS Boilerplate

Production-ready boilerplate: Node.js/Express backend (PostgreSQL + Prisma), React (Vite) frontend, JWT auth with refresh tokens, RBAC (ADMIN/MANAGER/USER), multi-tenant data model.

## Folder Structure

```
saas-boilerplate/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── server.js
│       ├── app.js
│       ├── config/
│       │   └── db.js
│       ├── middleware/
│       │   ├── auth.middleware.js
│       │   ├── role.middleware.js
│       │   ├── error.middleware.js
│       │   └── validate.middleware.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   └── user.controller.js
│       ├── services/
│       │   ├── auth.service.js
│       │   └── user.service.js
│       ├── routes/
│       │   ├── index.js
│       │   ├── auth.routes.js
│       │   └── user.routes.js
│       ├── validators/
│       │   └── auth.validator.js
│       └── utils/
│           ├── jwt.js
│           ├── password.js
│           └── ApiError.js
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── axios.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   └── Navbar.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            └── AdminPanel.jsx
```

## Database Schema (Prisma)

- **Tenant**: `id`, `name`, `createdAt`, `updatedAt`
- **User**: `id`, `email` (unique), `password` (bcrypt hash), `name`, `role` (`ADMIN | MANAGER | USER`), `tenantId`, `refreshToken`, `isActive`, timestamps

First registered user of a tenant becomes `ADMIN`. ADMIN/MANAGER can manage users via API.

## Environment Setup

### Backend (`backend/.env`)

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?schema=public"
JWT_ACCESS_SECRET=replace_with_strong_secret
JWT_REFRESH_SECRET=replace_with_strong_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
```

## Local Setup

```bash
# Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev

# Frontend
cd frontend
cp .env.example .env
npm install
npm run dev
```

### With Docker

```bash
docker compose up --build
```

Runs PostgreSQL + backend. Run frontend separately with `npm run dev`, or build its Docker image for deployment.

## API Endpoints

Base URL: `/api/v1`

| Method | Endpoint            | Auth          | Roles          | Description                          |
|--------|---------------------|---------------|----------------|---------------------------------------|
| POST   | `/auth/register`    | Public        | -              | Register user (creates tenant if `tenantName` provided, role = ADMIN) |
| POST   | `/auth/login`       | Public        | -              | Login, returns access + refresh tokens |
| POST   | `/auth/refresh`     | Public        | -              | Exchange refresh token for new token pair |
| POST   | `/auth/logout`      | Bearer token  | Any            | Invalidate refresh token |
| GET    | `/users/me`         | Bearer token  | Any            | Get current user profile |
| GET    | `/users`            | Bearer token  | ADMIN, MANAGER | List users in tenant |
| PATCH  | `/users/:id/role`   | Bearer token  | ADMIN          | Update user role |
| PATCH  | `/users/:id/status` | Bearer token  | ADMIN          | Activate/deactivate user |
| GET    | `/health`           | Public        | -              | Health check |

### Request/Response Examples

**Register**
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePass123",
  "tenantName": "Acme Corp"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "ADMIN", "tenantId": "..." },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

**Login**
```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "jane@example.com", "password": "SecurePass123" }
```

**Authenticated request**
```http
GET /api/v1/users/me
Authorization: Bearer <accessToken>
```

## Security Best Practices Implemented

- Password hashing with bcrypt (12 salt rounds)
- JWT access (15m) + refresh (7d) token rotation; refresh tokens persisted and validated server-side
- `helmet` for secure HTTP headers
- CORS restricted to `CLIENT_URL`
- Rate limiting (`express-rate-limit`) on `/api`
- Input validation via `express-validator`
- Centralized error handling, no stack traces leaked in production
- Role-based access control middleware on protected routes
- `isActive` flag for soft-disabling accounts

## Cloud Deployment

- **Backend**: Render / Railway / AWS ECS — deploy via `backend/Dockerfile`, run `npx prisma migrate deploy` on release
- **Database**: Supabase / Neon / AWS RDS PostgreSQL — set `DATABASE_URL`
- **Frontend**: Vercel — set `VITE_API_BASE_URL` to deployed backend URL, build command `npm run build`, output `dist`

## Extending the System

- Add new modules: create `service` → `controller` → `routes`, register in `src/routes/index.js`
- Add new roles: extend `Role` enum in `prisma/schema.prisma`, run `npx prisma migrate dev`
- Tenant-scoped queries: filter by `req.user.tenantId` in service layer (pattern already used in `listUsers`)
"# SaaS_Boilerplate" 
"# SaaS_Boilerplate" 
