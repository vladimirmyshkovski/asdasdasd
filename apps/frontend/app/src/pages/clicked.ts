export async function post({ cookies, params, request }) {
  const notification = {
    notification: { message: 'Here Is A Message', type: 'error', delay: 3000 }
  };
  return new Response(
    `<button hx-post="/clicked" hx-swap="outerHTML">
      Don't click me again
     </button>`,
    {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'HX-Trigger': JSON.stringify(notification)
      }
    }
  );
}
