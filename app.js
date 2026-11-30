const finishColors = {
  'Bordô': '#6e3545', 'Glacial': '#a4b9d1', 'Prateado': '#c6c8ca', 'Preto': '#28292b',
  'Branco': '#f2f2ee', 'Rosa-pálido': '#edcfd5', 'Laranja-cósmico': '#ed7e39',
  'Azul-intenso': '#2d3e56', 'Azul-névoa': '#aec1d4', 'Sálvia': '#a9b58c',
  'Lavanda': '#b8a8ce', 'Preto-espacial': '#292a2d', 'Branco-nuvem': '#f3f1ec',
  'Dourado-claro': '#e7d5ac', 'Azul-céu': '#bbd0df', 'Titânio preto': '#3e3e42',
  'Titânio branco': '#e8e6e2', 'Titânio natural': '#aaa69d', 'Titânio-deserto': '#bf9b80',
  'Titânio azul': '#515e6b', 'Rosa': '#e6a2bc', 'Verde-acinzentado': '#8bbcb3',
  'Ultramarino': '#596fdc', 'Azul': '#547c9a', 'Verde': '#8aa889', 'Amarelo': '#f6db82',
  'Dourado': '#dcc3a2', 'Roxo-profundo': '#655674', 'Meia-noite': '#222b37',
  'Estelar': '#eee7dd', '(PRODUCT)RED': '#c52538', 'Roxo': '#b8a5d1', 'Grafite': '#505052',
  'Azul-Sierra': '#9ab6ce', 'Verde-alpino': '#566455', 'Azul-Pacífico': '#305d72',
  'Cinza-espacial': '#575759', 'Verde meia-noite': '#4f594b'
};

const pro18Finishes = { 'Bordô': 'burgundy', 'Glacial': 'glacier', 'Prateado': 'silver', 'Preto': 'black' };
const pro16Finishes = { 'Titânio-deserto': 'desert', 'Titânio preto': 'black', 'Titânio natural': 'natural' };
const models3D = {
  '18-pro-max': { asset: '18-pro-max', finishes: pro18Finishes },
  '18-pro': { asset: '18-pro', finishes: pro18Finishes },
  '16-pro-max': { asset: 'max', finishes: pro16Finishes },
  '16-pro': { asset: 'pro', finishes: pro16Finishes },
  '16': { asset: 'base', finishes: { 'Ultramarino': 'blue', 'Rosa': 'pink', 'Branco': 'white' } }
};
const featuredProduct = products.find(product => product.id === '18-pro-max');
const featuredColor = 'Bordô';
const stage = document.querySelector('#stage');
const phone = document.querySelector('#phone');
const spin = document.querySelector('#spin');
const grid = document.querySelector('#products');
const search = document.querySelector('#search');
const model = document.querySelector('#model');
const finish = document.querySelector('#finish');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let pitch = -11;
let yaw = -34;
let rotating = !reducedMotion.matches;
let drag;
let frame;
let previous;

