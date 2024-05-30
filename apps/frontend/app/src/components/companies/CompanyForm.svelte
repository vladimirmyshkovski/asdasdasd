<script>
  let state = "Create";
  let name = "";
  let serverState;

  $: submitting = false;

  function handleServerResponse(ok, msg) {
    serverState = { ok, msg };
  }

  const handleSubmit = async () => {
    console.log({ email, password });

    try {
      submitting = true;

      const response = await fetch(`/api/v1/companies/create`, {
        method: "POST",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      console.log("response", response);

      submitting = false;

      handleServerResponse(true, "");
    } catch (error) {
      console.error(`Eror: ${error}`);
      submitting = false;
      handleServerResponse(
        false,
        "Unable to send your message at the moment.  Please try again later."
      );
    }
  };
</script>

<form
  method="post"
  action="/auth/login.form"
  on:submit|preventDefault={handleSubmit}
  class="form-container"
>
  <div class="card lg:card-side shadow-2xl bg-base-100">
    <div class="card-body">
      <div class="form-control">
        <h1 class="text-2xl font-bold pb-10">Create new company</h1>
        <label class="label" for="email">
          <span class="label-text">Company name</span>
        </label>
        <input
          type="text"
          required
          bind:value={name}
          id="name"
          placeholder="Name"
          class="input input-bordered"
        />
      </div>
      <div class="form-control mt-6">
        <button type="submit" disabled={submitting} class="btn btn-primary">
          {state}
        </button>
      </div>
      <a href="/companies" class="link link-primary text-sm mt-10">
        Back to companies
      </a>
    </div>
  </div>
</form>
