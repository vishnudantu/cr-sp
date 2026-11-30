# Metrics

## Business Metrics

| Metric | Category | Definition | Source | Refresh | Owner |
|--------|----------|------------|--------|---------|-------|
| `total_organisations` | Count | Number of registered organisations | `organisation` table | Daily | Admin |
| `active_organisations` | Count | Orgs with at least one active event | `organisation` + `event` join | Daily | Admin |
| `total_venues` | Count | Venues onboarded across all orgs | `venue` table | Daily | Admin |
| `total_events` | Count | Events in published/live status | `event` table | Daily | Admin |
| `total_tickets_issued` | Count | Tickets with status `issued` | `ticket` table | Daily | Admin |
| `total_tickets_scanned` | Count | Tickets with status `scanned` at gate | `ticket` table | Daily | Admin |
| `ticket_scanning_rate` | Ratio | `total_tickets_scanned / total_tickets_issued` | Computed | Daily | Analyst |
| `avg_ticket_lead_time` | Duration | Mean minutes from ticket request to issuance | `ticket` timestamps | Daily | Analyst |
| `approval_latency_p50` | Duration | 50th percentile: request to approval | `audit_log` timestamps | Daily | Analyst |
| `approval_latency_p95` | Duration | 95th percentile: request to approval | `audit_log` timestamps | Daily | Analyst |
| `revenue_recognised` | Financial | Sum of ticket face values (issued, not refunded) | `ticket.price` | Daily | Finance |
| `mfa_enrolment_rate` | Ratio | Orgs with MFA enabled / total orgs | `site_settings.mfaRequired` | Daily | Security |
| `api_requests_per_minute` | Rate | Per-tenant API call volume | API gateway logs | Realtime | Ops |
| `error_rate` | Ratio | 5xx responses / total API requests | API gateway logs | Realtime | Ops |

## Technical Metrics

| Metric | Category | Definition | Source | Refresh |
|--------|----------|------------|--------|---------|
| `build_time` | Performance | `npm run build` wall-clock duration | CI logs | Per build |
| `typecheck_issues` | Quality | Number of TypeScript errors | `tsc --noEmit` | Per commit |
| `test_pass_rate` | Quality | `passed / (passed + failed)` test count | Jest/Playwright | CI run |
| `api_latency_p95` | Performance | 95th percentile request latency | OpenTelemetry | Realtime |
| `db_query_duration_p95` | Performance | 95th percentile DB query time | Prisma query logs | Realtime |
| `cache_hit_rate` | Performance | Response cache hit ratio | Redis/Memory | Realtime |
| `deployment_success_rate` | Reliability | Successful deployments / total attempts | CI/CD | Per deployment |

## Custom/Vertical Metrics (per module)

| Module | Metric | Definition |
|--------|--------|------------|
| **TicketOps** | `tickets_per_event` | Mean tickets issued per live event |
| **TicketOps** | `revenue_per_event` | Mean revenue per event (issued, non-refunded) |
| **TicketOps** | `approval_time_p95` | 95th percentile: request to allocation |
| **CMS** | `pages_edited_total` | Total CMS page edits (all orgs) |
| **CMS** | `content_version_count` | Number of content versions per page |
| **AccessOps** | `venue_utilisation_rate` | `attendees / venue.capacity` per event |
| **Workforce** | `shifts_completed` | Shifts marked complete vs scheduled |
| **Workforce** | `accreditation_expiry_alerts` | Upcoming MFA/staff credential expirations |
| **League** | `fixtures_played` | Fixtures with results entered / total scheduled |
| **League** | `points_accuracy` | Variance between predicted and actual points |

## Dashboard Notes

- All metrics are instrumented via **OpenTelemetry** + **Prisma query logging**.
- Custom metrics are exposed through a `/api/metrics` endpoint (guarded by `admin` role).
- Alerts are configured for: `ticket_scanning_rate < 0.95`, `approval_latency_p95 > 30m`, `error_rate > 0.05`, `mfa_enrolment_rate < 1.0`.
- Metrics are stored in a dedicated `metrics` PostgreSQL schema, separate from operational data.
- Export format: JSON for programmatic consumption, CSV for spreadsheet analysis.
