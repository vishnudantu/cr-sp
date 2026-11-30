# Architecture

## Overview

The CR Sports Platform is a full-stack SaaS/enterprise application built on **Next.js 15.5**, **React 18**, and **TypeScript**. It follows a monorepo structure with clear separation between the public-facing website (CMS) and the authenticated enterprise application (TicketOps, AccessOps, Workforce, etc.).

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | Next.js 15.5 | App Router, server components by default |
| UI | React 18 + Tailwind CSS | Radix UI primitives, custom design system |
| Language | TypeScript | End-to-end type safety |
| ORM | Prisma | PostgreSQL, schema-first migrations |
| API | Next.js API routes | Route handlers, middleware |
| Auth | Custom JWT + Prisma sessions | MFA (TOTP/SMS) planned |
| DB | PostgreSQL | Tenant-isolated, row-level security |
| Styling | Tailwind CSS v3 | Design tokens, responsive utilities |
| Testing | Jest + Playwright | Unit/integration + browser E2E |
| CI/CD | GitHub Actions | Lint, typecheck, build, test, deploy |

## Directory Structure (key)

```
/c/cr/src/
  app/              # Next.js App Router pages & routes
  components/       # Reusable UI components
  hooks/            # Custom React hooks
  lib/              # Business logic, utilities
  middleware.ts     # Auth middleware, rate limiting
  prisma/           # Database schema & migrations

/c/cr/docs/
  requirements.md   # Implementation tracker
  architecture.md   # This file
  permissions.md    # Tenant permissions & roles
  data-dictionary.md # Glossary of terms
  metrics.md        # Performance & business metrics
  deployment.md     # Deployment configuration

/c/cr/prisma/
  schema.prisma     # DB model definitions
  migrations/       # Versioned migration files

/c/cr/tests/
  unit/             # Jest unit tests
  integration/      # Integration tests
  browser/          # Playwright E2E tests
```

## Key Architectural Decisions

1. **Tenant isolation** — Every organisation/tenant has row-level data isolation via `organisationId` on all mutable tables. Read operations may be global depending on context.

2. **Versioned venue definitions** — Venue master data is versioned; event-specific overlays customise only what differs from the master. This avoids duplicating permanent stand/zone/block/row/seat configuration.

3. **Feature flags** — Vertical slices (TicketOps, CMS, AccessOps, etc.) are behind feature flags. Foundation must be stable before expanding.

4. **API-first design** — All UI interactions go through typed API routes. Components never directly mutate DB; they go through server-side handlers.

5. **Audit-first** — Every CRUD operation writes an audit log entry with user ID, timestamp, operation type, and affected record IDs. Required for compliance and executive reporting.

6. **Synthetic data for dev** — Development uses synthetic data and isolated databases. Never ACA production data without separate approval.

## Data Flow

```
Organisation onboarding → Venue master onboarding → Event creation → 
Ticket request → Approval → Allocation → Issuance → Gate scan → 
Reconciliation → Executive report
```

Each arrow represents a vertical slice with schema/migration, domain rules, permissions, API, UI, reporting, and audit.

## Deployment Model

- **Development:** Isolated PostgreSQL, synthetic data, `npm run dev`
- **Staging:** Separate DB, same code, feature flags enabled
- **Production:** Multi-tenant PostgreSQL, real data, feature flags controlled per tenant

All deployments go through CI (lint → typecheck → build → test → publish). Production builds are verified before any push.
