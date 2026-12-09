# ✝️ FaithOS

> **A modern cloud-based Church Management System built with Java, Spring Boot, and PostgreSQL.**

FaithOS is a Software-as-a-Service (SaaS) platform designed to help churches manage their daily operations, members, ministries, events, attendance, finances, and communication in a secure and scalable way.

This project is being developed as a real-world software engineering project, following professional architecture, Git workflows, and best practices.

---

## 🚀 Vision

Our goal is to build a modern church management platform that is:

- Secure
- Scalable
- Easy to use
- Cloud-ready
- Multi-tenant (multiple churches using the same platform)

Each church has its own isolated workspace and data.

---

## 🛠️ Tech Stack

### Backend

- Java 17
- Spring Boot
- Spring Data JPA
- Spring Security
- Hibernate
- Maven

### Database

- PostgreSQL
- Flyway database migrations

### Frontend

- React
- TypeScript
- Vite

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman

### Delivery

- Docker Compose for local PostgreSQL
- GitHub Actions for backend and frontend verification

---

## 📁 Project Structure

```text
src
├── main
│   ├── java
│   │   └── com.obysoft.faithOS
│   │       ├── controller
│   │       ├── service
│   │       ├── repository
│   │       ├── entity
│   │       ├── dto
│   │       ├── mapper
│   │       ├── config
│   │       ├── security
│   │       ├── validation
│   │       └── exception
│   │
│   └── resources
│       └── application.properties
│
└── test
```

---

## 📌 Current Features

- ✅ Isolated multi-church registration and administration
- ✅ Secure cookie-based JWT authentication
- ✅ Role-based access for administrators, pastors, leaders, and members
- ✅ People and user account management
- ✅ Ministries, events, and contributions
- ✅ Live dashboard backed by the API
- ✅ English, French, Brazilian Portuguese, and Haitian Creole
- ✅ PostgreSQL schema managed with Flyway
- ✅ Automated backend and frontend CI

---

## 🗺️ Roadmap

### Version 0.1 — Foundation

- [x] Spring Boot
- [x] PostgreSQL
- [x] Church CRUD
- [x] REST API
- [x] GitHub Repository

### Version 0.2 — Authentication

- [x] User registration
- [x] BCrypt password encryption
- [x] JWT authentication
- [x] Login
- [x] Role-based authorization

### Version 0.3 — Member Management

- [x] Member registration
- [x] Search
- [x] Update
- [x] Account activation and suspension
- [ ] Invitation and mandatory first-login password change
- [x] Pagination

### Version 0.4 — Ministries

- [x] Ministry management
- [x] Leaders
- [x] Member assignment

### Version 0.5 — Attendance

- [x] Worship attendance
- [x] Bible study attendance
- [x] Reports

### Version 0.6 — Finance

- [x] Contributions
- [x] Expenses
- [x] Financial reports

### Version 1.0

- [x] Dashboard
- [x] Reports
- [x] Notifications
- [x] File uploads
- [x] Production deployment

---

## 🏗️ Architecture

FaithOS follows a layered architecture.

```text
Client
   │
   ▼
Controller
   │
   ▼
Service
   │
   ▼
Repository
   │
   ▼
PostgreSQL
```

---

## 🔒 Security

Authentication is implemented using:

- Short-lived JWT tokens in Secure, HttpOnly, SameSite cookies
- Spring Security
- BCrypt Password Encryption
- Role-Based Access Control (RBAC)
- Login rate limiting
- Per-church data isolation

Roles planned:

- SUPER_ADMIN
- CHURCH_ADMIN
- PASTOR
- LEADER
- MEMBER

---

## 📬 API

All endpoints live under `/api` and are scoped to the signed-in user's church unless noted otherwise. Unless marked **Public**, every endpoint requires an authenticated session. State-changing requests must send the CSRF token from `GET /api/auth/csrf`.

**Access legend:** Public = no login · Any = any signed-in user · SA = `SUPER_ADMIN` · CA = `CHURCH_ADMIN` · P = `PASTOR` · L = `LEADER`

### Authentication & setup

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Sign in and receive the auth cookie |
| POST | `/api/auth/register-church` | Public | Register a new church and its administrator |
| POST | `/api/auth/logout` | Public | Clear the auth cookie |
| GET | `/api/auth/csrf` | Public | Get a CSRF token |
| GET | `/api/auth/session` | Any | Get the current session |
| POST | `/api/auth/change-password` | Any | Change the current user's password |
| POST | `/api/auth/forgot-password` | Public | Request a password-reset email |
| POST | `/api/auth/reset-password` | Public | Reset a password with a reset token |
| GET | `/oauth2/authorization/google` | Public | Start Google sign-in |
| GET | `/api/setup/status` | Public | Check whether first-time setup is available |
| POST | `/api/setup` | Public | Run first-time platform setup |

