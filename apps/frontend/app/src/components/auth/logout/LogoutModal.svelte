<script lang="ts">
  import { clearAuth } from "@store/auth";
  const handleClick = () => {
    clearAuth();
    window.location.href = "/auth/login";
  };
</script>

<div class="modal" id="logout-modal">
  <div class="modal-box">
    <h3 class="font-bold text-lg">Are you sure you want to logout?</h3>
    <p class="py-4">
      You've been selected for a chance to get one year of subscription to use
      Wikipedia for free!
    </p>
    <div class="modal-action">
      <button class="btn btn-success">Stay login</button>
      <button on:click|preventDefault={handleClick} class="btn btn-error">
        Logout
      </button>
    </div>
  </div>
</div>
