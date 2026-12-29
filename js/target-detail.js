/* View detail target (#v-gd) dan rincian estimasi biaya. */
let GID=null;
function renderGd(){
  const g=GL.find(x=>x.id===GID);if(!g)return false;
  const s=gs(g),p=Math.max(0,Math.min(1,s/g.t)),pc=Math.round(p*100),rem=Math.max(0,g.t-s),ml=g.d?(g.d.getFullYear()-today.getFullYear())*12+g.d.getMonth()-today.getMonth():0,done=s>=g.t;
  $('#gdname').textContent=g.n;$('#gddate').textContent=g.d?'Target: '+dl(g.d,{month:'long',year:'numeric'}):'Tanpa tenggat';
  $('#gdsaved').textContent=mrp(s);$('#gdof').textContent=`dari ${mrp(g.t)} (${pc}%)`;$('#gdbar').style.width=pc+'%';
  $('#gdrem').textContent=done?'Tercapai':mrp(rem);
  $('#gdper').textContent=done?'-':g.d?(ml>0?mrp(Math.ceil(rem/ml/1000)*1000):'Segera'):'Tanpa tenggat';
  requestAnimationFrame(fitAll);
  const it=g.items||[],tmin=it.reduce((a,i)=>a+i.min,0),tmax=it.reduce((a,i)=>a+i.max,0),same=tmin==tmax;
  $('#gdest').innerHTML=it.length?it.map(i=>`<li class="border-b border-line last:border-0"><button data-gi="${i.id}" class="flex w-full items-center justify-between gap-3 rounded-xl py-3 text-left hover:bg-chip/60"><span class="min-w-0 truncate text-body font-medium">${esc(i.n)}</span><span class="num shrink-0 whitespace-nowrap text-body text-muted">${S.hide?MASK:i.min==i.max?rp(i.min):`Rp ${cmp(i.min)} \u2013 ${cmp(i.max)}`}</span></button></li>`).join(''):'<li class="py-4 text-body text-muted">Belum ada rincian. Tambahkan komponen biaya, misalnya tiket, penginapan, atau perlengkapan.</li>';
  $('#gdsum').innerHTML=it.length?`<div class="mt-3 border-t border-line pt-3"><div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-body"><span class="text-muted">Total estimasi</span><span class="num whitespace-nowrap font-semibold">${S.hide?MASK:same?rp(tmin):`Rp ${cmp(tmin)} \u2013 ${cmp(tmax)}`}</span></div><div class="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-body"><span class="text-muted">Target saat ini</span><span class="num whitespace-nowrap font-semibold">${mrp(g.t)}</span></div><p class="mt-2 text-caption text-muted">${g.t>=tmax?'Target sudah menutup estimasi maksimum.':g.t>=tmin?'Target menutup estimasi minimum, belum maksimum.':'Target masih di bawah estimasi minimum.'}</p><div class="mt-3 grid gap-2 ${same?'grid-cols-1':'grid-cols-2'}"><button data-use="min" class="inline-flex h-10 items-center justify-center rounded-full bg-chip px-3 text-caption font-medium">${same?'Jadikan target':'Target = minimum'}</button>${same?'':'<button data-use="max" class="inline-flex h-10 items-center justify-center rounded-full bg-chip px-3 text-caption font-medium">Target = maksimum</button>'}</div></div>`:'';
  const hist=S.tx.filter(x=>x.g===g.id).sort((a,b)=>b.d-a.d),futC=hist.filter(isFuture).length;
  $('#gdhc').textContent=`${hist.length-futC} transaksi${futC?` · ${futC} terjadwal`:''}`;
  $('#gdhist').innerHTML=hist.length?hist.map(x=>{const fut=isFuture(x);return `<li class="border-b border-line last:border-0"><a href="#detail-${x.id}" class="flex items-center gap-3 rounded-xl py-3 hover:bg-chip/60${(S.flash||[]).includes(x.id)?' flash':''}"><span class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-tile bg-chip text-muted-soft${fut?' opacity-65':''}">${ic('target',18)}</span><div class="min-w-0 flex-1"><p class="truncate text-body font-medium${fut?' text-muted':''}">${x.t=='expense'?'Setoran':'Penarikan'}</p><p class="flex min-w-0 items-center gap-1.5 text-micro text-muted"><span class="truncate">${dayHead(x.d)} \u00b7 ${esc((S.wallets.find(w=>w.id==x.w)||{n:'?'}).n)}</span>${fut?'<span class="inline-flex h-4 shrink-0 items-center rounded-full bg-info-soft px-1.5 text-[10px] font-semibold text-info">Terjadwal</span>':''}</p></div><p class="num shrink-0 whitespace-nowrap text-body font-medium${fut?' text-muted':''}">${S.hide?MASK:(x.t=='expense'?'+':'\u2212')+rp(x.a)}</p></a></li>`}).join(''):'<li class="py-4 text-body text-muted">Belum ada setoran. Ketuk Setor tabungan untuk memulai.</li>';
  return true;
}
function itemForm(g,it,btn){
  openG({title:it?'Ubah rincian':'Tambah rincian',sub:g.n,fields:[{k:'n',l:'Nama biaya',t:'text',v:it?it.n:'',ph:'Mis. Tiket pesawat'},{k:'a',l:'Estimasi minimum',t:'money',v:it?it.min:0},{k:'b',l:'Estimasi maksimum (opsional)',t:'money',v:it&&it.max>it.min?it.max:0}],ok:it?'Simpan perubahan':'Simpan rincian',del:it?'Hapus rincian':null,
    save:v=>{if(!v.n)return 'Isi nama biaya.';if(v.a<=0)return 'Isi estimasi minimum lebih dari 0.';if(v.b&&v.b<v.a)return 'Maksimum tidak boleh lebih kecil dari minimum.';const o={n:v.n,min:v.a,max:v.b||v.a};g.items=g.items||[];if(it)Object.assign(it,o);else g.items.push({id:crypto.randomUUID(),...o});API.item(g,it||g.items[g.items.length-1]);renderGd();toast('Rincian disimpan')},
    remove:()=>{API.itemDel(it.id);g.items.splice(g.items.indexOf(it),1);renderGd();toast('Rincian dihapus')}},btn);
}
document.addEventListener('click',e=>{
  const T=s=>e.target.closest(s);
  if(T('#gdback')){if(moved)history.back();else location.hash='target';return}
  const g=GL.find(x=>x.id===GID);if(!g||location.hash!=='#target-'+GID)return;
  if(T('#gdsetor')){setor(g,T('#gdsetor'));return}
  if(T('#gdedit')){goalForm(g,T('#gdedit'));return}
  if(T('#gdadd')){itemForm(g,null,T('#gdadd'));return}
  const gi=T('[data-gi]');if(gi){itemForm(g,g.items.find(i=>i.id===gi.dataset.gi),gi);return}
  const u=T('[data-use]');if(u){g.t=(g.items||[]).reduce((a,i)=>a+(u.dataset.use=='max'?i.max:i.min),0);API.goal(g);renderGd();renderTg();toast('Target diubah menjadi '+rp(g.t))}
});
