/* View Pengaturan (#v-pg): kategori, ekspor dan impor data. */
const KLAB={expense:'Pengeluaran',bill:'Tagihan',debt:'Hutang',saving:'Tabungan',investment:'Investasi'};
const SYS=n=>n=='Tabungan';
const persist=(fn,...a)=>{if(typeof API!=='undefined'&&API[fn])API[fn](...a)};
let CT='expense';
/* Warna ikon kategori. Satu-satunya tempat yang perlu diubah agar sama dengan warna di daftar transaksi. */
const TINTS=['#C6CDAE','#D6BF9D','#B2BAC5','#D3CEE3','#D8F179','#E9E7F5'];
const catTint=n=>TINTS[[...n].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0)%TINTS.length];
const CLOSED=new Set();
const GRUP=[/^kebutuhan/i,/^keinginan/i,/^(tabungan|investasi)/i];
const gpos=g=>{const i=GRUP.findIndex(r=>r.test(g));return i<0?GRUP.length:i};
const catGroup=n=>needLabel(n)||KLAB[CK[n]]||'Lainnya';
function catRow(t,n,u,g){
  const h=CH.has(t+'|'+n),k=t=='expense'&&['bill','debt'].includes(CK[n])?KLAB[CK[n]]:'';
  const meta=[k!=g?k:'',u+' transaksi',SYS(n)?'Sistem':'',h?'Disembunyikan':''].filter(Boolean).join(' \u00b7 ');
  return `<li class="border-b border-line last:border-0${h?' opacity-60':''}"><button data-ce="${esc(n)}" class="flex w-full items-center gap-3 rounded-xl py-3 text-left hover:bg-chip/60"><span class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-tile text-ink" style="background:${catTint(n)}">${ic(CI[n]||'wallet',18)}</span><div class="min-w-0 flex-1"><p class="truncate text-body font-medium">${esc(n)}</p><p class="text-micro text-muted">${meta}</p></div><span class="text-muted-soft">${ic('edit',18)}</span></button></li>`;
}
function renderCats(){
  const t=CT;document.querySelectorAll('[data-ct]').forEach(b=>b.setAttribute('aria-selected',b.dataset.ct==t));
  const use={};S.tx.forEach(x=>{if(x.t==t)use[x.c]=(use[x.c]||0)+1});
  /* yang disembunyikan di bawah, sisanya dari yang paling sering dipakai */
  const list=[...CATS[t]].sort((a,b)=>CH.has(t+'|'+a)-CH.has(t+'|'+b)||(use[b]||0)-(use[a]||0)||a.localeCompare(b,'id'));
  const rows=(names,g)=>names.map(n=>catRow(t,n,use[n]||0,g)).join('');
  if(t!='expense'){$('#catlist').innerHTML=rows(list,'');return}
  const G={};list.forEach(n=>(G[catGroup(n)]=G[catGroup(n)]||[]).push(n));
  $('#catlist').innerHTML=Object.keys(G).sort((a,b)=>gpos(a)-gpos(b)||a.localeCompare(b,'id')).map(g=>{
    const total=G[g].reduce((s,n)=>s+(use[n]||0),0);
    return `<li><details class="group" data-grp="${esc(g)}"${CLOSED.has(g)?'':' open'}><summary class="mt-2 flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 rounded-xl bg-chip px-3"><span class="text-body font-semibold">${esc(g)}</span><span class="flex items-center gap-2 text-micro text-muted">${G[g].length} kategori \u00b7 ${total} transaksi<svg class="group-open:rotate-180" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary><ul>${rows(G[g],g)}</ul></details></li>`;
  }).join('');
}
document.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.grp;if(g)e.target.open?CLOSED.delete(g):CLOSED.add(g)},true);
function renameCat(t,o,n){
  CATS[t][CATS[t].indexOf(o)]=n;
  if(t=='expense'&&CK[o]){CK[n]=CK[o];delete CK[o]}
  if(CI[o]&&!CI[n])CI[n]=CI[o];
  if(CH.has(t+'|'+o)){CH.delete(t+'|'+o);CH.add(t+'|'+n)}
  S.tx.forEach(x=>{if(x.t==t&&x.c==o)x.c=n});
  if(t=='expense')Object.keys(BG).forEach(k=>{const i=k.indexOf('|');if(k.slice(i+1)==o){BG[k.slice(0,i+1)+n]=BG[k];delete BG[k]}});
  if(F.t==t&&F.c==o)F.c=n;
  persist('catRename',t,o,n);if(t=='expense')HEALTH.rename(o,n);
}
/* Sheet tambah/ubah kategori */
const CSK=[['expense','bag','Belanja harian'],['bill','receipt','Rutin tiap periode'],['debt','credit-card','Cicilan dan pinjaman'],['saving','piggy-bank','Dana yang disisihkan'],['investment','trending','Saham, emas, deposito']];
let CS=null;
function csOpen(o,btn){
  CS={...o,btn,open:false};
  const d=document.createElement('div');d.id='csheet';d.className='fixed inset-0 z-50';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','cs-title');
  d.innerHTML=`<div class="absolute inset-0 bg-ink/50" data-csx></div><div class="absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] max-w-[480px] overflow-y-auto rounded-t-hero bg-surface p-5"><div class="flex items-center justify-between"><h2 id="cs-title" class="text-title">${o.title}</h2><button type="button" class="ik-x" aria-label="Tutup" data-csx>${ic('x',20)}</button></div>
  <label for="cs-n" class="mt-2 block text-caption font-medium text-muted">Nama kategori</label><div class="ik-name"><button type="button" id="cs-pick" class="ik-cur" data-ikopen aria-label="Ganti ikon"></button><input id="cs-n" maxlength="30" placeholder="Mis. Kopi" autocomplete="off"></div><div id="cs-icons" class="ik-row" role="group" aria-label="Saran ikon"></div>
  <div id="cs-kind"></div><div id="cs-need"></div><p id="cs-err" class="mt-2 min-h-4 text-caption text-danger" role="alert"></p>
  <button type="button" id="cs-ok" class="btn-dark mt-2 w-full">${o.ok}</button>${o.hide?`<button type="button" id="cs-hide" class="btn mt-2 w-full bg-chip text-ink">${o.hide}</button><button type="button" id="cs-del" class="btn mt-2 w-full bg-chip text-danger">Hapus kategori</button>`:''}</div>`;
  document.body.appendChild(d);document.getElementById('cs-n').value=o.name;csIcons();csChoices();
  setTimeout(()=>{const i=document.getElementById('cs-n');if(i&&!o.name)i.focus()},50)}
