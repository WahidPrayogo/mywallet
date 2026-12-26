/* View Masuk/Daftar (#authv), sesi, mode demo lokal, dan boot aplikasi. */
let signup=false;
const SESSION_MAX_MS=12*60*60*1000; // ganti sesuai kebutuhan, mis. 7*24*60*60*1000
const LOGIN_KEY='wl_login_at';
let wlNotice='';

/* Banner pesan: t = teks (kosong = sembunyikan), ok = true untuk pesan berhasil */
const authMsg=(t,ok)=>{
  const m=$('#auth-msg');
  $('#auth-msg-text').textContent=t||'';
  m.classList.toggle('hidden',!t);
  m.classList.toggle('flex',!!t);
  m.classList.toggle('auth-msg-ok',!!ok);
  m.classList.toggle('auth-msg-err',!ok);
  $('#auth-msg-ic-err').classList.toggle('hidden',!!ok);
  $('#auth-msg-ic-ok').classList.toggle('hidden',!ok);
};

/* Tombol utama: spinner saat memproses */
function authBusy(on){
  $('#auth-go').disabled=on;
  $('#auth-spin').classList.toggle('hidden',!on);
  $('#auth-go-arrow').classList.toggle('hidden',on);
}

/* Kekuatan sandi (0-3), hanya tampil saat Daftar */
function authStrength(){
  const v=$('#auth-pass').value;
  let s=0;
  if(v.length>=6)s=1;
  if(v.length>=8&&/[a-zA-Z]/.test(v)&&/\d/.test(v))s=2;
  if(v.length>=10&&/[a-z]/.test(v)&&/[A-Z]/.test(v)&&/[\d\W]/.test(v))s=3;
  document.querySelectorAll('#auth-strength [data-seg]').forEach((el,i)=>{
    el.classList.toggle('bg-ink',i<s);
    el.classList.toggle('bg-track',i>=s);
  });
  $('#auth-strength-label').textContent=
    !v?'Gunakan huruf dan angka agar lebih kuat.':
    s==0?'Terlalu pendek, minimal 6 karakter.':
    s==1?'Sandi lemah.':
    s==2?'Sandi cukup kuat.':'Sandi kuat.';
}

function authMode(s){
  signup=s;
  $('#auth-title').textContent=s?'Daftar':'Masuk';
  $('#auth-sub').textContent=s?'Buat akun agar datamu tersimpan aman di semua perangkat.':'Masuk untuk melihat data keuanganmu di semua perangkat.';
  $('#auth-go-label').textContent=s?'Daftar':'Masuk';
  $('#auth-switch-q').textContent=s?'Sudah punya akun?':'Belum punya akun?';
  $('#auth-switch').textContent=s?'Masuk':'Daftar';
  $('#auth-pass').autocomplete=s?'new-password':'current-password';
  $('#auth-pass').placeholder=s?'Buat kata sandi':'Minimal 6 karakter';
  $('#auth-strength').classList.toggle('hidden',!s);
  /* tab pil */
  const ti=$('#auth-tab-in'),tu=$('#auth-tab-up');
  ti.setAttribute('aria-selected',String(!s));tu.setAttribute('aria-selected',String(s));
  ti.className='h-10 flex-1 rounded-full text-body font-medium transition-colors '+(s?'text-muted':'bg-ink text-white');
  tu.className='h-10 flex-1 rounded-full text-body font-medium transition-colors '+(s?'bg-ink text-white':'text-muted');
  /* transisi singkat pada isi form */
  const p=$('#auth-panel');p.classList.remove('auth-in');void p.offsetWidth;p.classList.add('auth-in');
  if(s)authStrength();
  authMsg(wlNotice);wlNotice='';
}

function syncDemoBar(){
  const bar=$('#demobar');
  if(!bar)return;
  const demo=typeof isDemoSession==='function'&&isDemoSession();
  const local=typeof isLocalDemo==='function'&&isLocalDemo();
  bar.hidden=!demo;
  const lbl=$('#demobar-txt');
  if(lbl)lbl.textContent=local?'Mode Demo · Data lokal di browser':'Mode Demo · Tanggal dikunci';
  const rb=$('#demobar-reset');
  if(rb)rb.hidden=!local;
  const lo=$('#logout');
  if(lo)lo.innerHTML=ic('logout')+(local?'Keluar demo':'Keluar');
}

