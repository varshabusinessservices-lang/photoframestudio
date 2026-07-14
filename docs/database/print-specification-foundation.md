# Sprint 2B.3 Print Specification Foundation

Architecture baseline: Version 2  
Database provider: MySQL, Phase 1  
ORM: Prisma  
Date: 2026-07-15  
Status: Designed for Sprint 2B.3 approval  

This document covers only the Print Specification Foundation. It does not introduce controllers, services, APIs, UI, business logic, production jobs, production capacity logic, orders, payments, delivery, notifications, marketing, or CRM.

## 1. Database Module Overview

Sprint 2B.3 extends the approved catalog and variant foundation with normalized print configuration tables:

- Print methods.
- Machine types.
- Machines.
- Material categories.
- Materials.
- Machine supported materials.
- Paper types.
- Print sizes.
- Print specifications.
- Product variant print specifications.
- Production templates.

The design supports:

- Canon G570.
- Partner lab.
- Mug printing.
- T-shirt printing.
- Keychain printing.
- Future machines.
- Future stores.
- Future franchise setup.
- Future production automation.

Design rules applied:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- No auto-increment IDs.
- Soft deletes on every table.
- Audit actor fields on every table.
- Snake_case database naming.
- PascalCase Prisma models.
- Normalized machine-material support.
- No capacity logic.
- No production workflow logic.
- No order snapshots yet.

## 2. Updated Prisma Schema

The updated Prisma schema is located at:

```text
packages/persistence/prisma/schema.prisma
```

New enums:

- `MeasurementUnit`
- `PrintOrientation`
- `ColorMode`
- `CropRule`
- `QualityLevel`

New models:

- `PrintMethod`
- `MachineType`
- `Machine`
- `MaterialCategory`
- `Material`
- `MachineSupportedMaterial`
- `PaperType`
- `PrintSize`
- `PrintSpecification`
- `ProductVariantPrintSpecification`
- `ProductionTemplate`

