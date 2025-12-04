#!/bin/bash
set -e

# ============================================================
# 1. Setup IMAGE TAG
# ============================================================
if [ -z "$IMAGE_TAG" ]; then
  IMAGE_TAG=$(echo "${GITHUB_SHA}" | cut -c1-7)-${GITHUB_RUN_NUMBER}
fi
echo "Using image tag: $IMAGE_TAG"
export IMAGE_TAG

APP_NAME="web-app"
PACK_BUILDER="paketobuildpacks/builder:base"

# ============================================================
# 2. Ensure Docker Installed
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
  echo "Docker installed successfully."
else
  echo "Docker already installed."
fi

# # ============================================================
# # 3. Install Pack CLI
# # ============================================================
# echo "Checking pack CLI..."
# if ! command -v pack &> /dev/null; then
#   echo "Installing pack CLI..."
#   sudo add-apt-repository -y ppa:cncf-buildpacks/pack-cli
#   sudo apt-get update -y
#   sudo apt-get install -y pack-cli
# else
#   echo "pack CLI already installed."
# fi

# ----------------------------------------
# 4: Detect Frontend Change between branches
# ----------------------------------------
CHANGED_FRONTEND=$(git diff --name-only "origin/${BASE_BRANCH}"..."origin/${HEAD_BRANCH}" | grep "^web-app/" || true)

if [ -z "$CHANGED_FRONTEND" ]; then
  echo "No frontend changes detected — skipping frontend build."
  echo "FRONTEND_SKIPPED=true" > build_output/frontend_status.env
  exit 0
else
  echo "Frontend changes detected — rebuilding image."
fi

# ============================================================
# 5. Build Frontend App Using Pack (Cloud Native Buildpacks)
# ============================================================
echo "---------------------------------------------"
echo "Building frontend web application container..."
echo "---------------------------------------------"

echo "Docker Version: \$(docker --version)"
echo ""

cd web-app
# Verify Dockerfile exists in repo
if [ ! -f "Dockerfile" ]; then
    echo "ERROR: Dockerfile not found in web-app/"
    echo "Please ensure Dockerfile is committed to the repository"
    exit 1
fi

echo "Building web-app image with Docker for Staging..."

docker build \
  --build-arg NEXT_PUBLIC_API_BASE_URL=${{ secrets.NEXT_PUBLIC_API_BASE_URL }} \
  --build-arg NODE_ENV=production \
  -t web-app:${IMAGE_TAG} .

cd ..


# ============================================================
# 6. Export Build Metadata
# ============================================================
mkdir -p build_output
echo "IMAGE_TAG=${IMAGE_TAG}" > build_output/image_metadata.env

echo "---------------------------------------------"
echo "Frontend build completed successfully!"
echo "Image: web-app:${IMAGE_TAG}"
echo "Metadata saved to build_output/image_metadata.env"
echo "---------------------------------------------"
