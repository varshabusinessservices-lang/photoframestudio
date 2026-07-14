# Hyperlocal Personalized Commerce Platform

Version: 2.0 Architecture Baseline  
Date: 2026-07-14  
Status: Baseline for approval before Sprint 1  
Architecture Style: Clean Architecture, Modular Monolith, Microservice-ready  
Database Strategy: Prisma ORM, MySQL in Phase 1, PostgreSQL in Phase 2  

This document supersedes the Version 1 architecture and becomes the baseline for all future development after approval.

No application code is included in this document.

## 1. Version 2 Architecture Position

The platform is a hyperlocal personalized commerce system for customized printed products. It starts with one production hub in Vidyadhar Nagar, Jaipur, and must scale to multiple stores, franchises, manual operations, automated operations, and future delivery fleet management.

The correct architecture remains a clean modular monolith, designed with strong domain boundaries so selected modules can later migrate to microservices without changing business behavior.

Core architecture decisions:

- One unified order lifecycle for online, offline, manual, and automated orders.
- Store-aware and franchise-ready data model from day one.
- All operational rules configurable from the admin panel.
- No hardcoded cutoff times, delivery modes, pricing logic, capacity rules, or production rules.
- Production, printing, packing, delivery, payments, sheets, and offline orders integrate into the same order lifecycle.
- Background jobs handle slow, external, or retryable workflows.
- All important business decisions are auditable.
- Every configurable rule should support global defaults, store overrides, product overrides, and order snapshots.

## 2. Core System Architecture

Applications:

- Customer Website and PWA using Next.js and TypeScript.
- Admin Web Panel using Next.js and TypeScript.
- Android Delivery Boy App.
- NestJS Backend API.
- Background Worker App.
- MySQL database in Phase 1, PostgreSQL database in Phase 2.
- Prisma ORM as the database abstraction layer.
- Cloudflare R2 storage.
- Razorpay payments.
- Google Maps API.
- Firebase notifications.

Backend architecture:

- Modular monolith.
- Clean Architecture.
- Domain modules with independent use cases.
- Shared database in Phase 1.
- Prisma-based repository adapters in the infrastructure layer.
- Database-agnostic application and domain layers.
- Strong module boundaries for future service extraction.
- Internal domain events for workflow orchestration.
- Queue-based workers for notifications, payment reconciliation, asset processing, sheet generation, and future automation.

Future microservice extraction candidates:

- Payment Service.
- Notification Service.
- Delivery Service.
- Asset Processing Service.
- Production Workflow Service.
- Reporting and Analytics Service.
- Rule Engine Service.

## 3. Clean Architecture Layers

Each backend module should follow the same layer pattern:

- Domain Layer: entities, value objects, domain rules, domain events.
- Application Layer: use cases, orchestration, command handlers, query handlers.
- Interface Layer: controllers, request DTOs, response DTOs, admin APIs, webhook handlers.
- Infrastructure Layer: repositories, external APIs, storage adapters, queue adapters, notification adapters.

Important dependency rule:

- Outer layers may depend on inner layers.
- Domain must not depend on controllers, databases, external APIs, queues, or frameworks.

## 4. Updated Domain Model

### 4.1 Domain Areas

Tenant and franchise domain:

- Tenant represents the business ownership boundary.
- Franchise represents a business expansion unit under the tenant.
- Store represents an operational production and delivery hub.
- Store service area controls where a store can serve customers.
- Store operating calendar controls open days, holidays, cutoff times, and capacity availability.

Identity and access domain:

- User represents staff, admin, delivery boy, or customer.
- Role is a reusable access template.
- Permission is the real source of authorization.
- User-store assignment controls store-level access.
- User-franchise assignment controls franchise-level access.

Catalog and customization domain:

- Product represents the sellable item.
- Product variant represents size, material, color, print type, or SKU-level selection.
- Product customization field defines upload, text, placement, color, quantity, and other personalization inputs.
- Product availability controls store-specific availability.
- Product delivery mode controls which delivery options are allowed for each product.

Printing and production domain:

- Print specification defines how a product variant should be produced.
- Order item print specification snapshot preserves the exact production requirements at purchase time.
- Machine represents available equipment such as Canon G570, mug press, T-shirt press, keychain setup, or partner lab.
- Production station represents a physical or operational step such as file review, printing, QC, packing, or dispatch.
- Production job is created per order item or grouped item batch.
- Quality check records pass, fail, reprint, or exception.
- Reprint request handles controlled rework without creating a duplicate order.

Order and payment domain:

- Order is the single commercial transaction.
- Order item is the customized product to produce.
- Order source identifies website, PWA, walk-in, phone, WhatsApp, Instagram, staff-created, or future marketplace.
- Cart exists before order creation.
- Payment records online, cash, UPI, card, partial, advance, balance, refund, and pending states.
- Payment webhook events are idempotent.

Delivery domain:

- Delivery mode defines express, same day, standard, scheduled, pickup, or future modes.
- Delivery rule determines eligibility and promised time.
- Delivery assignment connects an order to a delivery resource.
- Delivery resource can be owner, delivery boy, Rapido, Porter, partner, or future fleet.
- Delivery attempt records failed attempt, customer unavailable, address issue, or return.
- Proof of delivery records photo, OTP, signature, note, timestamp, and location where needed.

Business settings and rule domain:

- Business settings store global defaults.
- Store settings override global settings.
- Product settings override store settings when needed.
- Rule set stores versioned business rules.
- Rule evaluation result is stored on order or order item as a snapshot.
- Manual override records the user, reason, old value, new value, and timestamp.

