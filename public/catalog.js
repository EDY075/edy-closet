// Cada id corresponde a três vistas da peça. Preços de demonstração em reais.
window.catalog = {
  brand: 'EDY CLOSET',
  headline: 'Código Sombrio II',
  currency: 'BRL',
  locale: 'pt-BR',
  prints: true,
  fabrics: {
    fleece: 'Moletom felpado de 480 g/m². Corte amplo, ombros caídos, punhos e barra canelados.',
    jersey: 'Camiseta oversized em malha de algodão de 260 g/m². Corte amplo, ombros caídos e gola canelada.'
  },
  // Monograma oficial e aplicação padrão no peito.
  logo: 1,
  products: [
    { id: 'black', art: 'oni', name: 'Moletom Oni', price: 89, color: '#2a2a2d', code: 'if (medo) break;', accent: '#e52923' },
    { id: 'grey', art: 'corvo', name: 'Moletom Corvo', price: 79, color: '#bababe', code: 'corvo.emit("sinal");', accent: '#dc782d' },
    { id: 'navyzip', art: 'oraculo', name: 'Jaqueta Oráculo', price: 95, color: '#1d2949', code: 'futuro = ler(eco);', accent: '#ce1427' },
    { id: 'bonetee', art: 'leviata', name: 'Camiseta Leviatã', price: 59, color: '#efece1', code: 'while (mar) subir();', accent: '#429bff', fabric: 'jersey' },
    { id: 'tee', art: 'atlas', name: 'Camiseta Atlas', price: 55, color: '#423f42', code: 'mundo.load(0xFF);', accent: '#bf9240', fabric: 'jersey' },
    { id: 'black', art: 'sentinela', name: 'Moletom Sentinela', price: 89, color: '#2a2a2d', code: 'vigiar(0, infinito);', accent: '#719abc' },
    { id: 'cream', art: 'raposa', name: 'Moletom Kitsune', price: 72, color: '#ece2cf', code: 'mask.render(9);', accent: '#e92370' },
    { id: 'tee', art: 'medusa', name: 'Camiseta Medusa', price: 55, color: '#423f42', code: 'olhar.freeze();', accent: '#3aaf83', fabric: 'jersey' },
    { id: 'bonetee', art: 'mariposa', name: 'Camiseta Noturna', price: 59, color: '#efece1', code: 'luz.seek(0);', accent: '#a895d7', fabric: 'jersey' },
    { id: 'green', art: 'abismo', name: 'Moletom Abismo', price: 85, color: '#214a39', code: 'mar.push(profundo);', accent: '#258994' },
    { id: 'tee', art: 'lobo', name: 'Camiseta Fenrir', price: 55, color: '#423f42', code: 'limite = null;', accent: '#db2036', fabric: 'jersey' },
    { id: 'bonetee', art: 'vulto', name: 'Camiseta Vulto', price: 59, color: '#efece1', code: 'sombra.walk();', accent: '#de1b25', fabric: 'jersey' },
    { id: 'burgundy', art: 'pulso', name: 'Moletom Pulso', price: 89, color: '#651326', code: 'while(vivo) bater();', accent: '#eb2923' },
    { id: 'black', art: 'anubis', name: 'Moletom Anúbis', price: 89, color: '#2a2a2d', code: 'alma.checksum();', accent: '#cb9641' },
    { id: 'sage', art: 'carpa', name: 'Moletom Contrafluxo', price: 69, color: '#959d88', code: 'rio.reverse();', accent: '#32a880' },
    { id: 'tee', art: 'quimera', name: 'Camiseta Quimera', price: 55, color: '#423f42', code: 'forca *= 2;', accent: '#c72416', fabric: 'jersey' },
    { id: 'navyzip', art: 'eco', name: 'Jaqueta Eco', price: 95, color: '#1d2949', code: 'tempo.reset();', accent: '#319695' },
    { id: 'black', art: 'cerbero', name: 'Moletom Cérbero', price: 89, color: '#2a2a2d', code: 'portas.lock(3);', accent: '#ed5535' },
    { id: 'bonetee', art: 'queda', name: 'Camiseta Ícaro', price: 59, color: '#efece1', code: 'voar().catch(cair);', accent: '#be1b2f', fabric: 'jersey' },
    { id: 'cream', art: 'cacador', name: 'Moletom Caçador', price: 72, color: '#ece2cf', code: 'teia.connect();', accent: '#d80d25' },
    { id: 'tee', art: 'nucleo', name: 'Camiseta Núcleo', price: 55, color: '#423f42', code: 'olho.scan(360);', accent: '#a0d23f', fabric: 'jersey' },
    { id: 'grey', art: 'nevoa', name: 'Moletom Névoa', price: 79, color: '#bababe', code: 'memoria.clear();', accent: '#9379b2' },
    { id: 'brown', art: 'tora', name: 'Moletom Tora', price: 84, color: '#563a2c', code: 'instinto.run();', accent: '#d77722' },
    { id: 'bonetee', art: 'reliquia', name: 'Camiseta Relíquia', price: 59, color: '#efece1', code: 'fe = !medo;', accent: '#c4282a', fabric: 'jersey' },
    { id: 'tee', art: 'zero', name: 'Camiseta Zero', price: 55, color: '#423f42', code: 'return 0;', accent: '#ee3126', fabric: 'jersey' }
  ]
};
