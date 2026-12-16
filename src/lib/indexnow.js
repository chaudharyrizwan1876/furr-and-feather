// IndexNow: tells Bing, Yandex, Seznam and Naver the moment a page is
// added, changed or removed, instead of waiting for them to re-crawl.
// Bing's index also feeds ChatGPT search and Microsoft Copilot, so this
// is the fastest way to get new products in front of AI assistants.
//
// The key is public by design (search engines fetch it from
// /indexnow.txt to prove we own the site), so it can live in the code.
// Only production pings: local and preview builds stay silent.
import { after } from 'next/server';
import { SITE_URL, absoluteUrl } from '@/lib/site';

export const INDEXNOW_KEY = process.env.INDEXNOW_KEY || '791287893adf41eaa62d671a8dc6ec6b';

async function submit(urls) {
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: absoluteUrl('/indexnow.txt'),
        urlList: urls,
      }),
    });
    if (!res.ok && res.status !== 202) console.error('IndexNow:', res.status, await res.text());
  } catch (err) {
    console.error('IndexNow:', err.message);
  }
}

// Call after a successful save. Runs once the response has been sent, so
// the admin never waits on it and a search engine outage can't break a save.
export function notifySearchEngines(paths) {
  if (process.env.VERCEL_ENV !== 'production') return;
  const urls = [...new Set(paths.filter(Boolean).map(absoluteUrl))];
  if (urls.length) after(() => submit(urls));
}
