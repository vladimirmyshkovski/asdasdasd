<script lang="ts">
  //  import { createForm } from "svelte-forms-lib";
  import { properties, Tag } from "./ad.form";
  let currentStep = 1;
  type Step = {
    id: number;
    name: string;
    required: boolean;
  };
  const steps: Step[] = [
    {
      id: 1,
      name: "Name",
      required: true,
    },
    {
      id: 2,
      name: "Choose plan",
      required: true,
    },
    {
      id: 3,
      name: "Purchase",
      required: true,
    },
    {
      id: 4,
      name: "Receive Product",
      required: true,
    },
  ];
  const stepClickHandler = (step: Step) => {
    const maxStep = 4;
    if (step.id <= maxStep) {
      currentStep = step.id;
    }
  };
  const getStats = () => {
    // const items = tags.filter((tag) => tag.selected);
    let multiplexer = 25;
    // for (const item of items) {
    //   if (item.selected) {
    //     multiplexer += item.id;
    //   }
    // }
    return {
      pricePerView: Math.floor(Math.random() * multiplexer),
      viewers: Math.floor(Math.random() * multiplexer ** multiplexer),
    };
  };
  let stats: {
    pricePerView: number;
    viewers: number;
  } = {
    pricePerView: Math.floor(Math.random() * 11),
    viewers: Math.floor(Math.random() * 11111),
  };
  const countries = ["Russia", "USA"];
  const categories = ["Sport", "News"];
  let tags = ["Sport", "Business", "News"];
  const creatives = [
    {
      media: "",
      text: "",
    },
  ];
  const { form, errors, isSubmitting, isValid, handleChange, handleSubmit } =
    createForm(properties);

  // const tagClickHandler = (tag) => {
  //   tag.selected = !tag.selected;
  //   const selected = tags.filter((item) => item.selected);
  //   if (tag.selected) {
  //     form.set({
  //       title: $form.title,
  //       description: $form.description,
  //       country: $form.country,
  //       category: $form.category,
  //       tags: selected,
  //     });
  //     // form.update({ tags });
  //     // form.set({ title: form.title, description: form.description tags: selected });
  //   }
  //   const newTags: Tag[] = [];
  //   for (const item of tags) {
  //     if (item.id === tag.id) {
  //       newTags.push(tag);
  //     } else {
  //       newTags.push(item);
  //     }
  //   }
  //   stats = getStats();
  //   // const newTags = [tag].concat(tags.filter((t) => t.id !== tag.id));
  //   // newTags.push(tag);
  //   tags = newTags;
  //   console.log("tag", tag);
  // };
</script>

