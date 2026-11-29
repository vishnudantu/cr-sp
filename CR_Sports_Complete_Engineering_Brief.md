# CR SPORTS PLATFORM
## Master Product Brief and Claude Code Execution Specification

**Project root:** `C:\cr` (Windows machine)
**Existing source:** https://github.com/vishnudantu/ac-t (branch: `master`)
**New product repository:** https://github.com/vishnudantu/cr-sp (currently empty)
**Status:** Product brief and implementation specification. No local Git or production changes have been performed by this document.

## Verified source findings (29 November 2026)

The new repository `cr-sp` is empty. The old repository `ac-t` has a default `main` containing only a README; its actual application lives on `master`, with 332 entries in the repository tree. There are also numerous feature and fix branches, including `fix/atomic-approval-allocation`. Do not assume unmerged work is absent or correct.

The existing application uses Next.js 15.5, React 18, TypeScript, PostgreSQL, Prisma, Tailwind, Radix UI, Jest, and Playwright. Existing modules cover ticket requests, approvals, allocations, inventory, quotas, distribution, users, roles, venues, matches, reports, audit, and reconciliation. The current venue API creates a basic venue; match replication copies categories, inventory pools and optionally quotas from a prior match. This must evolve into reusable venue master data and event-specific overlays. The approval route imports an automatic allocation service, but integration behaviour and production deployment are not independently verified.

The production readiness document explicitly identifies migration baselining, MFA, integrations, shared rate limiting, backup/monitoring and security testing as outstanding at the time of the checked branch. Reverify current state rather than copy old status claims.

## Product vision

Build a world-class, commercial, multi-organisation platform for the operations, governance, infrastructure, competitions and commercial management of sport. Target state associations, national governing bodies, international federations, leagues, clubs, franchises, and venue owners. The commercial platform should be white label capable and modular, supporting cricket, football, golf, racket sports, athletics, and general events.

The platform must provide both a public-facing company and product website with an editable CMS and a polished authenticated enterprise application. It is a real working SaaS/enterprise product, not a website mockup or collection of disconnected dashboards.

Working brand: CR Sports Platform. Do not hard-code this name into business logic; use site settings.

## Nonnegotiable constraints

1. Preserve all existing ACA operational production data. Never access or mutate the ACA production database without separate approval. Never run seed, migrate reset, truncate, force reset, blind migration, or reconciliation against it. Development uses a separate database and secrets.
2. Do not replace the old repository or rewrite the existing ACA history. The new repository is `vishnudantu/cr-sp`, the existing `vishnudantu/ac-t` remains untouched.
3. Check `C:\cr` for existing files before performing a clone. If nonempty, preserve contents and resolve repository ancestry carefully. Never force push.
4. Import the actual app from `ac-t/master`, not `ac-t/main`. Compare important fix branches and recent history before refactoring. Keep attribution and licensing information.
5. Initial focus: establish the platform foundation, CMS, venue master, and enterprise TicketOps. Expand to other modules behind feature flags when foundation is stable.
6. Never claim tested or completed work without actual test output. Do not deploy or publish to production without explicit authorisation.
7. All customer-facing claims and architecture diagrams must reflect implemented capabilities, or be clearly marked as planned.

## Customer deployment model

- Organisation registers or is provisioned once. Tenant is isolated. Organisation admins manage branding, name, jurisdiction, sport, roles, language, timezone, locale, permissions, approvals and product entitlements.
- Venue is onboarded once with permanent stands, zones, blocks, rows, seats, gates, hospitality suites, facilities, assets, plans and accessibility details. Support stadiums, arenas, open grounds, courses and temporary venues.
- Import approved venue geometry from structured CSV/Excel and SVG; do not fake or infer real stand capacities. Support stable identifiers and audit of edits.
- On event creation, choose existing venue and event template; automatically reference the venue master, then customise only event-specific ticket release, closures, prices, quotas, gates, accreditation and staffing.
- Use versioned venue definitions and an immutable or explicitly versioned event snapshot/overlay to prevent later master edits from retroactively changing historical allocations. Track when a configuration update is intentionally applied to a future event.
- Do not copy another event's sold/issued stock or operational histories when creating a new event. Event inventory must be its own ledger and inventory release.

## Products

### TicketOps
Full lifecycle of request, approval, automatic final allocation, confirmed issuance, collection, cancellation, returns, voids, ticket serials where applicable, quota management and reconciliation. Support physical tickets, electronic passes, assigned seats and general admission. Request and allocation states are separate. Atomic transactions and idempotency; no negative stock or duplicated commitments. Advanced bulk workflows, VIP protocols, sponsors, corporate hospitality, waiting lists, allocation history, notifications, audit, Excel imports/exports and rich reports. Preserve approval and manual override policies.

### VenueOps
Permanent venue master, full seating/facility hierarchy, gates and movement flows, accessible seating, infrastructure and fixed assets, maintenance tickets, inspections, suppliers, standard operating procedures, venue maps, approved imports, versioning, asset histories, emergency contacts and readiness. Interactive 2D seat/section editor with SVG import, drag tools where safe, pan/zoom, selection, information panels, validation and review before publish. Support future digital twin or 3D integrations without requiring 3D in initial release.

### EventOps
Match/event creation from organisation templates, venue selection, timelines, task ownership, supplier coordination, permits, approvals, production, readiness checklists, dependencies, stakeholder communications, event day incident handling, debrief and post event reports.

### AccessOps
Accreditation applicants, role categories, zones, gate permissions, passes, approvals, expiration, revocation, QR validation, offline controlled validation with reconciliation, device registration, anti-passback policies and audit.

### LeagueOps
Competition configuration, team registrations, fixtures, match official appointments, results, standings, discipline, eligibility checks, rules, seasons and historical records.

### TalentOps
Player profiles, statistics, scouting evaluations, registration, age/identity verification according to policy, selection committees, transparent evaluations, performance tracking and youth development.

### Workforce
Accredited employees, ground staff, contractors, vendors, volunteers, shifts, check-in, allocations, duties, training, communications and welfare.

### Commercial
Sponsorship assets, inventory, agreements, deliverables, event activations, venue branding rights, corporate suites, hospitality reservations, billing and partner reports.

