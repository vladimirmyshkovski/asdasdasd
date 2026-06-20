ARG REGISTRY=ghcr.io/kvads
ARG TAG=latest
FROM ${REGISTRY}/auth-service:${TAG}

HEALTHCHECK --interval=5s --timeout=3s --retries=5 \
  CMD curl -f http://localhost:4001/health || exit 1
