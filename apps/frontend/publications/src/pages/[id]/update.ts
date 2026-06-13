export async function PUT({ cookies, params, request }) {
  const id = params.id;
  const formData = await request.formData();
  const color = formData.get('color') as string;
  const notification = {
    notification: {
      message: `Here Is A Message from #${id}`,
      type: 'error',
      delay: 3000
    }
  };
  console.log('put 2');
  const response = await fetch(`http://localhost:4322/${id}/form`);
  const html = await response.text(); // '<input type="checkbox" id="modal-input" class="modal-toggle hidden" />';
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      'HX-Trigger': JSON.stringify(notification),
      'HX-Trigger-After-Settle': 'updated:1'
    }
  });
}