### Churches

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/churches` | SA | List all churches |
| POST | `/api/churches` | SA | Create a church |
| GET | `/api/churches/{id}` | SA | Get a church |
| PUT | `/api/churches/{id}` | SA | Update a church |
| DELETE | `/api/churches/{id}` | SA | Delete a church |
| GET | `/api/churches/current` | Any | Get the current user's church |
| PUT | `/api/churches/current` | CA | Update the current church (including PIX settings) |
| GET | `/api/churches/current/logo` | Any | Get the current church's logo |
| POST | `/api/churches/current/logo` | SA, CA | Upload the current church's logo (multipart) |
| GET | `/api/churches/{id}/logo` | Any | Get a church's logo |
| POST | `/api/churches/{id}/logo` | SA | Upload a church's logo (multipart) |

### Users & members

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | SA, CA, P, L | List users (paginated, searchable) |
| POST | `/api/users` | SA, CA | Create a user |
| GET | `/api/users/me` | Any | Get the current user |
| PUT | `/api/users/{id}` | SA, CA | Update a user |
| PATCH | `/api/users/{id}/status` | SA, CA | Activate or suspend a user |
| POST | `/api/users/{id}/invite` | SA, CA | Send an invitation email |
| GET | `/api/users/{id}/profile-picture` | Any | Get a profile picture |
| POST | `/api/users/{id}/profile-picture` | Self, CA (same church), SA | Upload a profile picture (multipart) |

### Ministries

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/ministries` | Any | List ministries |
| POST | `/api/ministries` | SA, CA, P | Create a ministry |
| PUT | `/api/ministries/{id}` | SA, CA, P | Update a ministry |
| DELETE | `/api/ministries/{id}` | SA, CA, P | Delete a ministry |
| PUT | `/api/ministries/{id}/members` | SA, CA, P, L | Set a ministry's members |
| GET | `/api/ministries/{ministryId}/messages` | Any | List ministry chat messages |
| POST | `/api/ministries/{ministryId}/messages` | Any | Send a ministry message, optionally with a file (multipart) |
| GET | `/api/ministries/{ministryId}/messages/{messageId}/attachment` | Any | Download a message attachment |

### Events

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/events` | Any | List events |
| POST | `/api/events` | SA, CA, P, L | Create an event |
| PUT | `/api/events/{id}` | SA, CA, P, L | Update an event |
| DELETE | `/api/events/{id}` | SA, CA, P, L | Delete an event |

### Attendance

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/attendance` | Any | List attendance records |
| GET | `/api/attendance/report?from=&to=` | Any | Attendance report for a date range |
| POST | `/api/attendance` | SA, CA, P, L | Record attendance |
| PUT | `/api/attendance/{id}` | SA, CA, P, L | Update an attendance record |
| DELETE | `/api/attendance/{id}` | SA, CA, P, L | Delete an attendance record |
| POST | `/api/attendance/check-in` | Any | Check the current member in |
| GET | `/api/attendance-devices` | SA, CA | List check-in devices |
| POST | `/api/attendance-devices` | SA, CA | Register a check-in device |
| POST | `/api/attendance-devices/{id}/rotate` | SA, CA | Rotate a device's secret |
| DELETE | `/api/attendance-devices/{id}` | SA, CA | Revoke a device |
| POST | `/api/device/attendance/check-in` | Public (device headers) | Check a member in from a device; requires `X-Device-Id` and `X-Device-Secret` |

### Absences

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/absences` | Any | Submit an absence motivation |
| GET | `/api/absences/mine` | Any | List the current user's absences |
| GET | `/api/absences` | SA, CA, P, L | List the church's absences |
| PATCH | `/api/absences/{id}/acknowledge` | SA, CA, P, L | Acknowledge an absence |

### Finance

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/contributions` | SA, CA | List contributions |
| POST | `/api/contributions` | SA, CA | Record a contribution |
| PUT | `/api/contributions/{id}` | SA, CA | Update a contribution |
| DELETE | `/api/contributions/{id}` | SA, CA | Delete a contribution |
| GET | `/api/expenses` | SA, CA | List expenses |
| POST | `/api/expenses` | SA, CA | Record an expense |
| PUT | `/api/expenses/{id}` | SA, CA | Update an expense |
| DELETE | `/api/expenses/{id}` | SA, CA | Delete an expense |
| GET | `/api/finance/report?from=&to=` | SA, CA | Financial report for a date range |
| GET | `/api/donations/pix` | Any | Get the church's PIX donation details |
| POST | `/api/donations/pix` | Any | Record a member's PIX donation |
| GET | `/api/donations/zelle` | Any | Get the church's Zelle email or phone and recipient name (USD churches) |
| POST | `/api/donations/zelle` | Any | Record a member's Zelle donation |