### Intelligence
Permissions-aware dashboards, configurable metrics, drilldowns, live operational indicators, event and venue utilisation, demand vs supply, anomalies, forecasts, comparisons, exports and optional natural language analysis with citations back to records.

## Website and editable CMS

The site should have Home, Products, per-product detail pages, Solutions, Sports, Platform/Architecture, Security, Resources, Case Studies, About, Contact, Legal, Customer Login and Demo Request.

Build a proper admin-only CMS with:
- Draft, preview, publish and scheduled publish.
- Reusable blocks: hero, split feature, cards, facts, video, screenshot, architecture diagram, testimonials, FAQ, tables, CTA, pricing/packaging (optional).
- Editable product catalogue: name, slug, description, icon, feature groups, workflows, screenshots, integrations, solution fit, availability state, SEO.
- Version history and rollback, image/file library, alt text and image optimisation.
- Page metadata, canonical, sitemap, robots, Open Graph, structured content where appropriate.
- Lead forms, consent, spam prevention, CRM integration hooks, notifications.
- Role-based edit/approve/publish, preview URLs, content safety validation, audit trail.
- Architecture diagrams authored as structured SVG/data diagrams editable through the CMS; never include infrastructure secrets in public material.
- WCAG 2.2 AA oriented accessibility, performance, localization readiness.

## Design direction

The existing green-and-white admin UI is not the design target. New interface must be cohesive, premium, legible and fast. Suggested visual system: Midnight `#101C1B`, Volt `#DBF56A`, Ivory `#F6F7F2`, Slate `#647773`, White `#FFFFFF`; create semantic tokens for success, warning, danger, pending and focus. Use light surfaces for dense operational tasks, dark for hero/brand and occasional high emphasis. Support optional dark mode and organisation accent branding.

Typography: Manrope headings, Inter operational UI, JetBrains Mono numeric codes and tables; use capable fallback fonts for Indian languages. Responsive 8pt spacing, comfortable controls, consistent cards, command palette, shortcuts, compact but readable tables, autosaving forms, undo and detailed validation. Avoid arbitrary animation: use Framer Motion or motion library if warranted, CSS for simple transitions, 150-240ms interactions, staggered screen entry, reduced-motion support. Never animate operational quantities in a way that obscures truth or reduces performance. Forms must be minimal and progressive, with sensible defaults and editable advanced settings. All crucial actions must be keyboard accessible.

UI standards: excellent 360px mobile, tablet, 1440px desktop; no horizontal overflow; use responsive table-to-card patterns. Every icon is labelled or accessible. Skeleton/loading/empty/error/success/optimistic states designed. Workflows should be 2-3 intentional clicks where safe, not five modal dialogs. Screens should visually show request → approved → allocated → issued. Test all high-risk workflows in browser with real staging data. No decorative dead buttons or fake charts.

## Engineering architecture

Start with a modular monolith in the existing Next.js/React/TypeScript/Prisma/PostgreSQL stack, split into clean domain packages/modules without unnecessary microservices. Central domains: tenants, identity and authorization, venues, events, tickets, quotas, allocations, accreditation, document/media, CMS, subscriptions, notifications, workflow, audit, reporting, integrations. Use domain services for invariants and transactions rather than duplicating logic in API routes. Model clear boundaries and structured domain events via an outbox for reliable asynchronous notifications. Use a queue only where needed, e.g. notifications, bulk imports and exports.

Tenant isolation is mandatory on every server query and write. Include tenant ID and appropriate unique constraints on all tenant-owned records; review global/tenant scoped roles. Support single-tenant dedicated deployment for enterprise customers. Harden CSRF, session management, XSS, SQL injection, PII controls, retention and deletion policies, account recovery and MFA. Do not publicize customer or stakeholder information without consent.

Separate venue master from per-event config: Organisation → Venue → Zone → Stand → Block → Row/Seat → Gate/Facility, with logical variants for general admission and nonstadium venues. Event → VenueVersion/Snapshot + EventSectionOverrides + InventoryRelease + QuotaPlan + AccessZonePlan. IDs persist; versions protect historical records. Validate all capacity math and make effective capacity explicit.

Ticket ledger records opening stock, release, hold, reserve, allocation, issue, return, void, adjustment, cancellation. State ownership clearly defined. All approval to allocation operations atomic, isolated, idempotent and concurrency tested. No notifications until successful commit.

Design flexible import/export. Every import has validation, preview, row errors, duplicate detection, explicit user confirmation and audit. No silent overwrite. Enterprise logging, metrics, traces, alerts, snapshots/backups, data migrations, index strategy, performance budgets and admin diagnostics.

## Delivery phases and acceptance gates

**Phase 0: Repository and verification.** Inspect local folder and git, old master, branches, feature commits, status and migrations. Set up new repository safely, new branch, staging database, README, architecture decision records and task tracker. Produce current state matrix.

**Phase 1: Design system + tenancy + site CMS.** Ship responsive marketing site, functional CMS CRUD, previews, product pages, role permissions and demo request. Build shell and navigation for authenticated application. Test browser end-to-end.

**Phase 2: Venue Master.** Schema and services, venue import, configuration UI, stand/block/seat/gate relationships, capacity validation, versioning, templates, match overlays. Test event creation without venue re-entry and historical invariance after master edits.

**Phase 3: TicketOps.** Bring existing workflows into tenant/venue/event architecture without losing functionality. Correct approval/allocation/issuance; transactional stock, quotas, reconciliation; all management dashboards and mobile workflows. Integration tests for concurrency and multiple tenants.

**Phase 4: EventOps and AccessOps.** End-to-end event readiness, staff assignments and access controls.

**Phase 5: LeagueOps, TalentOps, Workforce, Commercial and Intelligence.** Build products behind entitlements and release individually after acceptance.

**Phase 6: Enterprise readiness.** Full threat model, audit, load test, disaster recovery test, operational playbooks, organisation onboarding, billing/licensing where necessary, docs and controlled deployments.

At each phase: type check, lint, unit tests, DB integration tests, browser tests, accessibility/performance checks, code review, screenshots or recordings, acceptance checklist, and concise progress note. Do not call a module complete when only the UI exists.

## Required test scenarios

