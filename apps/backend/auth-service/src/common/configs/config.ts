import type { Config } from './config.interface';

const config: Config = {
  nest: {
    host: `${process.env.MESSAGE_SERVICE_HOST}`,
    port: parseInt(`${process.env.MESSAGE_SERVICE_PORT}`),
  },
  cors: {
    enabled: false,
  },
  security: {
    expiresIn: '1d',
    refreshIn: '7d',
    bcryptSaltOrRound: 10,
  },
};

export default (): Config => config;

/*
 *
 *
    smsService: {
      accountSid: `${process.env.TWILIO_ACCOUNT_SID}`,
      authToken: `${process.env.TWILIO_AUTH_TOKEN}`,
      senderNumber: `${process.env.TWILIO_PHONE_NUMBER}`,
    },
    emailService: {
      senderEmail: `${process.env.SENDGRID_SENDER_EMAIL}`,
    },
  },
 *
 * */
