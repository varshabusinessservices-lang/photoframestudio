# Sprint 2B.8 Production Workflow Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.8 approval  

This document covers only the Production Workflow Foundation. It does not introduce controllers, services, APIs, repositories, DTOs, UI, business logic, automation logic, dispatch logic, payment logic, inventory logic, or delivery logic.

## 1. Database Overview

Sprint 2B.8 extends the approved order foundation with normalized production workflow tables. The new model keeps production separate from order status while remaining connected to orders and order items.

New modules:

- Production stations.
- Production jobs.
- Production job items.
- Production assignments.
- Production timelines.
- Quality checks.
- Reprint requests.
- Packing jobs.
- Packing items.
- Production notes.
- Partner production jobs.
- Partner production tracking.

Supported capabilities:

- Single store.
- Multi-store.
- Franchise stores.
- Multiple production stations.
- Multiple machines.
- Multiple staff users.
- Parallel production by order item.
- Internal production.
- Partner lab production.
- Manual operations.
- Future automated operations.
- Future print and dispatch sheet generation.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every new table.
- Audit actor fields on every new table.
- Snake_case database table and column names.
- PascalCase Prisma models.
- No hardcoded station workflow.
- Production jobs link to existing `orders`.
- Production job items link to existing `order_items`.
- Production timeline is production-specific and does not duplicate `order_timelines`.
- Packing is production-linked and order-linked, ready for future delivery handoff.
- Partner lab work is tracked separately without replacing internal production.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `ProductionJobStatus`
- `ProductionPriority`
- `ProductionStationType`
- `QualityCheckStatus`
- `PackingStatus`
- `PartnerJobStatus`

New models:

- `ProductionStation`
- `ProductionJob`
- `ProductionJobItem`
- `ProductionAssignment`
- `ProductionTimeline`
- `QualityCheck`
- `ReprintRequest`
- `PackingJob`
- `PackingItem`
- `ProductionNote`
- `PartnerProductionJob`
- `PartnerProductionTracking`

New relation hooks were added to existing models:

