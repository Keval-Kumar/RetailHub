# RetailHub - Customer Handover Document

## 1. Project Information

| Item             | Details                           |
| ---------------- | --------------------------------- |
| Project          | RetailHub                         |
| Application type | Full-stack e-commerce application |
| Frontend         | React 19, JavaScript, Vite        |
| Backend          | Java 17, Spring Boot 4.2.1        |
| Database         | Neon PostgreSQL 18                |
| Source control   | GitHub                            |
| Hosting          | Render                            |
| Containerization | Docker                            |
| Release          | v1.0.0                            |

## 2. Application Access

| Component            | Address                                                      |
| -------------------- | ------------------------------------------------------------ |
| Customer application | https://retailhub-frontend.onrender.com/                     |
| Backend service      | https://retailhub-backend-ox90.onrender.com                  |
| Products API         | https://retailhub-backend-ox90.onrender.com/api/products     |
| GitHub repository    | https://github.com/Keval-Kumar/RetailHub                     |
| GitHub release       | https://github.com/Keval-Kumar/RetailHub/releases/tag/v1.0.0 |

## 3. Delivered Functionality

### Customer functionality

- Registration and login.
- Product browsing and search.
- Product categories.
- Shopping cart management.
- Cart persistence.
- Cash on Delivery checkout.
- Order history and order details.

### Administrator functionality

- Administrator login.
- Product creation and editing.
- Product deactivation.
- Product stock management.
- Customer order viewing.
- Order delivery-status management.

## 4. Technical Deliverables

- Complete frontend source code.
- Complete backend source code.
- Database structure and setup instructions.
- REST API documentation.
- Architecture documentation.
- Deployment documentation.
- Database backup and recovery instructions.
- Production operations runbook.
- GitHub Actions CI workflow.
- Docker configuration.
- Application screenshots.
- Release notes.

## 5. Account Ownership and Access Transfer

The following accounts must be reviewed during an actual customer handover:

| Account         | Required action                                                                   |
| --------------- | --------------------------------------------------------------------------------- |
| GitHub          | Transfer repository ownership or grant appropriate customer access.               |
| Render          | Transfer service access or recreate services under customer-controlled ownership. |
| Neon            | Transfer project ownership or arrange customer-controlled access.                 |
| Domain provider | Transfer domain ownership if applicable.                                          |
| Secret manager  | Arrange secure production credential access.                                      |

The customer should have administrative control over their production infrastructure.

Use official invitations and ownership-transfer mechanisms. Never send passwords or production secrets through public documents.

## 6. Environment Configuration

Backend configuration:

- DB_URL
- DB_USERNAME
- DB_PASSWORD
- JWT_SECRET
- DDL_AUTO
- APP_CORS_ALLOWED_ORIGINS
- PORT

Optional settings:

- JWT_EXPIRATION_MS
- SHOW_SQL
- FORMAT_SQL

Frontend configuration:

- VITE_API_BASE_URL

Production values must be configured securely in the respective hosting provider.

## 7. Deployment and Maintenance

RetailHub uses GitHub Actions for Continuous Integration and Render for hosting.

The deployment procedure is documented in:

`docs/DEPLOYMENT.md`

Operational troubleshooting and recovery instructions:

`docs/OPERATIONS-RUNBOOK.md`

Database backup and recovery instructions:

`docs/DATABASE-BACKUP.md`

## 8. Known Limitations

- Cash on Delivery only; no online payment gateway.
- Render Free hosting may introduce cold-start delays.
- High availability is not guaranteed.
- Neon Free plan has limited recovery history and snapshot capabilities.
- No scheduled Neon backup is currently configured.
- Advanced production monitoring and alerting are not established.
- A formal independent penetration test has not been performed.

These limitations must be reviewed before commercial production use.

## 9. Customer Responsibilities After Handover

The customer or designated administrator should:

- Maintain access to GitHub and hosting accounts.
- Protect production credentials.
- Arrange suitable database backups.
- Review application logs and deployment status.
- Approve production releases.
- Maintain hosting and domain subscriptions where applicable.
- Arrange application maintenance and security updates.

## 10. Handover Acceptance

**Handover Type:** Simulated Customer Handover (Training Exercise)

**Project:** RetailHub E-Commerce Application

**Release:** v1.0.0

**Handover Date:** December 29, 2026

### Acceptance Checklist

| Item                                     | Status                |
| ---------------------------------------- | --------------------- |
| Source code and repository documentation | Accepted - Simulation |
| Frontend and backend application access  | Accepted - Simulation |
| Technical documentation                  | Accepted - Simulation |
| Deployment procedures explained          | Accepted - Simulation |
| Database backup and recovery explained   | Accepted - Simulation |
| Operations and maintenance explained     | Accepted - Simulation |
| Known limitations communicated           | Accepted - Simulation |

### Final Acceptance

The simulated customer handover meeting has been completed.

The project deliverables, architecture, deployment process, maintenance responsibilities and known limitations were explained during this training exercise.

No actual customer ownership transfer or customer signature has taken place.

**Simulated Acceptance Result:** Accepted

**Project Status:** Ready for simulated closure.

## 11. Project Closure

RetailHub v1.0.0 has completed its planned development and technical delivery activities.

- Application development completed.
- CI pipeline configured and successfully executed.
- Render deployment workflow configured.
- Technical and operational documentation prepared.
- GitHub release v1.0.0 published.
- Simulated customer handover completed.

**Final Project Status:** Completed for the agreed demonstration scope.

---

Document: RetailHub Customer Handover
Purpose: Technical delivery, ownership transfer planning and simulated project closure.
