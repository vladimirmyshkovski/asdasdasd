<script lang="ts">
  // import { createForm } from "svelte-forms-lib";
  import { properties } from "./login.form";

  const { form, errors, isSubmitting, isValid, handleChange, handleSubmit } =
    createForm(properties);
</script>

<div class="hero min-h-screen bg-base-200">
  <div class="hero-content flex-col lg:flex-row-reverse">
    <div class="text-center lg:text-left">
      <h1 class="text-5xl font-bold">Login now!</h1>
      <p class="py-6">
        Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
        excepturi exercitationem quasi. In deleniti eaque aut repudiandae et a
        id nisi.
      </p>
    </div>
    <form
      method="post"
      action="/auth/login.form"
      on:submit|preventDefault={handleSubmit}
      class="form-container"
    >
      <div class="card flex-shrink-0 w-full max-w-sm shadow-2xl bg-base-100">
        <div class="card-body">
          <!-- <div class="alert alert-error shadow-lg">
            <div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="stroke-current flex-shrink-0 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                ><path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                /></svg
              >
              <span>Error! Task failed successfully.</span>
            </div>
          </div> -->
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
              <a
                href="/auth/forgot-password"
                class="label-text-alt link link-hover"
              >
                Forgot password?
              </a>
            </label>
          </div>
          <div class="form-control text-center mt-6">
            <button
              type="submit"
              disabled={!$isValid || $isSubmitting}
              class="btn btn-primary"
            >
              Login
            </button>
          </div>
          <!-- <div class="divider text-xs">OR</div> -->
          <div class="form-control text-center">
            <a href="/auth/signup" class="btn btn-ghost"> Signup </a>
          </div>
        </div>
      </div>
    </form>
  </div>
</div>
