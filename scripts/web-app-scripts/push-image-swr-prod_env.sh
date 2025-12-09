#!/bin/bash
set -euo pipefail

echo "=================================================="
echo " STARTING WEB APP PUSH SCRIPT..."
echo "=================================================="

# ----------------------------------------
# Validate metadata file
# ----------------------------------------
META_FILE="build_output/image_metadata.env"

if [ ! -f "$META_FILE" ]; then
  echo "ERROR: image_metadata.env not found!"
  exit 1
fi

echo "Using metadata file: $META_FILE"

# ----------------------------------------
# Load IMAGE_TAG
# ----------------------------------------
IMAGE_TAG=$(grep '^IMAGE_TAG=' "$META_FILE" | cut -d'=' -f2)
if [ -z "$IMAGE_TAG" ]; then
  echo "ERROR: IMAGE_TAG not found in metadata file!"
  exit 1
fi

echo "Resolved IMAGE_TAG=$IMAGE_TAG"

# ----------------------------------------
# Display the web-app image
# ----------------------------------------
SERVICE="web-app"

echo "Service to push: $SERVICE"

# ----------------------------------------
# Authenticate with Huawei Cloud SWR
# ----------------------------------------
echo "Logging into Huawei SWR..."
echo "${HUAWEI_SWR_PASSWORD}" | docker login \
  -u "${SWR_REGION}@${HUAWEI_SWR_USERNAME}" \
  --password-stdin "${SWR_REGISTRY_URL}"

if [ $? -ne 0 ]; then
  echo "Huawei SWR login failed. Check credentials."
  exit 1
else
  echo "Successfully authenticated with Huawei SWR."
fi

# ----------------------------------------
# Prepare image_output directory
# ----------------------------------------
rm -rf image_output || true
mkdir -p image_output
> image_output/built_images.txt
> image_output/image_map.csv

echo "${IMAGE_TAG}" > image_output/image_tag.txt
echo "image_output initialized."

# ----------------------------------------
# Tag & Push image
# ----------------------------------------
LOCAL_IMAGE="${SERVICE}:${IMAGE_TAG}"
REMOTE_IMAGE="${SWR_REGISTRY_URL}/${SWR_ORGANIZATION_NAME}/${SERVICE}:${IMAGE_TAG}"

echo "--------------------------------------------------"
echo "Processing image: ${LOCAL_IMAGE}"

if ! docker image inspect "${LOCAL_IMAGE}" >/dev/null 2>&1; then
  echo "ERROR: Local image ${LOCAL_IMAGE} not found!"
  exit 1
fi

echo "Tagging → ${REMOTE_IMAGE}"
docker tag "${LOCAL_IMAGE}" "${REMOTE_IMAGE}"

echo "Pushing → ${REMOTE_IMAGE}"
docker push "${REMOTE_IMAGE}"

echo "${REMOTE_IMAGE}" >> image_output/built_images.txt
echo "${SERVICE},${REMOTE_IMAGE}" >> image_output/image_map.csv

# ----------------------------------------
# Update Helm values
# ----------------------------------------
VALUES_FILE="${HELM_WEB_REPO_PATH}/${SERVICE}/values-${BRANCH_ENV}.yaml"  

if [[ -f "$VALUES_FILE" ]]; then
    echo "Found values file: $VALUES_FILE"

    echo "--------------------------------------------------"
    echo "DEBUG: Before update — image block:"
    yq e '.image' "$VALUES_FILE"

    echo "Updating image.repository and image.tag..."
    yq e -i ".image.repository = \"${SWR_REGISTRY_URL}/${SWR_ORGANIZATION_NAME}/${SERVICE}\"" "$VALUES_FILE"
    yq e -i ".image.tag = \"${IMAGE_TAG}\"" "$VALUES_FILE"

    echo "Updated Helm image block:"
    yq e '.image' "$VALUES_FILE"
else
    echo "Helm values file not found: $VALUES_FILE"
    echo "Skipping Helm update."
fi


echo "Ensuring build_output/ is excluded..."
git status --ignored | grep "build_output" || echo "build_output not staged."

echo "=================================================="
echo "WEB APP PUSH SCRIPT COMPLETE"
echo "=================================================="
