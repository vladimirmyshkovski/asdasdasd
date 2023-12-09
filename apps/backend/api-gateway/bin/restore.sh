#!/usr/bin/env bash
docker-compose exec -T postgres gunzip -c ./backups/DUMP.sql.gz > ./backups/DUMP.sql
docker-compose exec -T postgres dropdb -h postgres -U prisma food
docker-compose exec -T postgres createdb -h postgres -U prisma -O prisma food
docker-compose exec -T postgres psql -h postgres -d food -U prisma -f ./backups/DUMP.sql