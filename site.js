const printButton = document.querySelector('#print');

printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

const studio = document.querySelector('.studio-preview');
const viewControls = studio.querySelector('.studio-views');
const viewButtons = [...viewControls.querySelectorAll('button')];
const screenshot = studio.querySelector('img');
const screenshotLink = studio.querySelector('.studio-full');
const caption = studio.querySelector('figcaption');

viewControls.hidden = false;
viewControls.addEventListener('click', (event) => {
  const view = event.target.closest('button');
  if (!view || view.getAttribute('aria-pressed') === 'true') return;

  for (const button of viewButtons) {
    button.setAttribute('aria-pressed', String(button === view));
  }

  const { image, alt, caption: description } = view.dataset;
  screenshot.src = new URL(`${image}.jpg`, screenshot.src).href;
  screenshot.alt = alt;
  screenshotLink.href = new URL(`${image}.png`, screenshotLink.href).href;
  screenshotLink.setAttribute('aria-label', `Open full-size Viddie ${view.textContent.toLowerCase()} screenshot`);
  caption.textContent = description;
});

const gallery = document.querySelector('.gallery-dialog');
const galleryImage = gallery.querySelector('.gallery-image');
const galleryCaption = gallery.querySelector('.gallery-caption');

const productShots = [...document.querySelectorAll('.product-shot')];
const galleryItems = [
  ...viewButtons.map((button) => ({
    src: new URL(`${button.dataset.image}.jpg`, screenshot.src).href,
    alt: button.dataset.alt,
    caption: button.dataset.caption
  })),
  ...productShots.map((link) => ({
    src: link.href,
    alt: link.querySelector('img').alt,
    caption: link.dataset.caption
  }))
];
let galleryIndex = 0;

function showGalleryItem(index) {
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  galleryImage.src = item.src;
  galleryImage.alt = item.alt;
  galleryCaption.textContent = item.caption;
}

function updateGallery() {
  const selected = galleryItems.findIndex((item) => item.src === screenshot.src);
  showGalleryItem(Math.max(0, selected));
}

function moveGallery(direction) {
  showGalleryItem(galleryIndex + direction);
}

productShots.forEach((link, index) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    stopWalkthrough();
    showGalleryItem(viewButtons.length + index);
    gallery.showModal();
  });
});

screenshotLink.addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  updateGallery();
  gallery.showModal();
});
screenshotLink.textContent = 'Explore gallery ↗';
screenshotLink.setAttribute('aria-haspopup', 'dialog');
gallery.querySelector('.gallery-close').addEventListener('click', () => gallery.close());
gallery.querySelector('.gallery-previous').addEventListener('click', () => moveGallery(-1));
gallery.querySelector('.gallery-next').addEventListener('click', () => moveGallery(1));
gallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') moveGallery(-1);
  if (event.key === 'ArrowRight') moveGallery(1);
});
gallery.addEventListener('click', (event) => {
  if (event.target !== gallery) return;
  const bounds = gallery.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) gallery.close();
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.resume-section, .project-details article, .site-footer').forEach((section) => reveal.observe(section));
}

studio.querySelector('.studio-image').addEventListener('click', () => screenshotLink.click());
viewControls.addEventListener('click', () => {
  studio.dataset.view = viewButtons.find((button) => button.getAttribute('aria-pressed') === 'true').dataset.image;
});

const walkthrough = studio.querySelector('.walkthrough');
const position = walkthrough.querySelector('input');
const playButton = walkthrough.querySelector('.walkthrough-play');
let playback;

function stopWalkthrough() {
  clearInterval(playback);
  playback = undefined;
  playButton.setAttribute('aria-pressed', 'false');
  playButton.textContent = 'Play walkthrough';
}

function syncWalkthrough() {
  const selected = viewButtons.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
  position.value = selected;
  position.setAttribute('aria-valuetext', viewButtons[selected].textContent);
}

walkthrough.hidden = false;
viewControls.addEventListener('click', syncWalkthrough);
position.addEventListener('input', () => {
  stopWalkthrough();
  viewButtons[Number(position.value)].click();
});
playButton.addEventListener('click', () => {
  if (playback) {
    stopWalkthrough();
    return;
  }
  playButton.setAttribute('aria-pressed', 'true');
  playButton.textContent = 'Pause walkthrough';
  playback = setInterval(() => {
    const next = (Number(position.value) + 1) % viewButtons.length;
    viewButtons[next].click();
  }, 4000);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopWalkthrough();
});
gallery.addEventListener('close', syncWalkthrough);
screenshotLink.addEventListener('click', stopWalkthrough);

