// ARSILA: pemasangan aplikasi + penerima notifikasi HP. Data surat selalu diambil langsung dari server.
const CACHE='arsila-1.0-final-21c';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./ikon/icon-192.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
// Notifikasi masuk: tampil walau aplikasi ditutup, bunyi mengikuti nada notifikasi HP.
self.addEventListener('push',e=>{
  let d={};try{const j=e.data.json();d=j.data||j.notification||{}}catch(x){}
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.judul||d.title||'ARSILA',{body:d.isi||d.body||'Ada pemberitahuan baru.',icon:'ikon/icon-192.png',badge:'ikon/badge-96.png',tag:'arsila-'+(d.kode||Date.now()),vibrate:[250,120,250],silent:false,data:{tab:d.tab||'beranda'}}),
    self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage({arsila:'push'})))
  ]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const tab=(e.notification.data||{}).tab||'beranda';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>x.url.startsWith(self.registration.scope));
    if(c){c.postMessage({arsila:'buka',tab});return c.focus()}
    return self.clients.openWindow('./#'+tab);
  }));
});
