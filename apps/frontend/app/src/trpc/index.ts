import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../../../api-gateway/src/trpc/trpc.router';
import { getToken } from '@store/auth';
// export let token: string;

export const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:4000/trpc', // you should update this to use env variables
      headers: (r) => {
        const token = getToken();
        console.log('token in header', token);
        // const asd = Astro.cookies.get('asd');
        // console.log('asd', asd);
        console.log('r', r);
        return {
          Authorization: token
        };
      },
      fetch(url, options) {
        return fetch(url, {
          ...options,
          credentials: 'include'
        });
      }
    })
  ]
});
// trpc.

/*
const { success, error } = await trpc.publications.createPublication.mutate({TRPCClientError
  post: '',
  plan: '',
  startAt: '',
  endAt: ''
});
*
*/