const pointerMotion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
studio.addEventListener('pointermove', (event) => {
  if (!pointerMotion.matches || document.body.classList.contains('effects-off')) return;
  const bounds = studio.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  studio.style.setProperty('--tilt-x', `${(0.5 - y) * 3}deg`);
  studio.style.setProperty('--tilt-y', `${(x - 0.5) * 3}deg`);
  studio.style.setProperty('--light-x', `${x * 100}%`);
  studio.style.setProperty('--light-y', `${y * 100}%`);
});
studio.addEventListener('pointerleave', () => {
  studio.style.setProperty('--tilt-x', '0deg');
  studio.style.setProperty('--tilt-y', '0deg');
});

const layerDetails = {
  workspace: ['The creator workspace', 'Scene-level controls bring together narration, visual assets, captions, and timing. Creators can reorder scenes, replace individual assets, and mix audio while keeping the storyboard editable.'],
  api: ['The application layer', 'Django REST Framework connects the React workspace to projects, reusable media assets, and provider integrations. The same product brings storyboard generation, scene editing, and publishing connections into one workflow.'],
  tasks: ['Background media work', 'Celery and Redis support background work in the media pipeline. Viddie integrates multiple image, video, and voice providers, with Docker supporting self-hosting of the full stack.'],
  export: ['From scenes to a finished video', 'FFmpeg handles video exports with captions, transitions, narration, and music. Creators can finish in landscape, portrait, or square format and publish through configured YouTube, TikTok, and Instagram connections.']
};
const engineering = document.querySelector('.architecture');
engineering.addEventListener('click', (event) => {
  const layer = event.target.closest('[data-layer]');
  if (!layer) return;
  for (const button of engineering.querySelectorAll('[data-layer]')) {
    button.setAttribute('aria-pressed', String(button === layer));
  }
  const [title, description] = layerDetails[layer.dataset.layer];
  engineering.querySelector('.architecture-detail h3').textContent = title;
  engineering.querySelector('.architecture-detail p').textContent = description;
});

const quickDialog = document.querySelector('.quick-dialog');
const quickOpen = document.querySelector('.quick-open');
const quickSearch = quickDialog.querySelector('input');
const quickLinks = [...quickDialog.querySelectorAll('nav a')];

function openQuickNavigation() {
  quickSearch.value = '';
  quickLinks.forEach((link) => { link.hidden = false; });
  quickDialog.querySelector('.quick-empty').hidden = true;
  quickDialog.showModal();
  quickSearch.focus();
}

quickOpen.hidden = false;
quickOpen.addEventListener('click', openQuickNavigation);
quickDialog.querySelector('.quick-close').addEventListener('click', () => quickDialog.close());
quickDialog.querySelector('nav').addEventListener('click', (event) => {
  if (event.target.closest('a')) quickDialog.close();
});
quickSearch.addEventListener('input', () => {
  const query = quickSearch.value.trim().toLowerCase();
  quickLinks.forEach((link) => { link.hidden = !link.textContent.toLowerCase().includes(query); });
  quickDialog.querySelector('.quick-empty').hidden = quickLinks.some((link) => !link.hidden);
});
quickSearch.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') quickLinks.find((link) => !link.hidden)?.click();
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (quickDialog.open) quickDialog.close();
    else if (!gallery.open) openQuickNavigation();
  }
});

const copyEmail = document.querySelector('.copy-email');
if (navigator.clipboard?.writeText) {
  copyEmail.hidden = false;
  copyEmail.setAttribute('aria-live', 'polite');
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('kostas2372@gmail.com');
      copyEmail.textContent = 'Email copied ✓';
    } catch {
      copyEmail.textContent = 'Select the email to copy';
    }
  });
}