function csIcons(){const n=document.getElementById('cs-n').value;document.getElementById('cs-icons').innerHTML=ikRow(ikSaran(n,CS.icon,['wallet','utensils','bag','home','car']),CS.icon);document.getElementById('cs-pick').innerHTML=ic(CS.icon,26)}
function csChoices(){
  const row=([k,i,d],head)=>`<button type="button" ${head?`data-csopen aria-expanded="${CS.open}"`:`data-csk="${k}" role="radio" aria-checked="${CS.kind==k}"`}>${ic(i,20)}<span><b>${KLAB[k]}</b><small>${d}</small></span>${head?ic(CS.open?'x':'next',16):''}</button>`;
  document.getElementById('cs-kind').innerHTML=CS.pickKind?`<p class="mt-4 text-caption font-medium text-muted">Jenis pengeluaran</p><div class="ik-dd" style="margin-top:8px">${CS.open?`<div role="radiogroup" aria-label="Jenis pengeluaran">${CSK.map(x=>row(x)).join('')}</div>`:row(CSK.find(x=>x[0]==CS.kind),true)}</div>`:'';
  document.getElementById('cs-need').innerHTML=CS.kind=='expense'?`<p class="mt-4 text-caption font-medium text-muted">Kelompok</p><div class="ik-two" role="radiogroup" aria-label="Kelompok">${[['need','home','Kebutuhan','Wajib dipenuhi'],['want','heart','Keinginan','Bisa ditunda']].map(([k,i,l,d])=>`<button type="button" role="radio" data-csw="${k}" aria-checked="${CS.need==k}">${ic(i,20)}<b>${l}</b><small>${d}</small></button>`).join('')}</div>`:''}
