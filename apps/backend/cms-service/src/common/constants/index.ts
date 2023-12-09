export const defaultURL = process.env.RABBITMQ_HOST
  ? `amqp://${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`
  : 'amqp://localhost:5672';
