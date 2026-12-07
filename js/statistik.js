/* View Statistik (#v-st). */
function kindGroups(bc){return ['expense','bill','debt','saving','investment'].map(k=>{const ch=Object.entries(bc).filter(([n,v])=>v>0&&(CK[n]||'expense')==k).sort((a,b)=>b[1]-a[1]);return{k,n:KLAB[k],v:ch.reduce((s,x)=>s+x[1],0),ch}}).filter(g=>g.v>0).sort((a,b)=>b.v-a.v)}
document.addEventListener('click',e=>{const sb=e.target.closest('[data-sb]');if(sb){ST.by=sb.dataset.sb;renderStats()}});
function renderStats(){
  if(!['in','out','all'].includes(ST.w)&&!S.wallets.some(w=>w.id==ST.w))ST.w='in';
  const [a,b]=period(ST.g,ST.off),[pa,pb]=period(ST.g,ST.off-1),all=S.tx.filter(x=>wmx(ST.w,x)),lab=plabel(a,b);
  const inc=sumR(all,'income',a,b),out=sumR(all,'expense',a,b),pi=sumR(all,'income',pa,pb),po=sumR(all,'expense',pa,pb);
  document.querySelectorAll('[data-sg]').forEach(x=>x.setAttribute('aria-selected',x.dataset.sg==ST.g));
  $('#slabel').textContent=lab;$('#snext').disabled=ST.off>=0;
  $('#sfsel').innerHTML=[['in','MyWallet'],['out','Additional Wallet'],['all','Semua wallet'],...S.wallets.map(w=>[w.id,w.n+(w.ar?' (arsip)':'')])].map(([k,l])=>`<option value="${k}"${ST.w==k?' selected':''}>${esc(l)}</option>`).join('');
  const dlt=(c,p)=>{if(!p)return 'Belum ada pembanding';const d=(c-p)/p*100;return `${d>=0?'\u2191':'\u2193'} ${Math.abs(d).toFixed(1).replace('.',',')}% vs ${ST.g=='week'?'minggu':ST.g=='month'?'bulan':'tahun'} lalu`};
  $('#sin').textContent=rp(inc);$('#sout').textContent=rp(out);$('#sdin').textContent=dlt(inc,pi);$('#sdout').textContent=dlt(out,po);
  $('#snet').textContent=`Selisih ${sgn(inc-out)} pada periode ini`;
  const dim=new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),mlab=dl(a,{month:'long',year:'numeric'});
  const bk=ST.g=='year'?MON.map((m,i)=>[new Date(a.getFullYear(),i,1),new Date(a.getFullYear(),i+1,0),m,dl(new Date(a.getFullYear(),i,1),{month:'long',year:'numeric'})]):ST.g=='week'?[...Array(7)].map((_,i)=>{const d=new Date(a);d.setDate(a.getDate()+i);return[d,d,dl(d,{weekday:'short'}),dl(d,{weekday:'long',day:'numeric',month:'long'})]}):[...Array(Math.ceil(dim/7))].map((_,i)=>{const s=i*7+1,e=Math.min(s+6,dim),r=s==e?String(s):s+'\u2013'+e;return[new Date(a.getFullYear(),a.getMonth(),s),new Date(a.getFullYear(),a.getMonth(),e),r,r+' '+mlab]});
  const data=bk.map(([x,y])=>({i:sumR(all,'income',x,y),o:sumR(all,'expense',x,y)})),cf=ST.cf;
  const ak=[ST.g,ST.off,ST.w,cf].join('|'),an=ak!==ST._ak;ST._ak=ak;
  document.querySelectorAll('[data-sc]').forEach(x=>x.setAttribute('aria-selected',x.dataset.sc==cf));
  let sel=ST.sel;if(sel==null||sel>=bk.length){sel=-1;data.forEach((d,i)=>{if(d.i||d.o)sel=i});if(sel<0)sel=bk.length-1}
  const ch=$('#schart'),sdet=$('#sdet');ch.setAttribute('aria-label',`Pemasukan ${rp(inc)} dan pengeluaran ${rp(out)} pada ${lab}`);
  const has=cf=='in'?inc:cf=='out'?out:inc||out;
  if(!has){ch.innerHTML=`<p class="py-10 text-center text-body text-muted">${cf=='in'?'Belum ada pemasukan':cf=='out'?'Belum ada pengeluaran':'Belum ada transaksi'} pada periode ini.</p>`;sdet.classList.add('hidden')}
  else{
    sdet.classList.remove('hidden');
    const W=320,H=190,L=42,B=26,T=10,Rr=4,ih=H-T-B,n=bk.length,mx=nice(Math.max(1,...data.flatMap(d=>cf=='both'?[d.i,d.o]:cf=='out'?[d.o]:[d.i]))),step=(W-L-Rr)/n,bw=cf=='both'?Math.min(22,step*.36):Math.min(30,step*.56),lf=n>9?10:11;
    let s=`<svg viewBox="0 0 ${W} ${H}" class="w-full">`;
    s+=`<rect x="${L+step*sel+2}" y="2" width="${step-4}" height="${H-4}" rx="8" fill="#F2F2EE"/>`;
    [0,.5,1].forEach(f=>{const y=T+ih*(1-f);s+=`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" stroke="#EAEAE7"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="#5F6A71">${f?cmp(mx*f):0}</text>`});
    data.forEach((d,i)=>{const x0=L+step*i,cx=x0+step/2,on=i==sel;
      const bars=cf=='both'?[[d.i,'#1A262E',cx-bw-1],[d.o,'#8E85C6',cx+1]]:cf=='out'?[[d.o,'#8E85C6',cx-bw/2]]:[[d.i,'#1A262E',cx-bw/2]];
      bars.forEach(([v,c,x])=>{if(v){const h=Math.max(3,v/mx*ih);s+=`<rect${an?' class="bar"':''} x="${x}" y="${T+ih-h}" width="${bw}" height="${h}" rx="3" fill="${c}"/>`}});
      s+=`<text x="${cx}" y="${H-8}" text-anchor="middle" font-size="${lf}" font-weight="${on?600:400}" fill="${on?'#1A262E':'#5F6A71'}">${bk[i][2]}</text>`;
      s+=`<rect data-bi="${i}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(bk[i][3])}: pemasukan ${rp(d.i)}, pengeluaran ${rp(d.o)}" x="${x0}" y="0" width="${step}" height="${H}" fill="transparent" style="cursor:pointer"/>`});
    ch.innerHTML=s+'</svg>';
    const sd=data[sel],
  pf=v=>Math.abs(v).toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1})+'%',
  row=(c,l,v,p)=>`<li class="flex items-center justify-between gap-3"><span class="flex min-w-0 items-center gap-2 text-muted"><i class="h-2 w-2 shrink-0 rounded-full" style="background:${c}"></i><span class="min-w-0">${l}${p?`<span class="block text-micro">${p}</span>`:''}</span></span><span class="num font-semibold">${v}</span></li>`,
  net=sd.i-sd.o,
  // mode "both": persentase terhadap pemasukan; mode tunggal: porsi terhadap total periode
  pOut=cf=='both'?(sd.i?pf(sd.o/sd.i*100)+' dari pemasukan':''):(out?pf(sd.o/out*100)+' dari total periode':''),
  pIn=cf=='in'&&inc?pf(sd.i/inc*100)+' dari total periode':'',
  pNet=sd.i?(net<0?'Melebihi pemasukan ':'')+pf(net/sd.i*100)+' dari pemasukan':'';
