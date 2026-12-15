# Database migrations

Place incremental SQL changes here in chronological order.

- `20261215_add_admin_audit_tables.sql`: creates order status history and inventory movement audit tables required by the admin panel.

The initial database structure is in `../Schema.sql`. Run each unapplied migration against the `shalvar_market` database before using the features it supports.

Do not edit an already-applied migration; create a new migration instead.
