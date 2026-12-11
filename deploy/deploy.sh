#!/usr/bin/env bash
# Publish the current build of Zarvora Lockin to your server. Run ON YOUR MAC from the project folder:
#     deploy/deploy.sh ubuntu@<server-ip> [~/.ssh/your-key]
# Builds, tests, uploads a new release, switches to it, checks it is healthy, and rolls back if not.
set -euo pipefail

TARGET="${1:-}"
KEY="${2:-}"
[ -n "$TARGET" ] || { echo "Usage: deploy/deploy.sh ubuntu@<server-ip> [ssh-key]"; exit 1; }
SSH_OPTS=(-o ServerAliveInterval=15)
[ -n "$KEY" ] && SSH_OPTS+=(-i "$KEY")
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/node/bin:$PATH"

if [ -n "$(git status --porcelain)" ]; then
  echo "You have uncommitted changes. Commit them first so every release matches a saved version."; exit 1
fi
RELEASE="$(date -u +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"

echo "This publishes release $RELEASE to $TARGET, where the public can reach it."
read -r -p "Type yes to continue: " ANSWER
[ "$ANSWER" = "yes" ] || { echo "Cancelled. Nothing was published."; exit 1; }

echo "==> Checks and build"
pnpm -s lint
pnpm -s test
pnpm -s build:site

echo "==> Packing"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
tar -czf "$TMP/release.tgz" package.json server src/core/plan.js site-dist

echo "==> Uploading"
scp "${SSH_OPTS[@]}" "$TMP/release.tgz" "$TARGET:/tmp/lockin-$RELEASE.tgz"

echo "==> Switching to the new release"
ssh "${SSH_OPTS[@]}" "$TARGET" sudo bash -s -- "$RELEASE" <<'REMOTE'
set -euo pipefail
RELEASE="$1"
DIR="/opt/lockin/releases/$RELEASE"
mkdir -p "$DIR"
tar -xzf "/tmp/lockin-$RELEASE.tgz" -C "$DIR"
rm -f "/tmp/lockin-$RELEASE.tgz"
chown -R root:lockin "$DIR"
chmod -R u=rwX,g=rX,o= "$DIR"
PREVIOUS="$(readlink -f /opt/lockin/current || true)"
ln -sfn "$DIR" /opt/lockin/current.new && mv -T /opt/lockin/current.new /opt/lockin/current
systemctl restart lockin
for _ in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
    echo "Healthy: $RELEASE is live."
    ls -1dt /opt/lockin/releases/* | tail -n +6 | xargs -r rm -rf   # keep the last 5 releases
    exit 0
  fi
  sleep 1
done
echo "The new release did not start. Rolling back."
journalctl -u lockin -n 30 --no-pager || true
if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
  ln -sfn "$PREVIOUS" /opt/lockin/current.new && mv -T /opt/lockin/current.new /opt/lockin/current
  systemctl restart lockin
  echo "Back on $(basename "$PREVIOUS")."
fi
exit 1
REMOTE
echo "Done."
