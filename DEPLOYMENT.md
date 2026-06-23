# Deployment with Docker

## Files

- `Dockerfile` — production image for React/Vite frontend + Express API.
- `docker/entrypoint.sh` — runs Prisma migrations before starting the app.
- `docker-compose.prod.yml` — app + PostgreSQL production template.
- `.env.production.example` — copy to `.env.production` and fill secrets.

## Build

```bash
docker build -t cake-elmira-app:latest .
```

## Production env

```bash
cp .env.production.example .env.production
```

Edit `.env.production`:

- change `POSTGRES_PASSWORD`
- set matching password in `DATABASE_URL`
- set a strong `JWT_SECRET`
- set real domain in `CORS_ORIGIN`
- set `SUPER_ADMIN_PHONE` and `SUPER_ADMIN_PASSWORD`

For HTTPS behind Nginx/Traefik/Caddy keep:

```env
TRUST_PROXY=true
COOKIE_SECURE=true
```

For local HTTP testing only, set:

```env
COOKIE_SECURE=false
CORS_ORIGIN=http://localhost:4000
```

## Start with bundled PostgreSQL

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

The app listens on:

```text
http://SERVER_IP:4000
```

Health check:

```bash
curl http://localhost:4000/api/health
```

## First seed / super admin

By default startup runs migrations but does not seed.

To create the initial super admin and seed products/discounts once:

```bash
RUN_SEED=true docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

After first successful seed, set back:

```env
RUN_SEED=false
```

## Persistent data

Docker volumes used by `docker-compose.prod.yml`:

- `cake_pgdata` — PostgreSQL data
- `cake_uploads` — uploaded product images

Do not delete these volumes unless you intentionally want to remove data/images.

## Reverse proxy recommendation

Put Nginx/Caddy/Traefik in front of port `4000`, enable HTTPS, and proxy all traffic to the app container.

Example Nginx location:

```nginx
location / {
  proxy_pass http://127.0.0.1:4000;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}
```

## Security notes

- The image runs as non-root user `nodeapp`.
- Docker compose drops Linux capabilities for the app container.
- Cookies can be secure when `COOKIE_SECURE=true`.
- Do not commit `.env.production`.
- Uploaded files are local-volume based. For high-scale hosting, migrate product images to S3/Cloudflare R2 later.
