# Tekko Platform Frontend

Tekko is a Cameroon-focused service marketplace frontend that helps clients find qualified local providers, review their services, and unlock provider contact details. The product experience is designed around quick discovery, verified providers, and simple client access through MTN Mobile Money or Orange Money.

This repository contains the frontend application for the Tekko platform. It uses the Tekko API (the `tekko-back` project) for accounts, providers, contact access and messages. **Payments are turned off for now**, and most admin pages are still placeholders.

## Product Areas

- Public provider discovery with category, city, and service filters
- Provider profiles and contact-unlock payment flows
- Client dashboard, profile, settings, access history, and payment history
- Client registration, login, password recovery screens, and protected routes
- Admin dashboard, provider management, categories, transactions, unlocks, analytics, and audit logs
- Responsive layouts for public, client, and admin experiences

## Tech Stack

- React 19
- Vite 8
- React Router 7
- Tailwind CSS 4
- Axios
- Recharts
- Lucide React
- React Hot Toast

## Getting Started

### Requirements

- Node.js 18 or newer
- npm

### Install dependencies

```bash
npm install
```

### Start the API

Follow the setup steps in the `tekko-back` README, including `npm run seed`, then run `npm run dev` there. By default, this app uses `http://localhost:3000/api`. To use another address, copy `.env.example` to `.env` and change `VITE_API_BASE_URL`.

Open the app at `http://localhost:5173`, not `127.0.0.1`. The API's `CORS_ORIGINS` must match this address exactly. If Vite uses another port, change `CORS_ORIGINS` and `FRONTEND_URL` in the API's `.env`, then restart the API.

### Start the development server

```bash
npm run dev
```

Vite will print the local URL, usually `http://localhost:5173`.

### Other commands

```bash
npm run lint    # Run ESLint
npm run build   # Create a production build
npm run preview # Preview the production build locally
```

## Deploying on Vercel

[vercel.json](vercel.json) does two things:

- It forwards `/api/*` to the Tekko API, so login cookies stay on the frontend's domain. If the API address changes, update it there. **Use only an address you control**, because passwords and login cookies are sent to it.
- It opens `index.html` for page addresses, so direct links and password reset links work.

In the frontend's Vercel project, set `VITE_API_BASE_URL=/api` for **Production** only, then redeploy. Vite adds this value during the build, so changing it has no effect until the next deployment. Preview deployments also forward `/api/*` to the production API, so do not use them to test changes to data.

In the API's Vercel project, `FRONTEND_URL` must be the frontend's main address, and `CORS_ORIGINS` must include every address people use to log in.

## Important Routes

| Area | Route |
| --- | --- |
| Home | `/` |
| Providers | `/prestataires` |
| How it works | `/comment-ca-marche` |
| About | `/a-propos` |
| Login | `/connexion` |
| Registration | `/inscription` |
| Client dashboard | `/client` |
| Client payments | `/client/paiements` |
| Admin login | `/admin/connexion` |
| Admin dashboard | `/admin` |

## Accounts

The API handles logins. Access tokens are kept in memory only, and a secure refresh cookie restores the session after a reload. Client and admin logins share that cookie, so a browser can use only one at a time.

`npm run seed` in `tekko-back` creates these development accounts:

| Name | Email | Phone | Password |
| --- | --- | --- | --- |
| Amina Testeur | `amina.testeur@example.cm` | `690123456` | `TekkoDemo123` |
| Michel QA | `michel.qa@example.cm` | `677987654` | `TekkoDemo456` |

Accounts created in the old demo do not exist in the API. To remove them from the browser, delete the `tekko.demo.*` values in local storage and the `tekko-demo-access:*` values in session storage. To create an admin, follow the `tekko-back` README.

## Project Structure

```text
src/
	components/     Shared UI and layout components
	constants/      Route and application constants
	context/        React context providers
	data/           Page content and unused mock data
	features/       Feature-specific components and pages
	hooks/          Reusable React hooks
	pages/          Public top-level pages
	routes/         Router and protected-route definitions
	services/       API client, session, and services
	utils/          Formatting and utility functions
```

## Current Limitations

- Clients cannot start payments, even when the API uses mock payments. The payment page shows a contact only if the client already has access.
- The payment form and pop-ups are kept for later but are not used. They still contain simulated payment text.
- After login, the admin pages are still placeholders.
- The terms and privacy pages do not exist yet, and the support email still uses the old domain.
- Some claims on the site, such as `98.4%`, `~35 min` and `100% Vérifié`, still need proof or must be removed before launch.

## Development Notes

Keep feature-specific UI and behavior inside `src/features`, shared primitives inside `src/components`, and data access behind service modules. Use `useApi` to load data, and include everything the request uses in its key. Never save tokens or contacts in browser storage.

Before connecting payments, read sections 7–10 of `docs/FRONTEND_INTEGRATION.md` in `tekko-back`.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
