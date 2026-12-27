/* View Plan (#v-pl): checklist barang beli/restock bulanan di luar target (tersimpan lokal). */
const PLAN_KEY='wl_plan_items';
const PLAN_DEMO_KEY='wl_plan_items_demo';
const PL={off:0,f:'all'};

const plKey=()=>typeof isLocalDemo==='function'&&isLocalDemo()?PLAN_DEMO_KEY:PLAN_KEY;
const plMonth=()=>new Date(today.getFullYear(),today.getMonth()+PL.off,1);
const plYm=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');

function plDemoSeed(){
  const ym=plYm(today);
  return [
    {id:'pl-d1',m:ym,n:'Sabun mandi & sampo',est:85000,c:'Rumah Tangga',note:'Refill 450 ml',done:false,at:1},
    {id:'pl-d2',m:ym,n:'Beras 5 kg',est:78000,c:'Makanan & Minuman',note:'Restock dapur',done:false,at:2},
    {id:'pl-d3',m:ym,n:'Kopi bubuk',est:42000,c:'Makanan & Minuman',note:'2 pack',done:false,at:3},
    {id:'pl-d4',m:ym,n:'Bohlam LED meja kerja',est:65000,c:'Belanja',note:'Warm white 9W',done:true,at:4},
    {id:'pl-d5',m:ym,n:'Tisu gulung & cairan piring',est:54000,c:'Rumah Tangga',note:'',done:true,at:5}
  ];
}
function loadPlan(){
  const k=plKey();
  try{
    const raw=localStorage.getItem(k);
    if(raw){
      const arr=JSON.parse(raw);
      if(Array.isArray(arr))return arr;
    }
  }catch(_){}
  if(k===PLAN_DEMO_KEY){
    const seed=plDemoSeed();
    savePlan(seed);
    return seed;
  }
  return [];
}
function savePlan(items){
  try{localStorage.setItem(plKey(),JSON.stringify(items))}catch(_){}
}
function plCatOpts(cur){
  const list=vis('expense').filter(c=>c!='Tabungan');
  const opts=[['','Tanpa kategori'],...list.map(c=>[c,c])];
  if(cur&&!list.includes(cur))opts.push([cur,cur]);
  return opts;
}

