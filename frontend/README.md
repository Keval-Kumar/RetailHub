# RetailHub Frontend

React-based single-page frontend for the RetailHub e-commerce application.

## Technology

- React
- JavaScript
- Vite
- CSS
- React Router

## Requirements

- Node.js and npm.
- A running RetailHub Spring Boot API.

## Install dependencies

From this directory:

```powershell
npm ci
```

## Configure the API URL

Create a local `.env` file in this directory when the default local API URL is not suitable:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

For local testing against the Dockerized backend mapped to host port 8081, use:

```env
VITE_API_BASE_URL=http://localhost:8081/api
```

For the deployed frontend, Render's environment variable is configured as:

```text
VITE_API_BASE_URL=https://retailhub-backend-ox90.onrender.com/api
```

Vite embeds `VITE_` variables into the frontend at build time. Rebuild and redeploy the static site after changing this value. Never put secrets in frontend environment variables; values included in a browser build are public.

## Run the development server

```powershell
npm run dev
```

Default local URL: `http://localhost:5173`.

## Quality checks

```powershell
npm run lint
npm run build
```

The production build is written to `dist/`.

## Routing and SEO

Routes are defined in `src/AppRouter.jsx`. Route-specific page title, description, robots directives and canonical metadata are managed in `src/RouteSEO.jsx`. Public SEO files are stored in `public/` and copied to the root of the production build.

## Backend

The frontend calls the RetailHub Spring Boot REST API. See the root README and `docs/API.md` for setup and API details.
