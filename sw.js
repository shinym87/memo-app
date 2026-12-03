// 앱 화면을 폰에 저장해 두고, 인터넷이 안 될 때도 열리게 하는 서비스 워커.
// 인터넷이 될 때는 항상 최신 파일을 받아오고, 안 될 때만 저장본을 씁니다.
const CACHE = 'ai-memo-v3';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // AI 요청 등은 건드리지 않음
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // 브라우저 캐시에 남은 옛 파일 대신 항상 서버에 새 버전이 있는지 확인
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
