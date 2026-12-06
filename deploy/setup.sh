#!/usr/bin/env bash
# Install or update Tradeticum on the VPS: bash /opt/tradeticum/deploy/setup.sh
# site/ is the committed React build (cd frontend && npm run build), so the VPS needs no Node.
set -euo pipefail
cd /opt/tradeticum
git pull --ff-only
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
# reuse Berlari's Groq key on first install (only that one line is copied)
if [ ! -f /etc/tradeticum.env ] && [ -f /opt/berlari/.env ]; then
  (umask 077; grep '^GROQ_SECRET_KEY=' /opt/berlari/.env > /etc/tradeticum.env || true)
fi
cp deploy/tradeticum.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable -q tradeticum
systemctl restart tradeticum
sleep 5
curl -fsS -o /dev/null http://127.0.0.1:8002/learn && echo "tradeticum up"
