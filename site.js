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
