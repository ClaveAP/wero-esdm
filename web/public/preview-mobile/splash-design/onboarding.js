const splash = document.querySelector('#splash');
const region = document.querySelector('#wilayah');

function showScreen(moveFocus) {
  const choosingRegion = location.hash === '#wilayah';
  splash.hidden = choosingRegion;
  region.hidden = !choosingRegion;
  if (moveFocus) {
    window.scrollTo(0, 0);
    (choosingRegion ? region : splash).focus({preventScroll: true});
  }
}

document.querySelectorAll('.mascot').forEach(mascot => {
  const greeting = mascot.querySelector('.greet');
  mascot.addEventListener('click', () => {
    const waving = mascot.classList.toggle('is-wave');
    mascot.setAttribute('aria-pressed', String(waving));
    greeting.textContent = waving ? 'Hai, aku Tera!' : '';
  });
});

const form = document.querySelector('#monitoring-region');
const option = form.elements.wilayah;
const save = form.querySelector('button[type="submit"]');
const feedback = form.querySelector('.region-feedback');
const next = form.querySelector('.after-region');
const savedNotice = 'Lereng Merapi tersimpan di perangkat ini.';
const storageKey = 'wero-preview-monitoring-region';

try {
  option.checked = localStorage.getItem(storageKey) === option.value;
  if (option.checked) { feedback.textContent = savedNotice; if(next) next.hidden = false; }
} catch {
  // Selection remains available when browser storage is unavailable.
}
save.disabled = !option.checked;
form.addEventListener('change', () => {
  save.disabled = !option.checked;
  feedback.textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!option.checked) return;
  if(next) next.hidden = false;
  try {
    localStorage.setItem(storageKey, option.value);
    feedback.textContent = savedNotice;
  } catch {
    feedback.textContent = 'Lereng Merapi dipilih untuk sesi ini.';
  }
});

showScreen(false);
window.addEventListener('hashchange', () => showScreen(true));
