#!/usr/bin/env bash
# Wrapper do Chromium pré-instalado para uso como root no contêiner do Claude Code Web.
# Uso: CHROME_PATH=scripts/chrome-no-sandbox.sh node .claude/skills/direcao-de-arte/scripts/inspect.mjs <url>
exec "${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}" --no-sandbox "$@"
