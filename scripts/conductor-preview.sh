#!/bin/sh
set -eu

port=${CONDUCTOR_PORT:-}
case "$port" in
  ""|0*|*[!0-9]*|??????*) port=0 ;;
esac
if [ "$port" -lt 1 ] || [ "$port" -gt 65535 ]; then
  printf '%s\n' 'Set CONDUCTOR_PORT to the workspace’s assigned port (an integer from 1 to 65535).' >&2
  exit 1
fi

exec ./node_modules/.bin/next dev --hostname 127.0.0.1 --port "$port"
