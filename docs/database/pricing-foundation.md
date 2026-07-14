# Sprint 2B.5 Pricing Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.5 approval  

This document covers only the Pricing Foundation. It does not introduce controllers, services, APIs, UI, business logic, calculations, tax engine behavior, payment integration, order modules, inventory modules, production modules, or promotional execution logic.

## 1. Database Overview

Sprint 2B.5 extends the approved product catalog, variant, print specification, and personalization foundations with normalized pricing reference tables.

New modules:

- Currency.
- Price lists.
- Price books.
- Product variant prices.
- Store price overrides.
- Bulk pricing rules.
- Customer groups.
- Customer group prices.
- Price schedules.
- Tax categories.

Supported capabilities:

- Multiple currencies.
- Future GST.
- Future VAT.
- Future international expansion.
- B2C pricing.
- B2B pricing.
- Customer group pricing.
- Bulk pricing.
- Store-specific pricing.
- Scheduled pricing.
- Future promotional pricing.
- Future marketplace pricing.
- Future franchise pricing.
- Product variant pricing.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every table.
- Audit actor fields on every table.
- Snake_case database table and column names.
- PascalCase Prisma models.
- Decimal money fields for database-agnostic price storage.
- Configurable status and type enums.
- No calculation logic.
- No tax calculation engine.
- No order, payment, inventory, or production logic.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `PriceType`
- `CurrencyType`
- `DiscountType`
- `PriceStatus`

New models:

- `Currency`
- `PriceList`
- `PriceBook`
- `ProductVariantPrice`
- `StorePriceOverride`
- `BulkPricingRule`
- `CustomerGroup`
- `CustomerGroupPrice`
- `PriceSchedule`
- `TaxCategory`

New relation hooks were added to existing models:

