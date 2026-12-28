import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const day = (time) => new Date(time + 9 * 3600000).toISOString().slice(0, 10);
const published = (d) =>
  d?.status === 'published' &&
  /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
  Array.isArray(d.items) &&
  d.items.length > 0;
export function plan(action, live, stored, today, attempted) {
  if (!published(stored) || !published(live) || live.date >= today || stored.date > today) return false;
  if (action === 'deploy') return stored.date === today && stored.date > live.date;
  return action === 'publish' && stored.date < today && !attempted;
}
async function get(url, headers = {}) {
  const r = await fetch(url, {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return r.json();
}
async function attemptedToday(today) {
  const headers = { authorization: 'Bearer ' + process.env.GH_TOKEN };
  const api = 'https://api.github.com/repos/kinggorae/vetman-briefing/actions/';
  const { workflow_runs: runs } = await get(
    api + 'workflows/daily.yml/runs?branch=main&per_page=25',
    headers,
  );
  for (const run of runs) {
    if (String(run.id) === process.env.GITHUB_RUN_ID || day(Date.parse(run.created_at)) !== today) continue;
    if (run.status !== 'completed' || run.conclusion === 'cancelled' || run.conclusion === 'success')
      return true;
    const { jobs } = await get(api + 'runs/' + run.id + '/jobs?filter=all&per_page=100', headers);
    if (
      !jobs.length ||
      jobs.length === 100 ||
      jobs.some(
        (j) =>
          j.name === 'newsroom' &&
          (!j.steps?.length ||
            j.steps.some(
              (s) => s.name === 'Collect source-first draft candidates' && s.conclusion !== 'skipped',
            )),
      )
    )
      return true;
  }
  return false;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const action = process.argv[2],
    today = day(Date.now());
  const live = await get('https://news.vetmanlab.com/latest.json');
  const stored = JSON.parse(readFileSync('site/latest.json', 'utf8'));
  const possible = plan(action, live, stored, today, false);
  const needed = possible && (action === 'deploy' || !(await attemptedToday(today)));
  console.log({ action, today, publicDate: live.date, storedDate: stored.date, needed });
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'needed=' + needed + '\n');
}
