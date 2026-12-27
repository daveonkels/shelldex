-- Exclude the partial launch day and production checks on December 27 UTC.
SELECT date('now','-14 days') AS window_start, date('now','-1 day') AS window_end,
  MIN(day) AS first_day_with_counts, COUNT(DISTINCT day) AS days_with_counts
FROM daily_actions WHERE day > '2026-12-27' AND day >= date('now','-14 days') AND day < date('now');
-- Most recent 14 complete UTC days. A view can produce multiple different clicks.
SELECT page,
  SUM(CASE WHEN action = 'view' THEN total ELSE 0 END) AS views,
  SUM(CASE WHEN action = 'compare' THEN total ELSE 0 END) AS pairs_opened,
  SUM(CASE WHEN action = 'setup' THEN total ELSE 0 END) AS setup_clicks,
  SUM(CASE WHEN action = 'repository' THEN total ELSE 0 END) AS repository_clicks,
  SUM(CASE WHEN action = 'calculator' THEN total ELSE 0 END) AS calculator_uses
FROM daily_actions
WHERE day > '2026-12-27' AND day >= date('now','-14 days') AND day < date('now')
GROUP BY page ORDER BY setup_clicks DESC, views DESC;
SELECT page, action, target, SUM(total) AS actions FROM daily_actions
WHERE day > '2026-12-27' AND day >= date('now','-14 days') AND day < date('now') AND target <> ''
GROUP BY page, action, target ORDER BY actions DESC;
