import type { APIRoute } from 'astro';
const URL = 'http://localhost:4000';

export const GET: APIRoute = async ({ params, request, redirect, cookies }) => {
  // const authToken = cookies.get('edgedb-auth-token');
  return redirect(URL, 301);
};
