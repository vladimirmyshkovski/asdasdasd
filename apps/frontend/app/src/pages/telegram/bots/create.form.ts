import type { APIContext } from 'astro';
import { trpc } from '../../,./../../trpc';

export async function post({ cookies, params, request }: APIContext) {
  const formData = await request.formData();
  const apiId = formData.get('apiId') as string;
  const apiHash = formData.get('apiHash') as string;
  const password = formData.get('password') as string;
  const phone = formData.get('phone') as string;
  if (apiId && apiHash && password && phone) {
    const { success, error } = await trpc.telegram.getTelegramApps.query({
      apiId,
      apiHash,
      password,
      phone
    });

    if (successResponse) {
      return new Response(null, {
        status: 301,
        headers: {
          Location: '/telegram/apps/verify'
        }
      });
    } else {
      console.log('errorResponse', errorResponse);
      return new Response(JSON.stringify({ errorResponse }), {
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
