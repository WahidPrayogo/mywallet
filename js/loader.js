/* Memuat potongan HTML per view dan overlay, lalu skrip aplikasi berurutan. */
(function(){
  var AUTH='views/auth.html';
  var VIEWS=["views/home.html","views/transaksi.html","views/pengaturan.html","views/anggaran.html","views/target-detail.html","views/target.html","views/statistik.html","views/wallet.html","views/wallet-detail.html","views/detail-transaksi.html"];
  var OVERLAYS=["overlays/form-transaksi.html","overlays/urutan-wallet.html","overlays/picker.html","overlays/form-generik.html","overlays/form-wallet.html","overlays/konfirmasi.html","overlays/toast.html"];
  var SCRIPTS=["js/mascot.js","js/core.js","js/api.js","js/goal-sheet.js","js/transaksi.js","js/statistik.js","js/anggaran.js","js/target.js","js/target-detail.js","js/pengaturan.js","js/wallet.js","js/picker.js","js/detail.js","js/form.js","js/router.js","js/home.js","js/auth.js","js/overlays.js","js/main.js"];
  var get=function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.text()})};
  window.addEventListener('error',function(ev){
  var b=document.body;
  if(b.classList.contains('booting')){
    b.classList.remove('booting');
    console.error('Error saat memuat:',ev.message,ev.filename+':'+ev.lineno);
  }
});
  Promise.all([get(AUTH),Promise.all(VIEWS.map(get)),Promise.all(OVERLAYS.map(get))]).then(function(a){
    document.body.insertAdjacentHTML('afterbegin',a[0]);
    document.querySelector('main > div').innerHTML=a[1].join('\n');
    document.querySelector('nav').insertAdjacentHTML('afterend',a[2].join('\n'));
    return SCRIPTS.reduce(function(p,src){
      return p.then(function(){return new Promise(function(ok,no){
        var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){no(new Error('Gagal memuat '+src))};document.body.appendChild(s)})});
    },Promise.resolve());
  }).catch(function(e){console.error(e);document.body.classList.remove('booting');document.body.textContent='Gagal memuat aplikasi: '+e.message});
})();