Sheet and document domain:

- Print sheet is a production document generated from production jobs.
- Dispatch sheet is a delivery handover document generated from ready orders.
- Sheet items preserve the historical snapshot used by staff.
- Sheets support printable, downloadable, and QR-code workflows.

Audit and notification domain:

- Audit log records who changed what and why.
- Order status history records every lifecycle transition.
- Notification records outbound customer, staff, admin, and delivery messages.
- Notification templates are configurable by channel and store.

### 4.2 Domain Model Diagram

```mermaid
erDiagram
    TENANT ||--o{ FRANCHISE : owns
    TENANT ||--o{ STORE : operates
    FRANCHISE ||--o{ STORE : manages
    STORE ||--o{ STORE_SERVICE_AREA : covers
    STORE ||--o{ STORE_SETTING : configures
    STORE ||--o{ MACHINE : contains
    STORE ||--o{ PRODUCTION_STATION : contains
    STORE ||--o{ USER_STORE_ASSIGNMENT : assigns

    USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : grants
    ROLE ||--o{ ROLE_PERMISSION : includes
    PERMISSION ||--o{ ROLE_PERMISSION : allows
    USER ||--o{ USER_STORE_ASSIGNMENT : scoped_to

    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ PRODUCT_CUSTOMIZATION_FIELD : defines
    PRODUCT ||--o{ PRODUCT_DELIVERY_MODE : allows
    PRODUCT ||--o{ STORE_PRODUCT_AVAILABILITY : listed_in
    STORE ||--o{ STORE_PRODUCT_AVAILABILITY : offers
    PRODUCT_VARIANT ||--o{ PRINT_SPECIFICATION : uses

    CUSTOMER ||--o{ CUSTOMER_ADDRESS : owns
    CUSTOMER ||--o{ CART : creates
    CUSTOMER ||--o{ ORDER : places
    STORE ||--o{ ORDER : fulfills
    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o{ PAYMENT : paid_by
    ORDER ||--o{ ORDER_STATUS_HISTORY : tracks
    ORDER ||--o{ OFFLINE_ORDER_METADATA : may_have
    ORDER_ITEM ||--o{ ORDER_ITEM_ASSET : uses
    ORDER_ITEM ||--|| ORDER_ITEM_PRINT_SPEC_SNAPSHOT : freezes
    ORDER_ITEM ||--o{ PRODUCTION_JOB : produces

    PRODUCTION_JOB ||--o{ QUALITY_CHECK : verifies
    PRODUCTION_JOB ||--o{ REPRINT_REQUEST : may_create
    MACHINE ||--o{ MACHINE_CAPACITY : has
    PRODUCTION_STATION ||--o{ PRODUCTION_JOB : processes
    PRODUCTION_CAPACITY_SLOT ||--o{ PRODUCTION_JOB : reserves

    ORDER ||--o{ DELIVERY_ASSIGNMENT : assigned_to
    DELIVERY_RESOURCE ||--o{ DELIVERY_ASSIGNMENT : handles
    DELIVERY_ASSIGNMENT ||--o{ DELIVERY_ATTEMPT : records
    DELIVERY_ASSIGNMENT ||--o{ PROOF_OF_DELIVERY : completes

    RULE_SET ||--o{ DELIVERY_RULE : contains
    RULE_SET ||--o{ PRICING_RULE : contains
    RULE_SET ||--o{ PRODUCTION_RULE : contains
    RULE_EVALUATION_SNAPSHOT ||--o{ ORDER : explains

    PRINT_SHEET ||--o{ PRINT_SHEET_ITEM : contains
    DISPATCH_SHEET ||--o{ DISPATCH_SHEET_ITEM : contains
    PRODUCTION_JOB ||--o{ PRINT_SHEET_ITEM : appears_on
    DELIVERY_ASSIGNMENT ||--o{ DISPATCH_SHEET_ITEM : appears_on

    ORDER ||--o{ AUDIT_LOG : audited_by
    USER ||--o{ AUDIT_LOG : performs
    NOTIFICATION_TEMPLATE ||--o{ NOTIFICATION : creates
```

## 5. Updated Backend Modules

All modules must be configurable from the admin panel where they expose business behavior, rules, availability, staff operations, or store-specific setup.

### 5.1 Module List

Foundation modules:

- Auth Module.
- User Module.
- Role and Permission Module.
- Tenant and Franchise Module.
- Store Module.
- Business Settings Module.
- Audit Log Module.

Commerce modules:

- Product Catalog Module.
- Product Variant Module.
- Product Customization Module.
- Pricing Module.
- Cart Module.
- Order Module.
- Offline Order Module.
- Payment Module.
- Refund Module.

Asset and print modules:

- Upload and Asset Module.
- Print Specification Module.
- Production Workflow Module.
- Production Capacity Module.
- Machine and Station Module.
- Quality Check Module.
- Reprint Module.
- Print Sheet Module.

Delivery modules:

- Delivery Mode Module.
- Dynamic Delivery Rules Module.
- Delivery Assignment Module.
- Delivery Resource Module.
- Dispatch Sheet Module.
- Address and Maps Module.
- Delivery Tracking Module.

Communication and operations modules:

- Notification Module.
- Webhook Module.
- Reporting Module.
- Worker Orchestration Module.
- Rule Engine Module.
- Manual Override Module.

### 5.2 Updated Backend Module Diagram

