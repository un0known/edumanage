# EduManage

EduManage is a school management platform with a Next.js web application and a NestJS API. The project currently includes administration and student portal interfaces, with frontend mock data enabled by default while the backend API is being developed.

## Current features

### Web application

- Authentication screens: login, registration, forgot password, and password reset
- Administration dashboard with overview cards and charts
- Student management, including list, detail, create, and edit views
- Teacher, batch, course, attendance, examination, results, fees, announcements, and settings pages
- Student portal with dashboard, profile, attendance, timetable, results, fees, and announcements
- Responsive UI built with Tailwind CSS, Radix UI, Lucide icons, Recharts, and TanStack Table
- Form handling and validation with React Hook Form and Zod

### API

- NestJS application with a global `/api` prefix
- Environment-based configuration and CORS setup
- Health check endpoint
- NestJS Observe instrumentation for traces, errors, logs, and metrics

The backend currently exposes the application and health endpoints. Frontend service modules are prepared to switch from mock data to API requests as more backend endpoints become available.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| UI and data | Radix UI, TanStack Table, Recharts, React Hook Form, Zod |
| Backend | NestJS 12, TypeScript, NestJS Config, NestJS Observe |
| Backend tooling | Vitest, Oxlint, Prettier |

## Project structure

```text
.
├── src/                    # Next.js application
│   ├── app/                # App Router pages and layouts
│   │   ├── (auth)/         # Authentication screens
│   │   ├── (dashboard)/    # Administration portal
│   │   └── student/        # Student portal
│   ├── components/         # Feature, layout, shared, and UI components
│   ├── constants/          # Navigation and other constants
│   ├── lib/                # Utilities, validation, and mock data
│   ├── services/           # API client and data services
│   └── types/              # Shared TypeScript types
├── backend/                # NestJS API
│   ├── src/                # API modules, controllers, and services
│   └── test/               # End-to-end tests
├── public/                 # Static frontend assets
└── package.json            # Frontend scripts and dependencies
```

## Getting started

### Prerequisites

- Node.js
- npm

### 1. Start the frontend

From the repository root:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`.

The frontend uses mock data by default. To connect the service layer to an API, create a root `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_USE_MOCK=false
```

Omit `NEXT_PUBLIC_USE_MOCK` or set it to anything other than `false` to keep using mock data.

### 2. Start the backend

In a second terminal:

```bash
cd backend
npm install
npm run start:dev
```

Create `backend/.env` before starting the API:

```env
PORT=3001
FRONTEND_URL=http://localhost:3000
OBSERVE_APP_KEY=your_app_key
OBSERVE_APP_SECRET=your_app_secret
```

The API listens on [http://localhost:3001/api](http://localhost:3001/api) by default. Observe credentials can be generated with `npx @nestjs/observe link` from the `backend` directory.

## Available scripts

### Frontend (repository root)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production frontend build |
| `npm run start` | Start the production frontend server |
| `npm run lint` | Run ESLint |

### Backend (`backend` directory)

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start NestJS in watch mode |
| `npm run build` | Build the API |
| `npm run start:prod` | Run the compiled API |
| `npm run lint` | Run Oxlint |
| `npm run format` | Format source and test files with Prettier |
| `npm test` | Run unit tests with Vitest |
| `npm run test:e2e` | Run end-to-end tests |

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api` | Application greeting |
| `GET` | `/api/health` | API health check |

Example health response:

```json
{
  "status": "ok",
  "message": "EduManage API is running"
}
```

## Development status

The frontend screens and service layer are in place, but most frontend data still comes from `src/lib/mock-data.ts` by default. The backend currently provides the base application and health check; the remaining API modules and database integration are still under development.