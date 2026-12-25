/* Akun demo: "hari ini" dikunci ke tanggal tertentu.
   Harus dimuat SEBELUM loader.js agar semua view memakai tanggal yang sama. */
const DEMO_EMAIL='akuntan@gmail.com';
const DEMO_DATE='2026-11-30'; // ganti bila data demo berakhir di tanggal lain
const DEMO_KEY='wl_demo';

(()=>{
  let on=false;try{on=localStorage.getItem(DEMO_KEY)==='1'}catch(e){}
  if(!on)return;
  const Real=Date,[y,m,d]=DEMO_DATE.split('-').map(Number);
  window.Date=class extends Real{
    constructor(...a){
      if(a.length){super(...a);return}
      const n=new Real(); // tanggal dikunci, jam tetap jam asli
      super(y,m-1,d,n.getHours(),n.getMinutes(),n.getSeconds(),n.getMilliseconds());
    }
  };
  /* Date.now() sengaja tetap asli agar masa berlaku sesi tidak terganggu */
})();

/* Dipanggil setelah login. true = halaman dimuat ulang, hentikan proses. */
function syncDemo(email){
  const want=(email||'').toLowerCase()===DEMO_EMAIL;
  try{
    if((localStorage.getItem(DEMO_KEY)==='1')===want)return false;
    want?localStorage.setItem(DEMO_KEY,'1'):localStorage.removeItem(DEMO_KEY);
  }catch(e){return false}
  location.reload();
  return true;
}
