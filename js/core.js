/* Inti bersama: helper, state global (S, F, CATS, BG, GL, ST), format tanggal/angka, layout dinamis (fit, slide, count-up), toast. */
const $=s=>document.querySelector(s);
const P={bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',plus:'<path d="M5 12h14M12 5v14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><path d="m3 3 18 18"/>',grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',swap:'<path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4"/>',bars:'<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>',wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',case:'<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',utensils:'<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"/>',car:'<path d="M19 17h2a1 1 0 0 0 1-1v-3a2 2 0 0 0-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3A3 3 0 0 0 12 7H5a1.5 1.5 0 0 0-1.4.9l-1.4 2.9A4 4 0 0 0 2 12v4a1 1 0 0 0 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',check:'<path d="M20 6 9 17l-5-5"/>',back:'<path d="m15 18-6-6 6-6"/>',edit:'<path d="M17 3a2.85 2.85 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',bank:'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7"/>',phone:'<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',cash:'<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',next:'<path d="m9 18 6-6-6-6"/>',logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',gear:'<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',book:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',coffee:'<path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',shirt:'<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',receipt:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 17.5v-11"/>',trending:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',gamepad:'<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect width="20" height="12" x="2" y="6" rx="6"/>',wifi:'<path d="M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 20 0M12 20h.01"/>',droplet:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1z"/>',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.wallet}</svg>`;
const icons=()=>document.querySelectorAll('i[data-i]').forEach(e=>{e.style.display='inline-flex';e.innerHTML=ic(e.dataset.i,+e.dataset.s||20)});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp '+Math.abs(Math.round(n)).toLocaleString('id-ID');
const MASK='Rp ••••••';
const mrp=n=>S.hide?MASK:rp(n);
const today=new Date();
today.setHours(0,0,0,0);
const syncToday=()=>{const n=new Date();n.setHours(0,0,0,0);if(+n!==+today){today.setTime(+n);return true}return false};
const ago=n=>{const d=new Date(today);d.setDate(d.getDate()-n);return d};
const CI={Makanan:'utensils',Transportasi:'car',Belanja:'bag',Tagihan:'zap',Hiburan:'music',Rumah:'home',Tabungan:'target',Transfer:'swap',Gaji:'case',Bisnis:'case',Hadiah:'wallet',Lainnya:'wallet'};
const CATS={expense:['Makanan','Transportasi','Belanja','Tagihan','Hiburan','Rumah','Tabungan'],income:['Gaji','Bisnis','Hadiah','Lainnya']};
const S={hide:false,tab:'expense',wallets:[],tx:[]};
const F={t:'expense',w:null,c:'Makanan'};
let NID=100,DID=null,EDIT=null,moved=false;
function fit1(el){if(!el.clientWidth)return;const[mx,mn]=el.dataset.fit.split('-').map(Number);let z=mx;el.style.fontSize=z+'px';while(el.scrollWidth>el.clientWidth+1&&z>mn){z=Math.max(mn,z-.5);el.style.fontSize=z+'px'}}
function fitAll(){document.querySelectorAll('[data-fit]').forEach(fit1)}
function slideAll(){document.querySelectorAll('.seg,.seg-d,#tabs,#side').forEach(c=>{const b=c.querySelector('[aria-selected=true],[aria-current=page]');if(!b||!c.offsetWidth)return;const r=b.getBoundingClientRect(),q=c.getBoundingClientRect();c.style.setProperty('--sx',(r.left-q.left-c.clientLeft)+'px');c.style.setProperty('--sy',(r.top-q.top-c.clientTop)+'px');c.style.setProperty('--sw',r.width+'px');c.style.setProperty('--sh',r.height+'px');if(!c.classList.contains('ready'))requestAnimationFrame(()=>c.classList.add('ready'))})}
new MutationObserver(()=>requestAnimationFrame(slideAll)).observe(document.body,{subtree:true,attributes:true,attributeFilter:['aria-selected','aria-current']});
window.addEventListener('resize',slideAll);
{const RM=matchMedia('(prefers-reduced-motion: reduce)');
function cu(el){const t=el.textContent;if(el._w===t)return;const m=/\d[\d.]*/.exec(t);if(!m){el._cur=null;return}
  const to=parseInt(m[0].replace(/\./g,''),10),from=el._cur||0;cancelAnimationFrame(el._r);
  if(RM.matches||from===to){el._cur=to;return}
  if(el.dataset.fit)fit1(el);
  const pre=t.slice(0,m.index),post=t.slice(m.index+m[0].length),t0=performance.now(),D=550;
  const step=now=>{const k=Math.min(1,(now-t0)/D),v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));el._cur=v;const x=k<1?pre+v.toLocaleString('id-ID')+post:t;el._w=x;el.textContent=x;if(k<1)el._r=requestAnimationFrame(step);else if(el.dataset.fit)fit1(el)};
  step(t0)}
