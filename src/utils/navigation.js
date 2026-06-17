import { persistPlan } from './planStorage';

/** Abre login, registro o la app en una pestaña nueva desde el landing. */
export const APP_ENTRY_TAB = {
  target: '_blank',
  rel: 'noopener noreferrer',
};

export function openAppEntry(path) {
  window.open(path, '_blank', 'noopener,noreferrer');
}

export function saveSelectedPlan(plan) {
  persistPlan(plan);
  window.dispatchEvent(new CustomEvent('travelhub:select-plan', { detail: { plan } }));
}

export function scrollToSection(event, href, { plan } = {}) {
  event?.preventDefault?.();
  const target = document.querySelector(href);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (plan) {
    saveSelectedPlan(plan);
  }
}
