# One image, one process: the Node server serves the built page, kiosk.yaml and
# the Home Assistant auth proxy (server/app.ts).
#
# The build stages run on the build machine's own platform: the page is plain
# files and the server's dependencies are plain JavaScript, so an arm64 image
# doesn't need a slow emulated npm install.

# ---- build the page ----
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# `build` type-checks before bundling, so a type error fails the image build.
RUN npm run build

# ---- server dependencies only ----
FROM --platform=$BUILDPLATFORM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

# ---- runtime ----
FROM node:24-alpine
# su-exec: the entrypoint drops from root to `node` (docker-entrypoint.sh).
RUN apk add --no-cache su-exec
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080 \
    CONFIG_PATH=/config/kiosk.yaml
COPY --from=deps /app/node_modules ./node_modules
COPY package.json kiosk.example.yaml kiosk.schema.json ./
COPY server ./server
COPY --from=build /app/dist ./dist
COPY --chmod=755 docker-entrypoint.sh ./

# No `USER node`: the entrypoint prepares /config for the Home Assistant app as
# root, then runs the server as `node`.
EXPOSE 8080
VOLUME /config
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
ENTRYPOINT ["/app/docker-entrypoint.sh"]
# Node 24 runs the TypeScript directly (type stripping).
CMD ["node", "server/main.ts"]
