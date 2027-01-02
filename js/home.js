/* View Home (#v-home): hero, daftar hari ini, notifikasi, dasbor, menu profil/notifikasi. */
document.getElementById('uav').src=MASCOT.cool;
const dayLabel=d=>{const n=Math.round((today-d)/864e5);return n==0?'Hari ini':n==1?'Kemarin':d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})};
const mask='Rp ••••••';
/* Tren saldo 7 hari per wallet: saldo akhir hari untuk 8 titik (H-7 sampai hari ini), dihitung dari S.tx. */
function walletTrend(){
  const base=ago(7),o={};
  S.wallets.forEach(w=>{if(!w.ar)o[w.id]={e:w.b,d:Array(8).fill(0)}});
  effTx().forEach(x=>{const k=Math.round((x.d-base)/864e5);
    [[x.w,x.t=='income'?x.a:-x.a],[x.tw,x.t=='transfer'?x.a:0]].forEach(([id,v])=>{const w=o[id];if(!w||!v)return;if(k>7)w.e-=v;else if(k>0)w.d[k]+=v})});
  const r={};
  Object.keys(o).forEach(id=>{const p=Array(8);p[7]=o[id].e;for(let k=7;k>0;k--)p[k-1]=p[k]-o[id].d[k];r[id]={p,d:Math.round(p[7]-p[0])}});
  return r}
const sparkSvg=(p,up)=>{const mn=Math.min(...p),mx=Math.max(...p),rg=mx-mn,y=v=>rg?24-(v-mn)/rg*20:14,pts=p.map((v,i)=>(i*120/7).toFixed(1)+','+y(v).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 120 28" preserveAspectRatio="none" class="mt-2 block h-7 w-full" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${up?'#D8F179':'#A9B6BE'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`};
function renderHero(){renderDash();
  const h=S.hide,tot=inTot().reduce((s,w)=>s+w.b,0),from=new Date(today.getFullYear(),today.getMonth(),1);
  const sum=t=>effTx().filter(x=>x.t==t&&x.d>=from&&cnt(x)).reduce((s,x)=>s+x.a,0);
  requestAnimationFrame(fitAll);$('#total').textContent=h?mask:rp(tot);
  $('#count').textContent=inTot().length<act().length?`${inTot().length} dari ${act().length} wallet digabung`:`${act().length} wallet digabung`;
  $('#kin').textContent=h?mask:rp(sum('income'));$('#kout').textContent=h?mask:rp(sum('expense'));
  {const tr=walletTrend();$('#wallets').innerHTML=stripWallets().map(w=>{const t=tr[w.id]||{p:[0,0],d:0},up=t.d>=0;return `<li class="w-[162px] shrink-0"><a href="#wallet-${w.id}" class="on-ink block rounded-card bg-ink-soft p-3"><p class="truncate text-caption text-muted-onink">${esc(w.n)}</p><p data-fit="14-10" class="mt-1 whitespace-nowrap text-body font-medium num">${h?mask:rp(w.b)}</p>${sparkSvg(t.p,up)}<p class="mt-1 truncate text-micro num ${!h&&t.d>0?'text-accent':'text-muted-onink'}">${h?'7 hari terakhir':(t.d>0?'\u2191 Rp '+cmp(t.d):t.d<0?'\u2193 Rp '+cmp(-t.d):'Tidak berubah')+' \u00b7 7 hari'}</p>${w.sh===false?'<p class="mt-0.5 truncate text-micro text-muted-onink">Tidak masuk total</p>':''}</a></li>`}).join('')}
  $('#eye').innerHTML=ic(h?'eyeoff':'eye');$('#eye').setAttribute('aria-pressed',h);$('#eye').setAttribute('aria-label',h?'Tampilkan saldo':'Sembunyikan saldo');
}
function renderList(){
  const t=S.tab,all=effTx().filter(x=>x.t==t).sort((a,b)=>b.d-a.d),td=all.filter(x=>+x.d==+today),fb=!td.length&&all.length>0,rows=fb?all.slice(0,5):td,lbl=t=='expense'?'pengeluaran':'pemasukan';
  $('#h-tx').textContent=fb?'Transaksi terbaru':'Transaksi hari ini';
  $('#sumlabel').textContent=fb?`Belum ada ${lbl} hari ini. Menampilkan ${rows.length} terakhir.`:`Total ${lbl} hari ini`;
  $('#sum').hidden=fb;$('#sum').textContent=mrp(td.reduce((s,x)=>s+x.a,0));
  $('#list').setAttribute('aria-labelledby','tab-'+t);
  $('#list').innerHTML=rows.length?rows.map(x=>{const w=S.wallets.find(w=>w.id==x.w);return `<li class="border-b border-line last:border-0"><a href="#detail-${x.id}" class="flex items-center gap-3 rounded-xl py-3 hover:bg-chip/60${(S.flash||[]).includes(x.id)?' flash':''}"><span class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-tile text-ink" style="background:${cwarna(x.c)}59">${ic(CI[x.c]||'wallet',18)}</span><div class="min-w-0 flex-1"><p class="truncate text-body font-medium">${esc(x.i||x.c)}</p><p class="truncate text-micro text-muted">${esc(cpendek(x.c))} · ${dayLabel(x.d)} · ${esc(w?w.n:'?')}</p></div><p class="num shrink-0 whitespace-nowrap text-body font-medium">${S.hide?MASK:(t=='income'?'+':'−')+rp(x.a)}</p></a></li>`}).join(''):`<li class="py-8 text-center"><p class="text-body font-medium">Belum ada ${lbl} hari ini</p><p class="mt-1 text-caption text-muted">Tekan tombol + untuk mencatat transaksi pertama.</p></li>`;
}
const NOTIF_READ_KEY='wl_notif_read';
const NOTIF_MUTED_KEY='wl_notif_muted';
const NOTIF_RULES_KEY='wl_notif_rules';
const NOTIF_RULES_DEF={budget50:true,budget90:true,goal:true,walletNeg:true,spike:true,rekap:true};
let NTAB='active';

const readNotifSet=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'[]');return new Set(Array.isArray(a)?a:[])}catch(_){return new Set()}};
const saveNotifSet=(k,s)=>{try{localStorage.setItem(k,JSON.stringify([...s].slice(-200)))}catch(_){}};
const getNotifRules=()=>{try{const o=JSON.parse(localStorage.getItem(NOTIF_RULES_KEY)||'{}');return {...NOTIF_RULES_DEF,...(o&&typeof o=='object'?o:{})}}catch(_){return {...NOTIF_RULES_DEF}}};
const saveNotifRules=r=>{try{localStorage.setItem(NOTIF_RULES_KEY,JSON.stringify({...NOTIF_RULES_DEF,...r}))}catch(_){}};
const resetNotifPrefs=()=>{try{localStorage.removeItem(NOTIF_READ_KEY);localStorage.removeItem(NOTIF_MUTED_KEY)}catch(_){}renderNotif()};

