const onRequest = async (context, next) => {
  const response = await next();
  let html = await response.text();
  const headers = context.request.headers;
  if (headers.get("custom-header") || headers.get("hx-request")) {
    console.log("hx-request", context.request.headers.get("hx-request"));
    html = html.replace(/<style(.*)<\/style>/s, "");
    html = html.replace(/<script(.*)<\/script>/s, "");
  }
  return new Response(html, {
    status: 200,
    headers: response.headers
  });
};

export { onRequest };
