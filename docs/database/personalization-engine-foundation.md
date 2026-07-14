# Sprint 2B.4 Personalization Engine Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.4 approval  

This document covers only the Personalization Engine Foundation. It does not introduce controllers, services, APIs, UI, business logic, orders, carts, pricing, inventory, production jobs, payments, delivery, notifications, marketing, or CRM.

## 1. Database Module Overview

Sprint 2B.4 extends the approved product catalog, variant, and print specification foundation with a configurable personalization engine for unlimited customizable products.

New modules:

- Personalization templates.
- Personalization field groups.
- Personalization fields.
- Personalization field options.
- Product variant personalization mapping.
- Upload rules.
- Text rules.
- Font library.
- Color palette.
- Personalization validation rules.

Supported product families:

- Photo frames.
- Mugs.
- T-shirts.
- Keychains.
- Calendars.
- Bottles.
- Canvas prints.
- Mouse pads.
- Caps.
- Pillows.
- Future personalized products.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every table.
- Audit actor fields on every table.
- Snake_case database naming.
- PascalCase Prisma models.
- Configurable templates, fields, rules, fonts, and colors.
- Store-scoped and global configuration through `scope`, `scope_key`, and optional `store_id`.
- No personalization business logic.
- No customer-submitted personalization values yet.
- No order-time personalization snapshots yet.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `PersonalizationFieldType`
- `PersonalizationValidationRuleType`

New models:

- `PersonalizationTemplate`
- `PersonalizationFieldGroup`
- `PersonalizationField`
- `PersonalizationFieldOption`
- `ProductVariantPersonalizationTemplate`
- `UploadRule`
- `TextRule`
- `FontLibrary`
- `ColorPalette`
- `PersonalizationValidationRule`

New relation hooks were added to existing models:

