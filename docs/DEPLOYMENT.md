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

RetailHub uses GitHub Actions for Continuous Integration and Render for hosting and deployment.

The GitHub Actions workflow is stored at:

` .github/workflows/ci.yml `

The pipeline runs on pushes to `main`, pull requests targeting `main`, and manual workflow execution.

### CI checks

Frontend:
- Node.js 22 setup.
- `npm ci`.
- `npm run lint`.
- `npm run build`.

Backend:
- Java 17 setup.
- Temporary PostgreSQL service for CI.
- Maven Wrapper verification.

The CI database is isolated from the production Neon database.

### Render deployment gating

Both Render services are configured to deploy after CI checks pass.

Release procedure:

1. Make and review changes locally.
2. Run relevant local checks.
3. Stage and commit the changes.
4. Push to `origin main`.
5. Check the GitHub Actions workflow.
6. Confirm all required CI jobs pass.
7. Check the affected Render service deployment.
8. Inspect build and runtime logs.
9. Confirm the service is live.
10. Verify the relevant functionality.

Render may skip a service deployment when changes do not affect files within that service's configured root directory.

Workflow-only changes do not require a new application deployment.

### Rollback

For a failed application release, inspect Render deployment history and select a previous successful deployment.

Review the target commit before initiating rollback.

After rollback, verify service availability and check whether Auto-Deploy needs to be re-enabled.

A Render application rollback does not restore the Neon database.

See `OPERATIONS-RUNBOOK.md` for incident response, monitoring and recovery instructions.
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
