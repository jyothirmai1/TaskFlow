# TaskFlow – Project Management Platform

A production-style SaaS project management application built with  Next.js, React, TypeScript, and PostgreSQL.

🔗 **Live Demo: https://task-flow-five-bay.vercel.app/

## Overview

TaskFlow is a full-stack project management application that helps users organize projects and manage tasks through a centralized dashboard.

The application includes GitHub authentication, project management, task tracking, status updates, and a responsive user interface.

## Screenshots

### Dashboard
![TaskFlow Dashboard](docs/screenshots/dashboard.png)

### Project Details
![Task Board](docs/screenshots/project-details.png)


## Features

- Authentication: Sign in and sign out using GitHub OAuth.
- Dashboard: View project statistics and recent projects.
- Project Management: Create, view, edit, and delete projects.
- Project Ownership: Ensure users can access only their own projects.
- Task Management: Create and manage tasks within projects.
- Task Status: Update task statuses and track progress.
- Search and Filtering: Find and filter projects.
- Pagination: Navigate project lists.
- Form Validation: Validate project and task inputs with Zod.
- Responsive UI: Interface built with Tailwind CSS and reusable UI components.
- Loading and Error States: Provide feedback during navigation and data operations.

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI development |
| Next.js App Router | Full-stack application framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui components | Reusable UI components |
| PostgreSQL | Relational database |
| Prisma | Database ORM |
| Auth.js / NextAuth | GitHub authentication |
| Zod | Schema validation |
| Vitest | Unit and component testing |
| React Testing Library | Component testing |
| Playwright | End-to-end testing |

## Architecture

The application uses the Next.js App Router and separates UI, server-side business logic, data access, and validation.

```text
src/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (main)/
│   │   ├── dashboard/
│   │   └── projects/
│   └── api/
│       └── auth/
├── components/
│   ├── auth/
│   ├── layout/
│   ├── projects/
│   └── ui/
├── lib/
│   ├── auth/
│   └── validators/
├── server/
│   ├── projects/
│   └── tasks/
└── types/

prisma/
├── migrations/
└── schema.prisma

e2e/
```

### Engineering Practices

- Server Components for server-rendered UI and data access.
- Client Components for interactive UI.
- Server Actions for mutations.
- Repository and service layers to separate data access from business logic.
- Zod schemas for input validation.
- Ownership checks to protect user data.
- Unit, component, and end-to-end tests.

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd taskflow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL=
DATABASE_URL_POOLED=

AUTH_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
```

Add your own PostgreSQL connection strings and GitHub OAuth credentials. Never commit environment files or secrets.

For local GitHub OAuth, configure this callback URL in your GitHub OAuth application:

```text
http://localhost:3000/api/auth/callback/github
```

### 4. Set up the database

Generate the Prisma Client and apply the database migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

### 5. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Testing

Run unit and component tests:

```bash
npm run test:run
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Playwright tests use a separate test database configuration. Configure `.env.test` before running them.

## Deployment

The application is deployed on **Vercel**, with PostgreSQL hosted on **Neon**.

Production environment variables and GitHub OAuth callback configuration are managed separately from local development.

🔗 **Live Application:** https://task-flow-five-bay.vercel.app/


