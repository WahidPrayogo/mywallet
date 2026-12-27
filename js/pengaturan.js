/* View Pengaturan (#v-pg): kategori, ekspor dan impor data. */
const KLAB={expense:'Pengeluaran',bill:'Tagihan',debt:'Hutang',saving:'Tabungan',investment:'Investasi'};
const SYS=n=>n=='Tabungan';
const persist=(fn,...a)=>{if(typeof API!=='undefined'&&API[fn])API[fn](...a)};
let CT='expense';
/* Warna ikon kategori disatukan lewat cwarna() di core.js agar sama di seluruh aplikasi. */
const CLOSED=new Set();
const GRUP=[/^kebutuhan/i,/^keinginan/i,/^(tabungan|investasi)/i];
const gpos=g=>{const i=GRUP.findIndex(r=>r.test(g));return i<0?GRUP.length:i};
const catGroup=n=>needLabel(n)||KLAB[CK[n]]||'Lainnya';
function catRow(t,n,u,g){
  const h=CH.has(t+'|'+n),k=t=='expense'&&['bill','debt'].includes(CK[n])?KLAB[CK[n]]:'';
  const meta=[k!=g?k:'',u+' transaksi',SYS(n)?'Sistem':'',h?'Disembunyikan':''].filter(Boolean).join(' \u00b7 ');
  return `<li class="border-b border-line last:border-0${h?' opacity-60':''}"><button data-ce="${esc(n)}" class="flex w-full items-center gap-3 rounded-xl py-3 text-left hover:bg-chip/60"><span class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-tile text-ink" style="background:${cwarna(n)}59">${ic(CI[n]||'wallet',18)}</span><div class="min-w-0 flex-1"><p class="truncate text-body font-medium">${esc(n)}</p><p class="text-micro text-muted">${meta}</p></div><span class="text-muted-soft">${ic('edit',18)}</span></button></li>`;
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
const pad2=n=>String(n).padStart(2,'0');
function parseFlexDate(v){
  if(v==null||v==='')return '';
  if(typeof v=='number'&&v>20000&&v<90000){
    const dt=new Date(Math.round((v-25569)*864e5));
    return isNaN(dt)?'':dt.toISOString().slice(0,10);
  }
  const s=String(v).trim();
  if(/^\d{4}-\d{2}-\d{2}/.test(s)){const d=s.slice(0,10);return okD(d)?d:''}
  const m=s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if(m){
    const a=+m[1],b=+m[2],y=+m[3];
    const day=a>12?a:(b>12?b:a);
    const mo=a>12?b:(b>12?a:b);
    const iso=`${y}-${pad2(mo)}-${pad2(day)}`;
    return okD(iso)?iso:'';
  }
  return '';
}
function normType(v){
  const s=String(v||'').trim().toLowerCase();
  if(/^(income|pemasukan|masuk|penghasilan|kredit|credit|in|\+)$/.test(s))return 'income';
  if(/^(expense|pengeluaran|keluar|debet|debit|out|\-)$/.test(s))return 'expense';
  if(/^(transfer|pindah|pindah saldo|mutasi|switch)$/.test(s))return 'transfer';
  return s;
}
const FIELD_DEFS=[
  ['date','Tanggal',true],
  ['type','Tipe / Jenis',true],
  ['wallet','Wallet',true],
  ['amount','Nominal',true],
  ['to_wallet','Wallet tujuan',false],
  ['category','Kategori',false],
  ['item','Keterangan',false],
  ['goal','Target tabungan',false]
];
const FIELD_ALIASES={
  date:['date','tanggal','tgl','tx_date','waktu'],
  type:['type','tipe','jenis','arus','kind'],
  wallet:['wallet','dompet','pos','akun','rekening','sumber'],
  to_wallet:['to_wallet','wallet_tujuan','ke_wallet','tujuan','to','destination'],
  category:['category','kategori','subkategori','sub_kategori','cat'],
  item:['item','item_name','keterangan','deskripsi','catatan','note','notes','memo','uraian'],
  amount:['amount','jumlah','nominal','total','nilai','rp'],
  goal:['goal','target','goal_name','tabungan']
};
function autoMapHeaders(headers){
  const norm=headers.map(h=>String(h||'').trim().toLowerCase().replace(/\s+/g,'_'));
  const map={};
  Object.entries(FIELD_ALIASES).forEach(([field,aliases])=>{
    const idx=norm.findIndex(h=>aliases.includes(h)||aliases.includes(h.replace(/_/g,'')));
    if(idx>=0)map[field]=idx;
  });
  return map;
}
const numIn=s=>{s=String(s??'').replace(/Rp|\s/gi,'');if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(',','.');return +s};
const wtype=n=>/tunai|cash|dompet/i.test(n)?'cash':/bank|bri|bca|bni|mandiri|btn|bsi|jago/i.test(n)?'bank':/pay|ovo|dana|gopay|shopee|linkaja/i.test(n)?'ewallet':/invest|saham|reksa|emas/i.test(n)?'investment':'other';
const chk=t=>!okD(t.date)?'tanggal tidak valid':!['income','expense','transfer'].includes(t.type)?'tipe tidak dikenal':!(t.amount>0)?'nominal tidak valid':!t.wallet?'wallet kosong':t.type=='transfer'?(!t.to_wallet||t.to_wallet.toLowerCase()==t.wallet.toLowerCase()?'wallet tujuan tidak valid':''):(!t.category?'kategori kosong':'');
function parseCSV(t,sep){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==sep){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);f='';if(r.length>1||r[0]!=='')rows.push(r);r=[]}else f+=c}if(f!==''||r.length){r.push(f);rows.push(r)}return rows}
const cleanCell=v=>String(v==null?'':v).trim().replace(/^'([=+\-@])/,'$1');
function buildFromMappedRows(rows,map,src){
  const g=(r,k)=>{const i=map[k];return i!=null&&i>=0?cleanCell(r[i]):''};
  return {
    src,
    transactions:rows.map(r=>{
      const type=normType(g(r,'type'));
      const cat=g(r,'category')||(type=='transfer'?'':'Lainnya');
      return {
        date:parseFlexDate(g(r,'date')),
        type,
        wallet:g(r,'wallet'),
        to_wallet:g(r,'to_wallet'),
        category:cat,
        item:g(r,'item'),
        amount:numIn(g(r,'amount')),
        goalName:g(r,'goal')
      };
    })
  };
}
function fromCSV(t){
  t=t.replace(/^\ufeff/,'');
  const first=t.split(/\r?\n/,1)[0]||'';
  const sep=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':',';
  const rows=parseCSV(t,sep);
  if(rows.length<2)throw new Error('File CSV kosong atau tidak memiliki baris data.');
  const headers=rows[0].map(h=>cleanCell(h)),body=rows.slice(1);
  const map=autoMapHeaders(headers);
  const req=['date','type','wallet','amount'];
  if(req.every(k=>map[k]!=null))return {ready:true,data:buildFromMappedRows(body,map,'CSV')};
  return {ready:false,raw:{src:'CSV',headers,rows:body,map}};
}
function fromExcel(rows){
  const warn=[],init={},tx=[],sw=[];
  rows.forEach(r=>{const kat=String(r['Kategori']||'').trim(),pos=String(r['POS']||'').trim(),amount=+r['Jumlah'],date=parseFlexDate(r['Date']);let sub=String(r['SubKategori']||'').trim()||'Lainnya';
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
  (D.transactions||[]).forEach((t,i)=>{t.amount=+t.amount;t.date=parseFlexDate(t.date);t.type=normType(t.type);const e=chk(t);if(e)warn.push('Baris '+(i+1)+' dilewati: '+e);else tx.push(t)});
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
let EXP_SEP=',';
function expFilterState(){
  return {
    from:($('#exp-from')&&$('#exp-from').value)||'',
    to:($('#exp-to')&&$('#exp-to').value)||'',
    w:($('#exp-w')&&$('#exp-w').value)||'',
    type:($('#exp-type')&&$('#exp-type').value)||'',
    sep:EXP_SEP
  };
}
function filteredExportTx(){
  const f=expFilterState();
  return S.tx.filter(x=>{
    const d=ymd2(x.d);
    if(f.from&&d<f.from)return false;
    if(f.to&&d>f.to)return false;
    if(f.w&&x.w!=f.w&&x.tw!=f.w)return false;
    if(f.type&&x.t!=f.type)return false;
    return true;
  }).sort((a,b)=>a.d-b.d);
}
function syncExportUI(){
  const sel=$('#exp-w');
  if(sel){
    const cur=sel.value;
    sel.innerHTML='<option value="">Semua wallet</option>'+S.wallets.map(w=>`<option value="${esc(w.id)}">${esc(w.n)}${w.ar?' (arsip)':''}</option>`).join('');
    if(cur&&S.wallets.some(w=>w.id==cur))sel.value=cur;
  }
  const c=$('#exp-count');
  if(c){
    const n=filteredExportTx().length;
    c.textContent=n?`${n} transaksi siap diekspor`:'Tidak ada transaksi sesuai filter';
  }
  document.querySelectorAll('[data-exp-sep]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.expSep===EXP_SEP)));
}
function buildExport(txList){
  const list=txList||S.tx;
  const cats=[];['income','expense'].forEach(t=>CATS[t].forEach(n=>cats.push({name:n,type:t,kind:t=='income'?'income':(CK[n]||'expense'),hidden:CH.has(t+'|'+n),icon:CI[n]||''})));
  return {app:'personal-wallet',version:2,exported_at:new Date().toISOString(),
    wallets:S.wallets.map(w=>({name:w.n,type:w.ty,initial_balance:w.ib,archived:!!w.ar,icon:w.ic||'',note:w.nt||'',show_total:w.sh!==false})),categories:cats,
    goals:GL.map(g=>({id:g.id,name:g.n,target:g.t,date:g.d?ymd2(g.d):null,items:(g.items||[]).map(i=>({name:i.n,min:i.min,max:i.max}))})),
    transactions:list.map(x=>({date:ymd2(x.d),type:x.t,amount:x.a,wallet:wname(x.w),to_wallet:x.tw?wname(x.tw):'',category:x.t=='transfer'?'':x.c,item:x.i||'',goal:x.g||''})),
    budgets:Object.entries(BG).map(([k,a])=>{const [m,c]=k.split('|'),[y,mo]=m.split('-');return {month:y+'-'+mo.padStart(2,'0')+'-01',category:c,amount:a}})};
}
const sfile=(n,m,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
const csvc=v=>{v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n\r;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function expCSV(){
  const list=filteredExportTx(),sep=expFilterState().sep;
  if(!list.length){toast('Tidak ada transaksi untuk diekspor');return}
  const gn=id=>(GL.find(g=>g.id==id)||{}).n||'';
  const rows=[['date','type','wallet','to_wallet','category','item','amount','goal'],...list.map(x=>[ymd2(x.d),x.t,wname(x.w),x.tw?wname(x.tw):'',x.t=='transfer'?'':x.c,x.i||'',x.a,gn(x.g)])];
  sfile('transaksi-'+ymd2(new Date())+'.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(csvc).join(sep)).join('\r\n'));toast(`CSV diunduh (${list.length} transaksi)`);
}
function expTemplateCSV(){
  const sep=expFilterState().sep;
  const rows=[
    ['date','type','wallet','to_wallet','category','item','amount','goal'],
    [ymd2(new Date()),'expense','Tunai','','Makanan & Minuman','Makan siang','35000',''],
    [ymd2(new Date()),'income','BCA','','Gaji','Gaji bulanan','5000000',''],
    [ymd2(new Date()),'transfer','BCA','GoPay','','Top up saldo','200000','']
  ];
  sfile('template-transaksi.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(csvc).join(sep)).join('\r\n'));toast('Template CSV diunduh');
}
async function expXLSX(){
  const list=filteredExportTx();
  if(!list.length){toast('Tidak ada transaksi untuk diekspor');return}
  try{
    await loadXLSX();
    const gn=id=>(GL.find(g=>g.id==id)||{}).n||'';
    const txRows=list.map(x=>({
      Tanggal:ymd2(x.d),
      Tipe:x.t=='income'?'Pemasukan':x.t=='expense'?'Pengeluaran':'Transfer',
      Wallet:wname(x.w),
      'Wallet Tujuan':x.tw?wname(x.tw):'',
      Kategori:x.t=='transfer'?'':x.c,
      Keterangan:x.i||'',
      Nominal:x.a,
      Target:gn(x.g)
    }));
    const wRows=S.wallets.map(w=>({Wallet:w.n,Jenis:WT[w.ty]||w.ty,'Saldo Awal':w.ib,'Saldo Saat Ini':w.b,Status:w.ar?'Arsip':'Aktif'}));
    const inc=list.filter(x=>x.t=='income').reduce((s,x)=>s+x.a,0);
    const out=list.filter(x=>x.t=='expense').reduce((s,x)=>s+x.a,0);
    const trf=list.filter(x=>x.t=='transfer').reduce((s,x)=>s+x.a,0);
    const sumRows=[
      {Metrik:'Jumlah Transaksi',Nilai:list.length},
      {Metrik:'Total Pemasukan',Nilai:inc},
      {Metrik:'Total Pengeluaran',Nilai:out},
      {Metrik:'Total Transfer',Nilai:trf},
      {Metrik:'Selisih Bersih',Nilai:inc-out}
    ];
    const wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(txRows),'Transaksi');
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(wRows),'Wallet');
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(sumRows),'Ringkasan');
    XLSX.writeFile(wb,'wallet-'+ymd2(new Date())+'.xlsx');
    toast(`Excel diunduh (${list.length} transaksi)`);
  }catch(e){
    console.error(e);toast(e.message||'Gagal membuat file Excel');
  }
}
const loadXLSX=()=>window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(new Error('Pustaka Excel gagal dimuat. Periksa koneksi internet.'));document.head.appendChild(s)});
let PG={D:null,raw:null,name:''};
const refresh=()=>{renderHero();renderList();route()};
async function handleFile(f){
  if(!f)return;const ext=(f.name.split('.').pop()||'').toLowerCase();
  try{
    if(f.size>10*1024*1024)throw new Error('Ukuran file maksimal 10 MB.');
    if(ext=='json'){
      const j=JSON.parse(await f.text());
      if(!j||!Array.isArray(j.transactions))throw new Error('Format JSON tidak dikenali. Pakai file hasil ekspor aplikasi ini.');
      const D=normP({...j,src:'JSON'});
      if(!D.transactions.length&&!D.wallets.length&&!D.goals.length)throw new Error('Tidak ada data yang bisa diimpor dari file ini.');
      PG={D,raw:null,name:f.name};
    }else if(ext=='csv'){
      const parsed=fromCSV(await f.text());
      if(parsed.ready){
        const D=normP(parsed.data);
        if(!D.transactions.length)throw new Error('Tidak ada transaksi valid di file CSV ini.');
        PG={D,raw:null,name:f.name};
      }else{
        PG={D:null,raw:parsed.raw,name:f.name};
      }
    }else if(ext=='xlsx'||ext=='xls'){
      await loadXLSX();
      const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
      if(wb.Sheets['Transaction']){
        const D=normP(fromExcel(XLSX.utils.sheet_to_json(wb.Sheets['Transaction'],{defval:''})));
        if(!D.transactions.length&&!D.wallets.length)throw new Error('Tidak ada data yang bisa diimpor dari sheet Transaction.');
        PG={D,raw:null,name:f.name};
      }else{
        const firstName=wb.SheetNames[0];
        const ws=firstName?wb.Sheets[firstName]:null;
        if(!ws)throw new Error('Sheet Excel tidak ditemukan.');
        const aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''}).filter(r=>r.some(c=>String(c).trim()!==''));
        if(aoa.length<2)throw new Error('File Excel tidak memiliki baris data.');
        const headers=aoa[0].map(h=>cleanCell(h)),body=aoa.slice(1);
        const map=autoMapHeaders(headers);
        if(['date','type','wallet','amount'].every(k=>map[k]!=null)){
          const D=normP(buildFromMappedRows(body,map,'Excel'));
          if(!D.transactions.length)throw new Error('Tidak ada transaksi valid di file Excel ini.');
          PG={D,raw:null,name:f.name};
        }else{
          PG={D:null,raw:{src:'Excel',headers,rows:body,map},name:f.name};
        }
      }
    }else throw new Error('Format file tidak didukung. Pakai .json, .csv, atau .xlsx.');
  }catch(e){PG={D:null,raw:null,name:''};toast(e.message||'File tidak bisa dibaca')}
  const fi=$('#imp-file');if(fi)fi.value='';
  renderPg();
}
function syncThemeUI(){
  const cur=getTheme();
  document.querySelectorAll('[data-theme-pick]').forEach(b=>b.setAttribute('aria-selected',b.dataset.themePick==cur));
}
let deferredPrompt=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)&&!window.MSStream;
function syncInstallUI(){
  const sec=$('#pwa-card'),btn=$('#pwa-install'),hint=$('#pwa-hint');
  if(!sec||!btn)return;
  if(isStandalone()){sec.classList.add('hidden');return}
  sec.classList.remove('hidden');
  if(deferredPrompt){hint.textContent='Pasang myWallet di layar utama agar lebih cepat dibuka dan nyaman seperti aplikasi.';btn.textContent='Pasang aplikasi'}
  else if(isIOS()){hint.textContent='Tambahkan myWallet ke layar utama lewat menu Bagikan di Safari.';btn.textContent='Cara pasang di iPhone'}
  else{hint.textContent='Tambahkan myWallet ke layar utama perangkatmu lewat menu browser.';btn.textContent='Cara pasang'}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;syncInstallUI()});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;syncInstallUI();toast('Aplikasi berhasil dipasang')});

