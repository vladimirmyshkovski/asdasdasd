<script lang="ts">
  // import { createForm } from "svelte-forms-lib";
  import { properties } from "./signup.form";

  const { form, errors, isSubmitting, isValid, handleChange, handleSubmit } =
    createForm(properties);
</script>

<div class="hero min-h-screen bg-base-200">
  <div class="hero-content flex-col lg:flex-row-reverse">
    <div class="text-center lg:text-left">
      <h1 class="text-5xl font-bold">Signup now!</h1>
      <p class="py-6">
        Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
        excepturi exercitationem quasi. In deleniti eaque aut repudiandae et a
        id nisi.
      </p>
    </div>
    <form
      method="post"
      action="/auth/signup.form"
      on:submit|preventDefault={handleSubmit}
      class="form-container"
    >
      <div class="card flex-shrink-0 w-full max-w-sm shadow-2xl bg-base-100">
        <div class="card-body">
          <div class="form-control">
            <label class="label" for="email">
              <span class="label-text">Email</span>
            </label>
            <input
              type="email"
              required
              bind:value={$form.email}
              on:change={handleChange}
              on:blur={handleChange}
              id="email"
              placeholder="Email"
              class="input input-bordered {$errors.email ? 'input-error' : ''}"
            />
            <label class="label" for="email">
              {#if $errors.email}
                <span class="label-text-alt text-error">{$errors.email}</span>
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
            <label class="label" for="">
              <a href="/auth/login" class="label-text-alt link link-hover">
                Already have account?
              </a>
            </label>
          </div>
          <div class="form-control mt-6">
            <button
              type="submit"
              disabled={!$isValid || $isSubmitting}
              class="btn btn-primary"
            >
              Signup
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</div>
