/* Memuat bundle potongan HTML dan skrip aplikasi (2 request), lalu mendaftarkan service worker. */
(function(){
  window.addEventListener('unhandledrejection',function(ev){
    document.body.classList.remove('booting');
    console.error('Promise error:',ev.reason);
  });

  function loadScript(src){
    return new Promise(function(ok,no){
      var s=document.createElement('script');
      s.src=src;
      s.async=false;
      s.onload=ok;
      s.onerror=function(){no(new Error('Gagal memuat '+src))};
      document.body.appendChild(s);
    });
  }

  function registerSW(){
    if(!('serviceWorker' in navigator))return;
    window.addEventListener('load',function(){
      navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(function(err){
        console.warn('SW register skipped:',err);
      });
    },{once:true});
  }

  registerSW();

  loadScript('build/partials.js?v=15').then(function(){
    var p=window.__PARTIALS__;
    if(!p)throw new Error('Data tampilan tidak tersedia');
    document.body.insertAdjacentHTML('afterbegin',p.auth);
    document.querySelector('#views-root').innerHTML=p.views;
    document.querySelector('nav').insertAdjacentHTML('afterend',p.overlays);
    return loadScript('build/app.bundle.js?v=15');
  }).catch(function(e){
    console.error(e);
    document.body.classList.remove('booting');
    document.body.textContent='Gagal memuat aplikasi: '+e.message;
  });
})();