- New tenant cannot see another tenant's records even with guessed IDs.
- Onboard venue once, configure stands, sections, capacities, gates; reuse in three events without re-entry.
- Edit venue master after a concluded event; historical ticket and access data remains unchanged.
- Temporary event closure does not change the master venue and affects only applicable event inventory.
- Two simultaneous final approvals cannot overallocate the same pool. Repeated approval does not double deduct.
- Partial approval across categories allocates exactly approved quantities, respecting permissions and quotas.
- Issuance changes allocated-unissued to issued, not available again. Physical returns verified before restock.
- CMS editor publishes product updates; non-editor cannot publish; preview and rollback work.
- Product modules are independently enabled per tenant; unauthorized API routes remain blocked.
- Browser test on phone, tablet and desktop; reduced motion and keyboard navigation.
- Migration and rollback dry-run on isolated restored staging DB; ACA production remains untouched.

## Claude Code operating rules

1. Do a source audit before writing or migrating code.
2. Use a single source of truth file `docs/IMPLEMENTATION_TRACKER.md` with tasks, acceptance criteria, dependencies, status, tests, blockers, changed files and commit IDs. Don't restart planning every session.
3. Make smallest coherent tested vertical slice, commit to a feature branch, then move to next. Preserve working code; avoid unnecessary broad rewrites.
4. Keep product requirements and architecture decisions in `docs/PRODUCT_BRIEF.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/DESIGN_SYSTEM.md`, `docs/TEST_PLAN.md` and `docs/DEPLOYMENT.md`. Update these as the actual implementation changes.
5. Never modify production database or its credentials. Use local PostgreSQL/Docker and safe sample data; never use actual customer data in generated fixtures.
6. Before Git writes: inspect branches, remotes and `git status`. Do not overwrite uncommitted files or force push. The new remote should be `cr-sp`; retain `ac-t` as `upstream-legacy` for reference only.
7. Run real checks; report actual counts and failures, not estimates. No claims of completion without browser and DB acceptance tests.
8. Avoid endless loops, repeated architecture speculation and superficial UI changes. Prioritise working functionality with explicit acceptance gates.
9. Any ambiguous rule affecting inventory, money, ticket access, personal information or existing historical records needs clearly documented rule and an approval gate before production deployment.
10. Code should be understandable, typed, tested, secure, componentised and maintainable. Follow existing source conventions unless there is a clear reason to improve them.

## Windows PowerShell repository setup

Commands below apply only if `C:\cr` is empty and no important files are present. Inspect first:

```powershell
Get-ChildItem -Force C:\cr
```

If empty, the source should be fetched from the legacy `master` branch explicitly, then connected to the new repo:

```powershell
cd C:\
git clone --branch master --single-branch https://github.com/vishnudantu/ac-t.git cr
cd C:\cr
git remote rename origin upstream-legacy
git remote add origin https://github.com/vishnudantu/cr-sp.git
git status
git checkout -b develop
git push -u origin develop
```

These commands retain imported git history and do not push to the old repo. The initial push to `cr-sp/develop` is a remote write; verify repo contents and secrets before executing. If the folder already contains a repository or uncommitted work, do not use these commands verbatim. Inspect and reconcile first.

**Important:** `cr-sp` is currently empty, so `develop` becomes the first branch pushed and may be selected as default. Decide branch policy before setup. Use a dedicated feature branch for future development. Do not push or deploy production without owner approval.

## Immediate task to execute

Read the project and local state fully. Initialise the new repository safely. Produce the audit and implementation tracker. Build and browser-test the new visual design system, the editable company website CMS and the permanent venue master as the first working feature set. Preserve ACA production completely. Then integrate and test TicketOps against the new reusable venue/event model. Only after these pass should development expand into the other product modules.

---

# GLOBAL DEPLOYMENT & ENTERPRISE INTELLIGENCE ADDENDUM
## Mandatory product requirements, superseding narrower ACA-specific assumptions

**Clarification:** This is NOT an Andhra Cricket Association-specific application. ACA TicketOps is legacy source code and a reference customer scenario only. The deliverable is a sports-agnostic, independently deployable commercial product for any state, regional, national or international sporting organisation, league, club, franchise, venue operator, stadium or sports events business. No customer name, local regulation, currency, sports-specific terminology, timezone, format or organisation rule may be hard-coded into the shared platform. An organisation must be provisioned and configured without developer involvement.

## Verified reporting audit of `ac-t/master`

Source inspected on 29 November 2026: `src/app/api/reports/route.ts`, `src/lib/report-detail.ts`, `src/app/reports/page.tsx`, `src/app/api/exports/route.ts`, `prisma/schema.prisma`.

- Existing reports compute request, inventory, quota, allocation and issuance sums and match/category summaries; the detailed views are `pools`, `allocations`, `issuances` and `lookup`.
- The frontend shows prebuilt operational totals, tables and CSV/XLSX exports. Existing export routes accept a report type, format, match filter and filtering arguments and write an export job record.
- There is no standalone dedicated Tenant/Organisation model in the checked Prisma schema. Tenant-scoped reporting, permissions, metric governance, custom reports and dashboards must be designed deliberately.
- These findings are based on source reading, not verified runtime execution. Preserve the working reporting logic while replacing its single-organisation assumptions. Never expose ACA stakeholder or requester information to another tenant.

## Global deployment architecture

