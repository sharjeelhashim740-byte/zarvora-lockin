#!/usr/bin/env bash
# Nightly database backup (run by lockin-backup.timer). Keeps the last 14 days.
set -euo pipefail
DB="${LOCKIN_DB:-/var/lib/lockin/lockin.db}"
DIR="${LOCKIN_BACKUP_DIR:-/var/backups/lockin}"
mkdir -p "$DIR"
[ -f "$DB" ] || exit 0
STAMP=$(date -u +%Y-%m-%dT%H%M%SZ)
# sqlite3 .backup takes a consistent copy even while the server is running.
sqlite3 "$DB" ".backup '$DIR/lockin-$STAMP.db'"
gzip -9 "$DIR/lockin-$STAMP.db"
chmod 640 "$DIR/lockin-$STAMP.db.gz"   # readable by the admin group (your ubuntu login)
find "$DIR" -name 'lockin-*.db.gz' -mtime +14 -delete
