###################
# BUILD FOR LOCAL DEVELOPMENT
###################

FROM node:18-alpine As development

ARG GITLAB_AUTH_TOKEN
ENV GITLAB_AUTH_TOKEN=$GITLAB_AUTH_TOKEN

WORKDIR /usr/src/app

COPY --chown=node:node package*.json ./
COPY --chown=node:node yarn.lock ./yarn.lock

RUN yarn

COPY --chown=node:node . .

USER node

###################
# BUILD FOR PRODUCTION
###################

FROM node:18-alpine As build

ARG GITLAB_AUTH_TOKEN
ENV GITLAB_AUTH_TOKEN=$GITLAB_AUTH_TOKEN

WORKDIR /usr/src/app

COPY --chown=node:node package*.json ./
COPY --chown=node:node yarn.lock ./yarn.lock

COPY --chown=node:node --from=development /usr/src/app/node_modules ./node_modules

COPY --chown=node:node . .

RUN yarn build

ENV NODE_ENV production

RUN yarn --only=production && yarn cache clean --force

USER node

###################
# PRODUCTION
###################

FROM node:18-alpine As production

COPY --chown=node:node --from=build /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=build /usr/src/app/dist ./dist

CMD [ "node", "dist/main.js" ]
