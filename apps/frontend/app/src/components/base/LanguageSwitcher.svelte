<script lang="ts">
  // import { astroI18n } from "astro-i18n";
  const handleSwitchLanguage = (language: string) => {
    // const language = "ru";
    // console.log("language", language);
    // if (
    //   astroI18n.supportedLangCodes.find(
    //     (languageCode) => languageCode === language
    //   )
    // ) {
    //   astroI18n.langCode = language;
    // }
    // if (window) {
    //   window.location.reload();
    // }
    // return astroI18n.langCode;
  };
</script>

<div class="dropdown dropdown-bottom dropdown-end">
  <label tabindex="-1" class="btn m-1" for="language-switcher-dropdown"
    >Language</label
  >
  <ul
    tabindex="-1"
    class="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52"
    id="language-switcher-dropdown"
  >
    <li on:click|preventDefault={() => handleSwitchLanguage("ru")}>
      <a>RU</a>
    </li>
    <li on:click|preventDefault={() => handleSwitchLanguage("en")}>
      <a>EN</a>
    </li>
  </ul>
</div>
