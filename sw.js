/*
 * רק כדי שהאפליקציה תיפתח בלי קליטה, ורק הקבצים שלה. בקשות לשרת הנתונים (כתובת אחרת) לא עוברות כאן ולא נשמרות.
 * הדף עצמו: קודם מהרשת, ומהעותק רק אם אין תשובה תוך 4 שניות. לכן אי אפשר להיתקע על גרסה ישנה.
 * שאר הקבצים: השם של הקוד משתנה עם התוכן, ולכן העותק תמיד נכון לדף שביקש אותו.
 * build.sh ממלא את שתי השורות הבאות.
 */
const BUILD = '1e82bf8566de';
const FILES = ["_expo/static/js/web/entry-74ef67f56d69e68d4b4ef29c40300552.js", "apple-touch-icon.png", "assets/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf", "assets/Rubik_400Regular.77e1892c02dc223f0f258e5038423318.ttf", "assets/Rubik_500Medium.b50cf80a20b522e81d3191ccfc6fb109.ttf", "assets/Rubik_700Bold.6f755d180caef859e79b956cbc98a115.ttf", "assets/Rubik_800ExtraBold.857f003f083bdc2bfad69dbc61a8a883.ttf", "assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png", "assets/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png", "assets/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png", "assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png", "assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png", "assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png", "assets/file.19eeb73b9593a38f8e9f418337fc7d10.png", "assets/forward.d8b800c443b8972542883e0b9de2bdc6.png", "assets/pkg.ab19f4cbc543357183a20571f68380a3.png", "assets/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png", "assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png", "assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png", "boot.js", "favicon.ico", "icon-192.png", "icon-512.png", "manifest.webmanifest"];

const NAME = 'setup-' + BUILD;
const HOME = self.registration.scope;
const url = (p) => new URL(p, HOME).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll([HOME, ...FILES.map(url)].map((u) => new Request(u, { cache: 'reload' })))));
});

// רק אחרי שכל הדפים של הגרסה הקודמת נסגרו (אין skipWaiting), ולכן לא מוחקים להם קבצים
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('setup-') && k !== NAME).map((k) => caches.delete(k)))));
});

async function page(request) {
  const cache = await caches.open(NAME);
  const net = fetch(HOME, { cache: 'no-cache' }).then(async (r) => {
    if (!r.ok) throw new Error(String(r.status));
    await cache.put(HOME, r.clone());
    return r;
  });
  const late = new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000));
  try {
    return await Promise.race([net, late]);
  } catch {
    net.catch(() => {});
    return (await cache.match(HOME)) || net;
  }
}

async function file(request) {
  const cache = await caches.open(NAME);
  const kept = await cache.match(request, { ignoreSearch: true });
  if (kept) return kept;
  const r = await fetch(request);
  if (r.ok && new URL(request.url).pathname.includes('/_expo/')) await cache.put(request, r.clone());
  return r;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(HOME)) return;
  // קובץ ההתקנה של אנדרואיד ודפים שאינם האפליקציה (מחיקת חשבון): לא נוגעים
  if (/\.(apk|html)$/.test(new URL(request.url).pathname)) return;
  if (request.mode === 'navigate') e.respondWith(page(request));
  else if (/\/(_expo|assets)\/|\.(js|png|ico|webmanifest)$/.test(new URL(request.url).pathname)) e.respondWith(file(request));
});
