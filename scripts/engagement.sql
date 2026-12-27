-- Only a rolling window of daily counts. No individual event rows or visitor keys.
CREATE TABLE IF NOT EXISTS daily_actions (
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('view','compare','setup','repository','calculator')),
  target TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, page, action, target)
) WITHOUT ROWID;

CREATE TRIGGER IF NOT EXISTS prune_daily_actions AFTER INSERT ON daily_actions
BEGIN
  DELETE FROM daily_actions WHERE day < date('now','-89 days');
END;
