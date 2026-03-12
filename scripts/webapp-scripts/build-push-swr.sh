#!/usr/bin/env bash
# ============================================================
# build-push-swr.sh
# Web App — Docker Build & Push to Huawei SWR
# ============================================================
# Called by CI build_and_push job.
# Reads env vars set by the job:
#   IMAGE_TAG              — tag to apply to the built image
#   SWR_REGISTRY_URL       — e.g. swr.af-south-1.myhuaweicloud.com
#   SWR_ORGANIZATION_NAME
#   HUAWEI_SWR_USERNAME
#   HUAWEI_SWR_PASSWORD
#   NEXT_PUBLIC_API_BASE_URL — injected as Docker build arg (Next.js)
#
# Outputs:
#   .github/ci-artifacts/image_map.csv
#     format: service-name,full-image-ref  (single line)
# ============================================================

set -euo pipefail

# ============================================================
# SECTION 1: Validate required env vars
# ============================================================
echo "============================================================"
echo "SECTION 1: Validate Required Environment Variables"
echo "============================================================"

: "${IMAGE_TAG:?IMAGE_TAG is required}"
: "${SWR_REGISTRY_URL:?SWR_REGISTRY_URL is required}"
: "${SWR_ORGANIZATION_NAME:?SWR_ORGANIZATION_NAME is required}"
: "${HUAWEI_SWR_USERNAME:?HUAWEI_SWR_USERNAME is required}"
: "${HUAWEI_SWR_PASSWORD:?HUAWEI_SWR_PASSWORD is required}"
: "${NEXT_PUBLIC_API_BASE_URL:?NEXT_PUBLIC_API_BASE_URL is required}"

IMAGE_NAME="web-app"
DOCKERFILE_PATH="web-app/Dockerfile"
BUILD_CONTEXT="web-app/"
FULL_IMAGE_REF="${SWR_REGISTRY_URL}/${SWR_ORGANIZATION_NAME}/${IMAGE_NAME}:${IMAGE_TAG}"

echo "Image name    : $IMAGE_NAME"
echo "Image tag     : $IMAGE_TAG"
echo "Image ref     : $FULL_IMAGE_REF"
echo "Registry      : $SWR_REGISTRY_URL"
echo "Organization  : $SWR_ORGANIZATION_NAME"
echo "Dockerfile    : $DOCKERFILE_PATH"
echo "Build context : $BUILD_CONTEXT"

# ============================================================
# SECTION 2: Login to Huawei SWR
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 2: Login to Huawei SWR"
echo "============================================================"

echo "$HUAWEI_SWR_PASSWORD" | docker login \
  "$SWR_REGISTRY_URL" \
  --username "$HUAWEI_SWR_USERNAME" \
  --password-stdin

echo "Login successful."

# ============================================================
# SECTION 3: Prepare ci-artifacts directory
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 3: Prepare ci-artifacts directory"
echo "============================================================"

mkdir -p .github/ci-artifacts
> .github/ci-artifacts/image_map.csv
echo "image_map.csv initialised."

# ============================================================
# SECTION 4: Verify Dockerfile exists
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 4: Verify Dockerfile"
echo "============================================================"

if [ ! -f "$DOCKERFILE_PATH" ]; then
  echo "ERROR: Dockerfile not found at $DOCKERFILE_PATH"
  echo "Ensure web-app/Dockerfile is committed to the repository."
  exit 1
fi

echo "Dockerfile found: $DOCKERFILE_PATH"

# ============================================================
# SECTION 5: Build Docker Image
# Build context: web-app/
# NEXT_PUBLIC_API_BASE_URL is a Next.js public env var baked
# into the static build at image build time — must be a build arg.
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 5: Build Docker Image"
echo "============================================================"
echo "Building $IMAGE_NAME:$IMAGE_TAG..."
echo ""

docker build \
  --tag "$IMAGE_NAME:$IMAGE_TAG" \
  --file "$DOCKERFILE_PATH" \
  --build-arg NEXT_PUBLIC_API_BASE_URL="$NEXT_PUBLIC_API_BASE_URL" \
  --label "git-commit=${GITHUB_SHA:-unknown}" \
  --label "build-date=$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  "$BUILD_CONTEXT"

echo ""
echo "Build complete."
echo "Image details:"
docker images | grep "$IMAGE_NAME" | head -3

# ============================================================
# SECTION 6: Tag & Push to SWR
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 6: Tag & Push to Huawei SWR"
echo "============================================================"

echo "Tagging $IMAGE_NAME:$IMAGE_TAG → $FULL_IMAGE_REF"
docker tag "$IMAGE_NAME:$IMAGE_TAG" "$FULL_IMAGE_REF"

echo "Pushing $FULL_IMAGE_REF..."
docker push "$FULL_IMAGE_REF"

echo "Push complete."

# ============================================================
# SECTION 7: Write image_map.csv
# Single line — web-app is the only service in this repo
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 7: Write image_map.csv"
echo "============================================================"

echo "${IMAGE_NAME},${FULL_IMAGE_REF}" >> .github/ci-artifacts/image_map.csv

echo "=== image_map.csv ==="
cat .github/ci-artifacts/image_map.csv

# ============================================================
# SECTION 8: Summary
# ============================================================
echo ""
echo "============================================================"
echo "SECTION 8: Build Summary"
echo "============================================================"
echo "Service  : $IMAGE_NAME"
echo "Tag      : $IMAGE_TAG"
echo "Image    : $FULL_IMAGE_REF"
echo ""
echo "Build and push completed successfully."
echo "============================================================"

# ============================================================
# SECTION 9: Docker logout
# ============================================================
docker logout "$SWR_REGISTRY_URL" || true
echo "Logged out of SWR."
