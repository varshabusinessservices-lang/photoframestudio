# Sprint 2B.7 Order Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.7 approval  

This document covers only the Order Foundation. It does not introduce controllers, services, APIs, repositories, DTOs, UI, business logic, calculations, payment processing, delivery workflows, production workflows, notification workflows, or marketplace sync jobs.

## 1. Database Overview

Sprint 2B.7 extends the approved customer, store, catalog, variant, print, personalization, pricing, and inventory foundations with normalized cart and order structures.

New modules:

- Cart.
- Cart items.
- Order statuses.
- Orders.
- Order items.
- Order timeline.
- Order customer snapshots.
- Order address snapshots.
- Order price snapshots.
- Order tax snapshots.
- Order references.

Supported capabilities:

- Guest orders.
- Registered customer orders.
- Offline orders.
- Walk-in orders.
- Phone orders.
- WhatsApp orders.
- Instagram orders.
- Marketplace orders.
- Staff-created orders.
- Single store.
- Multi-store.
- Franchise.
- Future ERP integration.
- Future POS integration.
- Future marketplace sync.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every new table.
- Audit actor fields on every new table.
- Snake_case database table and column names.
- PascalCase Prisma models.
- Configurable order statuses through `order_statuses`.
- Immutable customer, address, price, and tax snapshot tables.
- Generic reference table for future integrations.
- No hardcoded order workflow.
- No payment, delivery, production, or inventory behavior.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `OrderStatusType`
- `OrderSourceType`
- `CartStatus`
- `OrderType`
- `FulfillmentType`
- `PaymentCollectionStatus`

New models:

- `Cart`
- `CartItem`
- `OrderStatus`
- `Order`
- `OrderItem`
- `OrderTimeline`
- `OrderCustomerSnapshot`
- `OrderAddressSnapshot`
- `OrderPriceSnapshot`
- `OrderTaxSnapshot`
- `OrderReference`

New relation hooks were added to existing models:

