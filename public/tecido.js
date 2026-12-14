(() => {
  'use strict';
  // Medianas da luminância no corpo da peça (costas, frente) e ganho das dobras.
  const light = {
    black:    [40, 41, 1.65],
    bonetee:  [233,233, 6.0],
    brown:    [48, 48, 1.9],
    burgundy: [31, 32, 1.25],
    cream:    [221,220, 5.1],
    green:    [43, 41, 1.2],
    grey:     [198,199, 4.1],
    navyzip:  [39, 40, 1.4],
    sage:     [132,133, 2.5],
    tee:      [65, 62, 1.75]
  };
  store.applyFabric = (element, product, view, color = 'Original') => {
    // O perfil não recebe estampa e precisa deslizar sem filtros adicionais.
    if (view === 'side') return;
    const photo = element.querySelector('img:not(.dt-print)');
    const source = product.id === 'green' && view === 'front' ? 'black' : product.id;
    const profile = light[source];
    if (!photo || !profile) return;
    const level = profile[view === 'front' ? 1 : 0];
    // O cinza médio é neutro no modo de mesclagem hard-light.
    element.style.setProperty('--weave-photo', 'url("' + photo.src + '")');
    element.style.setProperty('--weave-mid', (127.5 / level).toFixed(4));
    element.style.setProperty('--weave-gain', profile[2]);
    element.style.setProperty('--weave-depth', color === 'Original' ? '.15' : '.105');
    element.classList.add('ec-fabric');
  };
})();
