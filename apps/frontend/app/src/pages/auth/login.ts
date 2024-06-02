import type { APIRoute } from 'astro';

// const cookie = Astro.request.headers.get("cookie");
const URL = 'http://localhost:4000';

export const GET: APIRoute = async ({ params, request, redirect, cookies }) => {
  const authToken = cookies.get('edgedb-auth-token');
  console.log('authToken', authToken);
  // const token = getCookie(cookie, process.env.COOKIE_PREFIX || 'edgedb-auth-token');
  // const isAuth = checkAuthCookie(cookies);
  // return new Response(null, {
  //   status: 404,
  //   statusText: 'Not found'
  // });

  return redirect(URL, 301);
};
