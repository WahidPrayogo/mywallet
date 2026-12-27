/* Sheet form generik (openG/closeG/saveG) yang dipakai anggaran, target, kategori, dan hapus wallet. */
let GS=null;
function openG(o,btn){
  GS={o,opener:btn,v:{},armed:false};
  $('#g-title').textContent=o.title;$('#g-sub').textContent=o.sub||'';
  $('#g-fields').innerHTML=o.fields.map(f=>{const id='gf-'+f.k;
    if(f.t=='chips'){GS.v[f.k]=f.v;return `<div><p class="text-caption font-medium text-muted">${f.l}</p><div class="mt-2 flex flex-wrap gap-2" role="group" data-gk="${f.k}">${f.opts.map(([v,l])=>`<button class="chipbtn" data-gv="${v}" aria-pressed="${f.v==v}">${esc(l)}</button>`).join('')}</div></div>`}
    if(f.t=='select')return `<div><label for="${id}" class="text-caption font-medium text-muted">${f.l}</label><select id="${id}" class="field sel mt-1">${f.opts.map(([v,l])=>`<option value="${esc(v)}"${f.v==v?' selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
    if(f.t=='icons'){GS.v[f.k]=f.v;return `<div><p class="text-caption font-medium text-muted">${f.l}</p><div class="mt-2 grid grid-cols-6 gap-2" role="group" aria-label="${f.l}" data-gk="${f.k}">${ICONS.map(n=>`<button type="button" class="icobtn" data-gv="${n}" aria-pressed="${f.v==n}" aria-label="${ICOL[n]}" title="${ICOL[n]}">${ic(n,20)}</button>`).join('')}</div></div>`}
    if(f.t=='money')return `<div><label for="${id}" class="text-caption font-medium text-muted">${f.l}</label><div class="mt-1 flex items-baseline gap-2"><span class="text-kpi text-muted-soft">Rp</span><input id="${id}" data-money inputmode="numeric" autocomplete="off" placeholder="0" class="w-full bg-transparent text-kpi num outline-none placeholder:text-track" value="${f.v?(+f.v).toLocaleString('id-ID'):''}"></div>${f.hint?`<div id="${id}-hint" class="mt-3"></div>`:''}</div>`;
    return `<div><label for="${id}" class="text-caption font-medium text-muted">${f.l}</label><input id="${id}" type="${f.t}" class="field mt-1" value="${esc(f.v||'')}" placeholder="${f.ph||''}" maxlength="40"></div>`}).join('');
  const dg=t=>/^(ya, )?hapus/i.test(t||''),okb=$('#g-ok');okb.className='mt-3 w-full '+(dg(o.ok)?'btn bg-danger text-white hover:brightness-95':'btn-dark');okb.textContent=o.ok;
  const RD=(el,t)=>{el.className='btn mt-2 w-full '+(dg(t)?'bg-danger text-white hover:brightness-95':'bg-chip text-danger')+(t?'':' hidden');el.textContent=t||''};RD($('#g-del'),o.del);RD($('#g-del2'),o.del2);
  $('#g-err').textContent='';$('#gsheet').classList.remove('hidden');
  if(o.onInput)o.onInput(readG());
  setTimeout(()=>{const i=$('#g-fields input');if(i)i.focus()},50);
}
function closeG(){$('#gsheet').classList.add('hidden');if(GS&&GS.opener)GS.opener.focus();GS=null}
function readG(){
  const v={};if(!GS)return v;
  GS.o.fields.forEach(f=>{if(f.t=='chips'||f.t=='icons')v[f.k]=GS.v[f.k];else{const el=$('#gf-'+f.k);const x=el?el.value:'';v[f.k]=f.t=='money'?+(x.replace(/\D/g,'')||0):f.t=='date'?x:x.trim()}});
  return v;
}
function saveG(){
  const v=readG();
  const err=GS.o.save(v);if(err){$('#g-err').textContent=err;return}closeG();
}
document.addEventListener('click',e=>{
  const T=s=>e.target.closest(s);
  if(T('[data-gclose]')){closeG();return}
  const c=T('[data-gv]');if(c&&GS){const k=c.parentElement.dataset.gk;GS.v[k]=c.dataset.gv;c.parentElement.querySelectorAll('[data-gv]').forEach(x=>x.setAttribute('aria-pressed',x===c));return}
  if(T('#g-ok')){saveG();return}
  if(T('#g-del2')){const r=GS.o.remove2;closeG();if(r)r();return}
  if(T('#g-del')){if(!GS.armed&&!GS.o.noArm){GS.armed=true;$('#g-del').textContent='Ketuk lagi untuk menghapus';return}const r=GS.o.remove;closeG();if(r)r();return}
  if(T('#aprev')){AG.off--;renderAg();return}
  if(T('#anext')){if(AG.off<1){AG.off++;renderAg()}return}
  const b=T('[data-bc]');if(b){editBudget(b.dataset.bc,b);return}
  if(T('#acopy')){copyBudget();return}
  if(T('#gnew')){goalForm(null,T('#gnew'));return}
  const ge=T('[data-gedit]');if(ge){goalForm(GL.find(g=>g.id==ge.dataset.gedit),ge);return}
  const ga=T('[data-gadd]');if(ga)setor(GL.find(g=>g.id==ga.dataset.gadd),ga);
});
$('#g-fields').addEventListener('input',e=>{if(e.target.dataset.money!==undefined){const v=e.target.value.replace(/\D/g,'').slice(0,12);e.target.value=v?(+v).toLocaleString('id-ID'):''}if(GS&&GS.o&&GS.o.onInput)GS.o.onInput(readG())});
document.addEventListener('keydown',e=>{if(!GS)return;if(e.key=='Escape')closeG();else if(e.key=='Enter'&&e.target.closest('#g-fields')&&e.target.type!='date')saveG()});
