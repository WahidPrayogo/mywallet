/* View Wallet (#v-wl), detail wallet (#v-wd), sheet wallet, dan sheet urutan wallet. */
const WT={cash:'Tunai',bank:'Bank',ewallet:'E-wallet',other:'Lainnya',investment:'Investasi'},WI={cash:'cash',bank:'bank',ewallet:'phone',other:'wallet',investment:'trending'};
let WID=null,WE=null,WTY='cash',wop=null;
$('#warch').addEventListener('click',()=>{const w=WE;if(!w)return;
  if(!w.ar&&act().length<=1){$('#werr').textContent='Minimal harus ada satu wallet aktif.';return}
  w.ar=!w.ar;API.wallet(w);renderHero();renderWallets();renderWD();renderStats();closeWS();toast(w.ar?'Wallet diarsipkan':'Wallet diaktifkan kembali')});
const ICONS=['wallet','cash','bank','phone','bag','case','home','utensils','coffee','car','plane','zap','wifi','droplet','heart','book','shirt','gift','music','gamepad','users','receipt','trending','target','star','wrench'];
const ICOL={wallet:'Dompet',cash:'Uang tunai',bank:'Bank',phone:'Ponsel',bag:'Belanja',case:'Pekerjaan',home:'Rumah',utensils:'Makan',coffee:'Kopi',car:'Kendaraan',plane:'Perjalanan',zap:'Listrik',wifi:'Internet',droplet:'Air',heart:'Kesehatan',book:'Pendidikan',shirt:'Pakaian',gift:'Hadiah',music:'Hiburan',gamepad:'Game',users:'Keluarga',receipt:'Tagihan',trending:'Investasi',target:'Target',star:'Favorit',wrench:'Perbaikan'};
const okI=i=>ICONS.includes(i)?i:undefined;
let WIC=null;
ICONS.push(...Object.keys(IKX));
const curWI=()=>WIC||WI[WTY];
function renderWP(){const ib=+($('#wbal').value.replace(/\D/g,'')||0),n=$('#wname').value.trim();
  $('#wp-ic').innerHTML=ic(curWI(),24);$('#wp-pick').innerHTML=ic(curWI(),26);
  $('#wp-name').textContent=(n||'Wallet baru')+' \u00b7 '+WT[WTY];$('#wp-bal').textContent=rp(WE?WE.b+ib-WE.ib:ib);requestAnimationFrame(fitAll)}
const renderWI=()=>{$('#wicons').innerHTML=ikRow(ikSaran($('#wname').value,curWI(),[WI[WTY],'wallet','piggy-bank','coins','credit-card']),curWI());renderWP()};
const setWI=n=>{WIC=n;renderWI()};
document.addEventListener('click',e=>{
  const q=e.target.closest('#wsheet [data-ikq]');if(q){setWI(q.dataset.ikq);return}
  const o=e.target.closest('#wsheet [data-ikopen]');if(o)ikOpen(curWI(),setWI,S.wallets.map(w=>w.ic||WI[w.ty]),'#wp-pick')});
