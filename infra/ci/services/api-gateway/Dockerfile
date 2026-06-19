ARG REGISTRY=ghcr.io/kvads
ARG TAG=latest
FROM ${REGISTRY}/api-gateway:${TAG}

HEALTHCHECK --interval=5s --timeout=3s --retries=5 \
  CMD curl -f http://localhost:4000/health || exit 1