- `User`
- `Store`
- `ProductVariant`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ CURRENCIES : "created/updated/deleted by"
    USERS ||--o{ PRICE_LISTS : "created/updated/deleted by"
    USERS ||--o{ PRICE_BOOKS : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_VARIANT_PRICES : "created/updated/deleted by"
    USERS ||--o{ STORE_PRICE_OVERRIDES : "created/updated/deleted by"
    USERS ||--o{ BULK_PRICING_RULES : "created/updated/deleted by"
    USERS ||--o{ CUSTOMER_GROUPS : "created/updated/deleted by"
    USERS ||--o{ CUSTOMER_GROUP_PRICES : "created/updated/deleted by"
    USERS ||--o{ PRICE_SCHEDULES : "created/updated/deleted by"
    USERS ||--o{ TAX_CATEGORIES : "created/updated/deleted by"

    STORES ||--o{ PRICE_LISTS : "store scoped lists"
    STORES ||--o{ PRICE_BOOKS : "store scoped books"
    STORES ||--o{ STORE_PRICE_OVERRIDES : "store overrides"
    STORES ||--o{ CUSTOMER_GROUPS : "store customer groups"
    STORES ||--o{ PRICE_SCHEDULES : "store schedules"
    STORES ||--o{ TAX_CATEGORIES : "store tax categories"

    CURRENCIES ||--o{ PRICE_LISTS : "currency"
    CURRENCIES ||--o{ PRICE_BOOKS : "currency"
    CURRENCIES ||--o{ PRODUCT_VARIANT_PRICES : "currency"
    CURRENCIES ||--o{ STORE_PRICE_OVERRIDES : "currency"
    CURRENCIES ||--o{ BULK_PRICING_RULES : "currency"
    CURRENCIES ||--o{ CUSTOMER_GROUP_PRICES : "currency"
    CURRENCIES ||--o{ PRICE_SCHEDULES : "currency"

    PRICE_LISTS ||--o{ PRICE_BOOKS : "contains books"
    PRICE_LISTS ||--o{ PRODUCT_VARIANT_PRICES : "prices"
    PRICE_LISTS ||--o{ CUSTOMER_GROUP_PRICES : "group prices"
    PRICE_LISTS ||--o{ PRICE_SCHEDULES : "schedules"

    PRICE_BOOKS ||--o{ PRODUCT_VARIANT_PRICES : "variant prices"
    PRICE_BOOKS ||--o{ CUSTOMER_GROUP_PRICES : "group prices"
    PRICE_BOOKS ||--o{ PRICE_SCHEDULES : "schedules"

    PRODUCT_VARIANTS ||--o{ PRODUCT_VARIANT_PRICES : "priced variants"
    PRODUCT_VARIANTS ||--o{ STORE_PRICE_OVERRIDES : "store overrides"
    PRODUCT_VARIANT_PRICES ||--o{ STORE_PRICE_OVERRIDES : "overridden by store"
    PRODUCT_VARIANT_PRICES ||--o{ BULK_PRICING_RULES : "bulk tiers"
    PRODUCT_VARIANT_PRICES ||--o{ CUSTOMER_GROUP_PRICES : "customer group prices"
    PRODUCT_VARIANT_PRICES ||--o{ PRICE_SCHEDULES : "schedules"

    CUSTOMER_GROUPS ||--o{ CUSTOMER_GROUP_PRICES : "prices"
    CUSTOMER_GROUPS ||--o{ BULK_PRICING_RULES : "bulk tiers"

    STORE_PRICE_OVERRIDES ||--o{ PRICE_SCHEDULES : "scheduled overrides"

    TAX_CATEGORIES ||--o{ PRODUCT_VARIANT_PRICES : "tax reference"
    TAX_CATEGORIES ||--o{ STORE_PRICE_OVERRIDES : "tax reference"
    TAX_CATEGORIES ||--o{ CUSTOMER_GROUP_PRICES : "tax reference"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `currencies` | Currency reference data for INR and future international currencies, including code, symbol, currency type, decimal places, base flag, and active flag. |
| `price_lists` | Configurable price list layer for B2C, B2B, customer segment, marketplace, franchise, or channel-specific pricing. |
| `price_books` | Versionable grouping of prices inside a price list, allowing future scheduled books, marketplace references, and store/franchise-specific pricing sets. |
| `product_variant_prices` | Base variant-level price records connected to product variants, price lists, price books, currencies, and optional tax categories. |
| `store_price_overrides` | Store-level override records for product variant prices without changing the base price book. |
| `bulk_pricing_rules` | Quantity-based pricing rule records for product variant prices, optionally scoped to customer groups. |
| `customer_groups` | Customer group reference records for B2C, B2B, wholesale, franchise, or future segmentation needs. |
| `customer_group_prices` | Customer-group-specific price records for a product variant price, price list, price book, currency, and optional tax category. |
| `price_schedules` | Scheduled pricing data for price lists, price books, product variant prices, and store price overrides. |
| `tax_categories` | Tax reference data for future GST, VAT, HSN, SAC, and international tax category mapping. |

## 5. Relationship Explanation

Currency setup:

- A currency can be used by price lists, price books, product variant prices, store overrides, bulk pricing rules, customer group prices, and price schedules.
- `currency_type` supports fiat and future non-fiat references without adding payment logic.
- `decimal_places` supports international currency formatting without implementing calculations.

Price list and price book setup:

- A price list belongs to one currency.
- A price list can be global or store scoped through `scope`, `scope_key`, and optional `store_id`.
- A price book belongs to one price list and one currency.
- A price book can be global or store scoped.
- Price books can carry marketplace references for future marketplace mapping.

Variant pricing setup:

- A product variant can have many price records.
- A product variant price belongs to one price list, one price book, and one currency.
- A product variant price can optionally reference a tax category.
- Price values are stored as data only; no price calculation or tax calculation is implemented.

Store override setup:

- A store price override belongs to one store, one product variant, one product variant price, and one currency.
- Store overrides let a local store or future franchise override a base price without duplicating product catalog data.
- Store overrides can optionally reference a tax category.

Bulk pricing setup:

- A bulk pricing rule belongs to one product variant price.
- A bulk pricing rule can optionally belong to one customer group.
- Rule fields store quantity thresholds, discount type, discount value, and optional fixed unit price amount.
- The schema stores configuration only; it does not calculate bulk prices.

Customer group pricing setup:

- A customer group can be global or store scoped.
- Customer group prices connect customer groups to product variant prices, price lists, price books, currencies, and optional tax categories.
- This supports B2B, B2C, wholesale, and future customer segmentation without creating a customer assignment module in this sprint.

Scheduled pricing setup:

- A price schedule can optionally point to a price list, price book, product variant price, store price override, store, and currency.
- Schedule records store start/end windows, priority, optional scheduled price amount, and optional discount fields.
- The schema stores scheduling configuration only; no schedule activation logic is implemented.

Tax category setup:

- A tax category can be global or store scoped.
- Tax categories can hold future GST, VAT, HSN, SAC, tax code, and rate references.
- Product variant prices, store overrides, and customer group prices can reference tax categories.
- No tax engine, invoice tax calculation, or tax compliance workflow is implemented.

## 6. Index Strategy

Primary keys:

- Every table uses UUID `id`.

Soft-delete indexes:

- Every new table indexes `deleted_at`.

Audit indexes:

- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Currency indexes:

- `currencies.currency_code` is unique.
- Currency name, type, base flag, active flag, and soft-delete state are indexed.

Price list indexes:

- `price_lists.price_list_key + scope + scope_key` is unique.
- Store, currency, scope, price type, status, channel, segment, default flag, and soft-delete indexes support admin listing and lookup.

Price book indexes:

- `price_books.price_book_key + scope + scope_key` is unique.
- `price_books.price_list_id + price_book_key` is unique.
- Store, price list, currency, scope, status, default flag, effective window, marketplace reference, and soft-delete indexes are included.

Variant price indexes:

- `product_variant_prices.product_variant_id + price_book_id + price_type + currency_id` is unique.
- Variant, list, book, currency, tax category, price type, status, tax-inclusive flag, effective window, marketplace reference, and soft-delete indexes are included.

Store override indexes:

- `store_price_overrides.store_id + product_variant_price_id` is unique.
- Store, product variant, base price, currency, tax category, price type, status, effective window, and soft-delete indexes are included.

Bulk pricing indexes:

- `bulk_pricing_rules.product_variant_price_id + rule_key` is unique.
- Product variant price, customer group, currency, quantity thresholds, discount type, status, effective window, and soft-delete indexes are included.

Customer group indexes:

- `customer_groups.group_key + scope + scope_key` is unique.
- Store, scope, group name, price type, status, default flag, and soft-delete indexes are included.

Customer group price indexes:

- `customer_group_prices.customer_group_id + product_variant_price_id + currency_id` is unique.
- Customer group, product variant price, price list, price book, currency, tax category, price type, status, effective window, and soft-delete indexes are included.

Price schedule indexes:

- `price_schedules.schedule_key + scope + scope_key` is unique.
- Store, price list, price book, product variant price, store override, currency, scope, price type, status, start/end windows, priority, and soft-delete indexes are included.

Tax category indexes:

- `tax_categories.tax_category_key + scope + scope_key` is unique.
- Store, scope, display name, tax system, tax code, HSN, SAC, rate, tax-inclusive default, active flag, and soft-delete indexes are included.

## 7. Future Expansion

Ready for future:

- GST calculation engine.
- VAT calculation engine.
- International tax configuration.
- Price calculation service.
- Order-time price snapshots.
- Cart pricing.
- Coupon and promotion engine.
- Franchise pricing.
- Marketplace price mapping and synchronization.
- Customer-to-customer-group assignments.
- B2B negotiated contract pricing.
- Currency exchange rate tables.
- Scheduled price activation jobs.
- Price approval workflow.
- Price audit history beyond actor fields.

Still not implemented:

- Controllers.
- Services.
- APIs.
- UI.
- Business logic.
- Price calculations.
- Tax calculations.
- Payment integration.
- Orders.
- Inventory.
- Production.
- Coupons.
- Promotions execution.
- Currency conversion.
