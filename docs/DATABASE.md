# Database

## Gel

Primary database for all services using Gel's built-in authentication (`ext::auth`).

### Schema Location
`apps/backend/database/` - Gel schema and migrations

### Services Using Gel
- **auth-service**: User authentication, sessions
- **cms-service**: Content, Plans, Publications, Orders

### Authentication
- Uses Gel `ext::auth` for built-in authentication
- JWT tokens for service-to-service communication

---

## Redis

Used for caching and job queues.

### Services
- **auth-service**: Token cache
- **cms-service**: Bull queue backend
- **payment-service**: Job queue backend
- **pexels-module**: API response cache

---

## MongoDB

### telegram-service
Uses MongoDB for Telegram bot data (apps, bots, channels, posts).

---

## Kafka / MQTT / NATS

Used by **telegram-service** for message queue and event streaming.
