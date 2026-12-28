# RetailHub – E-Commerce Application

RetailHub is a full-stack e-commerce web application for browsing and purchasing retail products online. It includes customer authentication, shopping cart management, Cash on Delivery checkout, order tracking, and an administrator dashboard.

## Features

### Customer

- Customer registration and login
- Browse and search products
- Browse product categories
- Add, update and remove cart items
- Persistent shopping cart
- Cash on Delivery checkout
- View order history and order status

### Administrator

- Secure administrator login
- Administrator dashboard
- Add, edit and deactivate products
- Manage product stock
- View customer orders
- Update order delivery status

## Technology Stack

| Layer    | Technology                   |
| -------- | ---------------------------- |
| Frontend | React, JavaScript, Vite, CSS |
| Backend  | Java 17, Spring Boot         |
| Security | Spring Security, JWT, BCrypt |
| Database | PostgreSQL                   |
| ORM      | Spring Data JPA, Hibernate   |
| Build    | Maven Wrapper, npm           |

## Project Structure

```text
RetailHub/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .gitignore
│
├── backend/
│   └── retailhub-backend/
│       ├── src/
│       ├── pom.xml
│       └── .gitignore
│
├── .gitignore
└── README.md
```

## Prerequisites

- Java 17
- Node.js and npm
- PostgreSQL
- Git

## Database Setup

1. Create a PostgreSQL database named `retailhub_db`.
2. Create a database user with appropriate permissions.
3. Configure the database environment variables before starting the backend.

## Backend Setup

Open a terminal in `backend/retailhub-backend`.

Configure these environment variables:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`

Optional configuration:

- `JWT_EXPIRATION_MS`
- `DDL_AUTO`
- `APP_CORS_ALLOWED_ORIGINS`
- `PORT`

Run the backend:

```powershell
.\mvnw.cmd spring-boot:run
```

The default local backend address is:

`http://localhost:8080`

## Frontend Setup

Open another terminal in `frontend`.

Install dependencies:

```bash
npm install
```

Create a local `.env` file when needed:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

The default local frontend address is:

`http://localhost:5173`

## Verification

Frontend lint:

```bash
npm run lint
```

Frontend production build:

```bash
npm run build
```

Backend compilation:

```powershell
.\mvnw.cmd compile
```

## Order and Payment

RetailHub currently supports Cash on Delivery. Online payment integration is not included.

## Security

- Passwords are hashed using BCrypt.
- API authentication uses JWT.
- Administrator endpoints are role-protected.
- Database and signing secrets must be provided through environment variables.
- Never commit real credentials or `.env` files.

## Deployment

Production deployment requires a hosted PostgreSQL database, a deployed Spring Boot backend and a deployed React frontend. Configure the production environment variables and frontend origin on the hosting providers.

## Project Status

Core customer shopping, authentication, cart, checkout, order management and administrator functionality have been implemented and tested locally.

Production deployment and final release verification are separate steps.

## Dockerization

The RetailHub Spring Boot backend supports Docker using a multi-stage Docker build.

### Requirements

- Docker Desktop
- Docker Engine running

### Build Docker Image

Run from the project root:

```bash
docker build -t retailhub-backend:1.0.0 ./backend/retailhub-backend
```

### Run Docker Container

The backend listens on port 8080 inside the container.

Map the container port to a host port and provide the required environment variables:

- DB_URL
- DB_USERNAME
- DB_PASSWORD
- JWT_SECRET
- APP_CORS_ALLOWED_ORIGINS
- PORT

Do not include real credentials or secrets in the Docker image or Git repository.

### Architecture

React Frontend → Dockerized Spring Boot REST API → PostgreSQL Database

The database runs separately from the backend container.
