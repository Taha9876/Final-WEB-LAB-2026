# PageTurner — Library Management System Backend

Node.js + Express + MongoDB (Mongoose) backend with JWT auth and role-based authorization for **Members**, **Librarians**, and **Admins**.

## Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`)
- MVC project structure

## Project Structure

```
Q2/
├── server.js                  # entry point — boots app + DB
├── seed.js                    # creates required Admin/Librarian + sample books
├── .env.example
└── src/
    ├── app.js                 # Express app + middleware + route mount
    ├── config/db.js           # Mongoose connection
    ├── models/                # User, Book, Borrow
    ├── controllers/           # auth, book, borrow, catalog, member
    ├── middleware/            # auth (protect/authorize), error
    └── routes/                # auth, books, borrow, catalog, members
```

## Setup

```powershell
# 1. Install deps
npm install

# 2. Copy env and edit if needed
copy .env.example .env

# 3. Make sure MongoDB is running locally on 27017 (or set MONGODB_URI)

# 4. Seed required accounts
npm run seed

# 5. Start server (port 5000)
npm start
# or for hot-reload
npm run dev
```

Server runs on **`http://localhost:5000`**.

## Pre-seeded Accounts (required by auto-grader)

| Role      | Email                   | Password    |
|-----------|-------------------------|-------------|
| Admin     | admin@library.com       | Admin@1234  |
| Librarian | librarian@library.com   | Lib@1234    |

Run `node seed.js` (or `npm run seed`) to create / reset them.

## Authentication

All protected routes require:
```
Authorization: Bearer <JWT>
```
Obtain a token from `POST /api/auth/login`.

## Endpoints

### All Users
| Method | Endpoint                  | Description                  |
|--------|---------------------------|------------------------------|
| POST   | `/api/auth/register`      | Register a new **Member**    |
| POST   | `/api/auth/login`         | Login (any role)             |
| POST   | `/api/auth/logout`        | Logout (acknowledge)         |
| GET    | `/api/auth/profile`       | Get own profile              |
| PATCH  | `/api/auth/profile`       | Update own profile           |
| POST   | `/api/auth/reset-password`| Reset own password           |
| GET    | `/api/books`              | Search / list books          |

### Member
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/borrow`               | Borrow a book            |
| GET    | `/api/borrow`               | View own borrow history  |
| PATCH  | `/api/borrow/:id/return`    | Return a borrowed book   |
| PATCH  | `/api/borrow/:id/renew`     | Renew borrowing period   |

### Librarian (+ Admin where noted)
| Method | Endpoint                  | Description                       |
|--------|---------------------------|-----------------------------------|
| POST   | `/api/catalog`            | Add a new book (Librarian/Admin)  |
| PATCH  | `/api/catalog/:id`        | Update book (Librarian/Admin)     |
| GET    | `/api/borrow/overdue`     | View overdue borrowings           |
| GET    | `/api/members`            | View all members                  |
| PATCH  | `/api/borrow/:id/return`  | Return any member's borrow        |

### Admin
| Method | Endpoint                       | Description                |
|--------|--------------------------------|----------------------------|
| DELETE | `/api/catalog/:id`             | Delete a book              |
| PATCH  | `/api/members/:id/status`      | Suspend / activate member  |

## Sample Requests

### Register a Member
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ali Khan",
  "email": "ali@example.com",
  "password": "Pass@1234"
}
```

### Login as Admin
```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@library.com", "password": "Admin@1234" }
```

### Add a Book (Librarian/Admin)
```http
POST /api/catalog
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isbn": "9780201485677",
  "category": "Programming",
  "totalCopies": 2
}
```

### Borrow a Book (Member)
```http
POST /api/borrow
Authorization: Bearer <memberToken>
Content-Type: application/json

{ "bookId": "<mongoId>" }
```

### Suspend a Member (Admin)
```http
PATCH /api/members/<memberId>/status
Authorization: Bearer <adminToken>
Content-Type: application/json

{ "status": "suspended" }
```

## Error Responses

| Code | Meaning                                       |
|------|-----------------------------------------------|
| 400  | Validation error / bad input / business rule  |
| 401  | Missing or invalid JWT / bad credentials      |
| 403  | Authenticated but role not allowed / suspended|
| 404  | Resource not found                            |
| 500  | Server error                                  |

Body shape: `{ "message": "..." }`.

## Testing

Use Postman / ThunderClient / REST Client. A typical flow:

1. `POST /api/auth/login` with seeded admin/librarian.
2. Copy the `token` from the response.
3. Add header `Authorization: Bearer <token>` to subsequent calls.
4. Try each endpoint per role and capture screenshots.
