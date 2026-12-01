# Movie-Booker — monorepo

This repository contains two main subprojects:

- `Movie-Booker-back-end` — Spring Boot backend providing a REST API for movies, showtimes, bookings, users and promotions.
- `Movie-Booker-front-end` — React + Vite single-page app that consumes the backend API.

Below you'll find focused, practical instructions for running, configuring and extending each subproject.

---

## ./Movie-Booker-back-end

- Description: Spring Boot (Java 17) REST API. Built with Maven (wrapper included).
- Key technologies: Spring Boot 3.5.x, Spring Data JPA, H2 (test), MySQL connector, Java 17.

What it provides
- CRUD endpoints for movies, showtimes, bookings, promotions and user/auth flows.
- Database-backed persistence; DDL managed by Hibernate (configured as `spring.jpa.hibernate.ddl-auto=update` by default).

Quick start (local, MySQL)
1. Create a local MySQL database (example name used in project: `cinema_ebooking`). See `DatabaseCreateQuery.txt` for schema.
2. Provide secrets as environment variables at runtime (they are not stored in `application.properties`):
    - SPRING_DATASOURCE_URL (e.g. `jdbc:mysql://localhost:3306/cinema_ebooking`)
    - SPRING_DATASOURCE_USERNAME
    - SPRING_DATASOURCE_PASSWORD
    - SPRING_MAIL_USERNAME and SPRING_MAIL_PASSWORD (a Gmail app password, for confirmation and reset emails)
    - ENCRYPTION_SECRET_KEY (exactly 16 characters; encrypts stored payment cards)
3. From the `Movie-Booker-back-end` directory run (Windows):

    ./mvnw.cmd spring-boot:run

Or on Bash (WSL / Git Bash / Linux):

    ./mvnw spring-boot:run

Build an artifact

    ./mvnw.cmd -DskipTests package

Configuration notes
- Default JDBC URL (in `application.properties`) points at MySQL: `jdbc:mysql://localhost:3306/cinema_ebooking`.
- An H2 in-memory configuration exists in the file (commented) — useful for fast tests. Do not delete; uncomment only for test runs.
- JPA/Hibernate is set to `update` so schema changes will be applied automatically. For production use change to `validate` or manage schema via migrations.

Ports and endpoints
- The backend listens on Spring Boot's default port 8080 (unless overridden with `server.port`).
- API base path used by the frontend is `http://localhost:8080/api/v1/` (see `Movie-Booker-front-end/services/api.ts`). Example endpoints:
  - GET /api/v1/movies — list movies
  - GET /api/v1/movies/{id} — movie details
  - POST /api/v1/bookings — create booking
  - POST /api/v1/auth/login — user login

Common issues & troubleshooting
- If you get a JDBC connection error, confirm MySQL is running and credentials/URL match `application.properties` or environment variables.
- If ports conflict, set `server.port` in `application.properties` or via `-Dserver.port=XXXX`.
- If Hibernate cannot create/update tables, inspect the `spring.jpa.hibernate.ddl-auto` setting and the DB user's permissions.

Testing
- Unit and integration tests use the Spring Boot test starter. Run tests with:

    ./mvnw.cmd test

Development tips
- Use the Maven wrapper present in the folder (`mvnw`, `mvnw.cmd`) to ensure consistent Maven version.
- Add `--debug` to the run command for verbose Spring logs: `./mvnw spring-boot:run -Dspring-boot.run.arguments=--debug`.

---

## ./Movie-Booker-front-end

- Description: React (v19) single-page app bootstrapped to run with Vite.
- Key technologies: React 19, TypeScript, Vite.

Quick start (dev server)
1. From the `Movie-Booker-front-end` directory install dependencies (if not already):

    `npm install`

2. Start the dev server:

    `npm run dev`

The Vite dev server serves the app on a port printed in the console (default 5173). The frontend expects the backend API at `http://localhost:8080` by default; adjust `Movie-Booker-front-end/services/api.ts` if your backend runs on a different host/port or set up a proxy.

Build & preview

    npm run build
    npm run preview

Key files
- `services/api.ts` — centralises API calls and the `API_BASE_URL` constant. Change it if the backend runs elsewhere or wire a runtime env var.
- `constants.tsx` and `types.ts` — sample data and typings used across the UI.

Common issues & troubleshooting
- CORS: the backend has a `CorsConfig` class; ensure it's enabled and permits the frontend origin (e.g., `http://localhost:5173`) when developing in different ports.
- If fetch requests fail, open browser DevTools and inspect network requests/responses. Ensure the backend is reachable and CORS allows the origin.

Integrating with the backend
- The frontend expects JSON APIs under `/api/v1/*`. Confirm backend endpoint paths and request body shapes (DTOs are in `Movie-Booker-back-end/src/main/java/com/movieapp/movie_website/dto/`).
- Authentication flows currently call `/api/v1/auth/*` endpoints; check request/response fields in `services/api.ts` and adjust as needed.

---

## Development workflow (to run locally)
- Run backend and frontend concurrently during local development. Example (two terminals):

Terminal 1 (backend):

    cd Movie-Booker-back-end
    ./mvnw spring-boot:run

Terminal 2 (frontend):

    cd Movie-Booker-front-end
    npm install
    npm run dev

- Use environment variables for secrets and credentials. Avoid committing real DB credentials to the repo.
- NOTE: Backend WILL fail if not connected to database correctly.

Contributing
- When adding or changing API endpoints, update `services/api.ts` and the frontend DTOs/types accordingly.
- Add or update integration tests in the backend when changing controller behavior.

---