function csClose(){const d=document.getElementById('csheet');if(!d)return;d.remove();const b=CS&&CS.btn;CS=null;if(b&&document.contains(b))b.focus()}
function csSave(){const err=CS.save({n:document.getElementById('cs-n').value.trim(),i:CS.icon,k:CS.kind,w:CS.need});if(err)document.getElementById('cs-err').textContent=err;else csClose()}
const csSet=n=>{CS.icon=n;csIcons()};
document.addEventListener('click',e=>{if(!CS)return;const T=s=>e.target.closest('#csheet '+s);let x;
  if(T('[data-csx]'))return csClose();
  if(x=T('[data-ikq]'))return csSet(x.dataset.ikq);
  if(T('[data-ikopen]'))return ikOpen(CS.icon,csSet,Object.values(CI),'#cs-pick');
  if(T('[data-csopen]')){CS.open=true;csChoices();document.querySelector('#csheet [aria-checked=true]').focus();return}
  if(x=T('[data-csk]')){CS.kind=x.dataset.csk;CS.open=false;csChoices();document.querySelector('[data-csopen]').focus();return}
  if(x=T('[data-csw]')){CS.need=x.dataset.csw;csChoices();document.querySelector(`[data-csw="${CS.need}"]`).focus();return}
  if(T('#cs-ok'))return csSave();
  if(T('#cs-hide')){const f=CS.onHide;csClose();return f()}
  if(T('#cs-del')){const f=CS.onDel,b=CS.btn;csClose();return f(b)}});
