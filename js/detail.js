/* View detail transaksi (#v-detail) dan dialog konfirmasi hapus. */
function renderDetail(){
  const x=S.tx.find(t=>t.id===DID);if(!x)return false;
  const w=S.wallets.find(w=>w.id==x.w),tw=S.wallets.find(v=>v.id==x.tw),tr=x.t=='transfer',inc=x.t=='income',fut=isFuture(x),jenis=tr?'Transfer':inc?'Pemasukan':'Pengeluaran';
  $('#dicon').innerHTML=ic(CI[x.c]||'wallet',26);$('#dname').textContent=x.i||x.c;
  $('#damt').textContent=S.hide?MASK:(tr?'':inc?'+':'−')+rp(x.a);$('#damt').className='mt-1 w-full whitespace-nowrap text-display num'+(inc?' text-accent':'');
  $('#dtype').textContent=fut?`${jenis} · Terjadwal`:jenis;
  const wn=esc(w?w.n:'?'),fe=tr?feeOf(x):null;
  const row=(k,v)=>`<div class="flex items-start justify-between gap-4 py-3"><dt class="shrink-0 text-body text-muted">${k}</dt><dd class="min-w-0 break-words text-right text-body font-medium">${v}</dd></div>`;
  $('#dlist').innerHTML=row('Jenis',jenis)+(fut?row('Status','Terjadwal · belum dihitung hingga tanggalnya tiba'):'')+(tr?row('Dari wallet',wn)+row('Ke wallet',esc(tw?tw.n:'-')):row('Kategori',esc(x.c))+row('Wallet',wn))+(fe?row('Biaya admin',mrp(fe.a)):'')+row('Tanggal',x.d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+row('Kode','TRX-'+String(x.id).slice(0,8).toUpperCase());
  requestAnimationFrame(fitAll);
  return true;
}
$('#dback').addEventListener('click',()=>{if(moved)history.back();else location.hash='transaksi'});
$('#dedit').addEventListener('click',e=>openSheet(e.currentTarget,S.tx.find(t=>t.id===DID)));
const cf=$('#confirm'),cfShow=on=>{cf.classList.toggle('hidden',!on);cf.classList.toggle('flex',on);if(on)$('#cfno').focus();else if(DID!==null)$('#ddel').focus()};
$('#ddel').addEventListener('click',()=>{const x=S.tx.find(t=>t.id===DID),fe=x?feeOf(x):null;$('#cf-p').textContent=fe?'Biaya admin '+rp(fe.a)+' yang terkait juga ikut dihapus. Saldo wallet akan dikembalikan.':'Saldo wallet akan dikembalikan seperti sebelum transaksi dicatat.';cfShow(true)});
cf.addEventListener('click',e=>{if(e.target.closest('[data-cancel]'))cfShow(false)});
$('#cfok').addEventListener('click',()=>{const x=S.tx.find(t=>t.id===DID);cfShow(false);if(!x)return;const fe=feeOf(x);[x,fe].forEach(t=>{if(t){fx(t,-1);API.txDel(t.id)}});S.tx=S.tx.filter(t=>t!==x&&t!==fe);renderHero();renderList();renderTx();location.hash='transaksi';toast(fe?'Transaksi dan biaya admin dihapus':'Transaksi dihapus',()=>{[x,fe].forEach(t=>{if(t){S.tx.unshift(t);fx(t,1);API.tx(t)}});S.flash=[x.id].concat(fe?[fe.id]:[]);setTimeout(()=>{S.flash=null},2600);renderHero();renderList();renderTx();renderStats();renderAg();toast('Transaksi dikembalikan')})});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!cf.classList.contains('hidden'))cfShow(false)});
