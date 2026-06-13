/**
 * Hydrate on first click on the window
 * @type {import('astro').ClientDirective}
 */
export default (load, opts, el) => {
  const listener = async () => {
    console.log('click');
    const hydrate = await load();
    await hydrate();
  };
  const options = { once: true };
  el.addEventListener('click', listener, options);
  window.addEventListener('click', listener, options);
};
