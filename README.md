# Guia da Estética API

[![CI](https://github.com/HenriqueMAlves/guia-da-estetica-api/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/HenriqueMAlves/guia-da-estetica-api/actions/workflows/ci.yml)

REST API for Guia da Estética, a fitness tracker that keeps workouts, diet and body measurements in one place.

It handles user accounts and stores each user's training sheets, diets and measurement history. The web client lives in [guia-da-estetica-app](https://github.com/HenriqueMAlves/guia-da-estetica-app).

## Features

- **Authentication:** sign-up and login with JWT; passwords are hashed with bcrypt.
- **Workouts:** training sheets by weekday, each with its exercises, sets, reps and rest time.
- **Diets:** surplus, deficit or maintenance goals, split into meals and foods with calories and macros.
- **Body metrics:** measurement history, 7-day averages and body fat estimated with the U.S. Navy formula.

## Tech stack

- [NestJS 12](https://nestjs.com/) and TypeScript
- [Prisma 7](https://www.prisma.io/) with PostgreSQL 16
- Passport (JWT) and bcrypt
- Jest and oxlint
- Docker and Docker Compose

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 and npm
- [Docker](https://www.docker.com/) with Docker Compose

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/HenriqueMAlves/guia-da-estetica-api.git
   cd guia-da-estetica-api
   ```

2. Create your environment file. The default values match the local database:

   ```bash
   cp .env.example .env
   ```

3. Start the database:

   ```bash
   docker compose up -d postgres
   ```

4. Install the dependencies, generate the Prisma client and apply the migrations:

   ```bash
   npm ci
   npm run db:generate
   npx prisma migrate deploy
   ```

5. Start the API:

   ```bash
   npm run start:dev
   ```

The API runs at <http://localhost:3000>.

### Running everything with Docker

To run the API and the database in containers, without installing Node.js, create the `.env` file as in step 2 and run:

```bash
docker compose up -d --build
```

Pending migrations are applied when the API starts. Run the same command after changing the code, and `docker compose down` to stop. The data is kept in a Docker volume.

Both ways use port 3000, so stop the API container with `docker compose stop api` before running `npm run start:dev`.

### First requests

Create a user. The password needs at least 8 characters:

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane Doe", "email": "jane@example.com", "password": "change-me-123"}'
```

Log in to receive an `accessToken`:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "jane@example.com", "password": "change-me-123"}'
```

Send the token in the other requests:

```bash
curl http://localhost:3000/auth/me -H "Authorization: Bearer <accessToken>"
```

On Windows, run these commands in Git Bash.

## Environment variables

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the API listens on (optional, defaults to `3000`) | `3000` |
| `APP_HOST` | Web app URL allowed by CORS | `http://localhost:3001` |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost; use `12` in production | `5` |
| `DB_USER` | Database user | `root` |
| `DB_PASSWORD` | Database password | `root` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_NAME` | First part of the database name | `guia-estetica` |
| `DB_ENV` | Suffix of the database name | `dev` |
| `JWT_SECRET` | Secret used to sign tokens; use a strong, private value in production | `SECRET` |
| `JWT_EXPIRES_IN` | Token lifetime | `3d` |

The API connects to the database named `DB_NAME-DB_ENV`, which is `guia-estetica-dev` by default.

## API reference

All routes require an `Authorization: Bearer <token>` header, except `POST /auth/register` and `POST /auth/login`.

The API identifies the user by the token, and each user can only access their own data. A record that belongs to someone else returns `404`, as if it did not exist. Owner ids sent by the client, such as `userId`, are ignored.

| Route | Description |
| --- | --- |
| `POST /auth/register` | Create an account |
| `POST /auth/login` | Log in and receive an access token |
| `GET /auth/me` | Get the authenticated user |
| `GET /body-metrics/user-average` | Get your averages for the 7 days up to the latest record |

These resources share the same CRUD routes: `/user`, `/daily-workout`, `/exercise`, `/diet`, `/meal`, `/food` and `/body-metrics`.

| Route | Description |
| --- | --- |
| `GET /<resource>` | List your records |
| `GET /<resource>/:id` | Get one record |
| `POST /<resource>` | Create a record |
| `PATCH /<resource>/:id` | Update a record |
| `DELETE /<resource>/:id` | Delete a record |

To create an exercise, meal or food, send the id of its parent: `workoutId`, `dietId` or `mealId`. The parent must be yours.

### Filtering

List routes accept an optional `filter` query parameter: URL-encoded JSON with Prisma options such as `where`, `orderBy`, `include`, `take` and `skip`. For example, before encoding:

```text
GET /diet?filter={"where":{"active":true},"include":{"meals":true}}
```

Filters that mention `password` are rejected.

### Response format

Successful responses follow this structure:

```json
{
  "status": "success",
  "data": {},
  "message": "Request completed successfully",
  "timestamp": "2026-01-01T12:00:00.000Z"
}
```

### Documentation files

- [`docs/routes`](docs/routes): Insomnia collection with sample requests
- [`docs/der-guia-estetica.drawio`](docs/der-guia-estetica.drawio): entity relationship diagram, which opens in [draw.io](https://app.diagrams.net/)

## Project structure

```text
prisma/          # Database models and migrations
src/
├── database/    # Prisma connection
├── modules/     # One folder per resource, plus auth
│   └── generic/ # Base controller and service with the shared CRUD
└── main.ts      # Entry point
docs/            # Insomnia collection and database diagram
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start in watch mode |
| `npm run build` | Build for production |
| `npm run start:prod` | Run the production build |
| `npm test` | Run unit tests |
| `npm run test:cov` | Run unit tests with coverage |
| `npm run lint` | Run the linter |
| `npm run format` | Format the code with Prettier |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Create and apply migrations in development |
| `npm run db:studio` | Open Prisma Studio to browse the database |

## Continuous integration

GitHub Actions runs the linter, unit tests and build on every pull request and on pushes to `develop` and `main`.
