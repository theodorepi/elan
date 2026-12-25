// Écrit sw.js avec la liste des fichiers et une version tirée de leur contenu. À lancer après chaque modification.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('..', import.meta.url).pathname;
const dir = d => readdirSync(root + d).filter(f => /\.(js|woff2|png)$/.test(f)).sort().map(f => d + '/' + f);
const files = ['index.html', 'style.css', 'manifest.webmanifest', ...dir('js'), ...dir('fonts'), ...dir('icons')];
const h = createHash('sha256'); files.forEach(f => h.update(f).update(readFileSync(root + f)));
writeFileSync(root + 'sw.js', `// Généré par tools/build-sw.mjs, ne pas modifier à la main.
const V = 'sportpagnan-${h.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(['./', ...files])};
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sportpagnan-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
`);
console.log(files.length, 'fichiers');
