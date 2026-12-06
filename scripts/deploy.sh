#!/usr/bin/env bash
# Publishes dist/ to S3 and invalidates CloudFront.
# Run from AWS CloudShell (or any shell with AWS credentials).
# Required environment: SITE_BUCKET, CLOUDFRONT_DISTRIBUTION_ID. No defaults, by design.
# The previous site lives under the "old/" prefix of the same bucket and is never touched.
set -euo pipefail

: "${SITE_BUCKET:?SITE_BUCKET is not set}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?CLOUDFRONT_DISTRIBUTION_ID is not set}"

cd "$(dirname "$0")/.."
[ -d dist ] || { echo "dist/ is missing: run npm run build" >&2; exit 1; }

aws s3 sync dist/ "s3://${SITE_BUCKET}/" --delete --exclude "old/*" \
  --cache-control "public,max-age=300"
aws cloudfront create-invalidation --distribution-id "${CLOUDFRONT_DISTRIBUTION_ID}" --paths "/*"
