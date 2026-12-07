// Controla qualquer instância do indicador BlackVis sem depender do grafo.
window.createBlackvisLoader = (element) => {
  const video = element?.querySelector('.blackvis-loader__video');
  const label = element?.querySelector('.blackvis-loader__text');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const syncMotion = () => {
    if (!video) return;
    if (reducedMotion.matches || element.hidden) video.pause();
    else video.play().catch(() => { /* O quadro do poster continua visível. */ });
  };
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();

  return {
    hide() {
      if (!element) return;
      element.hidden = true;
      syncMotion();
    },
    fail(message) {
      if (!element) return;
      element.classList.add('is-error');
      element.setAttribute('role', 'alert');
      if (label) label.textContent = message;
      video?.pause();
    }
  };
};

window.blackvisGraphLoader = window.createBlackvisLoader(document.getElementById('graph-loading'));
