# Deploy notes (t3.small + Cloudflare Tunnel)

## What was actually breaking the build

1. **OOM during `npm run build` inside Docker.** Next.js 16 uses Turbopack as
   the default build bundler, and Turbopack builds are known to need 2-4GB+
   of RAM even on small apps (well documented for 16.x). t3.small has only
   2GB RAM and **no swap** by default, so the kernel OOM-killer silently
   kills the build process mid-way -> looks like a hang, then "crash."
   Fix: `scripts/setup-swap.sh` adds a 4GB swapfile on the host, and
   `Dockerfile.web` now caps the Node heap (`--max-old-space-size=1536`) so
   if it does run out, you get a clear error instead of a silent kill.

2. **Clerk throwing during build, not runtime.** `docker-compose.yml` used
   `env_file: .env.local` on the `web` service -- but `env_file` only injects
   variables into the *running container*, never into `docker build`. Your
   `.dockerignore` also excludes `.env.local`/`.env` (correctly, to keep
   secrets out of image layers). Net result: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   was never present while `next build` prerendered pages wrapped in
   `<ClerkProvider>`, which throws. Fixed by passing just the *public* key in
   as a Docker build ARG (see `.env.example` + `docker-compose.yml` `build.args`
   + `Dockerfile.web`). Secrets (`CLERK_SECRET_KEY`, `GEMINI_API_KEY`,
   `DATABASE_URL`) still only ever reach the container at runtime via
   `.env.local`, never baked into the image.

3. **Clerk + Cloudflare Tunnel origin check.** By default Clerk only *warns*
   about an Origin header it doesn't recognize -- it doesn't block. Since
   you're serving through a tunnel domain, `src/proxy.ts` now passes
   `allowedOrigins` to `clerkMiddleware`, read from `ALLOWED_ORIGIN` in
   `.env.local`. Set it to `https://launchforge.latenttangent.dpdns.org` so
   mismatched origins get hard-rejected instead of just logged. Also add
   that domain under **Clerk Dashboard -> Domains** and make sure
   `cloudflared` forwards `X-Forwarded-Proto: https` / `X-Forwarded-Host`
   (default `cloudflared tunnel` behavior already does this correctly for a
   simple HTTP-to-localhost tunnel; only an issue if you additionally proxy
   Clerk's own Frontend API).

## Setup files added
- `.env.example` -> copy to `.env` (repo root). Only the **public** Clerk key,
  used for `docker compose build` args.
- `.env.local.example` -> copy to `.env.local`. All the secrets, used only at
  container runtime (or by `next start`/`node server/index.mjs` if you skip
  Docker entirely).
- `scripts/setup-swap.sh` -> run once on the EC2 host before `docker compose build`.
- `ecosystem.config.cjs` -> for the no-Docker path below.

## Path A: keep Docker (recommended, minimal changes)
```bash
bash scripts/setup-swap.sh
cp .env.example .env               # fill in NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
cp .env.local.example .env.local   # fill in all secrets + ALLOWED_ORIGIN
docker compose build
docker compose up -d
```

## Path B: no Docker at all (since t3.small is tight on RAM, this also saves
you the container overhead -- roughly 150-300MB you were spending on
Docker's own daemon/layers)
```bash
sudo apt-get update && sudo apt-get install -y postgresql postgresql-contrib
sudo -u postgres createuser launchforge -P   # password: launchforge
sudo -u postgres createdb launchforge -O launchforge
bash scripts/setup-swap.sh
cp .env.local.example .env.local   # fill in secrets; next/dotenv both read this file directly
npm ci
npm run build
npx pm2 start ecosystem.config.cjs
npx pm2 save && npx pm2 startup
```
Point `cloudflared` at `http://localhost:3000` as before -- nothing changes
on the tunnel side between Path A and Path B.