```mermaid
flowchart TB
    subgraph Apps
        Customer[Customer Web and PWA]
        Admin[Admin Panel]
        DeliveryApp[Android Delivery App]
    end

    subgraph API[NestJS Modular Monolith API]
        Auth[Auth]
        Identity[Users, Roles, Permissions]
        Tenant[Tenant, Franchise, Store]
        Settings[Business and Store Settings]
        Catalog[Catalog, Variants, Customization]
        Pricing[Pricing Rules]
        Rules[Rule Engine]
        Cart[Cart]
        Orders[Unified Order Lifecycle]
        Offline[Offline Order Intake]
        Payments[Payments and Refunds]
        Assets[Uploads and Assets]
        PrintSpecs[Print Specifications]
        Capacity[Production Capacity]
        Production[Production Workflow]
        QC[Quality Check and Reprints]
        DeliveryRules[Dynamic Delivery Rules]
        Delivery[Delivery Assignments and Tracking]
        Sheets[Print and Dispatch Sheets]
        Notifications[Notifications]
        Audit[Audit Logs]
        Reports[Reports]
        Webhooks[Webhooks]
    end

    subgraph Workers[Background Workers]
        WorkerJobs[Queues, Retries, Scheduled Jobs]
        AssetJobs[Asset Processing]
        NotifyJobs[Notification Jobs]
        PaymentJobs[Payment Reconciliation]
        SheetJobs[Sheet Generation]
        RuleJobs[Capacity and Rule Recalculation]
    end

    subgraph Infra[Infrastructure]
        DB[(Prisma ORM<br/>MySQL Phase 1<br/>PostgreSQL Phase 2)]
        R2[(Cloudflare R2)]
        Razorpay[Razorpay]
        Maps[Google Maps API]
        Firebase[Firebase]
        Queue[(Redis or Queue Backend)]
    end

    Customer --> Auth
    Customer --> Catalog
    Customer --> Cart
    Customer --> Orders
    Customer --> Payments

    Admin --> Auth
    Admin --> Settings
    Admin --> Catalog
    Admin --> Orders
    Admin --> Production
    Admin --> Delivery
    Admin --> Sheets
    Admin --> Reports

    DeliveryApp --> Auth
    DeliveryApp --> Delivery

    Orders --> Offline
    Orders --> Payments
    Orders --> Production
    Orders --> Delivery
    Orders --> Audit
    Orders --> Notifications

    Catalog --> PrintSpecs
    Catalog --> Pricing
    Catalog --> DeliveryRules

    Production --> Capacity
    Production --> QC
    Production --> Sheets
    Delivery --> Sheets

    Rules --> Settings
    Rules --> Pricing
    Rules --> DeliveryRules
    Rules --> Capacity

    API --> DB
    Assets --> R2
    Payments --> Razorpay
    Delivery --> Maps
    Notifications --> Firebase
    API --> Queue
    Workers --> Queue
    Workers --> DB
    Workers --> R2
```

## 6. Updated Database Strategy

### 6.1 Database Principles

Use a relational database as the primary system of record, accessed through Prisma ORM.

Database provider roadmap:

- Phase 1 database provider: MySQL.
- Phase 2 database provider: PostgreSQL.
- Application and domain code should remain database-agnostic as much as possible.
- Migration from MySQL to PostgreSQL should require minimal application changes.

Version 2 database rules:

- Use a shared database for the modular monolith.
- Use Prisma ORM as the database abstraction layer.
- Keep Prisma Client usage inside infrastructure repositories, not inside domain entities or application use cases.
- Store-owned records must include `store_id`.
- Franchise-owned records should include `franchise_id` where applicable.
- Tenant-owned records should include `tenant_id`.
- Use UUIDs or collision-safe IDs internally.
- Use human-readable order numbers separately from internal IDs.
- Store all historical business decisions as snapshots.
- Avoid hardcoded enum-only behavior where admin configurability is required.
- Keep workflow statuses controlled by the backend, not the frontend.
- Every manual override must be auditable.
- Every external webhook must be idempotent.
- Add soft delete where operational history must be preserved.
- Do not write raw SQL when Prisma can achieve the same result.
- Avoid PostgreSQL-specific or MySQL-specific features unless an approved architecture decision explicitly allows them.
- Keep database-specific behavior out of frontend code, controllers, domain services, and application use cases.

### 6.2 Prisma ORM Strategy

Prisma is the required database abstraction layer for application persistence.

Prisma responsibilities:

- Schema modeling.
- Type-safe database access.
- Migration management.
- Transaction management.
- Query composition.
- Relationship loading.
- Database provider switching support.

Repository responsibilities:

- Hide Prisma Client from domain and application layers.
- Expose business-focused persistence methods.
- Keep provider-specific query limitations isolated.
- Convert database records into domain models or application read models.
- Centralize transaction boundaries for complex workflows.

Prisma usage rules:

- Use Prisma schema and migrations for database structure changes.
- Use Prisma transactions for multi-step business operations.
- Use Prisma relations instead of manual join SQL.
- Use Prisma filtering, sorting, pagination, and aggregation before considering raw queries.
- Raw SQL requires an architecture decision record, test coverage, and a documented migration impact.
- Avoid provider-specific Prisma features if they increase MySQL to PostgreSQL migration cost.

Provider-agnostic modeling rules:

