import type { APIContext } from 'astro';

const BASE_URL = 'http://localhost:4000'

export async function post({ cookies, params, request }: APIContext) {
  const formData = await request.formData()
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  if (email && password) {
    const response = await fetch(
      BASE_URL + '/' + 'auth/signup',
      { method: 'POST' }
    )
    const { accessToken, refreshToken }:{
      accessToken: string;
      refreshToken: string;
    } = await response.json()
    cookies.set('ourAppAccessToken', accessToken, {
      path: '/',
      maxAge: 2592000,
    });    
    return new Response(null, {
      status: 301,
      headers: {
        Location: '/dashboard',
      },
    });
  } else {
    const body = JSON.stringify({ message: 'Invalid email or password' });
    return new Response(body, { status: 400 });
  }
}