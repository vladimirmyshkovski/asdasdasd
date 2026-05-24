import type { APIContext } from 'astro';
// @ts-ignore - trpc not available in frontend
const trpc = { telegram: { createTelegramApp: { mutate: async () => ({ success: false, error: 'unavailable' }) } } };

export async function post({ cookies, params, request }: APIContext) {
  const formData = await request.formData();
  const apiId = formData.get('apiId') as string;
  const apiHash = formData.get('apiHash') as string;
  const password = formData.get('password') as string;
  const phone = formData.get('phone') as string;

  if (apiId && apiHash && password && phone) {
    const { success, error } = await trpc.telegram.createTelegramApp.mutate({
      name: '',
      apiId,
      apiHash,
      password,
      phone
    });

    if (success) {
      return new Response(null, {
        status: 301,
        headers: {
          Location: '/telegram/apps/verify'
        }
      });
    } else {
      console.log('errorResponse', error);
      return new Response(JSON.stringify({ error }), {
        status: 301,
        headers: {
          Location: '/telegram/apps/create'
        }
      });
    }
  } else {
    return new Response(null, { status: 400 });
  }
}