sdet.innerHTML=`<p class="text-caption font-medium">${esc(bk[sel][3])}</p>${cf=='both'&&(sd.i||sd.o)?`<div class="mt-2 flex h-2.5 gap-1" role="img" aria-label="Pengeluaran ${sd.i?pf(sd.o/sd.i*100)+' dari pemasukan':'tanpa pemasukan'}">${sd.i?`<span style="flex:${sd.i};background:#1A262E;border-radius:3px"></span>`:''}${sd.o?`<span style="flex:${sd.o};background:#8E85C6;border-radius:3px"></span>`:''}</div>`:''}<ul class="mt-2 space-y-1.5 text-body">${cf!='out'?row('#1A262E','Pemasukan',rp(sd.i),pIn):''}${cf!='in'?row('#8E85C6','Pengeluaran',rp(sd.o),pOut):''}${cf=='both'?`<li class="flex items-center justify-between gap-3 border-t border-white pt-1.5"><span class="text-muted">Selisih${pNet?`<span class="block text-micro">${pNet}</span>`:''}</span><span class="num font-semibold${net<0?' text-danger':''}">${sgn(net)}</span></li>`:''}</ul>`;    if(ST.kf){ST.kf=false;const f=ch.querySelector(`[data-bi="${sel}"]`);if(f)f.focus()}
  }
  const ex=all.filter(x=>x.t=='expense'&&x.d>=a&&x.d<=b),bc={};ex.forEach(x=>bc[x.c]=(bc[x.c]||0)+x.a);
  const byKind=ST.by!='cat';document.querySelectorAll('[data-sb]').forEach(b=>b.setAttribute('aria-selected',b.dataset.sb==(byKind?'kind':'cat')));
  const kg=kindGroups(bc),KC={expense:'#293A42',bill:'#8E85C6',debt:'#B2BAC5',saving:'#D6BF9D',investment:'#C6CDAE'};
  const dotc=c=>`<i class="h-2.5 w-2.5 shrink-0 rounded-full" style="background:${c}"></i>`,pc=v=>Math.round(v/out*100),
    bar=(v,c)=>`<div class="flex items-center gap-2"><div class="h-1.5 flex-1 rounded-full bg-track"><div class="${an?'grow-x ':''}h-full rounded-full" style="width:${Math.max(1.5,v/out*100)}%;background:${c}"></div></div><span class="num w-9 shrink-0 text-right text-caption text-muted">${pc(v)}%</span></div>`;
  if(!out){$('#sbar').innerHTML='';$('#scats').innerHTML='<li class="text-body text-muted">Belum ada pengeluaran pada periode ini.</li>'}
  else{
    $('#sbar').innerHTML=`<div class="flex items-baseline justify-between gap-3"><span class="text-caption text-muted">Total pengeluaran</span><span class="kpi-h num">${rp(out)}</span></div><div class="mt-3 flex h-3.5 gap-1" role="img" aria-label="Komposisi pengeluaran: ${kg.map(g=>g.n+' '+pc(g.v)+'%').join(', ')}">${kg.map(g=>`<span${an?' class="grow-x"':''} style="flex:${g.v};background:${KC[g.k]};border-radius:3px;min-width:4px"></span>`).join('')}</div>`;
    if(byKind){
      const op=new Set(ST.ok||(kg[0]?[kg[0].k]:[]));
      $('#scats').innerHTML=kg.map(g=>{const o=op.has(g.k);return `<li class="border-b border-line py-1 last:border-0"><button type="button" data-gk="${g.k}" aria-expanded="${o}" class="flex min-h-[56px] w-full items-center justify-between gap-3 text-left"><span class="flex min-w-0 items-center gap-3">${dotc(KC[g.k])}<span class="min-w-0"><span class="block truncate font-medium">${g.n}</span><span class="block text-caption text-muted">${pc(g.v)}% · ${g.ch.length} kategori</span></span></span><span class="flex shrink-0 items-center gap-2"><span class="num font-semibold">${rp(g.v)}</span><svg class="h-4 w-4 text-muted transition-transform ${o?'rotate-180':''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></button><ul class="space-y-3 pb-3 pl-5 pt-1" ${o?'':'hidden'}>${g.ch.map(([n,v])=>`<li><button type="button" data-cat="${esc(n)}" aria-label="Lihat transaksi ${esc(n)}" class="-mx-2 block w-[calc(100%+16px)] rounded-xl px-2 py-2 text-left hover:bg-chip/60"><div class="flex items-center justify-between gap-3 text-body"><span class="min-w-0 truncate text-muted">${esc(n)}</span><span class="flex shrink-0 items-center gap-1"><span class="num">${rp(v)}</span><svg class="h-4 w-4 shrink-0 text-muted-soft" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span></div><div class="mt-1">${bar(v,KC[g.k])}</div></button></li>`).join('')}</ul></li>`}).join('');
    }else{
      const all2=Object.entries(bc).filter(([n,v])=>v>0).sort((x,y)=>y[1]-x[1]),sh=ST.all?all2:all2.slice(0,6);
      $('#scats').innerHTML=`<li class="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted">${kg.map(g=>`<span class="flex items-center gap-1.5">${dotc(KC[g.k])}${g.n}</span>`).join('')}</li>`+sh.map(([n,v])=>{const c=KC[CK[n]||'expense'];return `<li class="border-b border-line last:border-0"><button type="button" data-cat="${esc(n)}" aria-label="Lihat transaksi ${esc(n)}" class="block w-full rounded-xl py-3 text-left hover:bg-chip/60"><div class="flex items-center justify-between gap-3 text-body"><span class="flex min-w-0 items-center gap-2">${dotc(c)}<span class="truncate">${esc(n)}</span></span><span class="flex shrink-0 items-center gap-1"><span class="num font-medium">${rp(v)}</span><svg class="h-4 w-4 shrink-0 text-muted-soft" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span></div><div class="mt-1.5 pl-[18px]">${bar(v,c)}</div></button></li>`}).join('')+(all2.length>6?`<li class="pt-2"><button type="button" data-sall class="h-11 w-full rounded-full bg-chip text-body font-medium">${ST.all?'Tampilkan lebih sedikit':'Lihat semua ('+all2.length+' kategori)'}</button></li>`:'');
    }
  }
  const dn=Math.max(1,Math.round((Math.min(+b,+today)-a)/864e5)+1),big=ex.slice().sort((x,y)=>y.a-x.a)[0];
  $('#savg').textContent=rp(out/dn);$('#scnt').textContent=all.filter(x=>x.t!='transfer'&&x.d>=a&&x.d<=b).length;
  $('#sbig').innerHTML=big?`<a href="#detail-${big.id}" class="hover:underline">${esc(big.i||big.c)}</a>`:'\u2014';$('#sbigamt').textContent=big?rp(big.a):'';
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-sg]');if(g){ST.g=g.dataset.sg;ST.off=0;ST.sel=null;renderStats();return}
  const w=e.target.closest('[data-sw]');if(w){ST.w=w.dataset.sw;ST.sel=null;renderStats();return}
  const c=e.target.closest('[data-sc]');if(c){ST.cf=c.dataset.sc;renderStats();return}
  const bi=e.target.closest('[data-bi]');if(bi){ST.sel=+bi.dataset.bi;renderStats();return}
  if(e.target.closest('#sprev')){ST.off--;ST.sel=null;renderStats();return}
  if(e.target.closest('#snext')&&ST.off<0){ST.off++;ST.sel=null;renderStats()}
});
document.addEventListener('click',e=>{
  const gk=e.target.closest('[data-gk]');if(gk){const cur=new Set(ST.ok||[...document.querySelectorAll('[data-gk][aria-expanded=true]')].map(x=>x.dataset.gk));cur.has(gk.dataset.gk)?cur.delete(gk.dataset.gk):cur.add(gk.dataset.gk);ST.ok=[...cur];renderStats();return}
  if(e.target.closest('[data-sall]')){ST.all=!ST.all;renderStats()}
});
document.addEventListener('change',e=>{if(e.target.id=='sfsel'){ST.w=e.target.value;ST.sel=null;renderStats()}else if(e.target.id=='tfws'){R.w=e.target.value;renderTx()}});
document.addEventListener('keydown',e=>{const bi=e.target.closest&&e.target.closest('[data-bi]');if(bi&&(e.key=='Enter'||e.key==' ')){e.preventDefault();ST.sel=+bi.dataset.bi;ST.kf=true;renderStats()}});
