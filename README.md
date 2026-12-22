*This project has been created as part of the 42 curriculum by yolaidi, yaboumei, lserghin, zasoulai.*

# LearnHub

LearnHub is a multilingual learning platform: teachers publish courses and lessons, students read them and track their progress, and administrators manage the community.

## Contents

- [Description](#description)
- [Instructions](#instructions)
- [Architecture](#architecture)
- [Technical Stack](#technical-stack)
- [Database Schema](#database-schema)
- [Roles and Permissions](#roles-and-permissions)
- [Security](#security)
- [API Reference](#api-reference)
- [Internationalization](#internationalization)
- [Mandatory Requirements](#mandatory-requirements)
- [Features List](#features-list)
- [Modules](#modules)
- [Testing and Browser Compatibility](#testing-and-browser-compatibility)
- [Known Limitations](#known-limitations)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Individual Contributions](#individual-contributions)
- [Resources](#resources)

## Description

The goal of LearnHub is to give teachers a simple place to publish written lessons and give learners a clear, accessible way to follow them in English, French, or Arabic. It is a web application with a React frontend, an Express API, and a PostgreSQL database, served over HTTPS and started with one Docker Compose command.

### Key features

- Registration and sign-in with email or username and password.
- Teacher workspace for courses, lessons, and lesson images.
- Student course catalogue with a level filter, a lesson reader, and completion tracking.
- Profiles with preset avatars, a friends list, and online status.
- Administration area with user management, roles, bans, and sign-in activity.
- Public courses API secured by personal API keys, with rate limiting and documentation.
- English, French, and Arabic interface, with a mirrored right-to-left layout for Arabic.
- Installable Progressive Web App with an offline app shell.
- Privacy Policy and Terms of Service pages.

## Instructions

### Prerequisites

- Docker Engine (or Docker Desktop) with the Docker Compose v2 plugin.
- Port `8443` free on the host.
- Google Chrome (latest stable).

Node.js is only needed for [development outside Docker](#development-outside-docker). The Docker images use Node.js 22.

### 1. Configure the environment

```sh
cp .env.example .env
```

The values in `.env.example` are public development examples. Replace the JWT secret and both passwords before starting:

| Variable | Purpose |
| --- | --- |
| `PORT` | Internal API port. Keep `8000`: the Caddyfile proxies to `backend:8000`. |
| `DATABASE_URL` | Prisma connection string. Its user, password, and database must match the `POSTGRES_*` values; the host is `postgres`. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Credentials and database created by the PostgreSQL container on its first start. |
| `JWT_SECRET` | Signs session tokens. Must be at least 32 characters; generate one with `openssl rand -hex 32`. |
| `AUTH_COOKIE_SAME_SITE` | `SameSite` value of the session cookie. Use `lax` for the default same-origin setup. |
| `adminEmail`, `adminPassword` | Credentials of the first administrator, created at startup if no administrator exists. |
| `SITE_ADDRESS` | Host name served by Caddy. Use `localhost` locally. |

`NODE_ENV` is optional and not listed in `.env.example`. Setting `NODE_ENV=production` adds the `Secure` attribute to the session cookie.

`.env` files are ignored by Git. Compose reads only the root `.env`.

### 2. Start the application

```sh
docker compose up --build -d
```

This builds the images, starts the three services, applies the database migrations, and creates the first administrator.

### 3. Open the application

Go to **<https://localhost:8443>**. Use `https` explicitly: plain HTTP is not served.

Caddy signs the local certificate with its own authority, so the browser shows a warning until that authority is trusted. To export its root certificate and import it into your system or browser trust store:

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
| `docker compose down` | Remove the containers. The database is kept; uploaded lesson images are not (see [Known Limitations](#known-limitations)). |
| `docker compose down -v` | Also delete the database and Caddy certificates. |

### Database migrations

Migrations live in `backend/prisma/migrations`. The backend container runs `prisma migrate deploy` each time it starts, so no manual step is needed.

### Development outside Docker

Docker Compose is the supported way to run the full application. For development with hot reload you need Node.js 22 and your own PostgreSQL server, because Compose does not publish the database port.

```sh
# Backend, from the repository root
cd backend
cp .env.example .env      # point DATABASE_URL to your PostgreSQL server
npm ci
npm run prisma:generate
npm run prisma:deploy     # use "npm run prisma:migrate" to create a new migration
npm run dev
```

```sh
# Frontend, in a second terminal, from the repository root
cd frontend
cp .env.example .env
npm ci
API_PROXY_TARGET=http://localhost:8000 npm run dev
```

Vite prints the local address, and forwards `/api` requests to `API_PROXY_TARGET`. This mode uses plain HTTP and is for development only.

## Architecture

```mermaid
flowchart LR
    B[Browser] -- "HTTPS :8443" --> C

    subgraph net [Docker network: app]
        C["caddy<br/>TLS, static React build, reverse proxy"]
        A["backend<br/>Express API :8000"]
        P[("postgres<br/>PostgreSQL 17")]
        C -- "/api, /uploads (HTTP)" --> A
        A -- Prisma --> P
    end
```

| Service | Role | Published port |
| --- | --- | --- |
| `caddy` | Terminates HTTPS, serves the built frontend, and proxies API requests. | `8443` → `443` |
| `backend` | Applies migrations, then runs the Express API. | None |
| `postgres` | Stores application data in the `postgres_data` volume. | None |

Caddy is the only entry point, so every browser or script connection to the backend uses HTTPS. Traffic between containers stays on the private Docker network.

The backend is organized in layers. A request passes through `routes` → `middlewares` and `validators` → `controllers` → `services`, and then reaches Prisma directly or through `repositories`.

### Project structure

```text
.
├── docker-compose.yml        Services, network, and volumes
├── Caddyfile                 HTTPS, static files, and reverse proxy
├── .env.example              Environment template
├── backend/
│   ├── prisma/               Database schema and migrations
│   └── src/
│       ├── config/           Prisma client and first administrator
│       ├── routes/           Endpoints
│       ├── middlewares/      Authentication, ownership, uploads, rate limits, errors
│       ├── validators/       Zod schemas
│       ├── controllers/      Request handling
│       ├── services/         Business logic
│       ├── repositories/     Database queries
│       └── lib/              JWT, cookie, and API-key helpers
└── frontend/
    ├── DESIGN_SYSTEM.md      Design tokens and component catalogue
    ├── public/               Web manifest, service worker, icons, avatars
    └── src/
        ├── router.jsx        Routes and access guards
        ├── api/              API clients
        ├── pages/            Screens
        ├── components/       Layout, feature, and shared UI components
        ├── context/          Language provider
        ├── hooks/            Session verification and presence
        └── i18n/locales/     en.json, fr.json, ar.json
```

## Technical Stack

| Area | Technology | Why |
| --- | --- | --- |
| Frontend | React 19, React Router 7, Vite 8 | Component-based UI, client-side routing, and fast builds. |
| Styling | Tailwind CSS 4 and project design tokens | Responsive utilities on top of one shared visual system. |
| Backend | Node.js 22, Express 5 | Small, well-documented framework with a clear middleware model, in the same language as the frontend. |
| Database | PostgreSQL 17 | The data is relational (users, courses, lessons, files), and foreign keys, unique constraints, and cascades keep it consistent. |
| ORM | Prisma 6 | Single schema file, versioned migrations, and parameterized queries. |
| Validation | Zod 4 | The same schema style on both the client and the server. |
| Authentication | JSON Web Tokens, bcrypt | Signed sessions and salted password hashes. |
| Uploads | Multer | Multipart parsing with size and type limits. |
| Rate limiting | express-rate-limit | Protects authentication and the public API. |
| Web server | Caddy 2 | Automatic TLS, static hosting, and reverse proxy in a few lines of configuration. |
| Deployment | Docker Compose | Reproducible environment and single-command start. |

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
        string level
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

- A friendship is directional: the pair (`userId`, `friendId`) is unique, and adding someone does not add you to their list.
- All relations use `ON DELETE CASCADE`: deleting a user removes their courses, lessons, file records, friendships, and API keys.
- Uploaded files are stored on disk under random names; the database keeps only their metadata.

## Roles and Permissions

Each account has a **role**, which controls administration rights, and a **type**, which controls the learning workspace.

| Action | User | Moderator | Administrator |
| --- | :---: | :---: | :---: |
| Edit own profile and manage friends | ✓ | ✓ | — |
| View the administration overview and user list | — | ✓ | ✓ |
| Edit profile details, ban, or unban | — | Regular users only | Users and moderators |
| Change a user's role or type | — | — | ✓ |
| Create or delete users | — | — | ✓ |

- Administrators use the administration area only; the interface redirects them there from the learning and profile pages.
- Administrator accounts cannot be edited or deleted through the administration API, and staff cannot change their own status or role there.
- **Students** browse courses and read lessons. **Teachers** can also create, edit, and delete their own courses and lessons. Users choose a type at registration and can switch it from their profile.

Permissions are enforced by the API on every request. The frontend also hides or blocks screens the user cannot access.

## Security

| Topic | Implementation |
| --- | --- |
| Passwords | Hashed with bcrypt at cost 12. bcrypt generates a unique salt for each password. Accepted length is 8 characters to 72 bytes. |
| Sessions | HS256 JSON Web Token valid for one hour, stored in an `HttpOnly`, `SameSite` cookie. The account and its ban status are read from the database on every authenticated request. |
| API keys | 24 random bytes, shown once. Only a SHA-256 hash and a short prefix are stored. Keys can be revoked. |
| Input validation | Zod or explicit checks on the server, plus checks in the frontend forms. Unknown profile fields are rejected, and roles cannot be set at registration. |
| SQL injection | All queries go through the Prisma client, which parameterizes values. |
| Cross-site scripting | React escapes rendered text, and lesson content is parsed into a limited set of blocks; raw HTML is never rendered. |
| Uploads | Extension, MIME type, and file signature are checked, with a 10 MiB limit and random stored names. Only the lesson's owner can upload or delete. |
| Payload size | JSON bodies are limited to 10 kB, or 100 kB for lessons. |
| Rate limits | Per IP address: sign-in 10/min, sign-out 10/min, registration 10/hour, public API 30/min. |
| Secrets | Read from `.env`, which Git ignores. |

## API Reference

All paths are relative to `https://localhost:8443`. Errors are returned as JSON with an appropriate HTTP status.

### Public API

These endpoints use an API key in the `x-api-key` header. Create one on the **Public API** page (`/public-api`) after signing in. The same page shows the documentation, which is also available as JSON at `GET /api/public/docs` without a key.

| Method | Path | Description | Allowed keys |
| --- | --- | --- | --- |
| `GET` | `/api/public/courses` | List courses. Query: `page`, `limit` (1–50), `level`. | Any |
| `GET` | `/api/public/courses/:id` | Get a course with its teacher and lessons. | Any |
| `POST` | `/api/public/courses` | Create a course. | Teacher or administrator |
| `PUT` | `/api/public/courses/:id` | Update a course. | Owner or administrator |
| `DELETE` | `/api/public/courses/:id` | Delete a course. | Owner or administrator |

`POST` and `PUT` expect a `title` (1–120 characters) and a `level` (`beginner`, `intermediate`, or `advanced`).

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

These endpoints serve the frontend and use the session cookie.

| Area | Endpoints | Access |
| --- | --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| | `GET /api/auth/verify`, `POST /api/auth/logout` | Signed in |
| Profile | `GET /api/users/profile/:id`, `PATCH /api/users/profile`, `DELETE /api/users/profile`, `PATCH /api/users/type`, `PATCH /api/users/password` | Signed in |
| Members and presence | `GET /api/users/all`, `GET /api/users/friends`, `POST /api/users/friends/:id`, `DELETE /api/users/friends/:id`, `POST /api/users/heartbeat` | Signed in |
| Courses | `GET /api/courses/catalog`, `GET /api/courses/:id` | Public |
| | `GET /api/courses`, `POST /api/courses`, `PATCH /api/courses/:id`, `DELETE /api/courses/:id` | Teacher, own courses |
| Lessons | `GET /api/lessons/:courseId/lessons`, `GET /api/lessons/:courseId/lessons/:lessonId` | Public |
| | `POST /api/lessons/:courseId/lessons`, `PATCH` and `DELETE /api/lessons/:courseId/lessons/:lessonId` | Teacher, own courses |
| Lesson files | `GET /api/lessons/:lessonId/files`, `GET /api/lessons/:lessonId/files/:fileId/preview`, `GET /api/lessons/:lessonId/files/:fileId/download` | Public |
| | `POST /api/lessons/:lessonId/files`, `DELETE /api/lessons/:lessonId/files/:fileId` | Teacher, own lessons |
| API keys | `GET /api/keys`, `POST /api/keys`, `DELETE /api/keys/:id` | Signed in, own keys |
| Administration | `GET /api/admin/overview`, `GET /api/admin/logins`, `GET /api/admin/users`, `GET` and `PATCH /api/admin/users/:id` | Moderator or administrator |
| | `POST /api/admin/users`, `DELETE /api/admin/users/:id` | Administrator |

## Internationalization

- The interface is available in English (default), French, and Arabic, with a language switcher in the page headers. The choice is saved in the browser.
- Each language has its own dictionary in `frontend/src/i18n/locales`. All three contain the same 439 keys.
- Selecting Arabic sets `dir="rtl"` on the document. The layout is mirrored, arrows change direction, and emails, passwords, and code stay left-to-right.
- Content written by users, such as course titles and lessons, is shown in its original language.

## Mandatory Requirements

| Requirement | Implementation |
| --- | --- |
| Frontend, backend, and database | React, Express, and PostgreSQL. |
| Single-command containerized deployment | `docker compose up --build -d`. |
| Google Chrome, clean console | See [Testing and Browser Compatibility](#testing-and-browser-compatibility). |
| Privacy Policy and Terms of Service | `/privacy-policy` and `/terms-of-service`, linked from the landing page and the application footer. |
| Multi-user support | Independent sessions over a shared database; unique constraints and ownership checks protect concurrent changes. Presence is refreshed by a heartbeat every 10 seconds and expires after 40 seconds; administration data reloads every 30 seconds. |
| Responsive frontend and CSS framework | Tailwind CSS with layouts for mobile and desktop. |
| Credentials in `.env` | `.env` is ignored by Git and `.env.example` is provided. |
| Clear database schema | See [Database Schema](#database-schema). |
| Secure sign-up and sign-in | See [Security](#security). |
| Validation in frontend and backend | The API validates every input with Zod or explicit checks. In the frontend, account and administration forms use Zod, uploads check type and size, and the profile form checks required fields. |
| HTTPS | Caddy is the only published service and serves HTTPS only. |

## Features List

| Feature | Description | Main contributors |
| --- | --- | --- |
| Accounts and sessions | Registration, sign-in with email or username, session verification, and sign-out. | Youness |
| Profiles | View profiles; edit name, username, bio, and preset avatar; switch between student and teacher. | Loukmane, Youness |
| Friends and presence | Add and remove friends and see who is online. | Loukmane, Youness |
| Course and lesson API | Create, read, update, and delete courses and lessons with ownership checks. | Yahya |
| Lesson files | Upload, preview, and delete lesson images. | Yahya, Zakariya, Youness |
| Teacher workspace | Manage courses, lessons, and the file library. | Zakariya, Youness |
| Student dashboard | Browse courses with a level filter and pagination. | Zakariya, Youness |
| Lesson reader | Formatted lessons (headings, lists, code), images, navigation, and completion tracking on the device. | Zakariya, Youness |
| Administration | Create, edit, ban, and delete users; manage roles. | Youness |
| Activity overview | Account totals, role distribution, and hourly sign-ins over the last 24 hours. | Youness |
| Public API and keys | Documented CRUD endpoints, API-key management, and rate limiting. | Loukmane, Youness |
| Languages and RTL | Three languages and a mirrored Arabic layout. | Zakariya, Youness |
| Design system | Shared tokens, typography, icons, and components. | Youness |
| Progressive Web App | Installation and offline app shell. | Youness |
| Legal pages | Privacy Policy and Terms of Service. | Youness |

## Modules

Major modules are worth 2 points and minor modules 1 point.

### Implemented modules

| Module | Type | Points | Why we chose it | How it is implemented | Contributors |
| --- | --- | :---: | --- | --- | --- |
| Frontend and backend frameworks | Major | 2 | A structured base for a multi-screen application. | React on the client, Express on the server. | All |
| Public API | Major | 2 | Lets external tools reuse course data. | Hashed API keys, 30 requests/min, documentation, and five endpoints covering `GET`, `POST`, `PUT`, and `DELETE`. | Loukmane, Youness |
| Advanced permissions | Major | 2 | A learning community needs moderation. | User CRUD, three roles, role checks in the API, and role-specific screens. | Youness |
| ORM | Minor | 1 | Safe queries and versioned schema changes. | Prisma schema, client, and migrations. | Yahya, Youness, Loukmane |
| Progressive Web App | Minor | 1 | Learners can install the application and open it offline. | Web manifest, icons, and a service worker that precaches the app shell and build assets. API data is not cached. | Youness |
| Custom design system | Minor | 1 | Consistent screens across all roles. | Palette, typography, and ten shared components in `frontend/src/components/ui`, documented in [`DESIGN_SYSTEM.md`](frontend/DESIGN_SYSTEM.md). | Youness |
| Multiple languages | Minor | 1 | The platform targets a multilingual audience. | Three complete dictionaries and a language switcher. | Zakariya, Youness |
| Right-to-left support | Minor | 1 | Arabic readers need a mirrored layout. | Document direction, logical CSS properties, and RTL-specific rules. | Zakariya, Youness |
| Additional browsers | Minor | 1 | Learners use different browsers. | Checked in Firefox and Edge; see [the results](#testing-and-browser-compatibility). | Youness |
| User activity dashboard | Minor | 1 | Staff need to see how the community is used. | Account and role totals and a 24-hour sign-in chart, refreshed every 30 seconds. | Youness |
| **Total** | | **13** | | | |

### Partially implemented modules (not counted)

| Module | Type | In place | Missing |
| --- | --- | --- | --- |
| Standard user management | Major | Profile page, profile editing, default and preset avatars, friends, and online status. | Uploading a custom avatar. |
| File upload and management | Minor | Validation on both sides, preview, and deletion. The API also accepts PDF. | Document upload in the interface, a progress indicator, and persistent storage. |
| Advanced search | Minor | Level filter and pagination in the catalogue. The teacher course API supports search and sorting. | Search and sorting in the interface. |

The subject requires 14 points. The implemented modules total 13; adding avatar upload would complete standard user management and bring the total to 15.

## Testing and Browser Compatibility

The repository has no automated test suite; features are checked manually. Static analysis is available with:

```sh
cd frontend
npm ci
npm run lint
```

### Browser checks

| Browser | Version | Date | Scope |
| --- | --- | --- | --- |
| Google Chrome | 159 | 20 December 2026 | Public pages, sign-in, and protected routes. |
| Google Chrome | 154 | 20 December 2026 | Profile, friends, courses, lessons, attachments, API keys, and administration. |
| Microsoft Edge | 159 | 20 December 2026 | Same feature checks as Chrome. |
| Firefox | 162 | 20 December 2026 | Same feature checks as Chrome. |
| Playwright WebKit | 27.2 | 20 December 2026 | Same feature checks as Chrome. |

These checks used 390 × 844 and 1280 × 900 viewports and found no console errors and no horizontal overflow. The application has changed since then, so repeat them before relying on the results.

On 22 December 2026, the public pages and the dashboard, teacher, lesson, profile, API, and administration pages were loaded in headless Chrome without console errors or warnings. The signed-in pages were loaded at 375 and 1440 pixels wide, in English and Arabic, without horizontal overflow.

**Browser-specific limitations:** Safari has not been tested; WebKit is only an approximation. Firefox may need the local Caddy certificate imported in its own settings.

## Known Limitations

- **Editing a lesson fails.** `PATCH /api/lessons/:courseId/lessons/:lessonId` returns a 500 error because of an undefined variable in `backend/src/repositories/lessons.repository.js`. Creating and deleting lessons work.
- **Uploaded images are not persistent.** They are stored inside the backend container, so recreating it (for example with `docker compose down`) deletes the files but keeps their database records.
- **Lesson content is public.** Reading courses, lessons, and lesson files through the API does not require an account.
- **Sign-out does not revoke the token on the server.** The cookie is deleted, but a copied token stays valid until it expires, at most one hour after sign-in.
- **The catalogue shows "unknown instructor"** because its endpoint does not return the teacher.
- Lesson completion is saved in the browser, not in the user's account.
- Password change and account deletion exist in the API but have no screen yet.
- There is no live push channel: other users' changes appear after a refresh.
- The Compose file publishes only port 8443. A public deployment also needs ports 80 and 443 mapped to Caddy, and `SITE_ADDRESS` set to a domain that points to the server.

## Team Information

| Member | Role | Responsibilities |
| --- | --- | --- |
| Youness Laidi (`yolaidi`) | Technical Lead / Architect, Developer | Architecture and technology choices, code quality, authentication, administration, deployment, and integration. |
| Yahya Aboumeil (`yaboumei`) | Product Owner, Developer | Product backlog, feature priorities, and validation; course, lesson, and file APIs. |
| Zakariya Soulaimani (`zasoulai`) | Project Manager / Scrum Master, Developer | Planning, coordination, and follow-up; teacher and student interfaces and multilingual support. |
| Loukmane Serghini (`lserghin`) | Developer | Public API, API keys, profiles, and friends. |

## Project Management

- **Work distribution:** features were divided by area: authentication and administration, course backend, public API and profiles, and dashboards and languages.
- **Workflow:** each feature or fix was developed on its own branch and merged into `main` through GitHub pull requests.
- **Tools:** Git and GitHub for version control, integration, and history.

## Individual Contributions

This summary is based on the Git history and does not capture pair programming.

### Youness Laidi

- **Work:** authentication and sessions, administration area, presence, validation, design system, PWA, legal pages, Docker and Caddy setup, and integration of the team's branches.
- **Challenge:** sessions moved to an HTTP-only cookie, with the account checked on every request so that a ban takes effect immediately.

### Yahya Aboumeil

- **Work:** course and lesson API, public catalogue, file upload, validation, and access checks, with their database changes.
- **Challenge:** lesson content was first modelled as separate content blocks, then simplified into a single article per lesson, which removed a table and its endpoints.

### Loukmane Serghini

- **Work:** API-key generation, listing, and revocation; public course endpoints and documentation; profile page and friends list.
- **Challenge:** user identifiers changed to UUIDs, which required consistent validation across the profile and friends endpoints.

### Zakariya Soulaimani

- **Work:** student dashboard, teacher workspace, lesson reader, and multilingual and right-to-left layout.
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
- [Docker Compose](https://docs.docker.com/compose/)
- [Caddy](https://caddyserver.com/docs/)
- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)

### Use of AI

AI was used for documentation: comparing the subject with the repository, inspecting the Git history, checking the documented behaviour against the running application, and drafting this README.
