#!/bin/sh
# Build lancé par Vercel (vercel.json).
set -e

pnpm exec prisma generate

# Production seulement : la preview d'une pull request ne doit pas migrer la base de production.
if [ "$VERCEL_ENV" = "production" ]; then
  pnpm exec prisma migrate deploy
fi

pnpm build
