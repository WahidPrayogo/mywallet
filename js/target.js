/* View Target (#v-tg): daftar target, form target, setoran. */
function renderTg(){
  const tot=GL.reduce((s,g)=>s+gs(g),0),tt=GL.reduce((s,g)=>s+g.t,0);
  // Sisa dihitung per target, supaya kelebihan setoran di satu target tidak menutupi target lain
  const left=GL.reduce((s,g)=>s+Math.max(0,g.t-gs(g)),0),pct=tt?Math.max(0,Math.min(100,Math.floor((tt-left)/tt*100))):0;
  // Tenggat terdekat di atas, tanpa tenggat setelahnya, yang tercapai paling bawah
  const list=[...GL].sort((a,b)=>(gs(a)>=a.t)-(gs(b)>=b.t)||(a.d?+a.d:8.64e15)-(b.d?+b.d:8.64e15));
  $('#tgsaved').textContent=mrp(tot);$('#tgbar').style.width=pct+'%';
  $('#tgtotal').textContent=mrp(tt);requestAnimationFrame(fitAll);
  $('#tgsub').textContent=!GL.length?'Belum ada target':left?`${pct}% tercapai`+(S.hide?'':`, kurang ${rp(left)}`)+` dari ${GL.length} target`:`Semua target tercapai (${GL.length} target)`;
  $('#tglist').innerHTML=GL.length?list.map(g=>{
    const s=gs(g),p=Math.max(0,Math.min(1,s/g.t)),pc=Math.floor(p*100),rem=Math.max(0,g.t-s),done=s>=g.t;let next='';
    if(!done){
      if(!g.d)next=`<button data-gedit="${g.id}" class="mt-2 inline-flex min-h-11 items-center text-left text-caption font-medium underline underline-offset-4">Atur tenggat untuk lihat setoran per bulan</button>`;
      else{const ml=(g.d.getFullYear()-today.getFullYear())*12+g.d.getMonth()-today.getMonth();next=`<p class="mt-4 text-caption">${ml>0?`Sisihkan ${mrp(Math.ceil(rem/ml/1000)*1000)} per bulan sampai tenggat.`:'Tenggat sudah dekat atau terlewat.'}</p>`}
    }
    return `<li class="rounded-card bg-lavender p-5"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><h2 class="truncate text-title">${esc(g.n)}</h2>${done?'<p class="text-caption font-medium text-success">Tercapai</p>':''}</div><button data-gedit="${g.id}" aria-label="Ubah ${esc(g.n)}" class="-m-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/50">${ic('edit',18)}</button></div><div class="mt-3 flex items-center gap-4"><div class="relative h-[78px] w-[78px] shrink-0"><svg viewBox="0 0 78 78" class="-rotate-90" role="img" aria-label="Progres ${pc} persen"><circle cx="39" cy="39" r="35" fill="none" stroke="var(--ring-track)" stroke-width="8"/><circle cx="39" cy="39" r="35" fill="none" stroke="var(--ring-ink)" stroke-width="8" stroke-linecap="round" class="ring" stroke-dasharray="219.9" stroke-dashoffset="${(219.9*(1-p)).toFixed(1)}"/></svg><span class="absolute inset-0 grid place-items-center text-[20px] font-semibold">${pc}%</span></div><div class="min-w-0 flex-1"><p class="truncate text-micro text-muted">${g.d?'Target: '+dl(g.d,{month:'long',year:'numeric'}):'Tanpa tenggat'}</p><p data-fit="24-12" class="mt-1 whitespace-nowrap text-kpi num">${mrp(s)}</p><p data-fit="12-10" class="num whitespace-nowrap text-caption text-muted">dari ${mrp(g.t)}</p></div></div>${next}<div class="mt-4 grid ${done?'grid-cols-1':'grid-cols-2'} gap-3"><a href="#target-${g.id}" class="btn bg-white/60 text-ink hover:bg-white/80">Rincian</a>${done?'':`<button data-gadd="${g.id}" class="btn-dark">Setor</button>`}</div></li>`}).join(''):`<li class="card py-10 text-center md:col-span-2 lg:col-span-3"><p class="text-body font-medium">Belum ada target</p><p class="mt-1 text-caption text-muted">Buat target pertama, misalnya dana darurat atau liburan.</p></li>`;
}
function goalForm(g,btn){
  openG({title:g?'Ubah target':'Tambah target',fields:[{k:'n',l:'Nama target',t:'text',v:g?g.n:'',ph:'Mis. Liburan ke Bali'},{k:'t',l:'Nominal target',t:'money',v:g?g.t:0},{k:'d',l:'Tanggal target (opsional)',t:'date',v:g?ymd2(g.d):''}],ok:g?'Simpan perubahan':'Simpan target',del:g?'Hapus target':null,
    save:v=>{if(!v.n)return 'Isi nama target.';if(v.t<=0)return 'Isi nominal target lebih dari 0.';const d=pdate(v.d);if(d&&d<today&&!(g&&g.d&&+g.d==+d))return 'Tanggal target tidak boleh sudah lewat.';
      if(g){Object.assign(g,{n:v.n,t:v.t,d})}else GL.push({id:crypto.randomUUID(),n:v.n,t:v.t,d,items:[]});API.goal(g||GL[GL.length-1]);renderTg();renderGd();toast(g?'Target diperbarui':'Target ditambahkan')},
    remove:()=>{API.goalDel(g.id);S.tx.forEach(x=>{if(x.g===g.id)delete x.g});GL.splice(GL.indexOf(g),1);renderTg();if(location.hash.startsWith('#target-'))location.hash='target';toast('Target dihapus')}},btn);
}
function setor(g,btn){
  const ws=act();if(!ws.length){toast('Tambahkan atau aktifkan wallet terlebih dahulu');return}
  openG({title:'Setor ke '+g.n,sub:`Sisa target ${rp(Math.max(0,g.t-gs(g)))}`,fields:[{k:'a',l:'Nominal setoran',t:'money',v:0},{k:'w',l:'Dari wallet',t:'chips',opts:ws.map(w=>[w.id,w.n]),v:ws[0].id}],ok:'Setor',
    save:v=>{if(v.a<=0)return 'Isi nominal lebih dari 0.';const x={id:crypto.randomUUID(),t:'expense',a:v.a,w:v.w,c:'Tabungan',i:'Setoran '+g.n,d:today,g:g.id};S.tx.unshift(x);fx(x,1);API.tx(x);renderTg();renderGd();renderHero();renderList();toast('Setoran tersimpan')}},btn);
}
