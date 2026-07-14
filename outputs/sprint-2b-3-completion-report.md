# Sprint 2B.3 Completion Report

Project: Hyperlocal Personalized Commerce Platform  
Architecture baseline: Version 2  
Sprint: Sprint 2B.3 - Print Specification Foundation  
Date: 2026-07-15  
Status: Complete, awaiting Sprint 2B.3 approval  

No Sprint 2B.4 work has been started.

## 1. Updated Prisma Schema

Updated file:

```text
packages/persistence/prisma/schema.prisma
```

Added enums:

- `MeasurementUnit`
- `PrintOrientation`
- `ColorMode`
- `CropRule`
- `QualityLevel`

Added models:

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

The schema continues to use:

- Prisma ORM.
- MySQL provider.
- UUID primary keys.
- Soft deletes.
- Audit fields.
- Naming conventions from Version 2, Sprint 2A, Sprint 2B.1, and Sprint 2B.2.

## 2. ER Diagram

The full ER diagram is available in:

```text
docs/database/print-specification-foundation.md
```

High-level relationship summary:

```mermaid
flowchart TB
    Stores[Stores] --> Machines[Machines]
    MachineTypes[Machine Types] --> Machines
    PrintSizes[Print Sizes] --> Machines

    MaterialCategories[Material Categories] --> Materials[Materials]
    Machines --> MachineSupportedMaterials[Machine Supported Materials]
    Materials --> MachineSupportedMaterials

    PrintMethods[Print Methods] --> PrintSpecifications[Print Specifications]
    MachineTypes --> PrintSpecifications
    Machines --> PrintSpecifications
    Materials --> PrintSpecifications
    PaperTypes[Paper Types] --> PrintSpecifications
    PrintSizes --> PrintSpecifications

    ProductVariants[Product Variants] --> ProductVariantPrintSpecifications[Product Variant Print Specifications]
    PrintSpecifications --> ProductVariantPrintSpecifications

    PrintSpecifications --> ProductionTemplates[Production Templates]
```

## 3. Table Explanation

Detailed table explanations are available in:

```text
docs/database/print-specification-foundation.md
```

Summary:

- `print_methods`: print method reference data.
- `machine_types`: machine type reference data.
- `machines`: store-owned machine records.
- `material_categories`: material grouping layer.
- `materials`: print material reference data.
- `machine_supported_materials`: machine-material join table.
- `paper_types`: paper type/finish reference data.
- `print_sizes`: reusable print size definitions.
- `print_specifications`: detailed print requirement records.
- `product_variant_print_specifications`: variant-to-print-spec mapping table.
- `production_templates`: reusable default production settings.

## 4. Relationship Explanation

Implemented relationships:

- Machines belong to stores and machine types.
- Machines can reference minimum and maximum print sizes.
- Machines support multiple materials through a normalized join table.
- Materials belong to material categories.
- Print specifications reference print method, machine type, optional preferred machine, material, paper type, and print size.
- Product variants can map to one or many print specifications.
- Production templates can reference a print specification and default production settings.

## 5. Index Strategy

Implemented index categories:

- UUID primary keys.
- Soft-delete indexes.
- Audit actor indexes.
- Unique keys for reference data.
- Store-machine uniqueness through `store_id + machine_code`.
- Machine type, print size, material, paper type, and print method lookup indexes.
- Variant-to-print-spec mapping uniqueness.
- Store/scope indexes for print sizes, print specifications, and templates.
- Partner lab, quality, crop, color mode, and active listing indexes.

## 6. Future Expansion Notes

Ready for future:

- Production jobs.
- Production capacity tables.
- Machine scheduling.
- Partner lab handoff workflows.
- Order item print specification snapshots.
- Automated file validation.
- Store/franchise-specific production rules.

Still not implemented:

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

## 7. Validation Results

Static validation completed:

- Verified current workspace before changes.
- Confirmed Prisma datasource remains MySQL.
- Confirmed no `autoincrement()` usage.
- Confirmed Sprint 2A, Sprint 2B.1, and Sprint 2B.2 models remain present.
- Confirmed Sprint 2B.3 print foundation models are present.
- Confirmed no forbidden future sprint models were added.
- Confirmed every new model uses UUID primary keys.
- Confirmed every new model has soft-delete and audit actor fields.
- Confirmed documentation was generated.

Runtime Prisma validation was not run in this environment because the local machine has Node `20.16.0`, while the project requires Node `>=22.13.0`.

Recommended validation after switching to Node `22.13.0` or newer:

```bash
pnpm db:validate
pnpm db:format
pnpm db:generate
```

## 8. Files Changed

Updated:

```text
packages/persistence/prisma/schema.prisma
```

Added:

```text
docs/database/print-specification-foundation.md
outputs/sprint-2b-3-completion-report.md
```

## 9. Completion Statement

Sprint 2B.3 Print Specification Foundation is complete within the approved scope.

No Sprint 2B.4 work has been started.

