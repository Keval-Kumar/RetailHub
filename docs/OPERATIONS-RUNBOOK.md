# RetailHub - Production Operations Runbook

## 1. Application Overview

RetailHub is a full-stack e-commerce application.

Production architecture:

- Frontend: React + Vite
- Backend: Java 17 + Spring Boot
- Database: Neon PostgreSQL 18
- Source control: GitHub
- CI: GitHub Actions
- Hosting: Render
- Backend packaging: Docker

## 2. Production URLs

| Component | URL |
|---|---|
| Frontend | https://retailhub-frontend.onrender.com/ |
| Backend | https://retailhub-backend-ox90.onrender.com |
| Products API | https://retailhub-backend-ox90.onrender.com/api/products |
| GitHub | https://github.com/Keval-Kumar/RetailHub |

## 3. Service Configuration

### Frontend

- Render service type: Static Site
- Root directory: frontend
- Build command: npm ci && npm run build
- Publish directory: dist

### Backend

- Render service type: Docker Web Service
- Root directory: backend/retailhub-backend
- Dockerfile: ./Dockerfile
- Java runtime: Java 17

### Database

- Provider: Neon
- Branch: production
- Database: retailhub_db
- Engine: PostgreSQL 18

## 4. Continuous Integration

GitHub Actions workflow:

.github/workflows/ci.yml

The workflow runs on pushes to main, pull requests targeting main, and manual execution.

Frontend job:
1. Checkout repository.
2. Set up Node.js 22.
3. Install dependencies using npm ci.
4. Run ESLint.
5. Generate the production build.

Backend job:
1. Checkout repository.
2. Set up Java 17.
3. Start a temporary PostgreSQL service.
4. Configure CI-only database and JWT environment variables.
5. Execute Maven Wrapper verification.

The CI database is temporary and separate from production Neon.

## 5. Continuous Deployment

Both Render services are configured to deploy after CI checks pass.

Standard release sequence:

1. Developer makes changes locally.
2. Run relevant local checks.
3. Review Git changes.
4. Commit changes to Git.
5. Push to the main branch.
6. GitHub Actions performs CI checks.
7. Render deploys the affected service after successful CI checks.
8. Inspect deployment logs.
9. Confirm the deployment is live.
10. Verify the relevant application functionality.

Application deployments should not be initiated to deploy documentation-only or workflow-only changes unnecessarily.

## 6. Monitoring and Logs

Backend monitoring:

1. Open the Render dashboard.
2. Select retailhub-backend.
3. Inspect service status.
4. Review application logs.
5. Inspect deployment events.
6. Review available CPU, memory and network metrics.

Important log messages:

| Message | Meaning |
|---|---|
| Started RetailhubBackendApplication | Spring Boot started |
| HikariPool - Start completed | Database connection pool initialized |
| HikariPool - Shutdown completed | Database pool closed |
| Tomcat started | HTTP server started |
| ERROR | Investigate application failure |
| WARN | Review possible application issue |

Render Free instances may spin down after inactivity. A slow first request can be a cold-start delay rather than an application failure.

Blank or unavailable metrics should not be interpreted as proof that the application is healthy.

## 7. Incident Response

When a production problem is reported:

1. Record the reported issue and time.
2. Check frontend and backend availability.
3. Inspect Render service status.
4. Examine application logs for errors and exceptions.
5. Check database connectivity.
6. Inspect recent deployment history.
7. Identify whether the problem is related to application code, configuration, hosting or database access.
8. Select an appropriate recovery action.
9. Verify service availability after recovery.
10. Document the incident and its resolution.

Do not make production configuration changes without understanding their impact.

## 8. Application Rollback

When a newly deployed application version causes a serious problem:

1. Open the affected Render service.
2. Navigate to Deploys.
3. Identify a previous successful deployment.
4. Review its commit and deployment details.
5. Obtain appropriate approval.
6. Initiate rollback.
7. Monitor the resulting deployment.
8. Verify application availability.
9. Re-enable automatic deployments if Render disabled them.
10. Document the recovery.

Important:

- Application rollback does not automatically restore PostgreSQL data.
- Rollback may disable Auto-Deploy.
- Application and database recovery are separate procedures.

## 9. Database Backup and Recovery

RetailHub uses Neon PostgreSQL.

Available recovery mechanisms must be checked against the current Neon subscription.

The production environment previously showed:
- Six-hour point-in-time history window.
- No manual snapshots created.
- No scheduled backup configured.

A separate PostgreSQL custom-format backup was created during the database migration.

Backup recommendations:

1. Keep database backups outside the Git repository.
2. Never commit database credentials.
3. Keep backups in a protected storage location.
4. Record backup creation dates.
5. Inspect backup archives periodically.
6. Practise restoring into a separate database.
7. Verify tables, constraints, sequences and representative records.

Before restoring Neon production, understand that branch-level restoration can affect every database on that branch.

Never restore or overwrite production without an approved recovery plan.

Detailed instructions:
docs/DATABASE-BACKUP.md

## 10. Security and Secrets

Production environment variables must be managed securely.

Required backend variables:

- DB_URL
- DB_USERNAME
- DB_PASSWORD
- JWT_SECRET
- DDL_AUTO
- APP_CORS_ALLOWED_ORIGINS
- PORT

Optional variables:

- JWT_EXPIRATION_MS
- SHOW_SQL
- FORMAT_SQL

Never:
- Commit real credentials.
- Publish JWT signing keys.
- Share database passwords in public documentation.
- Store production secrets in frontend VITE variables.
- Use production credentials in CI.

Use GitHub and Render access controls to restrict administrative permissions.

## 11. Maintenance Responsibilities

Recommended maintenance activities:

- Review application logs.
- Monitor hosting service status.
- Review GitHub Actions failures.
- Keep project dependencies updated deliberately.
- Maintain database backups.
- Verify restore procedures.
- Review security and access permissions.
- Record deployment and recovery events.

## 12. Known Limitations

- Render backend currently uses the Free instance.
- Free hosting may have cold-start delays.
- High availability is not guaranteed.
- Neon Free plan has limited recovery history and snapshot capabilities.
- RetailHub currently supports Cash on Delivery only.
- A formal independent penetration test has not been performed.
- Advanced production monitoring and alerting are not established.

## 13. Related Documentation

- README.md
- docs/ARCHITECTURE.md
- docs/API.md
- docs/DEPLOYMENT.md
- docs/DATABASE-BACKUP.md

---

Document: RetailHub Production Operations Runbook
Purpose: Production operation, troubleshooting and recovery