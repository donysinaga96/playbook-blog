-- =====================================================================
-- n8n-db-setup.sql  -  Role + database terpisah untuk n8n (otomasi agent,
-- docs/otomasi-n8n/). Dijalankan sebagai pemilik schema lewat:
--   /srv/blog/bin/tools n8n:db-setup
-- Variabel psql: n8n_user, n8n_password, n8n_db, app_db.
--
--  - Role n8n hanya pemilik database n8n; tidak punya akses ke database
--    aplikasi. CONNECT PUBLIC ke database aplikasi dicabut: role aplikasi dan
--    agent sudah mendapat GRANT CONNECT eksplisit (app_role.sql, agent_role.sql).
--  - Idempoten: aman dijalankan ulang (password role diperbarui).
-- =====================================================================
\set ON_ERROR_STOP on

SELECT format('CREATE ROLE %I LOGIN', :'n8n_user')
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'n8n_user')
\gexec

SELECT format('ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD %L',
              :'n8n_user', :'n8n_password')
\gexec

SELECT format('CREATE DATABASE %I OWNER %I', :'n8n_db', :'n8n_user')
 WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'n8n_db')
\gexec

SELECT format('ALTER DATABASE %I OWNER TO %I', :'n8n_db', :'n8n_user')
\gexec
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', :'n8n_db')
\gexec
SELECT format('GRANT CONNECT, TEMPORARY ON DATABASE %I TO %I', :'n8n_db', :'n8n_user')
\gexec

-- Database aplikasi: hanya role yang diberi CONNECT eksplisit.
SELECT format('REVOKE CONNECT ON DATABASE %I FROM PUBLIC', :'app_db')
 WHERE EXISTS (SELECT 1 FROM pg_database WHERE datname = :'app_db')
\gexec
SELECT format('REVOKE ALL ON DATABASE %I FROM %I', :'app_db', :'n8n_user')
 WHERE EXISTS (SELECT 1 FROM pg_database WHERE datname = :'app_db')
\gexec