$('#wname').addEventListener('input',renderWI);
$('#wbal').addEventListener('input',()=>setTimeout(renderWP));
function walletDeleteForm(w,btn){
  if(!w)return;
  if(S.wallets.length<=1){toast('Minimal harus ada satu wallet');return}
  if(!w.ar&&act().length<=1){toast('Aktifkan atau buat wallet lain dulu');return}
  const own=S.tx.filter(x=>x.w==w.id||x.tw==w.id),tr=own.filter(x=>x.t=='transfer').length,gl=own.filter(x=>x.g).length,n=own.length;
  openG({title:'Hapus wallet?',ok:n?`Ya, hapus wallet dan ${n} transaksi`:'Hapus wallet',fields:[],
    sub:n?`\u201c${w.n}\u201d punya ${n} transaksi${tr?` (${tr} transfer)`:''}. Semua transaksi itu ikut terhapus${tr?' dan saldo wallet lawan transfer menyesuaikan':''}${gl?`, termasuk ${gl} setoran target`:''}. Tidak bisa dibatalkan. Lebih aman: arsipkan wallet agar riwayatnya tetap utuh.`:`\u201c${w.n}\u201d belum punya transaksi. Tidak bisa dibatalkan.`,
    save:()=>{deleteWallet(w);toast('Wallet dihapus')}},btn);
}
function deleteWallet(w){
  S.tx.filter(x=>x.w==w.id||x.tw==w.id).forEach(x=>fx(x,-1));
  S.tx=S.tx.filter(x=>x.w!=w.id&&x.tw!=w.id);
  S.wallets.splice(S.wallets.indexOf(w),1);
  persist('walletDelete',w.id);
  renderHero();renderList();renderWallets();renderStats();renderAg();renderTg();
  if(location.hash.startsWith('#wallet-'))location.hash='wallet';
}
$('#wdel').addEventListener('click',()=>{const w=WE;closeWS();walletDeleteForm(w,null)});
let OL=[];
const upI='<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',dnI='<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
function renderOrder(f){$('#o-list').innerHTML=OL.map((id,i)=>{const w=S.wallets.find(x=>x.id==id);return `<li class="flex items-center gap-3 border-b border-line px-2 py-2 last:border-0"><span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink" style="background:${WTINT[w.ty]||WTINT.other}">${ic(w.ic||WI[w.ty],22)}</span><span class="min-w-0 flex-1"><span class="block truncate text-body font-medium"><span class="num mr-1 text-muted">${i+1}.</span>${esc(w.n)}</span><span class="block truncate text-caption text-muted">${w.sh===false?'Additional Wallet':'MyWallet'}</span></span><button type="button" data-om="${i}" data-dir="-1" aria-label="Naikkan ${esc(w.n)}" class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-chip text-ink disabled:opacity-30" ${i==0?'disabled':''}>${upI}</button><button type="button" data-om="${i}" data-dir="1" aria-label="Turunkan ${esc(w.n)}" class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-chip text-ink disabled:opacity-30" ${i==OL.length-1?'disabled':''}>${dnI}</button></li>`}).join('');
  if(f){const b=document.querySelector(`#o-list [data-om="${f[0]}"][data-dir="${f[1]}"]`)||document.querySelector(`#o-list [data-om="${f[0]}"]:not(:disabled)`);if(b)b.focus()}}
function openOrder(){OL=stripWallets().map(w=>w.id);renderOrder();$('#osheet').classList.remove('hidden')}
function closeO(){$('#osheet').classList.add('hidden');const b=$('#word');if(b)b.focus()}
document.addEventListener('click',e=>{
  if(e.target.closest('#word')){openOrder();return}
  if(e.target.closest('[data-oclose]')){closeO();return}
  const m=e.target.closest('#o-list [data-om]');if(m){const i=+m.dataset.om,d=+m.dataset.dir,j=i+d;if(j<0||j>=OL.length)return;[OL[i],OL[j]]=[OL[j],OL[i]];renderOrder([j,d]);return}
  if(e.target.closest('#o-save')){const ws=OL.map((id,i)=>{const w=S.wallets.find(x=>x.id==id);w.so=100+i;return w});API.order(ws);renderHero();closeO();toast('Urutan wallet disimpan');return}
  if(e.target.closest('#o-reset')){const ws=S.wallets.filter(w=>!w.ar&&w.so>=100);ws.forEach(w=>{w.so=0});if(ws.length)API.order(ws);renderHero();closeO();toast('Urutan kembali otomatis')}});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#osheet').classList.contains('hidden')&&!PK)closeO()});
const WORDER=['cash','bank','ewallet','investment','other'],WCOL={cash:'#D8F179',bank:'#8E85C6',ewallet:'#B2BAC5',investment:'#D6BF9D',other:'#C6CDAE'};
let WF='all',WTAB='my',WDD=false;
/* warna latar ikon per tipe wallet */
const WTINT={cash:'#E8F6B5',bank:'#DCD8F2',ewallet:'#F0E4CF',investment:'#DDE3CC',other:'#E3E6EA'};
const WOPEN={};
const wrow=(w,showType)=>{const t=WT[w.ty]||'',same=w.n.trim().toLowerCase()==t.toLowerCase(),sub=[showType&&!same?t:'',w.nt||''].filter(Boolean).join(' \u00b7 ');
  return `<li><button type="button" data-wmenu="${w.id}" aria-haspopup="dialog" aria-label="${esc(w.n)}, saldo ${S.hide?'disembunyikan':bal(w.b)}. Buka menu wallet" class="flex min-h-[64px] w-full items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-chip/60${w.ar||w.sh===false?' opacity-75':''}"><span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink" style="background:${WTINT[w.ty]||WTINT.other}">${ic(w.ic||WI[w.ty],20)}</span><span class="min-w-0 flex-1"><span class="block truncate text-body font-semibold">${esc(w.n)}</span>${sub?`<span class="block truncate text-caption text-muted">${esc(sub)}</span>`:''}</span><span class="num shrink-0 whitespace-nowrap text-body font-semibold">${mbal(w.b)}</span></button></li>`};