const mo=new MutationObserver(rs=>rs.forEach(r=>{const el=r.target.nodeType==1?r.target:r.target.parentElement;if(el&&el._num)cu(el)}));
['#total','#wtotal','#wdbal','#kin','#kout','#rin','#rout','#sin','#sout','#wdin','#wdout','#dnet'].forEach(q=>{const el=document.querySelector(q);if(el){el._num=1;mo.observe(el,{childList:true,characterData:true,subtree:true})}})}
window.addEventListener('resize',fitAll);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);
const act=()=>S.wallets.filter(w=>!w.ar),stripWallets=()=>{const r=w=>w.n.trim().toLowerCase()=='tunai'?0:w.sh!==false?1:2,base=act().map((w,i)=>[w,i]).sort((a,b)=>r(a[0])-r(b[0])||a[1]-b[1]).map(x=>x[0]);if(!base.some(w=>w.so>=100))return base;const k=w=>w.so>=100?w.so:1e9;return base.map((w,i)=>[w,i]).sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]).map(x=>x[0])},inTot=()=>act().filter(w=>w.sh!==false),cnt=x=>{const w=S.wallets.find(v=>v.id==x.w);return !w||w.sh!==false},inT=id=>{const w=S.wallets.find(v=>v.id==id);return !w||w.sh!==false},wmx=(k,x)=>k=='all'||(k=='in'?(inT(x.w)||(x.tw&&inT(x.tw))):k=='out'?(!inT(x.w)||(x.tw&&!inT(x.tw))):(x.w==k||x.tw==k)),wm=x=>wmx(R.w,x),qm=x=>{const q=R.q.toLowerCase().trim();if(!q)return true;const w=S.wallets.find(v=>v.id==x.w),tw=S.wallets.find(v=>v.id==x.tw),h=((x.i||'')+' '+x.c+' '+(w?w.n:'')+' '+(tw?tw.n:'')+' '+(x.t=='income'?'pemasukan':x.t=='expense'?'pengeluaran':'transfer')).toLowerCase();return q.split(/\s+/).every(t=>h.includes(t)||(/^\d[\d.]*$/.test(t)&&String(x.a).includes(t.replace(/\./g,''))))};
const AG={off:0,tab:'kat'},BG={},bkey=(d,c)=>d.getFullYear()+'-'+(d.getMonth()+1)+'|'+c,agm=()=>new Date(today.getFullYear(),today.getMonth()+AG.off,1);
const GL=[];
const gs=g=>S.tx.filter(x=>x.g===g.id&&isEff(x)).reduce((s,x)=>s+(x.t=='expense'?x.a:-x.a),0);
const hsw=items=>`<div class="hsw mt-4 flex" role="navigation" aria-label="Bagian">${items.map(([h,l])=>`<a href="#${h}" data-h="${h}">${l}</a>`).join('')}</div>`;
[['#v-tx',[['transaksi','Transaksi'],['statistik','Statistik']]],['#v-st',[['transaksi','Transaksi'],['statistik','Statistik']]],['#v-ag',[['anggaran','Anggaran'],['target','Target'],['plan','Plan']]],['#v-tg',[['anggaran','Anggaran'],['target','Target'],['plan','Plan']]],['#v-pl',[['anggaran','Anggaran'],['target','Target'],['plan','Plan']]]].forEach(([s,i])=>$(s+' header').children[0].insertAdjacentHTML('afterend',hsw(i)));
const pdate=v=>v?new Date(v+'T00:00:00'):null,ymd2=d=>d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
const isFuture=x=>!!(x&&x.d&&ymd2(x.d)>ymd2(today));
const isEff=x=>!isFuture(x);
const effTx=()=>S.tx.filter(isEff);
const CH=new Set();
const vis=t=>CATS[t].filter(n=>!CH.has(t+'|'+n));
const CK={Tagihan:'bill',Tabungan:'saving'};
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],SER=['#293A42','#8E85C6','#B2BAC5','#D6BF9D','#C6CDAE'];
const ST={g:'month',off:0,w:'in',by:'kind',cf:'both',sel:null,kf:false,ok:null,all:false},cmpF=new Intl.NumberFormat('id-ID',{notation:'compact',maximumFractionDigits:1}),cmp=n=>cmpF.format(n);
const nice=v=>{const p=10**Math.floor(Math.log10(v)),f=v/p;return([1,2,3,4,5,6,8,10].find(x=>f<=x+1e-9))*p};
const dl=(d,o)=>d.toLocaleDateString('id-ID',o);
function period(g,off){
  if(g=='week'){const s=new Date(today);s.setDate(s.getDate()-(today.getDay()+6)%7+off*7);const e=new Date(s);e.setDate(s.getDate()+6);return[s,e]}
  const y=today.getFullYear(),m=today.getMonth();
  return g=='month'?[new Date(y,m+off,1),new Date(y,m+off+1,0)]:[new Date(y+off,0,1),new Date(y+off,11,31)];
}
const sumR=(rows,t,a,b)=>rows.filter(x=>x.t==t&&x.d>=a&&x.d<=b).reduce((s,x)=>s+x.a,0);
const plabel=(a,b)=>ST.g=='week'?`${dl(a,{day:'numeric',month:'short'})} \u2013 ${dl(b,{day:'numeric',month:'short',year:'numeric'})}`:ST.g=='month'?dl(a,{month:'long',year:'numeric'}):String(a.getFullYear());
const bal=n=>(n<0?'−':'')+rp(n),mbal=n=>S.hide?MASK:bal(n);
const grp=rows=>{const g=new Map();rows.forEach(x=>{const k=+x.d;if(!g.has(k))g.set(k,[]);g.get(k).push(x)});return [...g].map(([k,l])=>`<section class="card"><div class="flex items-baseline justify-between gap-3"><h3 class="min-w-0 truncate text-body font-semibold">${dayHead(new Date(k))}</h3><p class="num shrink-0 whitespace-nowrap text-caption text-muted">${l.some(x=>x.t!='transfer')?(S.hide?MASK:sgn(l.reduce((s,x)=>s+(x.t=='income'?x.a:x.t=='expense'?-x.a:0),0))):''}</p></div><ul class="mt-1">${l.map(rowHtml).join('')}</ul></section>`).join('')};
const fx=(x,s)=>{if(!x||isFuture(x))return;const w=S.wallets.find(w=>w.id==x.w);if(!w)return;if(x.t=='transfer'){w.b-=s*x.a;const t=S.wallets.find(v=>v.id==x.tw);if(t)t.b+=s*x.a}else w.b+=s*(x.t=='income'?x.a:-x.a)};
function toast(m,u){const t=$('#toast');toast.u=u||null;t.innerHTML=`<span class="${u?'pointer-events-auto ':''}inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-body text-white shadow-lg"><span class="text-accent">${ic('check')}</span>${m}${u?'<button type="button" data-undo class="-mr-2 ml-1 h-9 rounded-full px-3 text-body font-semibold text-accent hover:bg-ink-soft">Urungkan</button>':''}</span>`;t.classList.remove('hidden');t.classList.add('flex');clearTimeout(toast.k);toast.k=setTimeout(()=>{t.classList.add('hidden');t.classList.remove('flex');toast.u=null},u?5000:2400)}
document.addEventListener('click',e=>{if(e.target.closest('[data-undo]')){const f=toast.u;toast.u=null;const t=$('#toast');t.classList.add('hidden');t.classList.remove('flex');clearTimeout(toast.k);if(f)f()}})