- `User`
- `Store`
- `FileUploadMetadata`
- `ProductVariant`
- `MachineType`
- `Material`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ PERSONALIZATION_TEMPLATES : "created/updated/deleted by"
    USERS ||--o{ PERSONALIZATION_FIELD_GROUPS : "created/updated/deleted by"
    USERS ||--o{ PERSONALIZATION_FIELDS : "created/updated/deleted by"
    USERS ||--o{ PERSONALIZATION_FIELD_OPTIONS : "created/updated/deleted by"
    USERS ||--o{ PRODUCT_VARIANT_PERSONALIZATION_TEMPLATES : "created/updated/deleted by"
    USERS ||--o{ UPLOAD_RULES : "created/updated/deleted by"
    USERS ||--o{ TEXT_RULES : "created/updated/deleted by"
    USERS ||--o{ FONT_LIBRARY : "created/updated/deleted by"
    USERS ||--o{ COLOR_PALETTES : "created/updated/deleted by"
    USERS ||--o{ PERSONALIZATION_VALIDATION_RULES : "created/updated/deleted by"

    STORES ||--o{ PERSONALIZATION_TEMPLATES : "store scoped templates"
    STORES ||--o{ UPLOAD_RULES : "store scoped upload rules"
    STORES ||--o{ TEXT_RULES : "store scoped text rules"
    STORES ||--o{ FONT_LIBRARY : "store scoped fonts"
    STORES ||--o{ COLOR_PALETTES : "store scoped colors"

    PERSONALIZATION_TEMPLATES ||--o{ PERSONALIZATION_FIELD_GROUPS : "contains groups"
    PERSONALIZATION_FIELD_GROUPS ||--o{ PERSONALIZATION_FIELDS : "contains fields"
    PERSONALIZATION_FIELDS ||--o{ PERSONALIZATION_FIELD_OPTIONS : "has options"

    UPLOAD_RULES ||--o{ PERSONALIZATION_FIELDS : "validates upload fields"
    TEXT_RULES ||--o{ PERSONALIZATION_FIELDS : "validates text fields"
    FONT_LIBRARY ||--o{ PERSONALIZATION_FIELDS : "default font"
    COLOR_PALETTES ||--o{ PERSONALIZATION_FIELDS : "default palette"
    FILE_UPLOAD_METADATA ||--o{ FONT_LIBRARY : "preview image"

    PRODUCT_VARIANTS ||--o{ PRODUCT_VARIANT_PERSONALIZATION_TEMPLATES : "mapped templates"
    PERSONALIZATION_TEMPLATES ||--o{ PRODUCT_VARIANT_PERSONALIZATION_TEMPLATES : "assigned to variants"

    PERSONALIZATION_TEMPLATES ||--o{ PERSONALIZATION_VALIDATION_RULES : "template rules"
    PERSONALIZATION_FIELD_GROUPS ||--o{ PERSONALIZATION_VALIDATION_RULES : "group rules"
    PERSONALIZATION_FIELDS ||--o{ PERSONALIZATION_VALIDATION_RULES : "field rules"
    MACHINE_TYPES ||--o{ PERSONALIZATION_VALIDATION_RULES : "machine compatibility"
    MATERIALS ||--o{ PERSONALIZATION_VALIDATION_RULES : "material compatibility"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `personalization_templates` | Reusable personalization template definitions for products such as mugs, T-shirts, keychains, photo frames, calendars, bottles, canvas, mouse pads, caps, pillows, and future customizable products. |
| `personalization_field_groups` | Logical grouping layer inside a template, such as front print, back print, customer text, gift message, image uploads, or production notes. |
| `personalization_fields` | Configurable customer-facing or staff-facing personalization fields with field type, label, default value, visibility, required flag, sort order, and optional rule references. |
| `personalization_field_options` | Normalized options for option-based fields such as dropdown, radio, checkbox, color-like choices, preset sizes, or future selectable values. |
| `product_variant_personalization_templates` | Mapping table allowing a product variant to have no personalization, one template, or many templates. |
| `upload_rules` | Reusable upload validation settings for image/file fields, including resolution, DPI, file size, file types, crop behavior, transparent background, review requirement, and multi-upload limit. |
| `text_rules` | Reusable text validation settings for text-like fields, including length, allowed characters, regex, casing, emoji, multiline support, default value, and placeholder. |
| `font_library` | Font reference data with font name, display name, category, supported languages, bold/italic support, commercial license flag, and preview image reference. |
| `color_palettes` | Color reference data with color name, HEX, RGB, CMYK, and Pantone reference. |
| `personalization_validation_rules` | Configurable validation and compatibility rule records for required/optional/conditional fields, regex, image validation, text validation, quantity validation, machine compatibility, and material compatibility. |

## 5. Relationship Explanation

Template setup:

- A personalization template can be global, store scoped, or prepared for future franchise/marketplace scope using `scope` and `scope_key`.
- A template can optionally belong to one store.
- A template contains one or more field groups.
- A template can have validation rules.
- Templates are versioned with a numeric `version` field for future controlled changes.

Field group setup:

- A field group belongs to one personalization template.
- A field group can be repeatable for future use cases such as multiple photos, multiple names, or repeating calendar pages.
- A field group contains multiple personalization fields.
- A field group can have validation rules.

Field setup:

- A field belongs to one field group.
- A field uses `PersonalizationFieldType` for configurable types such as single line text, multiline text, number, email, phone, date, time, color picker, dropdown, radio, checkbox, image upload, multiple image upload, file upload, signature, QR code, barcode, gift message, and instruction box.
- A field can optionally reference one upload rule.
- A field can optionally reference one text rule.
- A field can optionally reference one default font.
- A field can optionally reference one default color palette.
- A field can have multiple field options.
- A field can have validation rules.

Product variant mapping:

- A product variant can have no personalization mapping.
- A product variant can map to one personalization template.
- A product variant can map to multiple personalization templates.
- `is_default` indicates the preferred template for the variant.
- Customer-submitted personalization data and order-time template snapshots are intentionally deferred to future order modules.

Upload rules:

- Upload rules are reusable across multiple fields.
- Upload rules support minimum and maximum resolution, minimum and maximum DPI, maximum file size, allowed file types, transparent background requirement, crop requirement, auto-crop permission, manual review requirement, and multiple upload limit.
- Upload rules can be global or store scoped.

Text rules:

- Text rules are reusable across multiple fields.
- Text rules support minimum length, maximum length, allowed characters, regex pattern, uppercase, lowercase, capitalization, emoji permission, multiline permission, default value, and placeholder.
- Text rules can be global or store scoped.

Font and color setup:

- Fonts can be global or store scoped.
- Fonts can reference `file_upload_metadata` for preview images.
- Colors can be global or store scoped.
- Color records store HEX, RGB, CMYK, and Pantone references to support both digital previews and production print references.

Validation rules:

- Validation rules can attach to a template, field group, field, machine type, or material.
- Rule configuration is stored as JSON to keep the schema database-agnostic and admin-configurable.
- Machine and material compatibility are represented as configurable validation records, not hardcoded logic.

## 6. Index Strategy

Primary keys:

- Every table uses UUID `id`.

Soft-delete indexes:

- Every new table indexes `deleted_at`.

Audit indexes:

- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Template indexes:

- `personalization_templates.template_key + scope + scope_key` is unique.
- Templates index `store_id`, `scope + scope_key`, display name, version, active flag, and soft-delete state.

Field group indexes:

- `personalization_field_groups.template_id + group_key` is unique.
- Groups index template, display name, sort order, repeatable flag, active flag, and soft-delete state.

Field indexes:

- `personalization_fields.field_group_id + field_key` is unique.
- Fields index field group, upload rule, text rule, font library, color palette, field type, display label, required flag, customer visibility, sort order, active flag, and soft-delete state.

Field option indexes:

- `personalization_field_options.field_id + option_key` is unique.
- Options index field, display label, sort order, default flag, active flag, and soft-delete state.

Variant mapping indexes:

- `product_variant_personalization_templates.product_variant_id + personalization_template_id` is unique.
- Mappings index template, default flag, sort order, active flag, and soft-delete state.

Rule indexes:

- Upload rules, text rules, font library, and color palettes use `key + scope + scope_key` uniqueness.
- Store, scope, display/listing, active flag, and soft-delete indexes support admin configuration screens.
- Validation rules index template, field group, field, machine type, material, rule type, display name, sort order, active flag, and soft-delete state.

## 7. Future Expansion Notes

Ready for future:

- Customer personalization submissions.
- Cart item personalization drafts.
- Order item personalization snapshots.
- Print-ready artwork generation queues.
- Manual personalization review queues.
- Field-level conditional visibility.
- Product-type-specific template presets.
- Marketplace personalization mapping.
- Multi-language labels and option translations.
- Store/franchise-specific personalization policies.
- Machine/material compatibility checks during production planning.
- Automated file validation services.

Still not implemented:

- Controllers.
- Services.
- APIs.
- UI.
- Business logic.
- Customer-submitted personalization values.
- Cart or order snapshots.
- Product pricing.
- Inventory.
- Production jobs.
- Payments.
- Delivery.
- Notifications.
- Marketing.
- CRM.
