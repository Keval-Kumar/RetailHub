# RetailHub Deployment Guide

This guide describes the current hosting layout and the configuration required to deploy RetailHub. Do not put real secrets in this document or commit them to Git.

## Current production services

| Component | Provider | Address |
|---|---|---|
| React frontend | Render Static Site | https://retailhub-frontend.onrender.com/ |
| Spring Boot backend | Render Docker Web Service | https://retailhub-backend-ox90.onrender.com |
| PostgreSQL | Neon | Managed PostgreSQL project in Singapore region |
| Source repository | GitHub | https://github.com/Keval-Kumar/RetailHub |

## Frontend Render configuration

- Service type: Static Site.
- Repository: `Keval-Kumar/RetailHub`.
- Branch: `main`.
- Root directory: `frontend`.
- Build command: `npm ci && npm run build`.
- Publish directory: `dist`.
- Build environment variable:

```text
VITE_API_BASE_URL=https://retailhub-backend-ox90.onrender.com/api
```

Vite embeds `VITE_` variables at build time. If the API URL changes, update the Render environment variable and rebuild/redeploy the frontend.

## Backend Render configuration

- Service type: Web Service using Docker.
- Repository: `Keval-Kumar/RetailHub`.
- Branch: `main`.
- Root directory: `backend/retailhub-backend`.
- Dockerfile path relative to the root directory: `./Dockerfile`.
- The Dockerfile builds the Spring Boot JAR and runs it on a Java 17 runtime image.

Configure the following environment variables in the Render dashboard:

| Variable | Purpose |
|---|---|
| `DB_URL` | JDBC URL for the Neon database; use the pooled endpoint for application traffic and require TLS |
| `DB_USERNAME` | Application database role |
| `DB_PASSWORD` | Application database password |
| `JWT_SECRET` | Stable Base64-encoded secret decoding to at least 32 random bytes |
| `DDL_AUTO` | `validate` for the deployed schema after migration |
| `JWT_EXPIRATION_MS` | Optional; default is 3600000 milliseconds |
| `APP_CORS_ALLOWED_ORIGINS` | `https://retailhub-frontend.onrender.com` |
| `SHOW_SQL` | `false` |
| `FORMAT_SQL` | `false` |
| `PORT` | Normally supplied by Render; the Spring Boot configuration reads it |

Do not copy production values into a README, Dockerfile, source file or Git commit. Enter secrets directly in the hosting provider's environment-variable settings.

## CORS

The backend reads allowed origins from `APP_CORS_ALLOWED_ORIGINS`. For the current production frontend, the value is:

```text
https://retailhub-frontend.onrender.com
```

When changing the frontend domain, update the backend CORS environment variable to the exact new origin and redeploy/restart the backend.

## Automatic deployment workflow

The Render services are connected to the GitHub repository and branch `main`.

1. Make a code or documentation change locally.
2. Run the relevant local checks.
3. Review `git diff` and `git status`.
4. Commit the change.
5. Push to `origin main`.
6. Render detects the commit and deploys the affected service.
7. Wait for `Deploy succeeded` / `Live`.
8. Test the deployed feature or endpoint.

Frontend-only changes trigger the static-site build. Backend changes trigger the Docker build/deployment. Documentation-only changes do not require an application rebuild unless the hosting configuration is also changed.

## Deployment verification

Backend product API:

```powershell
Invoke-RestMethod -Uri "https://retailhub-backend-ox90.onrender.com/api/products" -Method Get -TimeoutSec 120
```

Expected behaviour: a JSON list of active products. The first request can be slow if the free backend instance has spun down.

Frontend: open https://retailhub-frontend.onrender.com/ and test browsing, login, cart, checkout and the administrator workflow.

SEO files:

- `https://retailhub-frontend.onrender.com/robots.txt`
- `https://retailhub-frontend.onrender.com/sitemap.xml`

## Free-tier limitations

The current Render free backend may spin down after inactivity and take time to wake up. Free hosting is intended for demonstration/hobby workloads and should not be treated as a production availability guarantee. Check provider pricing and limits before changing service tiers.
