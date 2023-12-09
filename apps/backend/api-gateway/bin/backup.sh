#!/usr/bin/env bash
docker-compose exec postgres pg_dump "host=postgres port=5432 dbname=food user=prisma password=topsecret" | gzip > ./backups/DUMP.sql.gz