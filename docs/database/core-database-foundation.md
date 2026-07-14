# Sprint 2A Core Database Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Status: Designed for Sprint 2A approval  

This document covers only the core database foundation. It does not introduce products, orders, inventory, production, payments, coupons, delivery, notifications, marketing, or CRM.

## 1. Database Module Overview

Sprint 2A establishes the normalized foundation used by future modules:

- Identity and access foundation.
- Staff and customer foundation.
- Store and multi-store foundation.
- Global and store-level settings foundation.
- Feature flag foundation.
- Audit logging foundation.
- File upload metadata foundation.
- Geographic and service-area foundation.

Design rules applied:

- Prisma ORM.
- MySQL provider for Phase 1.
- UUID primary keys everywhere.
- No auto-increment IDs.
- Soft-delete columns on every table.
- Audit actor columns on every table.
- Snake_case database names.
- PascalCase Prisma model names.
- Explicit foreign keys for core relationships.
- Normalized joins for many-to-many relationships.
- No business logic in schema.

## 2. Complete Prisma Schema

The complete Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

The schema includes:

- Enums.
- Relations.
- Indexes.
- Unique constraints.
- UUID primary keys.
- MySQL datasource.
- Audit fields.
- Soft-delete fields.

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o| STAFF : "has staff profile"
    USERS ||--o| CUSTOMERS : "may have customer profile"
    USERS ||--o{ USER_ROLES : "assigned roles"
    ROLES ||--o{ USER_ROLES : "assigned to users"
    ROLES ||--o{ ROLE_PERMISSIONS : "contains"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "granted by"

    STORES ||--o{ STORE_USERS : "has staff users"
    USERS ||--o{ STORE_USERS : "assigned to stores"
    STORES ||--o{ USER_ROLES : "scopes roles"
    STORES ||--o{ STORES : "parent store hierarchy"
    STORES ||--o{ STAFF : "primary store"

    CUSTOMERS ||--o{ CUSTOMER_ADDRESSES : "has addresses"
    COUNTRIES ||--o{ STATES : "contains"
    STATES ||--o{ CITIES : "contains"
    CITIES ||--o{ PINCODES : "contains"
    COUNTRIES ||--o{ PINCODES : "contains"
    STATES ||--o{ PINCODES : "contains"

    COUNTRIES ||--o{ CUSTOMER_ADDRESSES : "used by"
    STATES ||--o{ CUSTOMER_ADDRESSES : "used by"
    CITIES ||--o{ CUSTOMER_ADDRESSES : "used by"
    PINCODES ||--o{ CUSTOMER_ADDRESSES : "used by"

    COUNTRIES ||--o{ STORES : "store location"
    STATES ||--o{ STORES : "store location"
    CITIES ||--o{ STORES : "store location"
    PINCODES ||--o{ STORES : "store location"

    STORES ||--o{ STORE_SETTINGS : "overrides settings"
    BUSINESS_SETTINGS ||--o{ STORE_SETTINGS : "default setting"
    STORES ||--o{ FEATURE_FLAGS : "store flags"

    STORES ||--o{ SERVICE_AREAS : "serves"
    COUNTRIES ||--o{ SERVICE_AREAS : "area location"
    STATES ||--o{ SERVICE_AREAS : "area location"
    CITIES ||--o{ SERVICE_AREAS : "area location"
    SERVICE_AREAS ||--o{ SERVICE_AREA_PINCODES : "includes"
    PINCODES ||--o{ SERVICE_AREA_PINCODES : "belongs to"

    STORES ||--o{ FILE_UPLOAD_METADATA : "owns files"
    CUSTOMERS ||--o{ FILE_UPLOAD_METADATA : "uploads files"
    USERS ||--o{ FILE_UPLOAD_METADATA : "uploaded by"

    STORES ||--o{ AUDIT_LOGS : "scopes audit events"
    USERS ||--o{ AUDIT_LOGS : "acts"
```

## 4. Entity Relationship Explanation

Identity:

- `users` is the base identity table.
- `staff` and `customers` extend users without mixing operational staff fields into customer records.
- A customer may exist without a linked user account, which supports walk-in, phone, WhatsApp, Instagram, and future marketplace customers.
- A staff record must link to a user.

Access control:

- `roles` define named permission bundles.
- `permissions` define atomic actions.
- `role_permissions` joins roles and permissions.
- `user_roles` joins users and roles.
- Role assignment can be global or store-scoped.
- Store-scoped roles support multi-store operations without creating duplicate user accounts.

Store model:

- `stores` is the operational hub table.
- `store_users` assigns users to stores.
- `stores.parent_store_id` allows future parent-child store hierarchy.
- `stores.store_type` supports owned, franchise, and partner store classifications without adding the future franchise module yet.

Settings and flags:

- `business_settings` stores global defaults.
- `store_settings` stores store-specific overrides.
- `feature_flags` supports global and store-scoped feature control.

Geography:

- Countries, states, cities, and pincodes are normalized.
- Customer addresses and stores reference geographic tables.
- Service areas belong to stores.
- `service_area_pincodes` connects service areas to pincodes as a normalized many-to-many join.

Files:

- `file_upload_metadata` stores only metadata and storage references.
- Actual binary files remain outside the database, such as in Cloudflare R2.

Audit:

- `audit_logs` records changes and operational events.
- Every table has audit columns for creation, update, and soft deletion actors.

## 5. Table Purpose

| Table | Purpose |
| --- | --- |
| `users` | Base identity for staff, admins, future delivery users, and customers. |
| `roles` | Role definitions, global or store scoped. |
| `permissions` | Atomic permission definitions. |
| `role_permissions` | Many-to-many role and permission mapping. |
| `user_roles` | Many-to-many user and role assignment, global or store scoped. |
| `staff` | Staff profile linked to a user. |
| `customers` | Customer profile supporting online, offline, and marketplace sources. |
| `customer_addresses` | Multiple customer addresses linked to normalized geography. |
| `stores` | Store, hub, partner, or future franchise operational location. |
| `store_users` | User assignment to one or more stores. |
| `business_settings` | Global configurable settings. |
| `store_settings` | Store-level overrides of settings. |
| `feature_flags` | Global or store-scoped feature flags. |
| `audit_logs` | Append-oriented audit trail for future workflows. |
| `file_upload_metadata` | Metadata for uploaded files stored outside the database. |
| `countries` | Country reference data. |
| `states` | State reference data under countries. |
| `cities` | City reference data under states. |
| `service_areas` | Store service area definitions. |
| `pincodes` | Postal code reference data. |
| `service_area_pincodes` | Join table between service areas and pincodes. |

## 6. Index Strategy

Primary indexes:

- Every table uses UUID primary key `id`.

Foreign key indexes:

- Every relation field has an index where useful for joins.
- Store-scoped tables index `store_id`.
- User-scoped tables index `user_id`.

Soft-delete indexes:

- Every table indexes `deleted_at` to support active-record filtering.

Access-control indexes:

- `roles`: `role_key`, `scope`, `scope_key`.
- `permissions`: `permission_key`, `module_key`, `action_key`.
- `role_permissions`: `role_id`, `permission_id`.
- `user_roles`: `user_id`, `role_id`, `scope`, `scope_key`.

Store indexes:

- `stores`: `code`, `slug`, `store_type`, `status`, geographic IDs.
- `store_users`: `store_id`, `user_id`, `status`.

Geography indexes:

- `countries`: ISO codes and name.
- `states`: country and name/code.
- `cities`: state and name.
- `pincodes`: country, state, city, code.

Audit indexes:

- `audit_logs`: `store_id`, `actor_user_id`, `action`, `entity_type + entity_id`, `correlation_id`, `created_at`.

File indexes:

- `file_upload_metadata`: `bucket_name + object_key`, `store_id`, `customer_id`, `uploaded_by_user_id`, `mime_type`, `status`.

## 7. Naming Convention

Database:

- Table names: plural snake_case.
- Column names: snake_case.
- Primary key: `id`.
- Foreign keys: `{entity}_id`.
- Audit columns: `created_at`, `updated_at`, `deleted_at`, `created_by`, `updated_by`, `deleted_by`.

Prisma:

- Model names: PascalCase.
- Field names: camelCase.
- Enum names: PascalCase.
- Enum values: UPPERCASE.
- Database mappings use `@@map` and `@map`.

IDs:

- UUID strings stored as `CHAR(36)`.
- No auto-increment IDs.
- Human-readable codes are separate from primary keys.

## 8. Migration Strategy

Phase 1:

- Use Prisma migrations against MySQL.
- Keep migrations reviewed and committed.
- Do not manually modify database tables outside Prisma migrations.
- Do not introduce raw SQL unless an architecture decision explicitly approves it.

Phase 2:

- Migrate to PostgreSQL with minimal application change.
- Preserve UUIDs.
- Preserve table and column names.
- Validate Prisma schema compatibility before migration.
- Run data reconciliation after migration.

Soft-delete migration rule:

- Tables should not be physically dropped when they contain operational history.
- Future destructive migrations require explicit approval and backup.

## 9. Seed Strategy

Initial seed categories:

- Countries, states, cities, and pincodes needed for Jaipur launch.
- Default global permissions.
- Default roles.
- Default role-permission assignments.
- Default business settings.
- Default feature flags.
- Initial Vidyadhar Nagar store.
- Initial super admin user and store manager user.

Seed rules:

- Seeds must be idempotent.
- Seeds must use stable natural keys such as `permission_key`, `role_key`, `setting_key`, `flag_key`, `country.iso2`, and `store.code`.
- Seeds must use UUID IDs.
- Seeds must not create products, orders, payments, production, delivery, marketing, or CRM data in Sprint 2A.

## 10. Data Validation Rules

Global:

- Required fields must be validated before persistence.
- Email values should be normalized to lowercase before saving to `email_normalized`.
- Phone numbers should be normalized to E.164-style format where possible.
- UUID fields must be valid UUID strings.
- Soft-deleted records should be excluded by default in application queries.

Settings:

- `value_type` must match the JSON value shape.
- Encrypted settings must not be exposed through normal admin read paths.
- Store setting keys should match a known business setting where possible.

Feature flags:

- Global flags use `scope = GLOBAL` and `scope_key = global`.
- Store flags use `scope = STORE`, `scope_key = store_id`, and a valid `store_id`.

Geography:

- Pincode codes are strings, not integers.
- Cities must belong to states.
- States must belong to countries.

Service areas:

- Pincode service areas must use `service_area_pincodes`.
- Radius service areas should define center latitude, center longitude, and radius.
- Custom service areas may use polygon JSON.

Files:

- `bucket_name + object_key` must be unique.
- File size must be positive.
- File metadata must not store binary content.

## 11. Multi Store Strategy

Multi-store support is built into the foundation:

- `stores` is the central operational unit.
- `store_users` controls which users can operate which stores.
- `user_roles` can scope access globally or to a store.
- `roles` can be global or store-specific.
- `store_settings` overrides global business settings.
- `feature_flags` can be global or store-scoped.
- `service_areas` belong to stores.
- `file_upload_metadata` can be scoped to stores.
- `audit_logs` can be scoped to stores.

Future franchise support:

- `stores.store_type = FRANCHISE` can classify franchise stores.
- `stores.parent_store_id` can group stores before a dedicated franchise module exists.
- A future `franchises` table can be added later and linked to stores without changing existing primary keys.

## 12. Audit Strategy

Every table includes:

- `created_at`
- `updated_at`
- `deleted_at`
- `created_by`
- `updated_by`
- `deleted_by`

Audit logs include:

- Actor user.
- Store scope.
- Action.
- Entity type.
- Entity ID.
- Request/correlation IDs.
- Before and after JSON snapshots.
- Reason and metadata.

Audit behavior expected in future application code:

- Create an audit log for important create, update, delete, restore, import, export, and override operations.
- Do not physically delete operational records by default.
- Store manual override reasons.
- Use correlation IDs to trace multi-step workflows.

## 13. Future Expansion Notes

Future modules can attach to this foundation through UUID foreign keys:

- Products can reference stores and file metadata.
- Orders can reference customers, customer addresses, stores, files, settings snapshots, and audit logs.
- Offline orders can reference customers without requiring user accounts.
- Marketplace integrations can reference customers and future external reference tables.
- Production can reference stores, staff, and uploaded file metadata.
- Delivery can reference stores, service areas, customer addresses, and pincodes.
- Payments can reference customers and future orders.
- Notifications can reference users, customers, staff, and stores.

The foundation intentionally avoids these future module tables in Sprint 2A.

