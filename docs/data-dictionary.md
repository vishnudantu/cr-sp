# Data Dictionary

## Core Models

| Field | Type | Description | References |
|-------|------|-------------|------------|
| `id` | `String` (UUID) | Primary key | — |
| `organisationId` | `String` (UUID) | Tenant isolation | `organisation.id` |
| `createdAt` | `DateTime` | Creation timestamp | — |
| `updatedAt` | `DateTime` | Last update timestamp | — |

## Organisation

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `name` | String (191) | Legal/organisation name |
| `jurisdiction` | String (10) | Country code (ISO 3166) |
| `sport` | String (50) | Cricket, football, golf, etc. |
| `language` | String (10) | Locale code (en, es, etc.) |
| `timezone` | String (50) | IANA timezone |
| `branding` | JSON | Logo, colours, theme |
| `productEntitlements` | JSON | Enabled modules |
| `mfaRequired` | Boolean | MFA enforcement flag |
| `rateLimitPerHour` | Integer | Shared rate limit |

## Venue

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `organisationId` | String (UUID) | Owner |
| `name` | String (191) | Venue name |
| `type` | String (30) | stadium, arena, course, open-ground, temporary |
| `capacity` | Integer | Total seated capacity |
| `address` | String (500) | Physical address |
| `coordinates` | JSON | Lat/long for mapping |
| `zones` | JSON[] | Permanent zones (stands, hospitality, etc.) |
| `blocks` | JSON[] | Permanent blocks within zones |
| `rows` | JSON[] | Permanent rows within blocks |
| `seats` | JSON[] | Permanent seats within rows |
| `version` | Integer | Venue definition version |
| `isActive` | Boolean | Whether venue is available for events |

## Zone (venue sub-entity)

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `venueId` | String (UUID) | Parent venue |
| `name` | String (100) | Zone name (e.g. "Main Stand", "Hospitality") |
| `type` | String (30) | General, hospitality, accessible, etc. |
| `rowCount` | Integer | Rows in this zone |
| `seatCount` | Integer | Total seats in this zone |
| `accessibility` | Boolean | Wheelchair accessible |
| `priceTier` | String (20) | Pricing category |

## Event

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `organisationId` | String (UUID) | Owner |
| `venueId` | String (UUID) | Onboarded venue |
| `templateId` | String (UUID) | Optional event template |
| `name` | String (191) | Event name |
| `startTime` | DateTime | Event start |
| `endTime` | DateTime | Event end |
| `status` | String (20) | draft, published, live, closed, cancelled |
| `ticketTypes` | JSON[] | Available ticket categories |
| `quotaConfig` | JSON | Per-type allocation quotas |
| `accreditationRequired` | Boolean | Staff/official accreditation |

## Ticket Type

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `eventId` | String (UUID) | Parent event |
| `name` | String (100) | e.g. "General Admission", "VIP" |
| `price` | Decimal (10,2) | Face value |
| `quota` | Integer | Maximum available |
| `allocationMethod` | String (20) | first-come, equal-share, priority |
| `isActive` | Boolean | Available for purchase |

## Ticket (issued)

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `ticketTypeId` | String (UUID) | Parent type |
| `organisationId` | String (UUID) | Purchaser's org |
| `qrCode` | String (URL) | Scannable code |
| `status` | String (20) | issued, scanned, void, refunded |
| `scannedAt` | DateTime | Gate scan timestamp |
| `scannedBy` | String (UUID) | Staff member who scanned |
| `seatRow` | String (10) | Optional seat row |
| `seatBlock` | String (10) | Optional seat block |
| `seatNumber` | String (10) | Optional seat number |

## Audit Log

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key |
| `organisationId` | String (UUID) | Affected tenant |
| `entity` | String (50) | e.g. "venue", "event", "ticket" |
| `entityId` | String (UUID) | Affected record |
| `action` | String (20) | create, update, delete |
| `userId` | String (UUID) | Performer |
| `changes` | JSON | Diff of modified fields |
| `timestamp` | DateTime | When action occurred |

## Site Settings (white-label config)

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (UUID) | Primary key, always "global" |
| `organisationId` | String (UUID) | — |
| `companyName` | String (191) | Public-facing name |
| `companyLogo` | String (URL) | Header logo |
| `primaryColor` | String (7) | Hex colour |
| `secondaryColor` | String (7) | Hex colour |
| `footerText` | String (500) | Custom footer |
| `currency` | String (3) | ISO 4217 |