function renderPlan(){
  const root=$('#v-pl');if(!root)return;
  const m=plMonth(),ym=plYm(m);
  const all=loadPlan();
  const items=all.filter(x=>x.m===ym);
  const todo=items.filter(x=>!x.done),done=items.filter(x=>x.done);
  const remAmt=todo.reduce((s,x)=>s+(+x.est||0),0);
  const doneAmt=done.reduce((s,x)=>s+(+x.est||0),0);
  const totCnt=items.length,doneCnt=done.length;
  const pct=totCnt?Math.round(doneCnt/totCnt*100):0;

  $('#plmonth').textContent=dl(m,{month:'long',year:'numeric'});
  $('#pl-rem').textContent=S.hide?MASK:rp(remAmt);
  $('#pl-done-amt').textContent=S.hide?MASK:rp(doneAmt);
  $('#pl-bar').style.width=pct+'%';
  $('#pl-sub').textContent=totCnt
    ?`${doneCnt} dari ${totCnt} barang sudah dibeli (${pct}%)`
    :'Belum ada catatan barang bulan ini.';

  const pm=new Date(m.getFullYear(),m.getMonth()-1,1),pym=plYm(pm);
  const prevCnt=all.filter(x=>x.m===pym).length;

  const seg=$('#pl-seg');
  if(seg){
    const wasHidden=seg.hidden;
    seg.hidden=!totCnt;
    seg.querySelectorAll('[data-plf]').forEach(b=>{
      const f=b.dataset.plf;
      const cnt=f=='all'?totCnt:f=='todo'?todo.length:doneCnt;
      const lbl=f=='all'?'Semua':f=='todo'?'Belum':'Selesai';
      b.textContent=totCnt?`${lbl} (${cnt})`:lbl;
      b.setAttribute('aria-selected',String(f==PL.f));
    });
    if(!totCnt&&PL.f!='all')PL.f='all';
    if(wasHidden&&!seg.hidden&&typeof slideAll==='function')requestAnimationFrame(slideAll);
  }

  const mc=$('#pl-menu-copy'),mcl=$('#pl-menu-copy-lbl');
  if(mc){mc.hidden=!prevCnt;if(mcl)mcl.textContent=`Salin bulan lalu (${prevCnt})`}
  const mx=$('#pl-menu-clear'),mxl=$('#pl-menu-clear-lbl');
  if(mx){mx.hidden=!doneCnt;if(mxl)mxl.textContent=`Hapus selesai (${doneCnt})`}

  const shown=(PL.f=='todo'?todo:PL.f=='done'?done:[...todo.sort((a,b)=>(a.at||0)-(b.at||0)),...done.sort((a,b)=>(a.at||0)-(b.at||0))]);
  const ul=$('#pl-list'),foot=$('#pl-foot');if(!ul)return;

  if(foot){
    const showFoot=PL.f=='done'&&doneCnt>0;
    foot.classList.toggle('hidden',!showFoot);
    foot.innerHTML=showFoot?`<button type="button" data-plclear class="inline-flex h-9 items-center rounded-full px-3 text-caption font-medium text-danger hover:bg-danger-soft/60">Hapus ${doneCnt} barang selesai</button>`:'';
  }

  if(!shown.length){
    const msg=PL.f=='done'?'Belum ada barang yang selesai dibeli.'
      :PL.f=='todo'&&totCnt?'Semua barang bulan ini sudah terbeli!'
      :'Tambahkan barang yang mau dibeli atau di-restock bulan ini.';
    const cta=!totCnt&&prevCnt?`<button type="button" data-plcopy class="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-chip px-3.5 text-caption font-semibold text-ink hover:brightness-95">${ic('swap',14)}Salin ${prevCnt} barang dari bulan lalu</button>`:'';
    ul.innerHTML=`<li class="py-7 text-center"><p class="text-body font-medium text-muted">${msg}</p>${cta}</li>`;
    requestAnimationFrame(fitAll);
    return;
  }

  ul.innerHTML=shown.map(it=>{
    const meta=[it.note,it.c?cpendek(it.c):'',it.est>0?(S.hide?MASK:rp(it.est)):''].filter(Boolean).join(' \u00b7 ');
    return `<li class="flex items-start gap-3 border-b border-line py-3 last:border-0${it.done?' opacity-65':''}">
      <button type="button" data-pltog="${esc(it.id)}" aria-pressed="${it.done}" aria-label="${it.done?'Tandai belum dibeli':'Tandai sudah dibeli'}: ${esc(it.n)}" class="pl-chk mt-0.5 shrink-0${it.done?' is-done':''}">${it.done?ic('check',14):''}</button>
      <button type="button" data-pledit="${esc(it.id)}" class="min-w-0 flex-1 text-left">
        <p class="text-body font-medium leading-snug${it.done?' line-through text-muted':''}">${esc(it.n)}</p>
        ${meta?`<p class="mt-0.5 truncate text-micro text-muted">${esc(meta)}</p>`:''}
      </button>
      <button type="button" data-pltx="${esc(it.id)}" class="inline-flex h-8 shrink-0 items-center rounded-full bg-chip px-2.5 text-micro font-semibold text-ink hover:brightness-95" title="Catat sebagai transaksi pengeluaran">Catat</button>
    </li>`;
  }).join('');
  requestAnimationFrame(fitAll);
}

function plMenuShow(open){
  const m=$('#pl-menu'),b=$('#pl-more');
  if(!m||!b)return;
  m.hidden=!open;
  b.setAttribute('aria-expanded',String(open));
}

function planForm(existing,btn){
  const m=plMonth(),ym=plYm(m);
  openG({
    title:existing?'Ubah barang':'Tambah barang',
    sub:dl(m,{month:'long',year:'numeric'}),
    fields:[
      {k:'n',l:'Nama barang / keperluan',t:'text',v:existing?existing.n:'',ph:'Mis. Beras 5 kg, Sabun mandi'},
      {k:'est',l:'Estimasi harga (opsional)',t:'money',v:existing?(existing.est||0):0},
      {k:'c',l:'Kategori pengeluaran',t:'select',opts:plCatOpts(existing&&existing.c),v:existing&&existing.c?existing.c:''},
      {k:'note',l:'Catatan / jumlah (opsional)',t:'text',v:existing?(existing.note||''):'',ph:'Mis. 2 pack, refill 450 ml'}
    ],
    ok:existing?'Simpan perubahan':'Tambah ke Plan',
    del:existing?'Hapus barang':null,
    save:v=>{
      if(!v.n)return 'Isi nama barang terlebih dahulu.';
      const items=loadPlan();
      if(existing){
        const idx=items.findIndex(x=>x.id===existing.id);
        if(idx>=0)items[idx]={...items[idx],n:v.n,est:+v.est||0,c:v.c||'',note:v.note||''};
      }else{
        items.push({id:crypto.randomUUID(),m:ym,n:v.n,est:+v.est||0,c:v.c||'',note:v.note||'',done:false,at:Date.now()});
      }
      savePlan(items);renderPlan();
      toast(existing?'Barang diperbarui':'Ditambahkan ke Plan');
    },
    remove:()=>{
      const items=loadPlan().filter(x=>x.id!==existing.id);
      savePlan(items);renderPlan();toast('Barang dihapus');
    }
  },btn);
}

