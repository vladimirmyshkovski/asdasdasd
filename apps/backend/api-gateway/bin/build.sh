#!/usr/bin/env bash
docker build 
  --pull
  --build-arg http_proxy=$http_proxy
  --build-arg https_proxy=$https_proxy
  --build-arg no_proxy=$no_proxy
  --cache-from $CI_REGISTRY_IMAGE:latest
  --label "org.opencontainers.image.title=$CI_PROJECT_TITLE"
  --label "org.opencontainers.image.url=$CI_PROJECT_URL"
  --label "org.opencontainers.image.created=$CI_JOB_STARTED_AT"
  --label "org.opencontainers.image.revision=$CI_COMMIT_SHA"
  --label "org.opencontainers.image.version=$CI_COMMIT_REF_NAME"
  --tag $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  --build-arg GITLAB_AUTH_TOKEN=$GITLAB_AUTH_TOKEN
  .