async function expireIfOld(){
  if(typeof isLocalDemo==='function'&&isLocalDemo())return false;
  let at=0;try{at=+localStorage.getItem(LOGIN_KEY)||0}catch(e){}
  if(at&&Date.now()-at<=SESSION_MAX_MS)return false;
  try{localStorage.removeItem(LOGIN_KEY)}catch(e){}
  wlNotice='Sesi berakhir, silakan masuk lagi.';
  await db.auth.signOut();
  return true;
}
async function authGo(){
  if(!db){authMsg('Supabase belum dikonfigurasi. Gunakan tombol Coba Demo Tanpa Akun di bawah.');return}
  const email=$('#auth-email').value.trim(),password=$('#auth-pass').value;
  if(!email||password.length<6){authMsg('Isi email dan kata sandi (minimal 6 karakter).');return}
  authMsg('');
  authBusy(true);
  let r;
  try{r=signup?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password})}
  catch(e){authBusy(false);authMsg('Gagal terhubung: '+(e.message||e));return}
  authBusy(false);
  if(r.error){authMsg(r.error.message);return}
  if(!r.data.session){authMode(false);authMsg('Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.',true);return}
  try{localStorage.setItem(LOGIN_KEY,String(Date.now()))}catch(e){}
  await start(r.data.session.user);
}
async function startDemo(){
  try{
    UID='local-demo';
    $('#uname').textContent='Demo';
    $('#uemail').textContent='Mode Demo (Lokal)';
    await ensureSeed();
    await loadAll();
    document.body.classList.remove('authing');
    syncDemoBar();
    renderAll();
  }catch(e){
    console.error(e);
    document.body.classList.add('authing');
    authMsg('Gagal menyiapkan mode demo: '+(e.message||e));
  }
}
async function start(user){
  if(syncDemo(user.email))return; // akun demo: muat ulang agar tanggal terkunci berlaku
  try{
    UID=user.id;const nm=(user.email||'Pengguna').split('@')[0];$('#uname').textContent=nm;$('#uemail').textContent=user.email||'';
    await ensureSeed();await loadAll();document.body.classList.remove('authing');syncDemoBar();renderAll();
  }catch(e){console.error(e);document.body.classList.add('authing');authMsg('Gagal memuat data: '+(e.message||e)+'. Pastikan schema.sql sudah dijalankan di Supabase.')}
}
function leaveLocalDemo(){
  if(typeof exitLocalDemo==='function')exitLocalDemo();
  UID=null;S.wallets=[];S.tx=[];GL.length=0;Object.keys(BG).forEach(k=>delete BG[k]);
  location.hash='';
  syncDemoBar();
  document.body.classList.add('authing');
  authMode(false);
}
async function boot(){
  const b=document.body;
  if(typeof isLocalDemo==='function'&&isLocalDemo()){
    try{await startDemo()}finally{b.classList.remove('booting')}
    return;
  }
  if(!db){
    b.classList.remove('booting');
    authMsg('Supabase belum dikonfigurasi. Klik "Coba Demo Tanpa Akun" untuk langsung mencoba aplikasi.');
    $('#auth-go').disabled=true;
    return;
  }
  db.auth.onAuthStateChange(ev=>{if(ev=='SIGNED_OUT'){UID=null;S.wallets=[];S.tx=[];GL.length=0;location.hash='';syncDemoBar();b.classList.add('authing');authMode(false)}});
  try{
    const r=await db.auth.getSession();
    if(r.data.session){
      if(await expireIfOld())return;
      await start(r.data.session.user);
    }
  }catch(e){
    console.error(e);authMsg('Gagal memeriksa sesi: '+(e.message||e));
  }finally{
    b.classList.remove('booting');
  }
}
$('#auth-go').addEventListener('click',authGo);
$('#auth-demo-go').addEventListener('click',async()=>{
  if(typeof enterLocalDemo==='function')enterLocalDemo();
  authMsg('');
  await startDemo();
  toast('Mode demo aktif');
});
$('#auth-switch').addEventListener('click',()=>authMode(!signup));
$('#auth-tab-in').addEventListener('click',()=>{if(signup)authMode(false)});
$('#auth-tab-up').addEventListener('click',()=>{if(!signup)authMode(true)});
$('#auth-pass').addEventListener('keydown',e=>{if(e.key=='Enter')authGo()});
$('#auth-pass').addEventListener('input',()=>{if(signup)authStrength()});
$('#auth-eye').addEventListener('click',()=>{
  const p=$('#auth-pass'),show=p.type=='password';
  p.type=show?'text':'password';
  $('#auth-eye-on').classList.toggle('hidden',show);
  $('#auth-eye-off').classList.toggle('hidden',!show);
  $('#auth-eye').setAttribute('aria-pressed',String(show));
  $('#auth-eye').setAttribute('aria-label',show?'Sembunyikan kata sandi':'Tampilkan kata sandi');
});
$('#logout').addEventListener('click',()=>{
  if(typeof isLocalDemo==='function'&&isLocalDemo()){leaveLocalDemo();return}
  try{localStorage.removeItem(LOGIN_KEY)}catch(e){}
  if(db)db.auth.signOut();
});
document.addEventListener('click',e=>{
  const dr=e.target.closest('#demobar-reset');
  if(dr){
    openG({title:'Reset data demo?',sub:'Semua perubahan selama mode demo akan dihapus dan diganti ulang dengan data contoh awal.',ok:'Ya, reset demo',fields:[],save:async()=>{
      try{await resetAllData();renderAll();toast('Data demo direset')}catch(err){console.error(err);toast('Gagal mereset data demo')}
    }},dr);
    return;
  }
  const dx=e.target.closest('#demobar-exit');
  if(dx){
    if(typeof isLocalDemo==='function'&&isLocalDemo()){leaveLocalDemo();return}
    try{localStorage.removeItem(LOGIN_KEY)}catch(err){}
    if(db)db.auth.signOut();
  }
});
let hiddenAt=0;
document.addEventListener('visibilitychange',async()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  if(!UID)return;
  if(typeof isLocalDemo==='function'&&isLocalDemo()){if(syncToday())renderAll();return}
  if(await expireIfOld())return;
  if(Date.now()-hiddenAt>30000){try{await Q;syncToday();await loadAll();renderAll()}catch(e){console.error(e)}}
  else if(syncToday()){renderAll()}
});