const NOTIF_RULE_LABELS=[
  ['budget50','Anggaran di atas 50%','Peringatan dini saat pemakaian kategori melewati separuh anggaran.'],
  ['budget90','Anggaran hampir habis & terlampaui','Notifikasi penting saat anggaran mencapai >90% atau melebihi batas.'],
  ['spike','Lonjakan pengeluaran (+40%)','Deteksi pintar jika kategori naik minimal 40% dibanding bulan lalu.'],
  ['goal','Tenggat target tabungan','Pengingat target yang kurang dari 30 hari atau melewati tenggat.'],
  ['walletNeg','Saldo wallet minus','Peringatan segera jika saldo aktif salah satu wallet negatif.'],
  ['rekap','Pengingat rekap bulanan','Muncul di awal bulan (tanggal 1–7) saat rekap bulan lalu siap.']
];
function renderNotifRules(){
  const box=$('#notif-rules');
  if(!box||typeof getNotifRules!=='function')return;
  const rules=getNotifRules();
  box.innerHTML=NOTIF_RULE_LABELS.map(([k,t,d])=>`<label class="flex cursor-pointer items-center justify-between gap-3 py-3"><span class="min-w-0"><span class="block text-body font-medium">${t}</span><span class="block text-caption text-muted">${d}</span></span><input type="checkbox" data-nrule="${k}"${rules[k]!==false?' checked':''} class="h-5 w-5 shrink-0 accent-[#1A262E]"></label>`).join('');
}
function renderResetCard(){
  const desc=$('#reset-desc'),actBox=$('#reset-actions');
  if(!desc||!actBox)return;
  const local=typeof isLocalDemo==='function'&&isLocalDemo();
  if(local){
    desc.textContent='Kamu sedang memakai Mode Demo lokal. Semua perubahan hanya tersimpan di browser ini.';
    actBox.innerHTML='<button id="rs-demo" type="button" class="btn bg-chip text-ink">Reset data demo</button><button id="rs-exit-demo" type="button" class="btn bg-danger-soft text-danger">Keluar Mode Demo</button>';
  }else{
    desc.textContent='Hapus seluruh wallet, transaksi, anggaran, dan target lalu mulai dari nol dengan satu wallet Tunai. Kategori tetap disimpan. Memerlukan konfirmasi kata sandi akun.';
    actBox.innerHTML='<button id="rs-all" type="button" class="btn bg-danger-soft text-danger sm:col-span-2">Reset semua data</button>';
  }
}

