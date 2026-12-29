/* View Semua transaksi (#v-tx): filter, pencarian, daftar per tanggal. */
const R={g:'month',off:0,from:null,to:null,type:'all',w:'in',c:null,q:''};
const ymd=d=>d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
const tlab=(g,a,b)=>{const f=(d,y)=>dl(d,{day:'numeric',month:'short',...(y?{year:'numeric'}:{})});return g=='month'?dl(a,{month:'long',year:'numeric'}):g=='year'?String(a.getFullYear()):a&&b?`${f(a)} \u2013 ${f(b,1)}`:a?`Sejak ${f(a,1)}`:b?`Sampai ${f(b,1)}`:'Semua tanggal'};
const range=()=>R.g=='custom'?[R.from,R.to]:period(R.g,R.off);
const dayHead=d=>{const n=Math.round((today-d)/864e5);return n==0?'Hari ini':n==1?'Kemarin':n==-1?'Besok':d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short',...(d.getFullYear()==today.getFullYear()?{}:{year:'numeric'})})};
/* Warna & nama pendek kategori menggunakan helper bersama di core.js. */
/* Porsi pengeluaran per kategori dalam satu hari: 3 terbesar + Lainnya. */
const dayBar=l=>{const m=new Map();l.filter(x=>x.t=='expense').forEach(x=>m.set(x.c,(m.get(x.c)||0)+x.a));if(m.size<2)return '';
  const all=[...m].sort((x,y)=>y[1]-x[1]),tot=all.reduce((s,p)=>s+p[1],0),wr=cwarnaUnik(all.slice(0,3).map(p=>p[0])),top=all.slice(0,3).map(([c,a],i)=>[cpendek(c),a,wr[i]]),rest=all.slice(3).reduce((s,p)=>s+p[1],0);
  if(rest)top.push(['Lainnya',rest,'#293A42']);
  return `<div class="mt-3" style="display:flex;gap:4px;height:8px" aria-hidden="true">${top.map(([,a,w])=>`<span style="flex:${a} 1 0;min-width:4px;border-radius:3px;background:${w}"></span>`).join('')}</div><p class="mt-2 text-micro text-muted" style="display:flex;flex-wrap:wrap;column-gap:12px">${top.map(([n,a,w])=>`<span><i style="display:inline-block;width:8px;height:8px;border-radius:99px;margin-right:4px;background:${w}"></i>${esc(n)} ${a/tot<.01?'<1':Math.round(a/tot*100)}%</span>`).join('')}</p>`};
const sgn=n=>(n<0?'−':'+')+rp(n);
const rowHtml=x=>{const w=S.wallets.find(w=>w.id==x.w),wn=esc(w?w.n:'?'),fut=isFuture(x),sub=x.t=='transfer'?wn+' → '+esc((S.wallets.find(v=>v.id==x.tw)||{n:'?'}).n):esc(cpendek(x.c))+' · '+wn;return `<li class="border-b border-line last:border-0"><a href="#detail-${x.id}" class="flex items-center gap-3 rounded-xl py-3 hover:bg-chip/60${(S.flash||[]).includes(x.id)?' flash':''}"><span class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-tile ${x.t=='transfer'?'bg-chip text-muted-soft':'text-ink'}${fut?' opacity-65':''}"${x.t=='transfer'?'':` style="background:${cwarna(x.c)}59"`}>${ic(CI[x.c]||'wallet',18)}</span><div class="min-w-0 flex-1"><p class="truncate text-body font-medium${fut?' text-muted':''}">${esc(x.i||x.c)}</p><p class="flex min-w-0 items-center gap-1.5 text-micro text-muted"><span class="truncate">${sub}</span>${fut?'<span class="inline-flex h-4 shrink-0 items-center rounded-full bg-info-soft px-1.5 text-[10px] font-semibold text-info">Terjadwal</span>':''}</p></div><p class="num shrink-0 whitespace-nowrap text-body font-medium ${fut?'text-muted':'text-ink'}"${fut?' title="Belum masuk perhitungan sampai tanggalnya tiba"':''}>${S.hide?MASK:(x.t=='transfer'?'':x.t=='income'?'+':'−')+rp(x.a)}</p></a></li>`};
function renderTx(){
  $('#tg').value=R.g;
  const [a,b]=range(),bad=a&&b&&a>b;
  if(!['in','out','all'].includes(R.w)&&!S.wallets.some(x=>x.id==R.w))R.w='in';
  {const tc=$('#tcat');tc.classList.toggle('hidden',!R.c);tc.innerHTML=R.c?`<h2 class="text-title">Kategori</h2><button type="button" data-tcx class="mt-3 inline-flex h-11 max-w-full items-center gap-2 rounded-full bg-ink px-4 text-body text-white"><span class="truncate">${esc(R.c)}</span><svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg><span class="sr-only">Hapus filter kategori</span></button><div class="mt-5 border-t border-line"></div>`:''}
  $('#tfws').innerHTML=[['in','MyWallet'],['out','Additional Wallet'],['all','Semua wallet'],...S.wallets.map(w=>[w.id,w.n+(w.ar?' (arsip)':'')])].map(([k,l])=>`<option value="${k}"${R.w==k?' selected':''}>${esc(l)}</option>`).join('');
  $('#tlabel').textContent=bad?'Rentang tidak valid':tlab(R.g,a,b);$('#tprev').disabled=R.g=='custom';$('#tnext').disabled=R.g=='custom'||R.off>=0;
  $('#dfrom').value=ymd(a);$('#dto').value=ymd(b);
  $('#derr').textContent=bad?'Tanggal awal harus sebelum tanggal akhir.':'';
  let rows=bad?[]:S.tx.filter(x=>(!a||x.d>=a)&&(!b||x.d<=b)&&wm(x)&&(!R.c||x.c==R.c)&&qm(x));
  const effRows=rows.filter(isEff),futCnt=rows.length-effRows.length;
  const sum=t=>effRows.filter(x=>x.t==t).reduce((s,x)=>s+x.a,0),inc=sum('income'),out=sum('expense');
  $('#rin').textContent=mrp(inc);$('#rout').textContent=mrp(out);requestAnimationFrame(fitAll);
  $('#rnet').textContent=`Selisih ${S.hide?MASK:sgn(inc-out)} dari ${effRows.filter(x=>x.t!='transfer').length} transaksi${futCnt?` · ${futCnt} terjadwal belum dihitung`:''}${R.w=='in'?'':R.w=='all'?' · Semua wallet':R.w=='out'?' · Additional Wallet':' · '+((S.wallets.find(x=>x.id==R.w)||{}).n||'')}${R.c?' · '+R.c:''}${R.q.trim()?' · \u201c'+R.q.trim()+'\u201d':''}`;
  {const n=(R.type!='all')+(R.w!='in')+(R.g=='custom')+(!!R.c),b=$('#tfbadge');b.textContent=n;b.classList.toggle('hidden',!n);b.classList.toggle('grid',!!n)}
  renderFilterChips(a,b);
  $('#tqx').classList.toggle('hidden',!R.q);$('#tqx').classList.toggle('grid',!!R.q);
  if(R.type!='all')rows=rows.filter(x=>x.t==R.type);
  rows.sort((x,y)=>y.d-x.d);
  const g=new Map();rows.forEach(x=>{const k=+x.d;if(!g.has(k))g.set(k,[]);g.get(k).push(x)});
  $('#tlist').innerHTML=rows.length?[...g].map(([k,l])=>{const dt=new Date(k),fut=isFuture({d:dt});return `<section class="card"><div class="flex items-baseline justify-between gap-3"><h3 class="flex min-w-0 items-center gap-2 text-body font-semibold"><span class="truncate">${dayHead(dt)}</span>${fut?'<span class="inline-flex h-5 shrink-0 items-center rounded-full bg-info-soft px-2 text-[10px] font-semibold text-info">Terjadwal</span>':''}</h3><p class="num shrink-0 whitespace-nowrap text-caption text-muted">${fut?'Belum dihitung':l.some(x=>x.t!='transfer')?(S.hide?MASK:sgn(l.reduce((s,x)=>s+(x.t=='income'?x.a:x.t=='expense'?-x.a:0),0))):''}</p></div>${fut?'':dayBar(l)}<ul class="mt-1">${l.map(rowHtml).join('')}</ul></section>`}).join(''):`<div class="card py-10 text-center"><p class="text-body font-medium">Tidak ada transaksi</p><p class="mt-1 text-caption text-muted">${R.q.trim()?'Tidak ada yang cocok dengan pencarian. Coba kata lain.':'Ubah rentang tanggal atau jenis transaksi.'}</p></div>`;
}
function renderFilterChips(a,b){
  const el=$('#tfchips');if(!el)return;
  const chips=[];
  const TL={expense:'Pengeluaran',income:'Pemasukan',transfer:'Transfer'};
  const xSvg='<svg class="h-3.5 w-3.5 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  if(R.q.trim())chips.push(['q','Cari: \u201c'+R.q.trim()+'\u201d']);
  if(R.c)chips.push(['c','Kategori: '+R.c]);
  if(R.w!='in'){const wl=R.w=='all'?'Semua wallet':R.w=='out'?'Additional Wallet':((S.wallets.find(w=>w.id==R.w)||{}).n||'Wallet');chips.push(['w',wl])}
  if(R.type!='all')chips.push(['type',TL[R.type]||R.type]);
  if(R.g=='custom')chips.push(['date',tlab('custom',a,b)]);
  el.classList.toggle('hidden',!chips.length);
  el.innerHTML=chips.map(([k,l])=>`<button type="button" class="tfchip" data-fclr="${k}" aria-label="Hapus filter ${esc(l)}"><span class="truncate">${esc(l)}</span>${xSvg}</button>`).join('')+(chips.length?'<button type="button" class="tfchip-reset" data-fclr="all">Reset semua</button>':'');
}
function resetAllFilters(){
  R.w='in';R.type='all';R.g='month';R.off=0;R.from=R.to=null;R.c=null;R.q='';$('#tq').value='';
  document.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.rt=='all'));
  renderTx();
}
document.addEventListener('click',e=>{const fc=e.target.closest('[data-fclr]');if(fc){const k=fc.dataset.fclr;if(k=='all'){resetAllFilters();return}if(k=='q'){R.q='';$('#tq').value=''}else if(k=='c')R.c=null;else if(k=='w')R.w='in';else if(k=='type'){R.type='all';document.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.rt=='all'))}else if(k=='date'){R.g='month';R.off=0;R.from=R.to=null}renderTx();return}const agt=e.target.closest('[data-agt]');if(agt){AG.tab=agt.dataset.agt;renderAg();return}const ct=e.target.closest('[data-cat]');if(ct){R.c=ct.dataset.cat;R.type='expense';R.g=ST.g;R.off=ST.off;R.w=ST.w;location.hash='transaksi';return}if(e.target.closest('[data-tcx]')){R.c=null;renderTx();return}const tw=e.target.closest('[data-tw]');if(tw){R.w=tw.dataset.tw;renderTx();return}if(e.target.closest('#tprev')&&R.g!='custom'){R.off--;renderTx();return}if(e.target.closest('#tnext')&&R.g!='custom'&&R.off<0){R.off++;renderTx();return}const t=e.target.closest('[data-rt]');if(t){R.type=t.dataset.rt;document.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-selected',b===t));renderTx()}});
{let qt;$('#tq').addEventListener('input',e=>{R.q=e.target.value;clearTimeout(qt);qt=setTimeout(renderTx,120);$('#tqx').classList.toggle('hidden',!R.q);$('#tqx').classList.toggle('grid',!!R.q)});
$('#tq').addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}});
$('#tqx').addEventListener('click',()=>{R.q='';$('#tq').value='';renderTx();$('#tq').focus()});
document.addEventListener('keydown',e=>{if(e.key=='/'&&!/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||''))&&!$('#v-tx').classList.contains('hidden')&&!document.querySelector('#sheet:not(.hidden),#wsheet:not(.hidden),#gsheet:not(.hidden),#psheet:not(.hidden)')){e.preventDefault();$('#tq').focus()}})}
$('#tg').addEventListener('change',e=>{R.g=e.target.value;R.off=0;renderTx()});
['#dfrom','#dto'].forEach(s=>$(s).addEventListener('change',()=>{const f=$('#dfrom').value,t=$('#dto').value;R.g='custom';R.from=f?new Date(f+'T00:00:00'):null;R.to=t?new Date(t+'T00:00:00'):null;renderTx()}));
{const sh=$('#fsheet'),ob=$('#tfopen');
const close=()=>{if(sh.classList.contains('hidden'))return;sh.classList.add('hidden');document.body.classList.remove('overflow-hidden');ob.focus()};
ob.addEventListener('click',()=>{sh.classList.remove('hidden');document.body.classList.add('overflow-hidden');sh.querySelector('#tfreset').focus()});
sh.querySelectorAll('[data-fclose]').forEach(b=>b.addEventListener('click',close));
document.addEventListener('keydown',e=>{if(e.key=='Escape')close()});
$('#tfreset').addEventListener('click',()=>{R.w='in';R.type='all';R.g='month';R.off=0;R.from=R.to=null;document.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.rt=='all'));renderTx()});
window.addEventListener('hashchange',()=>{sh.classList.add('hidden');document.body.classList.remove('overflow-hidden')})}

