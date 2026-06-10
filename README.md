# Final — Web Lab 2026

Combined submission for the Web Lab Final exam, containing two questions.

## Q1 — Enterprise Admin & Analytics Dashboard (React)

A multi-page React dashboard with Analytics, Products, Add/Edit Product, E-commerce, and Logistics views. Uses Context API for cross-page state, integrates with the DummyJSON API for CRUD on products, includes time-range filters, click-through highlighting from Analytics → Products, and a polished ThunderClient-style UI.

```bash
cd Q1
npm install
npm run dev
```

See `Q1/README.md` for full details.

## Q2 — Library Management System Backend (Node.js + Express + MongoDB)

REST API for PageTurner Inc. with JWT auth and role-based authorization for Members, Librarians, and Admins. Complete MVC structure with Mongoose models, validation, and meaningful error responses.

```bash
cd Q2
npm install
copy .env.example .env   # then edit MONGODB_URI etc.
npm run seed             # creates required admin/librarian accounts + sample books
npm start                # runs on port 5000
```

Pre-seeded credentials (required by auto-grader):

| Role      | Email                   | Password    |
|-----------|-------------------------|-------------|
| Admin     | admin@library.com       | Admin@1234  |
| Librarian | librarian@library.com   | Lib@1234    |

See `Q2/README.md` for the full endpoint list and request examples.
