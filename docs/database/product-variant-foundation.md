# Sprint 2B.2 Product Variant Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.2 approval  

This document covers only the Product Variant Foundation. It does not introduce controllers, services, APIs, UI, business logic, inventory, pricing, production, payments, delivery, notifications, marketing, or CRM.

## 1. Database Module Overview

Sprint 2B.2 extends the approved Product Catalog Foundation with normalized variant and attribute tables:

- Product variants.
- Variant statuses.
- Attribute groups.
- Attributes.
- Attribute values.
- Variant attribute values.
- SKU strategies.

The design supports:

- Standard products.
- Personalized products.
- Products with zero, one, or many variants.
- Reusable attribute system.
- Future inventory.
- Future pricing.
- Future production.
- Future marketplace mapping.
- Future automatic SKU generation.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every table.
- Audit actor fields on every table.
- Snake_case database naming.
- PascalCase Prisma models.
- Normalized many-to-many variant attribute values.
- No SKU generation logic.
- No business logic.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enum:

- `AttributeValueDataType`

New models:

- `VariantStatus`
- `ProductVariant`
- `AttributeGroup`
- `Attribute`
- `AttributeValue`
- `VariantAttributeValue`
- `SkuStrategy`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ VARIANT_STATUSES : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_VARIANTS : "created/updated/deleted by"
    USERS ||--o{ ATTRIBUTE_GROUPS : "created/updated/deleted by"
    USERS ||--o{ ATTRIBUTES : "created/updated/deleted by"
    USERS ||--o{ ATTRIBUTE_VALUES : "created/updated/deleted by"
    USERS ||--o{ VARIANT_ATTRIBUTE_VALUES : "created/updated/deleted by"
    USERS ||--o{ SKU_STRATEGIES : "created/updated/deleted by"

    STORES ||--o{ ATTRIBUTE_GROUPS : "store scoped groups"
    STORES ||--o{ SKU_STRATEGIES : "store scoped SKU strategy"

    PRODUCT_TYPES ||--o{ ATTRIBUTE_GROUPS : "attribute groups"
    PRODUCT_TYPES ||--o{ SKU_STRATEGIES : "type SKU strategy"

    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has variants"
    PRODUCTS ||--o{ SKU_STRATEGIES : "product SKU strategy"
    VARIANT_STATUSES ||--o{ PRODUCT_VARIANTS : "status"

    ATTRIBUTE_GROUPS ||--o{ ATTRIBUTES : "contains"
    ATTRIBUTES ||--o{ ATTRIBUTE_VALUES : "has values"
    PRODUCT_VARIANTS ||--o{ VARIANT_ATTRIBUTE_VALUES : "selected values"
    ATTRIBUTES ||--o{ VARIANT_ATTRIBUTE_VALUES : "attribute"
    ATTRIBUTE_VALUES ||--o{ VARIANT_ATTRIBUTE_VALUES : "value"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `variant_statuses` | Configurable variant lifecycle/status records such as draft, active, inactive, discontinued, or archived. |
| `product_variants` | SKU-level product variant records linked to products and variant statuses. |
| `attribute_groups` | Reusable grouping layer for attributes, such as size, color, material, finish, shape, and orientation. |
| `attributes` | Reusable attribute definitions under groups. |
| `attribute_values` | Allowed values for each attribute, such as A4, red, ceramic, matte, round, or landscape. |
| `variant_attribute_values` | Normalized many-to-many join between variants and selected attribute values. |
| `sku_strategies` | Schema-only configuration records for future SKU generation strategy. |

## 5. Relationship Explanation

Product and variant:

- A product can have zero, one, or many variants.
- A variant belongs to exactly one product.
- A variant references one configurable variant status.
- Variant identity is UUID-based.
- SKU, internal SKU, barcode, and variant code are stored separately.

Variant status:

- Variant status is a table, not a hardcoded enum.
- This allows future admin configuration without changing the schema.

Attribute engine:

- Attribute groups hold related attributes.
- Attributes belong to one attribute group.
- Attribute values belong to one attribute.
- Variants connect to attribute values through `variant_attribute_values`.
- The join table keeps the many-to-many relationship normalized.

Store and product-type scope:

- Attribute groups may be global, store scoped, and optionally linked to a product type.
- SKU strategies may be global, store scoped, product-type scoped, or product scoped.

SKU strategy:

- `sku_strategies` stores `sku_prefix`, `sku_suffix`, `sku_pattern`, and `sequence_placeholder`.
- No SKU generation logic exists in this sprint.
- Future logic can read these fields and generate SKUs through application services in a later sprint.

Future module attachment:

- Future inventory can attach to `product_variants.id`.
- Future pricing can attach to `product_variants.id`.
- Future production rules can attach to `product_variants.id`, `attribute_values.id`, or `product_types.id`.
- Future marketplace mapping can attach to `product_variants.marketplace_source` and `product_variants.marketplace_ref`, or a dedicated mapping table later.

## 6. Index Strategy

Primary keys:

- Every table uses UUID `id`.

Soft-delete indexes:

- Every new table indexes `deleted_at`.

Audit indexes:

- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Variant indexes:

- `product_variants.product_id` for product detail and variant listing.
- `product_variants.status_id` for operational filtering.
- `product_variants.sku` unique for SKU lookup.
- `product_variants.internal_sku` unique for internal operations.
- `product_variants.barcode` unique for barcode lookup.
- `product_variants.product_id + variant_code` unique for product-local variant identity.
- `product_variants.marketplace_source + marketplace_ref` unique for simple future marketplace mapping.
- `product_variants.is_active`, `is_default`, and `sort_order` for storefront/admin listing.

Attribute indexes:

- `attribute_groups.group_key + scope + scope_key` unique for scoped group identity.
- `attributes.attribute_group_id + attribute_key` unique for group-local attribute identity.
- `attribute_values.attribute_id + value_key` unique for attribute-local value identity.
- Display and sort fields are indexed for admin listing.

Variant attribute join indexes:

- `variant_attribute_values.variant_id + attribute_value_id` unique to prevent duplicate assignment.
- `attribute_id` and `attribute_value_id` indexes support filtering and future faceted browsing.

SKU strategy indexes:

- `sku_strategies.strategy_key + scope + scope_key` unique for scoped strategy identity.
- `store_id`, `product_type_id`, and `product_id` indexes support strategy resolution later.
- `sku_prefix`, `is_default`, and `is_active` indexes support future SKU strategy management.

## 7. Future Expansion Notes

Future inventory:

- Inventory tables should reference `product_variants.id`.
- Store-specific stock can combine `store_id` and `product_variant_id`.

Future pricing:

- Pricing tables should reference `product_variants.id`.
- Product-level default pricing and variant-level override pricing can coexist later.

Future production:

- Print specifications, machine compatibility, material rules, and production capacity can reference `product_variants.id`.
- Attribute values such as size, material, finish, shape, and orientation can influence future production rules.

Future marketplace:

- Variant-level `marketplace_source` and `marketplace_ref` support simple mapping.
- A future marketplace mapping module can support multiple channels, accounts, external SKUs, and sync status.

Future SKU generation:

- `sku_strategies` stores only data required for future generation.
- Generation logic must be implemented later in application services, not in the database schema.

Future multi-language:

- Attribute groups, attributes, and attribute values currently store display names.
- Future translation tables can attach by entity type and entity ID or by stable keys.

Out of scope for Sprint 2B.2:

- Controllers.
- Services.
- APIs.
- UI.
- Business logic.
- Inventory.
- Pricing.
- Production.
- Payments.
- Delivery.
- Notifications.
- Marketing.
- CRM.

