// The client sends catalog identifiers only. Revalidate every field against
// the deployed catalog so arbitrary strings can never become database keys.
export async function countEngagement(request, db, routes) {
  const reply = status => new Response(null, {status, headers: {
    'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex',
  }});
  const url = new URL(request.url);
  const headers = request.headers;
  if (request.method !== 'POST') return reply(405);
  if (headers.get('origin') !== url.origin || headers.get('sec-fetch-site') !== 'same-origin') return reply(403);
  if (headers.get('dnt') === '1' || headers.get('sec-gpc') === '1') return reply(204);
  if (url.search) return reply(400);
  // Workers can expose an empty POST as a readable stream, even with
  // Content-Length: 0. Reject data without buffering or parsing any payload.
  if (request.body !== null) {
    if (Number(headers.get('content-length')) > 0) return reply(400);
    const reader = request.body.getReader();
    try {
      if (!(await reader.read()).done) return reply(400);
    } catch {
      return reply(400);
    } finally {
      reader.releaseLock();
    }
  }

  const page = headers.get('x-sd-page');
  const action = headers.get('x-sd-action');
  const target = headers.get('x-sd-target') || '';
  const pair = routes.pairs.includes(page);
  const profile = routes.active.includes(page);
  const hub = page === 'compare';
  const picks = page === 'best-alternatives';
  const validProject = routes.active.includes(target);
  const validPair = () => {
    const [a,b,...rest] = target.split('-vs-');
    return !rest.length && a < b && routes.active.includes(a) && routes.active.includes(b);
  };
  const allowed =
    (action === 'view' && !target && (profile || pair || hub || picks)) ||
    (action === 'compare' && hub && validPair()) ||
    (action === 'calculator' && page === 'astrbot' && !target) ||
    (action === 'repository' && profile && target === page) ||
    (action === 'setup' && validProject && (picks || hub || page === target ||
      (pair && page.split('-vs-').includes(target))));
  if (!allowed) return reply(400);

  try {
    await db.prepare(`INSERT INTO daily_actions (day,page,action,target)
      VALUES (date('now'),?,?,?)
      ON CONFLICT (day,page,action,target) DO UPDATE SET total=total+1`)
      .bind(page,action,target).run();
    return reply(204);
  } catch {
    return reply(503);
  }
}
