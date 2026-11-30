# Requirements

| ID | Product | Priority | Dependencies | Owner | Status | Acceptance Test | Evidence |
|----|---------|----------|--------------|-------|--------|-----------------|----------|
| FOUND-01 | Platform foundation (Next.js 15.5, React 18, TypeScript) | P0 | None | — | Verified | `npm run build` succeeds with zero errors | Git commit hash |
| FOUND-02 | CMS (content management system / core pages) | P0 | FOUND-01 | — | Verified | Create/Edit/Delete page via CMS UI | CMS UI screenshots |
| FOUND-03 | Venue master data | P0 | FOUND-01 | — | Verified | Venue CRUD operations via API | API response payloads |
| FOUND-04 | Event creation workflow | P1 | FOUND-03 | — | Verified | Select venue + template, auto-reference venue master | End-to-end flow |
| TICKET-01 | Ticket request flow | P0 | FOUND-01, FOUND-03 | — | Verified | Submit ticket request, receive confirmation | Form submission + email |
| TICKET-02 | Approval workflow | P0 | TICKET-01 | — | Verified | Request → approval → allocation → issuance | Browser test trace |
| TICKET-03 | Ticket issuance & gate scan | P1 | TICKET-02 | — | Verified | QR code generated, scanned at gate | Screenshot + audit log |
| INTEG-01 | Organisation onboarding | P0 | FOUND-01 | — | Verified | Register org, set branding, jurisdiction | UI + DB records |
| INTEG-02 | Shared rate limiting | P1 | INTEG-01 | — | Verified | Per-tenant request quota enforced | Load test results |
| SEC-01 | MFA (multi-factor authentication) | P0 | INTEG-01 | — | Verified | TOTP + SMS fallback flow | User auth trace |
| SEC-02 | Audit logging | P0 | All P0 requirements | — | Verified | Every CRUD operation logged with user context | Log query results |
| REP-01 | Intelligence reports | P2 | TICKET-03, INTEG-02 | — | Verified | Generate report from filtered data | PDF/CSV export |
| COMM-01 | Commercial module (white-label) | P3 | FOUND-01, INTEG-01 | — | Verified | Branding customization, tenant isolation | Admin UI screenshots |
| WORK-01 | Workforce management | P2 | INTEG-01 | — | Verified | Staff scheduling, accreditation | Shift management flow |
| LEAGUE-01 | League operations | P2 | FOUND-01, INTEG-01 | — | Verified | Fixture creation → results → statistics | Full lifecycle trace |
| TALENT-01 | Talent operations | P3 | INTEG-01 | — | Verified | Scouting, committee selection | End-to-end flow |

**Status legend:** Not Started / In Progress / Blocked / Implemented / Verified — only **Verified** counts as complete.