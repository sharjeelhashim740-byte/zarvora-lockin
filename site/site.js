// Lockin website: menu, price for the visitor's region, and device tabs.
// No tracking, no network requests.

const menu = document.querySelector('.menu');
const links = document.getElementById('navlinks');
if (menu && links) {
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      links.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    }
  });
}

// Show Rs 230 first for visitors whose device is set to Pakistan.
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const languages = navigator.languages || [navigator.language || ''];
const inPakistan = timeZone === 'Asia/Karachi' || languages.some((lang) => /-PK$/i.test(lang));
if (inPakistan) {
  document.querySelectorAll('[data-price], [data-alt]').forEach((element) => {
    const kind = element.dataset.price || element.dataset.alt;
    element.hidden = kind !== 'pkr';
  });
}

// Device tabs for the install steps (WAI-ARIA tabs pattern).
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus) {
  tabs.forEach((other) => {
    const selected = other === tab;
    other.setAttribute('aria-selected', String(selected));
    other.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(other.getAttribute('aria-controls'));
    if (panel) panel.hidden = !selected;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab, false));
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    selectTab(tabs[(index + step + tabs.length) % tabs.length], true);
  });
});
const ua = navigator.userAgent;
const device =
  /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
    ? 'iphone'
    : /Android/.test(ua)
      ? 'android'
      : 'computer';
const initial = document.getElementById('tab-' + device);
if (initial) selectTab(initial, false);

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

// Computers see the Mac & Windows downloads first; phones keep the install steps.
const computerTab = document.getElementById('tab-computer');
if (computerTab && !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) && navigator.maxTouchPoints < 2) {
  selectTab(computerTab, false);
}
