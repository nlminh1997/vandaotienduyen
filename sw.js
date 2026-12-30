// Bump this name and the readiness check with each release.
const extras=['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','art170-0.js','art170-1.js','art170-2.js','art170-3.js']
const root=self.registration.scope
const cacheID='vandao-release-100-'+root
const indexURL=new URL('index.html',root).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(indexURL,{cache:'no-store'})
 if(!response.ok)throw Error('Không tải được game')
 const content=await response.clone().text()
 if(!content.includes('name="vd-release" content="1.0.0"')||!content.trimEnd().endsWith('</html>'))throw Error('Sai phiên bản hoặc tệp không đầy đủ')
 const cache=await caches.open(cacheID)
 await cache.addAll(extras.map(x=>'./'+x))
 await cache.put(indexURL,response)
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(/^vandao-(dev|release)-/.test(k)&&k.endsWith('-'+root)&&k!==cacheID)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const path=req.url.slice(root.length).split('?')[0]
 if(req.mode==='navigate'&&(path===''||path==='index.html')){
 event.respondWith((async()=>{
 const cached=await caches.match(indexURL,{cacheName:cacheID})
 try{
 const response=await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(6000)})
 if(!response.ok)return cached||response
 if(!cached)return response
 const html=await response.clone().text()
 return html.includes('Vạn Đạo Tiên Duyên')&&html.trimEnd().endsWith('</html>')?response:cached
 }catch(e){if(cached)return cached;throw e}
 })())
 }else if(extras.includes(path)){
 event.respondWith(caches.match(root+path,{cacheName:cacheID}).then(r=>r||fetch(req)))
 }
})
