#!/usr/bin/env sh
set -eu

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Running Prisma migrations..."
  npx prisma migrate deploy --schema server/prisma/schema.prisma
fi

if [ "${RUN_SEED:-false}" = "true" ]; then
  echo "Running database seed..."
  npm run db:seed
fi

exec "$@"
