<script lang="ts">
  // import { createForm } from "svelte-forms-lib";
  import { properties } from "./confirm.form";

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
            <label class="label" for="code">
              <span class="label-text">Code</span>
            </label>
            <input
              type="text"
              required
              bind:value={$form.code}
              on:change={handleChange}
              on:blur={handleChange}
              id="code"
              placeholder="Code"
              class="input input-bordered {$errors.code ? 'input-error' : ''}"
            />
            <label class="label" for="code">
              {#if $errors.code}
                <span class="label-text-alt text-error">{$errors.code}</span>
              {/if}
            </label>
          </div>
          <div class="form-control">
            <label class="label" for="password">
              <span class="label-text">Password</span>
            </label>
            <input
              type="password"
              bind:value={$form.password}
              on:change={handleChange}
              on:blur={handleChange}
              id="password"
              placeholder="Password"
              class="input input-bordered {$errors.password
                ? 'input-error'
                : ''}"
            />
            <label class="label" for="password">
              {#if $errors.password}
                <span class="label-text-alt text-error">
                  {$errors.password}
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
              Confirm
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</div>