/* Sheet verifikasi kata sandi akun sebelum reset semua data (Supabase Auth). */
let RS=null;
const maskEmail=em=>{
  const s=String(em||'').trim(),at=s.indexOf('@');
  if(at<1)return s;
  const local=s.slice(0,at),dom=s.slice(at+1);
  const keep=local.length<=2?local.slice(0,1):local.slice(0,2);
  return keep+'***@'+dom;
};
const rsErrText=err=>{
  const msg=String((err&&err.message)||err||'');
  if(/invalid login|invalid.*credentials|email or password/i.test(msg))return 'Kata sandi salah. Silakan coba lagi.';
  if(/rate limit|too many/i.test(msg))return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if(/network|fetch|load failed|timeout/i.test(msg))return 'Gagal terhubung. Periksa koneksi internetmu.';
  return msg||'Terjadi kesalahan. Silakan coba lagi.';
};
const rsSetErr=t=>{const el=document.getElementById('rs-err');if(el)el.textContent=t||''};
function rsSyncVerifyBtn(){
  const inp=document.getElementById('rs-pass'),vb=document.getElementById('rs-verify');
  if(!inp||!vb||!RS)return;
  vb.disabled=RS.busy||!inp.value;
}
function rsClose(){
  const inp=document.getElementById('rs-pass');
  if(inp)inp.value='';
  const d=document.getElementById('rsheet');
  if(d)d.remove();
  const b=RS&&RS.btn;
  RS=null;
  if(b&&document.contains(b))b.focus();
}
async function rsOpen(btn){
  if(!db||typeof isLocalDemo==='function'&&isLocalDemo()){toast('Sesi akun tidak tersedia');return}
  let user=null;
  try{
    const r=await db.auth.getUser();
    if(r.error)throw r.error;
    user=r.data&&r.data.user;
  }catch(err){
    toast('Gagal memeriksa akun: '+rsErrText(err));
    return;
  }
  if(!user||!user.email||!UID||user.id!==UID){
    toast('Sesi akun tidak valid. Silakan masuk ulang.');
    return;
  }
  rsClose();
  RS={email:user.email,uid:user.id,busy:false,btn};
  const masked=esc(maskEmail(RS.email));
  const d=document.createElement('div');
  d.id='rsheet';
  d.className='fixed inset-0 z-50';
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.setAttribute('aria-labelledby','rs-title');
  d.innerHTML=`<div class="absolute inset-0 bg-ink/50" data-rsclose></div>
    <div class="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-hero bg-surface p-5 pb-[calc(20px+env(safe-area-inset-bottom))] lg:inset-auto lg:left-1/2 lg:top-1/2 lg:w-[480px] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-hero">
      <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-track lg:hidden"></div>
      <div class="flex items-center justify-between gap-3">
        <h2 id="rs-title" class="text-title">Verifikasi reset data</h2>
        <button type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted" aria-label="Tutup" data-rsclose>${ic('x')}</button>
      </div>
      <p class="mt-2 text-caption text-muted">Semua wallet, transaksi, anggaran, dan target akan dihapus permanen lalu dibuat ulang 1 wallet Tunai (saldo Rp 0). Sebaiknya unduh JSON dulu sebagai cadangan.</p>
      <div class="mt-4 rounded-xl bg-chip px-4 py-3">
        <p class="text-micro text-muted">Konfirmasi akun aktif</p>
        <p class="mt-0.5 break-all text-body font-semibold text-ink">${masked}</p>
      </div>
      <div class="mt-4">
        <label for="rs-pass" class="block text-caption font-medium text-muted">Kata sandi akun</label>
        <div class="relative mt-1.5">
          <svg class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-soft" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <input id="rs-pass" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi akun" class="field pl-11 pr-12 w-full">
          <button id="rs-eye" type="button" aria-label="Tampilkan kata sandi" aria-pressed="false" class="absolute right-0 top-0 grid h-12 w-12 place-items-center rounded-full text-muted">
            <svg id="rs-eye-on" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>
            <svg id="rs-eye-off" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hidden"><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/></svg>
          </button>
        </div>
      </div>
      <p id="rs-err" class="mt-2 min-h-4 text-caption text-danger" role="alert"></p>
      <button id="rs-verify" type="button" class="btn mt-2 w-full bg-danger text-white hover:brightness-95 disabled:opacity-50" disabled>Verifikasi &amp; reset semua data</button>
      <button id="rs-cancel" type="button" class="btn mt-2 w-full bg-chip text-ink" data-rsclose>Batal</button>
    </div>`;
  document.body.appendChild(d);
  setTimeout(()=>{const inp=document.getElementById('rs-pass');if(inp)inp.focus()},50);
}
async function rsVerify(){
  if(!RS||RS.busy)return;
  const inp=document.getElementById('rs-pass');
  const password=inp?inp.value:'';
  if(!password){rsSetErr('Masukkan kata sandi akun.');return}
  RS.busy=true;
  rsSetErr('');
  const vb=document.getElementById('rs-verify'),cb=document.getElementById('rs-cancel'),eb=document.getElementById('rs-eye');
  if(inp)inp.disabled=true;
  if(vb){vb.disabled=true;vb.textContent='Memverifikasi...'}
  if(cb)cb.disabled=true;
  if(eb)eb.disabled=true;
  try{
    const r=await db.auth.signInWithPassword({email:RS.email,password});
    if(r.error)throw r.error;
    const verifiedUser=r.data&&r.data.user;
    if(!verifiedUser||verifiedUser.id!==RS.uid||verifiedUser.id!==UID){
      throw new Error('Verifikasi tidak cocok dengan akun yang sedang aktif.');
    }
    if(inp)inp.value='';
    try{if(typeof LOGIN_KEY!=='undefined')localStorage.setItem(LOGIN_KEY,String(Date.now()))}catch(e){}
    if(vb)vb.textContent='Mereset data...';
    await resetAllData();
    renderAll();
    rsClose();
    toast('Semua data berhasil direset');
  }catch(err){
    if(!RS)return;
    RS.busy=false;
    if(inp)inp.disabled=false;
    if(cb)cb.disabled=false;
    if(eb)eb.disabled=false;
    if(vb)vb.textContent='Verifikasi & reset semua data';
    rsSyncVerifyBtn();
    rsSetErr(rsErrText(err));
    if(inp){inp.focus();inp.select()}
  }
}
document.addEventListener('input',e=>{
  if(e.target.id!=='rs-pass'||!RS)return;
  rsSetErr('');
  rsSyncVerifyBtn();
});
document.addEventListener('keydown',e=>{
  if(!RS)return;
  if(e.key==='Escape'&&!RS.busy)rsClose();
  if(e.key==='Enter'&&e.target.id==='rs-pass')rsVerify();
});
window.addEventListener('hashchange',rsClose);

