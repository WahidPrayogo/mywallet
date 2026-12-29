/* Form tambah/ubah transaksi (bottom sheet), biaya admin transfer, dan klik global (tab, FAB, nav). */
document.addEventListener('click',e=>{const t=e.target.closest('[data-tw]');if(t){F.tw=t.dataset.tw;renderForm()}});
function renderForm(){
  const tr=F.t=='transfer',wl=w=>esc(w.n)+(w.ar?' (arsip)':'')+' \u00b7 '+bal(w.b),
    wopt=(list,sel)=>list.map(w=>`<option value="${w.id}"${sel==w.id?' selected':''}>${wl(w)}</option>`).join('');
  $('#fw').innerHTML=wopt(S.wallets.filter(w=>!w.ar||w.id==F.w),F.w);
  if($('#fw').value&&$('#fw').value!=F.w)F.w=$('#fw').value;
  $('#lw').textContent=tr?'Dari wallet':'Wallet';
  ['#lc','#fc'].forEach(s=>$(s).classList.toggle('hidden',tr));$('#ftwrap').classList.toggle('hidden',!tr);$('#ffeewrap').classList.toggle('hidden',!tr);
  if(tr){const to=S.wallets.filter(w=>w.id!=F.w&&(!w.ar||w.id==F.tw));if(!to.some(w=>w.id==F.tw))F.tw=to[0]?to[0].id:null;
    $('#ftw').innerHTML=to.length?wopt(to,F.tw):'<option value="" disabled selected>Tambahkan wallet lain untuk transfer</option>'}
  else if(!CATS[F.t].includes(F.c)||(CH.has(F.t+'|'+F.c)&&!(EDIT&&EDIT.c==F.c)))F.c=vis(F.t)[0]||CATS[F.t][0];
  const cs=(CATS[F.t]||[]).filter(c=>!CH.has(F.t+'|'+c)||c==F.c),co=c=>`<option value="${esc(c)}"${F.c==c?' selected':''}>${esc(c)}</option>`;
  $('#fc').innerHTML=F.t=='expense'?['expense','bill','debt','saving','investment'].map(k=>{const l=cs.filter(c=>(CK[c]||'expense')==k);return l.length?`<optgroup label="${KLAB[k]}">${l.map(co).join('')}</optgroup>`:''}).join(''):cs.map(co).join('');
  document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-selected',b.dataset.f==F.t));
  renderBubble()
}
const MASC={worry:'img/worry-face.webp',calm:'img/calm-face.webp',smile:'img/smile-face.webp',angry:'img/angry-face.webp'};
function renderBubble(){
  const dv=$('#date')&&$('#date').value,fut=!!(dv&&dv>ymd2(today));
  const t=F.t,ed=!!EDIT,k={expense:['PENGELUARAN','text-danger','bg-[#FBEDEB]','worry','Jangan boros-boros ya...'],income:['PEMASUKAN','text-success','bg-accent-tint','calm','Horeee caiir!'],transfer:['TRANSFER','text-info','bg-info-soft','smile',''],}[t],dn=(S.wallets.find(w=>w.id==F.tw)||{}).n;
  $('#bubble').className='mt-4 flex items-center gap-3 rounded-card p-3 '+(fut?'bg-info-soft':k[2]);
  $('#btag').className='text-micro font-semibold tracking-wide '+(fut?'text-info':k[1]);
  $('#btag').textContent=(ed?'UBAH ':'')+(fut?'TERJADWAL · ':'')+k[0];
  $('#btxt').textContent=fut?'Tanggal mendatang — belum dihitung sampai harinya tiba.':ed?'Cek lagi sebelum disimpan ya!':t=='transfer'?(dn?'Mau pindahin ke '+dn+' nih?':'Mau pindahin ke mana nih?'):k[4];
  const m=$('#mimg'),src=MASC[ed?'angry':k[3]];
  if(m.getAttribute('src')!==src){m.src=src;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&m.animate)m.animate([{transform:'scale(.8)',opacity:.3},{transform:'scale(1)',opacity:1}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})}
}
function onFormChange(e){const t=e.target;if(t.id=='fw'){F.w=t.value;renderForm()}else if(t.id=='fc')F.c=t.value;else if(t.id=='ftw'){F.tw=t.value;renderBubble()}else if(t.id=='date')renderBubble()}
document.addEventListener('change',onFormChange);
let opener=null;
function feeCat(ex){if(ex&&ex.c)return ex.c;const prefs=['Langganan Aplikasi','Biaya Admin','Administrasi','Tagihan','Lainnya'];for(const p of prefs){const f=CATS.expense.find(c=>c.toLowerCase()==p.toLowerCase());if(f)return f}return vis('expense')[0]||CATS.expense[0]||null}
function feeOf(x){if(!x||x.t!='transfer')return null;const dn=(S.wallets.find(v=>v.id==x.tw)||{}).n||'';return S.tx.find(t=>t.ext==='fee:'+x.id)||S.tx.find(t=>!t.ext&&t.t=='expense'&&t.c=='Langganan Aplikasi'&&t.w==x.w&&+t.d==+x.d&&(t.i||'').startsWith('Biaya admin transfer ke '+dn))||S.tx.find(t=>!t.ext&&t.t=='expense'&&t.w==x.w&&+t.d==+x.d&&(t.i||'').startsWith('Biaya admin transfer ke '+dn))||null}
function openSheet(b,x,pre){opener=b;EDIT=x||null;if(!S.wallets.some(w=>w.id==F.w))F.w=S.wallets[0]?S.wallets[0].id:null;if(x){F.t=x.t;F.w=x.w;F.c=x.c;F.tw=x.tw||null}else{if(pre){if(pre.t)F.t=pre.t;if(pre.c&&CATS[F.t]&&CATS[F.t].includes(pre.c))F.c=pre.c}const a=S.wallets.find(w=>w.id==F.w);if(!a||a.ar){const f=S.wallets.find(w=>!w.ar);if(f)F.w=f.id}}
  $('#amt').value=x?x.a.toLocaleString('id-ID'):(pre&&pre.a>0?(+pre.a).toLocaleString('id-ID'):'');{const fe=x?feeOf(x):null,fc=feeCat(fe);$('#ffee').value=fe?fe.a.toLocaleString('id-ID'):'';feeChips();$('#ffeehint').textContent=x&&x.t=='transfer'?'Mengubah nominal memperbarui pengeluaran biaya admin yang terkait. Kosongkan untuk menghapusnya.':fc?`Dicatat sebagai pengeluaran terpisah di kategori ${fc}, diambil dari wallet asal.`:'Buat minimal satu kategori pengeluaran di Pengaturan > Kategori untuk mencatat biaya admin.'}$('#item').value=x?x.i:(pre&&pre.i?pre.i:'');$('#err').textContent='';$('#date').value=ymd(x?x.d:today);
  $('#sh-title').textContent=x?'Ubah transaksi':'Tambah transaksi';$('#save').textContent=x?'Simpan perubahan':'Simpan transaksi';
  renderForm();$('#sheet').classList.remove('hidden');setTimeout(()=>$('#amt').focus(),50)}
