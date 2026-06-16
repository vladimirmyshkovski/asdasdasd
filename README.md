## Description

Stack:

1.  Framework for backend: [Nest](https://github.com/nestjs/nest)
2.  Framework for frontend: [Astro](https://astro.build/)
3.  Database: [Gel](https://www.gel-data.com/)

## Installation

### Database:

Create database:

```bash
$ cd apps/backend/database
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

## For AI agents

- [AGENTS.md](./AGENTS.md) — agent workflow and conventions
- [docs/AGENT_RULES.md](./docs/AGENT_RULES.md) — detailed agent rules (docs priority, trash cleanup, dependencies)
- [TASKS/_WORKFLOW.md](./TASKS/_WORKFLOW.md) — task creation and branch rules
- [docs/ONBOARDING.md](./docs/ONBOARDING.md) — project onboarding guide

## For contributors

- [CONTRIBUTING.md](./CONTRIBUTING.md) — git workflow and commit conventions
- [docs/INDEX.md](./docs/INDEX.md) — documentation index
- [TASKS/](./TASKS/) — task tracking
