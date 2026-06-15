export function scrollToSection(event, href, { plan } = {}) {
  if (event) event.preventDefault();

  const id = href.replace('#', '').split('?')[0];
  const target = document.getElementById(id);

  if (plan) {
    sessionStorage.setItem('travelhub-selected-plan', plan);
    window.dispatchEvent(new CustomEvent('travelhub:select-plan', { detail: { plan } }));
  }

  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.pushState(null, '', `#${id}`);
  }
}