1. **First-class tenant:** organisation entity with stable ID, legal name, display name, organisation type, sport(s), jurisdiction, locale, currency, timezone, billing preferences, data retention, default policies, active subscription, allowed modules, user membership, branding and contact information. Support tenant hierarchies such as international body → national federation → regional/state association → district/club; do not imply visibility across entities simply because they are in a hierarchy. Hierarchy and delegated data-sharing must be explicit and permission controlled.
2. **Instant provisioning:** guided onboarding wizard with organisation profile, admin invitation, sport configuration, venue creation or import, templates, access roles, default reporting packs, authentication settings and module activation. Provision an isolated working organisation without code changes and without copying ACA operational data.
3. **Installation modes:** (a) vendor-managed multi-tenant SaaS, (b) customer-dedicated cloud deployment, (c) self-hosted/private cloud where supported. Containerised reproducible deployment, configurable secret management, health checks, safe migrations, backup and restore, environment-specific integrations and documented upgrades. Do not assume every tenant will use the same domain, venue, notification or payment provider.
4. **Global readiness:** IANA timezones including daylight-saving handling; ISO timestamps in storage with local formatting in UI; multilingual and right-to-left readiness; locale-sensitive date/number formatting, flexible address and name fields, per-tenant currencies and tax rules without hard-coded INR; configurable terminology and translations for sport or region; accessibility and jurisdiction-specific retention/privacy configurations.
5. **Security:** strict tenant scoping at database access and service boundaries, tests for IDOR and cross-tenant leakage in reports, search, export, attachment download, API, notifications and scheduled deliveries; scoped API credentials; SSO/OIDC/SAML readiness, MFA, least-privilege RBAC and optional ABAC, immutable audit; encryption in transit and at rest, secrets separation and incident recovery.
6. **Governance:** organisations control their own roles, quotas, authority limits, approval steps, venue version approval, branding, scheduled notifications, and report distribution. Vendor administrators must not casually access tenant data. Support controlled impersonation only with approval and logged purpose, if introduced at all.
7. **Plan for scale:** hundreds or thousands of matches per organisation, many venues, high request and issuance concurrency, high-throughput entry scanning, bursty imports and exports. Define measurable load/performance acceptance requirements and run load tests; do not assert unlimited capacity.

## Intelligence & Reporting: first-class platform product

Reporting is NOT a couple of summary cards. Make **Intelligence** a shared, productised analytics capability available across all enabled modules, with permissions enforced on metrics, datasets, rows, exports and deliveries.

### 1. Governed metric definitions

Implement a single metrics registry and semantic layer. For each metric define: stable ID, friendly label, calculation, unit, dimension compatibility, event-time basis, inclusions/exclusions, responsible module, freshness policy and access class. Metrics must use the same definition in dashboard, drilldown, chart, downloadable report and scheduled emails.

Examples: requests submitted, tickets requested, tickets finally approved, tickets allocated, issued, collected, available, inventory committed, complimentary vs paid commitments, outstanding quota, ticket utilisation, demand-to-supply ratio, rejection rate, approval turnaround median/p95, overdue approvals, allocations awaiting collection, discrepancies, staffing fill rate, access scan count, denied entries, venue readiness, event incident response and sponsorship fulfillment.

Distinguish count of requests from count of tickets; distinguish allocated-but-unissued from cumulative allocated; distinguish face value from booked revenue and collected cash. Define denominators, cancellations, null values and as-of timestamps. Reconciliation against transactional source is mandatory before marking metrics verified.

### 2. Dashboard Studio

Users can create, rename, duplicate, organise, share, filter and personalise dashboards via a no-code builder. Widgets: KPI, trend line, bar, stacked bar, pie/donut where justified, heat map, pivot table, funnel, cohort, detail grid, availability map, seating-zone utilisation and exception queue. Support layouts, sizing, reorder, drilldown, date range comparison, annotations, threshold colouring, filter presets, saved views, refresh indicator, ownership, share scope, templates and exports. Separate personal, team, organisation and central executive dashboards. Include dashboard version history and permissions. Avoid unbounded client queries and unreadable charts.

### 3. Report Builder

Provide a no-code, discoverable report builder: select accessible dataset, fields, linked datasets with safe joins, filters, groupings, aggregates, pivot, sorting, top N, totals, compare period, calculated fields with a safe expression grammar, chart type, formatting, conditional highlighting and drillthrough. Save as draft or published report, assign permissions and version history. Define curated datasets per module and cross-module approved joins rather than expose arbitrary SQL or the raw Prisma schema.

Reports must support preview, row counts, pagination, export and clear explanation of filters and metric definitions. An executive should be able to build a cross-event and cross-venue report without requesting a developer.

### 4. Reporting coverage

- **TicketOps:** match/event/category/stand/gate/holder/source/approval stage/quota/complimentary-paid breakdown, request → approval → allocation → issue → collection funnel, exceptions, utilisation and detailed audit.
- **VenueOps:** assets, service requests, inspections, defects, readiness, capacity by section, accessibility, utilisation, maintenance costs and incident history.
- **EventOps:** schedule readiness, tasks due, approvals, dependencies, supplier delivery, budget vs actuals and post-event retrospective.
- **AccessOps:** credentials issued, expired/revoked, gate scan throughput, zone occupancy where legitimately measured, denials, offline sync discrepancies and peak demand.
- **LeagueOps:** seasons, teams, fixtures, venues, officials and competition KPIs.
- **TalentOps:** permitted player and selection statistics, criteria and auditability with strict protection of minor or health-related data.
- **Workforce:** shifts, presence, coverage, training and incident assignments.
- **Commercial:** sponsor obligations, deliverables, inventory usage, contracts, receivables and renewals with correct accounting boundaries.
- **Executive:** all owned organisations, sports, events and venues the viewer is explicitly authorised to access, with filters and comparisons. Never allow global cross-customer analytics to leak individual customer data.

### 5. Report distribution and exports

Support CSV, XLSX and professionally formatted PDF, print-optimised views, scheduled email delivery of authorised reports, in-app subscriptions, links with expiry and export history. Future integrations may include secure object storage, SFTP and approved BI APIs. Scheduled jobs must execute using explicit service identities with scoped permission snapshots and revalidate recipients, tenant scope and access at delivery time. Exports are generated asynchronously for large datasets, with queue progress, download expiry, cancellation, failure handling and audit. Encrypt sensitive exports; protect against CSV formula injection. Include generated time, report owner, tenant, timezone, filters, metric versions and freshness timestamp. Support event-end automatic summary packs and management daily digest.

### 6. Real-time and historical reporting

Operational views should reflect authoritative current transactional states; historical trends should use an appropriate read-optimised analytics model or materialised views with published freshness and refresh policy. Introduce event/outbox and asynchronous projection only when needed. Make delayed, missing or stale data visible. Do not let an analytics projection drive inventory approval, issuance or access-authorisation decisions. Preserve immutable event and version history needed to reconstruct past metrics and compare configurations.

### 7. Smart intelligence and alerts

