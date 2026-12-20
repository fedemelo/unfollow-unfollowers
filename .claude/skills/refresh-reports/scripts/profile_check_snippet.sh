#!/usr/bin/env bash
# Prints check_profiles.js preceded by the usernames it should check: every
# account you follow that doesn't follow back, known-disabled and excluded ones
# included, so reactivated accounts are caught too.
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd "$script_dir/../../../.." && pwd)"
candidates="$(mktemp)"
trap 'rm -f "$candidates"' EXIT

cd "$repo_root"
cargo run -q --bin non_followers -- --recheck-disabled --include-excluded --output "$candidates" >/dev/null

usernames="$(grep -o 'instagram\.com/[^/[:space:]]*' "$candidates" | sed 's|instagram\.com/||; s/.*/"&"/' | paste -sd, -)"
echo "const usernames = [$usernames];"
cat "$script_dir/check_profiles.js"
