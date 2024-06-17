import { APIRoute } from 'astro';
import { presignedPutObject } from '@kvads/gql/src/index';
import { getCookie } from '@utils/cookies';

export const GET: APIRoute = async ({ params, props, request, redirect, cookies }) => {
  const objectName = params.name || '';
  const token = getCookie(request.headers.get('cookie'), 'edgedb-auth-token') || '';
  const bucketName = 'bucket';
  try {
    const response = await presignedPutObject(
      { presignedPutObject: { bucketName, objectName } },
      { token }
    );
    const url = response?.url;
    return new Response(JSON.stringify({ url }), {
      status: 200
    });
  } catch (error) {
    console.log('error', error);
    return new Response(JSON.stringify({}), {
      status: 400
    });
  }
};