const terminal = document.querySelector('.terminal-dialog');
const terminalOpen = document.querySelector('.terminal-open');
const terminalInput = terminal.querySelector('input');
const terminalOutput = terminal.querySelector('.terminal-output');
const terminalHistory = [];
let historyIndex = 0;
const commands = {
  help: 'Commands\n  whoami      About Kostas\n  stack       Technologies I use\n  viddie      My AI video studio\n  experience  Professional experience\n  contact     Email and GitHub\n  clear       Clear this terminal',
  whoami: 'Kostas Damianos\nBackend / Full-Stack Developer\nThessaloniki, Greece\n3+ years building Django and React applications for payments, finance, and AI-powered media.',
  stack: 'BACKEND\nPython · Django · Django REST Framework · Celery · Redis · pytest · .NET\n\nFRONTEND & INFRASTRUCTURE\nReact · Tailwind CSS · Docker · FFmpeg · Git · Azure · Azure DevOps · Sentry · Superset\n\nINTEGRATIONS & AI\nStripe · HubSpot · OpenAI · Azure OpenAI · Hugging Face',
  viddie: 'Viddie — AI video studio\n\nI built the workflow from editable storyboards and multi-provider media generation to scene-level editing, captions, audio mixing, FFmpeg exports, and publishing integrations.\n\nStack: Django REST Framework / React / Celery / Redis / FFmpeg / Docker',
  experience: 'GuestReady / RentalReady\nFull-Stack Developer · Oct 2025 – Oct 2026\nFinance workflows, Stripe Connect/KYC, payouts, referrals, and production reliability.\n\nDeloitte\nBackend Developer · Sep 2023 – Sep 2025\nDjango APIs, database optimization, Azure deployments, CI/CD, and LLM-powered tools.',
  contact: 'Email: kostas2372@gmail.com\nGitHub: github.com/kostas2370'
};

function runPortfolioCommand(value) {
  const command = value.trim().toLowerCase();
  if (!command) return;
  terminalHistory.push(value.trim());
  historyIndex = terminalHistory.length;
  terminalInput.value = '';
  if (command === 'matrix' || command === 'network') setVisualScene(command);
  if (command === 'clear') {
    terminalOutput.replaceChildren();
    terminalInput.focus();
    return;
  }
  const entry = document.createElement('div');
  entry.className = 'terminal-entry';
  const prompt = document.createElement('p');
  prompt.className = 'terminal-echo';
  prompt.textContent = `❯ ${value.trim()}`;
  const result = document.createElement('pre');
  result.textContent = commands[command] ?? `Unknown command: ${value.trim()}. Type help to see the available commands.`;
  entry.append(prompt, result);
  if (command === 'viddie' || command === 'contact') {
    const link = document.createElement('a');
    link.href = command === 'viddie' ? 'https://viddiecreator.com/' : 'mailto:kostas2372@gmail.com';
    link.textContent = command === 'viddie' ? 'Visit Viddie ↗' : 'Send an email ↗';
    entry.append(link);
  }
  terminalOutput.append(entry);
  if (terminalOutput.children.length > 30) terminalOutput.firstElementChild.remove();
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
  terminalInput.focus();
}

terminalOpen.hidden = false;
terminalOpen.addEventListener('click', () => {
  terminal.showModal();
  terminalInput.focus();
});
terminal.querySelector('.terminal-close').addEventListener('click', () => terminal.close());
terminal.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  runPortfolioCommand(terminalInput.value);
});
terminal.querySelector('.terminal-suggestions').hidden = false;
terminal.querySelector('.terminal-suggestions').addEventListener('click', (event) => {
  const command = event.target.closest('button');
  if (command) runPortfolioCommand(command.textContent);
});
terminalInput.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' && !event.shiftKey && terminalInput.value) {
    const matches = [...Object.keys(commands), 'clear'].filter((command) => command.startsWith(terminalInput.value.toLowerCase()));
    if (matches.length === 1) {
      event.preventDefault();
      terminalInput.value = matches[0];
    }
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? -1 : 1;
    historyIndex = Math.max(0, Math.min(terminalHistory.length, historyIndex + direction));
    terminalInput.value = terminalHistory[historyIndex] ?? '';
  }
});

const constellation = document.querySelector('.constellation');
const effectsToggle = document.querySelector('.effects-toggle');
const drawing = constellation.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let effectsEnabled = !reducedMotion.matches;
let animationFrame;
let lastFrame = 0;
let skyWidth = 0;
let skyHeight = 0;
let stars = [];
let visualScene = 'network';
let rainColumns = [];
let waves = [];
const pointer = { x: -1000, y: -1000 };

