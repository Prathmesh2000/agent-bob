-- Database roles (cluster-level, so not a numbered migration). Idempotent.
-- Run with admin rights by the test harness and by deploy; never by atm_migrate itself.
-- All roles are NOLOGIN: services connect as a login user that is a member of exactly one role
-- (or, in tests, a superuser that does SET ROLE). None may bypass row-level security (INV-T2).
--   atm_migrate   owns schema objects, runs DDL. Subject to FORCE ROW LEVEL SECURITY.
--   atm_app       DML only. No UPDATE/DELETE on audit tables (INV-A1).
--   atm_retention may delete audit rows after the retention window, nothing else (INV-A2).
DO $$
DECLARE
  r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['atm_migrate', 'atm_app', 'atm_retention'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('CREATE ROLE %I NOLOGIN', r);
    END IF;
    EXECUTE format(
      'ALTER ROLE %I NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION', r);
  END LOOP;
END
$$;
