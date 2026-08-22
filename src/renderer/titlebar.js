(() => {
  const controls = document.querySelectorAll('[data-window-control]');
  for (const control of controls) {
    const action = control.getAttribute('data-window-control');
    if (action !== 'minimize' && action !== 'maximize' && action !== 'close') continue;
    control.addEventListener('click', () => {
      window.cockpitApi.windowControl(action);
    });
  }
})();
