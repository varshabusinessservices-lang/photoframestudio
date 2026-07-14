# Sprint 2B.6 Inventory Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.6 approval  

This document covers only the Inventory Foundation. It does not introduce controllers, services, APIs, UI, repositories, DTOs, business logic, calculations, inventory service implementation, order modules, payment modules, production modules, or procurement modules.

## 1. Database Overview

Sprint 2B.6 extends the approved catalog, variant, print, personalization, and pricing foundations with normalized inventory structures.

New modules:

- Warehouse.
- Warehouse zones.
- Inventory locations.
- Product variant inventory.
- Inventory reservations.
- Inventory movements.
- Inventory adjustments.
- Inventory reasons.
- Reorder rules.
- Inventory snapshots.

Supported capabilities:

- Single store.
- Multi-store.
- Franchise.
- Warehouse stock.
- Store stock.
- Production consumption.
- Purchase receiving.
- Returns.
- Damaged stock.
- Lost stock.
- Reserved stock.
- Future marketplace sync.
- Future manufacturing.
- Future procurement.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every new table.
- Audit actor fields on every new table.
- Snake_case database table and column names.
- PascalCase Prisma models.
- Normalized warehouse, zone, location, stock, reservation, movement, adjustment, reason, reorder, and snapshot records.
- Configurable inventory reasons.
- No hardcoded operational workflow.
- No inventory calculations.
- No stock mutation service.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `InventoryStatus`
- `StockMovementType`
- `AdjustmentType`
- `ReservationStatus`
- `WarehouseType`
- `StockAvailability`
- `AdjustmentApprovalStatus`

New models:

- `Warehouse`
- `WarehouseZone`
- `InventoryLocation`
- `ProductVariantInventory`
- `InventoryReservation`
- `InventoryMovement`
- `InventoryAdjustment`
- `InventoryReason`
- `ReorderRule`
- `InventorySnapshot`

New relation hooks were added to existing models:

