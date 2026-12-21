# SupportFlow — application de gestion de tickets de support

## Prérequis

Versions utilisées pour développer le projet (relevées le 21 décembre 2026) :

| Outil                     | Version | Vérifier avec            |
| ------------------------- | ------- | ------------------------ |
| Node.js (LTS « Krypton ») | 24.24.0 | `node -v`                |
| pnpm                      | 12.9.1  | `pnpm -v`                |
| Git                       | 2.50.1  | `git --version`          |
| Docker                    | 29.8.1  | `docker --version`       |
| Docker Compose            | v5.5.1  | `docker compose version` |
| VS Code                   | 1.148.0 | `code --version`         |

Extensions VS Code : ESLint, Prettier et Prisma.

Node.js est installé avec pnpm :

```bash
pnpm env use --global 24.24.0
```

## Installation

1. Cloner le dépôt et installer les dépendances :

   ```bash
   git clone https://github.com/Just1P/supportflow.git
   cd supportflow
   pnpm install
   ```

2. Créer le fichier `.env` à partir de l'exemple, puis remplacer `change-me` par un mot de passe (dans `POSTGRES_PASSWORD` et dans `DATABASE_URL`) :

   ```bash
   cp .env.example .env
   ```

3. Lancer PostgreSQL 17 dans Docker et vérifier la connexion :

   ```bash
   docker compose up -d
   docker compose exec db psql -U supportflow -d supportflow
   ```

4. Lancer l'application sur http://localhost:3000 :

   ```bash
   pnpm dev
   ```

Arrêter la base : `docker compose down` (les données restent dans le volume `db-data`).