- Prefer normalized relational tables for data that must be filtered, sorted, joined, reported, or indexed.
- Use JSON fields only for snapshots, metadata, or low-query operational details.
- Do not rely on PostgreSQL-only JSONB behavior during Phase 1.
- Avoid database array types; model lists as child tables.
- Avoid PostgreSQL Row Level Security in the core application path during Phase 1.
- Avoid provider-specific full-text search in the first release.
- Avoid provider-specific date functions in business logic.
- Store timestamps in UTC.
- Store money using decimal-safe types and explicit currency fields.
- Keep IDs globally unique to simplify multi-store, franchise, and future service extraction.
- Do not rely on database-specific case sensitivity or collation behavior for business-critical matching.

### 6.3 MySQL to PostgreSQL Migration Strategy

The database migration should be planned as an infrastructure and persistence-layer migration, not a domain rewrite.

Phase 1 with MySQL:

- Use Prisma with MySQL as the active provider.
- Build all modules against repository interfaces.
- Keep business rules in application/domain code and rule tables, not database-specific procedures.
- Keep reporting requirements simple and portable.
- Validate schema choices against PostgreSQL compatibility before production release.

Phase 2 with PostgreSQL:

- Switch Prisma provider to PostgreSQL.
- Generate and validate PostgreSQL-compatible migrations.
- Migrate data from MySQL to PostgreSQL using a controlled migration plan.
- Run repository-level compatibility tests.
- Run order, payment, production, delivery, and reporting regression tests.
- Keep API contracts unchanged.
- Keep admin and frontend behavior unchanged.

Migration checklist:

- Confirm all tables, columns, indexes, relationships, and constraints have PostgreSQL equivalents.
- Confirm decimal, timestamp, JSON, text, and enum-like fields migrate cleanly.
- Confirm order numbers, payment references, sheet snapshots, audit logs, and file references remain unchanged.
- Confirm Prisma queries behave the same under PostgreSQL.
- Confirm pagination, sorting, filtering, and uniqueness behavior.
- Confirm backup, rollback, and downtime plan.

Features to avoid until after PostgreSQL migration:

- PostgreSQL Row Level Security.
- PostgreSQL-specific indexes.
- PostgreSQL-specific JSONB querying.
- PostgreSQL-specific full-text search.
- Stored procedures for business logic.
- Raw SQL reporting queries where Prisma or reporting tables can work.

Features that may be introduced later with approval:

- Read replicas.
- Reporting database.
- Database partitioning.
- Advanced PostgreSQL indexes.
- External search service.
- Event outbox optimization.

### 6.4 Configuration Hierarchy

Settings and rules resolve in this order:

1. Global default.
2. Tenant setting.
3. Franchise setting.
4. Store setting.
5. Product setting.
6. Product variant setting.
7. Order-level snapshot.
8. Manual override with reason.

### 6.5 Updated Database Entity List

Tenant, franchise, and store:

- tenants
- franchises
- stores
- store_service_areas
- store_operating_hours
- store_holidays
- store_pickup_points
- store_settings
- business_settings

Identity and permissions:

- users
- customers
- roles
- permissions
- role_permissions
- user_roles
- user_store_assignments
- user_franchise_assignments
- user_sessions
- audit_logs

Catalog and customization:

- product_categories
- products
- product_variants
- product_customization_fields
- product_customization_options
- store_product_availability
- product_delivery_modes
- product_pricing
- product_variant_pricing
- pricing_rules
- tax_rules

Assets and uploads:

- assets
- asset_variants
- order_item_assets
- upload_policies
- asset_review_results

Print specifications and production:

- print_specifications
- order_item_print_spec_snapshots
- machines
- machine_capacities
- production_stations
- production_jobs
- production_job_items
- production_capacity_slots
- production_staff_assignments
- quality_checks
- reprint_requests
- wastage_records
- partner_lab_jobs

Orders and payments:

- carts
- cart_items
- orders
- order_items
- order_item_customizations
- order_status_history
- offline_order_metadata
- payments
- payment_events
- refunds
- invoices
- coupons
- discounts

Delivery:

- delivery_modes
- delivery_rules
- delivery_rule_sets
- delivery_slots
- delivery_assignments
- delivery_resources
- delivery_resource_availability
- delivery_attempts
- proof_of_delivery
- external_delivery_partners
- route_plans

Sheets and operational documents:

- print_sheets
- print_sheet_items
- dispatch_sheets
- dispatch_sheet_items
- sheet_templates
- sheet_generation_history

Notifications and webhooks:

- notification_templates
- notifications
- notification_preferences
- webhook_events
- webhook_processing_logs

Rules and automation:

- rule_sets
- rule_versions
- rule_conditions
- rule_actions
- rule_evaluation_snapshots
- manual_overrides
- automation_jobs
- scheduled_tasks

Reporting:

- report_definitions
- report_exports
- operational_metrics_snapshots

## 7. Updated Order Lifecycle

### 7.1 Lifecycle Principle

There must be one unified order lifecycle for every order source:

- Website.
- PWA.
- Walk-in.
- Phone.
- WhatsApp.
- Instagram.
- Staff-created.
- Future marketplace.

Offline order intake, production, printing, packing, dispatch, delivery, cancellation, return, and refund must attach to the same order record and status history.

Version 2 preserves familiar operational labels while separating master order state from module-level detail:

- Order status tracks the commercial and fulfillment lifecycle.
- Production job status tracks item-level printing and packing.
- Delivery assignment status tracks dispatch and delivery execution.
- Payment status tracks payment lifecycle separately.
- Admin screens may show a composed status such as Printing, Packing, or Waiting for Partner Lab without creating duplicate order workflows.

