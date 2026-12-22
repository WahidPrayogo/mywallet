/* Supabase: klien, muat data (loadAll), simpan (API), impor massal (persistImport). */
const CFG=window.APP_CONFIG||{};
const db=(window.supabase&&CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY&&!/YOUR-/.test(CFG.SUPABASE_URL+CFG.SUPABASE_ANON_KEY))?supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY):null;
let UID=null;
const CID={},CNAME={},KID={};
const GROUPS=[['income','Pemasukan'],['expense','Pengeluaran'],['bill','Tagihan'],['debt','Hutang'],['saving','Tabungan'],['investment','Investasi']];
const CATSEED={income:['Gaji','Bisnis','Hadiah','Lainnya'],expense:['Makanan','Transportasi','Belanja','Hiburan','Rumah'],bill:['Tagihan'],saving:['Tabungan']};
const ck=r=>{if(r.error)throw r.error;return r.data};
const num=v=>Number(v)||0,pd=s=>s?new Date(s+'T00:00:00'):null;
async function ensureSeed(){
  const r=await db.from('category_groups').select('id',{count:'exact',head:true});if(r.error)throw r.error;if(r.count)return;
  ck(await db.from('profiles').upsert({user_id:UID}));
  const g=ck(await db.from('category_groups').insert(GROUPS.map(([kind,name],i)=>({kind,name,sort_order:i+1}))).select()),gid=Object.fromEntries(g.map(x=>[x.kind,x.id]));
  ck(await db.from('categories').insert(Object.entries(CATSEED).flatMap(([k,a])=>a.map((name,i)=>({group_id:gid[k],name,sort_order:i})))));
  ck(await db.from('wallets').insert({name:'Tunai',type:'cash',sort_order:1}));
}
async function all(q){let out=[],f=0;for(;;){const r=ck(await q().range(f,f+999));out=out.concat(r);if(r.length<1000)return out;f+=1000}}
async function loadAll(){
  const [gr,ct,ws,gl,gi,bu,tx,pr]=await Promise.all([
    all(()=>db.from('category_groups').select('id,kind,sort_order')),all(()=>db.from('categories').select('*')),
    all(()=>db.from('wallets').select('*').order('sort_order').order('created_at')),all(()=>db.from('goals').select('*').order('created_at')),
    all(()=>db.from('goal_items').select('*').order('sort_order').order('created_at')),all(()=>db.from('budgets').select('*')),
    all(()=>db.from('transactions').select('*').order('tx_date',{ascending:false}).order('created_at',{ascending:false})),db.from('profiles').select('*').maybeSingle()]);
  const kind=Object.fromEntries(gr.map(x=>[x.id,x.kind]));
  ct.forEach(c=>{CID[(kind[c.group_id]=='income'?'income':'expense')+'|'+c.name]=c.id;CNAME[c.id]=c.name});
  const go=Object.fromEntries(gr.map(x=>[x.id,x.sort_order]));gr.forEach(x=>{KID[x.kind]=x.id});
  CATS.income.length=0;CATS.expense.length=0;CH.clear();HEALTH.reset(pr&&pr.data&&pr.data.budget_model);HEALTH.loadStatus(pr&&pr.data&&pr.data.emergency_status);
  ct.slice().sort((a,b)=>(go[a.group_id]-go[b.group_id])||(a.sort_order-b.sort_order)||a.name.localeCompare(b.name)).forEach(c=>{const k=kind[c.group_id],ty=k=='income'?'income':'expense';if(!CATS[ty].includes(c.name))CATS[ty].push(c.name);if(ty=='expense')CK[c.name]=k;if(c.is_archived)CH.add(ty+'|'+c.name);if(ty=='expense'&&k=='expense'&&c.need_type)HEALTH.load(c.name,c.need_type);if(okI(c.icon))CI[c.name]=c.icon});
  S.wallets=ws.map(w=>({id:w.id,n:w.name,ty:w.type,ib:num(w.initial_balance),b:num(w.initial_balance),ar:!!w.is_archived,so:('sort_order' in w)?(w.sort_order||0):undefined,ic:okI(w.icon),nt:('note' in w)?(w.note||''):undefined,sh:('show_total' in w)?w.show_total!==false:undefined,ef:('is_emergency' in w)?!!w.is_emergency:undefined}));
  const W=Object.fromEntries(S.wallets.map(w=>[w.id,w]));
  tx.forEach(r=>{const a=num(r.amount);if(r.type=='income')W[r.wallet_id].b+=a;else{W[r.wallet_id].b-=a;if(r.type=='transfer'&&r.to_wallet_id)W[r.to_wallet_id].b+=a}});
  S.tx=tx.map(r=>({id:r.id,t:r.type,a:num(r.amount),w:r.wallet_id,tw:r.to_wallet_id||undefined,c:r.type=='transfer'?'Transfer':(CNAME[r.category_id]||'Lainnya'),i:r.item_name||'',d:pd(r.tx_date),g:r.goal_id||undefined,ext:r.external_id||undefined}));
  GL.length=0;gl.forEach(g=>GL.push({id:g.id,n:g.name,t:num(g.target_amount),d:pd(g.target_date),items:gi.filter(i=>i.goal_id==g.id).map(i=>({id:i.id,n:i.name,min:num(i.estimate_min),max:num(i.estimate_max)}))}));
  Object.keys(BG).forEach(k=>delete BG[k]);bu.forEach(b=>{if(CNAME[b.category_id])BG[bkey(pd(b.month),CNAME[b.category_id])]=num(b.amount)});
  if(!S.wallets.some(w=>w.id==F.w&&!w.ar)){const f=S.wallets.find(w=>!w.ar)||S.wallets[0];F.w=f?f.id:null}
}
const renderAll=()=>{renderHero();renderList();route()};
/* Antrean simpan: coba ulang saat jaringan putus dan tampilkan status offline. */
const isNet=e=>!navigator.onLine||/fetch|network|load failed|timeout/i.test((e&&(e.message||e.details))||'');
let PEND=0,RET=0;
const nb=document.createElement('div');
nb.id='netbar';nb.setAttribute('role','status');
nb.className='pointer-events-none fixed inset-x-0 top-[calc(8px+env(safe-area-inset-top))] z-[70] hidden justify-center px-5';
document.body.appendChild(nb);
const netUI=()=>{
  const off=!navigator.onLine,show=off||RET>0;
  nb.classList.toggle('hidden',!show);nb.classList.toggle('flex',show);
  if(!show)return;
  const t=off?(PEND?`Offline: ${PEND} perubahan belum tersimpan`:'Offline: perubahan tidak bisa disimpan'):`Mengirim ulang ${PEND} perubahan...`;
  nb.innerHTML=`<span class="inline-flex h-9 items-center rounded-full px-4 text-caption font-medium shadow-lg ${off?'bg-warn-soft text-warn':'bg-ink text-white'}">${t}</span>`;
};
addEventListener('online',netUI);addEventListener('offline',netUI);netUI();
const waitOnline=ms=>new Promise(ok=>{
  if(navigator.onLine)return setTimeout(ok,ms);
  const done=()=>{removeEventListener('online',done);clearTimeout(t);ok()},t=setTimeout(done,60000);
  addEventListener('online',done);
});
const fail=e=>{console.error(e);toast(isNet(e)?'Gagal menyimpan karena tidak ada koneksi. Perubahan dibatalkan.':'Gagal menyimpan: '+(e&&e.message?e.message:'coba lagi'));loadAll().then(renderAll).catch(console.error)};
let Q=Promise.resolve();
const attempt=async f=>{
  let r,retried=false;
  for(let i=0;i<6;i++){
    try{r=await f()}catch(e){r={error:e}}
    if(!(r&&r.error&&isNet(r.error))||i==5)break;
    if(!retried){retried=true;RET++}
    netUI();
    await waitOnline(1000*2**i);
  }
  if(retried)RET--;
  return r;
};
const run=f=>{PEND++;netUI();Q=Q.then(()=>attempt(f)).then(r=>{if(r&&r.error)fail(r.error)},fail).finally(()=>{PEND--;netUI()});return Q};
const API={
  tx:x=>run(()=>db.from('transactions').upsert({id:x.id,type:x.t,tx_date:ymd2(x.d),amount:x.a,wallet_id:x.w,category_id:x.t=='transfer'?null:CID[x.t+'|'+x.c],to_wallet_id:x.t=='transfer'?x.tw:null,goal_id:x.g||null,item_name:x.i||null,external_id:x.ext||null})),
  txDel:id=>run(()=>db.from('transactions').delete().eq('id',id)),
  order:ws=>run(()=>db.from('wallets').upsert(ws.map(w=>({id:w.id,name:w.n,type:w.ty,initial_balance:w.ib,sort_order:w.so||0})))),
  wallet:w=>run(()=>db.from('wallets').upsert({id:w.id,name:w.n,type:w.ty,initial_balance:w.ib,is_archived:!!w.ar,icon:w.ic||null,...(w.nt!==undefined?{note:w.nt||null}:{}),...(w.sh!==undefined?{show_total:w.sh}:{})})),
  goal:g=>run(()=>db.from('goals').upsert({id:g.id,name:g.n,target_amount:g.t,target_date:g.d?ymd2(g.d):null})),
  goalDel:id=>run(()=>db.from('goals').delete().eq('id',id)),
  item:(g,i)=>run(()=>db.from('goal_items').upsert({id:i.id,goal_id:g.id,name:i.n,estimate_min:i.min,estimate_max:i.max,sort_order:g.items.indexOf(i)})),
  itemDel:id=>run(()=>db.from('goal_items').delete().eq('id',id)),
  catAdd:(t,name,kind,icon,nt)=>{const id=crypto.randomUUID();CID[t+'|'+name]=id;CNAME[id]=name;return run(()=>db.from('categories').insert({id,group_id:KID[kind]||KID.expense,name,icon:okI(icon)||null,...(nt?{need_type:nt}:{}),sort_order:200+CATS[t].length}))},
  catIcon:(t,n,icon)=>run(()=>db.from('categories').update({icon:okI(icon)||null}).eq('id',CID[t+'|'+n])),
  catDelete:(t,n,target)=>{const id=CID[t+'|'+n],tid=target?CID[t+'|'+target]:null;delete CID[t+'|'+n];delete CNAME[id];return run(async()=>{if(tid){const r=await db.from('transactions').update({category_id:tid}).eq('category_id',id);if(r.error)return r}return db.from('categories').delete().eq('id',id)})},
  walletDelete:id=>run(async()=>{const r=await db.from('transactions').delete().or('wallet_id.eq.'+id+',to_wallet_id.eq.'+id);if(r.error)return r;return db.from('wallets').delete().eq('id',id)}),
  catRename:(t,o,n)=>{const id=CID[t+'|'+o];CID[t+'|'+n]=id;delete CID[t+'|'+o];CNAME[id]=n;return run(()=>db.from('categories').update({name:n}).eq('id',id))},
  catHide:(t,n,hide)=>run(()=>db.from('categories').update({is_archived:!!hide}).eq('id',CID[t+'|'+n])),
  catNeed:(t,n,v)=>run(()=>db.from('categories').update({need_type:v}).eq('id',CID[t+'|'+n])),
  model:k=>run(()=>db.from('profiles').upsert({user_id:UID,budget_model:k})),
  walletEf:w=>run(()=>db.from('wallets').update({is_emergency:!!w.ef}).eq('id',w.id)),
  emergency:v=>run(()=>db.from('profiles').upsert({user_id:UID,emergency_status:v})),
  budget:(m,c,a)=>{const cid=CID['expense|'+c],mo=ymd2(m);return run(()=>a>0?db.from('budgets').upsert({user_id:UID,category_id:cid,month:mo,amount:a},{onConflict:'user_id,category_id,month'}):db.from('budgets').delete().eq('category_id',cid).eq('month',mo))}
};
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
async function persistImport(res){
  await Q;
  if(res.cleared)for(const t of ['transactions','goal_items','budgets','goals','wallets'])ck(await db.from(t).delete().not('id','is',null));
  if(res.cats.length){
    const d=ck(await db.from('categories').insert(res.cats.map((c,i)=>({group_id:KID[c.kind]||KID.expense,name:c.name,sort_order:100+i,is_archived:!!c.hidden,icon:okI(c.icon)||null}))).select('id,name,group_id'));
    d.forEach(c=>{const m=res.cats.find(x=>x.name==c.name&&(KID[x.kind]||KID.expense)==c.group_id);if(m){CID[m.type+'|'+m.name]=c.id;CNAME[c.id]=c.name}});
  }
  for(const part of chunk(res.wallets,200))ck(await db.from('wallets').upsert(part.map((w,i)=>({id:w.id,name:w.n,type:w.ty,initial_balance:w.ib,is_archived:!!w.ar,icon:w.ic||null,...(w.nt?{note:w.nt}:{}),...(w.sh===false?{show_total:false}:{}),sort_order:10+i}))));
  if(res.goals.length)ck(await db.from('goals').upsert(res.goals.map(g=>({id:g.id,name:g.n,target_amount:g.t,target_date:g.d?ymd2(g.d):null}))));
  if(res.items.length)ck(await db.from('goal_items').upsert(res.items.map(({goal,item,idx})=>({id:item.id,goal_id:goal.id,name:item.n,estimate_min:item.min,estimate_max:item.max,sort_order:idx}))));
  if(res.budgets.length)ck(await db.from('budgets').upsert(res.budgets.map(b=>({category_id:CID['expense|'+b.category],month:b.month,amount:b.amount,user_id:UID})),{onConflict:'user_id,category_id,month'}));
  for(const part of chunk(res.tx,500))ck(await db.from('transactions').upsert(part.map(x=>({id:x.id,type:x.t,tx_date:ymd2(x.d),amount:x.a,wallet_id:x.w,to_wallet_id:x.t=='transfer'?x.tw:null,category_id:x.t=='transfer'?null:CID[x.t+'|'+x.c],goal_id:x.g||null,item_name:x.i||null}))));
}