document.addEventListener('change',e=>{
  const nr=e.target.closest('[data-nrule]');
  if(nr&&typeof getNotifRules==='function'){
    const rules=getNotifRules();
    rules[nr.dataset.nrule]=nr.checked;
    saveNotifRules(rules);
    if(typeof renderNotif==='function')renderNotif();
    toast('Preferensi notifikasi disimpan');
    return;
  }
  if(['exp-from','exp-to','exp-w','exp-type'].includes(e.target.id))syncExportUI();
});

document.addEventListener('click',async e=>{
  const es=e.target.closest('[data-exp-sep]');
  if(es){EXP_SEP=es.dataset.expSep===';'?';':',';syncExportUI();return}
  const tp=e.target.closest('[data-theme-pick]');
  if(tp){setTheme(tp.dataset.themePick);syncThemeUI();toast('Tampilan diperbarui');return}
  if(e.target.closest('#nreset')){
    if(typeof resetNotifPrefs==='function')resetNotifPrefs();
    toast('Riwayat baca & bisukan direset');
    return;
  }
  const rd=e.target.closest('#rs-demo');
  if(rd){
    openG({title:'Reset data demo?',sub:'Semua perubahan selama mode demo akan dihapus lalu diganti ulang dengan data contoh awal.',ok:'Ya, reset demo',fields:[],save:async()=>{
      try{await resetAllData();renderAll();toast('Data demo direset')}catch(err){console.error(err);toast('Gagal mereset data demo')}
    }},rd);
    return;
  }
  const rxd=e.target.closest('#rs-exit-demo');
  if(rxd){
    if(typeof leaveLocalDemo==='function')leaveLocalDemo();
    return;
  }
  if(RS){
    if(e.target.closest('[data-rsclose]')&&!RS.busy){rsClose();return}
    if(e.target.closest('#rs-eye')){
      const p=document.getElementById('rs-pass'),b=document.getElementById('rs-eye');
      if(p&&b){
        const show=p.type==='password';
        p.type=show?'text':'password';
        document.getElementById('rs-eye-on').classList.toggle('hidden',show);
        document.getElementById('rs-eye-off').classList.toggle('hidden',!show);
        b.setAttribute('aria-pressed',String(show));
        b.setAttribute('aria-label',show?'Sembunyikan kata sandi':'Tampilkan kata sandi');
        p.focus();
      }
      return;
    }
    if(e.target.closest('#rs-verify')){rsVerify();return}
  }
  const ra=e.target.closest('#rs-all');
  if(ra){rsOpen(ra);return}
  const pb=e.target.closest('#pwa-install');
  if(!pb)return;
  if(deferredPrompt){
    deferredPrompt.prompt();
    const res=await deferredPrompt.userChoice.catch(()=>null);
    deferredPrompt=null;syncInstallUI();
    if(res&&res.outcome=='accepted')toast('Aplikasi sedang dipasang');
  }else if(isIOS()){
    openG({title:'Pasang di iPhone / iPad',sub:'1. Ketuk tombol Bagikan (ikon kotak dengan panah ke atas) di Safari.\n2. Gulir ke bawah lalu pilih "Tambahkan ke Layar Utama".\n3. Ketuk "Tambah" di pojok kanan atas.',ok:'Mengerti',noArm:true,fields:[],save:()=>{}},pb);
  }else{
    openG({title:'Pasang aplikasi',sub:'Buka menu browser (ikon tiga titik di pojok kanan atas), lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".',ok:'Mengerti',noArm:true,fields:[],save:()=>{}},pb);
  }
});
BUS.on('theme:change',syncThemeUI);

