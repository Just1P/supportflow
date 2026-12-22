-- Rôle applicatif à droits limités : lire et écrire les données, rien d'autre.
-- Les migrations restent faites par le propriétaire des tables (DIRECT_URL).
--
-- À lancer avec le propriétaire, après la première migration, par exemple :
--   psql "$DIRECT_URL" -v app_password="$APP_DB_PASSWORD" -f database/roles.sql
-- Relançable : met à jour le mot de passe si le rôle existe déjà.

\set ON_ERROR_STOP on

-- Création du rôle (le mot de passe vient de la variable psql, jamais de ce fichier).
SELECT format('CREATE ROLE supportflow_app LOGIN PASSWORD %L', :'app_password')
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'supportflow_app')
\gexec
ALTER ROLE supportflow_app PASSWORD :'app_password';

-- Se connecter à la base et voir le schéma, sans pouvoir y créer d'objet.
GRANT CONNECT ON DATABASE :"DBNAME" TO supportflow_app;
GRANT USAGE ON SCHEMA public TO supportflow_app;

-- Lire et écrire les données des tables existantes.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO supportflow_app;

-- La table de suivi des migrations ne regarde que le propriétaire.
REVOKE ALL ON TABLE _prisma_migrations FROM supportflow_app;

-- Mêmes droits sur les tables que les prochaines migrations créeront
-- (s'applique aux tables créées par le rôle qui lance ce script : le propriétaire).
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO supportflow_app;
