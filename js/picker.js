/* Pemilih bawaan (bottom sheet) pengganti <select> untuk wallet, kategori, dan opsi form. */
let PK=null;
const PTL={tfws:'Pilih Wallet',sfsel:'Pilih Wallet',fw:'Pilih Wallet',ftw:'Pilih Wallet Tujuan',fc:'Pilih Kategori',ascat:'Pilih Kategori',hmodel:'Pilih Model Alokasi','exp-w':'Pilih Wallet Ekspor','exp-type':'Pilih Jenis Transaksi'};
const HMETA={
  '50-30-20':{s:'50% kebutuhan \u00b7 30% keinginan \u00b7 20% tabungan',i:'bars'},
  '60-20-20':{s:'60% kebutuhan \u00b7 20% keinginan \u00b7 20% tabungan',i:'home'},
  '50-20-30':{s:'50% kebutuhan \u00b7 20% keinginan \u00b7 30% tabungan',i:'target'}
};
const EXTMETA={
  '':{s:'Pemasukan, pengeluaran, dan transfer',i:'grid'},
  income:{s:'Hanya transaksi uang masuk',i:'trending'},
  expense:{s:'Hanya transaksi uang keluar',i:'bag'},
  transfer:{s:'Hanya perpindahan saldo antar wallet',i:'swap'}
};
function pkBuild(sel){const W=['tfws','sfsel','fw','ftw'].includes(sel.id),C=sel.id=='fc'||sel.id=='ascat';
  const one=o=>{const v=o.value,t=o.textContent;
    if(W){if(v=='in')return{v,n:t,s:'Wallet yang masuk Total saldo',i:'wallet'};if(v=='out')return{v,n:t,s:'Wallet yang tidak masuk Total saldo',i:'star'};if(v=='all')return{v,n:t,s:'MyWallet dan Additional Wallet',i:'case'};
      const w=S.wallets.find(x=>x.id==v);if(w)return{v,n:w.n+(w.ar?' (arsip)':''),s:bal(w.b)+' \u00b7 '+(w.sh===false?'Additional Wallet':'MyWallet'),i:w.ic||WI[w.ty]}}
    if(sel.id=='exp-w'){if(!v)return{v,n:t,s:'Sertakan transaksi dari seluruh wallet',i:'wallet'};
      const w=S.wallets.find(x=>x.id==v);if(w)return{v,n:t,s:bal(w.b)+' \u00b7 '+(w.sh===false?'Additional Wallet':'MyWallet'),i:w.ic||WI[w.ty]}}
    if(sel.id=='hmodel'&&HMETA[v])return{v,n:t,s:HMETA[v].s,i:HMETA[v].i};
    if(sel.id=='exp-type'&&EXTMETA[v])return{v,n:t,s:EXTMETA[v].s,i:EXTMETA[v].i};
    if(sel.id=='ascat'&&!v)return{v,n:t,s:'Gabungan seluruh kategori pengeluaran',i:'case'};
    if(C||sel.id.startsWith('gf-'))return{v,n:t,i:CI[t]||'wallet',d:o.disabled};
    return{v,n:t,d:o.disabled}};
  const gs=[];[...sel.children].forEach(k=>{if(k.tagName=='OPTGROUP')gs.push({g:k.label,it:[...k.children].map(one)});else{let l=gs[gs.length-1];if(!l||l.g!==null)gs.push(l={g:null,it:[]});l.it.push(one(k))}});return gs}