const wlist=(l,showType)=>`<ul class="divide-y divide-line">${l.map(w=>wrow(w,showType)).join('')}</ul>`;
const wgroup=(k,l)=>`<section class="mt-3"><div class="flex items-baseline justify-between gap-3 rounded-lg bg-canvas px-3 py-1.5"><h3 class="min-w-0 truncate text-caption font-medium text-muted">${WT[k]} \u00b7 ${l.length}</h3><p class="num shrink-0 whitespace-nowrap text-caption font-semibold">${mbal(l.reduce((s,w)=>s+w.b,0))}</p></div>${wlist(l,false)}</section>`;
const wfold=(key,t,l)=>`<details data-wsec="${key}" class="group mt-3 border-t border-line pt-1"${WOPEN[key]?' open':''}><summary class="flex min-h-[44px] cursor-pointer list-none items-center justify-between rounded-xl px-3 text-caption font-medium text-muted [&::-webkit-details-marker]:hidden"><span>${t} \u00b7 ${l.length}</span><span class="transition-transform group-open:rotate-90">${ic('next',16)}</span></summary>${wlist(l,true)}</details>`;
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.wsec)WOPEN[d.dataset.wsec]=d.open},true);
function renderWallets(){
  requestAnimationFrame(fitAll);
  const A=act(),tot=inTot(),ws=[...A,...S.wallets.filter(w=>w.ar)],out=A.length-tot.length;
  $('#wtotal').textContent=mbal(tot.reduce((s,w)=>s+w.b,0));
  $('#wcount').textContent=`${A.length} wallet aktif`+(out?` \u00b7 ${out} di luar total`:'');
  // komposisi saldo per tipe (hanya wallet yang dihitung di total)
  const by={};tot.forEach(w=>{if(w.b>0)by[w.ty]=(by[w.ty]||0)+w.b});
  const ks=WORDER.filter(k=>by[k]),sum=ks.reduce((s,k)=>s+by[k],0);
  $('#wbar').innerHTML=sum?`<div class="mt-4 flex h-2 gap-1" aria-hidden="true">${ks.map(k=>`<span style="flex:${by[k]};background:${WCOL[k]};border-radius:3px"></span>`).join('')}</div><ul class="mt-3 grid grid-cols-2 gap-2">${ks.map(k=>`<li class="min-w-0 rounded-xl bg-ink-soft px-3 py-2"><p class="flex items-center gap-1.5 truncate text-micro text-muted-onink"><i class="h-2 w-2 shrink-0 rounded-full" style="background:${WCOL[k]}"></i><span class="truncate">${WT[k]}</span> <span class="num shrink-0">${Math.round(by[k]/sum*100)}%</span></p><p data-fit="14-10" class="num whitespace-nowrap text-body font-semibold">${mbal(by[k])}</p></li>`).join('')}</ul>`:'';
  // satu kartu: filter tipe, tab MyWallet / Additional Wallet, lalu grup per tipe
  const present=WORDER.filter(k=>ws.some(w=>w.ty===k));if(WF!=='all'&&!present.includes(WF))WF='all';
  const vis=ws.filter(w=>WF=='all'||w.ty==WF),list=vis.filter(w=>!w.ar&&(WTAB=='my')==(w.sh!==false)),ar=vis.filter(w=>w.ar);
  const chev=`<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${WDD?'m6 15 6-6 6 6':'m6 9 6 6 6-6'}"/></svg>`,tick='<span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-accent"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></span>';
  const opt=k=>{const l=ws.filter(w=>!w.ar&&(WTAB=='my')==(w.sh!==false)&&(k=='all'||w.ty==k)),on=WF==k;
    return `<button type="button" role="menuitemradio" aria-checked="${on}" data-wfo="${k}" class="flex w-full items-center gap-3 rounded-2xl p-2 text-left ${on?'bg-surface':''}"><span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl ${k=='all'?'bg-ink text-accent':'text-ink'}" style="${k=='all'?'':'background:'+WTINT[k]+';'}box-shadow:0 0 0 2px #fff">${ic(k=='all'?'wallet':WI[k],20)}</span><span class="min-w-0 flex-1"><span class="block text-body font-semibold">${k=='all'?'Semua jenis':WT[k]}</span><span class="num block text-caption text-muted">${l.length} wallet \u00b7 ${mbal(l.reduce((s,w)=>s+w.b,0))}</span></span>${on?tick:''}</button>`};
  const sel=present.length>1?`<div class="relative shrink-0" data-wfdd><button type="button" id="wfbtn" aria-haspopup="menu" aria-expanded="${WDD}" class="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-4 text-body font-semibold text-ink">${WF=='all'?'Semua jenis':WT[WF]}${chev}</button>${WDD?`<div id="wfmenu" role="menu" aria-label="Filter tipe wallet" class="absolute right-0 top-full z-20 mt-2 w-72 overflow-y-auto rounded-3xl p-2" style="background:#E9E7F5;border:1.5px solid #8E85C6;box-shadow:0 16px 40px rgba(26,38,46,.22);max-width:calc(100vw - 72px);max-height:60vh;scroll-margin-bottom:120px">${['all',...present].map(opt).join('')}</div>`:''}</div>`:'';
  const tabs=[['my','MyWallet'],['add','Additional Wallet']].map(([k,l])=>`<button type="button" role="tab" data-wtab="${k}" aria-selected="${WTAB==k}">${l}</button>`).join('');
  const body=WORDER.map(k=>{const l=list.filter(w=>w.ty==k);return l.length?wgroup(k,l):''}).join('')||`<p class="py-8 text-center text-caption text-muted">Belum ada wallet di tab ini${WF=='all'?'':' untuk jenis '+WT[WF]}.</p>`;
  $('#wgrid').innerHTML=`<div class="card"><div class="flex items-center justify-between gap-3"><h2 class="text-title">Daftar wallet</h2>${sel}</div><div class="seg mt-3 flex rounded-full bg-chip p-1" role="tablist" aria-label="Kelompok wallet">${tabs}</div>${body}${ar.length?wfold('ar','Diarsipkan',ar):''}</div>`;
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-wtab]');if(t){WTAB=t.dataset.wtab;renderWallets();document.querySelector(`[data-wtab="${WTAB}"]`).focus()}});
const wfset=open=>{WDD=open;renderWallets()};
document.addEventListener('click',e=>{
  const o=e.target.closest('[data-wfo]');
  if(o){WF=o.dataset.wfo;wfset(false);$('#wfbtn').focus();return}
  if(e.target.closest('#wfbtn')){wfset(!WDD);if(WDD){const m=$('#wfmenu');m.scrollIntoView({block:'nearest'});m.querySelector('[aria-checked="true"]').focus({preventScroll:true})}else $('#wfbtn').focus();return}
  if(WDD&&!e.target.closest('[data-wfdd]'))wfset(false)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&WDD){wfset(false);$('#wfbtn').focus()}});
