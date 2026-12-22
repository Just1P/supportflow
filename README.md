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

2. Créer le fichier `.env` à partir de l'exemple, puis remplacer chaque `change-me` : le même mot de passe dans `POSTGRES_PASSWORD` et `DATABASE_URL`, et celui des comptes de démonstration dans `SEED_PASSWORD` :

   ```bash
   cp .env.example .env
   ```

3. Lancer PostgreSQL 17 dans Docker et vérifier la connexion :

   ```bash
   docker compose up -d
   docker compose exec db psql -U supportflow -d supportflow
   ```

4. Créer les tables, puis les remplir avec les données de démonstration (relançable : vide les tables avant) :

   ```bash
   pnpm exec prisma migrate dev
   pnpm exec prisma db seed
   ```

5. Lancer l'application sur http://localhost:3000 :

   ```bash
   pnpm dev
   ```

Arrêter la base : `docker compose down` (les données restent dans le volume `db-data`).

## Comptes de démonstration

Créés par `prisma/seed.ts`, tous avec le mot de passe défini dans `SEED_PASSWORD` (fichier `.env`) :

| E-mail             | Rôle           |
| ------------------ | -------------- |
| admin@example.test | Administrateur |
| tech1@example.test | Technicien     |
| tech2@example.test | Technicien     |
| user1@example.test | Demandeur      |
| user2@example.test | Demandeur      |
| user3@example.test | Demandeur      |

Le seed crée aussi 4 catégories et 15 tickets (tous les statuts, les 3 priorités, 3 en retard).
