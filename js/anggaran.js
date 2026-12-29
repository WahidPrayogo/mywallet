/* View Anggaran (#v-ag): anggaran bulanan dan statistik 6 bulan. */
function renderAgStat(){
  const base=agm(),kat=AG.tab!='stat';
  document.querySelectorAll('[data-agt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.agt==AG.tab));
  $('#ag-kat').classList.toggle('hidden',!kat);$('#ag-health').classList.toggle('hidden',!kat);$('#ag-stat').classList.toggle('hidden',kat);
  if(kat)return;
  if(AG.cat&&!CATS.expense.includes(AG.cat))AG.cat='';
const cats=AG.cat?[AG.cat]:CATS.expense;
$('#ascat').innerHTML='<option value="">Semua kategori</option>'+CATS.expense.map(c=>`<option value="${esc(c)}"${AG.cat==c?' selected':''}>${esc(c)}</option>`).join('');
  const rows=[];for(let i=5;i>=0;i--){const m=new Date(base.getFullYear(),base.getMonth()-i,1),m2=new Date(m.getFullYear(),m.getMonth()+1,0),sp={};
    effTx().forEach(x=>{if(x.t=='expense'&&x.d>=m&&x.d<=m2&&cnt(x))sp[x.c]=(sp[x.c]||0)+x.a});
  let tb=0,ts=0;cats.forEach(c=>{const b=BG[bkey(m,c)]||0;if(b){tb+=b;ts+=sp[c]||0}});rows.push({m,tb,ts,o:tb>0&&ts>tb})}
 $('#as-sub').textContent=(AG.cat||'Semua kategori')+' · anggaran dan realisasi 6 bulan hingga '+dl(base,{month:'long',year:'numeric'});
  if(!rows.some(r=>r.tb>0)){$('#as-chart').innerHTML='<p class="py-8 text-center text-body text-muted">Belum ada anggaran'+(AG.cat?' untuk '+esc(AG.cat):'')+' pada 6 bulan ini.</p>';$('#as-list').innerHTML='';$('#as-sum').textContent='';return}
  const W=320,H=170,L=48,B=26,T=10,Rr=4,ih=H-T-B,mx=nice(Math.max(1,...rows.flatMap(r=>[r.tb,r.ts]))),step=(W-L-Rr)/6,bw=Math.min(18,step*.34),ak=rows.map(r=>r.tb+':'+r.ts).join(),an=ak!==AG._ak;AG._ak=ak;
  let sv=`<svg viewBox="0 0 ${W} ${H}" class="w-full" role="img" aria-label="Grafik anggaran dan realisasi per bulan">`;
  [0,.5,1].forEach(f=>{const y=T+ih*(1-f);sv+=`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" stroke="var(--chart-grid)"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--chart-text)">${f?cmp(mx*f):0}</text>`});
  rows.forEach((r,i)=>{const cx=L+step*i+step/2;
    [[r.tb,'rgb(var(--c-iris))',cx-bw-1],[r.ts,r.o?'rgb(var(--c-danger))':'var(--chart-ink)',cx+1]].forEach(([v,c,x])=>{if(v){const h=Math.max(3,v/mx*ih);sv+=`<rect${an?' class="bar"':''} x="${x}" y="${T+ih-h}" width="${bw}" height="${h}" rx="3" fill="${c}"/>`}});
    sv+=`<text x="${cx}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--chart-text)">${dl(r.m,{month:'short'})}</text>`});
  $('#as-chart').innerHTML=sv+'</svg>';
  $('#as-list').innerHTML=[...rows].reverse().map(r=>{const mn=dl(r.m,{month:'long',year:'numeric'}),p=r.tb?Math.round(r.ts/r.tb*100):0;
    return r.tb?`<li class="border-b border-line py-3 last:border-0"><div class="flex items-baseline justify-between gap-3"><p class="min-w-0 truncate text-body font-medium">${mn}</p><span class="num shrink-0 text-caption ${r.o?'font-semibold text-danger':'text-muted'}">${p}%</span></div><div class="mt-2 h-1.5 rounded-full bg-track"><div class="${an?'grow-x ':''}h-full rounded-full ${r.o?'bg-danger':'bg-ink'}" style="width:${Math.min(100,p)}%"></div></div><div class="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-caption"><span class="num whitespace-nowrap text-muted">${S.hide?MASK:`${rp(r.ts)} dari ${rp(r.tb)}`}</span><span class="num whitespace-nowrap ${r.o?'font-semibold text-danger':'text-muted'}">${S.hide?'':r.o?'Melebihi '+rp(r.ts-r.tb):'Sisa '+rp(r.tb-r.ts)}</span></div></li>`
    :`<li class="border-b border-line py-3 last:border-0"><div class="flex items-baseline justify-between gap-3"><p class="min-w-0 truncate text-body font-medium">${mn}</p><span class="shrink-0 whitespace-nowrap text-caption text-muted">Belum diatur</span></div></li>`}).join('');
  const ms=rows.filter(r=>r.tb>0),sb=ms.reduce((a,r)=>a+r.tb,0),ss=ms.reduce((a,r)=>a+r.ts,0),ov=ms.filter(r=>r.o).length;
  $('#as-sum').textContent=S.hide?`Terpakai ${Math.round(ss/sb*100)}%. ${ov} dari ${ms.length} bulan melebihi anggaran.`:`Total anggaran ${rp(sb)}, terpakai ${rp(ss)} (${Math.round(ss/sb*100)}%). ${ov} dari ${ms.length} bulan melebihi anggaran.`}
/* Penanda per kategori: sama dengan ambang notifikasi Home (>50% kuning, >90% merah, >100% terlampaui). */
const agBadge=q=>{const b=q>1?['Melebihi','bg-[#FBEDEB] text-danger']:q==1?['Anggaran Habis','bg-[#FBEDEB] text-danger']:q>.9?['Hampir habis','bg-[#FBEDEB] text-danger']:q>.5?['Lebih dari 50%','bg-warn-soft text-warn']:null;
  return b?`<span class="inline-flex h-5 shrink-0 items-center rounded-full px-2 text-micro ${b[1]}">${b[0]}</span>`:''};
/* Jenis kategori: tabungan/investasi dari kind, tagihan/hutang dianggap kebutuhan, sisanya dari pilihan Kelompok. */
const needLabel=n=>{const k=CK[n]||'expense';return k=='saving'||k=='investment'||n=='Tabungan'?'Tabungan & Investasi':k=='expense'&&HEALTH.ntype(n)=='want'?'Keinginan':'Kebutuhan'};
/* Gaya judul bagian tiap jenis. Warna tile ikon ikut kategori (cwarna di core.js). */
const AGK=[['Kebutuhan','background:var(--ag-need-bg);color:var(--ag-need-fg)'],['Keinginan','background:var(--ag-want-bg);color:var(--ag-want-fg)'],['Tabungan & Investasi','background:var(--ag-save-bg);color:var(--ag-save-fg)']];
/* Progress bar berisi persentase: teks gelap di jalur, teks kontras dipotong mengikuti isi agar selalu terbaca. */
const agBar=(q,o)=>{const v=q<1?Math.min(99,Math.round(q*100)):Math.round(q*100),w=Math.min(100,v),t='position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center';
  return `<div class="num mt-2 rounded-full bg-track text-micro font-semibold" role="img" aria-label="Terpakai ${v}%" style="position:relative;height:18px;overflow:hidden"><span class="text-ink" aria-hidden="true" style="${t}">${v}%</span><span aria-hidden="true" style="${t};color:${o?'#FFFFFF':'var(--seg-fg)'};background:${o?'rgb(var(--c-danger))':'var(--seg-bg)'};clip-path:inset(0 ${100-w}% 0 0 round 9999px)">${v}%</span></div>`};
function renderAg(){
  renderAgStat();
  const m=agm(),m2=new Date(m.getFullYear(),m.getMonth()+1,0),ex=effTx().filter(x=>x.t=='expense'&&x.d>=m&&x.d<=m2&&cnt(x)),sp={};ex.forEach(x=>sp[x.c]=(sp[x.c]||0)+x.a);
  const rows=CATS.expense.filter(c=>!CH.has('expense|'+c)||BG[bkey(m,c)]||sp[c]).map(c=>({c,b:BG[bkey(m,c)]||0,s:sp[c]||0})),tb=rows.reduce((s,r)=>s+r.b,0),ts=rows.filter(r=>r.b).reduce((s,r)=>s+r.s,0),extra=rows.filter(r=>!r.b).reduce((s,r)=>s+r.s,0);
  const over=tb&&ts>tb,pc=tb?Math.round(ts/tb*100):0;
  $('#amonth').textContent=dl(m,{month:'long',year:'numeric'});$('#anext').disabled=AG.off>=1;
  $('#alabel').textContent=over?'Melebihi anggaran':'Sisa anggaran';$('#asisa').textContent=tb?mrp(Math.abs(tb-ts)):mrp(0);
  $('#abar').style.width=Math.min(100,pc)+'%';
  $('#atext').textContent=tb?(S.hide?`Terpakai ${pc}% dari anggaran bulan ini.`:`Terpakai ${rp(ts)} dari ${rp(tb)} (${pc}%)`):'Belum ada anggaran bulan ini. Ketuk kategori untuk mengatur.';
  $('#aused').textContent=mrp(ts);requestAnimationFrame(fitAll);
  const agRow=r=>{const o=r.b&&r.s>r.b,bd=agBadge(r.b?r.s/r.b:0);
    return `<li class="border-b border-line last:border-0"><button data-bc="${esc(r.c)}" class="flex w-full items-center gap-3 rounded-xl py-3 text-left hover:bg-chip/60"><span class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-tile text-ink" style="background:${cwarna(r.c)}59">${ic(CI[r.c]||'wallet',18)}</span><div class="min-w-0 flex-1"><div class="flex items-baseline justify-between gap-3"><p class="min-w-0 truncate text-body font-medium">${esc(r.c)}</p>${r.b?'':'<span class="shrink-0 whitespace-nowrap text-caption text-muted">Belum diatur</span>'}</div>${bd?`<div class="flex" style="margin-top:4px">${bd}</div>`:''}${r.b?`${agBar(r.s/r.b,o)}<div class="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-caption"><span class="num whitespace-nowrap text-muted">${S.hide?MASK:`${rp(r.s)} dari ${rp(r.b)}`}</span><span class="num whitespace-nowrap ${o?'font-semibold text-danger':'text-muted'}">${S.hide?'':o?'Melebihi '+rp(r.s-r.b):'Sisa '+rp(r.b-r.s)}</span></div>`:`<p class="mt-1 text-micro text-muted">${r.s?(S.hide?'Terpakai tanpa anggaran':'Terpakai '+rp(r.s)+' tanpa anggaran'):'Ketuk untuk mengatur anggaran'}</p>`}</div></button></li>`};
  $('#alist').innerHTML=AGK.map(([n,hs])=>{const g=rows.filter(r=>needLabel(r.c)==n);if(!g.length)return '';
    const gb=g.reduce((a,r)=>a+r.b,0),gsp=g.reduce((a,r)=>a+r.s,0),gu=g.filter(r=>r.b).reduce((a,r)=>a+r.s,0);
    return `<li style="padding-top:16px"><div style="${hs};border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 12px"><h3 class="text-body font-semibold">${n}</h3><p class="num whitespace-nowrap text-caption">${S.hide?MASK:(gb?rp(gu)+' dari '+rp(gb):gsp?'Terpakai '+rp(gsp):'Belum diatur')}</p></div><ul>${g.map(agRow).join('')}</ul></li>`}).join('');
  $('#anote').textContent=S.wallets.some(w=>w.sh===false)?'Wallet yang tidak ditampilkan di Total saldo tidak dihitung di anggaran.':'';
  $('#aextra').textContent=extra&&tb?(S.hide?'Ada pengeluaran tanpa anggaran.':`Pengeluaran tanpa anggaran: ${rp(extra)}`):'';
  HEALTH.renderCard(effTx().filter(cnt),$('#ag-health'),m);
}
function editBudget(c,btn){
  const m=agm(),m2=new Date(m.getFullYear(),m.getMonth()+1,0,23,59,59),k=bkey(m,c),cur=BG[k]||0;
  const inc=effTx().filter(x=>x.t=='income'&&!x.g&&x.d>=m&&x.d<=m2&&cnt(x)).reduce((s,x)=>s+x.a,0);
  const otherBud=CATS.expense.reduce((s,cat)=>cat===c?s:s+(BG[bkey(m,cat)]||0),0);
  const avail=Math.max(0,inc-otherBud);
  const updateHint=v=>{
    const box=$('#gf-a-hint');if(!box)return;
    const val=Math.max(0,v.a||0),tot=otherBud+val,left=inc-tot;
    if(!inc){
      box.innerHTML=`<div class="rounded-xl bg-chip px-3.5 py-3 text-caption text-muted"><p class="font-medium text-ink">Belum ada pemasukan tercatat di bulan ini</p><p class="mt-0.5 num">${S.hide?'Total anggaran akan diperbarui.':`Total anggaran bulan ini menjadi ${rp(tot)}.`}</p></div>`;
      return;
    }
    const pct=Math.round(tot/inc*100),over=left<0,exact=left===0;
    const tone=over?'bg-danger-soft text-danger':exact?'bg-accent-tint text-success':'bg-chip text-ink';
    const barColor=over?'rgb(var(--c-danger))':exact?'rgb(var(--c-success))':'var(--seg-bg)';
    const title=over?'Melebihi pemasukan':exact?'Pas teralokasi':'Belum dianggarkan';
    const valTxt=S.hide?MASK:(over?rp(-left):exact?rp(0):rp(left));
    const fillBtn=!over&&!S.hide&&avail>0&&val!==avail?`<button type="button" data-agfill="${avail}" class="shrink-0 rounded-full bg-surface px-2.5 py-1 text-micro font-semibold text-ink shadow-sm hover:brightness-95">Isi sisa</button>`:'';
    box.innerHTML=`<div class="rounded-xl px-3.5 py-3 ${tone}">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-micro font-medium opacity-80">${title}</p>
          <p class="num text-body font-semibold">${valTxt}</p>
        </div>
        ${fillBtn}
      </div>
      <div class="mt-2 h-1.5 rounded-full bg-track/80"><div class="h-full rounded-full transition-[width] duration-150" style="width:${Math.min(100,pct)}%;background:${barColor}"></div></div>
      <p class="num mt-1.5 text-micro opacity-80">${S.hide?`${pct}% dari pemasukan sudah dianggarkan`:`Total anggaran ${rp(tot)} dari pemasukan ${rp(inc)} (${pct}%)`}</p>
    </div>`;
  };
  openG({title:'Anggaran '+c,sub:dl(m,{month:'long',year:'numeric'}),fields:[{k:'a',l:'Anggaran bulan ini',t:'money',v:cur,hint:true}],ok:'Simpan anggaran',del:cur?'Hapus anggaran':null,
    onInput:updateHint,
    save:v=>{if(v.a<=0)return 'Isi nominal lebih dari 0.';BG[k]=v.a;API.budget(m,c,v.a);renderAg();toast('Anggaran disimpan')},remove:()=>{delete BG[k];API.budget(m,c,0);renderAg();toast('Anggaran dihapus')}},btn);
}
function copyBudget(){
  const m=agm(),pm=new Date(m.getFullYear(),m.getMonth()-1,1);let n=0;
  CATS.expense.forEach(c=>{const v=BG[bkey(pm,c)];if(v&&!BG[bkey(m,c)]){BG[bkey(m,c)]=v;API.budget(m,c,v);n++}});
  renderAg();toast(n?`${n} anggaran disalin dari bulan lalu`:'Tidak ada anggaran baru untuk disalin');
}
document.addEventListener('click',e=>{
  const f=e.target.closest('[data-agfill]');
  if(!f)return;
  const inp=$('#gf-a');if(!inp)return;
  const amt=+f.dataset.agfill||0;
  inp.value=amt?amt.toLocaleString('id-ID'):'';
  inp.dispatchEvent(new Event('input',{bubbles:true}));
  inp.focus();
});
document.addEventListener('change',e=>{if(e.target.id=='ascat'){AG.cat=e.target.value;AG._ak=null;renderAgStat()}});
