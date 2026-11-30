# Permissions

## Role-Based Access Control

All platform access is governed by **tenant-scoped roles**. Every user belongs to exactly one organisation, and permissions are checked against that organisation's configuration.

### Built-in Roles

| Role | Description | Typical Scope |
|------|-------------|---------------|
| `admin` | Full access to organisation configuration, users, venues, events, and reports | Organisation-level governance |
| `manager` | Manage events, view reports, approve tickets, assign staff | Event operations |
| `staff` | Create/manage tickets, view own allocations, take attendance | Day-of operations |
| `viewer` | Read-only access to reports, schedules, public info | Observers/auditors |
| `accretor` | Invite new members, manage branding, set product entitlements | Org onboarding |

### Permission Checks

All API routes validate the authenticated user's role before executing. Pattern:

```typescript
// Example: API route middleware
import { getUserOrganisation } from '@/lib/auth';

export async function GET(request: Request) {
  const user = await getUserOrganisation(request);
  if (!user.roles.includes('viewer')) {
    return new Response('Forbidden', { status: 403 });
  }
  // ... proceed
}
```

### Tenant Isolation

- **Organisation ID** is derived from the JWT session and attached to every DB query via Prisma middleware.
- Queries without a valid `organisationId` fail with a descriptive error.
- Cross-organisation access is impossible at the DB level (row-level security).

### MFA Requirements

- **Admin** and **manager** roles require MFA (TOTP primary, SMS fallback).
- MFA enrollment is enforced at first login per organisation.
- Recovery codes are generated and stored encrypted for admin accounts.

### Permission Matrix (vertical slices)

| Vertical | Admin | Manager | Staff | Viewer |
|----------|-------|---------|-------|--------|
| Venue CRUD | ✓ | ✓ (own org) | ✗ | ✗ |
| Event creation | ✓ | ✓ (own org) | ✗ | ✗ |
| Ticket requests | ✓ | ✓ (own org) | ✓ (own) | ✗ |
| Approvals | ✓ | ✓ | ✓ (own) | ✗ |
| Reports | ✓ | ✓ | ✗ | ✓ (read-only) |
| Staff scheduling | ✓ | ✓ | ✓ (own shifts) | ✗ |
| Intelligence reports | ✓ | ✓ | ✗ | ✗ |
| CMS editing | ✓ | ✗ | ✗ | ✗ |

### Future Extensions

- **Custom roles** per organisation (admin-defined, stored in `site_settings`).
- **Resource-level permissions** (e.g., "can edit only this venue", "can approve only these ticket types").
- **Time-bound permissions** (e.g., "manager role valid only during event window").
