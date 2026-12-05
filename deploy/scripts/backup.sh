#!/bin/bash
set -euo pipefail
umask 077

DIR="${BACKUP_DIR:-$HOME/backup}"
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DIR"

podman exec ruang-db pg_dump -U postgres -Fc ruangtumbuh > "$DIR/db-$STAMP.dump.part"
mv "$DIR/db-$STAMP.dump.part" "$DIR/db-$STAMP.dump"

podman volume export systemd-ruang-uploads > "$DIR/uploads-$STAMP.tar"

find "$DIR" -type f -mtime +14 -delete
echo "Backup selesai: $DIR"
