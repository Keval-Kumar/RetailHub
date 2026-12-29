# RetailHub REST API Reference

**Production API base URL:** `https://retailhub-backend-ox90.onrender.com/api`
**Local API base URL:** `http://localhost:8080/api`

Requests and responses use JSON unless otherwise noted.

## Authentication

For protected endpoints, send the JWT returned by registration or login:

```http
Authorization: Bearer <accessToken>
```

The authentication response contains `accessToken`, `tokenType`, `expiresIn`, `userId`, `fullName`, `email`, and `role`. The configured default token lifetime is 3600 seconds (one hour).

## Access summary

| Endpoint group | Access |
|---|---|
| `POST /api/auth/register` | Public |
| `POST /api/auth/login` | Public |
| `GET /api/products` and `GET /api/products/{id}` | Public |
| `/api/admin/**` | `ADMIN` role required |
| Cart and customer order endpoints | Authenticated user required |
| `GET /api/health` | Authentication required by the current catch-all security rule unless the security configuration is changed |

The security configuration permits `/api/auth/**`, public product GET requests, and requires `ADMIN` for `/api/admin/**`. All remaining requests require authentication.

## Authentication endpoints

### Register

`POST /api/auth/register`

Request body:

```json
{
  "fullName": "Example Customer",
  "email": "customer@example.com",
  "password": "Use-A-Strong-Password",
  "phone": "9876543210"
}
```

Validation:

- `fullName`: required; maximum 100 characters.
- `email`: required; must be a valid email; maximum 150 characters.
- `password`: required; 8–72 characters.
- `phone`: optional; maximum 20 characters.

Successful registration returns HTTP `201 Created` and an authentication response.

### Login

`POST /api/auth/login`

Request body:

```json
{
  "email": "customer@example.com",
  "password": "Use-A-Strong-Password"
}
```

Validation:

- `email`: required and valid email format.
- `password`: required; maximum 72 characters.

Successful login returns HTTP `200 OK`. Invalid credentials are mapped to HTTP `401 Unauthorized`; a disabled account is mapped to HTTP `403 Forbidden`.

Authentication response fields:

| Field | Meaning |
|---|---|
| `accessToken` | Signed JWT bearer token |
| `tokenType` | `Bearer` |
| `expiresIn` | Token lifetime in seconds |
| `userId` | Authenticated user identifier |
| `fullName` | User's full name |
| `email` | User's email |
| `role` | User role, such as `CUSTOMER` or `ADMIN` |

## Product endpoints

These GET endpoints are public and return active products.

| Method | Path | Description |
|---|---|---|
| GET | `/api/products` | List active products |
| GET | `/api/products/{id}` | Get one active product by ID |

A product response contains `id`, `name`, `description`, `price`, `imageUrl`, `stock`, `active`, and `category`. The category response contains `id`, `name`, and `description`.

## Cart endpoints

All cart endpoints require an authenticated user. The backend derives the user ID from the JWT `userId` claim.

| Method | Path | Description |
|---|---|---|
| GET | `/api/cart` | Retrieve the current user's cart |
| POST | `/api/cart/items` | Add a product to the cart |
| PUT | `/api/cart/items/{productId}` | Update a cart item's quantity |
| DELETE | `/api/cart/items/{productId}` | Remove a product from the cart |
| DELETE | `/api/cart` | Clear the cart |

Add item request:

```json
{
  "productId": 1,
  "quantity": 2
}
```

Both fields are required and must be positive.

Update quantity request:

```json
{
  "quantity": 3
}
```

`quantity` is required and must be positive.

Cart response fields:

- `cartId`
- `items`: a list containing `productId`, `productName`, `unitPrice`, `imageUrl`, `quantity`, and `lineTotal`
- `total`

## Customer order endpoints

All customer order endpoints require authentication. The backend uses the JWT `userId` claim to scope orders to the logged-in user.

| Method | Path | Description |
|---|---|---|
| POST | `/api/orders` | Place a COD order |
| GET | `/api/orders` | List the current user's orders |
| GET | `/api/orders/{orderId}` | Retrieve one of the current user's orders |

Place order request:

```json
{
  "deliveryAddress": "Example street, house number",
  "city": "Bengaluru",
  "state": "Karnataka",
  "postalCode": "560001",
  "phone": "9876543210"
}
```

Validation:

- `deliveryAddress`: required; maximum 500 characters.
- `city`: required; maximum 100 characters.
- `state`: required; maximum 100 characters.
- `postalCode`: required; 5–10 characters.
- `phone`: required; maximum 20 characters.

The current implementation supports Cash on Delivery; online payment gateway integration is not included.

Order response fields:

- `orderId`, `status`, `paymentMethod`, `totalAmount`
- `deliveryAddress`, `city`, `state`, `postalCode`, `phone`
- `createdAt`
- `items`: `productId`, `productName`, `unitPrice`, `quantity`, `lineTotal`

## Administrator endpoints

Every `/api/admin/**` endpoint requires a valid JWT whose role maps to `ROLE_ADMIN`.

### Product management

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/products` | List products for administration |
| POST | `/api/admin/products` | Create a product |
| PUT | `/api/admin/products/{id}` | Update product details and stock |
| DELETE | `/api/admin/products/{id}` | Deactivate a product |

Create/update product request:

```json
{
  "name": "Wheat Flour 5kg",
  "description": "Fresh wheat flour",
  "price": 240.00,
  "imageUrl": "",
  "stock": 30,
  "categoryId": 1
}
```

Validation:

- `name`: required; maximum 150 characters.
- `description`: maximum 500 characters.
- `price`: required; minimum 0.01; up to 8 integer digits and 2 fractional digits.
- `imageUrl`: maximum 255 characters.
- `stock`: required; zero or greater.
- `categoryId`: required; positive value.

Create product returns HTTP `201 Created`. Deactivate product returns HTTP `204 No Content`.

### Order administration

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/orders` | List all customer orders |
| PATCH | `/api/admin/orders/{orderId}/status` | Update an order's status |

Update status request:

```json
{
  "status": "<valid OrderStatus enum value>"
}
```

The status field is required. Consult the backend `OrderStatus` enum for the exact accepted values; this reference intentionally does not guess them.

## Health endpoint

`GET /api/health` returns the text `RetailHub backend is running!` from the health controller. Under the current security configuration, it is not explicitly permitted and therefore falls under the rule requiring authentication.

## Notes

- DTO validation is applied to request bodies where the controller uses `@Valid`.
- Do not expose real passwords, bearer tokens, database URLs containing credentials, or JWT secrets in API examples.
- This reference documents controller mappings and DTOs inspected in the project source. Error formats and all possible service-level business errors are not exhaustively specified here.
