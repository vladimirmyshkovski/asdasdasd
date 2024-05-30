<script lang="ts">
  // import { createForm } from "svelte-forms-lib";
  import { properties } from "./client.form";

  const { form, errors, isSubmitting, isValid, handleChange, handleSubmit } =
    createForm(properties);
</script>

<div class="hero min-h-screen bg-base-200">
  <div class="hero-content flex-col lg:flex-row-reverse">
    <form
      method="post"
      action="/auth/login.form"
      on:submit|preventDefault={handleSubmit}
      class="form-container"
    >
      <div class="card flex-shrink-0 w-full max-w-sm shadow-2xl bg-base-100">
        <div class="card-body">
          <div class="form-control">
            <label class="label" for="phone">
              <span class="label-text">Phone number</span>
            </label>
            <input
              type="text"
              required
              bind:value={$form.phone}
              on:change={handleChange}
              on:blur={handleChange}
              id="phone"
              placeholder="Phone number"
              class="input input-bordered {$errors.phone ? 'input-error' : ''}"
            />
            <label class="label" for="phone">
              {#if $errors.phone}
                <span class="label-text-alt text-error">{$errors.phone}</span>
              {/if}
            </label>
          </div>
          <div class="form-control">
            <label class="label" for="name">
              <span class="label-text">Name</span>
            </label>
            <input
              type="text"
              bind:value={$form.name}
              on:change={handleChange}
              on:blur={handleChange}
              id="name"
              placeholder="Name"
              class="input input-bordered {$errors.name ? 'input-error' : ''}"
            />
            <label class="label" for="name">
              {#if $errors.name}
                <span class="label-text-alt text-error">
                  {$errors.name}
                </span>
              {/if}
            </label>
          </div>
          <div class="form-control">
            <label class="label" for="apiId">
              <span class="label-text">App API Id</span>
            </label>
            <input
              type="text"
              bind:value={$form.apiId}
              on:change={handleChange}
              on:blur={handleChange}
              id="ApiId"
              placeholder="App API Id"
              class="input input-bordered {$errors.apiId ? 'input-error' : ''}"
            />
            <label class="label" for="apiId">
              {#if $errors.apiId}
                <span class="label-text-alt text-error">
                  {$errors.apiId}
                </span>
              {/if}
            </label>
          </div>
          <div class="form-control">
            <label class="label" for="apiHash">
              <span class="label-text">App API Hash</span>
            </label>
            <input
              type="text"
              bind:value={$form.apiHash}
              on:change={handleChange}
              on:blur={handleChange}
              id="ApiHash"
              placeholder="App API Hash"
              class="input input-bordered {$errors.apiHash
                ? 'input-error'
                : ''}"
            />
            <label class="label" for="apiHash">
              {#if $errors.apiHash}
                <span class="label-text-alt text-error">
                  {$errors.apiHash}
                </span>
              {/if}
            </label>
          </div>
          <div class="form-control mt-6">
            <button
              type="submit"
              disabled={!$isValid && $isSubmitting}
              class="btn btn-primary"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</div>
