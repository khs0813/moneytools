import { SafeArea, closeView, graniteEvent } from '@apps-in-toss/web-framework';

function isInTossWebView() {
  return typeof window !== 'undefined' && window.ReactNativeWebView != null;
}

function hasAppsInTossConstants() {
  return typeof window !== 'undefined'
    && window.__appsInTossConstants != null
    && typeof window.__appsInTossConstants === 'object';
}

function safeCall(fn) {
  try {
    const result = fn();
    return result && typeof result.then === 'function' ? result.catch(() => {}) : Promise.resolve(result);
  } catch {
    return Promise.resolve(undefined);
  }
}

function shouldApplyTopInset(top) {
  if (top <= 0) return false;
  const screenHeight = Number(window.screen?.height) || 0;
  const innerHeight = Number(window.innerHeight) || 0;
  return screenHeight > 0 && innerHeight > 0 ? (screenHeight - innerHeight) < (top + 16) : false;
}

function applySafeAreaInsets(insets) {
  if (!insets || typeof insets !== 'object') return;
  const top = Math.max(0, Number(insets.top) || 0);
  const bottom = Math.max(0, Number(insets.bottom) || 0);
  const left = Math.max(0, Number(insets.left) || 0);
  const right = Math.max(0, Number(insets.right) || 0);
  const applyTop = shouldApplyTopInset(top);
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--ait-safe-top', `${applyTop ? top : 0}px`);
  rootStyle.setProperty('--ait-safe-bottom', `${bottom}px`);
  rootStyle.setProperty('--ait-safe-left', `${left}px`);
  rootStyle.setProperty('--ait-safe-right', `${right}px`);
}

function normalizeRoute(pathname) {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
  return cleaned || '/';
}

let navDepth = 0;

function updateActiveLinks(pageKey) {
  document.querySelectorAll('.side-nav a[data-nav-key]').forEach((a) => {
    a.classList.toggle('active', a.dataset.navKey === pageKey);
  });
  document.querySelectorAll('.ait-quickbar-links a[data-quick-chip]').forEach((a) => {
    const active = a.dataset.quickChip === pageKey;
    a.classList.toggle('active', active);
    if (active) {
      a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  });
}

function renderRoute(targetHref, { pushHistory = true, scrollToTop = true } = {}) {
  const pages = window.__AIT_PAGES__;
  const main = document.querySelector('main.main-content');
  if (!pages || !main) return false;

  let url;
  try {
    url = new URL(targetHref, window.location.origin);
  } catch {
    return false;
  }

  const route = normalizeRoute(url.pathname);
  const entry = pages[route] || pages['/'];
  if (!entry) return false;

  const footer = main.querySelector('footer.footer');
  const footerClone = footer ? footer.cloneNode(true) : null;

  main.innerHTML = entry.mainHtml;
  if (footerClone) {
    // Remove script tags inside cloned footer so they don't re-execute
    footerClone.querySelectorAll('script').forEach((s) => s.remove());
    main.appendChild(footerClone);
  }

  main.dataset.pagePath = route;
  main.dataset.pageKey = entry.key;
  document.title = entry.title;
  updateActiveLinks(entry.key);

  if (typeof window.MoneytoolsSetMenuOpen === 'function') {
    window.MoneytoolsSetMenuOpen(false);
  }

  if (pushHistory) {
    try {
      const searchAndHash = `${url.search}${url.hash}`;
      window.history.pushState({ route }, '', `${route}${searchAndHash}`);
      navDepth += 1;
    } catch {
      // ignore history errors in restricted schemes
    }
  }

  if (typeof window.MoneytoolsInitPage === 'function') {
    window.MoneytoolsInitPage(main);
  }

  if (scrollToTop) {
    if (url.hash) {
      const targetEl = document.getElementById(url.hash.slice(1));
      if (targetEl) {
        targetEl.scrollIntoView();
        return true;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  return true;
}

function handleBackAction() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList.contains('open')) {
    if (typeof window.MoneytoolsSetMenuOpen === 'function') {
      window.MoneytoolsSetMenuOpen(false);
    } else {
      sidebar.classList.remove('open');
      document.body.classList.remove('menu-open');
    }
    return;
  }

  const currentRoute = normalizeRoute(
    document.querySelector('main.main-content')?.dataset.pagePath || window.location.pathname
  );

  if (navDepth > 0) {
    navDepth = Math.max(0, navDepth - 1);
    window.history.back();
    return;
  }

  if (currentRoute !== '/') {
    renderRoute('/', { pushHistory: false, scrollToTop: true });
    return;
  }

  if (isInTossWebView()) {
    safeCall(() => closeView());
  }
}

function initAitRouter() {
  if (document.documentElement.dataset.aitRouterReady === 'true') return;
  document.documentElement.dataset.aitRouterReady = 'true';

  const main = document.querySelector('main.main-content');
  const currentRoute = normalizeRoute(window.location.pathname);
  const renderedRoute = normalizeRoute(main?.dataset.pagePath || '/');
  if (currentRoute !== renderedRoute && window.__AIT_PAGES__?.[currentRoute]) {
    renderRoute(`${currentRoute}${window.location.search}${window.location.hash}`, {
      pushHistory: false,
      scrollToTop: false
    });
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) {
      return;
    }
    const rawHref = anchor.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(rawHref)) {
      return;
    }
    let resolved;
    try {
      resolved = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }
    if (resolved.origin !== window.location.origin) return;
    if (/\.(xml|json|txt|jpg|jpeg|png|svg|pdf|csv)$/i.test(resolved.pathname)) return;

    const targetRoute = normalizeRoute(resolved.pathname);
    if (window.__AIT_PAGES__?.[targetRoute]) {
      event.preventDefault();
      renderRoute(`${targetRoute}${resolved.search}${resolved.hash}`, {
        pushHistory: true,
        scrollToTop: true
      });
    }
  });

  window.addEventListener('popstate', () => {
    navDepth = Math.max(0, navDepth - 1);
    renderRoute(`${window.location.pathname}${window.location.search}${window.location.hash}`, {
      pushHistory: false,
      scrollToTop: true
    });
  });
}

window.__aitBridge = {
  get inToss() {
    return isInTossWebView();
  },
  closeMiniApp() {
    if (isInTossWebView()) safeCall(() => closeView());
  },
  navigate(path) {
    return renderRoute(path, { pushHistory: true, scrollToTop: true });
  }
};

if (isInTossWebView()) {
  if (hasAppsInTossConstants()) {
    safeCall(() => applySafeAreaInsets(SafeArea.get()));
  }
  safeCall(() => SafeArea.subscribe({ onEvent: (insets) => applySafeAreaInsets(insets) }));
  safeCall(() => graniteEvent.addEventListener('backEvent', {
    onEvent: () => handleBackAction(),
    onError: () => {}
  }));
  safeCall(() => graniteEvent.addEventListener('homeEvent', {
    onEvent: () => {
      navDepth = 0;
      renderRoute('/', { pushHistory: false, scrollToTop: true });
    },
    onError: () => {}
  }));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAitRouter);
} else {
  initAitRouter();
}
