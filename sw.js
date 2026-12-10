/* =========================================================
   sw.js  –  "service worker"

   What it does:
   The first time she opens the necklace page (with internet), this file
   saves the WHOLE necklace app on the phone: page, design, code, icons
   and fonts. From then on the necklace opens from the phone's own
   saved copy. It never asks the website again, so it works:
     - with no internet,
     - even if the website is deleted or moved.

   You normally never need to touch this file, except:

   ✏️ IF YOU EDIT THE NECKLACE FILES AFTER SHE INSTALLED THE APP
      1. change the number in CACHE_NAME below (v2 -> v3)
      2. upload the files again
      Her phone picks up the new version the next time she opens the app
      WITH internet (and only while the website is still online).
      (If the website is gone, she simply keeps the saved version.)

   ✏️ IF YOU ADD / RENAME A FILE used by the necklace page,
      add it to the FILES list below.
   ========================================================= */

const CACHE_NAME = 'necklace-v2';

// every file the necklace app needs (all saved on the phone)
const FILES = [
  'necklace.html',
  'necklace.css',
  'necklace.js',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'fonts/dancing-script-700.woff2',
  'fonts/cairo-400.woff2',
  'fonts/cairo-600.woff2'
];

// 1) first time: download every file and save it on the phone
//    (cache: 'reload' = always get a fresh copy, never an old one)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))
    )
  );
  self.skipWaiting();
});

// 2) remove saved copies of older versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Some websites (Cloudflare Pages, for example) hide ".html" and redirect
// "necklace.html" to "/necklace". A saved copy that arrived through a redirect
// cannot be used to open a page, so we make a clean copy of it first.
function clean(response) {
  if (!response.redirected) return response;
  return response.blob().then((body) =>
    new Response(body, { status: 200, statusText: 'OK', headers: response.headers })
  );
}

// 3) every request: answer from the saved copy on the phone.
//    Only a file that was NOT saved (for example index.html) goes to the internet.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // opening ".../necklace" (without .html) -> use the saved necklace.html
  let request = event.request;
  if (request.mode === 'navigate' && new URL(request.url).pathname.endsWith('/necklace')) {
    request = new Request('necklace.html');
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then((saved) => (saved ? clean(saved) : fetch(event.request)))
  );
});
