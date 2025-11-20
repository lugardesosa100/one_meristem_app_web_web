#!/bin/bash
set -e

echo "=================================================="
echo " FRONTEND PUSH SCRIPT FOR PROD ENV (web-app)"
echo "=================================================="

# ----------------------------------------
# Validate IMAGE_TAG
# ----------------------------------------
if [ -z "$IMAGE_TAG" ]; then
  echo "ERROR: IMAGE_TAG is not set. The build script must export IMAGE_TAG."
  exit 1
fi

echo "Using IMAGE_TAG=${IMAGE_TAG}"

# ----------------------------------------
# Validate that the frontend image exists
# ----------------------------------------
if ! docker image inspect "web-app:${IMAGE_TAG}" > /dev/null 2>&1; then
  echo "ERROR: Frontend image web-app:${IMAGE_TAG} not found locally."
  exit 1
fi

echo "Frontend image detected: web-app:${IMAGE_TAG}"

# ----------------------------------------
# Login to Huawei SWR
# ----------------------------------------
echo "Logging into Huawei SWR..."
echo "${HUAWEI_SWR_PASSWORD}" | docker login \
  -u "${SWR_REGION}@${HUAWEI_SWR_USERNAME}" \
  --password-stdin "${SWR_REGISTRY_URL}"

if [ $? -ne 0 ]; then
  echo "ERROR: Failed to authenticate to SWR"
  exit 1
fi
echo "Successfully authenticated to Huawei SWR."

# ----------------------------------------
# Prepare directory for metadata output
# ----------------------------------------
rm -rf image_output || true
mkdir -p image_output

# Initialize output files
echo "${IMAGE_TAG}" > image_output/image_tag.txt
> image_output/built_images.txt
> image_output/image_map.csv

echo "Created image_output/ metadata folder."

# ----------------------------------------
# TAG & PUSH THE FRONTEND IMAGE
# ----------------------------------------
FULL_IMAGE_REF="${SWR_REGISTRY_URL}/${SWR_ORGANIZATION_NAME}/web-app:${IMAGE_TAG}"

echo "Tagging frontend image..."
docker tag "web-app:${IMAGE_TAG}" "${FULL_IMAGE_REF}"

echo "Pushing image to SWR..."
docker push "${FULL_IMAGE_REF}"

echo "Storing pushed image metadata..."
echo "${FULL_IMAGE_REF}" >> image_output/built_images.txt
echo "web-app,${FULL_IMAGE_REF}" >> image_output/image_map.csv

echo "Frontend image successfully pushed!"
echo "Pushed image reference: ${FULL_IMAGE_REF}"

# ----------------------------------------
# UPDATE HELM VALUES
# ----------------------------------------
VALUES_FILE="${HELM_WEB_REPO_PATH}/web-app/values-${BRANCH_ENV}.yaml"

echo "--------------------------------------------------"
echo "Updating Helm chart for frontend..."

if [[ -f "$VALUES_FILE" ]]; then
    echo "Found Helm values file: $VALUES_FILE"

    echo "Before update:"
    yq e '.image' "$VALUES_FILE" || true

    echo "Updating Helm image repository and tag..."
    yq e -i ".image.repository = \"${SWR_REGISTRY_URL}/${SWR_ORGANIZATION_NAME}/web-app\"" "$VALUES_FILE"
    yq e -i ".image.tag = \"${IMAGE_TAG}\"" "$VALUES_FILE"

    echo "After update:"
    yq e '.image' "$VALUES_FILE"
else
    echo "WARNING: Helm values file not found:"
    echo "  ${VALUES_FILE}"
    echo "Skipping Helm update."
fi

# ----------------------------------------
# GIT SIMULATION (NO PUSH)
# ----------------------------------------
echo "=================================================="
echo " GIT DRY-RUN (NO COMMIT, NO PUSH)"
echo "=================================================="

git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"

echo "Current Git Status:"
git status

echo "Would stage:"
echo " - charts/"
echo " - argocd/"
echo " - scripts/"

for DIR in charts argocd scripts web-app; do
  if [ -d "$DIR" ]; then
    echo "Would stage: $DIR"
    git add -n "$DIR" || true
  fi
done

echo "Ensuring build_output/ is ignored..."
git status --ignored | grep "build_output" || true

echo "=================================================="
echo " FINISHED — No Git push performed (dry-run mode)."
echo "=================================================="
