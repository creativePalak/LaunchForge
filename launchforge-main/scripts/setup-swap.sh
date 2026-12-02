#!/usr/bin/env bash
# Run once on the EC2 host (not inside Docker) before building.
# t3.small has only 2GB RAM and no swap by default -- `next build` with
# Turbopack on Next.js 16 regularly needs 2-4GB+, so the build gets silently
# killed by the kernel OOM killer (looks like it just "hangs then dies").
set -euo pipefail

SWAP_FILE="/swapfile"
SWAP_SIZE_GB=4

if swapon --show | grep -q "$SWAP_FILE"; then
  echo "Swap already active at $SWAP_FILE, skipping."
  exit 0
fi

sudo fallocate -l "${SWAP_SIZE_GB}G" "$SWAP_FILE" || sudo dd if=/dev/zero of="$SWAP_FILE" bs=1M count=$((SWAP_SIZE_GB * 1024))
sudo chmod 600 "$SWAP_FILE"
sudo mkswap "$SWAP_FILE"
sudo swapon "$SWAP_FILE"

# Persist across reboots
if ! grep -q "$SWAP_FILE" /etc/fstab; then
  echo "$SWAP_FILE none swap sw 0 0" | sudo tee -a /etc/fstab
fi

# Favor keeping processes alive over aggressively swapping (still lets the
# build survive instead of getting killed)
sudo sysctl vm.swappiness=10
echo "vm.swappiness=10" | sudo tee -a /etc/sysctl.conf

free -h
echo "Swap enabled. You can now run: docker compose build"