- `User`
- `Store`
- `Customer`
- `CustomerAddress`
- `ProductVariant`
- `PrintSpecification`
- `PersonalizationTemplate`
- `Currency`
- `ProductVariantPrice`
- `StorePriceOverride`
- `TaxCategory`
- `InventoryReservation`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ CARTS : "staff/created/updated/deleted"
    USERS ||--o{ CART_ITEMS : "created/updated/deleted"
    USERS ||--o{ ORDER_STATUSES : "created/updated/deleted"
    USERS ||--o{ ORDERS : "placed/created/updated/deleted"
    USERS ||--o{ ORDER_ITEMS : "created/updated/deleted"
    USERS ||--o{ ORDER_TIMELINES : "actor/created/updated/deleted"
    USERS ||--o{ ORDER_CUSTOMER_SNAPSHOTS : "created/updated/deleted"
    USERS ||--o{ ORDER_ADDRESS_SNAPSHOTS : "created/updated/deleted"
    USERS ||--o{ ORDER_PRICE_SNAPSHOTS : "created/updated/deleted"
    USERS ||--o{ ORDER_TAX_SNAPSHOTS : "created/updated/deleted"
    USERS ||--o{ ORDER_REFERENCES : "created/updated/deleted"

    STORES ||--o{ CARTS : "assigned carts"
    STORES ||--o{ ORDER_STATUSES : "store scoped statuses"
    STORES ||--o{ ORDERS : "orders"

    CUSTOMERS ||--o{ CARTS : "customer carts"
    CUSTOMERS ||--o{ ORDERS : "customer orders"
    CUSTOMERS ||--o{ ORDER_CUSTOMER_SNAPSHOTS : "customer snapshot source"
    CUSTOMER_ADDRESSES ||--o{ ORDER_ADDRESS_SNAPSHOTS : "address snapshot source"

    CARTS ||--o{ CART_ITEMS : "contains"
    CARTS ||--o{ ORDERS : "converted to order"

    ORDER_STATUSES ||--o{ ORDERS : "current status"
    ORDER_STATUSES ||--o{ ORDER_ITEMS : "item status"
    ORDER_STATUSES ||--o{ ORDER_TIMELINES : "timeline status"

    CURRENCIES ||--o{ ORDERS : "order currency"
    CURRENCIES ||--o{ ORDER_PRICE_SNAPSHOTS : "snapshot currency"

    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o{ ORDER_TIMELINES : "events"
    ORDERS ||--o{ ORDER_CUSTOMER_SNAPSHOTS : "customer snapshots"
    ORDERS ||--o{ ORDER_ADDRESS_SNAPSHOTS : "address snapshots"
    ORDERS ||--o{ ORDER_PRICE_SNAPSHOTS : "price snapshots"
    ORDERS ||--o{ ORDER_TAX_SNAPSHOTS : "tax snapshots"
    ORDERS ||--o{ ORDER_REFERENCES : "external references"

    ORDER_ITEMS ||--o{ ORDER_TIMELINES : "item events"
    ORDER_ITEMS ||--o{ ORDER_PRICE_SNAPSHOTS : "item prices"
    ORDER_ITEMS ||--o{ ORDER_TAX_SNAPSHOTS : "item taxes"

    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "cart variant"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "ordered variant"
    PRINT_SPECIFICATIONS ||--o{ CART_ITEMS : "cart print spec"
    PRINT_SPECIFICATIONS ||--o{ ORDER_ITEMS : "order print spec"
    PERSONALIZATION_TEMPLATES ||--o{ CART_ITEMS : "cart personalization"
    PERSONALIZATION_TEMPLATES ||--o{ ORDER_ITEMS : "order personalization"
    INVENTORY_RESERVATIONS ||--o{ CART_ITEMS : "cart reservation"
    INVENTORY_RESERVATIONS ||--o{ ORDER_ITEMS : "order reservation"

    PRODUCT_VARIANT_PRICES ||--o{ CART_ITEMS : "cart price source"
    PRODUCT_VARIANT_PRICES ||--o{ ORDER_ITEMS : "order price source"
    PRODUCT_VARIANT_PRICES ||--o{ ORDER_PRICE_SNAPSHOTS : "price snapshot source"
    STORE_PRICE_OVERRIDES ||--o{ ORDER_ITEMS : "store price source"
    STORE_PRICE_OVERRIDES ||--o{ ORDER_PRICE_SNAPSHOTS : "store price snapshot source"
    TAX_CATEGORIES ||--o{ ORDER_TAX_SNAPSHOTS : "tax snapshot source"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `carts` | Cart header records for guest carts, customer carts, staff carts, saved carts, abandoned carts, store assignment, customer assignment, session identifier, and expiration time. |
| `cart_items` | Cart item records connected to product variants, optional print specifications, optional personalization templates, optional inventory reservations, and optional variant price sources. |
| `order_statuses` | Configurable status master table for order and order item status labels. Supports workflow labels such as Created, Accepted, Payment Pending, Printing, QC, Packing, Ready, Delivered, Cancelled, and future custom statuses without hardcoding workflow logic. |
| `orders` | Order header records with store, customer, status, source, order number, internal reference, currency, totals, payment summary reference, fulfillment type, notes, and order timestamps. |
| `order_items` | Independently processable order item records connected to product variants, print specifications, personalization templates, inventory reservations, pricing references, and future production/delivery/return references. |
| `order_timelines` | Unlimited timeline event records for order-level and item-level events, with timestamp, actor user, remarks, status, and generic reference fields. |
| `order_customer_snapshots` | Immutable customer snapshot data preserved at order placement, including name, email, phone, source, marketplace reference, and optional JSON snapshot. |
| `order_address_snapshots` | Immutable address snapshot data preserved at order placement, including recipient, phone, address lines, location names, pincode, coordinates, and optional JSON snapshot. |
| `order_price_snapshots` | Immutable pricing snapshot data for order-level or item-level pricing, connected to currency and optional source price records. |
| `order_tax_snapshots` | Immutable tax snapshot data for order-level or item-level tax records, connected to optional tax category records. |
| `order_references` | Generic external reference records for marketplace order IDs, ERP IDs, POS IDs, external order IDs, and future integration references. |

## 5. Relationship Explanation

Cart setup:

- A cart belongs to one store.
- A cart can optionally belong to one customer.
- A cart can optionally reference one staff user for staff-created carts.
- A cart can be guest-only through `session_identifier`.
- A cart can contain many cart items.
- A cart can be linked to an order after conversion.

Order status setup:

- Order statuses can be global or store scoped.
- `status_type` is a broad category only; actual labels and status flow are configurable in `order_statuses`.
- Orders, order items, and timeline events can reference an order status.

Order setup:

- An order belongs to one store.
- An order can optionally belong to one customer for registered customer orders.
- Guest orders are supported through nullable `customer_id` and `guest_identifier`.
- An order can optionally reference a source cart.
- An order belongs to one currency.
- An order references one current order status.
- Source, order type, fulfillment type, and payment collection state are stored as data only.
- Totals are stored as snapshot values; no calculation logic is implemented.

Order item setup:

- An order item belongs to one order and has its own optional status.
- Each item references one product variant.
- Each item can optionally reference a print specification, personalization template, inventory reservation, product variant price, and store price override.
- Future production, delivery, and return links are stored as string references only.
- Order item processing can be tracked through item-level status and item-level timeline events.

Timeline setup:

- Timeline events belong to an order.
- Timeline events can optionally belong to an order item.
- Timeline events can optionally reference a status.
- Timeline events store event key, event name, event timestamp, actor user, remarks, and generic external/internal reference fields.

Snapshot setup:

- Customer snapshots preserve customer details after order placement.
- Address snapshots preserve delivery, billing, pickup, or future address types after order placement.
- Price snapshots preserve order-level or item-level price data.
- Tax snapshots preserve order-level or item-level tax data.
- Snapshot tables can retain links to mutable master records for traceability, but snapshot columns and JSON payloads preserve immutable order history.

Reference setup:

- Order references are generic by design.
- `reference_type`, `reference_value`, and `source_system` support marketplace order IDs, ERP IDs, POS IDs, external order IDs, and future integrations.

## 6. Index Strategy

Primary keys:

- Every new table uses UUID `id`.

Soft-delete indexes:

- Every new table indexes `deleted_at`.

Audit indexes:

- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Cart indexes:

- `carts.store_id + session_identifier` is unique.
- Store, customer, staff user, cart status, order source, expiration, and soft-delete state are indexed.

Cart item indexes:

- Cart, product variant, print specification, personalization template, inventory reservation, product variant price, and soft-delete state are indexed.

Order status indexes:

- `order_statuses.status_key + scope + scope_key` is unique.
- Store, scope, display name, status type, sort order, default flag, system flag, active flag, and soft-delete state are indexed.

Order indexes:

- `orders.store_id + order_number` is unique.
- `orders.store_id + internal_reference` is unique.
- Store, customer, cart, order status, currency, placed-by user, guest identifier, order type, source, fulfillment type, payment collection status, order timestamps, and soft-delete state are indexed.

Order item indexes:

- `order_items.order_id + line_number` is unique.
- Order, status, product variant, print specification, personalization template, inventory reservation, price source, future production reference, future delivery reference, future return reference, and soft-delete state are indexed.

Timeline indexes:

- Order, order item, status, actor user, event key, event timestamp, reference, and soft-delete state are indexed.

Snapshot indexes:

- Customer snapshot uses a unique order-level record.
- Address snapshots use `order_id + address_type` uniqueness.
- Price snapshots index order, item, currency, source price records, snapshot type, source type/ref, and soft-delete state.
- Tax snapshots index order, item, tax category, snapshot type, tax system, tax code, HSN, SAC, and soft-delete state.

Reference indexes:

- `order_references.order_id + reference_type + reference_value` is unique.
- Reference type, reference value, source system, external status, and soft-delete state are indexed.

## 7. Future Expansion Notes

Ready for future:

- Order service.
- Cart service.
- Payment integration.
- Razorpay payment records.
- Delivery module.
- Production job module.
- Return and refund module.
- Coupon and promotion module.
- Notification workflows.
- Marketplace sync.
- ERP/POS integration.
- Order number generation service.
- Order state machine service.
- Price/tax recalculation services.
- Fulfillment assignment.
- Order split/merge workflows.
- Invoice generation.

Still not implemented:

- Controllers.
- Services.
- APIs.
- Repositories.
- DTOs.
- UI.
- Business logic.
- Calculations.
- Payment processing.
- Delivery workflows.
- Production workflows.
- Inventory mutation.
- Marketplace sync jobs.
