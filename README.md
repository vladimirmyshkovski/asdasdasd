## Description

Stack:

1.  Framework for backend: [Nest](https://github.com/nestjs/nest)
2.  Framework for frontend: [Astro](https://astro.build/)
3.  Database: [Gel](https://www.gel-data.com/)

## Installation

### Database:

Create database:

```bash
$ cd apps/backend/datatbase
$ gel project init
$ gel instance credentials --json
```

Link microservice:

```bash
$ cd apps/backend/${SERVICE_NAME}
$ gel instance link
$ gel project init
```

### Backend and frontend

```bash
$ pnpm install

```

## Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Test

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
