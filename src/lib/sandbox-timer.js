// Hypothetical reset now, conditional on a running session. No server access.
export function remainingTime(ttl, idle, age) {
  if (![ttl, idle, age].every(Number.isSafeInteger) || ttl <= 0 || idle <= 0 || age < 0) return null;
  const lifetime = Math.max(0, ttl - age);
  return {minutes: Math.min(idle, lifetime), limit: lifetime === 0 ? 'expired' :
    lifetime === idle ? 'both' : lifetime < idle ? 'ttl' : 'idle'};
}