function resizeConstellation() {
  skyWidth = window.innerWidth;
  skyHeight = window.innerHeight;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  constellation.width = skyWidth * density;
  constellation.height = skyHeight * density;
  drawing.setTransform(density, 0, 0, density, 0, 0);
  rainColumns = Array.from({ length: Math.ceil(skyWidth / 25) }, () => ({ y: Math.random() * skyHeight, speed: 0.6 + Math.random() * 0.8, offset: Math.floor(Math.random() * 64) }));
  stars = Array.from({ length: skyWidth < 600 ? 26 : 58 }, () => ({
    x: Math.random() * skyWidth,
    y: Math.random() * skyHeight,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
    radius: Math.random() * 1.4 + 0.6
  }));
}

function drawConstellation(now) {
  const elapsed = Math.min((now - lastFrame) / 16.67, 2);
  lastFrame = now;
  drawing.clearRect(0, 0, skyWidth, skyHeight);
  if (visualScene === 'matrix') {
    drawCodeRain(elapsed);
    animationFrame = requestAnimationFrame(drawConstellation);
    return;
  }
  drawWaves(elapsed);
  for (let index = 0; index < stars.length; index++) {
    const star = stars[index];
    star.x = (star.x + star.vx * elapsed + skyWidth) % skyWidth;
    star.y = (star.y + star.vy * elapsed + skyHeight) % skyHeight;
    drawing.fillStyle = '#d7bbff';
    drawing.beginPath();
    drawing.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    drawing.fill();
    for (let otherIndex = index + 1; otherIndex < stars.length; otherIndex++) {
      const other = stars[otherIndex];
      const distance = Math.hypot(star.x - other.x, star.y - other.y);
      if (distance > 155) continue;
      drawing.strokeStyle = `rgba(178, 134, 238, ${(1 - distance / 155) * 0.32})`;
      drawing.beginPath();
      drawing.moveTo(star.x, star.y);
      drawing.lineTo(other.x, other.y);
      drawing.stroke();
    }
    const pointerDistance = Math.hypot(star.x - pointer.x, star.y - pointer.y);
    if (pointerDistance < 220) {
      drawing.strokeStyle = `rgba(207, 183, 255, ${(1 - pointerDistance / 220) * 0.7})`;
      drawing.beginPath();
      drawing.moveTo(star.x, star.y);
      drawing.lineTo(pointer.x, pointer.y);
      drawing.stroke();
    }
  }
  animationFrame = requestAnimationFrame(drawConstellation);
}

function syncEffects() {
  cancelAnimationFrame(animationFrame);
  const active = effectsEnabled && !reducedMotion.matches;
  document.body.classList.toggle('effects-off', !active);
  constellation.hidden = !active;
  effectsToggle.textContent = active ? 'Effects on' : 'Effects off';
  effectsToggle.setAttribute('aria-pressed', String(active));
  effectsToggle.disabled = reducedMotion.matches;
  if (active && !document.hidden) {
    lastFrame = performance.now();
    animationFrame = requestAnimationFrame(drawConstellation);
  }
}

if (drawing) {
  effectsToggle.hidden = false;
  resizeConstellation();
  syncEffects();
  window.addEventListener('resize', resizeConstellation);
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });
  effectsToggle.addEventListener('click', () => {
    effectsEnabled = !effectsEnabled;
    syncEffects();
  });
  reducedMotion.addEventListener('change', syncEffects);
  document.addEventListener('visibilitychange', syncEffects);
}

const sceneControl = document.querySelector('.scene-control');
const sceneSelect = sceneControl.querySelector('select');
const codeCharacters = '01{}[]<>/PYTHON.DJANGO.REACT.CELERY.REDIS.FFMPEG';

function drawCodeRain(elapsed) {
  drawing.font = '13px ui-monospace, monospace';
  rainColumns.forEach((column, index) => {
    column.y += column.speed * elapsed;
    if (column.y > skyHeight + 260) column.y = -20;
    for (let trail = 0; trail < 14; trail++) {
      const row = Math.floor(column.y / 20) - trail;
      const glyph = codeCharacters[((row + column.offset) % codeCharacters.length + codeCharacters.length) % codeCharacters.length];
      drawing.fillStyle = trail === 0 ? '#d1ffdc' : `rgba(115, 223, 150, ${(1 - trail / 14) * 0.5})`;
      drawing.fillText(glyph, index * 25, column.y - trail * 20);
    }
  });
}