### Communication & files

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/notifications` | Any | List notifications |
| POST | `/api/notifications` | SA, CA, P | Create a notification |
| PUT | `/api/notifications/{id}` | SA, CA, P | Update a notification |
| PATCH | `/api/notifications/{id}/read` | Any | Mark a notification as read |
| DELETE | `/api/notifications/{id}` | SA, CA, P | Delete a notification |
| GET | `/api/member-messages/contacts` | Any | List message contacts |
| GET | `/api/member-messages/with/{id}` | Any | Get the conversation with a user |
| POST | `/api/member-messages/to/{id}` | Any | Send a message, optionally with a file (multipart) |
| GET | `/api/member-messages/{id}/attachment` | Any | Download a message attachment |
| GET | `/api/files` | Any | List church files |
| POST | `/api/files` | SA, CA, P, L | Upload a file (multipart) |
| GET | `/api/files/{id}/content` | Any | Download a file |
| DELETE | `/api/files/{id}` | SA, CA, P, L | Delete a file |
| POST | `/api/support` | Any | Send a support request |

### Super admin console

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/super-admin/overview` | SA | Platform-wide statistics |
| GET | `/api/super-admin/churches` | SA | List churches with summary data |
| GET | `/api/super-admin/churches/{id}/users` | SA | List a church's users |
| PATCH | `/api/super-admin/churches/{id}/status` | SA | Activate or suspend a church |
| PATCH | `/api/super-admin/churches/{id}/administrator` | SA | Assign a church administrator |
| GET | `/api/super-admin/audit-log` | SA | View the admin audit log |

### Operations

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/actuator/health` | Public | Health check |

Future API documentation will be available through Swagger/OpenAPI.

---

## 🚀 Running the Project

Clone the repository:

```bash
git clone https://github.com/joffre2001/faithOS.git
```

Enter the project:

```bash
cd faithOS
```

Enter the application directory (the Compose file is here):

```bash
cd faithOS
```

Create your local, ignored environment file:

```powershell
Copy-Item .env.example .env
```

Replace every placeholder in `.env` with local values. Generate a unique JWT secret of at least 64 random characters. Never commit `.env`.

Start PostgreSQL from this same directory:

```bash
docker compose up -d
```

Run the backend:

```bash
./mvnw spring-boot:run
```

On Windows, use `.\mvnw.cmd spring-boot:run`. Flyway creates a fresh schema automatically. An existing pre-Flyway database is baselined at version 1 and then managed by migrations.

In a second terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Verification

```bash
./mvnw test
cd frontend
npm ci
npm run build
```

The same checks run in GitHub Actions for pushes and pull requests.

### Production with Docker Compose

Create the production environment file inside the application directory:

```powershell
cd faithOS
Copy-Item .env.example .env
```

Set strong, unique values for `POSTGRES_PASSWORD` and `JWT_SECRET`. When the application is served behind HTTPS, set `AUTH_COOKIE_SECURE=true`. Then build and start the complete stack:

```bash
docker compose --env-file .env -f compose.prod.yaml up -d --build
```

The frontend is exposed on `APP_PORT` (port 80 by default), proxies `/api` to the private backend service, and supports SPA routing. PostgreSQL and the backend are not exposed publicly. Database and uploaded-file data use named volumes.

Check deployment health and logs:

```bash
docker compose --env-file .env -f compose.prod.yaml ps
docker compose --env-file .env -f compose.prod.yaml logs -f backend frontend
```

For an internet-facing deployment, terminate TLS with a platform load balancer or HTTPS reverse proxy and back up both the `postgres_data` and `uploaded_files` volumes.

---

## 📈 Development Workflow

This project follows a feature branch workflow.

Example:

```bash
git checkout -b feature/authentication

git add .

git commit -m "feat: implement JWT authentication"

git push origin feature/authentication
```

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

If you'd like to contribute:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

---

## 👨‍💻 Author

**Obenson Joffre**

Backend Developer (Java & Spring Boot)

GitHub:
https://github.com/joffre2001

---

## ⭐ Project Status

🚧 Under active development.

FaithOS is being built incrementally using professional software engineering practices with the goal of becoming a production-ready Church Management System.
