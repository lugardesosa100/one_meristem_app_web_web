#!/bin/bash
set -euo pipefail

# ============================================================
# 1. Setup Paths + Output Directory
# ============================================================
OUTDIR="build_output"
mkdir -p "${OUTDIR}"

GIT_SHA="${GITHUB_SHA:-$(git rev-parse --short HEAD)}"
RUN_NUM="${GITHUB_RUN_NUMBER:-local}"
IMAGE_TAG="${GIT_SHA}-${RUN_NUM}"
FRONTEND_DIR="web-app"

echo "Using image tag: ${IMAGE_TAG}"

# ============================================================
# 2. Install Docker if missing
# ============================================================
echo "Checking Docker installation..."
if ! command -v docker &> /dev/null; then
  echo "Docker not found — installing..."

  sudo apt update -y
  sudo apt install -y \
    git curl wget apt-transport-https \
    ca-certificates gnupg lsb-release software-properties-common

  curl -fsSL https://get.docker.com | sudo bash
  sudo usermod -aG docker $USER
  echo "Docker installation complete."
else
  echo "Docker already installed."
fi

# ============================================================
# 3. Detect Frontend Change 
# ============================================================
if [ -z "${WEBAPP_SERVICES:-}" ] || [ "${WEBAPP_SERVICES}" = "false" ]; then
    echo "No frontend changes detected → Skipping build."
    echo "FRONTEND_SKIPPED=true" > "${OUTDIR}/image_metadata.env"
    exit 0
fi

echo "Frontend changes detected → building web-app image."

# ============================================================
# 4. Validate Dockerfile Exists
# ============================================================
if [ ! -f "${FRONTEND_DIR}/Dockerfile" ]; then
    echo "ERROR: Dockerfile missing in ${FRONTEND_DIR}/"
    exit 1
fi

# ============================================================
# 5. Build Frontend Image Using Dockerfile
# ============================================================
echo "---------------------------------------------"
echo "Building frontend Docker image..."
echo "---------------------------------------------"

cd "${FRONTEND_DIR}"

# Your pipeline will inject required API variables as secrets
docker build \
  --build-arg NEXT_PUBLIC_API_BASE_URL="${NEXT_PUBLIC_API_BASE_URL:-}" \
  --build-arg NODE_ENV=production \
  -t "web-app:${IMAGE_TAG}" .

cd - > /dev/null

echo "Frontend image built: frontend-web:${IMAGE_TAG}"


# ----------------------------------------
# Save metadata for CI / CD Push Job consumption
# ----------------------------------------
META_FILE="${OUTDIR}/image_metadata.env"

# 1. Write the frontend image reference
echo "FRONTEND_IMAGE=web-app" > "${META_FILE}"
echo "FRONTEND_IMAGE_TAG=${IMAGE_TAG}" >> "${META_FILE}"

# 2. Write a unified IMAGE_TAG for pipelines still reading this variable
echo "IMAGE_TAG=${IMAGE_TAG}" >> "${META_FILE}"

echo "---------------------------------------------"
echo "Frontend build complete!"
echo "Metadata written to: ${META_FILE}"
echo "---------------------------------------------"
