import { setToken } from '@store/auth';
import type { APIContext } from 'astro';
import { trpc } from '../../trpc';
import { authController } from '../../sdk/authModule';

const BASE_URL = 'http://localhost:4000';

export async function POST({ cookies, params, request }: APIContext) {
  console.log('123');
  const formData = await request.formData();
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  console.log('email', email, 'password', password);
  const notification = {
    notification: { message: 'Here Is A Message', type: 'error', delay: 3000 }
  };
  if (email && password) {
    console.log('321');
    try {
      const res = await authController.signin(
        {},
        {
          email,
          password
        }
      );
      console.log('res', res);
    } catch (error) {
      console.error('error', error);
    }
    const { success, error } = await trpc.auth.signin.mutate({ email, password });
    if (success) {
      const { accessToken, refreshToken } = success;
      setToken(accessToken);
      cookies.set('ourAppAccessToken', accessToken, {
        path: '/',
        maxAge: 2592000
      });
      cookies.set('ourAppRefreshToken', refreshToken, {
        path: '/',
        maxAge: 2592000
      });
      return new Response(null, {
        status: 301,
        headers: {
          Location: '/dashboard',
          'HX-Trigger': JSON.stringify(notification)
        }
      });
    } else {
      return new Response(null, {
        status: 301,
        headers: {
          Location: '/auth/signin'
        }
      });
    }
  } else {
    // const body = JSON.stringify({ message: 'Invalid email or password' });
    return new Response(null, { status: 400 });
  }
}
