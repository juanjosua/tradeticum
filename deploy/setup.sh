#!/usr/bin/env bash
# Install or update Tradeticum on the VPS: bash /opt/tradeticum/deploy/setup.sh
set -euo pipefail
cd /opt/tradeticum
git pull --ff-only
cp deploy/tradeticum.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable -q tradeticum
systemctl restart tradeticum
sleep 2
curl -fsS -o /dev/null http://127.0.0.1:8002/ && echo "tradeticum up"