Actionable anomaly alerts: approved-but-unallocated requests, negative/imbalanced pools, quota overrun, uncollected inventory nearing the event, prolonged approval queues, gate congestion, staffing gaps, overdue maintenance and delivery shortfalls. Configurable threshold/notification routing, owner assignment, acknowledgement, deduplication and escalation. Add predictive demand or anomaly models only when sufficient clean historical data and evaluation exist. Any natural-language reporting must be tenant-scoped, permission checked, cite exact underlying report records and indicate freshness and uncertainty; no fabricated figures.

### 8. Data quality and report assurance

Build automated data quality checks, reconciliation reports, auditability for manual corrections, metric tests with fixture datasets, tenant isolation tests, performance tests and snapshot assertions. Include report query cost controls, maximum row and time limits, indexed filtering and query observability. Enterprise report validity means every displayed number can be explained and reproduced from authorised source records.

### 9. Report user experience

Premium reporting UI: report gallery, recommended templates, familiar search, drag-and-drop field selection, sticky filters, polished typography, accessible charts, keyboard interaction, mobile-friendly executive summaries, print-ready PDF output, drilldowns with breadcrumbs and clear zero/error/permission states. Store report configuration as validated structured data; no unrestricted user-supplied SQL. Provide interactive sample dashboard using **explicitly labelled illustrative figures** only; no invented live statistics.

## Organisation onboarding acceptance scenarios

A. Provision three unrelated organisations with different sports, countries and time zones, and prove isolated requests, reports, exports, files, user administration, venue masters and API reads.
B. Configure one 40,000-seat stadium once, run five events referencing it, and change event capacity/closures independently while preserving historical events and seat records.
C. An international federation may explicitly grant a national federation limited aggregate reporting access across selected regions, without revealing individual ticket holders or users unless specifically authorised.
D. Create a custom TicketOps report, save it, grant a role access, schedule a PDF summary, drill into an underlying request and verify totals against a transaction-based reconciliation.
E. Compare three venues across two seasons using compatible metric definitions, tenant security and timezone-correct reporting.
F. Stress-test concurrent approvals, quota use, access scans and report exports; large exports must not block operational writes or permit negative ticket inventory.
G. Install and operate in dedicated environment using documented provisioning, upgrades, monitoring and restore. No ACA-specific environment or credentials are required.
H. Permissions, historical records and audit survive a platform upgrade; data migration dry run completes against an isolated copy. ACA production remains untouched.

## Revised development priorities

1. Audit and safely preserve existing `ac-t/master`, inspect outstanding branches and tests; set up `cr-sp` and `C:\cr` without overwriting anything.
2. Implement multi-organisation domain model, tenant scoping, provisioning, permissions, shared service boundaries and tests before substantial feature expansion.
3. Build corporate website, editable CMS and premium design system that are product-agnostic and commercially honest.
4. Implement permanent venue master and event overlays; import/validate geometry and preserve venue version history.
5. Migrate and validate TicketOps as a first product, preserving inventory/approval consistency.
6. Build the **Intelligence & Reporting platform in parallel with foundational domain modelling**, ship standard report packs with TicketOps, then Dashboard Studio and Report Builder with enterprise controls.
7. Build and ship EventOps, AccessOps and other product lines one at a time with tested reports and cross-module workflows.
8. Document provisioning and self-hosted deployments, security and performance acceptance, customer data portability, licence entitlements, restore and rollback procedures.

## Final Claude Code instruction overriding any narrow prior scope

**Do not implement a bespoke ACA management site with hard-coded fixtures or names. Build a reusable, multilingual, multi-tenant and optionally dedicated-deployment sports operating system that can serve any sports organisation worldwide. Reporting must be a governed enterprise platform with custom dashboards, no-code report builder, scheduled distribution, accurate reconciled metrics and strict permission enforcement across organisations. ACA TicketOps is the reference legacy codebase, not the product boundary. Never touch the ACA production database or replace production data. Do not declare any feature complete until its backend, migrations, tests, browser workflow, permissions and documentation have been validated.**

# COMPLETE NINE PRODUCT IMPLEMENTATION CONTRACT

This section expands every product into mandatory deliverables. It supersedes any earlier suggestion that a module may be represented by a placeholder. Feature flags control release and licensing, not whether the feature is actually implemented. External provider integrations require credentials and contracts; report these as blocked until tested, never simulate successful production delivery.

## P0 — Shared platform foundation
- Organisation directory: federations, associations, leagues, clubs, franchises, venue operators; configurable hierarchy, delegated administration, explicit cross-organisation grants, invitation and onboarding wizard, tenant-specific branding, terminology, languages, currency, tax, time zone and numbering formats.
- Identity: membership in multiple organisations, scoped roles, permission matrix, MFA, SSO via OIDC/SAML adapters, session/device management, service accounts, recovery, access reviews, separation of duties and audited emergency access. No universal God Mode bypass.
- Entitlements: product subscriptions, trial expiry, usage metering, contract limits, invoices, renewals, dedicated deployments and module dependencies. Disabling a product must preserve its records and authorised exports.
- Workflow engine: sequential/parallel approvals, conditional routing, quorum, amount/quantity thresholds, delegation, escalation, deadlines, reminders, return/revise/reject, versioned definitions, simulation and immutable decision history. Existing instances retain their workflow version.
- Common services: custom fields, tags, contacts, organisation directory, document library, signed file links, malware scanning, retention policies, templates, notes, mentions, activity feed, task assignments, global search, notifications, preferences, localisation, import/export, audit, integrations and webhook management.
- Platform admin: tenant provisioning, feature rollout, health, usage, support cases, configuration backup, customer export and deletion workflow. Support access requires scoped time-limited approval and audit.
- Acceptance: provision three unrelated tenants in different regions; prove isolation across UI/API/jobs/cache/search/files/reports; change branding and approval hierarchy without code; revoke a role and verify access immediately disappears.

