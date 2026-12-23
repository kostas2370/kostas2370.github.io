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

function updateGallery() {
  galleryImage.src = screenshot.src;
  galleryImage.alt = screenshot.alt;
  galleryCaption.textContent = caption.textContent;
}

function moveGallery(direction) {
  const selected = viewButtons.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
  const next = (selected + direction + viewButtons.length) % viewButtons.length;
  viewButtons[next].click();
  updateGallery();
}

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
  if (!pointerMotion.matches) return;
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