## 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ PRINT_METHODS : "created/updated/deleted by"
    USERS ||--o{ MACHINE_TYPES : "created/updated/deleted by"
    USERS ||--o{ MACHINES : "created/updated/deleted by"
    USERS ||--o{ MATERIAL_CATEGORIES : "created/updated/deleted by"
    USERS ||--o{ MATERIALS : "created/updated/deleted by"
    USERS ||--o{ PAPER_TYPES : "created/updated/deleted by"
    USERS ||--o{ PRINT_SIZES : "created/updated/deleted by"
    USERS ||--o{ PRINT_SPECIFICATIONS : "created/updated/deleted by"
    USERS ||--o{ PRODUCTION_TEMPLATES : "created/updated/deleted by"

    STORES ||--o{ MACHINES : "owns"
    STORES ||--o{ PRINT_SIZES : "store scoped sizes"
    STORES ||--o{ PRINT_SPECIFICATIONS : "store scoped specs"
    STORES ||--o{ PRODUCTION_TEMPLATES : "store scoped templates"

    MACHINE_TYPES ||--o{ MACHINES : "classifies"
    PRINT_SIZES ||--o{ MACHINES : "max print size"
    PRINT_SIZES ||--o{ MACHINES : "min print size"

    MATERIAL_CATEGORIES ||--o{ MATERIALS : "groups"
    MACHINES ||--o{ MACHINE_SUPPORTED_MATERIALS : "supports"
    MATERIALS ||--o{ MACHINE_SUPPORTED_MATERIALS : "supported by"

    PRINT_METHODS ||--o{ PRINT_SPECIFICATIONS : "uses"
    MACHINE_TYPES ||--o{ PRINT_SPECIFICATIONS : "requires"
    MACHINES ||--o{ PRINT_SPECIFICATIONS : "preferred machine"
    MATERIALS ||--o{ PRINT_SPECIFICATIONS : "material"
    PAPER_TYPES ||--o{ PRINT_SPECIFICATIONS : "paper type"
    PRINT_SIZES ||--o{ PRINT_SPECIFICATIONS : "print size"

    PRODUCT_VARIANTS ||--o{ PRODUCT_VARIANT_PRINT_SPECIFICATIONS : "mapped specs"
    PRINT_SPECIFICATIONS ||--o{ PRODUCT_VARIANT_PRINT_SPECIFICATIONS : "mapped to variants"

    PRINT_SPECIFICATIONS ||--o{ PRODUCTION_TEMPLATES : "base spec"
    PRINT_METHODS ||--o{ PRODUCTION_TEMPLATES : "default method"
    MACHINE_TYPES ||--o{ PRODUCTION_TEMPLATES : "default machine type"
    MACHINES ||--o{ PRODUCTION_TEMPLATES : "default machine"
    MATERIALS ||--o{ PRODUCTION_TEMPLATES : "default material"
    PAPER_TYPES ||--o{ PRODUCTION_TEMPLATES : "default paper"
    PRINT_SIZES ||--o{ PRODUCTION_TEMPLATES : "default size"
```

## 4. Table Explanation

| Table | Purpose |
| --- | --- |
| `print_methods` | Reusable print method reference data such as inkjet, sublimation, heat press, DTF, UV, laser, or partner lab workflow. |
| `machine_types` | Machine classification layer such as inkjet, sublimation, heat press, DTF, UV, laser, and partner lab. |
| `machines` | Store-specific machine records such as Canon G570, mug press, T-shirt press, keychain setup, or partner lab capacity reference. |
| `material_categories` | Material grouping layer such as paper, ceramic, fabric, acrylic, metal, wood, and future categories. |
| `materials` | Material reference data such as photo paper, gloss paper, matte paper, canvas, MDF, ceramic, acrylic, vinyl, fabric, metal, and wood. |
| `machine_supported_materials` | Normalized join table between machines and supported materials. |
| `paper_types` | Paper finish/type reference data such as gloss, matte, satin, luster, premium, and fine art. |
| `print_sizes` | Reusable print size definitions with width, height, unit, orientation, bleed, and safe area. |
| `print_specifications` | Full print production requirement record for a print method, machine type, material, paper type, size, DPI, file rules, color mode, crop/bleed rules, quality, partner lab, timing, and reprint reference. |
| `product_variant_print_specifications` | Mapping table allowing one or many print specifications per product variant. |
| `production_templates` | Reusable default production settings such as Canon G570 A4, Partner Lab 24x36, Mug Sublimation, DTF T-Shirt, or Keychain Print. |

## 5. Relationship Explanation

Machine setup:

- A machine belongs to one store.
- A machine belongs to one machine type.
- A machine may reference minimum and maximum supported print sizes.
- A machine can support many materials through `machine_supported_materials`.
- `production_capacity_ref` is a string reference only; no capacity logic is implemented.

Material setup:

- Materials belong to material categories.
- Materials can be linked to machines through the supported-materials join.
- Materials can be used by print specifications and production templates.

Print size setup:

- Print sizes can be global or store scoped.
- Print sizes store width, height, unit, orientation, bleed, and safe-area values.
- Print sizes can be used by machines, print specifications, and production templates.

Print specification setup:

- A print specification requires a print method and machine type.
- A print specification can optionally reference a preferred machine.
- A print specification can optionally reference material, paper type, and print size.
- A print specification stores DPI requirements, minimum image resolution, supported file types, color mode, bleed requirement, crop rule, lamination requirement, framing requirement, quality level, partner-lab requirement, estimated production time, estimated QC time, reprint allowed flag, and reprint rule reference.

Product variant mapping:

- A product variant can map to one print specification.
- A product variant can also map to multiple print specifications.
- `is_default` indicates the preferred mapping.
- Order-time print specification snapshots are intentionally deferred to the future order module.

Production templates:

- A production template can reference a print specification.
- A production template may also define default method, machine type, preferred machine, material, paper type, print size, file rules, quality settings, and time estimates.
- Templates are reusable defaults only; no production job logic is introduced.

## 6. Index Strategy

Primary keys:

- Every table uses UUID `id`.

Soft-delete indexes:

- Every new table indexes `deleted_at`.

Audit indexes:

- Every new table indexes `created_by`, `updated_by`, and `deleted_by`.

Reference data indexes:

- `print_methods.method_key` is unique.
- `machine_types.type_key` is unique.
- `material_categories.category_key` is unique.
- `materials.material_key` is unique.
- `paper_types.paper_type_key` is unique.
- Display names, sort order, and active flags are indexed for admin listing.

Store and machine indexes:

- `machines.store_id + machine_code` is unique.
- Machines index machine type, min/max print size, machine name, brand, model, active flag, external partner flag, and production capacity reference.

Machine material indexes:

- `machine_supported_materials.machine_id + material_id` is unique.
- `material_id` is indexed for reverse lookup.

Print size indexes:

- `print_sizes.size_key + scope + scope_key` is unique.
- Store, scope, unit, orientation, sort order, and active flag are indexed.

Print specification indexes:

- `print_specifications.specification_key + scope + scope_key` is unique.
- Store, scope, print method, machine type, preferred machine, material, paper type, print size, color mode, crop rule, quality level, partner lab flag, reprint flag, active flag, and sort order are indexed.

Variant mapping indexes:

- `product_variant_print_specifications.product_variant_id + print_specification_id` is unique.
- Print specification, default flag, active flag, and sort order are indexed.

Production template indexes:

- `production_templates.template_key + scope + scope_key` is unique.
- Store, scope, print specification, print method, machine type, preferred machine, material, paper type, print size, color mode, crop rule, quality level, partner lab flag, active flag, and sort order are indexed.

## 7. Future Expansion Notes

Future production automation:

- Production jobs can later reference `print_specifications.id`, `production_templates.id`, `machines.id`, and `product_variant_print_specifications.id`.
- Automation can use machine type, preferred machine, material, paper type, print size, DPI, quality level, and partner-lab flags.

Future capacity planning:

- Machine capacity tables should reference `machines.id`.
- `production_capacity_ref` is only a placeholder/reference in this sprint.
- No capacity calculation or scheduling logic is implemented.

Future order snapshots:

- Order item print snapshots should copy the resolved print specification data at order time.
- No snapshot tables are created in Sprint 2B.3.

Future partner lab:

- Partner lab can be represented through machine type and external partner machine records.
- Partner-specific SLAs and job handoff tables belong to future production workflow sprints.

Future stores and franchise:

- Machines are store-owned.
- Print sizes, print specifications, and production templates can be global or store scoped.
- Franchise-level behavior can later be added without changing current UUID identities.

Future file validation:

- Supported file types and image-resolution requirements are stored in print specifications.
- Actual validation logic belongs to application services in a future sprint.

Out of scope for Sprint 2B.3:

- Controllers.
- Services.
- APIs.
- UI.
- Business logic.
- Production jobs.
- Production capacity logic.
- Order snapshots.
- Inventory.
- Pricing.
- Payments.
- Delivery.
- Notifications.
- Marketing.
- CRM.