window.addEventListener('hashchange',()=>{if(WDD)wfset(false)});
function renderWD(){
  const w=S.wallets.find(x=>x.id===WID);if(!w)return false;
  const from=ago(6),rows=S.tx.filter(x=>(x.w===w.id||x.tw===w.id)&&x.d>=from&&x.d<=today).sort((a,b)=>b.d-a.d);
  const sd=(d,t)=>rows.filter(x=>x.t==t&&+x.d==+d).reduce((s,x)=>s+x.a,0),days=[...Array(7)].map((_,i)=>ago(6-i));
  const inc=rows.filter(x=>x.t=='income').reduce((s,x)=>s+x.a,0),out=rows.filter(x=>x.t=='expense').reduce((s,x)=>s+x.a,0);
  const mx=Math.max(1,...days.flatMap(d=>[sd(d,'income'),sd(d,'expense')])),h=v=>v?Math.max(4,Math.round(v/mx*100)):0;
  $('#wdicon').innerHTML=ic(w.ic||WI[w.ty],26);$('#wdname').textContent=w.n;$('#wdtype').textContent=WT[w.ty];requestAnimationFrame(fitAll);$('#wdbal').textContent=mbal(w.b);{const adj=$('#wdadj');if(adj)adj.classList.toggle('hidden',!!w.ar)}{const e=$('#wdef'),off=w.ef===undefined||(w.ar&&!w.ef);e.classList.toggle('hidden',off);e.classList.toggle('grid',!off);{const l=w.ef?'Berhenti jadikan penyimpanan dana darurat':'Gunakan sebagai penyimpanan dana darurat';e.setAttribute('aria-label',l);e.title=l}e.innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="${w.ef?'m8.500 12 2.500 2.500 4.500-5':'M12 9v6M9 12h6'}"/></svg>`;e.classList.toggle('bg-accent',!!w.ef);e.classList.toggle('text-ink',!!w.ef);e.classList.toggle('bg-ink-soft',!w.ef);e.classList.toggle('text-white',!w.ef)}{const n=$('#wdnote');n.textContent=w.nt||'';n.classList.toggle('hidden',!w.nt)}
  $('#wdin').textContent=mrp(inc);$('#wdout').textContent=mrp(out);
  $('#wdbars').setAttribute('aria-label',`Pemasukan ${rp(inc)} dan pengeluaran ${rp(out)} dalam 7 hari terakhir`);
  $('#wdbars').innerHTML=days.map(d=>`<div class="flex flex-1 flex-col items-center gap-2"><div class="flex h-24 items-end gap-1"><span class="w-2.5 rounded-bar bg-ink" style="height:${h(sd(d,'income'))}%"></span><span class="w-2.5 rounded-bar bg-iris" style="height:${h(sd(d,'expense'))}%"></span></div><span class="text-micro text-muted">${d.toLocaleDateString('id-ID',{weekday:'short'})}</span></div>`).join('');
  $('#wdlist').innerHTML=rows.length?grp(rows):`<div class="card py-10 text-center"><p class="text-body font-medium">Belum ada transaksi</p><p class="mt-1 text-caption text-muted">Tidak ada transaksi di wallet ini dalam 7 hari terakhir.</p></div>`;
  {const allW=S.tx.filter(x=>x.w===w.id||x.tw===w.id),futW=allW.filter(isFuture).length,ab=$('#wdall-btn'),al=$('#wdall');
    if(al)al.classList.toggle('hidden',!allW.length);
    if(ab){ab.classList.toggle('hidden',!allW.length);ab.textContent=`Lihat semua transaksi wallet ini (${allW.length}${futW?` · ${futW} terjadwal`:''})`}}
  return true;
}
const renderWT=()=>{$('#wtype').innerHTML=Object.entries(WT).map(([k,l])=>`<button type="button" data-wt="${k}" aria-pressed="${WTY==k}" aria-label="${l}" title="${l}">${ic(WI[k],20)}<span>${l}</span></button>`).join('')};
function openWS(w,b){wop=b;WE=w||null;WTY=w?w.ty:'cash';$('#wname').value=w?w.n:'';$('#wbal').value=w&&w.ib?w.ib.toLocaleString('id-ID'):'';$('#wnote').value=w&&w.nt?w.nt:'';$('#wshow').checked=!(w&&w.sh===false);$('#werr').textContent='';$('#ws-title').textContent=w?'Ubah wallet':'Tambah wallet';$('#wsave').textContent=w?'Simpan perubahan':'Simpan wallet';const ab=$('#warch');ab.classList.toggle('hidden',!w);ab.textContent=w&&w.ar?'Aktifkan kembali wallet':'Arsipkan wallet';const wd=$('#wdel');wd.classList.toggle('hidden',!w);wd.textContent='Hapus wallet';WIC=w&&w.ic?w.ic:null;renderWT();renderWI();$('#wsheet').classList.remove('hidden');setTimeout(()=>$('#wname').focus(),50)}
function closeWS(){$('#wsheet').classList.add('hidden');if(wop)wop.focus()}
function saveW(){
  const n=$('#wname').value.trim(),nt=$('#wnote').value.trim().slice(0,200),sh=$('#wshow').checked,ib=+($('#wbal').value.replace(/\D/g,'')||0),isNew=!WE;
  if(!n){$('#werr').textContent='Isi nama wallet.';$('#wname').focus();return}
  if(S.wallets.some(x=>x!==WE&&x.n.toLowerCase()==n.toLowerCase())){$('#werr').textContent='Nama wallet sudah dipakai.';return}
  if(WE){WE.b+=ib-WE.ib;Object.assign(WE,{n,ty:WTY,ib,ic:WIC||undefined},nt||WE.nt!==undefined?{nt}:{},!sh||WE.sh!==undefined?{sh}:{})}else S.wallets.push({id:crypto.randomUUID(),n,ty:WTY,b:ib,ib,ic:WIC||undefined,...(nt?{nt}:{}),...(!sh?{sh:false}:{})});
  API.wallet(WE||S.wallets[S.wallets.length-1]);renderHero();renderWallets();renderWD();renderStats();closeWS();toast(isNew?'Wallet ditambahkan':'Wallet diperbarui');
}
document.addEventListener('click',e=>{
  const a=e.target.closest('#wadd');if(a){openWS(null,a);return}
  const ed=e.target.closest('[data-wedit]');if(ed){openWS(S.wallets.find(w=>w.id===ed.dataset.wedit),ed);return}
  const t=e.target.closest('[data-wt]');if(t){WTY=t.dataset.wt;renderWT();renderWI();document.querySelector(`[data-wt="${WTY}"]`).focus();return}
  if(e.target.closest('[data-wclose]'))closeWS();
  if(e.target.closest('#wsave'))saveW();
});
function adjCat(t){
  const list=CATS[t]||[];
  for(const p of ['Penyesuaian','Koreksi','Lainnya']){const f=list.find(c=>c.toLowerCase()==p.toLowerCase());if(f)return f}
  return vis(t)[0]||list[0]||'Lainnya';
}
function adjustBal(w,btn){
  const cur=Math.round(w.b);
  const hint=v=>{
    const box=$('#gf-a-hint');if(!box)return;
    const diff=Math.round((v.a||0)-cur);
    if(!diff){box.innerHTML=`<div class="rounded-xl bg-chip px-3.5 py-3 text-caption text-muted"><p class="font-medium text-ink">Saldo sudah sesuai catatan (${S.hide?MASK:bal(cur)})</p><p class="mt-0.5">Ubah nominal ke saldo sebenarnya untuk mencatat selisih.</p></div>`;return}
    const inc=diff>0,c=adjCat(inc?'income':'expense');
    box.innerHTML=`<div class="rounded-xl px-3.5 py-3 ${inc?'bg-accent-tint text-success':'bg-danger-soft text-danger'}"><p class="text-micro font-medium opacity-80">Selisih akan dicatat otomatis</p><p class="num mt-0.5 text-body font-semibold">${inc?'Pemasukan +':'Pengeluaran \u2212'}${S.hide?MASK:rp(Math.abs(diff))}</p><p class="mt-1 text-micro opacity-80">Kategori: ${esc(c)} \u00b7 Tanggal hari ini</p></div>`;
  };
  openG({
    title:'Sesuaikan saldo',
    sub:`${w.n} \u00b7 tercatat ${S.hide?MASK:bal(cur)}`,
    fields:[
      {k:'a',l:'Saldo sebenarnya saat ini',t:'money',v:Math.max(0,cur),hint:true},
      {k:'note',l:'Catatan (opsional)',t:'text',v:'',ph:'Mis. Koreksi cek mutasi bank'}
    ],
    ok:'Simpan penyesuaian',
    onInput:hint,
    save:v=>{
      const diff=Math.round((v.a||0)-cur);
      if(!diff)return 'Saldo sudah sama dengan catatan saat ini.';
      const t=diff>0?'income':'expense',c=adjCat(t);
      const x={id:crypto.randomUUID(),t,a:Math.abs(diff),w:w.id,c,i:v.note||'Penyesuaian saldo',d:new Date(today)};
      S.tx.unshift(x);fx(x,1);API.tx(x);S.flash=[x.id];setTimeout(()=>{S.flash=null},2600);
      renderHero();renderList();renderWallets();renderWD();renderStats();renderAg();
      toast(`Saldo disesuaikan (${diff>0?'+':'\u2212'}${rp(Math.abs(diff))})`,()=>{
        fx(x,-1);API.txDel(x.id);S.tx=S.tx.filter(r=>r!==x);
        renderHero();renderList();renderWallets();renderWD();renderStats();renderAg();
        toast('Penyesuaian dibatalkan');
      });
    }
  },btn);
}
function openAllWalletTx(){
  if(!WID)return;
  R.w=WID;R.g='custom';R.from=null;R.to=null;R.type='all';R.c=null;R.q='';
  const tq=$('#tq');if(tq)tq.value='';
  document.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.rt=='all'));
  location.hash='transaksi';
}
document.addEventListener('click',e=>{
  const adj=e.target.closest('#wdadj');if(adj){const w=S.wallets.find(x=>x.id===WID);if(w)adjustBal(w,adj);return}
  if(e.target.closest('#wdall,#wdall-btn')){openAllWalletTx();return}
});
$('#wdef').addEventListener('click',()=>{const w=S.wallets.find(x=>x.id===WID);if(!w)return;w.ef=!w.ef;API.walletEf(w);renderHero();HEALTH.renderCard(effTx().filter(cnt));renderWD();toast(w.ef?'Dipakai sebagai dana darurat':'Tidak lagi dipakai sebagai dana darurat')});
$('#wback').addEventListener('click',()=>{if(moved)history.back();else location.hash='wallet'});
$('#wdedit').addEventListener('click',e=>openWS(S.wallets.find(w=>w.id===WID),e.currentTarget));
$('#wbal').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,12);e.target.value=v?(+v).toLocaleString('id-ID'):''});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#wsheet').classList.contains('hidden'))closeWS();if(e.key=='Enter'&&(e.target.id=='wname'||e.target.id=='wbal'))saveW()});

/* Menu aksi per wallet (bottom sheet): Catat, Transfer, Detail, Ubah */
let WMI=null,WMB=null;
function openWM(w,b){
  WMI=w.id;WMB=b;
  $('#wm-icon').innerHTML=ic(w.ic||WI[w.ty],22);$('#wm-icon').style.background=WTINT[w.ty]||WTINT.other;
  $('#wm-name').textContent=w.n;
  $('#wm-sub').textContent=[WT[w.ty],w.ar?'Diarsipkan':w.sh===false?'Tidak dihitung di total':''].filter(Boolean).join(' \u00b7 ');
  $('#wm-bal').textContent=mbal(w.b);
  const nt=$('#wm-note');nt.textContent=w.nt||'';nt.classList.toggle('hidden',!w.nt);
  $('#wm-expense').classList.toggle('hidden',!!w.ar);
  $('#wm-transfer').classList.toggle('hidden',!!w.ar);
  $('#wmsheet').classList.remove('hidden');requestAnimationFrame(fitAll);
  const f=w.ar?$('#wm-detail'):$('#wm-expense');setTimeout(()=>f.focus(),50);
}
function closeWM(back){$('#wmsheet').classList.add('hidden');if(back!==false&&WMB&&document.contains(WMB))WMB.focus()}
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-wmenu]');if(m){const w=S.wallets.find(x=>x.id===m.dataset.wmenu);if(w)openWM(w,m);return}
  if(e.target.closest('[data-wmclose]')){closeWM();return}
  const a=e.target.closest('#wmsheet [data-wm]');if(!a)return;
  const w=S.wallets.find(x=>x.id===WMI);if(!w)return;
  const k=a.dataset.wm,b=WMB;
  if(k==='detail'){closeWM(false);location.hash='wallet-'+w.id;return}
  if(k==='edit'){closeWM(false);openWS(w,b);return}
  if(w.ar)return;
  if(k==='transfer'&&act().length<2){toast('Tambahkan wallet lain untuk transfer');return}
  closeWM(false);F.t=k;F.w=w.id;openSheet(b)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#wmsheet').classList.contains('hidden'))closeWM()});
