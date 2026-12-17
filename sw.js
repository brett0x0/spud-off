const version = 'spud-off-8497b9effe618c'
const files = ["./NOTICE.txt","./art/bacon.webp","./art/beans.webp","./art/butter.webp","./art/cheese.webp","./art/chicken.webp","./art/chilli.webp","./art/cover.webp","./art/hot.webp","./art/icon.png","./art/icon192.png","./art/ketchup.webp","./art/mayo.webp","./art/onion.webp","./art/open.webp","./art/piece-bacon.webp","./art/piece-beans.webp","./art/piece-butter.webp","./art/piece-cheese.webp","./art/piece-chicken.webp","./art/piece-chilli.webp","./art/piece-onion.webp","./art/piece-tuna.webp","./art/street.webp","./art/tuna.webp","./art/whole.webp","./assets/CanvasPool-DKVQD8kX.js","./assets/CanvasRenderer-CgsNZvFt.js","./assets/RenderTargetSystem-CcwOJ0tL.js","./assets/WebGLRenderer-3TvsMv1Y.js","./assets/WebGPURenderer-bHi4fwh7.js","./assets/browserAll-gSkj6qOI.js","./assets/canvasUtils-Delu6a-B.js","./assets/getTexelRangeRects-B019hkHb.js","./assets/index-D4BuCth0.css","./assets/index-HEj4hAfp.js","./assets/init-COBJKPAv.js","./assets/lilita-one-latin-400-normal-87r-Z-Re.woff2","./assets/lilita-one-latin-400-normal-DXkechA3.woff","./assets/nunito-latin-900-normal-BVB1fGs6.woff2","./assets/nunito-latin-900-normal-CVn49sIn.woff","./assets/webworkerAll-Dal5eWk6.js","./audio/gaz.mp3","./audio/keith.mp3","./audio/kitchen.mp3","./audio/music.mp3","./audio/nigel.mp3","./audio/pam.mp3","./audio/sharon.mp3","./audio/tyler.mp3","./cast/gaz.png","./cast/keith.png","./cast/nigel.png","./cast/pam.png","./cast/sharon.png","./cast/tyler.png","./index.html","./manifest.webmanifest"]
self.addEventListener('install', e => {
 e.waitUntil(caches.open(version).then(cache=>cache.addAll(files)))
})
self.addEventListener('activate', e => {
 e.waitUntil((async()=>{
  for(const id of await caches.keys()) if(id.startsWith('spud-off-') && id!==version) await caches.delete(id)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET' || new URL(e.request.url).origin!==self.location.origin)return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  // Only immutable, same-origin game files are stored. Module requests can
  // send an Origin header that was absent during pre-caching.
  const hit=await cache.match(e.request.mode==='navigate'?'./index.html':e.request.url)
  return hit || fetch(e.request)
 })())
})