(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nativeNavigation = /^https?:$/.test(location.protocol) && 'onpageswap' in window;
  const easing = 'cubic-bezier(.2, .7, .25, 1)';
  let leaving = false;

  window.revealSitePanel = (panel, direction = 1) => {
    if (reducedMotion.matches || typeof panel.animate !== 'function') return;
    panel.getAnimations().forEach((animation) => animation.cancel());
    panel.animate([
      { opacity: 0, transform: `translateX(${direction * 16}px)` },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 240, easing });
  };

  if (nativeNavigation || typeof document.body.animate !== 'function') return;

  window.addEventListener('pageshow', (event) => {
    leaving = false;
    if (event.persisted) document.body.getAnimations().forEach((animation) => animation.cancel());
    if (reducedMotion.matches) return;
    document.body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 230, easing });
  });

  document.querySelectorAll('[data-page-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
      event.preventDefault();
      if (leaving) return;
      leaving = true;
      const exit = document.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing, fill: 'forwards' });
      exit.finished.then(() => location.assign(link.href), () => location.assign(link.href));
    });
  });
})();
