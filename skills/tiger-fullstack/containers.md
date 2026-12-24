# Images and compose

For a Dockerfile, the nginx config, `compose.yaml` and how the parts run together.

## Docker images

Two images: `backend`, and `web` for everything the browser loads. The backend image runs the same on your machine and in production. Only its settings differ. The web image is built once for each public address, because the public pages carry it in their links.

```dockerfile
FROM lukemathwalker/cargo-chef:0.1.78-rust-1.99.1-slim-bookworm AS chef
WORKDIR /src

FROM chef AS plan
COPY . .
RUN cargo chef prepare --recipe-path recipe.json

FROM chef AS build
COPY --from=plan /src/recipe.json recipe.json
RUN cargo chef cook --release --recipe-path recipe.json
COPY . .
ENV SQLX_OFFLINE=true
RUN cargo build --release --locked -p backend

FROM gcr.io/distroless/cc-debian12:nonroot
COPY --from=build /src/target/release/backend /backend
EXPOSE 8000
ENTRYPOINT ["/backend"]
CMD ["serve"]
```

- The backend is one binary with four subcommands. `serve` runs the API. `migrate` runs the sqlx migrations, which are built into it. `healthcheck` asks `/readyz` and exits 0 or 1. The run image has no shell, so this is how compose checks it. `openapi` prints the contract.
- `serve` listens on `0.0.0.0`, on the port in the setting `PORT`, default 8000. Some platforms set `PORT` themselves, so it is never a constant in the code.
- cargo-chef builds the dependencies in their own layer, so a code change does not rebuild them. `--locked` builds from `Cargo.lock`.
- sqlx's checked queries (`query!`, `query_as!`) need a database at build time. Run `cargo sqlx prepare --workspace` and commit `.sqlx/`, so the image builds with `ENV SQLX_OFFLINE=true` and no database.
- `serve` stops cleanly on SIGTERM with `axum::serve(...).with_graceful_shutdown(...)`. It stops taking requests, finishes the ones it has, closes the pool and exits within 10 seconds, Docker's default.

The `web` image:

```dockerfile
FROM ghcr.io/gohugoio/hugo:v0.169.0 AS site
ARG SITE_BASE_URL=http://localhost:8080/
ENV HUGO_BASEURL=${SITE_BASE_URL}
COPY --chown=hugo:hugo site/ /site/
WORKDIR /site
RUN hugo --minify --panicOnWarning

FROM rust:1.99.1-slim-bookworm AS app
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils \
 && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch 3.47.5 https://github.com/flutter/flutter.git /opt/flutter
ENV PATH=/opt/flutter/bin:$PATH
RUN rustup toolchain install nightly-2026-08-28 --profile minimal --component rust-src --target wasm32-unknown-unknown
RUN cargo install flutter_rust_bridge_codegen --version 2.13.0 --locked \
 && cargo install wasm-pack --version 0.15.1 --locked \
 && cargo install wasm-bindgen-cli --version 0.2.130 --locked
WORKDIR /src
COPY Cargo.toml ./
COPY crates/ crates/
COPY app/ app/
WORKDIR /src/app
RUN flutter pub get
RUN flutter_rust_bridge_codegen build-web --release --wasm-pack-rustup-toolchain nightly-2026-08-28
RUN flutter build web --release --base-href /app/ --no-web-resources-cdn

FROM nginxinc/nginx-unprivileged:1.27.3-alpine
COPY --from=site /site/public /usr/share/nginx/html
COPY --from=app /src/app/build/web /usr/share/nginx/html/app
COPY docker/web.nginx.conf.template /etc/nginx/templates/default.conf.template
```

- `SITE_BASE_URL` is the public address. Hugo writes it into every canonical link, the sitemap and the Open Graph tags.
- No Flutter image is published for each version, so the SDK is cloned at the project's Flutter version.
- The web build of flutter_rust_bridge needs a nightly Rust with `rust-src` and the `wasm32-unknown-unknown` target. It is pinned to a date and named with `--wasm-pack-rustup-toolchain`, because `build-web` otherwise asks for a toolchain called plain `nightly`.
- `wasm-bindgen-cli` is the exact version of `wasm-bindgen` in `app/rust/Cargo.lock`.
- `--no-web-resources-cdn` puts everything in the image, so the app downloads nothing from Google's servers.