## P1 — TicketOps
Purpose: manage entitlement, allocation and fulfilment of ticket inventory across all sports and event formats.
- Event ticket plan: inherit published venue version; define sessions, admission periods, assigned seats/general admission, categories, price bands, sales channels, holds, blocked seats, accessible seats, hospitality packages and release waves. Support season passes, multi-day tickets and bundled admissions with explicit entitlement rules.
- Inventory: seat-level or quantity pools; batch/serial import, seat adjacency, contiguous allocation, restricted views, wheelchair/companion pairs, paid/complimentary/mixed stock, sponsor and institutional quotas, reservations with expiry, waitlists, controlled transfers and adjustments. Prevent overlapping seat ranges and overselling.
- Requests: quick entry, external request portal, bulk import preview, requester deduplication, multiple categories and purposes per request, attachments, notes, priority, source and status history. Duplicate warning with authorised override.
- Approval: configurable hierarchy, partial approvals, counteroffers, delegation, batch approval preview, rejection reasons, revisions and resubmission. Final approval atomically commits eligible inventory or returns a clear shortage decision; no false success. Explicitly distinguish approval, reservation and confirmed allocation.
- Fulfilment: allocate by seat or pool, reassign before issuance under policy, generate secure digital passes or paper manifests, collection batches, handover receipts, delivery status, authorised transfer, cancellation, return, refund and void. Integrate third-party ticket sellers through reconciled adapters; do not assume public ticket sales are enabled.
- Finance: currency-aware face value, discounts, taxes, fees, complimentary valuation policy, payments/refunds, outstanding balances, settlement and variance. Use decimal money; never hard-code INR or complimentary setoff 499. Distinguish cash received from notional ticket value.
- Screens: event ticket overview, live seating map, request inbox, approval workbench, allocation desk, quota manager, distribution desk, ticket lookup, reconciliation, finance and reports.
- Reports: request funnel, category/stand/purpose breakdown, requester history, approval ageing, quota utilisation, issued/unissued/collected/returned/void, sales settlement and stock variance.
- Acceptance: simultaneous approvals for last seat cannot both succeed; retries do not duplicate allocation; partial approval, mixed purpose and returns reconcile; historical event unchanged by venue edits; paper and digital workflows both work.

## P2 — VenueOps
Purpose: permanent venue master and physical infrastructure management, not repeated match setup.
- Venue onboarding: address, coordinates, time zone, owner/operator, sport suitability, capacity, safety certification, documents and contacts. Support indoor/outdoor venues, grounds without seats, golf courses and temporary configurations.
- Spatial hierarchy: campus, building, level, zone, stand, block, row, seat, gate, suite, lounge, parking, accessible routes, medical rooms, toilets, concessions, dressing rooms, media areas and service areas. Stable IDs and many-to-many gate/zone relationships; distinguish licensed capacity, physical capacity and event released capacity.
- Venue Studio: upload approved plans (SVG/image/PDF reference; CAD conversion only with supported importer), draw polygons, label sections, zoom/pan, select seats, bulk generate rows, undo/redo, snap, validation, accessible text/table alternative, import mapping and preview. Store geometry separately from operational IDs; sanitize SVG.
- Versioning: draft/review/publish, effective dates, change comparison, capacity validation, impact preview, historical snapshots, future-event opt-in migration, event-only overrides. Never delete referenced historical structures.
- Assets: asset register, QR labels, location, warranty, vendor, condition, inspections, preventive maintenance, corrective work orders, parts, costs, service contracts and attachments.
- Facility operations: room booking, cleaning schedules, utilities readings, incident reporting, safety checklists, accessibility checks, parking plans, contractor access, signage inventory, floor plans and emergency contacts. Emergency routes require qualified venue approval, not generated safety certification.
- Screens: venue portfolio, venue profile, map studio, capacity manager, assets, maintenance calendar, work orders, inspections, facility bookings and documents.
- Reports: capacity by section, asset condition, downtime, maintenance SLA, cost by venue, inspection compliance and facility utilisation.
- Acceptance: configure stadium once, create five events without rebuilding stands; close block for one event only; publish new venue version without altering past allocations; complete maintenance work order and audit its cost.

## P3 — EventOps
Purpose: end-to-end planning, execution and closeout of sporting and non-sporting events.
- Event lifecycle: draft, planning, approved, ready, live, completed, cancelled, archived; event series, tournament linkage, sessions, venue booking conflict checks, event ownership and stakeholders.
- Templates: reusable event plans, T-minus/T-plus schedules, department SOPs, checklists, dependencies, milestones, approval gates and evidence requirements; clone structure without historical transactions or personal data.
- Command centre: readiness by department, critical tasks, blockers, incident queue, timeline, live updates, handover log, escalation and emergency contacts; configurable incident severity and acknowledgement.
- Logistics: transport, accommodation, catering headcounts and meal plans, vendor orders, deliveries, signage, equipment, media, broadcast coordination, hospitality, protocol and guest movements. Budget estimates, quotations, approvals, purchase requests and actuals; no implied accounting integration.
- Collaboration: assignment, notes, attachments, comments, reminders, shift handover, meeting minutes, action items and decision register. Offline-friendly checklist drafts with conflict handling.
- Closeout: post-event review, incident resolution, vendor signoff, budget variance, lessons learned and reusable template improvements.
- Screens: calendar, event workspace, Gantt/timeline, task board, department view, readiness dashboard, incident desk, logistics, budget and closeout.
- Reports: readiness, overdue tasks, departmental SLA, incidents, vendor delivery, budget variance and event comparison.
- Acceptance: create event from template; reschedule dependent tasks correctly; block venue conflicts; complete approval and readiness gates; close event with unresolved exceptions explicitly documented.

## P4 — AccessOps
Purpose: credential issuance and controlled access to venue zones and events.
- Credential categories: staff, players, officials, media, vendors, volunteers, VIPs, contractors and guests; application forms, document verification, approval, expiry, photo, role and permitted zones/time windows.
- Pass design: branded printable badges, secure QR/barcodes, batch printing, replacement, revocation and lost-pass management. Do not encode unnecessary personal data in QR.
- Gate operations: device registration, operator assignment, online validation, signed offline credential cache with expiry, replay protection, anti-passback policy, entry/exit logs, duplicate scan warning, revocation sync, exception desk and controlled override.
- Integrate TicketOps admission and Workforce assignments; distinguish ticket admission from staff accreditation. Offline devices cannot guarantee global anti-passback during disconnection; show limitations and reconcile conflicts on reconnect.
- Privacy: restrict ID documents/photos, retention and deletion, access audit; no biometric identification by default. Occupancy counts are estimates where exit scans are incomplete.
- Screens: application inbox, accreditation review, pass designer, credential directory, gate scanner PWA, device manager, live gate monitor and incident review.
- Reports: issued/active/revoked credentials, zone access, gate throughput, denied scans, duplicate scans and estimated occupancy.
- Acceptance: expired/revoked/wrong-zone credentials rejected; offline validation and reconnect tested; duplicate scans handled; lost credential replacement invalidates original.

