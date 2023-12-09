###################
# BUILD FOR LOCAL DEVELOPMENT
###################

FROM node:18-alpine As development

WORKDIR /usr/src/app

ARG GITLAB_AUTH_TOKEN

COPY --chown=node:node package*.json ./
COPY --chown=node:node yarn.lock ./yarn.lock
COPY --chown=node:node .npmrc ./.npmrc

RUN yarn

COPY --chown=node:node . .

USER node

###################
# BUILD FOR PRODUCTION
###################

FROM node:18-alpine As build

WORKDIR /usr/src/app

ARG GITLAB_AUTH_TOKEN

COPY --chown=node:node package*.json ./
COPY --chown=node:node yarn.lock ./yarn.lock
COPY --chown=node:node .npmrc ./.npmrc
COPY --chown=node:node --from=development /usr/src/app/node_modules ./node_modules
COPY --chown=node:node . .

RUN apk update && apk add curl bash unzip build-base autoconf automake libtool make g++
ENV PROTOBUF_VERSION 3.19.4
ENV PROTOBUF_URL https://github.com/google/protobuf/releases/download/v"$PROTOBUF_VERSION"/protobuf-cpp-"$PROTOBUF_VERSION".zip
RUN curl --silent -L -o protobuf.zip "$PROTOBUF_URL" && \
    unzip protobuf.zip && \
    cd protobuf-"$PROTOBUF_VERSION" && \
    ./configure && \
    make -j$(nproc) && \
    make install && \
    cd .. && rm protobuf.zip

# RUN yarn proto:generate
# RUN yarn prisma:generate
RUN yarn prebuild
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