function copyPlanPrev(){
  const m=plMonth(),ym=plYm(m);
  const pm=new Date(m.getFullYear(),m.getMonth()-1,1),pym=plYm(pm);
  const items=loadPlan();
  const src=items.filter(x=>x.m===pym);
  if(!src.length){toast('Tidak ada catatan di bulan lalu');return}
  const have=new Set(items.filter(x=>x.m===ym).map(x=>x.n.toLowerCase().trim()));
  let added=0;
  src.forEach(x=>{
    const key=x.n.toLowerCase().trim();
    if(have.has(key))return;
    have.add(key);
    items.push({id:crypto.randomUUID(),m:ym,n:x.n,est:+x.est||0,c:x.c||'',note:x.note||'',done:false,at:Date.now()+added});
    added++;
  });
  savePlan(items);renderPlan();
  toast(added?`${added} barang disalin dari bulan lalu`:'Semua barang bulan lalu sudah ada');
}

document.addEventListener('submit',e=>{
  if(e.target.id!=='pl-form')return;
  e.preventDefault();
  const inp=$('#pl-quick'),name=(inp.value||'').trim();
  if(!name){inp.focus();return}
  const items=loadPlan();
  items.push({id:crypto.randomUUID(),m:plYm(plMonth()),n:name,est:0,c:'',note:'',done:false,at:Date.now()});
  savePlan(items);
  inp.value='';
  if(PL.f=='done')PL.f='all';
  renderPlan();
  toast('Ditambahkan ke Plan');
});

document.addEventListener('click',e=>{
  const T=s=>e.target.closest(s);
  const more=T('#pl-more');
  if(more){const m=$('#pl-menu');plMenuShow(m?m.hidden:false);return}
  if(!T('#pl-menu'))plMenuShow(false);
  if(T('#plprev')){PL.off--;renderPlan();return}
  if(T('#plnext')){PL.off++;renderPlan();return}
  const pf=T('[data-plf]');if(pf){PL.f=pf.dataset.plf;renderPlan();if(typeof slideAll==='function')requestAnimationFrame(slideAll);return}
  const nw=T('[data-plnew]');if(nw){plMenuShow(false);planForm(null,$('#pl-more')||nw);return}
  if(T('[data-plcopy]')){plMenuShow(false);copyPlanPrev();return}
  const cl=T('[data-plclear]');
  if(cl){
    plMenuShow(false);
    const ym=plYm(plMonth());
    openG({title:'Hapus barang yang selesai?',sub:'Semua item yang sudah dicentang pada bulan ini akan dihapus dari daftar.',ok:'Ya, hapus selesai',fields:[],save:()=>{
      const items=loadPlan().filter(x=>!(x.m===ym&&x.done));
      savePlan(items);renderPlan();toast('Barang selesai dihapus');
    }},$('#pl-more')||cl);
    return;
  }
  const tg=T('[data-pltog]');
  if(tg){
    const items=loadPlan(),it=items.find(x=>x.id===tg.dataset.pltog);
    if(it){it.done=!it.done;savePlan(items);renderPlan()}
    return;
  }
  const ed=T('[data-pledit]');
  if(ed){
    const it=loadPlan().find(x=>x.id===ed.dataset.pledit);
    if(it)planForm(it,ed);
    return;
  }
  const tx=T('[data-pltx]');
  if(tx){
    const it=loadPlan().find(x=>x.id===tx.dataset.pltx);
    if(it&&typeof openSheet==='function'){
      openSheet(tx,null,{t:'expense',a:it.est||0,i:it.n,c:it.c||''});
    }
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')plMenuShow(false)});
window.addEventListener('hashchange',()=>plMenuShow(false));
