// Plain URLs — /dashboard, /resume, /signin — instead of /#/dashboard. Moving between screens changes the address
// with the browser's History API (no page load). Every path is served by pages/[[...slug]].jsx.
//
// Our history entries carry { mf: 1 } and no Next.js marker, so Next's own router leaves back/forward to us.

const EVENT = 'monofolio:navigate';

/** "/resume" → "resume"; "/" → "" */
export const currentRoute = () => window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
/** ?tab=code&full=1 … */
export const currentQuery = () => new URLSearchParams(window.location.search);

/** Go to a screen: navigate('resume'), navigate('/studio?tab=code'), navigate('/', { replace: true }). */
export function navigate(to, { replace = false } = {}) {
  const url = `/${String(to).replace(/^\/+/, '')}`;
  if (url !== window.location.pathname + window.location.search) window.history[replace ? 'replaceState' : 'pushState']({ mf: 1 }, '', url);
  window.dispatchEvent(new Event(EVENT));
}

/** Call fn whenever the screen changes (our navigate() and the back / forward buttons). Returns an unsubscribe. */
export function onNavigate(fn) {
  window.addEventListener(EVENT, fn);
  window.addEventListener('popstate', fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('popstate', fn);
  };
}

/** onClick for <a href="/somewhere">: switch screens in place, but let ctrl/cmd-click open a new tab as usual. */
export function linkTo(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(e.currentTarget.getAttribute('href'));
}

// Old links and bookmarks used /#/resume — turn them into /resume once, on load.
if (typeof window !== 'undefined') {
  const old = window.location.hash.match(/^#\/?([^#]*)$/);
  if (old && window.location.hash.startsWith('#/')) window.history.replaceState({ mf: 1 }, '', `/${old[1]}`);
  else window.history.replaceState({ mf: 1 }, '', window.location.href); // our entry from the start, so Next.js leaves Back to us
}