/* Warna & nama pendek kategori tunggal (dipakai Home, Transaksi, Anggaran, Pengaturan). */
const SERI=['#8E85C6','#B2BAC5','#D6BF9D','#C6CDAE'];
const CWARNA={'Makanan & Minuman':'#D6BF9D','Transportasi':'#B2BAC5','Rumah Tangga':'#C6CDAE','Tempat Tinggal':'#C6CDAE','Utilitas':'#8E85C6','Langganan Aplikasi':'#8E85C6'};
const cwarna=c=>CWARNA[c]||SERI[[...String(c??'')].reduce((s,ch)=>s+ch.charCodeAt(0),0)%SERI.length];
const CPENDEK={'Makanan & Minuman':'Makanan','Pakaian & Aksesori':'Pakaian','Langganan Aplikasi':'Langganan'};
const cpendek=c=>CPENDEK[c]||c;
const cwarnaUnik=cats=>{const pakai=new Set();return cats.map(c=>{let w=c=='Lainnya'?'#293A42':cwarna(c);if(pakai.has(w))w=[...SERI,'#293A42'].find(v=>!pakai.has(v))||w;pakai.add(w);return w})};

/* Event bus ringan untuk sinkronisasi antar view/modul. */
const BUS=(()=>{const M=new Map();return{
  on(ev,fn){if(!M.has(ev))M.set(ev,new Set());M.get(ev).add(fn);return()=>M.get(ev).delete(fn)},
  emit(ev,data){const l=M.get(ev);if(l)l.forEach(fn=>{try{fn(data)}catch(e){console.error(e)}})}
}})();

