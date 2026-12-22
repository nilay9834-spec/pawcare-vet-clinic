// Runs before every build: saves the current website content so the first visit needs no waiting.
// If the API can't be reached, the build carries on and the site loads from the API as before.
import { writeFile } from 'node:fs/promises';

const url = process.env.SNAPSHOT_URL ?? 'https://pawcare-api-gzjn.onrender.com/api/getSiteContent';

try {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(90_000), // a sleeping server can take about a minute to wake
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data.settings || !data.services) throw new Error('unexpected response');
  await writeFile(new URL('../src/lib/snapshot.json', import.meta.url), JSON.stringify({ ...data, taken: [] }));
  console.log('Content snapshot saved');
} catch (e) {
  console.warn('Content snapshot skipped:', e.message);
}
