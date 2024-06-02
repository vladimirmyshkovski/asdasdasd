import { createServer } from 'node:http';
import { SERVER_PORT } from './config';
import { getRequestUrl } from './base';
import { handleUiSignUp, handleSignUp } from './signup';
import { handleUiSignIn, handleSignIn } from './signin';
import { handleVerify } from './verify';
import { handleCallback } from './callback';
import { handleUiResetPassword, handleResetPassword } from './resetPassword';
import { handleSendPasswordResetEmail } from './sendPasswordEmail';
import { handleIdentity } from './identity';

const server = createServer(async (req, res) => {
  const requestUrl = getRequestUrl(req);

  console.log('asdasd');

  switch (requestUrl.pathname) {
    case '/auth/identity': {
      await handleIdentity(req, res);
      break;
    }

    case '/auth/callback': {
      await handleCallback(req, res);
      break;
    }

    case '/auth/ui/signin': {
      await handleUiSignIn(req, res);
      break;
    }

    //     case '/auth/signin': {
    //       await handleSignIn(req, res);
    //       break;
    //     }

    case '/auth/ui/signup': {
      await handleUiSignUp(req, res);
      break;
    }

    //     case '/auth/signup': {
    //       await handleSignUp(req, res);
    //       break;
    //     }

    //     case '/auth/verify': {
    //       await handleVerify(req, res);
    //       break;
    //     }

    //     case '/auth/send-password-reset-email': {
    //       await handleSendPasswordResetEmail(req, res);
    //       break;
    //     }

    //     case '/auth/ui/reset-password': {
    //       await handleUiResetPassword(req, res);
    //       break;
    //     }

    //     case '/auth/reset-password': {
    //       await handleResetPassword(req, res);
    //       break;
    //     }

    default: {
      res.writeHead(404);
      res.end('Not found!!!!!!!');
      break;
    }
  }
});

server.listen(SERVER_PORT, () => {
  console.log(`HTTP server listening on port ${SERVER_PORT}...`);
});