/* Dropdown periode untuk #tg (Transaksi) dan #sg (Statistik). */
function periodMenu(sel){
  /* Gaya .pm-* berada di css/app.css. */
  const row=sel.parentElement,[prev,label,next]=row.children,nav=document.createElement('div'),wrap=document.createElement('div');
  nav.className='pm-nav';row.insertBefore(nav,prev);nav.append(prev,label,next);
  const INFO={week:['Mingguan','Minggu ini','<path d="M8 15h8"/>'],month:['Bulanan','Bulan ini','<path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'],year:['Tahunan','Tahun ini','<path d="m9 16 2 2 4-4"/>']};
  const svg=(p,z)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  wrap.className='pm';
  wrap.innerHTML=`<button type="button" class="pm-btn on-ink" aria-haspopup="menu" aria-expanded="false"><span></span>${svg('<path d="m6 9 6 6 6-6"/>',16)}</button><div class="pm-menu" role="menu" aria-label="Jenis periode">${Object.entries(INFO).map(([k,[name,now,p]],i)=>`<button type="button" role="menuitemradio" class="pm-item" data-pm="${k}" style="--i:${i}"><span class="pm-ic">${svg('<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>'+p,20)}</span><span class="pm-txt"><b>${name}</b><small>${now} · ${tlab(k,...period(k,0))}</small></span><span class="pm-ok">${ic('check',14)}</span></button>`).join('')}</div>`;
  sel.after(wrap);sel.style.display='none';
  const btn=wrap.firstElementChild,items=[...wrap.querySelectorAll('[data-pm]')];
  const sync=()=>{const v=sel.value;btn.firstElementChild.textContent=INFO[v]?INFO[v][0]:'Kustom';items.forEach(x=>x.setAttribute('aria-checked',x.dataset.pm==v))};
  const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
  Object.defineProperty(sel,'value',{get(){return d.get.call(this)},set(v){d.set.call(this,v);sync()}});
  const open=on=>{wrap.classList.toggle('open',on);btn.setAttribute('aria-expanded',on);if(on)setTimeout(()=>(items.find(x=>x.getAttribute('aria-checked')=='true')||items[0]).focus(),30)};
  btn.addEventListener('click',()=>open(!wrap.classList.contains('open')));
  items.forEach(x=>x.addEventListener('click',()=>{open(false);btn.focus();if(sel.value!=x.dataset.pm){sel.value=x.dataset.pm;sel.dispatchEvent(new Event('change',{bubbles:true}))}}));
  wrap.addEventListener('keydown',e=>{
    if(e.key=='Escape'){open(false);btn.focus()}
    if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();const i=items.indexOf(document.activeElement);items[(i+(e.key=='ArrowDown'?1:-1)+items.length)%items.length].focus()}
  });
  document.addEventListener('click',e=>{if(!wrap.contains(e.target))open(false)});
  addEventListener('hashchange',()=>open(false));
  /* Label periode meluncur halus setiap berganti */
  let last=label.textContent;
  new MutationObserver(()=>{if(label.textContent==last)return;last=label.textContent;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)label.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})}).observe(label,{childList:true});
  sync();
}
periodMenu($('#tg'));
