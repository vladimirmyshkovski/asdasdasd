import { getAuth } from '../store/auth';
export async function request(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  uri: string,
  body: unknown,
  query: Record<string, string>
): Promise<any> {
  const { token } = getAuth();
  const url = new URL('http://localhost:4000' + uri);
  url.search = new URLSearchParams(query).toString();
  const params: RequestInit = {
    method,
    // Required for content to be correctly parsed by NestJS
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  };

  // Setting a body is forbidden on GET requests
  if (method !== 'GET') {
    params.body = JSON.stringify(body);
  }

  return fetch(url.toString(), params).then((res) => {
    // Handle failed requests
    if (!res.ok) {
      throw Error(res.statusText);
    }

    return res.json();
  });
}
