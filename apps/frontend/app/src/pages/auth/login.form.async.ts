import type { APIContext, APIRoute } from 'astro';

export const post: APIRoute = async ({ cookies, params, request }: APIContext) => {
  const response: { email: string; password: string } = await new Response(request.body, {
    headers: { 'Content-Type': 'application/json' }
  }).json();
  //   console.log('email', response.email)
  // response.then(( resp ) => console.log('resp', resp))
  // request.formData().then((response) => console.log(response))
  // add a new cookie
  // request.text().then((response) => console.log('response', response))
  // console.log('params', params)
  // console.log('post async')
  cookies.set('user-id', '1', {
    path: '/',
    maxAge: 2592000
  });

  return {
    body: JSON.stringify({
      ok: true,
      user: 1
    })
  };
};
