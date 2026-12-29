# RetailHub - Release Notes

## Proposed Release: v1.0.0

### Application

RetailHub is a full-stack e-commerce demonstration application.

### Included Features

Customer:
- Registration and authentication.
- Product browsing and search.
- Categories.
- Shopping cart.
- Cash on Delivery checkout.
- Order history.

Administrator:
- Administrator authentication.
- Product management.
- Stock management.
- Order viewing and status management.

### Technology

- React 19 and Vite.
- Java 17 and Spring Boot 4.2.1.
- Spring Security and JWT.
- PostgreSQL 18.
- Spring Data JPA and Hibernate.
- Docker.
- Render.
- Neon.
- GitHub Actions.

### Deployment

Frontend:
https://retailhub-frontend.onrender.com/

Backend:
https://retailhub-backend-ox90.onrender.com

Repository:
https://github.com/Keval-Kumar/RetailHub

### CI/CD

GitHub Actions performs:
- Frontend dependency installation.
- ESLint verification.
- Frontend production build.
- Backend Maven verification.
- Backend verification using temporary PostgreSQL.

Render is configured to deploy after successful CI checks.

### Current Release Baseline

Currently deployed application commit: `c43f78d`

Latest CI configuration commit: `66185e4`

The final Git release tag should be created only after the handover documentation and screenshots are finalised.

### Known Limitations

- COD-only payments.
- Free-tier hosting limitations.
- Limited database recovery history.
- Advanced production monitoring not configured.

This is a proposed release record, not confirmation that Git tag v1.0.0 has already been created.