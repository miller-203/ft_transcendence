*This project has been created as part of the 42 curriculum by yolaidi, yaboumei, lserghin, zasoulai.*

# LearnHub

LearnHub is a multilingual learning platform. Teachers publish courses and lessons with attachments, students read them and track their progress, and staff manage the community. The interface is available in English, French, and Arabic, with a mirrored right-to-left layout for Arabic.

## Contents

- [Description](#description)
- [Instructions](#instructions)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Features List](#features-list)
- [Modules](#modules)
- [Roles and Permissions](#roles-and-permissions)
- [Security](#security)
- [API Reference](#api-reference)
- [Internationalization](#internationalization)
- [Mandatory Requirements](#mandatory-requirements)
- [Testing and Browser Compatibility](#testing-and-browser-compatibility)
- [Known Limitations](#known-limitations)
- [Individual Contributions](#individual-contributions)
- [Resources](#resources)

## Description

LearnHub gives teachers a simple place to publish written lessons and gives learners an accessible way to follow them in their own language. It is a web application made of a React frontend, an Express API, and a PostgreSQL database. Caddy serves it over HTTPS, and one Docker Compose command starts it.

### Key features

- Sign-up and sign-in with an email or username and a password.
- Teacher workspace for courses, lessons, and lesson attachments (PDF, PNG, JPEG).
- Student catalogue with a level filter and pagination, a lesson reader, and completion tracking.
- Profiles with avatar upload and a default avatar, a friends list, and online status.
- Administration area with user management, roles, bans, and sign-in activity.
- Public courses API secured by personal API keys, with rate limiting and documentation.
- English, French, and Arabic interface, with a mirrored right-to-left layout for Arabic.
- Installable Progressive Web App with an offline app shell.
- Privacy Policy and Terms of Service pages, linked from every page.

## Instructions

### Prerequisites

- Docker Engine or Docker Desktop with the Docker Compose v2 plugin.
- Port `8443` free on the host.
- Google Chrome, latest stable version.

Node.js is only needed for [development outside Docker](#development-outside-docker). The Docker images use Node.js 22.

### 1. Configure the environment

Create `.env` at the repository root from the template:

```sh
cp .env.example .env
```

Fill in the empty values and replace the example database password before starting.

| Variable | Purpose |
| --- | --- |
| `PORT` | Internal API port. Keep `8000`: the Caddyfile proxies to `backend:8000`. |
| `DATABASE_URL` | Prisma connection string. Its user, password, and database must match the `POSTGRES_*` values, and its host is `postgres`. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Credentials and database created by the PostgreSQL container on its first start. |
| `JWT_SECRET` | Signs session tokens. Required, at least 32 characters. Generate one with `openssl rand -hex 32`. |
| `AUTH_COOKIE_SAME_SITE` | `SameSite` value of the session cookie. Keep `lax` for the default same-origin setup. |
| `adminEmail`, `adminPassword` | Credentials of the first administrator. Both are required: the backend creates this account at startup if no administrator exists, and refuses to start without them. |
| `SITE_ADDRESS` | Host name served by Caddy. Use `localhost` locally. |

Compose reads only the root `.env`. All `.env` files are ignored by Git; only the `.env.example` templates are committed.

### 2. Start the application

```sh
docker compose up --build -d
```

This builds the images, starts the three services, applies the database migrations, and creates the first administrator.

### 3. Open the application

Go to **<https://localhost:8443>**. Type `https` explicitly: plain HTTP is not served on this port.

Caddy signs the local certificate with its own authority, so the browser shows a warning until you trust that authority. To export its root certificate and import it into your system or browser trust store:

```sh
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./learnhub-caddy-root.crt
```

Sign in with `adminEmail` and `adminPassword` to reach the administration area, or register a student or teacher account.

### Useful commands

| Command | Effect |
| --- | --- |
| `docker compose ps` | Show service status. |
| `docker compose logs -f backend` | Follow API logs, including migrations at startup. |
| `docker compose stop` / `docker compose start` | Pause and resume, keeping all data. |
| `docker compose down` | Remove the containers. The database, uploaded files, and certificates are kept in named volumes. |
| `docker compose down -v` | Also delete the volumes: database, uploaded files, and Caddy certificates. |

### Database migrations

Migrations live in [`backend/prisma/migrations`](backend/prisma/migrations). The backend container runs `prisma migrate deploy` each time it starts, so no manual step is needed.

### Development outside Docker

Docker Compose is the supported way to run the full application. For development with hot reload you need Node.js 22 and your own PostgreSQL server, because Compose does not publish the database port.

```sh
# Backend, from the repository root
cd backend
cp .env.example .env      # point DATABASE_URL to your PostgreSQL server and fill in the secrets
npm ci
npm run prisma:generate
npm run prisma:deploy     # use "npm run prisma:migrate" to create a new migration
npm run dev
```

```sh
# Frontend, in a second terminal, from the repository root
cd frontend
cp .env.example .env      # VITE_API_URL=/ keeps API calls on the same origin
npm ci
API_PROXY_TARGET=http://localhost:8000 npm run dev
```

Vite prints the local address and forwards `/api` requests to `API_PROXY_TARGET`. This mode uses plain HTTP and is for development only.

## Team Information

| Member | Role | Responsibilities |
| --- | --- | --- |
| Youness Laidi (`yolaidi`) | Technical Lead / Architect, Developer | Architecture and technology choices, code quality, authentication, administration, deployment, and integration. |
| Yahya Aboumeil (`yaboumei`) | Product Owner, Developer | Product backlog, feature priorities, and validation; course, lesson, file, and avatar APIs. |
| Zakariya Soulaimani (`zasoulai`) | Project Manager / Scrum Master, Developer | Planning, coordination, and follow-up; teacher and student interfaces and multilingual support. |
| Loukmane Serghini (`lserghin`) | Developer | Public API, API keys, profiles, and friends. |

## Project Management

- **Work distribution:** features were divided by area: authentication and administration, course and file backend, public API and profiles, and dashboards and languages.
- **Workflow:** each feature or fix was developed on its own branch and merged into `main` through a GitHub pull request. The history contains 64 merged pull requests, numbered #2 to #71.
- **Tools:** Git and GitHub for version control, code review, and integration.
- **Meetings:** the team met every week to review progress, coordinate tasks, and discuss blockers.
- **Communication:** the team used WhatsApp and Discord for day-to-day coordination.

## Technical Stack

| Area | Technology | Why |
| --- | --- | --- |
| Frontend | React 19, React Router 7, Vite 8 | Component-based UI, client-side routing, and fast builds. |
| Styling | Tailwind CSS 4 and project design tokens | Responsive utilities on top of one shared visual system. |
| Backend | Node.js 22, Express 5 | Small, well-documented framework with a clear middleware model, in the same language as the frontend. |
| Database | PostgreSQL 17 | The data is relational (users, courses, lessons, files), and foreign keys, unique constraints, and cascades keep it consistent. |
| ORM | Prisma 6 | One schema file, versioned migrations, and parameterized queries. |
| Validation | Zod 4 | The same schema style on the client and the server. |
| Authentication | JSON Web Tokens (`jsonwebtoken`), bcrypt | Signed sessions and salted password hashes. |
| Uploads | Multer | Multipart parsing with size and type limits. |
| Rate limiting | express-rate-limit | Protects authentication and the public API. |
| Web server | Caddy 2 | Automatic TLS, static hosting, and reverse proxy in a few lines of configuration. |
| Deployment | Docker Compose | Reproducible environment and single-command start. |

## Architecture

```mermaid
flowchart LR
    B[Browser] -- "HTTPS :8443" --> C

    subgraph net [Docker network: app]
        C["caddy<br/>TLS, static React build, reverse proxy"]
        A["backend<br/>Express API :8000"]
        P[("postgres<br/>PostgreSQL 17")]
        C -- "/api (HTTP)" --> A
        A -- Prisma --> P
    end
```

| Service | Role | Published port | Volumes |
| --- | --- | --- | --- |
| `caddy` | Terminates HTTPS, serves the built frontend, and proxies `/api` requests. Built from [`frontend/Dockerfile`](frontend/Dockerfile), which compiles the React app and copies it into a Caddy image. | `8443` → `443` | `caddy_data`, `caddy_config` |
| `backend` | Applies migrations, creates the first administrator, then runs the Express API. | None | `uploads_data` (lesson files and avatars) |
| `postgres` | Stores application data. | None | `postgres_data` |

Caddy is the only entry point, so every connection from a browser or script to the backend uses HTTPS. Traffic between containers stays on the private Docker network.

The backend is organized in layers. A request passes through `routes` → `middlewares` and `validators` → `controllers` → `services`, and then reaches Prisma directly or through `repositories`.

### Project structure

```text
.
├── docker-compose.yml        Services, network, and volumes
├── Caddyfile                 HTTPS, static files, and reverse proxy
├── .env.example              Environment template
├── backend/
│   ├── Dockerfile
│   ├── prisma/               Database schema and migrations
│   └── src/
│       ├── app.js, server.js Express application and startup
│       ├── config/           Prisma client and first administrator
│       ├── routes/           Endpoints
│       ├── middlewares/      Authentication, ownership, uploads, rate limits, errors
│       ├── validators/       Zod schemas and ID checks
│       ├── controllers/      Request handling
│       ├── services/         Business logic, presence, account deletion
│       ├── repositories/     Database queries
│       └── lib/              JWT, cookie, and API-key helpers
└── frontend/
    ├── Dockerfile            React build + Caddy image
    ├── DESIGN_SYSTEM.md      Design tokens and component catalogue
    ├── public/               Web manifest, service worker, icons, default avatars
    └── src/
        ├── router.jsx        Routes and access guards
        ├── api/              API clients
        ├── pages/            Screens
        ├── components/       Layout, feature, and shared UI components
        ├── context/          Language provider
        ├── hooks/            Session verification and presence
        └── i18n/locales/     en.json, fr.json, ar.json
```

## Database Schema

The schema is defined in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

```mermaid
erDiagram
    User ||--o{ Course : teaches
    Course ||--o{ Lesson : contains
    Lesson ||--o{ File : has
    User ||--o{ ApiKey : owns
    User ||--o{ Friend : "adds (userId)"
    User ||--o{ Friend : "is added (friendId)"

    User {
        uuid id PK
        string firstName
        string lastName
        string username UK
        string email UK
        string password "bcrypt hash"
        int tokenVersion "incremented to revoke sessions"
        string avatar "nullable"
        string bio "nullable"
        enum role "USER, MODERATOR, ADMIN"
        enum type "STUDENT, TEACHER, nullable"
        enum status "ACTIVE, BANNED"
        boolean isOnline
        datetime lastLoginAt "nullable"
        datetime lastSeenAt "nullable"
        datetime createdAt
        datetime updatedAt
    }
    Course {
        int id PK
        string title
        string level "beginner, intermediate, advanced"
        uuid teacherId FK
        datetime createdAt
        datetime updatedAt
    }
    Lesson {
        int id PK
        string title
        string content
        int courseId FK
    }
    File {
        int id PK
        string originalName
        string storedName UK
        string mimetype
        int size
        int lessonId FK
        datetime createdAt
    }
    Friend {
        uuid id PK
        uuid userId FK
        uuid friendId FK
        datetime createdAt
    }
    ApiKey {
        uuid id PK
        string name
        string prefix
        string keyHash UK
        uuid userId FK
        datetime lastUsedAt "nullable"
        datetime revokedAt "nullable"
        datetime createdAt
    }
```

- A friendship is one-directional: the pair (`userId`, `friendId`) is unique, and adding someone does not add you to their list.
- All relations use `ON DELETE CASCADE`: deleting a user removes their courses, lessons, file records, friendships, and API keys.
- Uploaded files are stored on disk under random names in the `uploads_data` volume; the database keeps only their metadata. Uploaded avatars are referenced by URL in `User.avatar`.
- The `level` of a course is a plain string column; the API restricts it to `beginner`, `intermediate`, or `advanced`.
- The schema still declares a `ReportStatus` enum that no table uses; it is left over from a removed feature.

## Features List

| Feature | Description | Main contributors |
| --- | --- | --- |
| Accounts and sessions | Registration, sign-in with email or username, session verification, and sign-out that revokes the session on the server. | Youness |
| Profiles | View profiles; edit name, username, and bio; upload an avatar (PNG or JPEG, up to 2 MiB) with a default avatar for new accounts; switch between student and teacher. | Loukmane, Youness, Yahya |
| Friends and presence | Add and remove friends and see which friends are online. | Loukmane, Youness |
| Course and lesson API | Create, read, update, and delete courses and lessons with ownership checks. | Yahya |
| Lesson attachments | Upload, preview, download, and delete PDF, PNG, and JPEG files of up to 10 MiB. | Yahya, Zakariya |
| Teacher workspace | Manage courses, lessons, and the file library. | Zakariya |
| Student dashboard | Browse courses with their teacher, a level filter, and pagination. | Zakariya |
| Lesson reader | Formatted lessons (headings, lists, code), attachments, navigation, and completion tracking on the device. | Zakariya |
| Administration | Create, edit, ban, and delete users; manage roles. | Youness |
| Activity overview | Account totals, role and type distribution, and hourly sign-ins over the last 24 hours. | Youness |
| Public API and keys | Documented CRUD endpoints, API-key management, and rate limiting. | Loukmane |
| Languages and RTL | Three languages and a mirrored Arabic layout. | Zakariya |
| Design system | Shared tokens, typography, icons, and components. | Zakariya |
| Progressive Web App | Installation and offline app shell. | Youness |
| Legal pages | Privacy Policy and Terms of Service. | Youness |

## Modules

Major modules are worth 2 points and minor modules 1 point. The subject requires 14 points.

### Claimed modules

| Module | Type | Points | Why we chose it | How it is implemented | Contributors |
| --- | --- | :---: | --- | --- | --- |
| Use a framework for both the frontend and backend | Major | 2 | A structured base for a multi-screen application. | React on the client, Express on the server. | All |
| Standard user management and authentication | Major | 2 | Members need to manage their profile and connect with others. | Profile editing, avatar upload with a default avatar, friends with online status, and profile pages. | Loukmane, Youness |
| Advanced permissions system | Major | 2 | A learning community needs moderation. | User CRUD from the administration area, three roles, role checks in the API, and role-specific screens. See [Roles and Permissions](#roles-and-permissions). | Youness |
| Public API | Major | 2 | Lets external tools reuse course data. | Hashed API keys, 30 requests per minute, documentation, and five endpoints covering `GET`, `POST`, `PUT`, and `DELETE`. See [Public API](#public-api). | Loukmane |
| Use an ORM for the database | Minor | 1 | Safe queries and versioned schema changes. | Prisma schema, client, and migrations. | Yahya |
| Progressive Web App | Minor | 1 | Learners can install the application and open it offline. | Web manifest, icons, and a service worker that precaches the app shell and build assets. API data is not cached. | Youness |
| Custom-made design system | Minor | 1 | Consistent screens across all roles. | Ten shared UI components in `frontend/src/components/ui`, a colour palette, two bundled typefaces, and an icon set, documented in [`DESIGN_SYSTEM.md`](frontend/DESIGN_SYSTEM.md). | Zakariya |
| Support for multiple languages | Minor | 1 | The platform targets a multilingual audience. | Three complete dictionaries and a language switcher. See [Internationalization](#internationalization). | Zakariya |
| Right-to-left language support | Minor | 1 | Arabic readers need a mirrored layout. | Document direction, logical CSS properties, and RTL-specific rules. | Zakariya |
| User activity analytics and insights dashboard | Minor | 1 | Staff need to see how the community is used. | Account, role, type, and status totals, plus an hourly chart of each account's latest sign-in within the last 24 hours, refreshed every 30 seconds. | Youness |
| Support for additional browsers | Minor | 1 | Learners use different browsers. | Compatibility was checked in Chrome, Firefox, and Safari. See [the results](#testing-and-browser-compatibility). | Zakariya |
| **Total** | | **15** | | | |

The additional browsers module is based on manual checks in Firefox and Safari alongside Chrome. The recorded checks do not include browser versions or a detailed Safari test date.

### Partially implemented modules (not counted)

| Module | Type | In place | Missing |
| --- | --- | --- | --- |
| File upload and management | Minor | PDF, PNG, and JPEG attachments; type and size validation in the interface and the API; storage in a persistent volume; upload and deletion restricted to the lesson's teacher; image and PDF preview; deletion. | A real progress indicator (the interface shows only an "Uploading" state), and access control on reading: anyone can list, preview, or download a lesson's files. |
| Advanced search | Minor | Level filter and pagination in the catalogue. The teacher course API supports search and sorting. | Search and sorting in the interface. |

## Roles and Permissions

Each account has a **role**, which controls administration rights, and a **type**, which controls the learning workspace.

| Action | User | Moderator | Administrator |
| --- | :---: | :---: | :---: |
| Edit own profile and manage friends | ✓ | ✓ | — |
| View the administration overview, activity chart, and user list | — | ✓ | ✓ |
| View a user's administration details | — | Regular users only | ✓ |
| Edit profile details, ban, or unban | — | Regular users only | Users and moderators |
| Change a user's role (user ↔ moderator) or type | — | — | ✓ |
| Create or delete users | — | — | ✓ |

- There is one administrator, created at startup from `adminEmail` and `adminPassword`. The administration API cannot create, edit, or delete administrators, and staff cannot change their own status or role there. New users created by the administrator start with the `USER` role.
- Administrators use the administration area only; the interface redirects them there from the learning and profile pages.
- **Students** browse courses and read lessons. **Teachers** can also create, edit, and delete their own courses, lessons, and attachments. Users choose a type at registration and can switch it from their profile.
- A banned account cannot sign in. A ban takes effect on its next request, including requests with its API keys.

The API checks permissions on every request. The frontend also hides or blocks screens the user cannot access.

## Security

| Topic | Implementation |
| --- | --- |
| Passwords | Hashed with bcrypt at cost 12; bcrypt generates a unique salt for each password. Accepted length is 8 characters to 72 bytes. |
| Sessions | HS256 JSON Web Token valid for one hour, in the `auth_token` cookie (`HttpOnly`, `SameSite`, `Secure` over HTTPS). Every authenticated request reloads the account from the database to check that it exists, is not banned, and that the token's version matches. |
| Session revocation | Signing out or changing the password increments the account's `tokenVersion`, which invalidates every token issued before, on all devices. |
| API keys | 24 random bytes with an `lh_` prefix, shown once. Only a SHA-256 hash and a short prefix are stored. Keys can be revoked. |
| Input validation | Zod schemas or explicit checks on the server, plus checks in the frontend forms. Unknown profile fields are rejected, and role and status cannot be set at registration. |
| SQL injection | All queries go through the Prisma client, which parameterizes values. |
| Cross-site scripting | React escapes rendered text, and lesson content is parsed into a limited set of blocks; raw HTML is never rendered. |
| Uploads | Extension, MIME type, and file signature are checked; files get random names. Lesson attachments: PDF, PNG, or JPEG up to 10 MiB, uploaded or deleted only by the lesson's teacher. Avatars: PNG or JPEG up to 2 MiB, served with `X-Content-Type-Options: nosniff`. |
| Payload size | JSON bodies are limited to 10 kB, or 100 kB for lessons. |
| Rate limits | Per IP address: sign-in 10 per minute, sign-out 10 per minute, successful registrations 10 per hour, public API 30 per minute. |
| Transport | Caddy serves HTTPS only and is the only published service. |
| Secrets | Read from `.env`, which Git ignores. |

## API Reference

All paths are relative to `https://localhost:8443`. Errors are returned as JSON with an appropriate HTTP status.

### Public API

These endpoints require an API key in the `x-api-key` header. Create one on the **Public API** page (`/public-api`) after signing in. The same page shows the documentation, which is also available as JSON at `GET /api/public/docs` without a key.

| Method | Path | Description | Allowed keys |
| --- | --- | --- | --- |
| `GET` | `/api/public/courses` | List courses, newest first. Query: `page`, `limit` (1–50, default 10), `level`. | Any |
| `GET` | `/api/public/courses/:id` | Get a course with its teacher and lessons. | Any |
| `POST` | `/api/public/courses` | Create a course owned by the key's user. | Teacher or administrator |
| `PUT` | `/api/public/courses/:id` | Replace a course's title and level. | Owner or administrator |
| `DELETE` | `/api/public/courses/:id` | Delete a course and its lessons. | Owner or administrator |

`POST` and `PUT` expect a `title` (1–120 characters) and a `level` (`beginner`, `intermediate`, or `advanced`). Requests without a valid key get `401`, keys of banned users get `403`, and requests over the rate limit get `429`.

```sh
# -k accepts the local development certificate
curl -k https://localhost:8443/api/public/courses \
  -H "x-api-key: YOUR_API_KEY"

curl -k -X POST https://localhost:8443/api/public/courses \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"title": "Introduction to SQL", "level": "beginner"}'
```

### Application API

These endpoints serve the frontend and use the session cookie. The API also accepts the same token in an `Authorization: Bearer` header.

| Area | Endpoints | Access |
| --- | --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| | `GET /api/auth/verify`, `POST /api/auth/logout` | Signed in |
| Profile | `GET /api/users/profile/:id`, `PATCH /api/users/profile`, `DELETE /api/users/profile`, `PATCH /api/users/type`, `PATCH /api/users/password` | Signed in |
| Avatars | `PATCH /api/users/me/avatar` (multipart field `avatar`) | Signed in |
| | `GET /api/avatars/:filename` | Public |
| Members and presence | `GET /api/users/all`, `GET /api/users/friends`, `POST /api/users/friends/:id`, `DELETE /api/users/friends/:id`, `POST /api/users/heartbeat` | Signed in |
| Courses | `GET /api/courses/catalog`, `GET /api/courses/:id` | Public |
| | `GET /api/courses`, `POST /api/courses`, `PATCH /api/courses/:id`, `DELETE /api/courses/:id` | Teacher, own courses |
| Lessons | `GET /api/lessons/:courseId/lessons`, `GET /api/lessons/:courseId/lessons/:lessonId` | Public |
| | `POST /api/lessons/:courseId/lessons`, `PATCH` and `DELETE /api/lessons/:courseId/lessons/:lessonId` | Teacher, own courses |
| Lesson files | `GET /api/lessons/:lessonId/files`, `GET /api/lessons/:lessonId/files/:fileId/preview`, `GET /api/lessons/:lessonId/files/:fileId/download` | Public |
| | `POST /api/lessons/:lessonId/files` (multipart field `attachment`), `DELETE /api/lessons/:lessonId/files/:fileId` | Teacher, own lessons |
| API keys | `GET /api/keys`, `POST /api/keys`, `DELETE /api/keys/:id` | Signed in, own keys |
| Administration | `GET /api/admin/overview`, `GET /api/admin/logins`, `GET /api/admin/users`, `GET` and `PATCH /api/admin/users/:id` | Moderator or administrator |
| | `POST /api/admin/users`, `DELETE /api/admin/users/:id` | Administrator |

## Internationalization

- The interface is available in English (default), French, and Arabic. A language switcher is shown in the page headers, the authentication pages, and the lesson reader, and the choice is saved in the browser.
- Each language has its own dictionary in [`frontend/src/i18n/locales`](frontend/src/i18n/locales). All three contain the same 440 keys.
- Selecting Arabic sets `dir="rtl"` and `lang="ar"` on the document. The layout is mirrored, arrows change direction, and emails, passwords, and code stay left-to-right.
- Content written by users, such as course titles and lessons, is shown in its original language.

## Mandatory Requirements

| Requirement | Implementation |
| --- | --- |
| Frontend, backend, and database | React, Express, and PostgreSQL. |
| Single-command containerized deployment | `docker compose up --build -d`. |
| Google Chrome, clean console | See [Testing and Browser Compatibility](#testing-and-browser-compatibility). |
| Privacy Policy and Terms of Service | `/privacy-policy` and `/terms-of-service`, linked from the landing page and from the footer of every other page. |
| Multi-user support | Independent sessions over a shared database; unique constraints and ownership checks protect concurrent changes. Presence is refreshed by a heartbeat every 10 seconds and expires after 40 seconds; administration data reloads every 30 seconds. |
| Responsive frontend and CSS framework | Tailwind CSS with layouts for mobile and desktop. |
| Credentials in `.env` | `.env` files are ignored by Git, and `.env.example` templates are provided. |
| Clear database schema | See [Database Schema](#database-schema). |
| Secure sign-up and sign-in | Email or username and password, with bcrypt hashing. See [Security](#security). |
| Validation in frontend and backend | The API validates every input with Zod or explicit checks. In the frontend, account and administration forms use Zod, course and lesson forms check required fields, attachments are checked for type and size, and the profile form checks required fields. |
| HTTPS | Caddy is the only published service and serves HTTPS only. |

## Testing and Browser Compatibility

The repository has no automated test suite; features are checked manually. The frontend's `npm test` script points to `tests/routes.test.js`, which is not in the repository, so it fails.

Static analysis is available with:

```sh
cd frontend
npm ci
npm run lint
```

### Browser checks

These are the checks the team recorded:

| Browser | Version | Date | Scope |
| --- | --- | --- | --- |
| Google Chrome | 159 | 20 December 2026 | Public pages, sign-in, and protected routes. |
| Google Chrome | 154 | 20 December 2026 | Profile, friends, courses, lessons, attachments, API keys, and administration. |
| Firefox | 162 | 20 December 2026 | Same feature checks as Chrome. |
| Safari | 158 | 20 December 2026 | Same feature checks as Chrome. |

These checks used 390 × 844 and 1280 × 900 viewports and found no console errors and no horizontal overflow. On 22 December 2026, the public pages and the dashboard, teacher, lesson, profile, API, and administration pages were also loaded in headless Chrome without console errors or warnings, at 375 and 1440 pixels wide, in English and Arabic.

Avatar upload, PDF attachments, and session revocation changed on 22 December 2026. Repeat the checks before relying on these results.

Chrome, Firefox, and Safari were checked for compatibility. Browser versions and the date of the Safari check were not recorded. Edge has not been tested. Firefox may need the local Caddy certificate imported in its own certificate settings.

## Known Limitations

- **Lesson content is public.** Reading courses, lessons, and lesson files through the application API does not require an account.
- **Lesson completion is stored in the browser**, not in the user's account.
- **Password change and account deletion** exist in the API but have no screen yet.
- **Avatar size is checked only on the server.** The file picker limits the type to PNG and JPEG, but the 2 MiB limit is enforced only by the API.
- **Upload progress** is shown only as an "Uploading" state, without a percentage.
- **Deleting a course through the public API** removes its lessons and file records but leaves the attachment files on disk. Deleting it from the teacher workspace removes the files too.
- **Signing out ends every session of the account**, on all devices, because it increments the account's single `tokenVersion`.
- **No live push channel.** Other users' changes appear after a refresh; only presence (10-second heartbeat) and the administration area (30-second refresh) update on their own.
- **Search and sorting** are supported by the teacher course API but not exposed in the interface.
- **Public deployment** needs more than `SITE_ADDRESS`: the Compose file publishes only port 8443, so ports 80 and 443 must also be mapped to Caddy for a real domain.

## Individual Contributions

This summary is based on the Git history and does not capture pair programming.

### Youness Laidi

- **Work:** authentication and sessions, session revocation, administration area, presence, validation, design system, PWA, legal pages, Docker and Caddy setup, avatar upload on the profile page, and integration of the team's branches.
- **Challenge:** sessions moved to an HTTP-only cookie, with the account checked on every request so that a ban takes effect immediately. A token version was then added so that signing out revokes the token on the server.

### Yahya Aboumeil

- **Work:** course and lesson API, public catalogue, lesson file upload with PDF support, avatar upload and cleanup on the server, validation, and access checks, with their database changes.
- **Challenge:** lesson content was first modelled as separate content blocks, then simplified into a single article per lesson, which removed a table and its endpoints.

### Loukmane Serghini

- **Work:** API-key generation, listing, and revocation; public course endpoints and documentation; profile page and friends list.
- **Challenge:** user identifiers changed to UUIDs, which required consistent validation across the profile and friends endpoints.

### Zakariya Soulaimani

- **Work:** student dashboard, teacher workspace, lesson reader, PDF attachments in the teacher interface, and the multilingual and right-to-left layout.
- **Challenge:** the dashboards were started separately from the main branch and had to be integrated with its newer structure.

## Resources

- [React](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Express](https://expressjs.com/)
- [Prisma](https://www.prisma.io/docs)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Zod](https://zod.dev/)
- [Multer](https://github.com/expressjs/multer)
- [Docker Compose](https://docs.docker.com/compose/)
- [Caddy](https://caddyserver.com/docs/)
- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)

### Use of AI

AI was used for documentation: comparing the subject and the evaluation sheet with the repository, inspecting the Git history, checking the documented behaviour against the code, and drafting this README.
