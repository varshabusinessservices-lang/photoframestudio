# Sprint 2A Completion Report

Project: Hyperlocal Personalized Commerce Platform  
Architecture baseline: Version 2  
Sprint: Sprint 2A - Core Database Foundation  
Date: 2026-07-14  
Status: Complete, awaiting Sprint 2A approval  

No Sprint 2B work has been started.

## 1. Database Module Overview

Sprint 2A added the core database foundation only:

- Users.
- Roles.
- Permissions.
- Role Permissions.
- User Roles.
- Staff.
- Customers.
- Customer Addresses.
- Stores.
- Store Users.
- Business Settings.
- Store Settings.
- Feature Flags.
- Audit Logs.
- File Upload Metadata.
- Countries.
- States.
- Cities.
- Service Areas.
- Pincodes.
- Service Area Pincodes as a normalized join table.

No business logic, controllers, services, APIs, UI, products, orders, inventory, production, payments, coupons, delivery, notifications, marketing, or CRM were added.

## 2. Complete Prisma Schema

Complete schema file:

```text
packages/persistence/prisma/schema.prisma
```

The schema includes:

- MySQL datasource.
- Prisma ORM models.
- UUID primary keys.
- Soft-delete fields.
- Audit actor fields.
- Enums.
- Relations.
- Indexes.
- Unique constraints.

## 3. ER Diagram

The ER diagram is included in:

```text
docs/database/core-database-foundation.md
```

High-level relationship map:

```mermaid
flowchart TB
    Users[Users] --> Staff[Staff]
    Users --> Customers[Customers]
    Users --> UserRoles[User Roles]
    Roles[Roles] --> UserRoles
    Roles --> RolePermissions[Role Permissions]
    Permissions[Permissions] --> RolePermissions

    Stores[Stores] --> StoreUsers[Store Users]
    Users --> StoreUsers
    Stores --> StoreSettings[Store Settings]
    BusinessSettings[Business Settings] --> StoreSettings
    Stores --> FeatureFlags[Feature Flags]

    Customers --> CustomerAddresses[Customer Addresses]
    Countries[Countries] --> States[States]
    States --> Cities[Cities]
    Cities --> Pincodes[Pincodes]
    CustomerAddresses --> Countries
    CustomerAddresses --> States
    CustomerAddresses --> Cities
    CustomerAddresses --> Pincodes

    Stores --> ServiceAreas[Service Areas]
    ServiceAreas --> ServiceAreaPincodes[Service Area Pincodes]
    Pincodes --> ServiceAreaPincodes

    Stores --> FileUploadMetadata[File Upload Metadata]
    Customers --> FileUploadMetadata
    Users --> FileUploadMetadata

    Stores --> AuditLogs[Audit Logs]
    Users --> AuditLogs
```

## 4. Explanation of Every Table

Detailed table purpose and entity relationship explanation:

```text
docs/database/core-database-foundation.md
```

Summary:

- `users`: base identity.
- `roles`: global/store-scoped role definitions.
- `permissions`: atomic access permissions.
- `role_permissions`: role-permission join.
- `user_roles`: user-role join with global/store scope.
- `staff`: staff profile.
- `customers`: customer profile for online, offline, and future marketplace sources.
- `customer_addresses`: multiple customer addresses.
- `stores`: operational store/hub/franchise-ready unit.
- `store_users`: user-store assignment.
- `business_settings`: global settings.
- `store_settings`: store-specific setting overrides.
- `feature_flags`: global/store-scoped feature controls.
- `audit_logs`: audit trail.
- `file_upload_metadata`: metadata for files stored outside the database.
- `countries`: country reference data.
- `states`: state reference data.
- `cities`: city reference data.
- `service_areas`: store service areas.
- `pincodes`: postal code reference data.
- `service_area_pincodes`: service area to pincode join.

## 5. Future Expansion Notes

This foundation is ready for:

- Single store.
- Multi-store.
- Future franchise module.
- Manual operations.
- Online orders.
- Offline orders.
- Future marketplace integrations.

Deferred to future sprints:

- Products.
- Orders.
- Inventory.
- Production.
- Payments.
- Coupons.
- Delivery.
- Notifications.
- Marketing.
- CRM.

## 6. Validation Results

Static validation completed:

- Confirmed Prisma datasource remains MySQL.
- Confirmed UUID default usage for primary keys.
- Confirmed no `autoincrement()` usage.
- Confirmed all approved core entities are present.
- Confirmed no forbidden Sprint 2A modules were added.
- Confirmed every model has soft-delete and audit timestamp/user columns.
- Confirmed documentation was generated.

Runtime Prisma validation was not run in this environment because Sprint 1 validation already identified the local machine has Node `20.16.0`, while the project requires Node `>=22.13.0`.

Recommended command after switching to Node `22.13.0` or newer:

```bash
pnpm db:validate
pnpm db:format
pnpm db:generate
```

## 7. Files Changed

Updated:

```text
packages/persistence/prisma/schema.prisma
```

Added:

```text
docs/database/core-database-foundation.md
outputs/sprint-2a-completion-report.md
```

## 8. Completion Statement

Sprint 2A Core Database Foundation is complete within the approved scope.

No Sprint 2B work has been started.

