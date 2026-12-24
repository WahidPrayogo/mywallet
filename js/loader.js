/* Memuat potongan HTML per view dan overlay, lalu skrip aplikasi berurutan.
   Perbaikan: script mulai diunduh paralel sejak awal (preload), bersamaan dengan fetch HTML.
   Eksekusi script tetap berurutan (async=false) dan baru jalan setelah HTML terpasang. */
(function(){
  var VER='14'; // naikkan tiap deploy
  var AUTH='views/auth.html';
  var VIEWS=["views/home.html","views/transaksi.html","views/pengaturan.html","views/anggaran.html","views/target-detail.html","views/target.html","views/statistik.html","views/wallet.html","views/wallet-detail.html","views/detail-transaksi.html"];
  var OVERLAYS=["overlays/form-transaksi.html","overlays/urutan-wallet.html","overlays/aksi-wallet.html","overlays/picker.html","overlays/form-generik.html","overlays/form-wallet.html","overlays/konfirmasi.html","overlays/toast.html"];
  var SCRIPTS=["js/mascot.js","js/core.js","js/ikon.js","js/api.js","js/health.js","js/goal-sheet.js","js/transaksi.js","js/statistik.js","js/anggaran.js","js/target.js","js/target-detail.js","js/pengaturan.js","js/wallet.js","js/picker.js","js/detail.js","js/form.js","js/router.js","js/home.js","js/auth.js","js/overlays.js","js/main.js"];

  var url=function(u){return u+'?v='+VER};
  var get=function(u){return fetch(url(u)).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.text()})};

  window.addEventListener('unhandledrejection',function(ev){
    document.body.classList.remove('booting');
    console.error('Promise error:',ev.reason);
  });

  // 1. Mulai unduh semua script sekarang (paralel dengan fetch HTML). Hanya mengisi cache, belum dieksekusi.
  SCRIPTS.forEach(function(src){
    var l=document.createElement('link');
    l.rel='preload';l.as='script';l.href=url(src);
    document.head.appendChild(l);
  });

  // 2. Muat potongan HTML (semua paralel)
  Promise.all([get(AUTH),Promise.all(VIEWS.map(get)),Promise.all(OVERLAYS.map(get))]).then(function(a){
    document.body.insertAdjacentHTML('afterbegin',a[0]);
    document.querySelector('main > div').innerHTML=a[1].join('\n');
    document.querySelector('nav').insertAdjacentHTML('afterend',a[2].join('\n'));

    // 3. Pasang script: async=false => tetap dieksekusi sesuai urutan array, tapi tidak saling menunggu unduhan
    return Promise.all(SCRIPTS.map(function(src){
      return new Promise(function(ok,no){
        var s=document.createElement('script');
        s.src=url(src);
        s.async=false;
        s.onload=ok;
        s.onerror=function(){no(new Error('Gagal memuat '+src))};
        document.body.appendChild(s);
      });
    }));
  }).catch(function(e){
    console.error(e);
    document.body.classList.remove('booting');
    document.body.textContent='Gagal memuat aplikasi: '+e.message;
  });
})();
