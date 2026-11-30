# Campusly Student Management

A responsive React and Vite frontend for the existing StudentSystem Express/MongoDB backend. The application uses live API data; it does not seed a demo database or silently fall back to local mock records.

## Run locally

1. Configure the backend using `D:\Backend\StudentSystem\.env.example`. Put your real MongoDB URI and a long random JWT secret in the backend `.env` file. Never put either secret in a `VITE_` variable.
2. Set `FRONTEND_ORIGINS=http://localhost:5173` in the backend `.env` file for a separate-origin deployment. The local Vite proxy is same-origin from the browser and forwards `/api` to port 3000.
3. Start the backend from `D:\Backend\StudentSystem`:

   ```sh
   npm install
   npm start
   ```

4. Start the frontend from this folder:

   ```sh
   npm install
   npm run dev
   ```

The frontend reads `VITE_API_BASE_URL` from `.env`; `.env.example` uses `/api`. Restart Vite after changing environment variables.

## Deploy to Vercel

Import the `LMS-Frontend` GitHub repository as a Vite project with the project root set to this directory. Use `npm run build` and `dist` as the output directory. The rewrite in `vercel.json` sends client-side routes back to the React app.

Set this environment variable for Production (and Preview if previews will be used):

- `VITE_API_BASE_URL=https://student-management-system-snowy-pi.vercel.app/api`

The backend must allow the exact deployed frontend origin in `FRONTEND_ORIGINS`. Since the frontend and API are on separate Vercel domains, configure the backend cookie with `AUTH_COOKIE_SAME_SITE=none` and `AUTH_COOKIE_SECURE=true`; production cookies must use HTTPS. The browser may still restrict cross-site cookies, so a custom same-site domain or same-origin reverse proxy is preferable for a production deployment.

## Public and protected features

- `/` is the public landing page. Guests can browse `/courses` and `/faculty`, including their public detail pages.
- `/login` is the only account-access page and accepts administrator, faculty, and student accounts provisioned by the institution. `/register` redirects to `/login`. After login, role-restricted workspace routes are enforced in the frontend and backend.
- Login stores the JWT in a backend-set HttpOnly cookie; frontend JavaScript does not read or persist the token. Axios sends cookies with credentials, and `/auth/me` restores the session after refresh.
- The backend requires an exact configured `Origin` or `Referer` for state-changing requests. Configure `FRONTEND_ORIGINS` in the backend environment for the browser origin in use.
- `/profile` supports role-permitted profile updates and current-password-verified password changes.
- Password recovery is not available: the backend has no email, OTP, or other verified recovery channel.

## API contract

The frontend calls existing endpoints through `src/api/`:

| Purpose | Endpoint | Access |
| --- | --- | --- |
| Login / session | `POST /api/auth/login`, `GET /api/auth/me` | Public login / authenticated session |
| Change own password | `POST /api/auth/change-password` | Authenticated |
| Courses | `GET /api/courses`, `GET /api/courses/:id` | Public reads |
| Public faculty | `GET /api/faculty`, `GET /api/faculty/:id` | Public; limited fields |
| Faculty administration | `GET /api/faculty/manage`, `GET /api/faculty/manage/:id` | Admin |
| Student/faculty/course CRUD | Existing resource routes | Enforced by backend role middleware |

Course enrollment and faculty assignment are not represented in the existing backend models or endpoints. The UI therefore does not invent rosters or faculty-course assignments. Public faculty responses expose only name, department, and specialization.

The backend permits no cross-origin browser requests unless an origin is added to `FRONTEND_ORIGINS`. For production, use a same-origin reverse proxy or set that allowlist to the exact frontend origin(s); do not use `*`.

## State, themes, and performance

Authentication and the current user are shared through Context and restored from the HttpOnly cookie using `/auth/me`. The JWT is not stored in `localStorage` or `sessionStorage`. Theme preference is stored in `localStorage` and restored before React renders. Forms, search, errors, and fetched screen data remain local to the relevant page.

Routes are lazy-loaded. Search filters the records returned by the existing API, and lists render eight rows per page. Because the current backend returns complete collections, this limits DOM work but does not reduce response size; server pagination requires backend support.

## Project layout

- `src/api/` — centralized Axios configuration and auth, student, faculty, and course services.
- `src/components/` — shared application shell, public navigation, controls, feedback, and theme toggle.
- `src/context/` — authentication and theme state.
- `src/pages/` — public pages, registration/login, dashboard/profile, and role-based management pages.
- `src/App.css` and `src/index.css` — responsive visual system and Tailwind entry point.
