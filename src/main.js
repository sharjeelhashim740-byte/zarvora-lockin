import {
  migrateLegacyStorage,
  readLegacyRoot,
  syncLegacyRoot,
  clearMorrowStorage,
  enablePrivateVault,
  unlockPrivateVault,
  lockPrivateVault,
  disablePrivateVault,
  isPrivateVaultEnabled,
  isPrivateVaultUnlocked,
  exportPrivateVault,
  restorePrivateVault,
} from './core/storage.js';
import { escapeHtml, parseBackup } from './core/security.js';
import { BRAND } from './core/brand.js';
import { formatSeconds } from './features/focus/timer.js';
import { planSteps } from './features/planner/logic.js';
import { icon, iconNames } from './ui/icons.js';
import { renderHtml, insertHtml, installLegacyRenderBridge, sanitizeExistingTree } from './ui/render.js';
import { installActions } from './ui/actions.js';

window.MorrowSecurity = { escapeHtml, parseBackup };
window.MorrowBrand = BRAND;
document.title = BRAND.name + ' — ' + BRAND.descriptor + ' · ' + BRAND.attribution;
window.MorrowStorage = {
  migrateLegacyStorage,
  readLegacyRoot,
  syncLegacyRoot,
  clearMorrowStorage,
  enablePrivateVault,
  unlockPrivateVault,
  lockPrivateVault,
  disablePrivateVault,
  isPrivateVaultEnabled,
  isPrivateVaultUnlocked,
  exportPrivateVault,
  restorePrivateVault,
};
window.MorrowTimer = { formatSeconds };
window.MorrowPlanner = { planSteps };
window.MorrowIcons = { icon, iconNames };
window.MorrowRender = { renderHtml, insertHtml, installLegacyRenderBridge, sanitizeExistingTree };

function loadClassicScript(source) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = source;
    script.async = false;
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', () => reject(new Error('Could not load ' + source)), { once: true });
    document.body.append(script);
  });
}

window.addEventListener('morrow:storage-warning', (event) => {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = event.detail?.message || 'A local save needs attention.';
    toast.classList.add('show');
  }
});

migrateLegacyStorage();
sanitizeExistingTree(document);
installActions(document);
installLegacyRenderBridge();

const publicBase = import.meta.env.BASE_URL || '/';
const appVersion = typeof __MORROW_APP_VERSION__ === 'string' ? __MORROW_APP_VERSION__ : 'dev';
await loadClassicScript(publicBase + 'js/morrow-app.js?v=' + appVersion);

if (typeof window.render === 'function') window.render();

const updateBanner = document.getElementById('updateBanner');
const updateRefresh = document.getElementById('updateRefresh');
let refreshingForUpdate = false;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker
    .register(publicBase + 'sw.js')
    .then((registration) => {
      const showUpdate = () => {
        if (registration.waiting && navigator.serviceWorker.controller && updateBanner) updateBanner.hidden = false;
      };
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'MORROW_UPDATE_READY' && updateBanner) updateBanner.hidden = false;
      });
      registration.addEventListener('updatefound', () => {
        registration.installing?.addEventListener('statechange', showUpdate);
      });
      showUpdate();
      updateRefresh?.addEventListener('click', () => {
        if (!registration.waiting) return;
        refreshingForUpdate = true;
        registration.waiting.postMessage({ type: 'MORROW_ACTIVATE_UPDATE' });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshingForUpdate) location.reload();
      });
    })
    .catch(() => {});
}

document.addEventListener('keydown', (event) => {
  const dialog = document.getElementById('modal');
  if (!dialog?.classList.contains('show')) return;
  if (event.key === 'Escape') {
    window.closeModal?.();
    return;
  }
  if (event.key !== 'Tab') return;
  const controls = [
    ...dialog.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]',
    ),
  ];
  if (!controls.length) return;
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
