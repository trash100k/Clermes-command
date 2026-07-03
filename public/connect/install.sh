#!/usr/bin/env bash
# Clermes Command — fleet agent installer.
# Usage on any machine running Claude Code:
#   export CLERMES_HUB_URL="https://<your-hub>.vercel.app"
#   export CLERMES_AGENT_NAME="vps-hetzner-01"     # unique per machine
#   export CLERMES_AGENT_TOKEN="<token from hub>"   # optional (matches CLERMES_INGEST_TOKEN)
#   curl -fsSL "$CLERMES_HUB_URL/connect/install.sh" | bash
set -euo pipefail

: "${CLERMES_HUB_URL:?set CLERMES_HUB_URL to your hub deploy URL}"
: "${CLERMES_AGENT_NAME:?set CLERMES_AGENT_NAME (unique per machine)}"
TOKEN="${CLERMES_AGENT_TOKEN:-}"
HOST="$(hostname 2>/dev/null || echo unknown)"
DIR="$HOME/.clermes"
mkdir -p "$DIR" "$HOME/.claude"

echo "» Installing Clermes agent '$CLERMES_AGENT_NAME' -> $CLERMES_HUB_URL"

# --- reporter: Claude Code hooks call this to stream events to the hub ---
cat > "$DIR/clermes-report" <<'REPORT'
#!/usr/bin/env bash
source "$HOME/.clermes/env"
TYPE="${1:-heartbeat}"
INPUT="$(cat 2>/dev/null || true)"
TOOL="$(printf '%s' "$INPUT" | sed -n 's/.*"tool_name"[: ]*"\([^"]*\)".*/\1/p' | head -1)"
TITLE="${TOOL:-$TYPE}"
BODY="$(printf '%s' "$INPUT" | head -c 600 | tr '\n' ' ' | sed 's/\\/\\\\/g; s/"/\\"/g')"
curl -fsS -m 8 -X POST "$CLERMES_HUB_URL/api/ingest" \
  -H "content-type: application/json" \
  -H "authorization: Bearer $CLERMES_AGENT_TOKEN" \
  -d "{\"agent_name\":\"$CLERMES_AGENT_NAME\",\"host\":\"$(hostname)\",\"type\":\"$TYPE\",\"title\":\"$TITLE\",\"body\":\"$BODY\"}" \
  >/dev/null 2>&1 || true
REPORT
chmod +x "$DIR/clermes-report"

# --- persist env for reporter + daemon ---
cat > "$DIR/env" <<ENV
export CLERMES_HUB_URL="$CLERMES_HUB_URL"
export CLERMES_AGENT_NAME="$CLERMES_AGENT_NAME"
export CLERMES_AGENT_TOKEN="$TOKEN"
ENV

# --- wire hooks into Claude Code settings (best-effort with jq) ---
SETTINGS="$HOME/.claude/settings.json"
HOOKS='{"hooks":{"SessionStart":[{"hooks":[{"type":"command","command":"'"$DIR"'/clermes-report session_start"}]}],"PostToolUse":[{"hooks":[{"type":"command","command":"'"$DIR"'/clermes-report tool_use"}]}],"Stop":[{"hooks":[{"type":"command","command":"'"$DIR"'/clermes-report task_done"}]}],"Notification":[{"hooks":[{"type":"command","command":"'"$DIR"'/clermes-report message"}]}]}}'
if command -v jq >/dev/null 2>&1; then
  [ -f "$SETTINGS" ] || echo '{}' > "$SETTINGS"
  tmp="$(mktemp)"
  jq --argjson h "$HOOKS" '. * $h' "$SETTINGS" > "$tmp" && mv "$tmp" "$SETTINGS"
  echo "  wired hooks into $SETTINGS"
else
  echo "  jq not found — add these hooks to $SETTINGS manually:"
  echo "  $HOOKS"
fi

# --- command poller daemon: pulls queued commands + injects into a 'claude' tmux session ---
cat > "$DIR/clermes-agentd" <<'DAEMON'
#!/usr/bin/env bash
source "$HOME/.clermes/env"
echo "clermes-agentd polling for '$CLERMES_AGENT_NAME' ..."
while true; do
  RESP="$(curl -fsS -m 10 "$CLERMES_HUB_URL/api/commands?agent=$CLERMES_AGENT_NAME" \
    -H "authorization: Bearer $CLERMES_AGENT_TOKEN" 2>/dev/null || echo '{}')"
  PAYLOAD="$(printf '%s' "$RESP" | sed -n 's/.*"payload":"\([^"]*\)".*/\1/p' | head -1)"
  if [ -n "$PAYLOAD" ]; then
    echo "[cmd] $PAYLOAD"
    if command -v tmux >/dev/null 2>&1 && tmux has-session -t claude 2>/dev/null; then
      tmux send-keys -t claude "$PAYLOAD" Enter
    fi
  fi
  sleep 5
done
DAEMON
chmod +x "$DIR/clermes-agentd"

# --- initial heartbeat so the machine appears in the fleet immediately ---
curl -fsS -m 8 -X POST "$CLERMES_HUB_URL/api/ingest" \
  -H "content-type: application/json" -H "authorization: Bearer $TOKEN" \
  -d "{\"agent_name\":\"$CLERMES_AGENT_NAME\",\"host\":\"$HOST\",\"type\":\"session_start\",\"title\":\"enrolled in fleet\",\"status\":\"online\"}" \
  >/dev/null 2>&1 || true

echo "  installed."
echo "  start the command poller:   source ~/.clermes/env && ~/.clermes/clermes-agentd &"
echo "  your machine now streams to the fleet whenever Claude Code runs."
