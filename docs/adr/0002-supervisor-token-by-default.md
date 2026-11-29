# The Home Assistant app connects with the Supervisor token by default

As a Home Assistant app, Open HomeView connects to Home Assistant with the Supervisor token (`homeassistant_api: true`, `http://supervisor/core`) unless the user sets `ha_token`. The Docker install still needs a long-lived token of a non-admin user. We chose this because creating a user and a token is the step where most HA OS users would give up, and the one-click install is the point of shipping as an app.

## Considered options

- **Require a non-admin token, as with Docker.** It keeps two layers of protection, but it adds a setup step before the user sees anything.

## Consequences

The Supervisor token has admin rights, and like any token here it never leaves the server. The **entity allowlist** built from `kiosk.yaml` is now the main guard: a bug in the proxy would expose an admin token, not a non-admin one. Users who want the second layer set `ha_token` to a non-admin user's token. The proxy also has to handle the Supervisor's paths: its WebSocket is at `/core/websocket` without `/api`, while HTTP and camera requests stay under `/core/api/…`.
