#!/usr/bin/env bash
set -Eeuo pipefail

# ------------------------------------------------------------
# Catawiki QA Assignment - One-command setup (macOS/Linux)
#
# What this script does:
# 1) Ensures nvm is available
# 2) Installs & activates Node version from .nvmrc
# 3) Installs npm dependencies
# 4) Installs Playwright browsers + OS deps (Linux)
#
# Usage:
#   bash setup.sh
# ------------------------------------------------------------

error() {
  echo
  echo "ERROR: $1" >&2
  echo
  exit 1
}

info() {
  echo "==> $1"
}

# Show a helpful hint if something fails unexpectedly
trap 'error "Setup failed on line $LINENO. See the output above for details."' ERR

info "Catawiki QA Assignment setup starting..."

# 1) Check for nvm
if ! command -v nvm >/dev/null 2>&1; then
  echo
  echo "nvm is not available in this shell."
  echo
  echo "Install nvm:"
  echo "  https://github.com/nvm-sh/nvm#installing-and-updating"
  echo
  echo "Then reopen your terminal (or source your profile) and re-run:"
  echo "  bash setup.sh"
  echo
  exit 1
fi

# 2) Ensure .nvmrc exists
if [ ! -f ".nvmrc" ]; then
  error ".nvmrc not found. Run this script from the repository root."
fi

NODE_VERSION="$(cat .nvmrc | tr -d '[:space:]')"
if [ -z "$NODE_VERSION" ]; then
  error ".nvmrc is empty. It must contain a Node version like: 22.20.0"
fi

info "Installing Node.js $NODE_VERSION via nvm"
nvm install

info "Activating Node.js $NODE_VERSION"
nvm use

info "Node version:"
node -v

info "npm version:"
npm -v

# 3) Install dependencies (deterministic install)
info "Installing npm dependencies (npm ci)"
npm ci

# 4) Install Playwright browsers + dependencies
# --with-deps is required on Linux runners; on macOS it is harmless.
info "Installing Playwright browsers (with system deps where applicable)"
npx playwright install --with-deps

info "Setup complete!"
echo
echo "Next steps:"
echo "  npm test"
echo "  npx playwright show-report"
echo