document.addEventListener('input',e=>{if(e.target.id=='cs-n'){csIcons();document.getElementById('cs-err').textContent=''}});
document.addEventListener('keydown',e=>{if(!CS)return;if(e.key=='Escape')csClose();if(e.key=='Enter'&&e.target.id=='cs-n')csSave()});
window.addEventListener('hashchange',csClose);
function catAddForm(btn){
  const t=CT;
  csOpen({title:'Tambah kategori '+(t=='income'?'pemasukan':'pengeluaran'),ok:'Simpan kategori',name:'',icon:'wallet',kind:t=='income'?'income':'expense',need:'need',pickKind:t=='expense',
    save:v=>{const n=v.n;if(!n)return 'Isi nama kategori.';const dup=CATS[t].find(x=>x.toLowerCase()==n.toLowerCase());
      if(dup)return CH.has(t+'|'+dup)?'Kategori ini sudah ada tetapi disembunyikan. Tampilkan kembali dari daftar.':'Nama kategori sudah dipakai.';
      const k=v.k;CATS[t].push(n);if(t=='expense')CK[n]=k;if(t=='expense'&&k=='expense')HEALTH.setNT(n,v.w,1);CI[n]=v.i;persist('catAdd',t,n,k,CI[n],t=='expense'&&k=='expense'?HEALTH.ntype(n):null);renderCats();toast('Kategori ditambahkan')}},btn);
}
function catDeleteForm(t,n,btn){
  const u=S.tx.filter(x=>x.t==t&&x.c==n).length,to=vis(t).filter(c=>c!=n);
  if(CATS[t].length<=1){toast('Minimal harus ada satu kategori');return}
  if(u&&!to.length){toast('Tampilkan atau buat kategori lain dulu sebagai tujuan pemindahan transaksi');return}
  openG({title:'Hapus kategori?',ok:'Hapus kategori',
    sub:u?`\u201c${n}\u201d dipakai ${u} transaksi. Transaksi itu dipindahkan ke kategori yang kamu pilih, dan anggaran kategori ini ikut terhapus. Tidak bisa dibatalkan.`:`\u201c${n}\u201d belum dipakai transaksi. Anggarannya, jika ada, ikut terhapus. Tidak bisa dibatalkan.`,
    fields:u?[{k:'to',l:'Pindahkan transaksi ke',t:'select',opts:to.map(c=>[c,c]),v:to[0]}]:[],
    save:v=>{deleteCat(t,n,u?v.to:null);renderCats();toast('Kategori dihapus')}},btn);
}
function deleteCat(t,n,target){
  if(target)S.tx.forEach(x=>{if(x.t==t&&x.c==n)x.c=target});
  if(t=='expense'){Object.keys(BG).forEach(k=>{const i=k.indexOf('|');if(k.slice(i+1)==n)delete BG[k]});delete CK[n]}
  CATS[t].splice(CATS[t].indexOf(n),1);CH.delete(t+'|'+n);if(t=='expense')HEALTH.drop(n);
  if(F.t==t&&F.c==n)F.c=vis(t)[0]||CATS[t][0];
  persist('catDelete',t,n,target);
}
function catEditForm(t,n,btn){
  if(SYS(n)){openG({title:'Ubah kategori',sub:'Kategori sistem dipakai untuk setoran target, jadi nama dan statusnya tidak bisa diubah.',ok:'Tutup',noArm:true,fields:[],save:()=>{}},btn);return}
  const h=CH.has(t+'|'+n),kind=t=='income'?'income':(CK[n]||'expense');
  csOpen({title:'Ubah kategori',ok:'Simpan perubahan',name:n,icon:CI[n]||'wallet',kind,need:kind=='expense'?HEALTH.ntype(n):'need',pickKind:false,hide:h?'Tampilkan kembali':'Sembunyikan kategori',onDel:b=>catDeleteForm(t,n,b),
    save:v=>{const nn=v.n;if(!nn)return 'Isi nama kategori.';if(nn!=n&&CATS[t].some(x=>x!=n&&x.toLowerCase()==nn.toLowerCase()))return 'Nama kategori sudah dipakai.';
      const i0=CI[n]||'wallet';if(nn!=n)renameCat(t,n,nn);const nc=kind=='expense'&&v.w!=HEALTH.ntype(nn);if(kind=='expense')HEALTH.setNT(nn,v.w);
      if(v.i!=i0){CI[nn]=v.i;persist('catIcon',t,nn,v.i)}renderCats();if(nc||nn!=n||v.i!=i0)toast('Kategori diperbarui')},
    onHide:()=>{if(!h&&vis(t).length<=1){toast('Minimal harus ada satu kategori yang terlihat');return}
      if(h)CH.delete(t+'|'+n);else CH.add(t+'|'+n);persist('catHide',t,n,!h);renderCats();toast(h?'Kategori ditampilkan kembali':'Kategori disembunyikan')}},btn);
}
document.addEventListener('click',e=>{
  const T=s=>e.target.closest(s),c=T('[data-ct]');
  if(c){CT=c.dataset.ct;renderCats();return}
  if(T('#cat-add')){catAddForm(T('#cat-add'));return}
  const ce=T('[data-ce]');if(ce)catEditForm(CT,ce.dataset.ce,ce);
});
const KMAP={Penghasilan:'income',Pengeluaran:'expense',Tagihan:'bill',Hutang:'debt',Tabungan:'saving',Investasi:'investment'};
const okD=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+'T00:00:00'));
const numIn=s=>{s=String(s).replace(/Rp|\s/gi,'');if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(',','.');return +s};
const wtype=n=>/tunai|cash|dompet/i.test(n)?'cash':/bank|bri|bca|bni|mandiri|btn|bsi|jago/i.test(n)?'bank':/pay|ovo|dana|gopay|shopee|linkaja/i.test(n)?'ewallet':/invest|saham|reksa|emas/i.test(n)?'investment':'other';
const chk=t=>!okD(t.date)?'tanggal tidak valid':!['income','expense','transfer'].includes(t.type)?'tipe tidak dikenal':!(t.amount>0)?'nominal tidak valid':!t.wallet?'wallet kosong':t.type=='transfer'?(!t.to_wallet||t.to_wallet.toLowerCase()==t.wallet.toLowerCase()?'wallet tujuan tidak valid':''):(!t.category?'kategori kosong':'');
function parseCSV(t,sep){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==sep){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);f='';if(r.length>1||r[0]!=='')rows.push(r);r=[]}else f+=c}if(f!==''||r.length){r.push(f);rows.push(r)}return rows}
function fromCSV(t){
  t=t.replace(/^\ufeff/,'');const f=t.split(/\r?\n/,1)[0],sep=f.includes(';')&&!f.includes(',')?';':',',rows=parseCSV(t,sep),H=rows[0].map(h=>h.trim().toLowerCase());
  for(const k of ['date','type','wallet','amount'])if(!H.includes(k))throw new Error('Kolom "'+k+'" tidak ditemukan. Header wajib: date, type, wallet, amount (opsional: to_wallet, category, item, goal).');
  const g=(r,k)=>(r[H.indexOf(k)]||'').trim().replace(/^'([=+\-@])/,'$1');
  return {src:'CSV',transactions:rows.slice(1).map(r=>({date:g(r,'date'),type:g(r,'type').toLowerCase(),wallet:g(r,'wallet'),to_wallet:g(r,'to_wallet'),category:g(r,'category'),item:g(r,'item'),amount:numIn(g(r,'amount')),goalName:g(r,'goal')}))};
}
function fromExcel(rows){
  const warn=[],init={},tx=[],sw=[],dt=v=>typeof v=='number'?new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10):/^\d{4}-\d{2}-\d{2}/.test(String(v))?String(v).slice(0,10):'';
  rows.forEach(r=>{const kat=String(r['Kategori']||'').trim(),pos=String(r['POS']||'').trim(),amount=+r['Jumlah'],date=dt(r['Date']);let sub=String(r['SubKategori']||'').trim()||'Lainnya';
    if(!kat||!pos||!(amount>0)||!date)return;
    if(sub=='Start'){init[pos]=(init[pos]||0)+amount;return}
    if(sub=='Unknown')sub='Lainnya';
    const o={kat,sub,pos,amount,date,ket:String(r['Keterangan']||'').trim()};
    (sub=='Switch POS'?sw:tx).push(o)});
  const out=[],used=new Set(),deb=sw.filter(o=>o.kat=='Penghasilan'),left=[];
  sw.filter(o=>o.kat!='Penghasilan').forEach(c=>{const j=deb.findIndex((d,k)=>!used.has(k)&&d.date==c.date&&d.amount==c.amount&&d.pos!=c.pos);
    if(j>=0){used.add(j);out.push({date:c.date,type:'transfer',amount:c.amount,wallet:c.pos,to_wallet:deb[j].pos,category:'',item:c.ket})}else left.push({...c,sub:'Lainnya'})});
  deb.forEach((d,k)=>{if(!used.has(k))left.push({...d,sub:'Lainnya'})});
  if(left.length)warn.push(left.length+' baris Switch POS tanpa pasangan diimpor sebagai transaksi biasa (kategori Lainnya).');
  const cats=new Map();
  [...tx,...left].forEach(o=>{const type=o.kat=='Penghasilan'?'income':'expense';cats.set(type+'|'+o.sub,{name:o.sub,type,kind:KMAP[o.kat]||'expense'});out.push({date:o.date,type,amount:o.amount,wallet:o.pos,to_wallet:'',category:o.sub,item:o.ket})});
  const wn=new Set([...Object.keys(init),...out.flatMap(t=>[t.wallet,t.to_wallet].filter(Boolean))]);
  return {src:'Excel',warn,transactions:out,categories:[...cats.values()],wallets:[...wn].map(n=>({name:n,type:wtype(n),initial_balance:init[n]||0}))};
}
function normP(D){
  const warn=D.warn||[],tx=[];
  (D.transactions||[]).forEach((t,i)=>{t.amount=+t.amount;const e=chk(t);if(e)warn.push('Baris '+(i+1)+' dilewati: '+e);else tx.push(t)});
  const ws=new Map((D.wallets||[]).map(w=>[w.name.toLowerCase(),w])),cs=new Map((D.categories||[]).map(c=>[c.type+'|'+c.name,c]));
  tx.forEach(t=>{[t.wallet,t.to_wallet].forEach(n=>{if(n&&!ws.has(n.toLowerCase()))ws.set(n.toLowerCase(),{name:n,type:wtype(n),initial_balance:0})});
    if(t.type!='transfer'&&!cs.has(t.type+'|'+t.category))cs.set(t.type+'|'+t.category,{name:t.category,type:t.type,kind:'expense'})});
  return {wallets:[...ws.values()],categories:[...cs.values()],transactions:tx,goals:D.goals||[],budgets:D.budgets||[],warn,src:D.src||'JSON'};
}
function applyImport(D,mode){
  const res={cleared:mode=='replace',wallets:[],cats:[],goals:[],items:[],budgets:[],tx:[],skipped:0};
  if(res.cleared){S.wallets=[];S.tx=[];GL.length=0;Object.keys(BG).forEach(k=>delete BG[k])}
  const wf=n=>S.wallets.find(x=>x.n.toLowerCase()==String(n).toLowerCase());
  D.wallets.forEach(w=>{if(!wf(w.name)){const ib=+w.initial_balance||0,o={id:crypto.randomUUID(),n:w.name,ty:WT[w.type]?w.type:'other',ib,b:ib,ar:!!w.archived,ic:okI(w.icon),...(w.note?{nt:String(w.note).slice(0,200)}:{}),...(w.show_total===false?{sh:false}:{})};S.wallets.push(o);res.wallets.push(o)}});
  const addCat=(type,name,kind,hidden,icon)=>{if(okI(icon))CI[name]=icon;if(!CATS[type].includes(name)){CATS[type].push(name);if(type=='expense')CK[name]=kind||'expense';if(hidden)CH.add(type+'|'+name);res.cats.push({type,name,kind:type=='income'?'income':(kind||'expense'),hidden:!!hidden,icon:okI(icon)})}};
  D.categories.forEach(c=>addCat(c.type,c.name,c.kind,c.hidden,c.icon));
  const gm={};
  D.goals.forEach(g=>{let o=GL.find(x=>x.n.toLowerCase()==String(g.name).toLowerCase());
    if(!o){o={id:crypto.randomUUID(),n:g.name,t:+g.target||1,d:g.date&&okD(g.date)?pdate(g.date):null,items:(g.items||[]).map(i=>({id:crypto.randomUUID(),n:i.name,min:+i.min||0,max:+i.max||+i.min||0}))};GL.push(o);res.goals.push(o);o.items.forEach((item,idx)=>res.items.push({goal:o,item,idx}))}
    gm[g.id]=o.id});
  D.budgets.forEach(b=>{if(!okD(b.month)||!CATS.expense.includes(b.category)||!(b.amount>=0))return;const k=bkey(pdate(b.month),b.category);if(BG[k]==null){BG[k]=+b.amount;res.budgets.push({month:b.month,category:b.category,amount:+b.amount})}});
  const key=t=>[t.date,t.type,t.amount,(t.wallet||'').toLowerCase(),(t.to_wallet||'').toLowerCase(),t.category||'',t.item||''].join('|');
  const nm=id=>(S.wallets.find(w=>w.id==id)||{n:''}).n,have=new Map(),seen=new Map();
  if(!res.cleared)S.tx.forEach(x=>{const k=key({date:ymd2(x.d),type:x.t,amount:x.a,wallet:nm(x.w),to_wallet:x.tw?nm(x.tw):'',category:x.t=='transfer'?'':x.c,item:x.i||''});have.set(k,(have.get(k)||0)+1)});
  D.transactions.forEach(t=>{const k=key(t),n=(seen.get(k)||0)+1;seen.set(k,n);if(n<=(have.get(k)||0)){res.skipped++;return}
    const w=wf(t.wallet),tw=t.to_wallet?wf(t.to_wallet):null;if(!w||(t.type=='transfer'&&!tw)){res.skipped++;return}
    if(t.type!='transfer')addCat(t.type,t.category,'expense');
    const x={id:crypto.randomUUID(),t:t.type,a:t.amount,w:w.id,c:t.type=='transfer'?'Transfer':t.category,i:t.item||'',d:pdate(t.date)};
    let gid=gm[t.goal];if(!gid&&t.goalName){const o=GL.find(g=>g.n.toLowerCase()==t.goalName.toLowerCase());gid=o&&o.id}
    if(gid)x.g=gid;if(tw)x.tw=tw.id;S.tx.push(x);res.tx.push(x);fx(x,1)});
  return res;
}
const wname=id=>{const w=S.wallets.find(x=>x.id==id);return w?w.n:''};
function buildExport(){
  const cats=[];['income','expense'].forEach(t=>CATS[t].forEach(n=>cats.push({name:n,type:t,kind:t=='income'?'income':(CK[n]||'expense'),hidden:CH.has(t+'|'+n),icon:CI[n]||''})));
  return {app:'personal-wallet',version:2,exported_at:new Date().toISOString(),
    wallets:S.wallets.map(w=>({name:w.n,type:w.ty,initial_balance:w.ib,archived:!!w.ar,icon:w.ic||'',note:w.nt||'',show_total:w.sh!==false})),categories:cats,
    goals:GL.map(g=>({id:g.id,name:g.n,target:g.t,date:g.d?ymd2(g.d):null,items:(g.items||[]).map(i=>({name:i.n,min:i.min,max:i.max}))})),
    transactions:S.tx.map(x=>({date:ymd2(x.d),type:x.t,amount:x.a,wallet:wname(x.w),to_wallet:x.tw?wname(x.tw):'',category:x.t=='transfer'?'':x.c,item:x.i||'',goal:x.g||''})),
    budgets:Object.entries(BG).map(([k,a])=>{const [m,c]=k.split('|'),[y,mo]=m.split('-');return {month:y+'-'+mo.padStart(2,'0')+'-01',category:c,amount:a}})};
}
const sfile=(n,m,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
const csvc=v=>{v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n\r;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function expCSV(){
  const gn=id=>(GL.find(g=>g.id==id)||{}).n||'';
  const rows=[['date','type','wallet','to_wallet','category','item','amount','goal'],...S.tx.slice().sort((a,b)=>a.d-b.d).map(x=>[ymd2(x.d),x.t,wname(x.w),x.tw?wname(x.tw):'',x.t=='transfer'?'':x.c,x.i||'',x.a,gn(x.g)])];
  sfile('transaksi-'+ymd2(new Date())+'.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(csvc).join(',')).join('\r\n'));toast('CSV diunduh');
}
const loadXLSX=()=>window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(new Error('Pustaka Excel gagal dimuat. Periksa koneksi internet.'));document.head.appendChild(s)});
let PG={D:null,name:''};
const refresh=()=>{renderHero();renderList();route()};
async function handleFile(f){
  if(!f)return;const ext=f.name.split('.').pop().toLowerCase();
  try{
    if(f.size>10*1024*1024)throw new Error('Ukuran file maksimal 10 MB.');
    let D;
    if(ext=='json'){const j=JSON.parse(await f.text());if(!j||!Array.isArray(j.transactions))throw new Error('Format JSON tidak dikenali. Pakai file hasil ekspor aplikasi ini.');D={...j,src:'JSON'}}
    else if(ext=='csv')D=fromCSV(await f.text());
    else if(ext=='xlsx'||ext=='xls'){await loadXLSX();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),ws=wb.Sheets['Transaction'];if(!ws)throw new Error('Sheet Transaction tidak ditemukan di file Excel.');D=fromExcel(XLSX.utils.sheet_to_json(ws,{defval:''}))}
    else throw new Error('Format file tidak didukung. Pakai .json, .csv, atau .xlsx.');
    D=normP(D);if(!D.transactions.length&&!D.wallets.length&&!D.goals.length)throw new Error('Tidak ada data yang bisa diimpor dari file ini.');
    PG={D,name:f.name};
  }catch(e){PG={D:null,name:''};toast(e.message||'File tidak bisa dibaca')}
  $('#imp-file').value='';renderPg();
}
function renderPg(){
  renderCats();HEALTH.renderSettings();$('#pgcount').textContent='Data saat ini: '+S.wallets.length+' wallet, '+S.tx.length+' transaksi, '+GL.length+' target';
  const b=$('#impbox'),D=PG.D;if(!D){b.innerHTML='';return}
  const ds=D.transactions.map(t=>t.date).sort(),li=(n,l)=>n?`<li>${n} ${l}</li>`:'';
  b.innerHTML=`<div class="rounded-xl bg-chip p-4"><p class="break-all text-body font-semibold">${esc(PG.name)} <span class="text-caption font-normal text-muted">(${D.src})</span></p><ul class="mt-2 list-inside list-disc text-body text-muted">${li(D.transactions.length,'transaksi'+(ds.length?' ('+ds[0]+' s.d. '+ds[ds.length-1]+')':''))}${li(D.wallets.length,'wallet')}${li(D.categories.length,'kategori')}${li(D.goals.length,'target')}${li(D.budgets.length,'anggaran')}</ul>${D.warn.length?`<p class="mt-3 text-caption font-semibold text-danger">Perhatian</p><ul class="list-inside list-disc text-caption text-muted">${D.warn.slice(0,5).map(w=>'<li>'+esc(w)+'</li>').join('')}${D.warn.length>5?'<li>dan '+(D.warn.length-5)+' lainnya</li>':''}</ul>`:''}</div>
  <fieldset class="mt-4"><legend class="text-caption font-medium text-muted">Cara impor</legend>
    <label class="mt-2 flex items-start gap-3 text-body"><input type="radio" name="impmode" value="merge" checked class="mt-1"><span><span class="font-medium">Gabungkan</span><br><span class="text-caption text-muted">Tambah data baru. Transaksi yang sama persis dilewati; wallet dan target yang namanya sudah ada tidak diubah.</span></span></label>
    <label class="mt-3 flex items-start gap-3 text-body"><input type="radio" name="impmode" value="replace" class="mt-1"><span><span class="font-medium">Ganti semua</span><br><span class="text-caption text-muted">Hapus wallet, transaksi, anggaran, dan target saat ini, lalu isi dari file.</span></span></label>
  </fieldset>
  <div class="mt-4 grid grid-cols-2 gap-3"><button id="imp-cancel" class="btn bg-chip text-ink">Batal</button><button id="imp-go" class="btn-dark">Impor</button></div>`;
}
async function doImport(mode){
  const D=PG.D;if(!D)return;const res=applyImport(D,mode);
  try{if(typeof persistImport=='function')await persistImport(res)}
  catch(e){console.error(e);toast('Impor gagal: '+(e.message||e));if(typeof loadAll=='function')await loadAll().catch(()=>{});PG={D:null,name:''};refresh();return}
  PG={D:null,name:''};refresh();toast('Impor selesai: '+res.tx.length+' transaksi baru'+(res.skipped?', '+res.skipped+' dilewati':''));
}
document.addEventListener('click',e=>{
  const T=s=>e.target.closest(s);
  if(T('#exp-json')){sfile('cadangan-wallet-'+ymd2(new Date())+'.json','application/json',JSON.stringify(buildExport(),null,2));toast('JSON diunduh');return}
  if(T('#exp-csv')){expCSV();return}
  if(T('#imp-cancel')){PG={D:null,name:''};renderPg();return}
  if(T('#imp-go')){const m=document.querySelector('input[name=impmode]:checked').value;
    if(m=='replace')openG({title:'Ganti semua data?',sub:'Semua wallet, transaksi, anggaran, dan target saat ini akan dihapus lalu diganti isi file. Kategori tidak dihapus. Sebaiknya unduh JSON dulu sebagai cadangan.',fields:[],ok:'Ya, ganti semua',save:()=>{doImport('replace')}},T('#imp-go'));
    else doImport('merge')}
});
$('#imp-file').addEventListener('change',e=>handleFile(e.target.files[0]));
