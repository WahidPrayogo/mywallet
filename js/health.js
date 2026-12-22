/* Kesehatan keuangan: porsi kebutuhan / keinginan / tabungan dari S.tx, kartu Home, panel Pengaturan.
   Memakai global yang sudah ada: S, CK, API, today, rp, $, SER. Model disimpan di profiles.budget_model,
   kelompok kategori di categories.need_type (lihat migrasi-keuangan-sehat.sql). */
const HEALTH=(()=>{
  const MODELS={'50-30-20':{l:'50/30/20 (standar)',n:50,w:30,s:20},'60-20-20':{l:'60/20/20 (biaya hidup tinggi)',n:60,w:20,s:20},'50-20-30':{l:'50/20/30 (fokus menabung)',n:50,w:20,s:30}};
  const DEBT_MAX=35;
  /* Status untuk dana darurat: min-max = jumlah bulan pengeluaran kebutuhan. */
  const STATUS={single:{l:'Lajang',min:3,max:6},married:{l:'Menikah',min:6,max:9},family:{l:'Punya anak / penghasilan tidak tetap',min:9,max:12}};
  let ST='single';
  const svg=(p,z)=>`<svg class="shrink-0" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  STATUS.single.ic='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>';
  STATUS.married.ic='<path d="M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 6.7a4.5 4.5 0 0 1 8 2.8C20 15.3 12 20 12 20Z"/>';
  STATUS.family.ic='<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4.2a4 4 0 0 1 0 7.6M18 14.5a7 7 0 0 1 4 6.5"/>';

  /* Bottom sheet pilihan status, bergaya sama dengan pemilih kategori. */
  let sheet=null,opener='';
  const closeSheet=()=>{if(!sheet)return;sheet.remove();sheet=null;document.getElementById(opener)?.focus()};
  const openSheet=id=>{
    closeSheet();opener=id;
    sheet=document.createElement('div');
    sheet.className='fixed inset-0 z-[60] flex items-end justify-center lg:items-center';
    sheet.innerHTML=`<div data-efs-close class="absolute inset-0 bg-ink/50"></div><div role="dialog" aria-modal="true" aria-labelledby="efs-title" class="relative max-h-[90dvh] w-full max-w-[480px] overflow-y-auto rounded-t-hero bg-surface px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3 text-ink lg:rounded-hero"><div class="mx-auto h-1 w-10 rounded-full bg-track"></div><div class="mt-4 flex items-center justify-between gap-3"><h2 id="efs-title" class="text-title">Pilih Status</h2><button type="button" data-efs-close class="grid h-11 w-11 place-items-center rounded-full bg-chip" aria-label="Tutup">${svg('<path d="M6 6l12 12M18 6 6 18"/>',20)}</button></div><ul class="mt-3 space-y-1">${Object.entries(STATUS).map(([k,v])=>{const on=k==ST;return `<li><button type="button" data-efs-pick="${k}" aria-pressed="${on}" class="flex min-h-[64px] w-full items-center gap-3 rounded-card p-3 text-left ${on?'bg-accent-tint':''}"><span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl ${on?'bg-ink text-accent':'bg-chip text-ink'}">${svg(v.ic,22)}</span><span class="min-w-0 flex-1"><span class="block text-body font-medium">${v.l}</span><span class="block text-caption text-muted">${v.min}-${v.max} bulan pengeluaran</span></span>${on?'<span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-accent">'+svg('<path d="m5 12 5 5 9-10"/>',14)+'</span>':''}</button></li>`}).join('')}</ul></div>`;
    document.body.appendChild(sheet);
    sheet.querySelector('[aria-pressed="true"]')?.focus();
  };
  document.addEventListener('click',e=>{
    const o=e.target.closest('[data-efs-open]');if(o){openSheet(o.id);return}
    if(e.target.closest('[data-efs-close]')){closeSheet();return}
    const p=e.target.closest('[data-efs-pick]');if(!p)return;
    loadStatus(p.dataset.efsPick);api('emergency',ST);renderCard(S.tx.filter(cnt));closeSheet();
    if(typeof toast=='function')toast('Status disimpan');
  });
  document.addEventListener('keydown',e=>{if(e.key=='Escape')closeSheet()});
  addEventListener('hashchange',closeSheet);
  const loadStatus=v=>{ST=STATUS[v]?v:'single'};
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
      if(x.t=='income'){if(x.g)sv-=x.a;else inc+=x.a;return}
      if(x.t!='expense')return;
      const k=CK[x.c]||'expense';
      if(k=='saving'||k=='investment'||x.c=='Tabungan')sv+=x.a;
      else if(k=='debt'){nd+=x.a;db+=x.a}
      else if(k=='bill')nd+=x.a;
      else if(ntype(x.c)=='want')wt+=x.a;
      else nd+=x.a;
    });
    sv=Math.max(sv,0);
    return{inc,nd,wt,sv,db};
  };

  const msg=(d,M)=>{
    const w=d.wt/d.inc*100,s=d.sv/d.inc*100,n=d.nd/d.inc*100,c=d.db/d.inc*100;
    if(c>DEBT_MAX)return['bad',`Cicilan ${pc(c)} dari pemasukan, di atas batas sehat ${DEBT_MAX}%.`];
    if(w>M.w)return['bad',`Keinginan ${pc(w)}, di atas target ${M.w}%. Tahan dulu sampai gajian berikutnya.`];
    if(n>M.n+10)return['bad',`Kebutuhan ${pc(n)} dari pemasukan. Tinjau biaya tetap atau cari tambahan penghasilan.`];
    if(s<M.s)return['warn',`Baru menabung ${pc(s)}, target ${M.s}%. Sisihkan di awal bulan agar lebih mudah.`];
    if(n>M.n)return['warn',`Kebutuhan ${pc(n)}, sedikit di atas target ${M.n}%. Cek biaya yang bisa dikurangi.`];
    return['good','Alokasi bulan ini sudah sesuai target. Pertahankan!'];
  };
  const TONE={good:'text-success',warn:'text-ink',bad:'text-danger'};

  /* Baris karakter di dasar kartu (gaya .coach di css/app.css). */
  const GANTI=6000; /* jeda ganti pesan (ms) */
  let tick=0;
  /* Pesan ditumpuk di satu sel: rata tengah vertikal, pudar dan naik halus saat berganti. */
  if(document.head){
    const st=document.createElement('style');
    st.textContent='.cm{grid-area:1/1;align-self:center;opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .35s ease,transform .35s ease,visibility 0s .35s}.cm.on{opacity:1;visibility:visible;transform:none;transition:opacity .6s ease .25s,transform .6s cubic-bezier(.22,1,.36,1) .25s,visibility 0s .25s}@media (prefers-reduced-motion:reduce){.cm,.cm.on{transform:none;transition:none}}';
    document.head.appendChild(st);
  }
  const coach=list=>{
    const i=tick%list.length;
    return `<div class="coach"><img src="img/full-calc.webp" alt="" width="134" height="300" decoding="async"><p class="coach-b${list[i][1]=='bad'?' bad':''} flex cursor-pointer flex-col justify-center text-left" data-msgs title="Ketuk untuk pesan berikutnya"><span class="grid">${list.map((x,k)=>`<span data-tone="${x[1]}" class="cm${k==i?' on':''} ${TONE[x[1]]||''}">${x[0]}</span>`).join('')}</span></p></div>`;
  };
  const show=(b,i)=>{
    const l=b.querySelectorAll('[data-tone]');i%=l.length;
    l.forEach((x,k)=>x.classList.toggle('on',k==i));
    b.classList.toggle('bad',l[i].dataset.tone=='bad');b.dataset.i=i;
  };
  const next=b=>show(b,(+b.dataset.i||tick%b.querySelectorAll('[data-tone]').length)+1);
  if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))
    setInterval(()=>{if(document.hidden)return;tick++;document.querySelectorAll('[data-msgs]').forEach(next)},GANTI);
  document.addEventListener('click',e=>{const b=e.target.closest('[data-msgs]');if(b)next(b)});

  /* Pesan rinci porsi bulan berjalan. */
  const detail=(d,M)=>{
    const out=[msg(d,M).slice().reverse()],add=(t,tone)=>out.push([t,tone||'good']);
    const left=(l,v,tg)=>{const r=d.inc*tg/100-v;r>=0?add(`Jatah ${l} masih tersisa ${rp(r)} dari batas ${tg}%.`):add(`Pengeluaran ${l} lewat ${rp(-r)} dari batas ${tg}%.`,'bad')};
    left('kebutuhan',d.nd,M.n);left('keinginan',d.wt,M.w);
    const gap=d.inc*M.s/100-d.sv;
    gap>0?add(`Tabungan baru ${rp(d.sv)}. Kurang ${rp(gap)} lagi untuk target ${M.s}%.`,'warn'):add(`Tabungan dan investasi sudah ${rp(d.sv)}, melewati target ${M.s}%.`);
    const rest=d.inc-d.nd-d.wt-d.sv;
    if(rest>0)add(`Masih ada ${rp(rest)} yang belum dialokasikan.`);
    else if(rest<0)add(`Bulan ini terpakai ${rp(-rest)} lebih besar dari pemasukan.`,'bad');
    if(d.db>0)add(`Cicilan ${pc(d.db/d.inc*100)} dari pemasukan, batas sehatnya ${DEBT_MAX}%.`,d.db/d.inc*100>DEBT_MAX?'bad':'good');
    return out;
  };
  /* Pesan kondisi dana darurat. */
  const efMsg=all=>{
    if(!pool().length)return[['Belum ada wallet dana darurat. Pilih lewat ikon perisai di detail wallet.','warn']];
    const T=STATUS[ST],have=fund(),avg=need(all).avg;
    if(!avg)return[[`Dana darurat terkumpul ${rp(have)}.`,'good']];
    const mo=have/avg,m1=(Math.floor(mo*10)/10+'').replace('.',','),min=avg*T.min,max=avg*T.max;
    if(mo>=T.max)return[[`Dana darurat aman, cukup untuk ${m1} bulan kebutuhan.`,'good']];
    if(mo>=T.min)return[[`Dana darurat sudah lewat minimum ${T.min} bulan.`,'good'],[`Tambah ${rp(max-have)} lagi untuk mencapai ${T.max} bulan.`,'good']];
    return[[`Dana darurat baru cukup ${m1} bulan, minimum ${T.min} bulan.`,mo<1?'bad':'warn'],[`Sisihkan sekitar ${rp(Math.ceil((min-have)/12/1000)*1000)} per bulan agar minimum tercapai dalam setahun.`,'warn']];
  };

  const row=(c,l,v,inc,tg,sv)=>{
    const p=v/inc*100,ok=sv?p>=tg:p<=tg;
    return `<li class="flex min-h-[44px] items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span class="flex min-w-0 items-center gap-3"><i class="h-2 w-2 shrink-0 rounded-full" style="background:${c}"></i><span class="min-w-0"><span class="block text-body">${l}</span><span class="block text-micro text-muted num">${rp(v)}</span></span></span><span class="shrink-0 text-right"><span class="block text-body font-medium num">${pc(p)} <span class="text-caption font-normal text-muted">/ ${tg}%</span></span><span class="block text-micro ${ok?'text-success':'text-danger'}">${sv?(ok?'Tercapai':'Di bawah target'):(ok?'Sesuai':'Di atas target')}</span></span></li>`;
  };

  /* Dana terkumpul = saldo wallet yang ditandai sebagai penyimpanan dana darurat. */
  const pool=()=>S.wallets.filter(w=>w.ef&&!w.ar);
  const fund=()=>Math.max(pool().reduce((t,w)=>t+w.b,0),0);
  /* Rata-rata kebutuhan 3 bulan penuh terakhir yang ada datanya; kalau belum ada, pakai bulan ini. */
  const need=all=>{
    const v=[1,2,3].map(i=>calc(all,new Date(today.getFullYear(),today.getMonth()-i,1)).nd).filter(n=>n>0);
    return v.length?{avg:v.reduce((a,b)=>a+b,0)/v.length,temp:false}:{avg:calc(all).nd,temp:true};
  };
  const emergency=(all,id)=>{
    const T=STATUS[ST],have=fund(),n=need(all),sid='ef-'+id;
    const mo=n.avg>0?have/n.avg:0,num=v=>(Math.floor(v*10)/10+'').replace('.',',');
    const bars=Array.from({length:T.max},(_,i)=>{const f=Math.round(Math.min(Math.max(mo-i,0),1)*100);return `<span class="flex-1 overflow-hidden rounded-[3px] bg-track"><span class="block h-full" style="width:${f}%;background:${SER[0]}"></span></span>`}).join('');
    const note=!pool().length?'Belum ada wallet dana darurat. Buka detail wallet, lalu ketuk "Gunakan sebagai penyimpanan dana darurat".'
      :!n.avg?'Belum ada pengeluaran kebutuhan untuk menghitung target.'
      :`${rp(have)} dari ${rp(n.avg*T.max)}${n.temp?' (perkiraan sementara)':''}. `+(mo>=T.max?'Target tercapai.':mo>=T.min?`Batas minimum ${T.min} bulan sudah aman.`:`Kurang ${rp(n.avg*T.min-have)} untuk minimum ${T.min} bulan.`);
    return `<div class="mt-4 border-t border-line pt-4"><div class="flex items-baseline justify-between gap-3"><h3 class="text-body font-medium">Dana darurat</h3><p class="text-caption text-muted num"><span class="text-title text-ink">${n.avg?num(mo):'-'}</span> dari ${T.max} bulan</p></div>`
      +`<button type="button" id="${sid}" data-efs-open class="mt-2 flex min-h-[48px] w-full items-center gap-3 rounded-xl bg-chip px-3 py-1.5 text-left" aria-haspopup="dialog">${svg(T.ic,20)}<span class="min-w-0 flex-1"><span class="block text-body font-medium">${T.l}</span><span class="block text-micro text-muted">Target ${T.min}-${T.max} bulan</span></span>${svg('<path d="m6 9 6 6 6-6"/>',16)}</button>`
      +`<div class="mt-3 flex h-3.5 gap-1" role="img" aria-label="Dana darurat ${num(mo)} dari ${T.max} bulan">${bars}</div><p class="mt-2 text-caption text-muted num">${note}</p></div>`;
  };

  /* Kartu di Home (#hcard). all = transaksi yang dihitung (S.tx.filter(cnt)). */
  const renderCard=(all,el,m)=>{
    el=el||$('#hcard');if(!el)return;
    el.classList.add('has-coach');
    const d=calc(all,m),M=MODELS[model()],hid='h-'+el.id;
    const head=`<div class="flex items-start justify-between gap-3"><div><h2 id="${hid}" class="text-title">Kesehatan keuangan</h2><p class="text-caption text-muted">Model ${M.l}${m?' \u00b7 '+dl(m,{month:'long',year:'numeric'}):''}</p></div><a href="#pengaturan" aria-label="Buka panduan" title="Panduan" class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-chip text-ink"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg></a></div>`;
    if(!d.inc){
      el.innerHTML=head+'<p class="mt-4 text-body text-muted">Belum ada pemasukan di bulan ini. Catat pemasukan dulu agar porsi kebutuhan, keinginan, dan tabungan bisa dihitung.</p>'+(m?'':emergency(all,el.id))+coach([['Catat pemasukan dulu ya, nanti aku hitungkan porsinya.','good'],...(m?[]:efMsg(all))]);
      el.hidden=false;return;
    }
    const rest=Math.max(d.inc-d.nd-d.wt-d.sv,0);
    const seg=(v,c)=>v>0?`<span class="grow-x rounded-[3px]" style="flex:${v};background:${c}"></span>`:'';
    el.innerHTML=head
      +`<div class="mt-5 flex h-3.5 gap-1" role="img" aria-label="Kebutuhan ${pc(d.nd/d.inc*100)}, keinginan ${pc(d.wt/d.inc*100)}, tabungan ${pc(d.sv/d.inc*100)} dari pemasukan bulan ini">${seg(d.nd,SER[0])}${seg(d.wt,SER[1])}${seg(d.sv,SER[4])}${rest>0?'<span class="rounded-[3px] bg-track" style="flex:'+rest+'"></span>':''}</div>`
      +(rest>0?`<p class="mt-2 text-micro text-muted">Sisa belum dialokasikan: ${pc(rest/d.inc*100)} dari pemasukan</p>`:'')
      +`<ul class="mt-3">${row(SER[0],'Kebutuhan',d.nd,d.inc,M.n,false)}${row(SER[1],'Keinginan',d.wt,d.inc,M.w,false)}${row(SER[4],'Tabungan & investasi',d.sv,d.inc,M.s,true)}</ul>`
      +(d.db>0?`<p class="mt-3 text-caption text-muted">Cicilan: <span class="num font-medium ${d.db/d.inc*100>DEBT_MAX?'text-danger':'text-ink'}">${pc(d.db/d.inc*100)}</span> dari pemasukan (batas sehat ${DEBT_MAX}%)</p>`:'')
      +(m?'':emergency(all,el.id))
      +coach([...detail(d,M),...(m?[]:efMsg(all))]);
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

  return{renderCard,renderSettings,setNT,ntype,rename,drop,reset,load,loadStatus};
})();
