# backend

NestJS service that mints [LiveKit](https://livekit.io) room-join tokens.

This is one piece of a three-part local voice AI demo: a `frontend` (React)
that a user talks to, this `backend` (NestJS), and an `agent` (Python,
`livekit-agents`) that runs the actual speech-to-text → LLM → text-to-speech
pipeline. This service's only job is issuing tokens so the frontend can join a
[LiveKit Cloud](https://cloud.livekit.io) room — it doesn't talk to the agent
directly (LiveKit Cloud dispatches the agent into the room automatically), and
it has no database, since there's nothing here that needs persisting.

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your [LiveKit Cloud](https://cloud.livekit.io) project
credentials:

| Var | Required | Notes |
|---|---|---|
| `PORT` | no | defaults to `4000` |
| `NODE_ENV` | no | defaults to `development` |
| `CORS_ORIGIN` | no | defaults to `http://localhost:5173` (the frontend's Vite dev server) |
| `LIVEKIT_URL` | **yes** | e.g. `wss://your-project.livekit.cloud` |
| `LIVEKIT_API_KEY` | **yes** | from your LiveKit Cloud project settings |
| `LIVEKIT_API_SECRET` | **yes** | from your LiveKit Cloud project settings |

The app fails fast at boot if any of the three required LiveKit vars are
missing (`src/config/validation.schema.ts`) — that's intentional, not a bug to
work around.

## Run

```bash
npm run start:dev   # watch mode
npm run start        # no watch
npm run start:prod   # runs the build in dist/
```

## Endpoints

- `GET /health` → `{ "status": "ok" }`
- `POST /livekit/token` — body `{ "identity": string, "roomName"?: string }`,
  returns `{ "token": string, "url": string, "roomName": string }`. If
  `roomName` is omitted, a unique `voice-demo-<uuid>` room is generated so
  concurrent sessions don't collide. The grant is hardcoded server-side
  (`canPublish`/`canSubscribe`) — the request body can't inject anything into
  it beyond identity/room name.

**No auth on this endpoint.** Anyone who can reach it can mint a room-join
token. Fine for a demo running on `localhost`; add at minimum a shared-secret
header or session check before this is ever reachable from outside your
machine.

## Test

```bash
npm run test       # unit tests
npm run test:e2e   # e2e tests
npm run test:cov   # coverage
```

## Structure

Feature-module layout:

```
src/
├── config/           # env loading + validation
├── common/           # generic infra — exception filter, logging interceptor
│                      (both bound globally in main.ts)
├── modules/livekit/   # the token endpoint: controller, service, dto
└── health/            # health check controller
```

`class-validator` + a global `ValidationPipe` (whitelist, forbid unknown
fields, transform) validate every request.