## P5 — LeagueOps
Purpose: competition administration across sports and configurable rule sets.
- Competition hierarchy: seasons, divisions, age groups, teams, clubs, groups, stages, venues, officials, competition rules and registration deadlines.
- Registration: team rosters, player eligibility, transfer windows, documents, fees, approvals, roster lock, appeals and disciplinary status; configurable age and eligibility rules.
- Fixtures: round robin, knockout, group plus knockout, series and configurable formats; scheduling constraints for venue availability, rest, travel and officials; manual override with reason; postponement/rescheduling and notifications.
- Results: sport-specific scoring adapters, result submission, official verification, correction history, standings, tie-breakers, points deductions, forfeits and appeals. Do not invent a universal scoring formula; version competition rules.
- Officials: appointment, availability, conflict checks, match reports, expenses and performance feedback. Publish approved fixtures/results through public pages/API.
- Screens: competition builder, registration desk, roster manager, fixture calendar, bracket, standings, results desk, officials and discipline.
- Reports: participation, results, standings, fixture completion, eligibility exceptions, official workload and season comparison.
- Acceptance: run cricket and football sample competitions with different scoring rules; resolve tie-breaker deterministically; prevent ineligible roster submission; reschedule without corrupting results.

## P6 — TalentOps
Purpose: player development, scouting and transparent selection.
- Player registry: stable profile, sport/position, club history, eligibility, consent, verified documents, career timeline, duplicate resolution and authorised transfer.
- Performance: configurable sport metrics, match statistics, training assessments, fitness testing, video references and coach notes; record source, unit, date and verification status. Integrate LeagueOps results without duplicate entry.
- Scouting: scouting assignments, observation reports, configurable rubrics, shortlists, comparison views, trial invitations and development recommendations. Selection committees, independent scoring, conflict declarations, decision reasons, appeals and immutable history.
- Development: individual plans, goals, training attendance, coaching feedback, progress tracking, academy/camp management and scholarship records. Sensitive health and injury records require separate restricted permissions, consent and retention controls; no automated medical diagnosis.
- Youth safeguarding: guardian consent, restricted contact details, safe communication policies and no public exposure of minors by default. No automated selection or exclusion solely from AI predictions.
- Screens: player directory/profile, scouting workspace, comparison, trial manager, selection panel, development plans and coach dashboard.
- Reports: participation, progression, selection funnel, assessment completeness, development goals and verified performance trends.
- Acceptance: compare players using same metric definitions; prevent unauthorised access to youth/medical records; reproduce selection decision from rubric and committee audit; correct statistics without erasing history.

## P7 — Workforce
Purpose: staffing, volunteer and contractor operations.
- People directory: employees, temporary staff, volunteers, contractors, departments, skills, certifications, availability, emergency contacts and onboarding documents; configurable employment types and privacy.
- Rostering: event/venue/zone shifts, role requirements, minimum staffing, availability, overlap checks, rest rules, swaps, approvals, standby lists and supervisor assignments. Local labour rules configurable and reviewed by customer.
- Attendance: check-in/out, supervisor verification, manual corrections with reason, timesheets, absence, overtime and expense claims. Integrate AccessOps without treating gate scans as definitive payroll attendance.
- Training: induction, SOP acknowledgement, certification expiry, assignments, assessments and compliance reminders. Vendor staff onboarding and contract scope.
- Communications: targeted announcements, shift reminders, emergency contact escalation and handover. Payroll export adapters, not unverified payroll/tax calculation.
- Screens: workforce directory, roster calendar, shift planner, volunteer portal, attendance, training, timesheets and supervisor mobile view.
- Reports: staffing coverage, attendance, hours, overtime, training compliance, volunteer contribution and labour cost estimates.
- Acceptance: prevent overlapping assignments, flag understaffed zone, approve shift swap, issue correct credential, reconcile attendance corrections and export authorised timesheets.

## P8 — Commercial
Purpose: sponsorship, commercial rights, hospitality and revenue operations.
- CRM: organisations, contacts, leads, opportunities, pipeline stages, activities, proposals, renewals and account ownership; consent and contact preferences.
- Rights inventory: naming rights, signage, LED slots, digital/social assets, hospitality, tickets, broadcast assets and category exclusivity; availability by event/season/venue, inventory conflict detection and reservation expiry.
- Contracts: versioned proposals, packages, pricing, approvals, signed documents, rights periods, obligations, milestones, payment schedules, amendments and renewal reminders. Legal signoff and e-sign adapters where contracted.
- Activation: deliverables calendar, assigned owners, evidence uploads, sponsor approvals, fulfilment status, make-good requests and post-event sponsor reports. Integrate TicketOps quotas and VenueOps signage inventory.
- Revenue: invoices/receivables tracking, payments, credits, refunds, taxes, currencies, FX rate source/date, reconciliation and accounting exports. Distinguish contracted, invoiced, collected and recognised revenue; recognition policy requires finance approval.
- Screens: pipeline, sponsor account, rights catalogue, package builder, contracts, activation board, finance overview and sponsor portal.
- Reports: pipeline, rights utilisation, sponsorship value, fulfilment, renewals, outstanding receivables, revenue by product/event and settlement variance.
- Acceptance: prevent conflicting exclusive rights, allocate sponsor ticket entitlement once, track deliverable evidence, reconcile payment and generate sponsor report with approved data only.