function notifs(){
  const out=[],rules=getNotifRules(),y=today.getFullYear(),mo=today.getMonth();
  const m=new Date(y,mo,1),m2=new Date(y,mo+1,0,23,59,59),ym=`${y}-${mo+1}`;
  const pm=new Date(y,mo-1,1),pm2=new Date(y,mo,0,23,59,59),pym=`${pm.getFullYear()}-${pm.getMonth()+1}`;
  const sp={},psp={};
  let hasPrevTx=false;
  effTx().forEach(x=>{
    if(x.d>=pm&&x.d<=pm2)hasPrevTx=true;
    if(x.t!='expense'||!cnt(x))return;
    if(x.d>=m&&x.d<=m2)sp[x.c]=(sp[x.c]||0)+x.a;
    else if(x.d>=pm&&x.d<=pm2)psp[x.c]=(psp[x.c]||0)+x.a;
  });
  CATS.expense.forEach(c=>{
    const b=BG[bkey(m,c)]||0,v=sp[c]||0;
    if(!b)return;
    const r=v/b,pc=Math.round(r*100);
    if(r>1&&rules.budget90)out.push({id:`bud:${ym}:${c}:over`,rule:'budget90',lv:2,bg:'d',h:'#anggaran',i:'zap',t:`Anggaran ${c} terlampaui`,d:S.hide?`Terpakai ${pc}% dari anggaran.`:`Terpakai ${rp(v)} dari ${rp(b)}, lebih ${rp(v-b)}.`});
    else if(r>.9&&rules.budget90)out.push({id:`bud:${ym}:${c}:90`,rule:'budget90',lv:2,bg:'d',h:'#anggaran',i:'zap',t:`Anggaran ${c} hampir habis`,d:S.hide?`Terpakai ${pc}% dari anggaran.`:`Terpakai ${pc}%, sisa ${rp(b-v)}.`});
    else if(r>.5&&rules.budget50)out.push({id:`bud:${ym}:${c}:50`,rule:'budget50',lv:1,bg:'w',h:'#anggaran',i:'zap',t:`Anggaran ${c} sudah lebih dari separuh`,d:S.hide?`Terpakai ${pc}% dari anggaran.`:`Terpakai ${pc}%, sisa ${rp(b-v)}.`});
  });
  if(rules.spike){
    Object.entries(sp).forEach(([c,v])=>{
      const pv=psp[c]||0;
      if(v<100000||pv<=0||v<pv*1.4)return;
      const pct=Math.round((v-pv)/pv*100);
      out.push({id:`spike:${ym}:${c}`,rule:'spike',lv:1,bg:'w',h:'#statistik',i:'trending',t:`Lonjakan pengeluaran ${c}`,d:S.hide?`Naik ${pct}% dibanding bulan lalu.`:`Naik ${pct}% (${rp(v)} vs ${rp(pv)} bulan lalu).`});
    });
  }
  if(rules.goal){
    GL.forEach(g=>{
      const rem=g.t-gs(g);if(!(rem>0)||!g.d)return;
      const dy=Math.ceil((g.d-today)/864e5),fmt=dl(g.d,{day:'numeric',month:'short',year:'numeric'});
      if(dy<0)out.push({id:`goal:${g.id}:overdue`,rule:'goal',lv:2,h:'#target',i:'target',t:`Target ${g.n} melewati tenggat`,d:S.hide?`Tenggat ${fmt}.`:`Kurang ${rp(rem)}. Tenggat ${fmt}.`});
      else if(dy<=30)out.push({id:`goal:${g.id}:soon`,rule:'goal',lv:1,h:'#target',i:'target',t:dy?`Target ${g.n} tinggal ${dy} hari`:`Target ${g.n} jatuh tempo hari ini`,d:S.hide?`Tenggat ${fmt}.`:`Kurang ${rp(rem)} dari ${rp(g.t)}.`});
    });
  }
  if(rules.walletNeg){
    S.wallets.forEach(w=>{
      if(!w.ar&&w.b<0)out.push({id:`wal:${w.id}:neg`,rule:'walletNeg',lv:2,h:'#wallet-'+w.id,i:'wallet',t:`Saldo ${w.n} minus`,d:`Saldo saat ini ${mbal(w.b)}.`});
    });
  }
  if(rules.rekap&&today.getDate()<=REKAP_HARI&&hasPrevTx){
    let seen='';try{seen=localStorage.getItem('rekapSeen')||''}catch(_){}
    if(seen!=pym){
      out.push({id:`rekap:${pym}`,rule:'rekap',lv:0,h:'#statistik',i:'bars',t:`Rekap ${dl(pm,{month:'long'})} sudah siap`,d:'Cek ringkasan pemasukan dan pengeluaran bulan lalu.'});
    }
  }
  return out.sort((a,b)=>b.lv-a.lv);
}