function closeSheet(){$('#sheet').classList.add('hidden');if(opener)opener.focus()}
function save(){
  const a=+$('#amt').value.replace(/\D/g,'');
  if(!a){$('#err').textContent='Isi nominal lebih dari 0.';$('#amt').focus();return}
  if(!S.wallets.some(w=>w.id==F.w)){$('#err').textContent='Tambahkan atau pilih wallet dulu.';return}
  const dv=$('#date').value,d=dv?new Date(dv+'T00:00:00'):today,w=S.wallets.find(w=>w.id==F.w);
  const tr=F.t=='transfer';if(tr&&(!F.tw||F.tw==F.w)){$('#err').textContent='Pilih wallet tujuan yang berbeda dari wallet asal.';return}
  const fee=tr?+($('#ffee').value.replace(/\D/g,'')||0):0,ex=EDIT&&EDIT.t=='transfer'?feeOf(EDIT):null,fc=feeCat(ex);
  if(fee>0&&!fc){$('#err').textContent='Buat minimal satu kategori pengeluaran di Pengaturan > Kategori untuk biaya admin.';return}
  const o={t:F.t,a,w:F.w,c:tr?'Transfer':F.c,tw:tr?F.tw:undefined,i:$('#item').value.trim(),d};
  if(EDIT){fx(EDIT,-1);Object.assign(EDIT,o)}else S.tx.unshift({id:crypto.randomUUID(),...o});
  const mt=EDIT||S.tx[0];fx(mt,1);API.tx(mt);S.flash=[mt.id];setTimeout(()=>{S.flash=null},2600);
  if(tr){const nm='Biaya admin transfer ke '+((S.wallets.find(v=>v.id==F.tw)||{}).n||'');
    if(ex&&fee>0){fx(ex,-1);Object.assign(ex,{a:fee,w:F.w,d,i:nm,ext:'fee:'+mt.id});fx(ex,1);API.tx(ex);S.flash.push(ex.id)}
    else if(ex){fx(ex,-1);S.tx=S.tx.filter(t=>t!==ex);API.txDel(ex.id)}
    else if(fee>0){const f={id:crypto.randomUUID(),t:'expense',a:fee,w:F.w,c:fc,i:nm,d,ext:'fee:'+mt.id};S.tx.unshift(f);fx(f,1);API.tx(f);S.flash.push(f.id)}}
  const fut=isFuture(mt);
  S.tab=tr?S.tab:F.t;syncTabs();renderHero();renderList();renderTx();renderDetail();renderStats();renderAg();renderTg();renderGd();closeSheet();toast(fut?(EDIT?'Perubahan jadwal tersimpan (belum dihitung)':'Transaksi terjadwal tersimpan (belum dihitung)'):EDIT?(tr&&(ex||fee>0)?'Perubahan dan biaya admin tersimpan':'Perubahan tersimpan'):fee>0?'Transfer dan biaya admin tersimpan':'Transaksi tersimpan');
}
function syncTabs(){document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t==S.tab))}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-t]');if(t){S.tab=t.dataset.t;syncTabs();renderList();return}
  const f=e.target.closest('[data-f]');if(f){F.t=f.dataset.f;renderForm();return}
  const w=e.target.closest('[data-w]');if(w){F.w=w.dataset.w;renderForm();return}
  const c=e.target.closest('[data-c]');if(c){F.c=c.dataset.c;renderForm();return}
  const n=e.target.closest('[data-nav]');if(n){const k=n.dataset.nav;if(k=='Home')location.hash='';else if(k=='Transaksi')location.hash='transaksi';else if(k=='Wallet')location.hash='wallet';else if(k=='Anggaran')location.hash='anggaran';else toast('Halaman '+k+' menyusul');return}
  const o=e.target.closest('#fab,#fab2');if(o){openSheet(o);return}
  if(e.target.closest('#close')||e.target.id=='scrim')closeSheet();
  if(e.target.closest('#eye')){S.hide=!S.hide;renderAll()}
  if(e.target.closest('#save'))save();
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#sheet').classList.contains('hidden'))closeSheet();if(e.key=='Enter'&&e.target.id=='amt')save()});
function feeChips(){const v=$('#ffee').value.replace(/\D/g,'');document.querySelectorAll('[data-fee]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fee==v))}
$('#ffee').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,9);e.target.value=v?(+v).toLocaleString('id-ID'):'';feeChips()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-fee]');if(b){const on=b.getAttribute('aria-pressed')=='true';$('#ffee').value=on?'':(+b.dataset.fee).toLocaleString('id-ID');feeChips()}});
$('#amt').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,12);e.target.value=v?(+v).toLocaleString('id-ID'):'';$('#err').textContent=''});