## P9 — Intelligence
Purpose: governed analytics across all licensed modules. Earlier Intelligence addendum remains mandatory.
- Metric catalogue: stable metric IDs, definitions, grain, dimensions, calculation version, source lineage, currency/time zone, freshness, owner and access policy. Avoid double counting across joins; distinguish cumulative flows from current stock.
- Dashboard Studio: role templates, drag/resize widgets, saved layouts, global filters, comparisons, drilldowns, accessible tables, chart legends and mobile summaries. No fabricated production KPIs.
- Report Builder: authorised dataset picker, dimensions/measures, grouping, pivot, filters, calculated fields from safe expression grammar, sorting, conditional formatting, chart selection, preview, save/version/share and permission inheritance. No arbitrary SQL execution.
- Reporting service: tenant-scoped queries, pagination, indexed filters, query limits, asynchronous large exports, job progress/cancellation, cached/materialised aggregates with freshness markers and reconciled source records.
- Delivery: branded PDF, XLSX, CSV, print, scheduled email or secure link, delivery history, retries and access recheck at generation and download. Protect spreadsheet formula injection and expiring links.
- Alert centre: thresholds, anomalies, deduplication, acknowledgement, assignment, escalation and audit. Forecasting and natural-language queries only after evaluated data quality and permission-safe implementation; show uncertainty and sources.
- Standard report packs for every product above, plus executive portfolio, cross-venue comparison, season review, governance/audit, operational readiness and financial reconciliation. Cross-tenant analytics only through explicit grants or approved anonymised aggregates.
- Acceptance: every KPI drills to authorised records and matches fixture calculations; scheduled reports respect revoked permissions; large exports do not block ticket writes; report totals reconcile across UI/PDF/Excel; test currency/time zone boundaries and empty data.

## P10 — Public website and CMS
- Public pages: home, nine individual product pages, product directory, solutions by sport/customer type, platform architecture, integrations, security, deployment, resources, documentation, case studies, about, contact/demo, legal and status links.
- CMS: structured visual block editor, reusable design tokens, navigation/footer, media library, product features, architecture diagrams, FAQ, SEO metadata, redirects, multilingual variants, draft/preview/publish/schedule, revisions, rollback, editor/reviewer roles and audit.
- Lead management: validated demo forms, spam protection, consent, CRM routing, notifications and lead history. No fabricated customers, testimonials, metrics, certifications or unsupported claims. Product availability reflects actual release status.
- Acceptance: nondeveloper edits a product page, previews mobile, publishes, rolls back and receives a demo lead; public pages never expose tenant data or secrets.

## UI implementation contract across every product
Use the existing Next.js stack initially; evaluate compatible upgrades separately. Build a proprietary component system using shadcn/Radix, Tailwind, Lucide, Motion, TanStack Table/Virtual/Query, ECharts, React Flow, React Konva/SVG, Puck and Tiptap where appropriate. Review licences and maintenance before adopting; avoid redundant dependencies. Reference Linear/Attio for operational UX, Stripe for analytics and Vercel for settings; do not copy branding. Obsidian #111318, Graphite #232830, Volt #D5FA52, Cloud #F4F5F7, White #FFFFFF; Inter for UI, Manrope for headings, Geist Mono for identifiers, appropriate script fallbacks. Light and dark themes with accessible contrast. Provide tenant branding within safe contrast limits.
- Shared shell: product switcher, organisation/venue/event context, global search, command palette, breadcrumbs, notification inbox, contextual help, responsive navigation, favourites and recent records.
- Shared patterns: fast forms with progressive disclosure, inline validation, autosave drafts, bulk actions with preview, undo only where safe, saved views, column controls, keyboard navigation, responsive tables, loading/empty/error/permission states, confirmation for destructive operations, clear timestamps and audit history.
- Motion: purposeful 120–250ms transitions, reduced-motion support, no blocking operational actions or distracting flashing. Marketing may use richer motion without sacrificing performance.
- Test at 360, 768, 1024 and 1440px widths; keyboard and screen-reader checks; WCAG 2.2 AA target, no claim of certification without audit. Capture browser screenshots of every critical workflow and inspect them before signoff.

## Cross-product golden workflows
1. Organisation onboarding -> venue publish -> event creation -> ticket plan -> request -> approval -> allocation -> issuance -> gate scan -> reconciliation -> executive report.
2. Event template -> department tasks -> staffing requirements -> roster -> accreditation -> attendance -> closeout.
3. Sponsor contract -> rights reservation -> ticket quota -> signage assignment -> activation evidence -> sponsor report -> settlement.
4. League registration -> eligibility -> fixtures -> verified results -> player statistics -> scouting -> committee selection -> development plan.
5. Venue inspection -> maintenance work order -> temporary event restriction -> inventory adjustment with approval -> readiness report.
Each workflow requires end-to-end browser tests, transaction/integration tests, audit verification, tenant isolation tests and recovery tests.

## Definition of done and execution control
Create docs/requirements.md with stable IDs for every requirement above, docs/architecture.md, docs/permissions.md, docs/data-dictionary.md, docs/metrics.md, docs/deployment.md and one implementation tracker. For each requirement record product, priority, dependencies, owner, status, acceptance test, evidence and commit. Track Not Started, In Progress, Blocked, Implemented, Verified; only Verified counts as complete. Never substitute a UI mock, stub API, static fixture or disabled button for a working feature. Demo fixtures must be isolated and labelled.
For each vertical slice implement schema/migration, domain rules, permissions, API, UI, reporting, audit, tests and documentation. CI must run lint, typecheck, unit/integration tests, production build and critical Playwright workflows. Use synthetic data and isolated databases. Test concurrent writes, idempotency, tenant boundaries, failure/retry, backups/restores and migration rollback. Set measurable performance targets after representative load profiling; publish actual results, not unsupported scale claims.
Proceed in dependency order: foundation and design system; VenueOps core and EventOps core; TicketOps migration and standard Intelligence reports; CMS; AccessOps and Workforce; LeagueOps and TalentOps; Commercial; advanced Intelligence; deployment hardening. CMS/design work can run alongside foundation if isolated. All nine products remain in final scope. Do not stop after TicketOps or claim the entire platform is complete when only a subset ships.
Before any push, inspect repository history for secrets and customer data, verify authorisation to reuse ACA internal code commercially, and confirm whether the new repository should be private. Preserve legacy source and production data. Do not force push. External integrations, commercial reuse permission, deployment infrastructure and customer-specific regulatory requirements are explicit dependencies requiring verification. Report blockers rather than inventing completion.