### 7.2 Updated Order Lifecycle Diagram

```mermaid
stateDiagram-v2
    [*] --> DraftCart
    DraftCart --> NewOrder: checkout or staff creates order

    NewOrder --> PaymentPending: online or partial payment required
    NewOrder --> Accepted: COD, offline, or staff accepted
    PaymentPending --> Accepted: payment captured or approved
    PaymentPending --> Cancelled: payment failed or timeout

    Accepted --> InFileReview: assets and customization review
    InFileReview --> OnHold: issue found
    OnHold --> InFileReview: issue resolved
    InFileReview --> InProduction: files approved

    InProduction --> PartiallyReady: some items completed
    PartiallyReady --> ReadyForDispatch: all required items packed
    InProduction --> ReadyForDispatch: all items completed

    ReadyForDispatch --> Assigned: delivery or pickup assigned
    Assigned --> OutForDelivery: handover completed
    OutForDelivery --> Delivered: proof completed
    OutForDelivery --> DeliveryFailed: failed attempt
    DeliveryFailed --> Assigned: retry scheduled
    DeliveryFailed --> Returned: return approved

    Delivered --> Returned: post-delivery return

    NewOrder --> Cancelled: customer or staff cancellation
    Accepted --> Cancelled: cancellation before production
    InFileReview --> Cancelled: cancellation before production
    InProduction --> Cancelled: authorized operational exception
    ReadyForDispatch --> Cancelled: authorized operational exception

    Cancelled --> RefundPending: paid order
    Returned --> RefundPending: refund eligible
    RefundPending --> Refunded: refund processed
    Refunded --> [*]
    Delivered --> [*]
    Cancelled --> [*]
```

### 7.3 Order Status Rules

Order status transitions must be controlled by backend use cases.

Each transition should validate:

- User permission.
- Store access.
- Current order state.
- Payment state where relevant.
- Production completion where relevant.
- Delivery assignment where relevant.
- Configured business rules.
- Manual override permission and reason if bypassing a rule.

## 8. Updated Production Workflow

### 8.1 Production Principles

Production is item-level, not only order-level.

An order may contain multiple personalized items, and each item may require a different machine, staff role, partner lab, or turnaround time.

Production must support:

- Manual file review.
- Automated file checks in future.
- Machine queues.
- Partner lab jobs.
- Staff assignments.
- Quality checks.
- Reprints.
- Wastage tracking.
- Packing.
- Print sheets.
- Capacity planning.

### 8.2 Updated Production Workflow Diagram

```mermaid
stateDiagram-v2
    [*] --> ProductionJobCreated
    ProductionJobCreated --> FileReviewQueue

    FileReviewQueue --> FileReviewInProgress
    FileReviewInProgress --> FileApproved: valid file
    FileReviewInProgress --> FileIssue: low quality, wrong size, missing data
    FileIssue --> WaitingForCustomerOrStaff: correction required
    WaitingForCustomerOrStaff --> FileReviewQueue: corrected
    FileApproved --> CapacityReserved

    CapacityReserved --> PrintQueue
    PrintQueue --> SentToPartnerLab: partner lab required
    SentToPartnerLab --> PartnerLabCompleted: lab confirms ready
    PartnerLabCompleted --> QualityCheckQueue

    PrintQueue --> Printing
    Printing --> QualityCheckQueue

    QualityCheckQueue --> QualityCheckInProgress
    QualityCheckInProgress --> ReprintRequired: failed QC
    ReprintRequired --> CapacityReserved: reprint approved
    QualityCheckInProgress --> ProductionComplete: passed QC

    ProductionComplete --> PackingQueue
    PackingQueue --> Packing
    Packing --> Packed
    Packed --> ReadyForDispatch
    ReadyForDispatch --> [*]
```

### 8.3 Production Capacity

Capacity should be configurable by:

- Store.
- Machine.
- Production station.
- Product type.
- Staff shift.
- Delivery mode.
- Date.
- Time slot.
- Partner lab availability.

Capacity should influence:

- Express availability.
- Same-day availability.
- Scheduled delivery slots.
- Estimated production completion.
- Staff workload warnings.
- Dispatch planning.

Manual overrides are allowed only with:

- Permission.
- Reason.
- Audit log.
- Capacity exception record.

### 8.4 Print Specifications

Each product variant should define:

- Print method.
- Machine type.
- Print size.
- Material type.
- DPI or image quality requirement.
- Supported file types.
- Minimum image resolution.
- Bleed and crop rules.
- Color handling guidance.
- Finishing requirement.
- Partner lab requirement.
- Estimated production time.
- Reprint rules.

Order items must store a snapshot of the print specification used at order time.

Examples:

- Canon G570 A4 print.
- Partner lab 24x36 print with 30-minute turnaround.
- Mug printing.
- T-shirt printing.
- Keychain printing.

## 9. Updated Delivery Workflow

### 9.1 Delivery Principles

Delivery must support Phase 1 manual operations and Phase 2 owned fleet without changing the order lifecycle.

Supported delivery resources:

- Business owner.
- Delivery boy.
- Rapido.
- Porter.
- Partner delivery.
- Future own fleet.
- Customer pickup.

Supported modes:

- Express.
- Same Day.
- Standard.
- Scheduled.
- Pickup.

Delivery eligibility must come from dynamic rules.

### 9.2 Updated Delivery Workflow Diagram