/* Pengelola tema: auto / light / dark, tersimpan di localStorage (wl_theme). */
const THEME_KEY='wl_theme';
const themeMQ=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):{matches:false};
function getTheme(){try{const v=localStorage.getItem(THEME_KEY);return v=='light'||v=='dark'?v:'auto'}catch(_){return 'auto'}}
function resolveTheme(mode){return mode=='light'||mode=='dark'?mode:(themeMQ.matches?'dark':'light')}
function applyTheme(mode){
  const m=mode||getTheme(),eff=resolveTheme(m);
  document.documentElement.dataset.theme=eff;
  document.documentElement.dataset.themePref=m;
  const mc=document.querySelector('meta[name="theme-color"]');
  if(mc)mc.setAttribute('content',eff=='dark'?'#0B1014':'#1A262E');
  const cs=document.querySelector('meta[name="color-scheme"]');
  if(cs)cs.setAttribute('content',eff);
  BUS.emit('theme:change',{mode:m,effective:eff});
}
function setTheme(mode){
  const m=mode=='light'||mode=='dark'?mode:'auto';
  try{localStorage.setItem(THEME_KEY,m)}catch(_){}
  applyTheme(m);
}
if(themeMQ.addEventListener)themeMQ.addEventListener('change',()=>{if(getTheme()=='auto')applyTheme('auto')});
applyTheme();

/* Focus trap bersama untuk dialog/sheet modal yang sedang terbuka paling atas. */
function topDialog(){
  const els=[...document.querySelectorAll('[role="dialog"]:not(.hidden),[aria-modal="true"]:not(.hidden)')].filter(el=>el.offsetParent!==null||getComputedStyle(el).position=='fixed'&&!el.classList.contains('hidden'));
  return els.length?els[els.length-1]:null;
}
document.addEventListener('keydown',e=>{
  if(e.key!='Tab')return;
  const dlg=topDialog();if(!dlg)return;
  const focusable=[...dlg.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.offsetParent!==null);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&(document.activeElement===first||!dlg.contains(document.activeElement))){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});

