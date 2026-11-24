#!/usr/bin/env bash
set -euo pipefail

base="${QYVORA_AI_BETA_BASE_URL:-https://github.com/QYVORA/qyvora-ai-releases/releases/download/v0.3.0-beta.2}"
version="0.3.0"
archive="qyvora-ai_${version}_linux_amd64.tar.gz"
checksums="qyvora-ai_${version}_checksums.txt"
install_dir="${QYVORA_AI_BETA_INSTALL_DIR:-$HOME/.local/bin}"
tmp="$(mktemp -d)"

cleanup() {
  rm -rf "$tmp"
}
trap cleanup EXIT

curl -fsSL "${base}/${archive}" -o "${tmp}/${archive}"
curl -fsSL "${base}/${checksums}" -o "${tmp}/${checksums}"
(cd "$tmp" && grep "  ${archive}$" "$checksums" | sha256sum -c --status)
tar -xzf "${tmp}/${archive}" -C "$tmp"
mkdir -p "$install_dir"
install -m 0755 "${tmp}/qyvora-ai" "${install_dir}/qyvora-ai"

printf 'Installed %s/qyvora-ai\n' "$install_dir"
case ":$PATH:" in
  *":$install_dir:"*) ;;
  *) printf 'Add %s to PATH to use qyvora-ai.\n' "$install_dir" ;;
esac
