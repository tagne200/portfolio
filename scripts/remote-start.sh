#!/usr/bin/env bash
# Exécuté sur le VPS par le workflow de déploiement : bash -s -- <nom PM2> <dossier du site>
# Lance server/server.mjs sous PM2 à la place du serveur statique `pm2 serve`, sur le même port,
# vérifie qu'il répond, et remet `pm2 serve` en place en cas d'échec.
set -uo pipefail

APP="$1"
SITE_DIR="$2"
DATA_DIR="$HOME/portfolio-data"
SERVER="$HOME/portfolio-server/server.mjs"
PORT_FILE="$DATA_DIR/port"

mkdir -p "$DATA_DIR"
echo "Node $(node --version) · PM2 $(pm2 --version)"

# Port d'écoute : mémorisé au premier passage, à partir du processus PM2 existant.
if [ ! -s "$PORT_FILE" ]; then
  pm2 jlist 2>/dev/null | node -e '
    let input = "";
    process.stdin.on("data", (chunk) => (input += chunk)).on("end", () => {
      try {
        const app = JSON.parse(input).find((proc) => proc.name === process.argv[1]);
        const env = (app && app.pm2_env) || {};
        const nested = env.env || {};
        const port = env.PM2_SERVE_PORT || nested.PM2_SERVE_PORT || env.PORT || nested.PORT || "";
        process.stdout.write(String(port));
      } catch {}
    });' "$APP" > "$PORT_FILE.tmp"
  if [ -s "$PORT_FILE.tmp" ]; then mv "$PORT_FILE.tmp" "$PORT_FILE"; else rm -f "$PORT_FILE.tmp"; fi
fi

if [ ! -s "$PORT_FILE" ]; then
  echo "::warning::Port du processus PM2 « $APP » introuvable : le serveur actuel est conservé, la mesure d'audience reste inactive. Indiquez le port dans $PORT_FILE."
  pm2 restart "$APP"
  exit 0
fi

PORT="$(cat "$PORT_FILE")"
echo "Démarrage de $SERVER sur le port $PORT"

pm2 delete "$APP" >/dev/null 2>&1 || true
PORT="$PORT" SITE_DIR="$SITE_DIR" DATA_DIR="$DATA_DIR" pm2 start "$SERVER" --name "$APP" --update-env

healthy=""
for _ in $(seq 1 30); do
  if node -e "require('http').get('http://127.0.0.1:$PORT/api/flow/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"; then
    healthy="yes"
    break
  fi
  sleep 0.5
done

if [ -z "$healthy" ]; then
  echo "::error::Le nouveau serveur ne répond pas : retour au serveur statique pm2 serve."
  pm2 logs "$APP" --lines 30 --nostream || true
  pm2 delete "$APP" >/dev/null 2>&1 || true
  pm2 serve "$SITE_DIR" "$PORT" --spa --name "$APP"
  pm2 save
  exit 1
fi

pm2 save
echo "Serveur opérationnel sur le port $PORT"