- `User`
- `Store`
- `ProductVariant`
- `Country`
- `State`
- `City`
- `Pincode`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ WAREHOUSES : "created/updated/deleted by"
    USERS ||--o{ WAREHOUSE_ZONES : "created/updated/deleted by"
    USERS ||--o{ INVENTORY_LOCATIONS : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_VARIANT_INVENTORIES : "created/updated/deleted by"
    USERS ||--o{ INVENTORY_RESERVATIONS : "created/updated/deleted by"
    USERS ||--o{ INVENTORY_MOVEMENTS : "created/updated/deleted/performed by"
    USERS ||--o{ INVENTORY_ADJUSTMENTS : "created/updated/deleted/approved by"
    USERS ||--o{ INVENTORY_REASONS : "created/updated/deleted by"
    USERS ||--o{ REORDER_RULES : "created/updated/deleted by"
    USERS ||--o{ INVENTORY_SNAPSHOTS : "created/updated/deleted by"

    STORES ||--o{ WAREHOUSES : "owns"
    STORES ||--o{ INVENTORY_REASONS : "store scoped reasons"
    STORES ||--o{ REORDER_RULES : "store scoped reorder rules"

    COUNTRIES ||--o{ WAREHOUSES : "address"
    STATES ||--o{ WAREHOUSES : "address"
    CITIES ||--o{ WAREHOUSES : "address"
    PINCODES ||--o{ WAREHOUSES : "address"

    WAREHOUSES ||--o{ WAREHOUSE_ZONES : "contains zones"
    WAREHOUSES ||--o{ INVENTORY_LOCATIONS : "contains locations"
    WAREHOUSE_ZONES ||--o{ INVENTORY_LOCATIONS : "groups locations"

    PRODUCT_VARIANTS ||--o{ PRODUCT_VARIANT_INVENTORIES : "stock records"
    WAREHOUSES ||--o{ PRODUCT_VARIANT_INVENTORIES : "warehouse stock"
    INVENTORY_LOCATIONS ||--o{ PRODUCT_VARIANT_INVENTORIES : "location stock"

    PRODUCT_VARIANT_INVENTORIES ||--o{ INVENTORY_RESERVATIONS : "reserved stock"
    PRODUCT_VARIANTS ||--o{ INVENTORY_RESERVATIONS : "variant reservations"
    WAREHOUSES ||--o{ INVENTORY_RESERVATIONS : "warehouse reservations"
    INVENTORY_LOCATIONS ||--o{ INVENTORY_RESERVATIONS : "location reservations"

    PRODUCT_VARIANT_INVENTORIES ||--o{ INVENTORY_MOVEMENTS : "stock movements"
    PRODUCT_VARIANTS ||--o{ INVENTORY_MOVEMENTS : "variant movements"
    WAREHOUSES ||--o{ INVENTORY_MOVEMENTS : "movement warehouse"
    INVENTORY_LOCATIONS ||--o{ INVENTORY_MOVEMENTS : "movement location"
    INVENTORY_REASONS ||--o{ INVENTORY_MOVEMENTS : "movement reason"

    PRODUCT_VARIANT_INVENTORIES ||--o{ INVENTORY_ADJUSTMENTS : "adjustments"
    INVENTORY_REASONS ||--o{ INVENTORY_ADJUSTMENTS : "adjustment reason"

    PRODUCT_VARIANTS ||--o{ REORDER_RULES : "variant reorder"
    WAREHOUSES ||--o{ REORDER_RULES : "warehouse reorder"
    INVENTORY_LOCATIONS ||--o{ REORDER_RULES : "location reorder"
    PRODUCT_VARIANT_INVENTORIES ||--o{ REORDER_RULES : "inventory reorder"

    PRODUCT_VARIANTS ||--o{ INVENTORY_SNAPSHOTS : "variant snapshots"
    WAREHOUSES ||--o{ INVENTORY_SNAPSHOTS : "warehouse snapshots"
    INVENTORY_LOCATIONS ||--o{ INVENTORY_SNAPSHOTS : "location snapshots"
    PRODUCT_VARIANT_INVENTORIES ||--o{ INVENTORY_SNAPSHOTS : "inventory snapshots"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `warehouses` | Store-owned warehouse records with code, name, warehouse type, address, primary warehouse flag, and active flag. Supports stores, warehouses, franchise locations, partner locations, production locations, returns locations, and virtual stock locations. |
| `warehouse_zones` | Configurable zones inside a warehouse, such as receiving, storage, production, packing, dispatch, returns, damaged, reserved, or future custom zones. |
| `inventory_locations` | Physical or logical inventory location records inside a warehouse zone, including rack, shelf, bin, barcode, QR code, and active flag. |
| `product_variant_inventories` | Current stock balance record for a product variant at a warehouse and inventory location, including available, reserved, incoming, damaged, returned, min/max, reorder, safety stock, costs, inventory status, and availability state. |
| `inventory_reservations` | Future reservation records for cart, order, production, marketplace, manual hold, or other references. Stores reserved quantity, status, expiration, reference type, and reference ID. |
| `inventory_movements` | Append-only movement record structure for IN, OUT, TRANSFER, RETURN, PRODUCTION, PURCHASE, SALE, DAMAGE, LOST, FOUND, and ADJUSTMENT movements. Stores quantities, before/after values, reference, user, and timestamp. |
| `inventory_adjustments` | Stock adjustment records with reason, before quantity, after quantity, variance, approval status, approved by, and approved at. |
| `inventory_reasons` | Configurable inventory reason master table for stock count, damage, return, production, purchase, lost, found, transfer, manual correction, or future custom reasons. |
| `reorder_rules` | Reorder configuration records for product variants at warehouse/location/inventory level, including minimum stock, maximum stock, reorder point, supplier reference, purchase quantity, lead time, and automatic reorder flag. |
| `inventory_snapshots` | Daily reporting-ready stock snapshots by warehouse and product variant, with available, reserved, incoming, damaged, returned quantities, and snapshot date. |

## 5. Relationship Explanation

Warehouse setup:

- A warehouse belongs to one store.
- A warehouse can optionally reference country, state, city, and pincode records for normalized address data.
- A warehouse contains many zones and many inventory locations.
- A warehouse can hold product variant inventory records, reservations, movements, reorder rules, and snapshots.
- `warehouse_type` supports store, warehouse, franchise, partner, production, returns, and virtual stock locations.

Warehouse zone setup:

- A warehouse zone belongs to one warehouse.
- Zone names are configurable through `zone_key` and `display_name`.
- The schema supports receiving, storage, production, packing, dispatch, returns, damaged, reserved, and future custom zones without hardcoding workflow logic.

Inventory location setup:

- An inventory location belongs to one warehouse and one warehouse zone.
- Location records support rack, shelf, bin, barcode, QR code, and active flag.
- Location records can hold stock balances, reservations, movements, reorder rules, and snapshots.

Product variant inventory setup:

- Each product variant inventory record belongs to one product variant, one warehouse, and one inventory location.
- Quantity fields store available, reserved, incoming, damaged, and returned stock.
- Reorder-related fields store minimum, maximum, reorder quantity, and safety stock.
- Cost fields store average cost and last cost as data only; no costing calculation is implemented.
- `inventory_status` and `stock_availability` store state classifications only.

Inventory reservation setup:

- A reservation belongs to a product variant inventory record, product variant, warehouse, and inventory location.
- Reservation references are generic through `reference_type` and `reference_id`.
- This supports future cart, order, production, marketplace, and manual hold reservations without creating those modules in this sprint.

Inventory movement setup:

- A movement can link to a product variant inventory record and must link to a product variant and warehouse.
- Movement records support optional source and destination warehouses/locations for transfer-ready tracking.
- Movement records can reference configurable inventory reasons.
- Movement records store movement type, quantity, before quantity, after quantity, reference, performed-by user, and occurred timestamp.
- The schema stores movement data only; no stock mutation or calculation logic is implemented.

Inventory adjustment setup:

- An adjustment belongs to one product variant inventory record and one configurable inventory reason.
- Adjustment records store adjustment type, before quantity, after quantity, variance quantity, approval status, approved by, and approved at.
- Approval data is stored as fields only; no approval workflow is implemented.

Inventory reason setup:

- Inventory reasons can be global or store scoped.
- Reason records can optionally map to an adjustment type or movement type.
- `requires_approval` supports future approval configuration without hardcoding reason behavior.

Reorder rule setup:

- A reorder rule belongs to a warehouse and product variant.
- It may optionally point to a product variant inventory record and inventory location.
- Store reference is optional for global or warehouse-level rules.
- Supplier reference is stored as text for future procurement integration; no supplier or purchase module is introduced.

Inventory snapshot setup:

- A snapshot belongs to a warehouse and product variant.
- It may optionally point to a product variant inventory record and inventory location.
- Snapshot records store available, reserved, incoming, damaged, returned, and snapshot date for future reporting.

## 6. Index Strategy

Primary keys:

- Every new table uses UUID `id`.

Soft-delete indexes:

- Every new table indexes `deleted_at`.

Audit indexes:

- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Warehouse indexes:

- `warehouses.store_id + warehouse_code` is unique.
- Store, name, type, address references, primary flag, active flag, and soft-delete state are indexed.

Warehouse zone indexes:

- `warehouse_zones.warehouse_id + zone_key` is unique.
- Warehouse, display name, sort order, system flag, active flag, and soft-delete state are indexed.

Inventory location indexes:

- `inventory_locations.warehouse_id + location_code` is unique.
- `inventory_locations.warehouse_id + barcode` and `warehouse_id + qr_code` are unique for scanning support.
- Warehouse, zone, rack, shelf, bin, active flag, and soft-delete state are indexed.

Product variant inventory indexes:

- `product_variant_inventories.product_variant_id + warehouse_id + inventory_location_id` is unique.
- Product variant, warehouse, location, status, availability, quantity fields, marketplace reference, and soft-delete state are indexed.

Inventory reservation indexes:

- `inventory_reservations.product_variant_inventory_id + reference_type + reference_id` is unique.
- Product variant inventory, product variant, warehouse, location, status, expiration, reference, and soft-delete state are indexed.

Inventory movement indexes:

- Product variant inventory, product variant, warehouse, location, source warehouse/location, destination warehouse/location, inventory reason, performed user, movement type, reference, occurred timestamp, and soft-delete state are indexed.

Inventory adjustment indexes:

- Product variant inventory, inventory reason, adjustment type, approval status, approved-by user, approved-at timestamp, reference, and soft-delete state are indexed.

Inventory reason indexes:

- `inventory_reasons.reason_key + scope + scope_key` is unique.
- Store, scope, display name, adjustment type, movement type, approval requirement, active flag, and soft-delete state are indexed.

Reorder rule indexes:

- `reorder_rules.warehouse_id + product_variant_id + inventory_location_id` is unique.
- Store, warehouse, product variant, product variant inventory, location, reorder point, supplier reference, automatic reorder flag, active flag, and soft-delete state are indexed.

Inventory snapshot indexes:

- `inventory_snapshots.warehouse_id + product_variant_id + inventory_location_id + snapshot_date` is unique.
- Warehouse, product variant, product variant inventory, location, snapshot date, quantity fields, and soft-delete state are indexed.

## 7. Future Expansion Notes

Ready for future:

- Inventory services.
- Stock mutation workflows.
- Cart reservations.
- Order reservations.
- Production consumption.
- Purchase receiving.
- Returns processing.
- Damage and loss workflows.
- Stock count workflows.
- Marketplace inventory sync.
- Manufacturing module.
- Procurement module.
- Supplier module.
- Transfer orders.
- Inventory valuation.
- Batch/lot tracking.
- Serial number tracking.
- Expiry tracking.
- Automated reorder jobs.
- Inventory reporting dashboards.

Still not implemented:

- Controllers.
- Services.
- APIs.
- UI.
- Repositories.
- DTOs.
- Business logic.
- Inventory calculations.
- Stock mutation service.
- Order module.
- Payment module.
- Production module.
- Procurement module.
- Marketplace sync jobs.
