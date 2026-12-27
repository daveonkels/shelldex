// Count a given action and destination once per page load. The in-memory set
// disappears on navigation. Only the site origin goes in the referrer. No paths, query strings or form data.
export function observeActions(doc, nav, send) {
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl) return;
  const page = doc.querySelector('main')?.dataset.page;
  if (!page) return;
  const seen = new Set();
  function count(action, target = '') {
    if (doc.visibilityState !== 'visible') return;
    const key = action + ':' + target;
    if (seen.has(key)) return;
    seen.add(key);
    void send('/_engagement', {
      method: 'POST', credentials: 'omit', mode: 'same-origin', referrerPolicy: 'origin',
      cache: 'no-store', redirect: 'error', keepalive: true,
      headers: {'X-SD-Page': page, 'X-SD-Action': action, 'X-SD-Target': target},
    }).catch(() => {});
  }
  function view() {
    count('view');
    const pair = doc.querySelector('#compare-results:not(.hidden)')?.dataset.pair;
    if (pair) count('compare', pair);
  }
  doc.addEventListener('visibilitychange', view);
  doc.addEventListener('comparison-rendered', view);
  doc.addEventListener('input', event => {
    if (event.isTrusted && event.target.closest('#timeout-inputs')) count('calculator');
  });
  function click(event) {
    if (!event.isTrusted || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('a[data-action]');
    if (link) count(link.dataset.action, link.dataset.project);
  }
  doc.addEventListener('click', click, true);
  doc.addEventListener('auxclick', click, true);
  view();
}
