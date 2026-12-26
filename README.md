# AFTERLIFE // RELAY

**Category:** Web  
**Difficulty:** Hard  
**Theme:** Cyberpunk 2077 / Edgerunners  
**Flag format:** `OWASP{...}`

A runner's session is alive, but their clearance is not. Investigate the exposed client artifacts, recover the legacy relay protocol, and reach the Blackwall operations endpoint.

## Deploy to Render (Blueprint)

1. Push this project to a Git repository.
2. In the Render dashboard, choose **New + → Blueprint** and connect the repository.
3. Render detects the root-level `render.yaml` and creates the `afterlife-relay` web service.
4. Once the deploy is live, open the generated `onrender.com` URL. Render supplies `PORT` automatically.

The Blueprint generates a unique `SESSION_SECRET`. The challenge flag is configured in `render.yaml` as `OWASP{prototype_pollution_burns_the_blackwall}`. Change it there before deploying if you want a different event flag.

Health check: `/health`.

## Run locally

Requirements: Docker + Docker Compose.

```bash
docker compose up --build -d
```

Open http://localhost:3000.

Stop/reset:

```bash
docker compose down
docker compose up --build -d
```

The challenge listens on port 3000 locally. Set a unique `FLAG` and `SESSION_SECRET` in `docker-compose.yml` before hosting. For an event, use a separate container per team or implement per-team instances/session isolation.

## Organizer notes

- Intended chain: client-side artifact/source-map discovery -> recover legacy endpoint and required header -> exploit recursive merge prototype pollution -> inherit `isAdmin` into the session object -> access `/ops/blackwall`.
- The vulnerable endpoint is intentionally present. Do not deploy this app on a network containing sensitive services.
- `SOLUTION.md` is deliberately distributed separately so it can be kept from players.
