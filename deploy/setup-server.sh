#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu 22.04/24.04 server (e.g. Oracle Cloud Always Free) for Zarvora Lockin.
# Run ON THE SERVER from the copied deploy/ folder:
#   sudo bash setup-server.sh zarvora.app                          -> https://lockin.zarvora.app
#   sudo bash setup-server.sh zarvoralockin.duckdns.org --single   -> https://zarvoralockin.duckdns.org (free)
# Safe to run again: it only adds what is missing.
set -euo pipefail

DOMAIN="${1:-}"
MODE="${2:-}"
if [ "$MODE" = "--single" ]; then SITE="$DOMAIN"; else SITE="lockin.$DOMAIN"; fi
NODE_VERSION="26.15.0"
if [ -z "$DOMAIN" ] || ! [[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]]; then
  echo "Usage: sudo bash setup-server.sh <your-domain> [--single]   (e.g. zarvora.app)"; exit 1
fi
[ "$(id -u)" -eq 0 ] || { echo "Run with sudo."; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"
export DEBIAN_FRONTEND=noninteractive

echo "==> System updates and basic tools"
apt-get update -y
apt-get upgrade -y
apt-get install -y curl ca-certificates gnupg sqlite3 xz-utils debian-keyring debian-archive-keyring apt-transport-https unattended-upgrades
dpkg-reconfigure -f noninteractive unattended-upgrades   # automatic security updates

echo "==> Open web ports 80 and 443 in the server firewall"
# Oracle's Ubuntu images block everything except SSH in iptables (separate from the cloud console rules).
if ! iptables -C INPUT -p tcp -m multiport --dports 80,443 -m conntrack --ctstate NEW -j ACCEPT 2>/dev/null; then
  iptables -I INPUT 1 -p tcp -m multiport --dports 80,443 -m conntrack --ctstate NEW -j ACCEPT
fi
if command -v netfilter-persistent >/dev/null; then netfilter-persistent save; fi
if command -v ufw >/dev/null && ufw status | grep -q active; then ufw allow 80/tcp; ufw allow 443/tcp; fi

echo "==> Caddy (HTTPS) from its official package repository"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

echo "==> Node.js $NODE_VERSION (official build, checksum verified)"
case "$(uname -m)" in
  x86_64) ARCH=x64 ;;
  aarch64|arm64) ARCH=arm64 ;;
  *) echo "Unsupported CPU: $(uname -m)"; exit 1 ;;
esac
if [ "$(/opt/lockin/node/bin/node -v 2>/dev/null)" != "v$NODE_VERSION" ]; then
  TMP="$(mktemp -d)"
  FILE="node-v$NODE_VERSION-linux-$ARCH.tar.xz"
  curl -fsSL "https://nodejs.org/dist/v$NODE_VERSION/$FILE" -o "$TMP/$FILE"
  curl -fsSL "https://nodejs.org/dist/v$NODE_VERSION/SHASUMS256.txt" -o "$TMP/SHASUMS256.txt"
  (cd "$TMP" && grep " $FILE\$" SHASUMS256.txt | sha256sum -c -)
  mkdir -p /opt/lockin
  rm -rf /opt/lockin/node
  mkdir /opt/lockin/node
  tar -xJf "$TMP/$FILE" -C /opt/lockin/node --strip-components=1
  rm -rf "$TMP"
fi

echo "==> Service account, folders and settings"
id lockin >/dev/null 2>&1 || useradd --system --home /var/lib/lockin --shell /usr/sbin/nologin lockin
mkdir -p /opt/lockin/releases /var/lib/lockin /var/backups/lockin /etc/lockin /var/log/caddy
chown -R lockin:lockin /var/lib/lockin
chmod 700 /var/lib/lockin
# Backups: written by the service, readable by the admin group (the default ubuntu login is in adm).
chown lockin:adm /var/backups/lockin
chmod 2750 /var/backups/lockin   # setgid: new backups inherit the adm group
if [ ! -f /etc/lockin/lockin.env ]; then
  sed "s#https://lockin.zarvora.app#https://$SITE#" "$HERE/lockin.env.example" > /etc/lockin/lockin.env
fi
chown root:root /etc/lockin/lockin.env
chmod 600 /etc/lockin/lockin.env

echo "==> Services: Lockin, nightly backups, Caddy"
install -m 755 "$HERE/backup.sh" /opt/lockin/backup.sh
install -m 644 "$HERE/lockin.service" /etc/systemd/system/lockin.service
install -m 644 "$HERE/lockin-backup.service" /etc/systemd/system/lockin-backup.service
install -m 644 "$HERE/lockin-backup.timer" /etc/systemd/system/lockin-backup.timer
CADDY_TEMPLATE="$HERE/Caddyfile"
[ "$MODE" = "--single" ] && CADDY_TEMPLATE="$HERE/Caddyfile.single"
sed "s/{\$DOMAIN}/$DOMAIN/g" "$CADDY_TEMPLATE" > /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
chown -R caddy:caddy /var/log/caddy
systemctl daemon-reload
systemctl enable lockin.service lockin-backup.timer
systemctl start lockin-backup.timer
systemctl reload caddy || systemctl restart caddy

echo
echo "Setup done. The app itself arrives with the first deploy from your Mac:"
echo "    deploy/deploy.sh ubuntu@<server-ip>"
echo "Then open https://$SITE"