`docker/web.nginx.conf.template`:

```nginx
server {
  listen 8080;
  root /usr/share/nginx/html;
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header Content-Security-Policy "frame-ancestors 'none'" always;

  location /api/ {
    proxy_pass ${BACKEND_ADDRESS};
    proxy_set_header X-Real-IP $remote_addr;
    proxy_connect_timeout 5s;
    error_page 502 504 = @backend_down;
  }

  location @backend_down {
    default_type application/problem+json;
    return 503 '{"type":"about:blank","title":"Service Unavailable","status":503,"detail":"The service is unavailable. Try again later.","instance":"$request_uri","traceId":"$request_id"}';
  }

  location /app/ {
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "frame-ancestors 'none'" always;
    add_header Cross-Origin-Opener-Policy "same-origin" always;
    add_header Cross-Origin-Embedder-Policy "require-corp" always;
    add_header X-Robots-Tag "noindex" always;
    try_files $uri $uri/ /app/index.html;
  }

  location / { try_files $uri $uri/ =404; }
}
```

- When nginx starts, it fills `${BACKEND_ADDRESS}` from the setting of that name and leaves nginx's own `$uri` alone. Compose sets it to `http://backend:8000`. Production sets the backend's real address.
- When the backend cannot be reached, nginx answers a 503 with the same problem body the backend writes, so the app says the service is unavailable, not that the reply was unreadable. `proxy_connect_timeout 5s` makes that answer come before the app gives up at 10 seconds (API4 above); nginx's default would wait about 40 seconds for a stopped container. The backend's own answers, its errors included, pass through unchanged.
- The two cross-origin headers are only on `/app/`. They let the app's Rust run on several threads in the browser. The public pages stay free to embed videos and images from elsewhere.
- nginx drops the headers of `server` in a `location` that sets its own, so `/app/` repeats them.
- The browser reaches the backend only through `/api/` on the same address, so there is no CORS.
- nginx passes the caller's address in `X-Real-IP`. The backend trusts that header for its rate limit only because nothing but nginx can reach it.

For every image:

- Pinned to an exact version. Never `latest` and never a bare name.
- Runs as a user that is not root.
- `.dockerignore` keeps out `.git`, `target`, `app/build`, `.dart_tool`, `site/public`, `site/resources`, `.env` and test reports.
- Logs go to standard output. Never to a file inside the container.
- No secret in the image: not in `ENV`, not in `ARG` (build arguments stay in the image's history), not in a copied file. Secrets arrive when the container starts.

## compose.yaml

```yaml
services:
  web:
    build:
      context: .
      dockerfile: docker/web.Dockerfile
      args:
        SITE_BASE_URL: http://localhost:${WEB_PORT:-8080}/
    environment:
      BACKEND_ADDRESS: http://backend:8000
    ports:
      - "127.0.0.1:${WEB_PORT:-8080}:8080"
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://127.0.0.1:8080/app/"]
      interval: 5s
      retries: 5
  backend:
    build:
      context: .
      dockerfile: docker/backend.Dockerfile
    environment:
      DATABASE_URL: postgresql://app:${DATABASE_PASSWORD:?set DATABASE_PASSWORD in .env}@db:5432/app
    depends_on:
      migrate:
        condition: service_completed_successfully
    healthcheck:
      test: ["CMD", "/backend", "healthcheck"]
      interval: 5s
      retries: 5
      start_period: 10s
  migrate:
    build:
      context: .
      dockerfile: docker/backend.Dockerfile
    command: ["migrate"]
    environment:
      DATABASE_URL: postgresql://owner:${DATABASE_OWNER_PASSWORD:?set DATABASE_OWNER_PASSWORD in .env}@db:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:17.2
    environment:
      POSTGRES_USER: owner
      POSTGRES_DB: app
      POSTGRES_PASSWORD: ${DATABASE_OWNER_PASSWORD:?set DATABASE_OWNER_PASSWORD in .env}
      APP_PASSWORD: ${DATABASE_PASSWORD:?set DATABASE_PASSWORD in .env}
    volumes:
      - db-data:/var/lib/postgresql/data
      - ./docker/db-init.sh:/docker-entrypoint-initdb.d/db-init.sh:ro
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "owner"]
      interval: 5s
      retries: 10
volumes:
  db-data:
```

`docker/db-init.sh`, which Postgres runs once, when its volume is new:

```sh
#!/bin/sh
set -e
psql -v ON_ERROR_STOP=1 -v app_password="$APP_PASSWORD" --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
CREATE ROLE app LOGIN PASSWORD :'app_password' NOSUPERUSER NOBYPASSRLS;
SQL
```

- Two database roles. `owner` runs the migrations and owns every table. The backend connects as `app`, which owns nothing, so the row-level security of `tiger-security` holds for it, and it can never edit the audit trail. Each migration grants `app` only what it needs on each table it creates. In production, Terraform creates both roles, with their passwords from the secret store.
- Compose is for running on your own machine, and for the end-to-end tests. It never deploys anything.
- Production runs the same two images, pushed to a registry. The platform and the managed database are created with Terraform (`tiger-terraform`). Its secrets come from the secret store, and `migrate` runs there as a one-off job before a new backend version starts. The `db` service and the `.env` file exist only on your machine.
- The file is `compose.yaml`, with no `version:` line.
- `docker compose up --build --wait` starts everything on a machine that has only Docker and a `.env` copied from `.env.example`.
- Only `web` publishes a port, and only on `127.0.0.1`, so no other machine on the network reaches it. `WEB_PORT` picks the port, 8080 unless set, so two projects can run side by side. The backend and the database are reached by service name, inside compose's network.
- `.env` only fills the `${...}` in this file. A setting reaches a container only when its service lists it under `environment:`.
- A health check asks `127.0.0.1`, not `localhost`, which can mean IPv6, where nginx is not listening.
- Every long-running service has a health check. `depends_on` waits for `service_healthy`, and for `service_completed_successfully` on the one-off `migrate`. A bare `depends_on: [db]` waits for nothing.
- A required setting is written `${NAME:?set NAME in .env}`, so compose stops and names it when it is missing.
- Data lives in a named volume. `docker compose down -v` deletes it, so it is never run without asking.
- The phone and desktop builds are not images. They are built with `flutter build apk`, `ipa`, `windows`, `macos` or `linux`, and an iOS build needs a Mac.

## Prove it

| Run | Must show |
|---|---|
| `docker compose config --quiet` | nothing: the file is valid |
| `docker compose up --build --wait`, with a `.env` copied from `.env.example` if there is none yet | exit code 0, every service healthy |
| `docker compose stop backend`, then `curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://localhost:8080/api/v1/<collection>`, then `docker compose start backend` | `503 application/problem+json`: nginx's answer when the backend is down |
| `curl -sI http://localhost:8080/app/` | `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy` and `X-Robots-Tag: noindex` |
| `docker inspect --format '{{.Config.User}}' $(docker compose images -q backend) $(docker compose images -q web)` | `nonroot` and `101`, never empty, `0` or `root` |
| `time docker compose stop backend` | under 10 seconds, because it handled SIGTERM |
| `docker compose down` | everything stopped |

**The port.** The rows use port 8080. When `.env` sets `WEB_PORT`, every command that reaches the stack, the browser check included, uses that port instead: `port=$(sed -n 's/^WEB_PORT=//p' .env | tr -d '\r')`, then `http://127.0.0.1:${port:-8080}`. A command written into a plan is never given a fixed port.

- When the project has them: `hadolint` on each Dockerfile, `trivy image` on each image, and Lighthouse on the public pages.

## Smells

| The smell | The fix |
|---|---|
| `const PORT: u16 = 8000` | the setting `PORT`, default 8000 |
| `Access-Control-Allow-Origin: *` | one origin, through `web` |
| `FROM rust:latest`, `FROM nginx` | an exact version |
| one stage that ships the compiler | a build stage and a run stage |
| `proxy_pass http://backend:8000` written into the image | `${BACKEND_ADDRESS}`, filled in from the settings when nginx starts |
| a container that runs as root | a user that is not root |
| the backend connected as the database's owner or superuser | the role `app`, which owns nothing |
| `ENV API_KEY=...`, `ARG PASSWORD` | the value at run time, from the environment |
| migrations in the start command | the `migrate` subcommand, in its own one-off service |
| `depends_on: [db]` | a health check and `condition: service_healthy` |
| the database port published to the host | reach it by service name |
| `version: "3.8"` at the top of the compose file | delete it |
