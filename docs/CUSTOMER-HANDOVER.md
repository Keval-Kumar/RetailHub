# RetailHub - Customer Handover Document

## 1. Project Information

| Item | Details |
|---|---|
| Project | RetailHub |
| Application type | Full-stack e-commerce application |
| Frontend | React 19, JavaScript, Vite |
| Backend | Java 17, Spring Boot 4.2.1 |
| Database | Neon PostgreSQL 18 |
| Source control | GitHub |
| Hosting | Render |
| Containerization | Docker |

## 2. Application Access

| Component | Address |
|---|---|
| Customer application | https://retailhub-frontend.onrender.com/ |
| Backend service | https://retailhub-backend-ox90.onrender.com |
| Products API | https://retailhub-backend-ox90.onrender.com/api/products |
| GitHub repository | https://github.com/Keval-Kumar/RetailHub |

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

The customer should receive:

- Complete frontend source code.
- Complete backend source code.
- Database structure and setup instructions.
- API documentation.
- Architecture documentation.
- Deployment documentation.
- Database backup and recovery instructions.
- Production operations runbook.
- GitHub Actions CI workflow.
- Docker configuration.

## 5. Account Ownership and Access Transfer

The following accounts must be reviewed during handover:

| Account | Required action |
|---|---|
| GitHub | Transfer repository ownership or grant appropriate customer access. |
| Render | Transfer service ownership or arrange customer-controlled access. |
| Neon | Transfer project ownership or arrange customer-controlled access. |
| Domain provider | Transfer domain ownership if a custom domain is used. |

The customer should have administrative control over their production infrastructure.

Do not send passwords, JWT secrets, database credentials or access tokens through public GitHub files or this document.

Use the providers' secure invitation and ownership-transfer mechanisms.

## 6. Environment Configuration

Backend configuration requires:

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

Production values must be entered securely in the relevant hosting provider.

The frontend API URL is embedded during the Vite build.

## 7. Deployment and Maintenance

The project uses GitHub Actions for CI and Render for hosting.

The deployment procedure is documented in:

`docs/DEPLOYMENT.md`

Operational troubleshooting and recovery instructions are documented in:

`docs/OPERATIONS-RUNBOOK.md`

Database recovery instructions are documented in:

`docs/DATABASE-BACKUP.md`

## 8. Known Limitations

- The current application supports Cash on Delivery only.
- Online payment gateway integration is not included.
- Render's current Free backend hosting can have cold-start delays.
- High availability is not guaranteed by the current hosting plan.
- Neon Free plan has limited point-in-time recovery history and snapshot capabilities.
- No scheduled Neon backup is currently configured.
- Advanced production monitoring and alerting are not established.
- A formal independent penetration test has not been performed.

These limitations should be reviewed before commercial production use.

## 9. Customer Responsibilities After Handover

The customer or their designated administrator should:

- Maintain access to GitHub and hosting accounts.
- Protect production credentials.
- Arrange suitable database backups.
- Review application logs and deployment status.
- Approve production releases.
- Maintain domain and hosting subscriptions where applicable.
- Arrange application maintenance and security updates.

## 10. Handover Acceptance

Project handover is complete only after the customer has received the required deliverables and confirmed access.

| Acceptance item | Confirmation |
|---|---|
| Source code received | Pending |
| Frontend access verified | Pending |
| Backend access verified | Pending |
| Hosting ownership/access transferred | Pending |
| Database access arranged | Pending |
| Technical documentation received | Pending |
| Operations instructions received | Pending |
| Known limitations communicated | Pending |
| Customer acceptance | Pending |

Customer / Organization: __________________

Handover date: __________________

Developer: __________________

Customer representative: __________________

Acceptance signature: __________________

---

Document: RetailHub Customer Handover
Purpose: Technical delivery and ownership transfer