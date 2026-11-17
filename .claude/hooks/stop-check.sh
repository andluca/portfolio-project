#!/usr/bin/env bash
# Stop hook: block ending a turn while typecheck or unit tests fail.
# Exit 2 sends stderr back to Claude; stop_hook_active avoids a retry loop.
input=$(cat)
# Without jq the loop guard can't work, so never block.
command -v jq >/dev/null || exit 0
if [ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false')" = "true" ]; then
  exit 0
fi
cd "$CLAUDE_PROJECT_DIR" || exit 0
[ -d node_modules ] || exit 0

if ! out=$(npm run --silent typecheck 2>&1 && npm run --silent test 2>&1); then
  printf 'Typecheck or tests are failing. Fix them before stopping:\n%s\n' "$(printf '%s' "$out" | tail -40)" >&2
  exit 2
fi
exit 0
