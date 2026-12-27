# RetailHub Frontend

React-based frontend for the RetailHub e-commerce application.

## Technology

- React
- JavaScript
- Vite
- CSS
- React Router

## Requirements

- Node.js
- npm
- RetailHub Spring Boot backend

## Installation

```bash
npm install
```

## Environment Configuration

Create a local `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Do not commit the `.env` file.

## Run Development Server

```bash
npm run dev
```

Default URL: http://localhost:5173

## Code Quality

```bash
npm run lint
```

## Production Build

```bash
npm run build
```

Production build files are generated inside the `dist` directory.

## Backend

The frontend communicates with the RetailHub Spring Boot REST API.

See the main project README for database and backend setup instructions.
