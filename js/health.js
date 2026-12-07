/* Kesehatan keuangan: porsi kebutuhan / keinginan / tabungan dari S.tx, kartu Home, panel Pengaturan.
   Memakai global yang sudah ada: S, CK, API, today, rp, $, SER. Model disimpan di profiles.budget_model,
   kelompok kategori di categories.need_type (lihat migrasi-keuangan-sehat.sql). */
const HEALTH=(()=>{
  const MODELS={'50-30-20':{l:'50/30/20 (standar)',n:50,w:30,s:20},'60-20-20':{l:'60/20/20 (biaya hidup tinggi)',n:60,w:20,s:20},'50-20-30':{l:'50/20/30 (fokus menabung)',n:50,w:20,s:30}};
  const DEBT_MAX=35;
  const WANT=['Hiburan','Belanja','Kehidupan Sosial','Gift','Liburan','Pakaian & Aksesori','Perawatan Diri','Pengembangan Diri','Donasi','Lainnya'];
  let M0='50-30-20',NT={};
  const pc=n=>(Math.round(n*10)/10+'').replace('.',',')+'%';
  const model=()=>M0;

  /* Kelompok kategori pengeluaran berjenis "Pengeluaran": kebutuhan atau keinginan. */
  const ntype=n=>NT[n]||(WANT.includes(n)?'want':'need');
  const api=(f,...a)=>{if(typeof API!=='undefined'&&API[f])API[f](...a)};
  /* quiet=true: jangan simpan ke database (dipakai saat kategori baru, yang menyertakan need_type saat insert) */
  const setNT=(n,v,quiet)=>{if(v!='need'&&v!='want')return;const ch=NT[n]!==v;NT[n]=v;if(ch&&!quiet)api('catNeed','expense',n,v)};
  /* Dipanggil setelah API.catRename: baris kategori sama, hanya nama berubah. */
  const rename=(a,b)=>{const v=ntype(a),had=NT[a]!==undefined;NT[b]=v;delete NT[a];if(!had)api('catNeed','expense',b,v)};
  const drop=n=>{delete NT[n]};
  /* Dipanggil loadAll(): reset lalu isi dari database. */
  const reset=m=>{NT={};M0=MODELS[m]?m:'50-30-20'};
  const load=(n,v)=>{if(v=='need'||v=='want')NT[n]=v};

  /* Hitung bulan berjalan. Pemasukan dari penarikan target (x.g) tidak dihitung sebagai penghasilan. */
  const calc=(all,m)=>{
    const a=m||new Date(today.getFullYear(),today.getMonth(),1),b=new Date(a.getFullYear(),a.getMonth()+1,0);
    let inc=0,nd=0,wt=0,sv=0,db=0;
    all.forEach(x=>{
      if(x.d<a||x.d>b)return;
      if(x.t=='income'){if(!x.g)inc+=x.a;return}
      if(x.t!='expense')return;
      const k=CK[x.c]||'expense';
      if(k=='saving'||k=='investment'||x.c=='Tabungan')sv+=x.a;
      else if(k=='debt'){nd+=x.a;db+=x.a}
      else if(k=='bill')nd+=x.a;
      else if(ntype(x.c)=='want')wt+=x.a;
      else nd+=x.a;
    });
    return{inc,nd,wt,sv,db};
  };

  const msg=(d,M)=>{
    const w=d.wt/d.inc*100,s=d.sv/d.inc*100,n=d.nd/d.inc*100,c=d.db/d.inc*100;
    if(c>DEBT_MAX)return['bad',`Cicilan ${pc(c)} dari pemasukan, di atas batas sehat ${DEBT_MAX}%.`];
    if(w>M.w)return['bad',`Keinginan ${pc(w)}, di atas target ${M.w}%. Tahan dulu sampai gajian berikutnya.`];
    if(n>M.n+10)return['bad',`Kebutuhan ${pc(n)} dari pemasukan. Tinjau biaya tetap atau cari tambahan penghasilan.`];
    if(s<M.s)return['warn',`Baru menabung ${pc(s)}, target ${M.s}%. Sisihkan di awal bulan agar lebih mudah.`];
    return['good','Alokasi bulan ini sudah sesuai target. Pertahankan!'];
  };
  const TONE={good:'text-success',warn:'text-ink',bad:'text-danger'};

  /* Baris karakter di dasar kartu (gaya .coach di css/app.css). */
  const coach=(txt,tone)=>`<div class="coach"><img src="img/full-calc.webp" alt="" width="134" height="300" decoding="async"><p class="coach-b${tone=='bad'?' bad':''} ${TONE[tone]||''}" role="status">${txt}</p></div>`;

  const row=(c,l,v,inc,tg,sv)=>{
    const p=v/inc*100,ok=sv?p>=tg:p<=tg;
    return `<li class="flex min-h-[44px] items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span class="flex min-w-0 items-center gap-3"><i class="h-2 w-2 shrink-0 rounded-full" style="background:${c}"></i><span class="min-w-0"><span class="block text-body">${l}</span><span class="block text-micro text-muted num">${rp(v)}</span></span></span><span class="shrink-0 text-right"><span class="block text-body font-medium num">${pc(p)} <span class="text-caption font-normal text-muted">/ ${tg}%</span></span><span class="block text-micro ${ok?'text-success':'text-danger'}">${sv?(ok?'Tercapai':'Di bawah target'):(ok?'Sesuai':'Di atas target')}</span></span></li>`;
  };

  /* Kartu di Home (#hcard). all = transaksi yang dihitung (S.tx.filter(cnt)). */
  const renderCard=(all,el,m)=>{
    el=el||$('#hcard');if(!el)return;
    el.classList.add('has-coach');
    const d=calc(all,m),M=MODELS[model()],hid='h-'+el.id;
    const head=`<div class="flex items-start justify-between gap-3"><div><h2 id="${hid}" class="text-title">Kesehatan keuangan</h2><p class="text-caption text-muted">Model ${M.l}${m?' \u00b7 '+dl(m,{month:'long',year:'numeric'}):''}</p></div><a href="#pengaturan" class="shrink-0 text-caption font-medium">Panduan \u2192</a></div>`;
    if(!d.inc){
      el.innerHTML=head+'<p class="mt-4 text-body text-muted">Belum ada pemasukan di bulan ini. Catat pemasukan dulu agar porsi kebutuhan, keinginan, dan tabungan bisa dihitung.</p>'+coach('Catat pemasukan dulu ya, nanti aku hitungkan porsinya.','good');
      el.hidden=false;return;
    }
    const rest=Math.max(d.inc-d.nd-d.wt-d.sv,0),ms=msg(d,M);
    const seg=(v,c)=>v>0?`<span class="grow-x rounded-[3px]" style="flex:${v};background:${c}"></span>`:'';
    el.innerHTML=head
      +`<div class="mt-5 flex h-3.5 gap-1" role="img" aria-label="Kebutuhan ${pc(d.nd/d.inc*100)}, keinginan ${pc(d.wt/d.inc*100)}, tabungan ${pc(d.sv/d.inc*100)} dari pemasukan bulan ini">${seg(d.nd,SER[0])}${seg(d.wt,SER[1])}${seg(d.sv,SER[4])}${rest>0?'<span class="rounded-[3px] bg-track" style="flex:'+rest+'"></span>':''}</div>`
      +(rest>0?`<p class="mt-2 text-micro text-muted">Sisa belum dialokasikan: ${pc(rest/d.inc*100)} dari pemasukan</p>`:'')
      +`<ul class="mt-3">${row(SER[0],'Kebutuhan',d.nd,d.inc,M.n,false)}${row(SER[1],'Keinginan',d.wt,d.inc,M.w,false)}${row(SER[4],'Tabungan & investasi',d.sv,d.inc,M.s,true)}</ul>`
      +(d.db>0?`<p class="mt-3 text-caption text-muted">Cicilan: <span class="num font-medium ${d.db/d.inc*100>DEBT_MAX?'text-danger':'text-ink'}">${pc(d.db/d.inc*100)}</span> dari pemasukan (batas sehat ${DEBT_MAX}%)</p>`:'')
      +coach(ms[1],ms[0]);
    el.hidden=false;
  };

  const TIPS=[
    ['Aturan 50/30/20','50% pemasukan untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan dan investasi. Pakai sebagai titik awal, lalu sesuaikan dengan kondisimu.'],
    ['Bayar diri sendiri dulu','Begitu gajian, langsung pindahkan jatah tabungan ke wallet atau target tersendiri. Sisanya baru dibagi untuk kebutuhan dan keinginan.'],
    ['Dana darurat 3 sampai 6 bulan','Siapkan dana setara 3 sampai 6 bulan pengeluaran. Kalau penghasilan tidak tetap atau punya tanggungan, targetkan 6 sampai 12 bulan.'],
    ['Batas cicilan 30 sampai 35%','Total cicilan sebaiknya tidak lebih dari 30 sampai 35% pemasukan. Lebih dari itu, ruang untuk menabung dan kebutuhan mendadak jadi sempit.'],
    ['Urutan prioritas','Dana darurat dulu, lalu lunasi hutang berbunga tinggi (pinjol, kartu kredit), kemudian tabungan target, baru investasi.'],
    ['Kebutuhan di atas 60%?','Tinjau biaya tetap seperti sewa, langganan, dan cicilan. Kalau sudah mentok, menambah penghasilan lebih realistis daripada terus menekan keinginan.']
  ];

  /* Panel di Pengaturan (#hlth-set): pemilih model + tips. */
  const renderSettings=()=>{
    const el=$('#hlth-set');if(!el)return;
    el.innerHTML=`<h2 id="h-hs" class="text-title">Model keuangan sehat</h2><p class="mt-1 text-caption text-muted">Target porsi kebutuhan, keinginan, dan tabungan untuk kartu Kesehatan keuangan di Home.</p><label class="mt-4 block text-caption font-medium text-muted" for="hmodel">Model alokasi</label><select id="hmodel" class="field mt-1">${Object.entries(MODELS).map(([k,v])=>`<option value="${k}"${k==model()?' selected':''}>${v.l}</option>`).join('')}</select><p class="mt-3 text-caption text-muted">Kelompok kebutuhan atau keinginan tiap kategori diatur di bagian Kategori: ketuk kategori pengeluaran, lalu pilih kelompoknya. Pilihan model dan kelompok tersimpan di akunmu.</p><div class="mt-4 border-t border-line">${TIPS.map(t=>`<details class="group border-b border-line last:border-0"><summary class="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-body font-medium">${t[0]}<svg class="h-4 w-4 shrink-0 text-muted-soft transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><p class="pb-3 text-body text-muted">${t[1]}</p></details>`).join('')}</div>`;
  };

  document.addEventListener('change',e=>{
    if(e.target.id!='hmodel')return;
    M0=MODELS[e.target.value]?e.target.value:M0;api('model',M0);const l=S.tx.filter(cnt),ag=$('#ag-health');renderCard(l);if(ag)renderCard(l,ag,agm());
    if(typeof toast=='function')toast('Model disimpan');
  });

  return{renderCard,renderSettings,setNT,ntype,rename,drop,reset,load};
})();