```mermaid
stateDiagram-v2
    [*] --> ReadyForDispatch
    ReadyForDispatch --> DispatchPlanning

    DispatchPlanning --> PickupReady: pickup selected
    PickupReady --> PickedUp: customer pickup completed
    PickedUp --> Delivered

    DispatchPlanning --> DeliveryEligible: delivery rules pass
    DispatchPlanning --> DeliveryBlocked: rule, address, payment, or capacity issue
    DeliveryBlocked --> DispatchPlanning: issue resolved or override approved

    DeliveryEligible --> AssignedToOwner
    DeliveryEligible --> AssignedToDeliveryBoy
    DeliveryEligible --> AssignedToRapido
    DeliveryEligible --> AssignedToPorter
    DeliveryEligible --> AssignedToFleet

    AssignedToOwner --> HandoverCompleted
    AssignedToDeliveryBoy --> HandoverCompleted
    AssignedToRapido --> HandoverCompleted
    AssignedToPorter --> HandoverCompleted
    AssignedToFleet --> HandoverCompleted

    HandoverCompleted --> OutForDelivery
    OutForDelivery --> Delivered: proof of delivery accepted
    OutForDelivery --> FailedAttempt: customer unavailable or address issue
    FailedAttempt --> RetryScheduled
    RetryScheduled --> DispatchPlanning
    FailedAttempt --> Returned

    Delivered --> [*]
    Returned --> [*]
```

### 9.3 Dynamic Delivery Rules

Delivery rules must be configurable by:

- Store.
- Product.
- Product category.
- Product variant.
- Delivery mode.
- Order source.
- Order time.
- Cutoff time.
- Production capacity.
- Delivery capacity.
- Service area.
- Distance.
- Day of week.
- Holiday.
- Partner dependency.
- Payment status.
- Order value.
- Customer type.
- Manual override.

The 2 PM same-day rule is a default business setting, not a hardcoded condition.

Example rule behavior:

- Orders before configured same-day cutoff may qualify for same-day delivery.
- Orders after cutoff move to next available day.
- Products with longer production time can disable same-day.
- Capacity exhaustion can disable express and same-day.
- Store manager can override with reason if permitted.

## 10. Print Sheets and Dispatch Sheets

### 10.1 Print Sheets

Print sheets are operational documents generated from production jobs.

Types:

- Daily print queue sheet.
- Machine-wise print sheet.
- Product-wise print sheet.
- Order-wise job sheet.
- Partner lab sheet.
- Reprint sheet.

Each print sheet should include:

- Order number.
- Item number.
- Product name.
- Variant.
- Print size.
- Material.
- Quantity.
- Customer notes.
- File thumbnail.
- File link or QR code.
- Machine or station.
- Delivery priority.
- Due time.
- QC checkbox.
- Staff name or signature area.

Print sheets must be saved as historical snapshots when printed or exported.

### 10.2 Dispatch Sheets

Dispatch sheets are operational documents generated from ready orders or delivery assignments.

Types:

- Ready-for-dispatch sheet.
- Delivery boy assignment sheet.
- Route-wise dispatch sheet.
- Pickup orders sheet.
- Porter handover sheet.
- Rapido handover sheet.
- Future fleet sheet.

Each dispatch sheet should include:

- Order number.
- Customer name.
- Phone number.
- Address.
- Map link or coordinates.
- Delivery mode.
- Payment status.
- Amount to collect if any.
- Package count.
- Assigned delivery resource.
- Dispatch time.
- Delivery notes.
- Proof of handover.
- Proof of delivery status.

Dispatch sheets must be saved as historical snapshots when printed or exported.

## 11. Updated Admin Module Map

Every configurable module must be manageable from the admin panel with permission controls.

### 11.1 Admin Module Diagram

```mermaid
flowchart TB
    AdminPanel[Admin Panel]

    AdminPanel --> Dashboard[Role-based Dashboards]
    AdminPanel --> StoreOps[Store and Franchise Management]
    AdminPanel --> Identity[Users, Roles, Permissions]
    AdminPanel --> Catalog[Catalog and Customization]
    AdminPanel --> PrintConfig[Print Specifications]
    AdminPanel --> Rules[Business Rules and Settings]
    AdminPanel --> Orders[Unified Orders]
    AdminPanel --> OfflineOrders[Offline Order Creation]
    AdminPanel --> Production[Production Queue]
    AdminPanel --> Capacity[Capacity Planning]
    AdminPanel --> QC[Quality Check and Reprints]
    AdminPanel --> Packing[Packing Queue]
    AdminPanel --> Delivery[Delivery Dispatch]
    AdminPanel --> Sheets[Print and Dispatch Sheets]
    AdminPanel --> Payments[Payments and Refunds]
    AdminPanel --> Notifications[Notification Templates]
    AdminPanel --> Reports[Reports and Exports]
    AdminPanel --> Audit[Audit Logs]

    Rules --> DeliveryRules[Delivery Rules]
    Rules --> PricingRules[Pricing Rules]
    Rules --> ProductionRules[Production Rules]
    Rules --> StoreSettings[Store Settings]
    Rules --> GlobalSettings[Global Settings]
```

### 11.2 Role Access Map

Super Admin:

- All stores.
- All franchises.
- All settings.
- All users and roles.
- All reports.
- All overrides.

Franchise Admin:

- Assigned franchise.
- Franchise stores.
- Franchise reports.
- Store manager management.
- Franchise-level settings where allowed.

Store Manager:

- Assigned store.
- Orders.
- Offline orders.
- Catalog availability.
- Staff assignment.
- Delivery assignment.
- Store settings.
- Capacity overrides if permitted.

Printing Staff:

- File review queue.
- Print queue.
- Print sheets.
- Machine status.
- QC submission if permitted.

Packing Staff:

- Packing queue.
- Packed status.
- Package count.
- Packing notes.

Delivery Manager:

- Ready-for-dispatch orders.
- Dispatch sheets.
- Delivery assignment.
- Delivery resources.
- Failed delivery handling.

Delivery Boy:

- Assigned deliveries.
- Route and address.
- Status updates.
- Proof of delivery.

Customer Support:

- Customer profile.
- Order lookup.
- Order notes.
- Issue escalation.
- Limited cancellation or refund requests if permitted.

## 12. Updated Folder Structure

The Version 1 monorepo structure remains valid. Version 2 adds clearer boundaries for rule contracts, documentation, operational modules, and database abstraction.

Recommended structure:

```text
apps/
  customer-web/
  admin-web/
  api/
  worker/
  delivery-android/

packages/
  ui/
  types/
  contracts/
  validators/
  permissions/
  persistence/
  config/
  domain-events/
  workflow-contracts/
  rule-contracts/
  test-utils/

docs/
  architecture/
    v1/
    v2/
  domain/
  modules/
  operations/
  decisions/
  api/
  database/
  runbooks/

infra/
  environments/
  database/
    mysql-phase-1/
    postgresql-phase-2/
    migration-runbooks/
  storage/
  ci-cd/
  monitoring/

tools/
  scripts/
  generators/
```

Persistence package responsibilities:

- Own Prisma schema and generated Prisma Client boundary.
- Expose repository implementations used by API and worker apps.
- Keep provider-specific constraints isolated from domain modules.
- Store migration runbooks and compatibility notes.
- Support MySQL in Phase 1 and PostgreSQL in Phase 2 with minimal application changes.

Backend module structure should remain domain-first:

```text
apps/api/src/modules/
  auth/
  users/
  roles-permissions/
  tenants/
  franchises/
  stores/
  business-settings/
  catalog/
  customization/
  pricing/
  orders/
  offline-orders/
  payments/
  uploads-assets/
  print-specifications/
  production/
  production-capacity/
  machines-stations/
  quality-checks/
  reprints/
  delivery-rules/
  delivery/
  print-sheets/
  dispatch-sheets/
  notifications/
  webhooks/
  reports/
  audit-logs/
  rule-engine/
  manual-overrides/
```

## 13. Updated Environment Variable Strategy

Environment variables should be grouped by responsibility and validated at startup.

Required groups:

- App identity.
- Public URLs.
- Database provider and connection.
- Queue.
- Authentication.
- Cloudflare R2.
- Razorpay.
- Google Maps.
- Firebase.
- CORS and security.
- Rate limits.
- Observability.
- Feature flags.
- Admin defaults.

Rules:

- No secrets in frontend public variables.
- All public frontend variables must use explicit public prefixes.
- Store business configuration in the database, not environment variables.
- Environment variables configure infrastructure, not business rules.
- Database provider configuration must be isolated to infrastructure and Prisma configuration.
- Application behavior must not branch on whether the active provider is MySQL or PostgreSQL.

## 14. Updated Development Roadmap

### Phase 0: Version 2 Approval and Product Decisions

Goal: freeze architecture before Sprint 1.

Deliverables:

- Approve Version 2 architecture.
- Approve domain model.
- Approve order lifecycle.
- Approve production workflow.
- Approve delivery workflow.
- Approve role and permission matrix.
- Approve first-store operating assumptions.
- Approve Prisma ORM as the persistence abstraction.
- Approve MySQL as Phase 1 database provider.
- Approve PostgreSQL as Phase 2 database provider.
- Approve provider-agnostic database design rules.

### Phase 1: Foundation and One-Store MVP

Goal: launch a reliable single-store system without blocking multi-store future.

Scope:

- Monorepo foundation.
- Prisma persistence package.
- MySQL database provider for Phase 1.
- Repository interfaces and Prisma repository adapters.
- Auth.
- Users, roles, permissions.
- Store model.
- Business settings.
- Catalog.
- Product variants.
- Customization fields.
- Uploads and Cloudflare R2.
- Cart.
- Unified order creation.
- Razorpay payment.
- Basic order admin.
- Offline order creation.
- Audit logs.

Success criteria:

- Online and offline orders use the same lifecycle.
- Store ID exists on operational records.
- Role-based admin access works.
- Business settings are database-driven.
- Prisma Client usage is isolated to persistence infrastructure.
- Application and domain layers do not depend on MySQL-specific behavior.

### Phase 2: Production Operations

Goal: move to PostgreSQL as the active database provider and run real printing and packing operations.

Scope:

- MySQL to PostgreSQL migration through Prisma.
- PostgreSQL migration validation and data reconciliation.
- Repository compatibility regression tests.
- Print specifications.
- Order item print specification snapshots.
- Production jobs.
- File review queue.
- Machine and station setup.
- Production capacity.
- Print queue.
- Quality checks.
- Reprint requests.
- Packing queue.
- Print sheets.
- Partner lab workflow for 24x36 prints.

Success criteria:

- PostgreSQL is the active Phase 2 database provider.
- Application code remains unchanged outside approved persistence, configuration, and migration areas.
- Staff can process production jobs by role.
- Print sheets can be generated and preserved.
- Capacity affects delivery promise availability.
- QC and reprints do not create duplicate order workflows.

