<script>
  let state = "Create";
  let name = "";
  let url = "";
  let serverState;

  $: shortName = url.split("/")[3] || "";
  $: submitting = false;

  function handleServerResponse(ok, msg) {
    serverState = { ok, msg };
  }

  const handleSubmit = async () => {
    console.log({ email, password });

    try {
      submitting = true;

      const response = await fetch(`/auth/login.form.async`, {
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
  action="/channels/create.form"
  on:submit|preventDefault={handleSubmit}
  class="form-container"
>
  <div
    class="card lg:card-side flex-shrink-0 w-full max-w-sm shadow-2xl bg-base-100"
  >
    <div class="card-body">
      <div class="form-control">
        <label class="label" for="email">
          <span class="label-text">Name</span>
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
      <div class="form-control">
        <label class="label" for="url">
          <span class="label-text">URL</span>
        </label>
        <input
          type="text"
          bind:value={url}
          id="url"
          placeholder="URL"
          class="input input-bordered"
        />
      </div>
      <div class="form-control">
        <label class="label" for="shortName">
          <span class="label-text">Short name</span>
        </label>
        <input
          type="text"
          bind:value={shortName}
          disabled
          id="shortName"
          placeholder="Short name"
          class="input input-bordered"
        />
      </div>
      <!-- <label class="label" for="">
                  <a
                    href="https://google.com"
                    class="label-text-alt link link-hover">Forgot password?</a
                  >
                </label> -->
      <div class="form-control mt-6">
        <button type="submit" disabled={submitting} class="btn btn-primary">
          {state}
        </button>
      </div>
    </div>
  </div>
</form>
