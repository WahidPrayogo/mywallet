<div id="v-st" class="hidden">
  <header class="rounded-b-hero bg-ink px-6 pb-5 pt-[calc(16px+env(safe-area-inset-top))] text-white md:mt-6 md:rounded-hero md:pt-5">
    <h1 class="text-title">Statistik</h1>
    <div class="mt-3 flex items-center gap-2">
      <button id="sprev" class="icon-btn on-ink shrink-0" aria-label="Periode sebelumnya"><i data-i="back"></i></button>
      <p id="slabel" class="min-w-0 flex-1 text-center text-body font-semibold" aria-live="polite"></p>
      <button id="snext" class="icon-btn on-ink shrink-0 disabled:pointer-events-none disabled:opacity-40" aria-label="Periode berikutnya"><i data-i="next"></i></button>
      <label for="sg" class="sr-only">Jenis periode</label>
      <select id="sg" class="h-11 shrink-0 rounded-full border-0 bg-accent px-3 text-body font-medium text-ink"><option value="week">Mingguan</option><option value="month">Bulanan</option><option value="year">Tahunan</option></select>
    </div>
    <div class="mt-4 grid grid-cols-2 border-t border-white/10 pt-3">
      <div><p class="text-caption text-muted-onink">Pemasukan</p><p id="sin" data-fit="22-10" class="kpi-h num text-accent"></p><p id="sdin" class="text-micro text-muted-onink"></p></div>
      <div class="border-l border-white/10 pl-5"><p class="text-caption text-muted-onink">Pengeluaran</p><p id="sout" data-fit="22-10" class="kpi-h num"></p><p id="sdout" class="text-micro text-muted-onink"></p></div>
    </div>
    <p id="snet" class="mt-2 text-caption text-muted-onink"></p>
    <button id="srk-open" type="button" class="mt-3 hidden h-11 w-full rounded-full bg-accent text-body font-medium text-ink">Lihat rekap</button>
  </header>
  <div class="mx-5 mt-4 space-y-4 md:mx-0 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0">
    <div class="flex gap-2 lg:col-span-2">
      <div class="min-w-0 flex-1"><label for="sfsel" class="sr-only">Filter wallet</label><select id="sfsel" class="field sel !bg-surface"></select></div>
      <button id="lp-open" type="button" class="inline-flex shrink-0 items-center justify-center rounded-full bg-surface text-ink" style="width:48px;height:48px" aria-label="Unduh laporan PDF"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/></svg></button>
    </div>
    <section class="card" aria-labelledby="h-sc">
      <h2 id="h-sc" class="text-title">Arus kas</h2><p class="text-caption text-muted">Pemasukan dan pengeluaran per periode</p>
      <div class="seg mt-3 flex rounded-full bg-chip p-1" role="tablist" aria-label="Tampilkan grafik"><button role="tab" aria-selected="true" data-sc="both">Keduanya</button><button role="tab" aria-selected="false" data-sc="out">Pengeluaran</button><button role="tab" aria-selected="false" data-sc="in">Pemasukan</button></div>
      <div id="schart" class="mt-4" role="group"></div>
      <div id="sdet" class="mt-3 rounded-xl bg-chip p-3" aria-live="polite"></div>
    </section>
    <section class="card" aria-labelledby="h-sd">
      <h2 id="h-sd" class="text-title">Rincian pengeluaran</h2><p class="text-caption text-muted">Ke mana pengeluaranmu pergi pada periode ini</p>
      <div class="seg mt-3 flex rounded-full bg-chip p-1" role="tablist" aria-label="Kelompokkan rincian"><button role="tab" aria-selected="true" data-sb="kind">Per jenis</button><button role="tab" aria-selected="false" data-sb="cat">Per kategori</button></div>
      <div class="mt-5"><div id="sbar"></div><ul id="scats" class="mt-3 min-w-0"></ul></div>
    </section>
    <section class="card lg:col-span-2" aria-labelledby="h-si">
      <h2 id="h-si" class="text-title">Ringkasan</h2>
      <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div class="rounded-xl bg-chip p-3"><p class="text-caption text-muted">Rata-rata per hari</p><p id="savg" class="mt-1 text-body font-semibold num"></p></div>
        <div class="rounded-xl bg-chip p-3"><p class="text-caption text-muted">Jumlah transaksi</p><p id="scnt" class="mt-1 text-body font-semibold num"></p></div>
        <div class="col-span-2 rounded-xl bg-chip p-3 sm:col-span-1"><p class="text-caption text-muted">Pengeluaran terbesar</p><p id="sbig" class="mt-1 truncate text-body font-semibold"></p><p id="sbigamt" class="text-caption text-muted num"></p></div>
      </div>
    </section>
  </div>
  <style>
    #lp-panel{animation:lpup .22s ease-out} @keyframes lpup{from{transform:translateY(24px);opacity:0}}
    #lp .lp-hero{background:#1A262E;color:#fff;border-radius:20px;padding:12px 12px 16px}
    #lp .lp-nav{width:44px;height:44px;border-radius:99px;background:#2A363E;display:grid;place-items:center;flex:none}
    #lp .lp-nav:disabled{opacity:.35}
    #lp .lp-scope{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
    #lp .lp-scope button{min-height:60px;border-radius:16px;background:#F2F2EE;font-size:12px;font-weight:600;line-height:16px;padding:8px;transition:background .18s,transform .12s}
    #lp .lp-scope button:active{transform:scale(.96)}
    #lp .lp-scope button[aria-pressed=true]{background:#D8F179}
    #lp-pick{display:flex;width:100%;height:48px;margin-top:8px;align-items:center;justify-content:space-between;gap:8px;padding:0 18px;border-radius:99px;background:#F2F2EE;font-size:14px;font-weight:500}
    #lp-pick svg{transition:transform .2s} #lp-pick[aria-expanded=true] svg{transform:rotate(180deg)}
    #lp-pick.on{background:#D8F179}
    #lp-list{margin-top:8px;padding:6px;border-radius:20px;background:#E9E7F5;max-height:236px;overflow-y:auto;animation:lpup .18s ease-out}
    #lp-list button{display:flex;width:100%;min-height:48px;align-items:center;gap:12px;padding:6px 10px;border-radius:14px;font-size:14px;text-align:left}
    #lp-list button[aria-pressed=true]{background:#fff;font-weight:600}
    #lp-list .av{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;flex:none;font-weight:600;color:#1A262E}
    #lp-list p{padding:8px 10px 2px;font-size:11px;font-weight:600;color:#5F6A71}
    #lp-go{display:flex;width:100%;height:52px;margin-top:16px;align-items:center;justify-content:center;gap:8px;border-radius:99px;background:#1A262E;color:#D8F179;font-size:15px;font-weight:600}
    #lp-go:disabled{opacity:.6}
    @media (prefers-reduced-motion:reduce){#lp *{animation:none!important;transition:none!important}}
  </style>
  <div id="lp" class="fixed inset-0 z-50 hidden" role="dialog" aria-modal="true" aria-labelledby="lp-title">
    <div id="lp-scrim" class="absolute inset-0 bg-ink/50"></div>
    <div id="lp-panel" class="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-hero bg-surface p-5 pb-[calc(20px+env(safe-area-inset-bottom))] lg:inset-auto lg:left-1/2 lg:top-1/2 lg:w-[480px] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-hero">
      <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-track lg:hidden"></div>
      <div class="flex items-center justify-between"><h2 id="lp-title" class="text-title">Unduh laporan</h2><button id="lp-close" type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted" aria-label="Tutup"><i data-i="x"></i></button></div>
      <div class="seg mt-2 flex rounded-full bg-chip p-1" role="tablist" aria-label="Jenis laporan"><button role="tab" aria-selected="true" data-lt="month">Bulanan</button><button role="tab" aria-selected="false" data-lt="year">Tahunan</button></div>
      <div class="lp-hero mt-3" aria-live="polite">
        <div class="flex items-center gap-2">
          <button id="lp-prev" type="button" class="lp-nav" aria-label="Periode sebelumnya"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
          <p id="lp-label" class="min-w-0 flex-1 text-center text-body font-semibold"></p>
          <button id="lp-next" type="button" class="lp-nav" aria-label="Periode berikutnya"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
        </div>
        <div class="mt-3 grid grid-cols-2" style="padding:0 8px">
          <div><p class="text-caption text-muted-onink">Pemasukan</p><p id="lp-in" class="text-title num text-accent"></p></div>
          <div><p class="text-caption text-muted-onink">Pengeluaran</p><p id="lp-out" class="text-title num"></p></div>
        </div>
        <p id="lp-info" class="mt-2 text-caption text-muted-onink" style="padding:0 8px"></p>
      </div>
      <p class="mt-4 text-caption font-medium text-muted">Wallet yang diunduh</p>
      <div class="lp-scope" role="group" aria-label="Kelompok wallet"><button type="button" data-lw="all">Semua wallet</button><button type="button" data-lw="in">MyWallet</button><button type="button" data-lw="out">Additional Wallet</button></div>
      <button id="lp-pick" type="button" aria-expanded="false" aria-controls="lp-list"><span id="lp-picked" class="truncate"></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
      <div id="lp-list" class="hidden"></div>
      <button id="lp-go" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/></svg><span id="lp-gotext">Unduh PDF</span></button>
    </div>
  </div>
  <div id="srk" class="hidden bg-canvas" role="dialog" aria-modal="true" aria-labelledby="srk-title" style="position:fixed;inset:0;z-index:60;overflow-y:auto">
    <div class="mx-auto" style="max-width:480px;padding-bottom:calc(24px + env(safe-area-inset-bottom))">
      <header class="rounded-b-hero bg-ink px-6 pb-5 pt-[calc(16px+env(safe-area-inset-top))] text-white">
        <div class="flex items-center gap-2">
          <button id="srk-close" type="button" class="icon-btn on-ink shrink-0" aria-label="Tutup rekap"><i data-i="back"></i></button>
          <h2 id="srk-title" class="min-w-0 flex-1 text-center text-title"></h2>
          <span class="shrink-0" style="width:44px"></span>
        </div>
        <p id="srk-sub" class="mt-2 text-center text-caption text-muted-onink"></p>
        <p id="srk-netl" class="mt-4 text-body text-muted-onink"></p>
        <p id="srk-net" class="text-display num text-accent"></p>
        <div class="mt-3 grid grid-cols-2 border-t border-white/10 pt-3">
          <div><p class="text-caption text-muted-onink">Pemasukan</p><p id="srk-in" class="text-title num"></p></div>
          <div class="border-l border-white/10 pl-5"><p class="text-caption text-muted-onink">Pengeluaran</p><p id="srk-out" class="text-title num"></p></div>
        </div>
      </header>
      <div class="mx-5 mt-4 space-y-4">
        <section class="card flex items-center gap-3"><img id="srk-img" alt="" class="hidden shrink-0" style="width:80px;height:110px;object-fit:contain"><div><p id="srk-msg" class="text-body font-semibold"></p><p id="srk-msg2" class="text-caption text-muted"></p></div></section>
        <section class="card"><h3 class="text-title">Pengeluaran terbesar</h3><ul id="srk-top" class="mt-3 space-y-3"></ul></section>
        <section class="card"><h3 class="text-title">Anggaran</h3><div id="srk-bud" class="mt-3"></div></section>
        <section class="rounded-card bg-lavender p-5"><h3 class="text-title">Target tabungan</h3><p id="srk-saved" class="text-caption text-muted"></p><ul id="srk-goals" class="mt-3 space-y-3"></ul></section>
        <div class="flex gap-2">
          <button id="srk-prev" type="button" class="h-11 flex-1 rounded-full bg-chip text-body font-medium">Bulan sebelumnya</button>
          <button id="srk-next" type="button" class="h-11 flex-1 rounded-full bg-chip text-body font-medium disabled:opacity-40">Bulan berikutnya</button>
        </div>
      </div>
    </div>
  </div>
</div>
