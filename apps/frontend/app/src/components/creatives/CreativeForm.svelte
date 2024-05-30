<script lang="ts">
  // import { createEventDispatcher } from "svelte";
  export let media = "";
  export let text = "";
  const dispatch = createEventDispatcher();

  $: mediaValue = "";
  $: textValue = "";
  $: submitting = false;

  $: if (mediaValue) {
    dispatch("media", {
      media: mediaValue,
    });
  }

  $: if (mediaValue) {
    dispatch("textValue", {
      text: textValue,
    });
  }

  let serverState: { ok: boolean; msg: string };

  function handleServerResponse(ok: boolean, msg: string) {
    serverState = { ok, msg };
  }

  const handleSubmit = async () => {
    // console.log({ email, password });

    try {
      submitting = true;

      const response = await fetch(`/auth/login.form.async`, {
        method: "POST",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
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

<form method="post" class="form-container">
  <div class="card lg:card-side">
    <div class="card-body">
      <div class="form-control w-full max-w-xs">
        <label class="label" for="media">
          <span class="label-text">Pick a media file</span>
          <!-- <span class="label-text-alt">Alt label</span> -->
        </label>
        <input
          id="media"
          bind:value={mediaValue}
          required
          type="file"
          class="file-input file-input-bordered w-full max-w-xs"
        />
        <label class="label" for="media">
          <span class="label-text-alt">Pick a media file</span>
          <!-- <span class="label-text-alt">Alt label</span> -->
        </label>
      </div>
      <div class="form-control">
        <label class="label" for="text">
          <span class="label-text">Text for Ad</span>
          <!-- <span class="label-text-alt">Alt label</span> -->
        </label>
        <textarea
          id="text"
          bind:value={textValue}
          required
          class="textarea textarea-bordered h-24"
          placeholder="Text"
        />
        <label class="label" for="text">
          <span class="label-text-alt">Text for Ad</span>
          <!-- <span class="label-text-alt" /> -->
        </label>
      </div>
    </div>
  </div>
</form>