function renderImpBox(){
  const b=$('#impbox');if(!b)return;
  if(PG.raw){
    const r=PG.raw;
    const opts=sel=>'<option value="-1">— Abaikan —</option>'+r.headers.map((h,i)=>`<option value="${i}"${sel===i?' selected':''}>${esc(h||('Kolom '+(i+1)))}</option>`).join('');
    b.innerHTML=`<div class="rounded-xl bg-chip p-4">
      <p class="break-all text-body font-semibold">${esc(PG.name)} <span class="text-caption font-normal text-muted">(${r.src} · ${r.rows.length} baris)</span></p>
      <p class="mt-1 text-caption text-muted">Beberapa kolom wajib belum cocok otomatis. Pilih pemetaan kolom di bawah:</p>
      <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
        ${FIELD_DEFS.map(([k,l,req])=>`<label class="block text-caption font-medium text-muted">${l}${req?' <span class="text-danger">*</span>':''}<select data-imap="${k}" class="field sel mt-1 w-full bg-surface">${opts(r.map[k]!=null?r.map[k]:-1)}</select></label>`).join('')}
      </div>
      <div class="mt-4 grid grid-cols-2 gap-3">
        <button id="imp-cancel" type="button" class="btn bg-surface text-ink">Batal</button>
        <button id="imp-map-go" type="button" class="btn-dark">Terapkan pemetaan</button>
      </div>
    </div>`;
    return;
  }
  const D=PG.D;if(!D){b.innerHTML='';return}
  const ds=D.transactions.map(t=>t.date).sort(),li=(n,l)=>n?`<li>${n} ${l}</li>`:'';
  const prev=D.transactions.slice(0,5);
  const prevHtml=prev.length?`<div class="mt-3 overflow-x-auto rounded-xl border border-line bg-surface"><table class="imp-prev w-full text-left text-micro"><thead><tr><th>Tanggal</th><th>Tipe</th><th>Wallet</th><th>Kategori</th><th class="text-right">Nominal</th></tr></thead><tbody>${prev.map(t=>`<tr><td class="whitespace-nowrap">${esc(t.date)}</td><td>${esc(t.type)}</td><td class="truncate max-w-[90px]">${esc(t.wallet)}</td><td class="truncate max-w-[100px]">${esc(t.type=='transfer'?'→ '+t.to_wallet:t.category)}</td><td class="num whitespace-nowrap text-right font-medium">${rp(t.amount)}</td></tr>`).join('')}</tbody></table></div>${D.transactions.length>5?`<p class="mt-1.5 text-micro text-muted">Menampilkan 5 dari ${D.transactions.length} transaksi.</p>`:''}`:'';
  b.innerHTML=`<div class="rounded-xl bg-chip p-4"><p class="break-all text-body font-semibold">${esc(PG.name)} <span class="text-caption font-normal text-muted">(${D.src})</span></p><ul class="mt-2 list-inside list-disc text-body text-muted">${li(D.transactions.length,'transaksi'+(ds.length?' ('+ds[0]+' s.d. '+ds[ds.length-1]+')':''))}${li(D.wallets.length,'wallet')}${li(D.categories.length,'kategori')}${li(D.goals.length,'target')}${li(D.budgets.length,'anggaran')}</ul>${prevHtml}${D.warn.length?`<p class="mt-3 text-caption font-semibold text-danger">Perhatian</p><ul class="list-inside list-disc text-caption text-muted">${D.warn.slice(0,5).map(w=>'<li>'+esc(w)+'</li>').join('')}${D.warn.length>5?'<li>dan '+(D.warn.length-5)+' lainnya</li>':''}</ul>`:''}</div>
  <fieldset class="mt-4"><legend class="text-caption font-medium text-muted">Cara impor</legend>
    <label class="mt-2 flex items-start gap-3 text-body"><input type="radio" name="impmode" value="merge" checked class="mt-1"><span><span class="font-medium">Gabungkan</span><br><span class="text-caption text-muted">Tambah data baru. Transaksi yang sama persis dilewati; wallet dan target yang namanya sudah ada tidak diubah.</span></span></label>
    <label class="mt-3 flex items-start gap-3 text-body"><input type="radio" name="impmode" value="replace" class="mt-1"><span><span class="font-medium">Ganti semua</span><br><span class="text-caption text-muted">Hapus wallet, transaksi, anggaran, dan target saat ini, lalu isi dari file.</span></span></label>
  </fieldset>
  <div class="mt-4 grid grid-cols-2 gap-3"><button id="imp-cancel" type="button" class="btn bg-chip text-ink">Batal</button><button id="imp-go" type="button" class="btn-dark">Impor</button></div>`;
}
function renderPg(){
  renderCats();HEALTH.renderSettings();syncThemeUI();syncInstallUI();renderNotifRules();syncExportUI();renderResetCard();
  $('#pgcount').textContent='Data saat ini: '+S.wallets.length+' wallet, '+S.tx.length+' transaksi, '+GL.length+' target';
  renderImpBox();
}
async function doImport(mode){
  const D=PG.D;if(!D)return;const res=applyImport(D,mode);
  try{if(typeof persistImport=='function')await persistImport(res)}
  catch(e){console.error(e);toast('Impor gagal: '+(e.message||e));if(typeof loadAll=='function')await loadAll().catch(()=>{});PG={D:null,raw:null,name:''};refresh();return}
  PG={D:null,raw:null,name:''};refresh();toast('Impor selesai: '+res.tx.length+' transaksi baru'+(res.skipped?', '+res.skipped+' dilewati':''));
}
document.addEventListener('click',e=>{
  const T=s=>e.target.closest(s);
  if(T('#exp-json')){
    const list=filteredExportTx();
    sfile('cadangan-wallet-'+ymd2(new Date())+'.json','application/json',JSON.stringify(buildExport(list),null,2));
    toast(`JSON diunduh (${list.length} transaksi)`);
    return;
  }
  if(T('#exp-csv')){expCSV();return}
  if(T('#exp-xlsx')){expXLSX();return}
  if(T('#exp-tpl')){expTemplateCSV();return}
  if(T('#imp-cancel')){PG={D:null,raw:null,name:''};renderPg();return}
  if(T('#imp-map-go')&&PG.raw){
    const map={};
    document.querySelectorAll('[data-imap]').forEach(s=>{const v=+s.value;if(v>=0)map[s.dataset.imap]=v});
    const miss=['date','type','wallet','amount'].filter(k=>map[k]==null);
    if(miss.length){toast('Lengkapi kolom wajib: '+miss.join(', '));return}
    try{
      const D=normP(buildFromMappedRows(PG.raw.rows,map,PG.raw.src));
      if(!D.transactions.length)throw new Error('Tidak ada transaksi valid dari pemetaan kolom tersebut.');
      PG={D,raw:null,name:PG.name};
      renderImpBox();
    }catch(err){toast(err.message||'Pemetaan gagal')}
    return;
  }
  if(T('#imp-go')){const m=document.querySelector('input[name=impmode]:checked').value;
    if(m=='replace')openG({title:'Ganti semua data?',sub:'Semua wallet, transaksi, anggaran, dan target saat ini akan dihapus lalu diganti isi file. Kategori tidak dihapus. Sebaiknya unduh JSON dulu sebagai cadangan.',fields:[],ok:'Ya, ganti semua',save:()=>{doImport('replace')}},T('#imp-go'));
    else doImport('merge')}
});
$('#imp-file').addEventListener('change',e=>handleFile(e.target.files[0]));
{
  const dz=$('#imp-drop');
  if(dz){
    ['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('drag')}));
    ['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('drag')}));
    dz.addEventListener('drop',e=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)handleFile(f)});
  }
}
