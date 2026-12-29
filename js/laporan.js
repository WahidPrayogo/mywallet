/* Unduh laporan PDF (bulanan/tahunan) dari halaman Statistik. Dimuat setelah statistik.js. */
(()=>{
const LIBS=['https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.8/dist/jspdf.plugin.autotable.min.js'];
const R={type:'month',d:null,w:'in'};
const INK=[26,38,46],CHIP=[242,242,238];
const n=v=>(v<0?'-':'')+Math.abs(Math.round(v)).toLocaleString('id-ID');
// Font bawaan PDF hanya mendukung karakter Latin, jadi emoji dibuang.
const txt=s=>String(s??'').replace(/\u2212/g,'-').replace(/[^\x20-\xFF\u2013\u2014\u2019]/g,'').replace(/ {2,}/g,' ').trim();
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Gagal memuat pembuat PDF, cek koneksi.'))};document.head.appendChild(s)});
const lib=async()=>{if(!window.jspdf)await load(LIBS[0]);if(!window.jspdf.jsPDF.API.autoTable)await load(LIBS[1]);return window.jspdf.jsPDF};

const range=()=>{
  const y=R.d.getFullYear(),m=R.d.getMonth();
  return R.type=='year'?[new Date(y,0,1),new Date(y,11,31,23,59,59)]:[new Date(y,m,1),new Date(y,m+1,0,23,59,59)];
};
const label=()=>R.type=='year'?'Tahun '+R.d.getFullYear():dl(R.d,{month:'long',year:'numeric'});
const wallets=()=>S.wallets.filter(w=>R.w=='all'?true:R.w=='in'?w.sh!==false:R.w=='out'?w.sh===false:w.id==R.w);
// Pengaruh satu transaksi pada satu wallet
const eff=(x,id)=>x.t=='income'?(x.w==id?x.a:0):(x.w==id?-x.a:0)+(x.t=='transfer'&&x.tw==id?x.a:0);

function collect(){
  const [a,b]=range(),ws=wallets(),ids=new Set(ws.map(w=>w.id));
  // S.tx urut terbaru dulu, jadi dibalik agar mutasi urut dari yang terlama
  const tx=effTx().reverse().sort((p,q)=>p.d-q.d);
  const per=ws.map(w=>{
    let open=w.ib;const rows=[];
    tx.forEach(x=>{const v=eff(x,w.id);if(!v)return;if(x.d<a)open+=v;else if(x.d<=b)rows.push({x,v})});
    return{w,open,rows,end:rows.reduce((s,r)=>s+r.v,open)};
  }).filter(p=>p.open||p.rows.length||p.end);
  const mine=tx.filter(x=>x.d>=a&&x.d<=b&&ids.has(x.w));
  const sum=t=>mine.filter(x=>x.t==t).reduce((s,x)=>s+x.a,0);
  const open=per.reduce((s,p)=>s+p.open,0),end=per.reduce((s,p)=>s+p.end,0),inc=sum('income'),out=sum('expense');
  const cat={};mine.filter(x=>x.t=='expense').forEach(x=>cat[x.c]=(cat[x.c]||0)+x.a);
  // trf: selisih transfer dengan wallet di luar pilihan
  return{a,b,ids,per,tx,open,end,inc,out,trf:Math.round(end-open-inc+out),cat:Object.entries(cat).sort((p,q)=>q[1]-p[1])};
}

function build(JsPDF){
  const c=collect(),doc=new JsPDF({unit:'mm',format:'a4'});
  const name=id=>txt((S.wallets.find(w=>w.id==id)||{}).n);
  const scope={in:'MyWallet',out:'Additional Wallet',all:'Semua wallet'}[R.w]||name(R.w);
  const running=range()[1]>today;
  doc.setFillColor(...INK).roundedRect(14,14,182,38,4,4,'F');
  doc.setTextColor(255).setFont('helvetica','bold').setFontSize(16).text('Laporan Keuangan',20,24);
  doc.setFont('helvetica','normal').setFontSize(9).setTextColor(169,182,190)
     .text(`${label()}${running?' (sementara)':''} · ${scope} · dalam Rupiah`,20,30);
  const kpi=[['Saldo awal',c.open],['Pemasukan',c.inc],['Pengeluaran',c.out],...(c.trf?[['Transfer bersih',c.trf]]:[]),['Saldo akhir',c.end]];
  const cw=170/kpi.length;
  kpi.forEach(([l,v],i)=>{const x=20+i*cw;
    doc.setFontSize(8).setTextColor(169,182,190).text(l,x,40);
    doc.setFontSize(11).setFont('helvetica','bold').setTextColor(...(l=='Saldo akhir'?[216,241,121]:[255,255,255])).text(n(v),x,46);
    doc.setFont('helvetica','normal');
  });
  let y=62;
  const table=(title,head,body,left=1)=>{
    if(y>255){doc.addPage();y=18}
    doc.setFont('helvetica','bold').setFontSize(11).setTextColor(...INK).text(title,14,y);
    doc.autoTable({startY:y+3,head:[head],body,theme:'plain',margin:{left:14,right:14,top:14,bottom:18},
      styles:{fontSize:8.5,cellPadding:1.8,textColor:INK,lineColor:[234,234,231],lineWidth:{bottom:.2}},
      headStyles:{fillColor:CHIP,fontStyle:'bold'},
      didParseCell:d=>{if(d.column.index>=left)d.cell.styles.halign='right'}});
    y=doc.lastAutoTable.finalY+10;
  };

  if(R.type=='month'){
    c.per.forEach(p=>{
      let bal=p.open;
      const body=[[dl(c.a,{day:'2-digit',month:'2-digit'}),'Saldo awal','','',n(bal)]];
      p.rows.forEach(({x,v})=>{bal+=v;
        const ket=x.t=='transfer'?(x.w==p.w.id?'Transfer ke '+name(x.tw):'Transfer dari '+name(x.w)):txt(x.i?`${x.i} (${x.c})`:x.c);
        body.push([dl(x.d,{day:'2-digit',month:'2-digit'}),ket,v>0?n(v):'',v<0?n(-v):'',n(bal)]);
      });
      table('Mutasi · '+txt(p.w.n),['Tgl','Keterangan','Masuk','Keluar','Saldo'],body,2);
    });
  }else{
    const last=running?today.getMonth():11,rows=[];
    let bal=c.open;
    for(let m=0;m<=last;m++){
      let i=0,o=0,d=0;
      c.tx.filter(x=>x.d>=c.a&&x.d<=c.b&&x.d.getMonth()==m).forEach(x=>{
        c.ids.forEach(id=>d+=eff(x,id));
        if(c.ids.has(x.w)){if(x.t=='income')i+=x.a;else if(x.t=='expense')o+=x.a}
      });
      bal+=d;rows.push([MON[m],n(i),n(o),n(i-o),Math.round(d-i+o),n(bal)]);
    }
    // kolom Transfer hanya tampil kalau ada, supaya angka tiap baris tetap cocok
    const trf=rows.some(x=>x[4]);
    table('Rekap per bulan',['Bulan','Pemasukan','Pengeluaran','Selisih',...(trf?['Transfer']:[]),'Saldo akhir'],rows.map(x=>[...x.slice(0,4),...(trf?[n(x[4])]:[]),x[5]]));
  }

  if(c.cat.length){
    // Anggaran hanya dibandingkan untuk MyWallet, sama dengan aturan halaman Anggaran
    const bud=R.w=='in';
    const budget=k=>{let s=0;for(let m=new Date(c.a);m<=c.b;m.setMonth(m.getMonth()+1))s+=BG[bkey(m,k)]||0;return s};
    let list=c.cat;
    if(R.type=='year'&&list.length>8)list=[...list.slice(0,8),['Kategori lain',list.slice(8).reduce((s,x)=>s+x[1],0)]];
    const col=bud&&R.type=='month';
    table(R.type=='year'?'Kategori terbesar':'Pengeluaran per kategori',
      ['Kategori',...(col?['Anggaran']:[]),'Terpakai','Porsi'],
      list.map(([k,v])=>[txt(k),...(col?[budget(k)?n(budget(k)):'–']:[]),n(v),Math.round(v/c.out*100)+'%']));
  }

  const pages=doc.getNumberOfPages();
  for(let i=1;i<=pages;i++){
    doc.setPage(i).setFont('helvetica','normal').setFontSize(8).setTextColor(95,106,113);
    doc.text('Dibuat '+dl(today,{day:'numeric',month:'long',year:'numeric'}),14,289);
    doc.text(`Halaman ${i} dari ${pages}`,196,289,{align:'right'});
  }
  doc.save(`laporan-${R.type=='year'?R.d.getFullYear():ymd2(R.d).slice(0,7)}.pdf`);
}

const rupiah=v=>'Rp '+n(v);
const one=()=>!['in','out','all'].includes(R.w);
const COL=['#D8F179','#B2BAC5','#D6BF9D','#C6CDAE','#fff'];
function listWallets(){
  const row=(w,i)=>`<button type="button" data-lw="${esc(w.id)}" aria-pressed="${w.id==R.w}"><span class="av" style="background:${COL[i%COL.length]}">${esc(Array.from(w.n)[0]||'?')}</span><span class="min-w-0 flex-1 truncate">${esc(w.n)}${w.ar?' (arsip)':''}</span>${w.id==R.w?'<span aria-hidden="true">✓</span>':''}</button>`;
  const group=(title,f)=>{const a=S.wallets.filter(f);return a.length?`<p>${title}</p>`+a.map(row).join(''):''};
  $('#lp-list').innerHTML=group('MyWallet',w=>w.sh!==false)+group('Additional Wallet',w=>w.sh===false);
}
const openList=o=>{$('#lp-list').classList.toggle('hidden',!o);$('#lp-pick').setAttribute('aria-expanded',o);if(o){listWallets();$('#lp-list').scrollIntoView({block:'nearest'})}};
function draw(){
  document.querySelectorAll('[data-lt]').forEach(x=>x.setAttribute('aria-selected',x.dataset.lt==R.type));
  $('#lp-label').textContent=label();
  $('#lp-next').disabled=range()[1]>=today;
  const c=collect(),count=effTx().filter(x=>x.d>=c.a&&x.d<=c.b&&(c.ids.has(x.w)||c.ids.has(x.tw))).length;
  $('#lp-in').textContent=rupiah(c.inc);$('#lp-out').textContent=rupiah(c.out);
  requestAnimationFrame(fitAll);
  $('#lp-info').textContent=count?`${count} transaksi dari ${c.per.length} wallet`:'Belum ada transaksi di periode ini';
  document.querySelectorAll('.lp-scope [data-lw]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lw==R.w));
  const w=one()&&S.wallets.find(x=>x.id==R.w);
  $('#lp-picked').textContent=w?w.n:'Atau pilih satu wallet';
  $('#lp-pick').classList.toggle('on',!!w);
}
function toggle(open){
  $('#lp').classList.toggle('hidden',!open);
  document.body.style.overflow=open?'hidden':'';
  if(!open)return;
  // isi awal mengikuti pilihan di halaman Statistik
  R.type=ST.g=='year'?'year':'month';
  const s=period(ST.g,ST.off)[0];R.d=new Date(s.getFullYear(),s.getMonth(),1);
  R.w=ST.w;openList(false);
  draw();$('#lp-close').focus();
}
const step=k=>{R.d=R.type=='year'?new Date(R.d.getFullYear()+k,R.d.getMonth(),1):new Date(R.d.getFullYear(),R.d.getMonth()+k,1);if(R.d>today)R.d=new Date(today.getFullYear(),today.getMonth(),1);draw()};

document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-lt]');
  const w=e.target.closest('[data-lw]');
  if(t){R.type=t.dataset.lt;draw()}
  else if(w){R.w=w.dataset.lw;openList(false);draw()}
  else if(e.target.closest('#lp-pick'))openList($('#lp-list').classList.contains('hidden'));
  else if(e.target.closest('#lp-open'))toggle(true);
  else if(e.target.closest('#lp-close')||e.target.id=='lp-scrim'){toggle(false);$('#lp-open').focus()}
  else if(e.target.closest('#lp-prev'))step(-1);
  else if(e.target.closest('#lp-next'))step(1);
  else if(e.target.closest('#lp-go')){
    const b=$('#lp-go'),l=$('#lp-gotext');b.disabled=true;l.textContent='Membuat PDF...';
    try{build(await lib());toggle(false);toast('Laporan diunduh')}
    catch(err){console.error(err);toast(err.message||'Gagal membuat laporan')}
    b.disabled=false;l.textContent='Unduh PDF';
  }
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#lp').classList.contains('hidden'))toggle(false)});
window.addEventListener('hashchange',()=>{if(!$('#lp').classList.contains('hidden'))toggle(false)});
})();