function pkRender(){const q=PK.q.trim().toLowerCase(),cur=PK.sel.value;let h='';
  pkBuild(PK.sel).forEach(g=>{const it=g.it.filter(x=>!q||(x.n+' '+(x.s||'')).toLowerCase().includes(q));if(!it.length)return;
    if(g.g)h+=`<li role="presentation" class="px-3 pb-1 pt-3 text-caption font-medium text-muted">${esc(g.g)}</li>`;
    it.forEach(x=>{const on=x.v===cur&&!x.d;h+=x.d?`<li class="px-3 py-3 text-body text-muted">${esc(x.n)}</li>`:`<li role="option" aria-selected="${on}"><button type="button" data-pv="${esc(x.v)}" class="flex min-h-[64px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${on?'bg-accent-tint':'hover:bg-chip'}"><span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl ${on?'bg-ink text-accent':'bg-chip text-ink'}">${ic(x.i||'wallet',22)}</span><span class="min-w-0 flex-1"><span class="block truncate text-body font-medium">${esc(x.n)}</span>${x.s?`<span class="block truncate text-caption text-muted">${esc(x.s)}</span>`:''}</span>${on?`<span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-accent">${ic('check',14)}</span>`:''}</button></li>`})});
  $('#p-list').innerHTML=h||'<li class="px-3 py-8 text-center text-body text-muted">Tidak ditemukan.</li>'}
function openPicker(sel,btn){PK={sel,btn,q:''};const lb=document.querySelector('label[for="'+sel.id+'-pk"]');
  $('#p-title').textContent=PTL[sel.id]||('Pilih '+(lb?lb.textContent.trim():''));
  const n=sel.options.length;$('#p-sw').classList.toggle('hidden',n<7);$('#p-q').value='';$('#p-q').placeholder=sel.id=='fc'||sel.id=='ascat'||sel.id.startsWith('gf-')?'Cari kategori':'Cari wallet';
  pkRender();$('#psheet').classList.remove('hidden');
  const a=$('#p-list [aria-selected=true]');if(a)a.scrollIntoView({block:'center'});
  if(matchMedia('(min-width:1024px)').matches&&n>=7)$('#p-q').focus()}
function closeP(){$('#psheet').classList.add('hidden');if(PK&&PK.btn)PK.btn.focus();PK=null}
function enh(sel){if(!sel||sel._pk)return;const b=document.createElement('button');b.type='button';b.id=sel.id+'-pk';
  b.className=sel.className+' block w-full overflow-hidden text-left';
  b.setAttribute('aria-haspopup','dialog');
  if(sel.hasAttribute('aria-labelledby'))b.setAttribute('aria-labelledby',sel.getAttribute('aria-labelledby'));
  sel.after(b);sel.style.display='none';sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');sel._pk=b;
  document.querySelectorAll('label[for="'+sel.id+'"]').forEach(l=>l.setAttribute('for',b.id));
  const WL=['tfws','sfsel','fw','ftw'].includes(sel.id),tb=sel.className.includes('bg-surface')?'bg-chip':'bg-surface';
  const sy=()=>{const o=sel.selectedOptions[0],t=o?o.textContent:'';
    const AC=sel.id=='ascat',v=o?o.value:'';
    let ik=null;
    if((WL&&o&&v||AC&&o)&&!o.disabled){const w=S.wallets.find(x=>x.id==v);ik=AC?(v?CI[t]||'wallet':'case'):v=='in'?'wallet':v=='out'?'star':v=='all'?'case':(w?(w.ic||WI[w.ty]):'wallet')}
    else if(sel.id=='exp-w'&&o){const w=S.wallets.find(x=>x.id==v);ik=v?(w?(w.ic||WI[w.ty]):'wallet'):'wallet'}
    else if(sel.id=='hmodel'&&HMETA[v])ik=HMETA[v].i;
    else if(sel.id=='exp-type'&&EXTMETA[v])ik=EXTMETA[v].i;
    if(ik){b.innerHTML=`<span class="flex min-w-0 items-center gap-3"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tb} text-ink">${ic(ik,18)}</span><span class="truncate">${esc(t)}</span></span>`}
    else b.textContent=t;
    b.classList.toggle('hidden',sel.classList.contains('hidden'))};sy();
  new MutationObserver(sy).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['selected','disabled','class']});sel.addEventListener('change',sy);
  const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');Object.defineProperty(sel,'value',{get(){return d.get.call(this)},set(v){d.set.call(this,v);sy()}});
  b.addEventListener('click',()=>openPicker(sel,b))}
['#tfws','#sfsel','#fw','#fc','#ftw','#ascat','#exp-w','#exp-type','#hmodel'].forEach(q=>enh($(q)));
new MutationObserver(()=>document.querySelectorAll('#g-fields select').forEach(enh)).observe($('#g-fields'),{childList:true});
{const hs=$('#hlth-set');if(hs)new MutationObserver(()=>enh($('#hmodel'))).observe(hs,{childList:true,subtree:true})}
$('#p-q').addEventListener('input',e=>{if(PK){PK.q=e.target.value;pkRender()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-pclose]')){closeP();return}const pv=e.target.closest('#psheet [data-pv]');if(pv&&PK){const sel=PK.sel;sel.value=pv.dataset.pv;sel.dispatchEvent(new Event('change',{bubbles:true}));closeP()}});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&PK)closeP()});
