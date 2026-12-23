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