function drawWaves(elapsed) {
  waves = waves.filter((wave) => wave.radius < 250);
  for (const wave of waves) {
    wave.radius += elapsed * 2.4;
    drawing.strokeStyle = `rgba(215, 187, 255, ${(1 - wave.radius / 250) * 0.5})`;
    drawing.beginPath();
    drawing.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
    drawing.stroke();
  }
}

function setVisualScene(scene) {
  visualScene = scene;
  sceneSelect.value = scene;
  document.body.dataset.scene = scene;
  effectsEnabled = true;
  if (drawing) syncEffects();
}

commands.matrix = 'Code rain selected. Use network to return to the constellation.';
commands.network = 'Constellation selected. Click the background to send a wave through the network.';
commands.help += '\n  matrix      Switch to code rain\n  network     Switch to the constellation';
if (drawing) {
  sceneControl.hidden = false;
  sceneSelect.addEventListener('change', () => setVisualScene(sceneSelect.value));
  window.addEventListener('pointerdown', (event) => {
    if (!effectsEnabled || reducedMotion.matches || event.target.closest('a, button, input, select, dialog')) return;
    waves.push({ x: event.clientX, y: event.clientY, radius: 0 });
    waves = waves.slice(-8);
  }, { passive: true });
}


const screenFilters = document.querySelector('.screen-filters');
const screenCards = [...document.querySelectorAll('.product-screen')];
const browserControls = document.querySelector('.screen-browser-controls');
const thumbnails = browserControls.querySelector('.screen-thumbnails');
let availableScreens = screenCards;
let currentScreen = 0;
const thumbnailButtons = screenCards.map((card, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = ['Look & sound', 'Preview', 'Captions', 'Series', 'Shorts', 'Mobile audio'][index];
  button.addEventListener('click', () => selectProductScreen(card));
  thumbnails.append(button);
  return button;
});

function selectProductScreen(card) {
  currentScreen = availableScreens.indexOf(card);
  screenCards.forEach((screen, index) => {
    screen.hidden = screen !== card;
    thumbnailButtons[index].hidden = !availableScreens.includes(screen);
    thumbnailButtons[index].setAttribute('aria-pressed', String(screen === card));
  });
  const title = card.querySelector('h3').textContent;
  browserControls.querySelector('.screen-position').textContent = `${currentScreen + 1} / ${availableScreens.length} · ${title}`;
}

screenFilters.hidden = false;
browserControls.hidden = false;
document.querySelector('.screen-grid').classList.add('is-browser');
selectProductScreen(screenCards[0]);
screenFilters.addEventListener('click', (event) => {
  const filter = event.target.closest('[data-filter]');
  if (!filter) return;
  screenFilters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button === filter));
  });
  availableScreens = screenCards.filter((screen) => filter.dataset.filter === 'All' || screen.dataset.category === filter.dataset.filter);
  selectProductScreen(availableScreens[0]);
});
browserControls.querySelector('.screen-previous').addEventListener('click', () => {
  selectProductScreen(availableScreens[(currentScreen - 1 + availableScreens.length) % availableScreens.length]);
});
browserControls.querySelector('.screen-next').addEventListener('click', () => {
  selectProductScreen(availableScreens[(currentScreen + 1) % availableScreens.length]);
});

const workbenchTabs = document.querySelector('.workbench-tabs');
const workViews = [...document.querySelectorAll('[data-work-view]')];
function selectWorkView(name) {
  workViews.forEach((view) => { view.hidden = view.dataset.workView !== name; });
  workbenchTabs.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.work === name));
  });
}
workbenchTabs.hidden = false;
workbenchTabs.addEventListener('click', (event) => {
  const button = event.target.closest('[data-work]');
  if (button) selectWorkView(button.dataset.work);
});
function revealLinkedWorkView() {
  const target = document.getElementById(location.hash.slice(1));
  const view = target?.closest('[data-work-view]');
  selectWorkView(view?.dataset.workView || 'overview');
  if (view) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
}
window.addEventListener('hashchange', revealLinkedWorkView);
revealLinkedWorkView();