### Phase 3: Delivery and Dispatch

Goal: support manual delivery, external partners, and delivery boys.

Scope:

- Delivery modes.
- Dynamic delivery rules.
- Service areas.
- Delivery slots.
- Delivery assignments.
- Dispatch sheets.
- Delivery boy app minimum workflow.
- Proof of delivery.
- Failed delivery handling.
- Pickup workflow.

Success criteria:

- Same-day cutoff is configurable.
- Product-specific delivery modes work.
- Manual and external delivery resources work.
- Dispatch sheets support daily operations.

### Phase 4: Production Hardening

Goal: prepare for daily commercial reliability.

Scope:

- Webhook idempotency.
- Refund workflow.
- Invoice workflow.
- Notification templates.
- Retry queues.
- Rate limiting.
- Error monitoring.
- Backup and restore process.
- Operational reports.
- Staff performance reports.
- Payment reconciliation.

Success criteria:

- Failed payments and duplicate webhooks are safe.
- Production and delivery exceptions are auditable.
- Store owner can monitor daily operations.

### Phase 5: Multi-Store and Franchise Readiness

Goal: add stores without architecture change.

Scope:

- Franchise module.
- Store onboarding.
- Store-specific catalog availability.
- Store-specific pricing.
- Store-specific business settings.
- Store-level delivery rules.
- Store service areas.
- Store-specific staff assignment.
- Multi-store reports.

Success criteria:

- A new store can be added through admin configuration.
- Staff see only assigned stores.
- Orders route to the correct store.
- Franchise roles are isolated.

### Phase 6: Automation and Microservice Readiness

Goal: automate selected operations and prepare extraction if scale requires it.

Scope:

- Automated capacity recalculation.
- Automated delivery eligibility.
- Automated dispatch suggestions.
- Advanced route planning.
- Read replicas or reporting database.
- Event outbox pattern.
- Service extraction planning.

Success criteria:

- High-volume modules have clear boundaries.
- Internal events are reliable.
- Microservice migration is possible without rewriting core business logic.

## 15. Operational Risks and Controls

Risk: Uploaded images may be too low quality for printing.  
Control: file review, minimum resolution rules, customer/staff correction loop, QC.

Risk: Same-day delivery promise may fail under production load.  
Control: capacity-aware delivery rules and cutoff configuration.

Risk: Store data leakage in multi-store or franchise mode.  
Control: tenant, franchise, and store scoping in permissions and queries.

Risk: Staff may bypass production steps manually.  
Control: manual override module with reason and audit log.

Risk: Payment webhooks may duplicate or arrive out of order.  
Control: idempotent webhook processing and payment event logs.

Risk: Partner lab dependency affects delivery promise.  
Control: partner lab jobs, configurable turnaround time, capacity rules.

Risk: Business rules become hardcoded over time.  
Control: rule engine, business settings, admin configuration, architecture review.

Risk: Database provider-specific behavior leaks into business logic.  
Control: Prisma repository boundary, provider-agnostic modeling rules, compatibility tests, and raw SQL approval policy.

## 16. Version 1 to Version 2 Architecture Change Log

### Added in Version 2

- Production Workflow Module.
- Offline Order Module.
- Print Specification Module.
- Dynamic Delivery Rules Module.
- Business Settings Module.
- Production Capacity Module.
- Print Sheet Module.
- Dispatch Sheet Module.
- Machine and Station Module.
- Quality Check Module.
- Reprint Module.
- Manual Override Module.
- Tenant and Franchise readiness.
- Rule Engine Module.
- Rule evaluation snapshots.
- Store/franchise/global configuration hierarchy.
- Prisma ORM as the required persistence abstraction.
- MySQL as Phase 1 database provider.
- PostgreSQL as Phase 2 database provider.
- Provider-agnostic repository boundary.
- MySQL to PostgreSQL migration strategy.

### Changed from Version 1

- Order lifecycle is now the single unified master workflow for online and offline orders.
- Printing and packing are now production sub-workflows attached to order items.
- Delivery is now a dedicated workflow attached to the order lifecycle.
- Delivery rules are configurable instead of hardcoded.
- The 2 PM same-day rule is now a configurable business setting.
- Product delivery modes are configurable per product, product variant, store, and rule set.
- Print specifications are stored and snapshotted per order item.
- Capacity now affects delivery promise availability.
- Print and dispatch sheets are treated as saved operational snapshots.
- Store, franchise, and tenant boundaries are explicit.
- Manual operations and future automation use the same modules.
- Database strategy changed from PostgreSQL-first to Prisma-first with MySQL in Phase 1 and PostgreSQL in Phase 2.
- Database-specific implementation details are now isolated in persistence infrastructure.

### Removed from Version 1 Assumptions

- No separate workflow for offline orders.
- No hardcoded same-day cutoff.
- No hardcoded delivery mode availability.
- No order-only production tracking.
- No store-specific operational behavior in frontend code.
- No direct PostgreSQL-first assumption for Phase 1.
- No raw SQL by default when Prisma can support the required behavior.

### Baseline Decision for Future Development

Version 2 is the baseline for Sprint 1 planning.

Sprint 1 should not begin until the following are approved:

- Domain model.
- Order lifecycle.
- Production workflow.
- Delivery workflow.
- Admin module map.
- Role and permission strategy.
- Database entity direction.
- Development roadmap.
