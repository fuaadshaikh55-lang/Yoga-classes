# Yoga Backend (ZenFlow)

This is a minimal Express + MongoDB backend scaffold matching the frontend API for the ZenFlow yoga project.

Quick start

1. Copy `.env.example` to `.env` and fill `MONGODB_URI` and `JWT_SECRET` (and optionally `FRONTEND_URL`).

2. Install dependencies and run:

```bash
cd backend
npm install
npm run dev
```

3. If running frontend separately on port 3000, set the proxy in `frontend/package.json`:

```json
  "proxy": "http://localhost:5000"
```

Notes
- This implementation is a starting point: authentication uses JWT, payments are stubbed for demo.
- Create an admin user directly in MongoDB or register and update the role to `admin` to access admin routes.
