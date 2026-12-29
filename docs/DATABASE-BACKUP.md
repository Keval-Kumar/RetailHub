# RetailHub Database Backup and Recovery

RetailHub uses PostgreSQL. The production database is hosted on Neon and is separate from the Render backend container.

## Backup principles

- Keep backups outside the Git repository.
- Never commit `.backup`, `.dump` or plain SQL database exports.
- Keep database credentials out of commands that may be saved in shell history.
- Use a direct (non-pooled) PostgreSQL endpoint for `pg_dump` and `pg_restore`.
- Before restoring over an important database, restore into a separate database or Neon branch and validate it first.
- A backup is not proven recoverable until a restore has been tested.

## Required tools

Use PostgreSQL client tools compatible with the server version, including:

- `pg_dump`
- `pg_restore`
- optionally `psql` for verification

Check versions:

```powershell
pg_dump --version
pg_restore --version
psql --version
```

If the commands are not in PATH on Windows, call them using their full paths under the PostgreSQL installation `bin` directory.

## Create a custom-format backup

Use a direct database endpoint (hostname without `-pooler`). Example placeholders below must be replaced with the actual host, database and role. Do not put a real password in this command.

```powershell
$env:PGSSLMODE = "require"
$backupFile = "C:\RetailHub_Backups\retailhub_db_YYYY-MM-DD.backup"

pg_dump `
  --host "<DIRECT_DATABASE_HOST>" `
  --port 5432 `
  --username "<DATABASE_ROLE>" `
  --dbname "retailhub_db" `
  --format=custom `
  --file $backupFile `
  --verbose

Remove-Item Env:PGSSLMODE -ErrorAction SilentlyContinue
```

When prompted, enter the database password. Store the resulting backup in a protected location and record the backup date and source database.

## Inspect a backup archive

```powershell
pg_restore --list "C:\RetailHub_Backups\retailhub_db_YYYY-MM-DD.backup"
```

This lists the archive contents; it does not restore or modify a database.

## Restore into a separate empty database

Use a direct endpoint and a database owner/restore role with sufficient permissions. The following command uses a single transaction so that a failed restore does not leave a partially restored database.

```powershell
$env:PGSSLMODE = "require"
$backupFile = "C:\RetailHub_Backups\retailhub_db_YYYY-MM-DD.backup"

pg_restore `
  --host "<DIRECT_DATABASE_HOST>" `
  --port 5432 `
  --username "<RESTORE_ROLE>" `
  --dbname "<EMPTY_TARGET_DATABASE>" `
  --no-owner `
  --no-privileges `
  --single-transaction `
  --exit-on-error `
  --verbose `
  --password `
  $backupFile

Remove-Item Env:PGSSLMODE -ErrorAction SilentlyContinue
```

The `--password` option prompts for the role password. `--no-owner` and `--no-privileges` avoid restoring source-database ownership and ACLs into a different hosting environment. Use a target database that is empty; do not add `--clean` casually because it can drop existing database objects.

## Verify a restored database

Connect with `psql` or use the provider's SQL editor and check:

```sql
SELECT current_database(), current_user;

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

Then compare important row counts with the source backup or your recorded baseline. For RetailHub, the main tables include `app_users`, `categories`, `products`, `carts`, `cart_items`, `customer_orders`, and `order_items`.

Also test that the restricted application role can perform the operations required by the application. Keep the database owner role for administrative and restore tasks, not ordinary application traffic.

## Recovery checklist

1. Identify the backup file and its creation date.
2. Verify that the archive can be read using `pg_restore --list`.
3. Prepare a separate empty target database or isolated branch.
4. Restore using a direct connection and a suitably privileged restore role.
5. Verify tables, constraints, sequences and representative row counts.
6. Test application-role permissions.
7. Only after validation, plan any production cutover.
8. Keep the original database and backup until the recovery is confirmed.

The database backup previously used during the RetailHub migration was a PostgreSQL custom-format archive. A successful `pg_restore` of that archive into Neon was verified during the project deployment.
