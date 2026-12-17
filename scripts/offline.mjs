import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const urls = (await readdir('dist', {recursive:true,withFileTypes:true}))
 .filter(e=>e.isFile() && e.name!=='sw.js')
 .map(e=>e.parentPath.replaceAll('\\','/').replace(/^dist/,'.')+'/'+e.name)
 .sort()
const hash=createHash('sha256')
for(const file of urls) hash.update(file).update(await readFile('dist/'+file))
const version=hash.digest('hex').slice(0,14)
const worker=`const version = 'spud-off-${version}'
const files = ${JSON.stringify(urls)}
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
})`
await writeFile('dist/sw.js',worker)
console.log('Offline cache', version, urls.length, 'files')