<form class="form-container" on:submit|preventDefault={handleSubmit}>
  <div
    class="card lg:card-side flex-shrink-0 w-full max-w-sm shadow-2xl bg-base-100"
  >
    <div class="card-body">
      <div class="form-control">
        <ul class="steps steps-vertical lg:steps-horizontal">
          {#each steps as button}
            <button
              on:click={() => stepClickHandler(button)}
              class="step {currentStep >= button.id
                ? 'step-primary'
                : ''} cursor-pointer"
            >
              {button.name}
            </button>
          {/each}
        </ul>
      </div>
      {#if currentStep === 1}
        <div class="form-control">
          <label class="label" for="title">
            <span class="label-text">Title</span>
          </label>
          <input
            type="text"
            required
            bind:value={$form.title}
            on:change={handleChange}
            on:blur={handleChange}
            id="title"
            placeholder="Title"
            class="input input-bordered {$errors.title ? 'input-error' : ''}"
          />
          <label class="label" for="title">
            {#if $errors.title}
              <span class="label-text-alt text-error">{$errors.title}</span>
            {/if}
          </label>
        </div>
        <div class="form-control">
          <label class="label" for="description">
            <span class="label-text">Description</span>
          </label>
          <textarea
            class="textarea textarea-bordered {$errors.description
              ? 'textarea-error'
              : ''}"
            id="description"
            required
            bind:value={$form.description}
            on:change={handleChange}
            on:blur={handleChange}
            placeholder="Description"
          />
          <label class="label" for="description">
            {#if $errors.description}
              <span class="label-text-alt text-error">
                {$errors.description}
              </span>
            {/if}
          </label>
        </div>
        <div class="form-control">
          <button
            on:click|preventDefault={() => (currentStep += 1)}
            class="btn btn-primary"
          >
            Next
          </button>
        </div>
      {:else if currentStep === 2}
        <div class="form-control">
          <label class="label" for="country">
            <span class="label-text">Country</span>
          </label>
          <select
            bind:value={$form.country}
            on:change={handleChange}
            class="select select-bordered outlined w-full max-w-xs"
            id="country"
            name="country"
          >
            <option disabled>Country</option>
            {#each countries as country}
              <option value={country}>{country}</option>
            {/each}
          </select>
          <label class="label" for="country">
            {#if $errors.country}
              <span class="label-text-alt text-error">{$errors.country}</span>
            {/if}
          </label>
        </div>
        <div class="form-control">
          <label class="label" for="category">
            <span class="label-text">Category</span>
          </label>
          <select
            bind:value={$form.category}
            on:change={handleChange}
            class="select select-bordered outlined w-full max-w-xs"
            id="category"
            name="category"
          >
            <option disabled>Category</option>
            {#each categories as category}
              <option value={category}>{category}</option>
            {/each}
          </select>
          <label class="label" for="category">
            {#if $errors.category}
              <span class="label-text-alt text-error">{$errors.category}</span>
            {/if}
          </label>
        </div>
        <div class="form-control">
          <button
            on:click|preventDefault={() => (currentStep += 1)}
            class="btn btn-primary"
          >
            Next
          </button>
        </div>
      {:else if currentStep === 3}
        <div class="form-control">
          <label class="label" for="tags">
            <span class="label-text">Tags</span>
          </label>
          <select
            multiple
            bind:value={$form.tags}
            on:change={handleChange}
            class="select select-bordered outlined w-full max-w-xs"
            id="tags"
            name="tags"
          >
            <option disabled selected>Tags</option>
            {#each tags as tag}
              <option value={tag}>{tag}</option>
            {/each}
          </select>
          <label class="label" for="tags">
            {#if $errors.tags}
              <span class="label-text-alt text-error">{$errors.category}</span>
            {/if}
          </label>
        </div>
        <div class="form-control py-5">
          <span class="text-sm py-2">
            Price per view:
            <span class="text-bold">
              {stats.pricePerView}
            </span>
            $
          </span>
          <span class="text-sm py-2">Viewers: {stats.viewers}</span>
        </div>
        <div class="form-control">
          <div class="w-full flex justify-between text-xs p-2">
            <span>12,500</span>
            <span>25,000</span>
            <span>37,500</span>
            <span>50,000</span>
            <span>52,500</span>
          </div>
          <input
            type="range"
            min="0"
            max="125000"
            value="25000"
            class="range range-primary"
            step="25000"
          />
          <div class="w-full flex justify-between text-xs p-2">
            <span>25,000</span>
            <span>50,000</span>
            <span>75,000</span>
            <span>100,000</span>
            <span>125,000</span>
          </div>
        </div>
        <div class="form-control">
          <button
            on:click|preventDefault={() => (currentStep += 1)}
            class="btn btn-primary"
          >
            Next
          </button>
        </div>
      {:else if currentStep === 4}
        <div class="form-control">
          <div class="form-control">
            <label class="cursor-pointer label">
              <input
                type="checkbox"
                checked={false}
                class="checkbox checkbox-primary"
              />
              <span class="label-text">Remember me</span>
            </label>
          </div>
        </div>
        <div class="form-control">
          <label class="cursor-pointer label">
            <input type="checkbox" class="toggle toggle-primary" />
            <span class="label-text">Remember me</span>
          </label>
        </div>
        <div class="form-control mt-6">
          <button disabled={!$isValid || $isSubmitting} class="btn btn-primary">
            Create
          </button>
        </div>
      {/if}
    </div>
  </div>
</form>
