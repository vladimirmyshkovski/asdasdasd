import type { APIRoute } from 'astro';
import { checkAuthCookie } from '../utils';

// const cookie = Astro.request.headers.get("cookie");
const URL = 'http://localhost:4000';

export const GET: APIRoute = async ({ params, request, redirect, cookies }) => {
  console.log('cookies', cookies);
  const isAuth = checkAuthCookie(cookies);
  // return new Response(null, {
  //   status: 404,
  //   statusText: 'Not found'
  // });

  return redirect(URL, 301);
};
