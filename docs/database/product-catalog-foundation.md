# Sprint 2B.1 Product Catalog Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.1 approval  

This document covers only the Product Catalog Foundation. It does not introduce controllers, services, APIs, UI, business logic, inventory, orders, production, payments, coupons, delivery, notifications, marketing, or CRM.

## 1. Database Module Overview

Sprint 2B.1 extends the Sprint 2A core database foundation with normalized catalog tables:

- Categories.
- Category hierarchy.
- Brands.
- Product types.
- Product statuses.
- Product visibility states.
- Products.
- Product store availability.
- Product collections.
- Product collection items.
- Product tags.
- Product tag assignments.

The design supports:

- Personalized products.
- Standard products.
- Multiple stores.
- Future marketplace mapping.
- Future multi-language content.
- SEO-ready catalog pages.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every table.
- Audit actor fields on every table.
- Snake_case database naming.
- PascalCase Prisma models.
- Proper foreign keys.
- Normalized many-to-many joins.
- No business logic.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `CatalogScope`
- `ProductKind`

New models:

- `Category`
- `CategoryHierarchy`
- `Brand`
- `ProductType`
- `ProductStatus`
- `ProductVisibility`
- `Product`
- `ProductStoreAvailability`
- `ProductCollection`
- `ProductCollectionItem`
- `ProductTag`
- `ProductTagAssignment`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ CATEGORIES : "created/updated/deleted by"
    USERS ||--o{ BRANDS : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_TYPES : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_STATUSES : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_VISIBILITIES : "created/updated/deleted by"
    USERS ||--o{ PRODUCTS : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_COLLECTIONS : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_TAGS : "created/updated/deleted by"

    STORES ||--o{ CATEGORIES : "store scoped categories"
    STORES ||--o{ BRANDS : "store scoped brands"
    STORES ||--o{ PRODUCT_TYPES : "store scoped product types"
    STORES ||--o{ PRODUCT_COLLECTIONS : "store scoped collections"
    STORES ||--o{ PRODUCT_TAGS : "store scoped tags"
    STORES ||--o{ PRODUCT_STORE_AVAILABILITY : "offers products"

    CATEGORIES ||--o{ CATEGORIES : "parent category"
    CATEGORIES ||--o{ CATEGORY_HIERARCHIES : "ancestor"
    CATEGORIES ||--o{ CATEGORY_HIERARCHIES : "descendant"
    CATEGORIES ||--o{ PRODUCTS : "primary category"

    BRANDS ||--o{ PRODUCTS : "brand"
    PRODUCT_TYPES ||--o{ PRODUCTS : "type"
    PRODUCT_STATUSES ||--o{ PRODUCTS : "status"
    PRODUCT_VISIBILITIES ||--o{ PRODUCTS : "visibility"
    PRODUCT_VISIBILITIES ||--o{ PRODUCT_COLLECTIONS : "collection visibility"

    PRODUCTS ||--o{ PRODUCT_STORE_AVAILABILITY : "available in stores"
    PRODUCTS ||--o{ PRODUCT_COLLECTION_ITEMS : "belongs to collections"
    PRODUCT_COLLECTIONS ||--o{ PRODUCT_COLLECTION_ITEMS : "contains products"
    PRODUCTS ||--o{ PRODUCT_TAG_ASSIGNMENTS : "tagged with"
    PRODUCT_TAGS ||--o{ PRODUCT_TAG_ASSIGNMENTS : "assigned to products"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `categories` | Catalog category records with SEO, scope, hierarchy parent, marketplace reference, and future translation key support. |
| `category_hierarchies` | Closure table for category ancestor/descendant relationships, allowing scalable nested category reads. |
| `brands` | Brand records with global/store scope, SEO fields, marketplace reference, and future translation key support. |
| `product_types` | Product type records defining standard vs personalized catalog classification. |
| `product_statuses` | Configurable product lifecycle/status records such as draft, active, inactive, or archived. |
| `product_visibilities` | Configurable visibility records such as public, hidden, private, or future channel-specific visibility. |
| `products` | Core product catalog record with names, descriptions, slug, SKU prefix, status, visibility, type, brand, category, SEO, tax reference, HSN reference, and marketplace reference. |
| `product_store_availability` | Store-level product availability mapping for multi-store catalog control. |
| `product_collections` | Curated product groups such as featured, seasonal, homepage, campaign, or future marketplace collections. |
| `product_collection_items` | Many-to-many join between products and collections with sort order. |
| `product_tags` | Tag taxonomy for filtering, grouping, SEO, operations, and future merchandising. |
| `product_tag_assignments` | Many-to-many join between products and tags. |

## 5. Relationship Explanation

Category relationships:

- A category can optionally belong to a store.
- A category can have a direct parent category.
- `category_hierarchies` stores ancestor/descendant paths for efficient tree queries.
- A product can have one primary category in this sprint.

Brand relationships:

- A brand can be global or store scoped.
- A product can optionally reference a brand.

Product type relationships:

- A product must reference one product type.
- Product type identifies whether the product is standard or personalized through `product_kind`.
- Product type stores foundation flags such as `is_customizable` and `requires_upload`.

Status and visibility relationships:

- A product must reference one product status.
- A product must reference one product visibility.
- Status and visibility are tables, not hardcoded enums, so they can be configured later from admin.

Store availability relationships:

- `product_store_availability` maps products to stores.
- The same product can be available in one store and unavailable in another.
- Store availability supports future store-specific pricing, inventory, delivery, and production configuration without changing product identity.

Collection relationships:

- A collection can be global or store scoped.
- A collection can optionally reference product visibility.
- `product_collection_items` maps products into collections and preserves display order.

Tag relationships:

- Tags can be global or store scoped.
- `product_tag_assignments` maps tags to products.

Marketplace and language readiness:

- Catalog tables include `marketplace_source` and `marketplace_ref` where future marketplace mapping is likely.
- Catalog tables include `default_locale` and `translation_key` where future translation tables can attach.
- SEO fields are included on categories, brands, products, and collections.

## 6. Index Strategy

Primary keys:

- Every table uses UUID `id`.

Soft-delete indexes:

- Every table indexes `deleted_at`.

Audit indexes:

- Every table indexes `created_by`, `updated_by`, and `deleted_by`.

Scope indexes:

- Scoped catalog tables index `scope` and `scope_key`.
- Store-scoped tables index `store_id`.

Unique keys:

- `categories`: `category_key + scope + scope_key`, `slug + scope + scope_key`.
- `brands`: `brand_key + scope + scope_key`, `slug + scope + scope_key`.
- `product_types`: `product_type_key + scope + scope_key`.
- `product_statuses`: `status_key`.
- `product_visibilities`: `visibility_key`.
- `products`: `product_code`, `slug`.
- `product_store_availability`: `product_id + store_id`.
- `product_collections`: `collection_key + scope + scope_key`, `slug + scope + scope_key`.
- `product_collection_items`: `collection_id + product_id`.
- `product_tags`: `tag_key + scope + scope_key`, `slug + scope + scope_key`.
- `product_tag_assignments`: `product_id + tag_id`.

Search and listing indexes:

- Display names are indexed on categories, brands, collections, and tags.
- Product listing fields index product type, brand, primary category, status, visibility, featured flag, sort order, tax reference, HSN reference, and soft delete.
- Store availability indexes `store_id`, `is_available`, and `sort_order`.

Marketplace indexes:

- Catalog entities likely to map to external channels include unique `marketplace_source + marketplace_ref` constraints.

## 7. Future Expansion Notes

Future product variants:

- Product variants can attach to `products.id` in a later sprint.
- SKU-level pricing, print specifications, product options, and customization fields should belong to future variant/customization modules.

Future marketplace mapping:

- Existing `marketplace_source` and `marketplace_ref` fields support simple one-source mapping.
- A dedicated marketplace mapping table can be added later for multi-channel, multi-account integrations.

Future multi-language:

- `default_locale` and `translation_key` prepare catalog records for future translation tables.
- Future translation tables can map by entity type and entity ID or use per-entity translation tables.

Future SEO:

- SEO title, description, keywords, canonical URL, and slug are present where needed.
- Future sitemap, redirect, and structured-data tables can attach without changing current product identity.

Future store-specific catalog behavior:

- Store availability is already normalized.
- Future store-level pricing, delivery modes, production availability, and inventory can attach to `product_store_availability`, `products`, or future variant tables.

Future tax/HSN:

- `tax_category_ref` and `hsn_ref` are string references in Sprint 2B.1.
- Dedicated tax category and HSN tables can be introduced in a later finance/compliance sprint.

Out of scope for Sprint 2B.1:

- Product variants.
- Customization fields.
- Print specifications.
- Pricing.
- Inventory.
- Orders.
- Production.
- Payments.
- Delivery.
- Notifications.
- Marketing.
- CRM.

