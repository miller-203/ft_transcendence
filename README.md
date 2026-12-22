*This project has been created as part of the 42 curriculum by yolaidi, yaboumei, lserghin, zasoulai.*

# LearnHub

## Description

LearnHub is a web-based learning platform where teachers create courses and lessons, attach learning files, and students browse and study course material. The application includes account profiles, friends and online presence, role-based administration, a secured public courses API, and English, French, and Arabic interfaces.

### Key features

- Email and password registration and login, protected by hashed passwords and HTTP-only session cookies.
- Student and teacher experiences for browsing, creating, and managing courses and lessons.
- Lesson attachments with upload, preview, and deletion flows.
- Profiles with editable information, preset avatars, friends, and online status.
- Administrator and moderator tools for user and role management.
- API keys for the documented public courses API.
- English, French, and Arabic translations, including Arabic right-to-left layout support.
- Responsive shared design system and installable Progressive Web App support.
- Privacy Policy and Terms of Service pages.

## Instructions

### Prerequisites

- Docker Engine and Docker Compose v2 plugin.
- Ports 8080 and 8443 available on the host for the default local setup.

### Run with Docker Compose

1. Copy the example configuration and edit the credentials:

   ```sh
   cp .env.example .env
   ```

   Set a strong PostgreSQL password, JWT secret, and initial administrator password. The `.env` file is ignored by Git.

2. Build and start the application:

   ```sh
   docker compose up --build -d
   ```

3. Open `https://localhost:8443`. Caddy creates a local development certificate. Browsers may require trusting Caddy's local root certificate. Export it with:

   ```sh
   docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt /tmp/learnhub-caddy-root.crt
   ```

   On Debian or Ubuntu, install it into the system trust store with:

   ```sh
   sudo install -m 0644 /tmp/learnhub-caddy-root.crt /usr/local/share/ca-certificates/learnhub-caddy.crt
   sudo update-ca-certificates
   ```

   Firefox may need the certificate imported through its certificate settings.

   For a disposable local smoke-check profile, Chrome can also be launched with certificate checks disabled:

   ```sh
   google-chrome --ignore-certificate-errors --user-data-dir=/tmp/chrome-pwa-test https://localhost:8443
   ```

   This is a local testing shortcut for the Caddy development certificate. The isolated profile is stored under `/tmp/chrome-pwa-test`; the application itself still redirects HTTP traffic to HTTPS. Use a trusted certificate for normal/public browsing.

4. Stop the services when finished:

   ```sh
   docker compose down
   ```

   To remove the local database and Caddy data volumes as well, use `docker compose down -v`.

### Public deployment

Set `SITE_ADDRESS` in `.env` to a domain whose DNS points to the server. Make ports 80 and 443 reachable by Caddy, then start the stack with the same Docker Compose command. Caddy can provision and renew a publicly trusted certificate when the domain and network requirements are met.

### Local development

The supported full-stack setup is Docker Compose. The frontend and backend directories contain their own package manifests and `.env.example` files for development configuration. The root Compose configuration supplies the production container environment and routes browser requests through Caddy over HTTPS.

## How LearnHub Works

1. Docker Compose starts PostgreSQL, the Express API, and Caddy, which serves the React application and forwards API/upload requests to the backend.
2. A user registers or signs in. The backend validates credentials, stores password hashes, and issues an HTTP-only session cookie.
3. A student browses the course catalogue and opens course lessons. A teacher creates courses and lessons and attaches lesson images.
4. Users edit profile details, choose a built-in avatar or upload a PNG/JPEG profile photo, and add/remove friends. Presence heartbeats update online status.
5. Administrators and moderators use role-protected management pages. API consumers can create an API key and use the documented public course endpoints.

The service is accessed at `https://localhost:8443` in local Docker Compose mode. The API is same-origin under `/api`; Caddy proxies it internally to Express. PostgreSQL is not exposed to the public network and is bound to loopback for local database tools.

## Resources

