<script lang="ts">
  // import { createForm } from "svelte-forms-lib";
  import { properties } from "./form.properties";

  const { form, errors, state, isSubmitting, handleChange, handleSubmit } =
    createForm(properties);

  const currencies = ["RUB"];
  const h1 = "Create new payment";
  let currency = "RUB";
</script>

<form on:submit|preventDefault={handleSubmit} class="form-container">
  <div class="card lg:card-side shadow-2xl bg-base-100">
    <div class="card-body">
      <div class="form-control">
        <h1 class="text-2xl font-bold pb-10">{h1}</h1>
        <label class="label" for="amount">
          <span class="label-text">Amount</span>
        </label>
        <input
          type="text"
          required
          on:change={handleChange}
          on:blur={handleChange}
          bind:value={$form.amount}
          id="amount"
          placeholder="Amount"
          class="input input-bordered"
        />
        {#if $errors.amount}
          <label class="label" for="amount">
            <span class="label-text-alt">{$errors.amount}</span>
          </label>
        {/if}
        <label class="label" for="currency">
          <span class="label-text">Currency</span>
        </label>
        <select class="select w-full max-w-xs" bind:value={currency}>
          <option disabled selected>Pick your favorite currency</option>
          {#each currencies as currency}
            <option value={currency}>{currency}</option>
          {/each}
        </select>
      </div>
      <div class="form-control mt-6">
        <button type="submit" disabled={$isSubmitting} class="btn btn-primary">
          Create
        </button>
      </div>
    </div>
  </div>
</form>
