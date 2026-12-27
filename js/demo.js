/* Akun demo & mode demo lokal (tanpa akun/Supabase).
   Harus dimuat SEBELUM loader.js agar semua view memakai tanggal yang sama. */
const DEMO_EMAIL='akuntan@gmail.com';
const DEMO_DATE='2026-11-30'; // ganti bila data demo Supabase berakhir di tanggal lain
const DEMO_KEY='wl_demo';
const LOCAL_DEMO_KEY='wl_local_demo';
const LOCAL_DEMO_DATA_KEY='wl_local_demo_data';

const isLocalDemo=()=>{try{return localStorage.getItem(LOCAL_DEMO_KEY)==='1'}catch(e){return false}};
const isDemoSession=()=>{try{return localStorage.getItem(LOCAL_DEMO_KEY)==='1'||localStorage.getItem(DEMO_KEY)==='1'}catch(e){return false}};

(()=>{
  let on=false;
  try{on=localStorage.getItem(DEMO_KEY)==='1'&&localStorage.getItem(LOCAL_DEMO_KEY)!=='1'}catch(e){}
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

/* Dipanggil setelah login Supabase. true = halaman dimuat ulang, hentikan proses. */
function syncDemo(email){
  const want=(email||'').toLowerCase()===DEMO_EMAIL;
  try{
    if((localStorage.getItem(DEMO_KEY)==='1')===want)return false;
    want?localStorage.setItem(DEMO_KEY,'1'):localStorage.removeItem(DEMO_KEY);
  }catch(e){return false}
  location.reload();
  return true;
}

/* Bangun dataset contoh realistis relatif terhadap tanggal hari ini. */
function buildDemoSeed(){
  const now=new Date();
  now.setHours(0,0,0,0);
  const pad=n=>String(n).padStart(2,'0');
  const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const shiftDays=(base,diff)=>{const d=new Date(base);d.setDate(d.getDate()+diff);return d};
  const monthDay=(off,day)=>{
    const y=now.getFullYear(),m=now.getMonth()+off;
    const last=new Date(y,m+1,0).getDate();
    return new Date(y,m,Math.min(Math.max(1,day),last));
  };
  const uid=prefix=>prefix+'-'+Math.random().toString(36).slice(2,10);

  const gr=[
    {id:'g-income',kind:'income',sort_order:1},
    {id:'g-expense',kind:'expense',sort_order:2},
    {id:'g-bill',kind:'bill',sort_order:3},
    {id:'g-debt',kind:'debt',sort_order:4},
    {id:'g-saving',kind:'saving',sort_order:5},
    {id:'g-investment',kind:'investment',sort_order:6}
  ];

  const catDefs=[
    ['c-gaji','g-income','Gaji','case',null,1],
    ['c-bisnis','g-income','Bisnis','trending',null,2],
    ['c-hadiah','g-income','Hadiah','gift',null,3],
    ['c-lain-in','g-income','Lainnya','wallet',null,4],
    ['c-makan','g-expense','Makanan & Minuman','utensils','need',1],
    ['c-trans','g-expense','Transportasi','car','need',2],
    ['c-rumah','g-expense','Rumah Tangga','home','need',3],
    ['c-belanja','g-expense','Belanja','bag','want',4],
    ['c-hiburan','g-expense','Hiburan','music','want',5],
    ['c-tagihan','g-bill','Tagihan','zap',null,6],
    ['c-tabung','g-saving','Tabungan','target',null,7],
    ['c-invest','g-investment','Investasi','trending',null,8]
  ];
  const ct=catDefs.map(([id,group_id,name,icon,need_type,sort_order])=>({
    id,group_id,name,icon,need_type,sort_order,is_archived:false
  }));

  const ws=[
    {id:'w-tunai',name:'Tunai',type:'cash',initial_balance:450000,sort_order:1,is_archived:false,icon:'cash',note:'Uang pegangan harian',show_total:true,is_emergency:false},
    {id:'w-bca',name:'BCA',type:'bank',initial_balance:6500000,sort_order:2,is_archived:false,icon:'bank',note:'Rekening gaji utama',show_total:true,is_emergency:false},
    {id:'w-gopay',name:'GoPay',type:'ewallet',initial_balance:550000,sort_order:3,is_archived:false,icon:'phone',note:'Transport & pesan makan',show_total:true,is_emergency:false},
    {id:'w-bibit',name:'Bibit',type:'investment',initial_balance:11500000,sort_order:4,is_archived:false,icon:'trending',note:'Dana darurat & reksadana',show_total:false,is_emergency:true}
  ];

  const gl=[
    {id:'gl-darurat',name:'Dana Darurat',target_amount:15000000,target_date:fmt(shiftDays(now,180))},
    {id:'gl-liburan',name:'Liburan Akhir Tahun',target_amount:6000000,target_date:fmt(shiftDays(now,20))}
  ];
  const gi=[
    {id:'gi-1',goal_id:'gl-darurat',name:'Biaya hidup 3 bulan',estimate_min:9000000,estimate_max:10500000,sort_order:0},
    {id:'gi-2',goal_id:'gl-darurat',name:'Cadangan kesehatan',estimate_min:3000000,estimate_max:4500000,sort_order:1},
    {id:'gi-3',goal_id:'gl-liburan',name:'Tiket PP & hotel',estimate_min:3500000,estimate_max:4200000,sort_order:0},
    {id:'gi-4',goal_id:'gl-liburan',name:'Makan & aktivitas',estimate_min:1500000,estimate_max:1800000,sort_order:1}
  ];

  const tx=[];
  const addTx=(d,type,amount,wallet_id,category_id,item_name,opts)=>{
    const dt=d instanceof Date?d:new Date(d+'T00:00:00');
    if(dt>now)return;
    tx.push({
      id:uid('tx'),
      type,
      amount,
      wallet_id,
      to_wallet_id:(opts&&opts.to_wallet_id)||null,
      category_id:type==='transfer'?null:category_id,
      item_name:item_name||'',
      tx_date:fmt(dt),
      goal_id:(opts&&opts.goal_id)||null,
      external_id:null,
      created_at:dt.toISOString()
    });
  };

  /* 3 bulan penuh sebelumnya (-3, -2, -1) */
  [-3,-2,-1].forEach((off,idx)=>{
    const bonus=idx===2?1200000:idx===1?850000:600000;
    addTx(monthDay(off,1),'income',7500000,'w-bca','c-gaji','Gaji bulanan');
    addTx(monthDay(off,14),'income',bonus,'w-bca','c-bisnis','Proyek desain lepas');
    addTx(monthDay(off,2),'expense',850000,'w-bca','c-tagihan','Listrik & internet rumah');
    addTx(monthDay(off,3),'expense',1500000,'w-bca','c-tabung','Setor dana darurat',{goal_id:'gl-darurat'});
    addTx(monthDay(off,5),'expense',700000,'w-bca','c-tabung','Tabungan liburan',{goal_id:'gl-liburan'});
    addTx(monthDay(off,6),'transfer',500000,'w-bca',null,'Top up GoPay',{to_wallet_id:'w-gopay'});
    addTx(monthDay(off,7),'transfer',400000,'w-bca',null,'Tarik tunai ATM',{to_wallet_id:'w-tunai'});
    addTx(monthDay(off,8),'expense',420000,'w-bca','c-rumah','Belanja bulanan dapur');
    addTx(monthDay(off,9),'expense',185000,'w-gopay','c-makan','Makan siang kantor');
    addTx(monthDay(off,11),'expense',120000,'w-gopay','c-trans','Ojek online & tol');
    addTx(monthDay(off,13),'expense',260000,'w-bca','c-belanja','Kebutuhan pribadi');
    addTx(monthDay(off,16),'expense',210000,'w-tunai','c-makan','Kopi & makan akhir pekan');
    addTx(monthDay(off,19),'expense',180000,'w-gopay','c-hiburan','Nonton bioskop');
    addTx(monthDay(off,21),'expense',155000,'w-gopay','c-trans','Isi bensin');
    addTx(monthDay(off,24),'expense',340000,'w-tunai','c-makan','Makan bareng keluarga');
    addTx(monthDay(off,26),'expense',195000,'w-bca','c-belanja','Buku & perlengkapan');
  });

  /* Bulan berjalan (dipastikan <= hari ini agar selalu realistis) */
  const cur=(day)=>shiftDays(now,-Math.max(0,day));
  addTx(monthDay(0,1),'income',7500000,'w-bca','c-gaji','Gaji bulanan');
  addTx(cur(6),'income',950000,'w-bca','c-bisnis','Bonus proyek kecil');
  addTx(monthDay(0,1),'expense',850000,'w-bca','c-tagihan','Listrik & internet rumah');
  addTx(cur(5),'expense',450000,'w-bca','c-rumah','Belanja kebutuhan rumah');
  addTx(cur(4),'expense',1000000,'w-bca','c-tabung','Setor dana darurat',{goal_id:'gl-darurat'});
  addTx(cur(3),'expense',500000,'w-bca','c-tabung','Tabungan liburan',{goal_id:'gl-liburan'});
  addTx(cur(3),'transfer',400000,'w-bca',null,'Top up GoPay',{to_wallet_id:'w-gopay'});
  /* Belanja sengaja naik >40% dibanding bulan lalu & lewat anggaran agar notifikasi cerdas langsung terlihat */
  addTx(cur(2),'expense',680000,'w-bca','c-belanja','Sepatu lari & jaket');
  addTx(cur(1),'expense',420000,'w-bca','c-belanja','Aksesori meja kerja');
  addTx(cur(1),'expense',290000,'w-gopay','c-hiburan','Konser & langganan musik');
  addTx(cur(1),'expense',180000,'w-gopay','c-trans','Ojek online minggu ini');
  addTx(cur(0),'expense',65000,'w-tunai','c-makan','Sarapan & kopi pagi');
  addTx(cur(0),'expense',92000,'w-gopay','c-makan','Makan siang tim');
  addTx(cur(2),'expense',490000,'w-tunai','c-makan','Belanja lauk mingguan');
  addTx(cur(4),'expense',285000,'w-gopay','c-makan','Makan malam akhir pekan');

  tx.sort((a,b)=>b.tx_date.localeCompare(a.tx_date)||b.created_at.localeCompare(a.created_at));

  const curMonth=fmt(monthDay(0,1));
  const bu=[
    {id:'bu-makan',category_id:'c-makan',month:curMonth,amount:1500000},
    {id:'bu-trans',category_id:'c-trans',month:curMonth,amount:600000},
    {id:'bu-belanja',category_id:'c-belanja',month:curMonth,amount:900000},
    {id:'bu-hiburan',category_id:'c-hiburan',month:curMonth,amount:310000},
    {id:'bu-tagihan',category_id:'c-tagihan',month:curMonth,amount:850000}
  ];

  return {
    gr,ct,ws,gl,gi,bu,tx,
    pr:{budget_model:'50-30-20',emergency_status:'single'}
  };
}

function loadLocalDemo(){
  try{
    const raw=localStorage.getItem(LOCAL_DEMO_DATA_KEY);
    if(raw){
      const parsed=JSON.parse(raw);
      if(parsed&&Array.isArray(parsed.ws)&&Array.isArray(parsed.tx))return parsed;
    }
  }catch(e){}
  const seed=buildDemoSeed();
  saveLocalDemo(seed);
  return seed;
}
function saveLocalDemo(data){
  try{localStorage.setItem(LOCAL_DEMO_DATA_KEY,JSON.stringify(data))}catch(e){}
}
function resetLocalDemo(){
  const seed=buildDemoSeed();
  saveLocalDemo(seed);
  try{
    localStorage.removeItem('wl_notif_read');
    localStorage.removeItem('wl_notif_muted');
    localStorage.removeItem('rekapSeen');
    localStorage.removeItem('wl_plan_items_demo');
  }catch(e){}
  return seed;
}
function enterLocalDemo(){
  try{
    localStorage.removeItem(DEMO_KEY);
    localStorage.setItem(LOCAL_DEMO_KEY,'1');
    loadLocalDemo();
  }catch(e){}
}
function exitLocalDemo(){
  try{localStorage.removeItem(LOCAL_DEMO_KEY)}catch(e){}
}