function draw() {
  phone.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(-11deg)`;
}
function animate(now) {
  if (previous !== undefined) yaw = (yaw + Math.min(now - previous, 40) * .022) % 360;
  previous = now;
  draw();
  frame = requestAnimationFrame(animate);
}
function setSpin(value) {
  rotating = value;
  cancelAnimationFrame(frame);
  previous = undefined;
  spin.setAttribute('aria-pressed', String(value));
  spin.textContent = value ? 'Pausar giro' : 'Girar automaticamente';
  if (value) frame = requestAnimationFrame(animate);
}
spin.addEventListener('click', () => setSpin(!rotating));
reducedMotion.addEventListener('change', event => setSpin(!event.matches));

stage.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  setSpin(false);
  stage.setPointerCapture(event.pointerId);
  drag = { x: event.clientX, y: event.clientY };
});
stage.addEventListener('pointermove', event => {
  if (!drag || !stage.hasPointerCapture(event.pointerId)) return;
  yaw += (event.clientX - drag.x) * .7;
  pitch = Math.max(-52, Math.min(52, pitch - (event.clientY - drag.y) * .55));
  drag = { x: event.clientX, y: event.clientY };
  draw();
});
stage.addEventListener('lostpointercapture', () => { drag = undefined; });
stage.addEventListener('keydown', event => {
  const directions = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] };
  if (!Object.hasOwn(directions, event.key)) return;
  event.preventDefault();
  setSpin(false);
  const [horizontal, vertical] = directions[event.key];
  yaw += horizontal;
  pitch = Math.max(-52, Math.min(52, pitch + vertical));
  draw();
});

function rearCameraLayout(id) {
  if (id === 'air') return 'air';
  if (id.endsWith('e') || id.startsWith('se-')) return 'single';
  if (id.startsWith('17-pro') || id.startsWith('18-pro')) return 'bar';
  if (id.includes('-pro')) return 'triple';
  if (id.startsWith('16') || id === '17') return 'pill';
  if (id.startsWith('13') || id.startsWith('14') || id.startsWith('15')) return 'diagonal';
  return 'dual';
}

function showProduct(product, color) {
  const viewerModel = models3D[product.id];
  const colorAsset = viewerModel?.finishes[color];
  const swatch = finishColors[color];
  phone.style.setProperty('--metal', swatch);
  phone.style.setProperty('--rim', `color-mix(in srgb, ${swatch}, white 35%)`);
  phone.classList.toggle('max', product.id.endsWith('-max'));
  phone.classList.toggle('is-plus', product.id.endsWith('-plus'));
  phone.classList.toggle('is-mini', product.id.endsWith('-mini') || product.id.startsWith('se-'));

  if (colorAsset) {
    delete phone.dataset.camera;
    for (const face of ['front', 'back']) {
      phone.style.setProperty(`--${face}-image`, `url(images/${viewerModel.asset}-${colorAsset}-${face}.webp)`);
    }
  } else {
    phone.dataset.camera = rearCameraLayout(product.id);
    phone.style.setProperty('--front-image', `url(images/catalog/${product.id}-front.webp)`);
    phone.style.removeProperty('--back-image');
  }
  model.textContent = product.name;
  finish.textContent = colorAsset ? color : `${color} · visualização ilustrativa`;
  stage.setAttribute('aria-label', `${product.name} em 3D. Use as setas para girar o aparelho.`);
}

const selected = new Map([[featuredProduct.id, featuredColor]]);
let activeGeneration = 'Todos';

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

function matchingProducts(generation, query) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return products.filter(product => {
    if (generation !== 'Todos' && product.generation !== generation) return false;
    const searchable = normalize([product.name, ...product.colors].join(' '));
    return terms.every(term => searchable.includes(term));
  });
}

function render() {
  const visible = matchingProducts(activeGeneration, search.value);
  const cards = document.createDocumentFragment();
  for (const product of visible) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `<div class="mini"></div><div class="card-info"><h3>${product.name}</h3><ul class="color-list" aria-label="Cores de fábrica"></ul></div>`;
    const preview = document.createElement('img');
    preview.alt = `${product.name} nas cores de fábrica`;
    preview.loading = 'lazy';
    preview.decoding = 'async';
    preview.src = `images/catalog/${product.id}.webp`;
    card.querySelector('.mini').append(preview);
    const colorList = card.querySelector('.color-list');
    for (const color of product.colors) {
      const item = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'color-dot';
      dot.style.backgroundColor = finishColors[color];
      item.append(dot, color);
      colorList.append(item);
    }

    const controls = document.createElement('div');
    controls.className = 'card-controls';
    const pick = document.createElement('select');
    pick.className = 'finish-select';
    pick.setAttribute('aria-label', `Cor em 3D do ${product.name}`);
    for (const color of product.colors) {
      pick.add(new Option(color, color));
    }
    pick.value = selected.get(product.id) ?? pick.options[0].value;
    pick.addEventListener('change', () => {
      selected.set(product.id, pick.value);
      if (model.textContent === product.name) showProduct(product, pick.value);
    });
    const view = document.createElement('button');
    view.type = 'button';
    view.className = 'view';
    view.setAttribute('aria-label', `Visualizar ${product.name} em 3D`);
    view.textContent = 'Visualizar em 3D';
    view.addEventListener('click', () => {
      showProduct(product, pick.value);
      stage.focus({ preventScroll: true });
      stage.scrollIntoView({ block: 'center' });
    });
    controls.append(pick, view);
    card.querySelector('.card-info').append(controls);
    cards.append(card);
  }
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Nenhum modelo encontrado. Tente outro nome, cor ou geração.';
    cards.append(empty);
  }
  grid.replaceChildren(cards);
  document.querySelector('#result-count').textContent =
    visible.length === 1 ? '1 modelo' : `${visible.length} modelos`;
}
for (const button of document.querySelectorAll('[data-filter]')) {
  button.addEventListener('click', () => {
    document.querySelector('[data-filter][aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    activeGeneration = button.dataset.filter;
    render();
  });
}
showProduct(featuredProduct, featuredColor);
search.addEventListener('input', render);
render();
draw();

function playEntrance() {
  if (reducedMotion.matches || location.hash || !phone.animate) {
    setSpin(rotating);
    return;
  }

  const scene = document.createElement('div');
  scene.className = 'entrance';
  scene.setAttribute('aria-hidden', 'true');
  const carrier = document.createElement('div');
  carrier.className = 'entrance-carrier';
  const featured = phone.cloneNode(true);
  featured.removeAttribute('id');
  carrier.append(featured);
  scene.append(carrier);
  document.body.append(scene);

  const viewport = scene.getBoundingClientRect();
  const target = stage.getBoundingClientRect();
  const offsetX = target.left + target.width / 2 - viewport.width / 2;
  const offsetY = target.top + target.height / 2 - viewport.height / 2;
  const duration = 2780;
  const sweep = Math.min(viewport.width * .15, 170);
  const approach = Math.min(viewport.height * .17, 145);
  document.body.classList.add('is-opening');

  carrier.animate([
    { transform: `translate3d(${-sweep}px, 65px, -2950px)`, easing: 'ease-out' },
    { transform: `translate3d(${sweep * .73}px, -40px, -770px)`, offset: .27, easing: 'ease-in-out' },
    { transform: `translate3d(${-sweep * .32}px, 16px, ${approach}px)`, offset: .51, easing: 'ease-out' },
    { transform: `translate3d(${sweep * .20}px, -9px, ${approach * .45}px)`, offset: .66, easing: 'ease-in-out' },
    { transform: `translate3d(${offsetX}px, ${offsetY}px, 0)` }
  ], { duration, fill: 'forwards' });

  featured.animate([
    { transform: 'rotateX(36deg) rotateY(-545deg) rotateZ(-29deg)', easing: 'ease-out' },
    { transform: 'rotateX(-22deg) rotateY(-358deg) rotateZ(19deg)', offset: .29 },
    { transform: 'rotateX(18deg) rotateY(-180deg) rotateZ(-14deg)', offset: .49 },
    { transform: 'rotateX(-16deg) rotateY(-4deg) rotateZ(12deg)', offset: .68, easing: 'ease-in-out' },
    { transform: phone.style.transform }
  ], { duration, fill: 'forwards' });

  const reveal = scene.animate([
    { backgroundColor: '#fff', opacity: 0 },
    { backgroundColor: '#fff', opacity: 1, offset: .08 },
    { backgroundColor: '#fff', opacity: 1, offset: .69 },
    { backgroundColor: 'transparent', opacity: 1 }
  ], { duration, fill: 'forwards' });

  function finishEntrance() {
    document.body.classList.remove('is-opening');
    scene.remove();
    window.removeEventListener('focusin', finishEntrance);
    window.removeEventListener('resize', finishEntrance);
    window.removeEventListener('scroll', finishEntrance);
    reducedMotion.removeEventListener('change', finishEntrance);
    setSpin(!reducedMotion.matches && rotating);
  }

  reveal.onfinish = finishEntrance;
  window.addEventListener('focusin', finishEntrance, { once: true });
  window.addEventListener('resize', finishEntrance, { once: true });
  window.addEventListener('scroll', finishEntrance, { once: true });
  reducedMotion.addEventListener('change', finishEntrance, { once: true });
}

playEntrance();
