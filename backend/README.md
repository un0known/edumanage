# EduManage API

Backend service for EduManage, built with NestJS 12 and TypeScript. It currently provides the base HTTP API, health checks, PostgreSQL access through Prisma, and NestJS Observe instrumentation.

## Current capabilities

- NestJS REST API with the global `/api` prefix
- Environment-based configuration with `@nestjs/config`
- Configurable CORS origin for the frontend
- PostgreSQL database access through Prisma 7 and `@prisma/adapter-pg`
- Global Prisma module with connection lifecycle management
- Institute and user data models with `OWNER`, `TEACHER`, and `STUDENT` roles
- Distributed tracing, metrics, logs, and error reporting through NestJS Observe
- Unit and end-to-end testing with Vitest

The backend is still under active development. Authentication and the frontend's student, teacher, course, attendance, examination, results, and fee APIs have not yet been implemented.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | NestJS 12 |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Database driver | `pg` with `@prisma/adapter-pg` |
| Configuration | `@nestjs/config` and `dotenv` |
| Observability | NestJS Observe |
| Testing | Vitest and Supertest |
| Linting and formatting | Oxlint and Prettier |

## Project structure

```text
backend/
├── prisma/
│   └── schema.prisma          # Prisma datasource and data models
├── scripts/
│   └── test-db.mjs            # PostgreSQL connectivity check
├── src/
│   ├── generated/prisma/      # Generated Prisma client (gitignored)
│   ├── health/                # Health check module and controller
│   ├── prisma/                # Global Prisma module and service
│   ├── app.controller.ts      # Root application endpoint
│   ├── app.module.ts          # Application module and integrations
│   ├── app.service.ts         # Root application service
│   └── main.ts                # Server bootstrap and API configuration
├── test/
│   └── app.e2e-spec.ts        # End-to-end tests
├── prisma7.config.ts          # Prisma CLI configuration
├── vitest.config.ts           # Unit test configuration
├── vitest.config.e2e.ts       # End-to-end test configuration
└── package.json
```

## Data model

The current Prisma schema contains:

- **Institute**: UUID identifier, name, unique code, timestamps, and related users
- **User**: UUID identifier, institute relation, name, unique email, password hash, role, and timestamps
- **Role**: `OWNER`, `TEACHER`, or `STUDENT`

The Prisma client is generated into `src/generated/prisma` and is not committed to Git.

## Prerequisites

- Node.js and npm
- A running PostgreSQL instance
- A database and database user for EduManage

## Setup

Run all commands from the `backend` directory.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/edumanage"
PORT=3001
FRONTEND_URL=http://localhost:3000
OBSERVE_APP_KEY=your_app_key
OBSERVE_APP_SECRET=your_app_secret
```

`DATABASE_URL` is required; `PrismaService` throws an error at startup when it is missing. The Observe variables are needed when connecting the application to NestJS Observe.

### 3. Generate the Prisma client

The Prisma configuration uses the non-default filename `prisma7.config.ts`, so pass it explicitly to Prisma CLI commands:

```bash
npx prisma generate --config prisma7.config.ts
```

For local development, create and apply a migration with:

```bash
npx prisma migrate dev --config prisma7.config.ts
```

Start Prisma Studio with the project wrapper:

```bash
npm run studio
```

The wrapper loads `.env` and starts Prisma Studio with `prisma7.config.ts`. If `DATABASE_URL` contains `sslrootcert` (as in the AWS RDS setup), it passes that CA bundle to Node's TLS trust store and removes only that parameter from the URL passed to Studio. This works around Studio's PostgreSQL metadata connection issue without editing `.env` or disabling certificate verification. The CA file path is resolved from the backend directory.

Extra Prisma Studio options can be forwarded, for example:

```bash
npm run studio -- --browser none --port 5557
```

The direct command `npx prisma studio --config prisma7.config.ts` runs the Prisma CLI's Studio command and explicitly selects this project's Prisma config. For RDS connections with `sslrootcert`, use `npm run studio` so the TLS workaround is applied.

### 4. Start the API

```bash
npm run start:dev
```

The API is available at `http://localhost:3001/api` by default.

To verify database connectivity independently:

```bash
node --env-file=.env scripts/test-db.mjs
```

## API endpoints

| Method | Endpoint | Description | Response |
| --- | --- | --- | --- |
| `GET` | `/api` | Application greeting | `Hello World!` |
| `GET` | `/api/health` | Health check | `{"status":"ok","message":"EduManage API is running"}` |

The listen port defaults to `3001`, and the allowed CORS origin defaults to `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run start` | Start the application |
| `npm run start:dev` | Start in watch mode |
| `npm run start:debug` | Start in debug and watch mode |
| `npm run build` | Build the application into `dist` |
| `npm run start:prod` | Run the compiled application |
| `npm run lint` | Lint source and tests with Oxlint |
| `npm run format` | Format source and tests with Prettier |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:cov` | Run unit tests with coverage |
| `npm run test:e2e` | Run end-to-end tests |

The start scripts load `.env` through Node's `--env-file` option. The production start command expects environment variables to be supplied by the runtime.

## Testing

```bash
# Unit tests
npm test

# End-to-end tests
npm run test:e2e

# Coverage
npm run test:cov
```

The end-to-end suite imports `AppModule`, so it requires a valid `DATABASE_URL` and an accessible PostgreSQL database.

## Observability

The application is instrumented with NestJS Observe. To link it to an Observe application:

```bash
npx @nestjs/observe link
```

This writes `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` to `.env`. In deployed environments, provide these values through the runtime environment instead.

## Related documentation

- [NestJS documentation](https://docs.nestjs.com)
- [Prisma documentation](https://www.prisma.io/docs)
- [NestJS Observe](https://observe.nestjs.com)