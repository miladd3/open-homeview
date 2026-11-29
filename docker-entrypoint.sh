#!/bin/sh
# Starts as root only to prepare /config for the Home Assistant app, then always
# runs the server as `node`. Standalone Docker changes nothing on disk.
set -e

if [ "$(id -u)" != 0 ]; then
  # Already not root (Docker `user:`): nothing to prepare.
  exec "$@"
fi

if [ -f /data/options.json ]; then
  # Home Assistant app: the Supervisor mounts /config (addon_config) owned by root.
  chown node:node /config
  if [ ! -e /config/kiosk.yaml ]; then
    su-exec node cp /app/kiosk.example.yaml /config/kiosk.yaml
  fi
fi

exec su-exec node "$@"