function renderNotif(){
  const all=notifs(),readSet=readNotifSet(NOTIF_READ_KEY),mutedSet=readNotifSet(NOTIF_MUTED_KEY);
  const active=all.filter(n=>!mutedSet.has(n.id));
  const muted=all.filter(n=>mutedSet.has(n.id));
  const unread=active.filter(n=>!readSet.has(n.id));

  $('#ndot').hidden=!unread.length;
  $('#nbtn').setAttribute('aria-label',unread.length?`Notifikasi, ${unread.length} belum dibaca`:'Notifikasi, tidak ada pengingat baru');
  $('#ncount').textContent=unread.length?`${unread.length} belum dibaca`:(active.length?'Semua sudah dibaca':'Tidak ada pengingat baru');

  const actC=$('#ntab-act-c'),mutC=$('#ntab-mut-c');
  if(actC)actC.textContent=active.length?`(${active.length})`:'';
  if(mutC)mutC.textContent=muted.length?`(${muted.length})`:'';
  document.querySelectorAll('[data-ntab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.ntab==NTAB)));

  const ra=$('#nreadall');
  if(ra){ra.hidden=NTAB!='active'||!unread.length}

  const list=NTAB=='muted'?muted:active;
  const checkSvg='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const muteSvg='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

  if(!list.length){
    $('#nlist').innerHTML=NTAB=='muted'
      ?'<li class="px-3 py-6 text-center text-body text-muted">Belum ada notifikasi yang dibisukan.</li>'
      :'<li class="px-3 py-6 text-center text-body text-muted">Semua aman. Tidak ada pengingat saat ini.</li>';
    return;
  }

  $('#nlist').innerHTML=list.map(n=>{
    const isRead=readSet.has(n.id);
    const bg=NTAB=='muted'?'bg-chip/60':n.bg=='d'?'bg-[#FBEDEB] text-danger':n.bg=='w'?'bg-warn-soft text-warn':'hover:bg-chip';
    const tile=NTAB=='muted'?'bg-surface text-muted':n.bg=='d'?'bg-white/70 text-danger':n.bg=='w'?'bg-white/70 text-warn':n.lv==2?'bg-[#FBEDEB] text-danger':'bg-chip text-ink';
    const sub=NTAB!='muted'&&n.bg?'text-inherit opacity-90':'text-muted';
    const actions=NTAB=='muted'
      ?`<button type="button" data-nunmute="${esc(n.id)}" class="nact-pill" title="Pulihkan notifikasi">Pulihkan</button>`
      :`<button type="button" data-nread="${esc(n.id)}" class="nact${isRead?' is-read':''}" aria-label="${isRead?'Tandai belum dibaca':'Tandai sudah dibaca'}" title="${isRead?'Tandai belum dibaca':'Tandai sudah dibaca'}">${checkSvg}</button><button type="button" data-nmute="${esc(n.id)}" class="nact" aria-label="Bisukan pengingat ini" title="Bisukan pengingat ini">${muteSvg}</button>`;
    return `<li class="mb-1 last:mb-0"><div class="flex items-start gap-2 rounded-xl p-2.5 ${bg}${isRead&&NTAB=='active'?' opacity-65':''}">
      <a href="${n.h}" data-nlink="${esc(n.id)}" class="flex min-w-0 flex-1 gap-3">
        <span class="relative grid h-9 w-9 shrink-0 place-items-center rounded-tile ${tile}">${ic(n.i,18)}${!isRead&&NTAB=='active'?'<span class="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface" aria-hidden="true"></span>':''}</span>
        <span class="min-w-0"><span class="block text-body font-medium leading-snug">${esc(n.t)}</span><span class="block text-caption leading-snug ${sub}">${esc(n.d)}</span></span>
      </a>
      <div class="flex shrink-0 flex-col items-end gap-1 pt-0.5">${actions}</div>
    </div></li>`;
  }).join('');
}
function renderCond(a,b,tb,ts,cs,all){
  const el=$('#cond');if(!el)return;
  const left=tb-ts,over=tb>0&&left<0,r=tb?ts/tb:0,pct=Math.round(r*100),dim=b.getDate(),days=dim-today.getDate()+1,time=today.getDate()/dim;
  /* Per kategori yang punya anggaran: b = anggaran, v = terpakai bulan ini */
  const cat=CATS.expense.map(c=>({c,b:BG[bkey(a,c)]||0,v:0,t:0})).filter(x=>x.b);
  all.forEach(x=>{if(x.t!='expense'||x.d<a||x.d>b)return;const k=cat.find(k=>k.c==x.c);if(!k)return;k.v+=x.a;if(+x.d==+today)k.t+=x.a});
  /* Pisahkan kategori harian (expense) dari tagihan, cicilan, tabungan, dan investasi */
  const daily=cat.filter(x=>(CK[x.c]||'expense')==='expense');
  const dBud=daily.reduce((s,k)=>s+k.b,0),dSpent=daily.reduce((s,k)=>s+k.v,0),dTd=daily.reduce((s,k)=>s+k.t,0),dLeft=dBud-dSpent;
  const hasDaily=daily.length>0,hasFixed=daily.length<cat.length,dOver=hasDaily&&dLeft<0;
  const quota=hasDaily&&dLeft>0?Math.floor(dLeft/days):0;
  $('#cond-sub').textContent=a.toLocaleDateString('id-ID',{month:'long',year:'numeric'});
  const L=$('#cond-left');
  L.textContent=tb?(S.hide?MASK:(over?'\u2212'+rp(-left):rp(left))):'Belum diatur';L.classList.toggle('text-danger',over);
  const D=$('#cond-day');
  D.textContent=!tb||!hasDaily?'\u2014':S.hide?MASK:rp(quota);D.classList.toggle('text-danger',dOver);
  $('#cond-daysub').textContent=!tb?'':!hasDaily?'Hanya anggaran tetap':dOver?'Anggaran harian habis':S.hide?(hasFixed?'Non-tagihan & tabungan':'Hari ini berjalan'):dTd>0?`Hari ini ${rp(dTd)}${hasFixed?' · non-tagihan':''}`:hasFixed?'Non-tagihan & tabungan':'Belum terpakai hari ini';
  /* Bar laju, warna, garis hari ini, dan ekspresi karakter memakai anggaran harian jika tersedia */
  const pr=hasDaily?(dBud?dSpent/dBud:0):r,pPct=Math.round(pr*100),pOver=hasDaily?dOver:over,pLeft=hasDaily?dLeft:left,dlbl=hasFixed?' harian':'';
  const bar=$('#cond-bar');bar.style.width=Math.min(100,pr*100)+'%';bar.style.backgroundColor=pr>.9?'rgb(var(--c-danger))':pr>.5?'#D9A21B':'var(--seg-bg)';
  const now=$('#cond-now');now.hidden=!tb||!hasDaily;now.style.left=(time*100)+'%';
  $('#cond-bartxt').textContent=!tb?'Atur anggaran agar batas harian terhitung.':!hasDaily?(pOver?(S.hide?`Melebihi anggaran (${pPct}%)`:`Melebihi anggaran ${rp(-pLeft)} (${pPct}%)`):`${pPct}% anggaran tetap terpakai`):pOver?(S.hide?`Melebihi anggaran${dlbl} (${pPct}%)`:`Melebihi anggaran${dlbl} ${rp(-pLeft)} (${pPct}%)`):`${pPct}%${dlbl} terpakai \u00b7 ${days} hari lagi \u00b7 garis = hari ini`;
  $('#cond-barwrap').setAttribute('aria-label',!tb?'Anggaran belum diatur':hasDaily?`Anggaran${dlbl} terpakai ${pPct} persen, bulan sudah berjalan ${Math.round(time*100)} persen`:`Anggaran tetap terpakai ${pPct} persen`);
  /* Daftar pesan bubble: [judul, isi] */
  const msg=[],j=`bulan baru jalan ${Math.round(time*100)}%`;
  if(!tb){msg.push(['Belum ada anggaran.','Atur anggaran bulan ini supaya batas harian bisa dihitung.'],['Mulai dari yang rutin.','Isi dulu anggaran makan dan transportasi.'])}
  else{
    if(!hasDaily){
      msg.push(pOver?['Anggaran tetap terlampaui.','Total tagihan, cicilan, atau tabungan melewati anggaran bulan ini.']:['Anggaran tetap.',`Semua anggaran bulan ini berupa tagihan, cicilan, atau tabungan (${pPct}% terpakai).`]);
    }else{
      const gap=pr-time,pfx=hasFixed?'Harian terpakai':'Terpakai';
      if(pOver)msg.push(['Anggaran harian terlampaui.','Tahan pengeluaran harian non-wajib sampai bulan depan.']);
      else if(gap>.05)msg.push(['Terlalu cepat.',`${pfx} ${pPct}%, padahal ${j}.`]);
      else if(gap<-.05)msg.push(['Lebih hemat dari jadwal.',`${pfx} ${pPct}%, sementara ${j}.`]);
      else msg.push(['Sesuai jadwal.',`${pfx} ${pPct}%, ${j}.`]);
    }
    /* Yang pas 100% dilewati (biasanya tagihan yang sudah lunas) */
    const w=cat.filter(k=>k.v!=k.b&&k.v/k.b>.5).sort((p,q)=>q.v/q.b-p.v/p.b||q.v-p.v)[0];
    if(w)msg.push(w.v>w.b?['Sudah lewat.',S.hide?`${w.c} melewati anggaran.`:`${w.c} lebih Rp ${cmp(w.v-w.b)} dari anggaran.`]:['Rem dulu.',S.hide?`${w.c} hampir habis.`:`${w.c} tinggal Rp ${cmp(w.b-w.v)}.`]);
    if(cs.length&&cs[0][0]!='Lainnya')msg.push(['Paling besar bulan ini.',S.hide?`${cs[0][0]}.`:`${cs[0][0]}, Rp ${cmp(cs[0][1])}.`]);
    if(hasDaily&&dOver){
      msg.push(['Anggaran harian habis.',S.hide?'Pengeluaran harian melewati anggaran.':`Pengeluaran harian lewat Rp ${cmp(-dLeft)} dari anggaran.`]);
    }else if(hasDaily){
      msg.push(!dTd?['Hari ini masih bersih.',S.hide?'Belum ada pengeluaran harian hari ini.':`Batas amanmu Rp ${cmp(quota)} per hari.`]:dTd>quota&&quota>0?['Hari ini di atas batas.',S.hide?'Pengeluaran harian hari ini di atas rata-rata.':`Terpakai Rp ${cmp(dTd)}, batasnya Rp ${cmp(quota)} per hari.`]:['Hari ini aman.',S.hide?'Pengeluaran harian masih di bawah batas.':`Terpakai Rp ${cmp(dTd)} hari ini, batasnya Rp ${cmp(quota)} per hari.`]);
      msg.push(S.hide?['Saldo disembunyikan.','Ketuk ikon mata untuk melihat angka.']:['Rata-rata harian.',`Rp ${cmp(Math.round(dSpent/today.getDate()))} per hari. Sisa ${days} hari, batasnya Rp ${cmp(quota)}.`]);
    }
    msg.push(pr>.5?['Tips.','Sebelum beli, tanya: perlu sekarang atau bisa ditunda?']:['Tips.','Sisa yang aman bisa disisihkan ke target tabungan.']);
  }
  /* Ekspresi karakter: sedih kalau anggaran laju (harian bila ada) terpakai di atas 90% */
  const pose=el.querySelector('.coach img'),src=pr>.9?'img/full-sad.webp':'img/full-thumbsup.webp';
  if(pose.getAttribute('src')!==src)pose.setAttribute('src',src);
  el.hidden=false;
  rotateCoach(msg);
}
/* Ganti isi bubble tiap 6 detik. Ketuk bubble untuk lanjut ke pesan berikutnya. */
function rotateCoach(msg){
  const p=$('#cond-coach-t'),key=JSON.stringify(msg),R=rotateCoach;
  if(R.key===key)return; /* data tidak berubah: biarkan putaran berjalan */
  R.key=key;clearInterval(R.timer);clearTimeout(R.fade);
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,html=([h,t])=>`<b>${esc(h)}</b> ${esc(t)}`;
  let n=0;
  p.setAttribute('aria-live','off'); /* agar pembaca layar tidak membacakan tiap pergantian */
  p.style.minHeight='';p.style.cursor='pointer';
  p.innerHTML=`<span style="display:block;transition:${calm?'none':'opacity .3s ease,transform .3s ease'}">${html(msg[0])}</span>`;
  const box=p.firstElementChild;
  /* Samakan tinggi bubble dengan pesan terpanjang supaya kartu tidak naik turun */
  requestAnimationFrame(()=>{let h=0;msg.forEach(m=>{box.innerHTML=html(m);h=Math.max(h,p.offsetHeight)});box.innerHTML=html(msg[n]);if(h)p.style.minHeight=h+'px'});
  const next=()=>{
    const show=()=>{n=(n+1)%msg.length;box.innerHTML=html(msg[n]);box.style.opacity=1;box.style.transform='none'};
    if(calm)return show();
    box.style.opacity=0;box.style.transform='translateY(-4px)';R.fade=setTimeout(show,300)};
  const start=()=>{clearInterval(R.timer);if(msg.length>1)R.timer=setInterval(()=>{if(!document.hidden)next()},6000)};
  p.onclick=()=>{clearTimeout(R.fade);next();start()};
  start();
}
/* Pengingat rekap: hanya di awal bulan, hilang setelah dibuka. */
const REKAP_HARI=7; // ubah ke 31 untuk mencoba kartunya sekarang
function renderRekapCard(){
  const el=$('#rkcard');if(!el)return;
  const a=new Date(today.getFullYear(),today.getMonth()-1,1),b=new Date(today.getFullYear(),today.getMonth(),0,23,59,59),key=a.getFullYear()+'-'+(a.getMonth()+1);
  let seen='';try{seen=localStorage.getItem('rekapSeen')||''}catch(e){}
  el.hidden=today.getDate()>REKAP_HARI||seen==key||!effTx().some(x=>x.d>=a&&x.d<=b);
  el.dataset.key=key;
  $('#rkcard-t').textContent='Rekap '+dl(a,{month:'long'})+' sudah siap';
}
function renderGoalCard(){
  const el=$('#gcard');if(!el)return;
  const all='<a href="#target" aria-label="Lihat semua target" title="Lihat semua target" class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/60 text-ink"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13"/></svg></a>';
  const L=GL.map(g=>({g,s:gs(g)})),open=L.filter(x=>x.s<x.g.t).sort((a,b)=>a.g.d&&b.g.d?a.g.d-b.g.d:a.g.d?-1:b.g.d?1:b.s/b.g.t-a.s/a.g.t),pick=open[0]||L[0];
  if(!pick){el.innerHTML=`<div class="flex items-center justify-between"><h2 id="h-gcard" class="text-title">Target tabungan</h2>${all}</div><p class="mt-3 text-body">Belum ada target. Buat satu, misalnya dana darurat atau liburan.</p><a href="#target" class="btn-dark mt-4">Buat target pertama</a>`;el.hidden=false;return}
  const{g,s}=pick,p=Math.max(0,Math.min(1,s/g.t)),pc=Math.round(p*100),rem=Math.max(0,g.t-s),others=(open[0]?open.length:L.length)-1;
  let st='Target tercapai.';
  if(s<g.t){st=S.hide?`Progres ${pc}% tercapai.`:`Tinggal ${rp(rem)} lagi.`;if(g.d){const ml=(g.d.getFullYear()-today.getFullYear())*12+g.d.getMonth()-today.getMonth();st+=ml>0?(S.hide?'':` Perlu ${rp(Math.ceil(rem/ml/1000)*1000)} per bulan sampai tenggat.`):' Tenggat sudah dekat atau terlewat.'}}
  el.innerHTML=`<div class="flex items-center justify-between"><h2 id="h-gcard" class="text-title">Target tabungan</h2>${all}</div><div class="mt-3 flex items-end gap-3"><img src="img/${s<g.t?'full-saving':'full-celebrate'}.webp" alt="" decoding="async" class="shrink-0" style="width:96px;height:216px;object-fit:contain;object-position:bottom"><div class="min-w-0 flex-1"><a href="#target-${g.id}" class="block truncate text-body font-semibold">${esc(g.n)}</a><p class="text-micro text-muted">${g.d?'Target: '+dl(g.d,{month:'long',year:'numeric'}):'Tanpa tenggat'}</p><div class="mt-3 flex items-center gap-2"><div class="relative h-[78px] w-[78px] shrink-0"><svg viewBox="0 0 78 78" class="-rotate-90" role="img" aria-label="Progres ${pc} persen"><circle cx="39" cy="39" r="35" fill="none" stroke="var(--ring-track)" stroke-width="8"/><circle cx="39" cy="39" r="35" fill="none" stroke="var(--ring-ink)" stroke-width="8" stroke-linecap="round" class="ring" stroke-dasharray="219.9" stroke-dashoffset="${(219.9*(1-p)).toFixed(1)}"/></svg><span class="absolute inset-0 grid place-items-center text-[20px] font-semibold">${pc}%</span></div><div class="min-w-0 flex-1"><p data-fit="18-11" class="whitespace-nowrap text-title num">${S.hide?MASK:'Rp '+cmp(s)}</p><p class="truncate text-caption text-muted">dari ${S.hide?MASK:'Rp '+cmp(g.t)}</p></div></div><p class="mt-3 text-caption">${st}${others>0?` <a href="#target" class="font-medium">+${others} target lainnya</a>`:''}</p><div class="mt-3 grid grid-cols-2 gap-2"><a href="#target-${g.id}" class="btn bg-white/60 px-2 text-ink hover:bg-white/80">Rincian</a><button type="button" data-gadd="${g.id}" class="btn-dark px-2">Setor</button></div></div></div>`;  
  el.hidden=false;
}
function renderDash(){renderNotif();
  const y=today.getFullYear(),m=today.getMonth(),all=effTx().filter(cnt);
  const d=[...Array(6)].map((_,i)=>{const a=new Date(y,m-5+i,1),b=new Date(y,m-5+i+1,0);return{i:sumR(all,'income',a,b),o:sumR(all,'expense',a,b),l:MON[a.getMonth()]}});
  const dk=JSON.stringify(d),dr=dk!==renderDash.k;renderDash.k=dk;const mx=nice(Math.max(1,...d.flatMap(x=>[x.i,x.o]))),W=320,H=120,L=42,T=10,B=22,ih=H-T-B,X=i=>(L+(W-L-8)*i/5).toFixed(1),Y=v=>(T+ih*(1-v/mx)).toFixed(1),pts=k=>d.map((x,i)=>`${X(i)},${Y(x[k])}`).join(' '),pr=(k,s,e)=>d.slice(s,e).map((x,j)=>`${X(s+j)},${Y(x[k])}`).join(' ');
  let s='<svg viewBox="0 0 '+W+' '+H+'" class="w-full" role="img" aria-label="Pemasukan dan pengeluaran 6 bulan terakhir">';
  [0,.5,1].forEach(f=>{const yy=T+ih*(1-f);s+=`<line x1="${L}" x2="${W-8}" y1="${yy}" y2="${yy}" stroke="var(--chart-grid)"/><text x="${L-6}" y="${yy+3}" text-anchor="end" font-size="9" fill="var(--chart-text-soft)">${f?cmp(mx*f):0}</text>`});
  d.forEach((x,i)=>{s+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle" font-size="9" fill="${i==5?'var(--chart-ink)':'var(--chart-text-soft)'}"${i==5?' font-weight="600"':''}>${x.l}</text>`});
  s+=`<polygon points="${X(0)},${Y(0)} ${pts('i')} ${X(5)},${Y(0)}" fill="var(--chart-area)"/><polyline${dr?' class="draw" pathLength="1"':''} points="${pr('i',0,5)}" fill="none" stroke="var(--chart-ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><polyline${dr?' class="draw" pathLength="1"':''} points="${pr('o',0,5)}" fill="none" stroke="rgb(var(--c-iris))" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pr('i',4,6)}" fill="none" stroke="var(--chart-ink)" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/><polyline points="${pr('o',4,6)}" fill="none" stroke="rgb(var(--c-iris))" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/><circle cx="${X(5)}" cy="${Y(d[5].i)}" r="3.5" fill="var(--chart-ink)"/><circle cx="${X(5)}" cy="${Y(d[5].o)}" r="3.5" fill="rgb(var(--c-iris))"/></svg>`;
  $('#dflow').innerHTML=s;$('#dnet').textContent=`${S.hide?MASK:sgn(d[5].i-d[5].o)} selisih bulan ini`;
  $('#dnote').textContent=d[5].i>d[5].o?'Pemasukan masih lebih besar. Pertahankan.':d[5].i<d[5].o?'Pengeluaran melebihi pemasukan. Cek rinciannya.':'Pemasukan dan pengeluaran seimbang.';
  const a=new Date(y,m,1),b=new Date(y,m+1,0),bc={};all.filter(x=>x.t=='expense'&&x.d>=a&&x.d<=b).forEach(x=>bc[x.c]=(bc[x.c]||0)+x.a);
  let cs=Object.entries(bc).sort((p,q)=>q[1]-p[1]);if(cs.length>5)cs=[...cs.slice(0,4),['Lainnya',cs.slice(4).reduce((t,x)=>t+x[1],0)]];
  const wr=cwarnaUnik(cs.map(p=>p[0]));
  $('#dbar').innerHTML=cs.length?cs.map(([n,v],i)=>`<span class="grow-x rounded-[3px]" style="flex:${v};background:${wr[i]}"></span>`).join(''):'<span class="flex-1 rounded-[3px] bg-track"></span>';
  const ct=cs.reduce((t,x)=>t+x[1],0);
  $('#dleg').innerHTML=cs.length?cs.map(([n,v],i)=>`<li class="flex min-h-[30px] items-center justify-between gap-3 py-0.5 text-body"><span class="flex min-w-0 flex-1 items-center gap-2.5 text-muted"><i class="h-2 w-2 shrink-0 rounded-full" style="background:${wr[i]}"></i><span class="truncate">${esc(n)}</span></span><span class="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap"><span class="num text-caption text-muted">${Math.round(v/ct*100)}%</span><span class="num font-medium">${mrp(v)}</span></span></li>`).join(''):'<li class="py-2 text-body text-muted">Belum ada pengeluaran bulan ini.</li>';
  const bd=CATS.expense.map(c=>[BG[bkey(a,c)]||0,bc[c]||0]),tb=bd.reduce((t,x)=>t+x[0],0),ts=bd.filter(x=>x[0]).reduce((t,x)=>t+x[1],0);
  $('#dbud').innerHTML=tb?`<div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-caption"><span class="text-muted">Anggaran bulanan</span><a href="#anggaran" class="num whitespace-nowrap font-medium">${S.hide?MASK:`Rp ${cmp(ts)} / Rp ${cmp(tb)}`}</a></div><div class="mt-3 h-1.5 rounded-full bg-track"><div class="grow-x h-full rounded-full ${ts>tb?'bg-danger':'bg-ink'}" style="width:${Math.min(100,ts/tb*100)}%"></div></div>`:'<a href="#anggaran" class="text-caption font-medium">Atur anggaran bulanan \u2192</a>';
  renderOnboarding();renderCond(a,b,tb,ts,cs,all);HEALTH.renderCard(all);renderGoalCard();renderRekapCard();
}
function renderOnboarding(){
  const el=$('#onbcard');if(!el)return;
  let dismissed=false;try{dismissed=localStorage.getItem('wl_onb_done')=='1'}catch(_){}
  const demo=typeof isDemoSession==='function'&&isDemoSession();
  if(dismissed||demo||S.tx.length>0){el.hidden=true;return}
  const hasBal=S.wallets.some(w=>!w.ar&&w.ib!==0),hasTx=S.tx.length>0,hasGoal=GL.length>0||Object.keys(BG).length>0;
  const item=(done,label,href,action)=>`<li class="flex items-center gap-3 border-b border-line py-3 last:border-0"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full ${done?'bg-accent text-[#1A262E]':'bg-chip text-muted'}">${done?ic('check',14):''}</span><span class="min-w-0 flex-1 text-body ${done?'text-muted line-through':'font-medium'}">${label}</span>${done?'':href?`<a href="${href}" class="text-caption font-semibold text-iris-deep">${action}</a>`:`<button type="button" data-onb-tx class="text-caption font-semibold text-iris-deep">${action}</button>`}</li>`;
  el.innerHTML=`<div class="flex items-start justify-between gap-3"><div><h2 id="h-onb" class="text-title">Mulai cepat</h2><p class="mt-0.5 text-caption text-muted">Tiga langkah singkat agar catatan keuanganmu langsung siap.</p></div><button type="button" id="onb-close" aria-label="Sembunyikan panduan mulai cepat" class="-m-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-chip">${ic('x',18)}</button></div><ul class="mt-2">${item(hasBal,'Atur saldo awal wallet','#wallet','Buka')}${item(hasTx,'Catat transaksi pertama',null,'Catat')}${item(hasGoal,'Atur anggaran atau target','#anggaran','Atur')}</ul>`;
  el.hidden=false;
}
function syncQuickTheme(){
  const btn=$('#theme-toggle');if(!btn)return;
  const eff=document.documentElement.dataset.theme||'light',isDark=eff=='dark';
  const icon=isDark
    ?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
    :'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  btn.innerHTML=`${icon}<span>${isDark?'Mode terang':'Mode gelap'}</span>`;
}
syncQuickTheme();
BUS.on('theme:change',syncQuickTheme);
document.addEventListener('click',async e=>{
  const ntab=e.target.closest('[data-ntab]');
  if(ntab){NTAB=ntab.dataset.ntab=='muted'?'muted':'active';renderNotif();return}
  if(e.target.closest('#nreadall')){
    const readSet=readNotifSet(NOTIF_READ_KEY),mutedSet=readNotifSet(NOTIF_MUTED_KEY);
    notifs().forEach(n=>{if(!mutedSet.has(n.id))readSet.add(n.id)});
    saveNotifSet(NOTIF_READ_KEY,readSet);renderNotif();toast('Semua ditandai sudah dibaca');return;
  }
  const nread=e.target.closest('[data-nread]');
  if(nread){
    const id=nread.dataset.nread,readSet=readNotifSet(NOTIF_READ_KEY);
    if(readSet.has(id))readSet.delete(id);else readSet.add(id);
    saveNotifSet(NOTIF_READ_KEY,readSet);renderNotif();return;
  }
  const nmute=e.target.closest('[data-nmute]');
  if(nmute){
    const id=nmute.dataset.nmute,mutedSet=readNotifSet(NOTIF_MUTED_KEY);
    mutedSet.add(id);saveNotifSet(NOTIF_MUTED_KEY,mutedSet);renderNotif();toast('Pengingat dibisukan');return;
  }
  const nunmute=e.target.closest('[data-nunmute]');
  if(nunmute){
    const id=nunmute.dataset.nunmute,mutedSet=readNotifSet(NOTIF_MUTED_KEY);
    mutedSet.delete(id);saveNotifSet(NOTIF_MUTED_KEY,mutedSet);renderNotif();toast('Pengingat dipulihkan');return;
  }
  const nlink=e.target.closest('[data-nlink]');
  if(nlink){
    const id=nlink.dataset.nlink,readSet=readNotifSet(NOTIF_READ_KEY);
    if(!readSet.has(id)){readSet.add(id);saveNotifSet(NOTIF_READ_KEY,readSet);renderNotif()}
  }
  if(e.target.closest('#theme-toggle')){
    const eff=document.documentElement.dataset.theme||'light';
    setTheme(eff=='dark'?'light':'dark');
    const pm=$('#pmenu'),pb=$('#pbtn');if(pm&&pb){pm.hidden=true;pb.setAttribute('aria-expanded','false')}
    return;
  }
  if(e.target.closest('#onb-close')){try{localStorage.setItem('wl_onb_done','1')}catch(_){}$('#onbcard').hidden=true;return}
  if(e.target.closest('[data-onb-tx]')){const f=$('#fab')||$('#fab2');if(f)f.click();return}
  const rb=e.target.closest('#rbtn');
  if(rb){
    if(rb.disabled)return;
    rb.disabled=true;
    const svg=rb.querySelector('svg');
    if(svg){svg.classList.remove('spin-once');void svg.offsetWidth;svg.classList.add('spin-once')}
    try{syncToday();await Q;await loadAll();renderAll();toast('Data diperbarui')}
    catch(err){console.error(err);toast('Gagal memperbarui data')}
    finally{rb.disabled=false}
  }
});
$('#greet').textContent=['Halo','Hai','Hei'][Math.floor(Date.now()/864e5)%3];
{const M=[['#pbtn','#pmenu'],['#nbtn','#nmenu']].map(([b,m])=>({b:$(b),m:$(m)})),show=(x,o)=>{x.m.hidden=!o;x.b.setAttribute('aria-expanded',o)},closeAll=()=>M.forEach(x=>show(x,false));
M.forEach(x=>x.b.addEventListener('click',()=>{const o=x.m.hidden;closeAll();show(x,o);if(o)(x.m.querySelector('a,button')||x.b).focus()}));
document.addEventListener('click',e=>M.forEach(x=>{if(x.m.hidden)return;if(e.target.closest('#'+x.m.id+' a')||(!e.target.closest('#'+x.m.id)&&!e.target.closest('#'+x.b.id)))show(x,false)}));
document.addEventListener('keydown',e=>{if(e.key=='Escape')M.forEach(x=>{if(!x.m.hidden){show(x,false);x.b.focus()}})});
window.addEventListener('hashchange',closeAll)}