- [React documentation](https://react.dev/)
- [Express documentation](https://expressjs.com/)
- [Prisma documentation](https://www.prisma.io/docs)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Docker Compose documentation](https://docs.docker.com/compose/)
- [Caddy documentation](https://caddyserver.com/docs/)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)

### Use of AI

AI was used as a research aid to compare the project requirements with the repository and inspect Git history while preparing project documentation. Feature implementation and contributor attributions are described from the code and Git history.

## Team Information

The team roles below are assigned by the team. Every member also works as a developer. Git author aliases with matching email addresses are consolidated in the contribution summaries.

| Team member / login | Assigned role(s) | Responsibilities evidenced in Git history |
| --- | --- | --- |
| Youness Laidi (`yolaidi`; Git: `miller-203`) | Technical Lead / Architect; Developer | Authentication and sessions, admin functionality, backend validation and security, deployment configuration, HTTPS/Caddy and Docker changes, design system, and integration/refactoring work. |
| Yahya Aboumeil (`yaboumei`; Git: `yahya`, `yahyaaboumeil`) | Product Owner; Developer | Backend course/lesson APIs and services, file upload and access controls, public course catalogue, database changes, and related API work. Both Git author names use the same email address. |
| Loukmane Serghini (`lserghin`; Git: `Loukmane Serghini`) | Developer | API key management and public API CRUD/documentation, profile and friends features, profile UI, and public API UI. |
| Zakariya Soulaimani (`zasoulai`; Git: `zaxter04`) | Project Manager / Scrum Master; Developer | Teacher and student dashboard work, course browsing and learning views, dashboard integration, multilingual/RTL layout, and related frontend changes. |

The Product Owner maintains and prioritizes the product backlog and validates completed work. The Project Manager coordinates planning, progress, communication, and blockers. The Technical Lead guides architecture, technology decisions, code quality, and critical reviews. All members implement features, review work, test their changes, and document their contributions.

## Project Management

- Work was split across feature and fix branches, then integrated through Git merges and pull-request merge commits. The repository history shows branches for authentication, profiles, public API, file upload, dashboards, teacher features, multilingual support, and responsive design.
- Git commit history and pull-request merge commits were used to track changes and integration.
- GitHub feature branches, commits, and pull-request merge commits were used to track implementation and integrate reviewed work. Feature branches show the division of backend, frontend, API, profile, teacher, and internationalization tasks; GitHub pull requests were used for code integration and review.

## Mandatory Project Requirements

| Subject requirement | LearnHub implementation |
| --- | --- |
| Web application with frontend, backend, and database | React/Vite frontend, Express backend, and PostgreSQL database. |
| Git use and meaningful commits | Git history contains feature/fix branches and descriptive commits from the contributors listed above. |
| Containerized deployment with one command | Docker Compose starts the database, backend, and Caddy/frontend with `docker compose up --build -d`. |
| Latest stable Google Chrome compatibility | Chrome compatibility and browser smoke checks are documented below. |
| No JavaScript console warnings/errors | The documented smoke checks report no console warnings or errors on the checked flows. |
| Accessible, relevant Privacy Policy and Terms of Service | Both non-placeholder pages are linked in the application footer and describe LearnHub. |
| Multiple users | Accounts and application records are stored in the shared backend/database, allowing multiple accounts to use the application. The application does not claim WebSocket real-time synchronization. |
| Responsive frontend and CSS solution | Responsive React interface styled with Tailwind CSS and shared project design tokens/components. |
| Ignored `.env` plus `.env.example` | Root and service example files are provided; `.env` files are ignored by Git. |
| Clear database schema and relations | Prisma models and relations are documented in the Database Schema section. |
| Secure sign-up and login | Email/password account flow, bcrypt password hashing, and HTTP-only session cookies. |
| Frontend and backend input validation | Frontend forms use Zod schemas where applicable; backend request validation uses Zod and route/service checks. |
| HTTPS for browser-to-backend traffic | Caddy serves HTTPS and proxies `/api` and `/uploads` to the backend over the private Docker network. |

## Technical Stack

| Area | Technologies | Reason for use |
| --- | --- | --- |
| Frontend | React 19, React Router, Vite | Component-based interface, client-side routing, and frontend build tooling. |
| Styling | Tailwind CSS 4 and project design tokens/components | Responsive styling and consistent shared UI. |
| Backend | Node.js and Express 5 | HTTP API, route and middleware structure, and backend services. |
| Database | PostgreSQL 17 | Relational storage for users, courses, lessons, friendships, files, and API keys. |
| ORM | Prisma 6 | Typed database client, schema definition, relations, and migrations. |
| Authentication/security | bcrypt, JSON Web Tokens in HTTP-only cookies, Zod, Helmet, express-rate-limit | Password hashing, session verification, input validation, security headers, and request throttling. |
| Reverse proxy / HTTPS | Caddy | Serves the frontend, proxies API and upload paths, redirects HTTP to HTTPS, and provisions certificates. |
| Deployment | Docker Compose | Starts PostgreSQL, backend, and Caddy/frontend services together. |
| Internationalization | Project translation dictionaries and language context | English, French, and Arabic UI text with Arabic RTL layout. |

## Database Schema

The Prisma schema is in `backend/prisma/schema.prisma`. PostgreSQL stores the following main models:

| Model | Main fields and relationships |
| --- | --- |
| `User` | `id String (UUID)` primary key; `firstName`, `lastName`, `username`, `email`, `password`, `avatar`, `bio` strings; `isOnline Boolean`; `lastLoginAt`, `lastSeenAt`, `createdAt`, `updatedAt DateTime`; `role`, `type`, and `status` enums. Email and username are unique. A user owns courses and API keys and has both sides of the friendship relation. |
| `Course` | `id Int` primary key; `title`, `level String`; `teacherId String (UUID)` foreign key; `createdAt`, `updatedAt DateTime`. Each course belongs to a `User` teacher and has many lessons. |
| `Lesson` | `id Int` primary key; `title`, `content String`; `courseId Int` foreign key. Each lesson belongs to a course and can have many files. |
| `File` | `id Int` primary key; `originalName`, `storedName`, `mimetype String`; `size Int`; `createdAt DateTime`; `lessonId Int` foreign key. Each file belongs to a lesson. |
| `Friend` | `id String (UUID)` primary key; `userId`, `friendId String (UUID)` foreign keys; `createdAt DateTime`; unique `(userId, friendId)` pair. Both IDs reference `User`. |
| `ApiKey` | `id String (UUID)` primary key; `name`, `prefix`, `keyHash String`; `userId String (UUID)` foreign key; `lastUsedAt`, `revokedAt`, `createdAt DateTime`. Each key belongs to a user. |

Course, lesson, file, friendship, and API-key relations use cascading deletion where configured in the Prisma schema. Migrations are stored in `backend/prisma/migrations`.

## Features List

| Feature | What it does | Contributors evidenced in Git history |
| --- | --- | --- |
| Registration, login, sessions, and logout | Creates accounts, validates credentials, hashes passwords, and protects authenticated routes. | Youness Laidi; other contributors also made authentication changes. |
| User profiles and friendships | Displays and edits profiles, selects preset avatars or uploads a PNG/JPEG profile photo, manages friends, and shows online status. | Loukmane Serghini; Youness Laidi. |
| Admin and moderator management | Provides role-aware user management, account status controls, and administrative views. | Youness Laidi. |
| Teacher workspace | Creates and manages courses and lessons and attaches files. | Zakariya Soulaimani; Yahya; additional integration by Youness Laidi. |
| Student dashboard and course learning | Browses available courses and opens course lessons. | Zakariya Soulaimani; Yahya; Youness Laidi. |
| Public API and API keys | Documents public course endpoints and lets users create/revoke keys for secured requests. | Loukmane Serghini; Yahya; Youness Laidi. |
| Internationalized interface | Provides English, French, and Arabic language selection and RTL layout. | Zakariya Soulaimani; Youness Laidi. |
| PWA support | Supplies a web manifest, install metadata, and service-worker caching. | Youness Laidi. |
| Legal pages | Provides accessible Privacy Policy and Terms of Service routes. | Youness Laidi and project contributors. |

This attribution summarizes the visible Git history and identifies the main work areas for each team member.

## Modules and Point Calculation

The following is the team's current module claim based on repository evidence. Modules are only counted by evaluators if they are fully functional and demonstrated. Review each item against the exact subject requirements before evaluation.

| Module | Type | Points | Subject criteria and LearnHub implementation | Why it fits LearnHub |
| --- | --- | ---: | --- | --- |
| Frontend and backend frameworks | Major | 2 | The subject asks for a framework on both sides. LearnHub uses React and Express. | React structures the course UI; Express structures the API. |
| Public API secured by API key | Major | 2 | Hashed API keys, authentication, 30 requests/minute rate limit, documentation, and five course endpoints: list, get one, create, update, delete. | External tools can access course data with per-user keys and controlled requests. |
| ORM | Minor | 1 | Prisma schema, generated client, relations, and migrations. | Prisma maps application data to PostgreSQL relations. |
| Progressive Web App | Minor | 1 | Manifest, install metadata, service worker, cached assets, and offline app-shell fallback. | Users can install LearnHub and reopen its app shell offline. |
| Custom design system | Minor | 1 | Shared palette/tokens, typography and icons, and at least 10 reusable UI components in `frontend/src/components/ui`. | Shared components keep teacher, student, profile, and admin views consistent. |
| Standard user management | Major | 2 | Profile editing, default/preset avatars and authenticated PNG/JPEG upload, profile pages, friends management, and online status. | Learners can manage their identity and connect with other members. |
| Multiple languages | Minor | 1 | English, French, and Arabic translations with an in-app language switcher. | LearnHub is usable by the project's multilingual audience. |
| RTL language support | Minor | 1 | Arabic direction switching, mirrored layout, and RTL-specific CSS adjustments. | Arabic users get a layout that follows right-to-left reading direction. |
| Additional browser support | Minor | 1 | Documented checks include Firefox and Edge alongside required Chrome. | Students and teachers can access the platform across common browsers. |
| Advanced permissions | Major | 2 | User roles, role-aware routes, backend authorization, and administrative user CRUD/actions. | Admin, moderator, teacher, and student tasks need distinct permissions. |
| **Current claimed total** |  | **14** | **Subject minimum: 14 points.** | |

The standard user-management module is counted because the profile flow supports actual PNG/JPEG avatar uploads in addition to preset avatars. The file-upload module is not counted: although the backend accepts PDFs, the current lesson upload interface only allows images, while the subject requires multiple file types. The advanced-search backend accepts search/filter/sort/pagination parameters, but the current interface does not expose the full module; that module is not counted. Real-time/WebSocket modules, game modules, complete notification systems, and automated backups are not claimed.

## Individual Contributions

The summaries below are based on Git commits and may not capture pair programming or work committed under a different Git identity.

- **Youness Laidi:** Core authentication/session work; admin routes and management; validation/security changes; project integration, Docker/Caddy and HTTPS configuration; responsive/design-system work; PWA setup; profile and application refinements. Git history shows work addressing secure session handling, authorization, and deployment configuration.
- **Yahya Aboumeil:** Course and lesson backend work; public course catalogue; file-upload and file-access implementation; related repository, service, controller, route, and database changes. Git history shows work addressing upload validation, file access control, and changes to lesson/content persistence.
- **Loukmane Serghini:** Public API documentation and course endpoints; API key management; profile and friends UI/API work; profile editing and avatar picker; public API interface. Git history shows the API-key lifecycle and secured CRUD endpoint work.
- **Zakariya Soulaimani:** Student and teacher dashboards; course browsing and lesson learning UI; dashboard integration; multilingual and RTL implementation. Git history shows work integrating dashboard flows and supporting translated, mirrored layouts.

## Browser Compatibility

The repository history/previous project notes record smoke checks on Chrome, Firefox, and Edge, including responsive viewport checks. Chrome is the required target. Re-run the flows on the evaluation environment and be ready to demonstrate them. Safari itself has not been verified; WebKit is not a substitute for Safari testing.

## Privacy and Terms

The application exposes `/privacy-policy` and `/terms-of-service` routes from the footer. Both pages describe LearnHub-specific account, course, file, API-key, and role practices.

## Known Limitations and Submission Notes

- The public API documentation and routes should be demonstrated with a generated API key during evaluation.
- Student lesson-completion progress is stored on the current device rather than persisted in the database.
- Lesson upload UI currently accepts PNG/JPEG images. PDF handling exists in the backend upload middleware, but the teacher upload interface does not expose PDF selection, so the file-upload module is excluded from the point total.
- The course API supports search, level filtering, sorting, and pagination parameters, but the current course interface does not expose all of those controls, so the advanced-search module is excluded from the point total.
- The Docker setup uses Caddy's local certificate by default; configure `SITE_ADDRESS` for a public deployment.
