<script lang="ts">
  import { banner, hideBanner } from "../../store/banner";
  // import { slide } from "svelte/transition";

  function fadeSlide(node, options) {
    const slideTrans = slide(node, options);
    const styles = (t: number) =>
      slideTrans.css ? slideTrans.css(t, t) : "10";
    return {
      duration: options.duration,
      css: (t) => `${styles(t)} opacity: ${t};`,
    };
  }

  $: if ($banner.show) {
    setTimeout(() => {
      hideBanner();
    }, $banner.timeout || 3000);
  }
</script>

{#if $banner.show}
  <div
    transition:fadeSlide={{ duration: 300 }}
    class="alert shadow-lg {$banner.type
      ? `alert-${$banner.type}`
      : ''} sticky top-0"
    style="z-index: 1"
  >
    <div>
      {#if $banner.type === "error"}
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
      {:else if $banner.type === "warning"}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="stroke-current flex-shrink-0 h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          ><path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          /></svg
        >
      {:else if $banner.type === "success"}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="stroke-current flex-shrink-0 h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          ><path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          /></svg
        >
      {:else if $banner.type === "info"}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="stroke-current flex-shrink-0 w-6 h-6"
          ><path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          /></svg
        >
      {/if}
      {#if $banner.title}
        <span>{$banner.title}</span>
      {/if}
      {#if $banner.description && $banner.title}
        <div>
          <h2 class="font-bold">{$banner.title}</h2>
          <div class="text-xs">{$banner.description}</div>
        </div>
      {/if}
    </div>
    <div class="flex-none">
      <button
        on:click={() => hideBanner()}
        class="btn btn-circle btn-outline btn-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          ><path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          /></svg
        >
      </button>
    </div>
  </div>
{/if}