- `User`
- `Store`
- `FileUploadMetadata`
- `Machine`
- `Order`
- `OrderItem`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ PRODUCTION_STATIONS : "created/updated/deleted"
    USERS ||--o{ PRODUCTION_JOBS : "assigned/created/updated/deleted"
    USERS ||--o{ PRODUCTION_JOB_ITEMS : "created/updated/deleted"
    USERS ||--o{ PRODUCTION_ASSIGNMENTS : "staff/created/updated/deleted"
    USERS ||--o{ PRODUCTION_TIMELINES : "actor/created/updated/deleted"
    USERS ||--o{ QUALITY_CHECKS : "inspector/created/updated/deleted"
    USERS ||--o{ REPRINT_REQUESTS : "requested/approved/created/updated/deleted"
    USERS ||--o{ PACKING_JOBS : "packed/created/updated/deleted"
    USERS ||--o{ PACKING_ITEMS : "created/updated/deleted"
    USERS ||--o{ PRODUCTION_NOTES : "author/created/updated/deleted"
    USERS ||--o{ PARTNER_PRODUCTION_JOBS : "created/updated/deleted"
    USERS ||--o{ PARTNER_PRODUCTION_TRACKINGS : "created/updated/deleted"

    STORES ||--o{ PRODUCTION_STATIONS : "configured stations"
    STORES ||--o{ PRODUCTION_JOBS : "production jobs"
    STORES ||--o{ PACKING_JOBS : "packing jobs"
    STORES ||--o{ PARTNER_PRODUCTION_JOBS : "partner jobs"

    ORDERS ||--o{ PRODUCTION_JOBS : "production work"
    ORDERS ||--o{ PACKING_JOBS : "packing work"
    ORDERS ||--o{ PARTNER_PRODUCTION_JOBS : "partner work"

    ORDER_ITEMS ||--o{ PRODUCTION_JOB_ITEMS : "item production"
    ORDER_ITEMS ||--o{ PACKING_ITEMS : "packed items"

    MACHINES ||--o{ PRODUCTION_JOBS : "assigned machine"
    MACHINES ||--o{ PRODUCTION_ASSIGNMENTS : "assignment history"

    FILE_UPLOAD_METADATA ||--o{ QUALITY_CHECKS : "qc image"

    PRODUCTION_STATIONS ||--o{ PRODUCTION_JOBS : "current station"
    PRODUCTION_STATIONS ||--o{ PRODUCTION_ASSIGNMENTS : "station assignment"

    PRODUCTION_JOBS ||--o{ PRODUCTION_JOB_ITEMS : "contains"
    PRODUCTION_JOBS ||--o{ PRODUCTION_ASSIGNMENTS : "assignment history"
    PRODUCTION_JOBS ||--o{ PRODUCTION_TIMELINES : "events"
    PRODUCTION_JOBS ||--o{ QUALITY_CHECKS : "quality checks"
    PRODUCTION_JOBS ||--o{ REPRINT_REQUESTS : "reprint requests"
    PRODUCTION_JOBS ||--o{ PACKING_JOBS : "packing"
    PRODUCTION_JOBS ||--o{ PRODUCTION_NOTES : "internal notes"
    PRODUCTION_JOBS ||--o{ PARTNER_PRODUCTION_JOBS : "external lab work"

    PRODUCTION_JOB_ITEMS ||--o{ PRODUCTION_TIMELINES : "item events"
    PRODUCTION_JOB_ITEMS ||--o{ QUALITY_CHECKS : "item qc"
    PRODUCTION_JOB_ITEMS ||--o{ REPRINT_REQUESTS : "item reprints"
    PRODUCTION_JOB_ITEMS ||--o{ PACKING_ITEMS : "packed item"
    PRODUCTION_JOB_ITEMS ||--o{ PRODUCTION_NOTES : "item notes"

    REPRINT_REQUESTS }o--o| PRODUCTION_JOBS : "replacement job"

    PACKING_JOBS ||--o{ PACKING_ITEMS : "contains"

    PARTNER_PRODUCTION_JOBS ||--o{ PARTNER_PRODUCTION_TRACKINGS : "tracking events"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `production_stations` | Configurable station master for File Review, Print Queue, Printing, Quality Check, Packing, Dispatch Ready, and custom store or franchise stations. |
| `production_jobs` | Production header record linked to one store, one order, one current station, optional assigned staff user, optional assigned machine, priority, current status, due time, estimated completion time, and partner requirement flag. |
| `production_job_items` | Item-level production work linked to `order_items`, allowing every order item to move independently through production, QC, reprint, and packing. |
| `production_assignments` | Assignment history for a production job, including station, staff user, machine, assignment time, release time, assignment type, and notes. |
| `production_timelines` | Unlimited production event log for job-level and item-level events such as Job Created, Assigned, File Approved, Printing Started, QC Passed, Partner Sent, Partner Received, and Ready for Dispatch. |
| `quality_checks` | Quality check records with inspector, result, remarks, optional image file reference, failure reason, approval time, and metadata. |
| `reprint_requests` | Reprint workflow records with reason, requester, approver, reprint count, approval time, status, and optional replacement production job reference. |
| `packing_jobs` | Packing header connected to store, production job, order, packed by user, package count, package weight, package dimensions, notes, and packed time. |
| `packing_items` | Packing item rows connected to order items and optional production job items. Supports partial and item-level packing without forcing the entire order to move together. |
| `production_notes` | Internal production notes for staff and admin use only. Notes can be job-level or item-level and can be pinned. |
| `partner_production_jobs` | External lab production work connected to store, production job, optional order, partner name, partner reference number, current partner status, sent time, received time, and expected return time. |
| `partner_production_trackings` | Partner lab tracking events for status updates, timestamps, remarks, and external references. |

## 5. Relationship Explanation

Production station setup:

- A production station can be global, store scoped, or franchise scoped through `scope` and `scope_key`.
- A station can optionally belong to one store.
- Station type is a broad category only; actual station records are configurable data.
- Production jobs reference their current station.
- Assignments can also reference the station active during that assignment.

Production job setup:

- A production job belongs to one store.
- A production job belongs to one order.
- A production job has one current production station.
- A production job can optionally have a current assigned staff user.
- A production job can optionally have a current assigned machine.
- A production job can contain one or many production job items.
- Job priority and status are stored as workflow data, with no transition logic in the schema.

Production job item setup:

- A production job item belongs to one production job.
- A production job item belongs to one order item.
- An order item can participate in different production jobs over time, such as original production and replacement reprint jobs.
- Item-level timelines, QC records, reprint requests, packing rows, and notes avoid forcing the whole order to move together.

Assignment setup:

- A production assignment belongs to one production job.
- It may reference a station, staff user, and machine.
- Assignment and release timestamps preserve manual work allocation history.
- Assignment metadata can later support automation source, queue reason, or scheduling references.

Timeline setup:

- A production timeline belongs to one production job.
- It can optionally belong to one production job item.
- It can optionally reference an actor user.
- Generic `reference_type` and `reference_id` fields support future automation, print sheets, dispatch sheets, partner lab references, and integration events.

Quality check setup:

- A quality check belongs to one production job.
- It can optionally belong to one production job item.
- It can optionally reference an inspector user.
- It can optionally reference a file upload metadata row for QC images or proof files.
- Result values support pending, passed, failed, recheck, and waived outcomes.

Reprint setup:

- A reprint request belongs to one production job.
- It can optionally belong to one production job item.
- It can track requester, approver, reprint count, status, and approval time.
- It can optionally reference a replacement production job.

Packing setup:

- A packing job belongs to one store, one production job, and one order.
- Packing items belong to packing jobs and order items.
- Packing items can optionally link back to production job items.
- Packing can complete per job or per item before future delivery handoff.

Partner production setup:

- A partner production job belongs to one store and one production job.
- It can optionally link to the order for reporting and lookup.
- Partner tracking records are separate events under the partner job.
- Internal production and partner production can coexist for mixed orders.

## 6. Index Strategy

Production lookup indexes:

- `production_jobs.store_id`
- `production_jobs.production_station_id`
- `production_jobs.order_id`
- `production_jobs.assigned_staff_user_id`
- `production_jobs.assigned_machine_id`
- `production_jobs.status`
- `production_jobs.priority`
- `production_jobs.due_at`
- `production_jobs.estimated_completion_at`

Item workflow indexes:

- `production_job_items.production_job_id`
- `production_job_items.order_item_id`
- `production_job_items.item_status`
- `production_job_items.due_at`

Assignment indexes:

- `production_assignments.production_job_id`
- `production_assignments.production_station_id`
- `production_assignments.assigned_staff_user_id`
- `production_assignments.assigned_machine_id`
- `production_assignments.assigned_at`
- `production_assignments.released_at`

Timeline indexes:

- `production_timelines.production_job_id`
- `production_timelines.production_job_item_id`
- `production_timelines.actor_user_id`
- `production_timelines.event_key`
- `production_timelines.event_at`
- `production_timelines.reference_type, reference_id`

QC, reprint, and packing indexes:

- `quality_checks.production_job_id`
- `quality_checks.production_job_item_id`
- `quality_checks.inspector_user_id`
- `quality_checks.result`
- `reprint_requests.production_job_id`
- `reprint_requests.production_job_item_id`
- `reprint_requests.status`
- `packing_jobs.store_id`
- `packing_jobs.production_job_id`
- `packing_jobs.order_id`
- `packing_jobs.packing_status`
- `packing_items.packing_job_id`
- `packing_items.order_item_id`

Partner production indexes:

- `partner_production_jobs.store_id`
- `partner_production_jobs.production_job_id`
- `partner_production_jobs.order_id`
- `partner_production_jobs.partner_name`
- `partner_production_jobs.partner_job_status`
- `partner_production_jobs.expected_return_at`
- `partner_production_trackings.partner_production_job_id`
- `partner_production_trackings.status`
- `partner_production_trackings.event_at`

Audit and soft-delete indexes:

- Every new table indexes `deleted_at`.
- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Unique constraints:

- `production_stations`: `station_key, scope, scope_key`.
- `production_jobs`: `store_id, job_number`.
- `production_job_items`: `production_job_id, order_item_id`.
- `partner_production_jobs`: `production_job_id, partner_reference_number`.

## 7. Future Expansion Notes

Production workflow:

- Status transition rules can be added later as configurable workflow rules, not hardcoded enums.
- Capacity planning can attach to machines, stations, staff shifts, and production job schedules.
- Automated production assignment can use `production_assignments` without changing existing job structures.
- Print and dispatch sheets can be generated from `production_jobs`, `production_job_items`, `packing_jobs`, and timeline references.

Operations:

- Dispatch readiness can be represented by the configurable `DISPATCH_READY` station type until the delivery foundation is introduced.
- Partner lab SLAs can be layered onto `partner_production_jobs` through settings or future schedule tables.
- Reprint approval policies can be configured later without changing `reprint_requests`.
- QC image capture already uses `file_upload_metadata`, preserving R2 storage compatibility.

Scaling:

- Store-level indexes support single-store and multi-store queries.
- Station scope supports franchise and future regional defaults.
- Item-level production supports parallel production across machines, staff, stores, and partner labs.
- The module can later migrate to a dedicated production service because production tables are bounded around order and order item references.
