# Local MySQL

Sprint 1 uses MySQL as the Phase 1 database provider through Prisma.

The local service is defined in the root `docker-compose.yml`.

Default local connection:

```text
mysql://commerce:commerce_password@localhost:3306/hyperlocal_commerce
```

No business schema is created in Sprint 1. Prisma is initialized with a MySQL datasource only.

