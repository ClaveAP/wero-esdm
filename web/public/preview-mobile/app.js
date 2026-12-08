const paths = {
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M15.8 8.2l-2 5.6-5.6 2 2-5.6z',
  home: 'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
  spark: 'm10 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2z M19 2v5m-2.5-2.5h5',
  people: 'M3 4h14v10H8l-5 4z M20 8h1v13l-5-4h-5',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2z',
  bell: 'M5 16h14l-2-3V9A5 5 0 0 0 7 9v4z M10 19a2 2 0 0 0 4 0',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  arrow: 'M4 12h15m-6-6 6 6-6 6', chevron: 'm9 5 7 7-7 7', back: 'm14 5-7 7 7 7',
  map: 'm3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5', check: 'm4 12 5 5L20 6',
  mountain: 'm2 20 9-16 4 8 2-3 5 11z M8 10l3 2 2-4',
  posko: 'm2 10 10-7 10 7 M5 10v10h14V10 M10 20v-6h4v6',
  meet: 'M6 21V3m0 1c4-3 8 3 13 0v9c-5 3-9-3-13 0', health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  help: 'M7 16V8a1.5 1.5 0 0 1 3 0v5-9a1.5 1.5 0 0 1 3 0v9-8a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v7c0 4-2 7-6 7-3 0-5-2-7-4l-3-4a1.6 1.6 0 0 1 2-2z'
};
function icon(name) {
  return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
const main = document.querySelector('main');
const source = 'https://geologi.esdm.go.id/index.php/media-center/laporan-aktivitas-gunung-merapi-6-12-maret-2026';
const points = [
  {id:'hall', type:'posko', cat:'Posko', name:'Balai desa', x:29, y:46, desc:'Meja koordinasi warga dan relawan.'},
  {id:'field', type:'meet', cat:'Titik kumpul', name:'Lapangan dusun', x:65, y:55, desc:'Lapangan terbuka di sebelah timur balai desa.'},
  {id:'clinic', type:'health', cat:'Kesehatan', name:'Pos kesehatan', x:79, y:35, desc:'Lokasi layanan kesehatan dalam skenario desa.'}
];
const back = '<a class="back" href="#beranda">'+icon('back')+'Beranda</a>';
const steps = ['Tercatat di posko','Tim 2 menerima tugas','Tim 2 sudah berangkat','Pendampingan selesai'];
const needs = ['Kendaraan aksesibel','Pendamping evakuasi','Transportasi keluarga'];
let stage = Number(sessionStorage.getItem('wero-demo-stage') ?? -1);
let need = needs[Number(sessionStorage.getItem('wero-demo-need'))] || needs[0];
let saved = false, saving = false, saveMessage = '', worker;
let mapZoom = 0;
let selected = 'hall', filter = 'Semua', chatTopic = -1, communityTab = 'Semua';
const route = () => location.hash.slice(1) || 'beranda';
const heading = (name, sub) => '<h1>'+name+'</h1><p class="lead">'+sub+'</p>';
const caseRoute = () => stage < 0 ? '#minta' : '#status';
const caseTitle = () => stage < 0 ? 'Minta bantuan evakuasi' : 'Lihat status bantuan';
function saveButton() {
  return '<button type="button" class="save" data-save '+(saving || saved ? 'disabled' : '')+'>'+icon(saved?'check':'download')+'<span>'+(saved?'Tersimpan offline':saving?'Menyimpan…':'Simpan offline')+'</span></button>';
}
const feedback = () => '<p class="message" role="status" data-feedback></p>';
function mapLayer(items, mini) {
  return '<div class="map-layer">'+items.map(p=>{
    const attr = 'class="map-pin '+p.type+(!mini && p.id===selected?' selected':'')+'" style="left:'+p.x+'%;top:'+p.y+'%"';
    return mini?'<span '+attr+'>'+icon(p.type)+'</span>':'<button '+attr+' aria-label="'+p.name+'" aria-pressed="'+(p.id===selected)+'" data-point="'+p.id+'">'+icon(p.type)+(p.type==='health'?'':'<span class="pin-caption" aria-hidden="true">'+p.cat+'</span>')+'</button>';
  }).join('')+'</div><span class="map-stamp">Denah simulasi</span>';
}
function home() {
  const assistLabel = stage < 0 ? 'Minta bantuan' : 'Bantuan saya';
  const assistDetail = stage < 0 ? 'Pendampingan evakuasi' : steps[stage];
  const recent = myReports[0] || demoReports[0];
  return `<div class="resident-home home-dashboard">
    <div class="home-heading">
      <h1>Beranda</h1>
      <a class="home-area" href="#wilayah-pantauan">${icon('pin')} Lereng Merapi ${icon('chevron')}</a>
    </div>
    <section aria-label="Pantauan Merapi">
      <a class="home-bulletin" href="#laporan">
        <div class="atlas-cover">
          <img class="bulletin-landscape" src="./atlas/merapi.svg" alt="">
          <span class="bulletin-source">${icon('mountain')} Arsip MAGMA</span>
          <h2>Gunung Merapi</h2>
        </div>
        <div class="bulletin-main">
          <strong class="bulletin-level"><span class="status-dot" aria-hidden="true"></span>Level III · Siaga</strong>
          <time datetime="2026-03-13">13 Mar 2026</time>
          <span class="bulletin-link">Buka laporan ${icon('arrow')}</span>
        </div>
      </a>
    </section>
    <section class="home-essentials" aria-labelledby="home-essentials-title">
      <h2 id="home-essentials-title">Peta dan bantuan</h2>
      <div class="home-tool-grid">
        <div class="home-map">
          <a href="#peta" class="home-map-link">
            <h3>Peta desa ${icon('chevron')}</h3>
            <div class="mapview mini" aria-hidden="true">${mapLayer(points,true)}</div>
          </a>
          ${saveButton()}
        </div>
        <a class="home-help" href="${caseRoute()}">
          <img class="help-guide" src="./atlas/tera-pandu.svg" alt="">
          <h3>${assistLabel}</h3><p>${assistDetail}</p>
          <span class="home-help-arrow">${icon('arrow')}</span>
        </a>
      </div>
      ${feedback()}
    </section>
    <section class="home-briefs" aria-labelledby="home-briefs-title">
      <h2 id="home-briefs-title">Kabar dan laporan</h2>
      <a class="home-brief" href="#explore"><img src="./atlas/dusun.svg" alt=""><span><small>Explore · BMKG</small><strong>Berita dan panduan resmi</strong></span>${icon('chevron')}</a>
      <a class="home-brief" href="#komunitas"><span class="home-brief-thumb">${icon('people')}</span><span><small>Komunitas · ${myReports.length?'Simulasi lokal':'Laporan contoh'}</small><strong>${escapeHTML(recent.location)}</strong></span>${icon('chevron')}</a>
    </section>
  </div>`;
}
function chips(values, current, field) {
  return '<div class="chips">'+values.map(v=>'<button class="chip" data-'+field+'="'+v+'" aria-pressed="'+(v===current)+'">'+v+'</button>').join('')+'</div>';
}
function mapPage() {
  const visible = points.filter(point => filter === 'Semua' || point.cat === filter);
  const point = visible.find(point => point.id === selected) || visible[0];
  return `<div class="resident-map field-map">
    <div class="map-heading"><div><h1>Peta desa</h1><p>${icon('pin')} Lereng Merapi, Sleman</p></div>${saveButton()}</div>
    ${feedback()}
    <section class="map-canvas" aria-label="Denah simulasi desa">
      <div class="mapview big zoom-${mapZoom}">${mapLayer(visible,false)}</div>
      ${chips(['Semua',...points.map(item => item.cat)], filter, 'filter')}
      <span class="map-north" aria-label="Utara">U<span aria-hidden="true">↑</span></span>
      <div class="map-zoom" role="group" aria-label="Perbesaran denah">
        <button type="button" data-zoom="1" aria-label="Perbesar denah" ${mapZoom===2?'disabled':''}>+</button>
        <button type="button" data-zoom="-1" aria-label="Perkecil denah" ${mapZoom===0?'disabled':''}>−</button>
      </div>
      <div class="map-selection" role="status">
        <span class="map-selection-icon ${point.type}">${icon(point.type)}</span>
        <div><p>${point.cat}</p><h2>${point.name}</h2><p class="map-description">${point.desc}</p></div>
      </div>
    </section>
    <section class="map-locations" aria-labelledby="locations-title">
      <h2 id="locations-title">Lokasi di denah</h2>
      <div class="map-location-list">
        ${points.map(item => `<button type="button" class="location-choice ${item.type}" data-point="${item.id}" aria-pressed="${item.id === point.id}">
          ${icon(item.type)}<span><strong>${item.cat}</strong><small>${item.cat === item.name ? 'Layanan desa' : item.name}</small></span>
        </button>`).join('')}
      </div>
      <p class="map-disclaimer">Denah dan lokasi contoh untuk simulasi.</p>
    </section>
  </div>`;
}
const topics = [
  ['Gimana cara simpan peta?', 'Buka tab Peta, lalu tekan Simpan offline. Setelah muncul Tersimpan offline, buka kembali Peta desa di browser yang sama meski koneksi terputus.', '#peta','Buka peta desa'],
  ['Siapa yang lihat permintaan bantuan?', 'Dalam desain Wero, detail permintaan ditujukan ke posko dan tim yang ditugaskan. Di preview ini, permintaan hanya tersimpan di sesi browser kamu.', '#status','Lihat bantuan saya'],
  ['Dari mana status Merapi?', 'Kartu Merapi memakai laporan arsip periode 6–12 Maret 2026. Tanggal publikasi dan tautan sumber ada di detail laporan.', '#laporan','Lihat arsip laporan']
];
function chat() {
  const t = topics[chatTopic];
  return back+heading('Tanya Tera','Coba percakapan contoh dengan asisten Wero.')+'<div class="box"><div class="tile">'+icon('spark')+'</div><h2 class="space">Mau tanya apa?</h2><p class="small">Pilih pertanyaan untuk melihat contoh jawaban.</p></div>'+
    topics.map(([q],i)=>'<button class="option" data-topic="'+i+'" aria-pressed="'+(i===chatTopic)+'">'+q+'</button>').join('')+
    (t?'<section class="box answer" role="status"><p class="eyebrow">Jawaban contoh</p><p>'+t[1]+'</p><a class="textlink" href="'+t[2]+'">'+t[3]+icon('chevron')+'</a></section>':'');
}
const demoReports = [
  {category:'Akses jalan', location:'Dekat lapangan dusun', note:'Contoh laporan warga tentang jalan licin setelah hujan.'},
  {category:'Titik kumpul', location:'Lapangan dusun', note:'Contoh laporan kondisi pintu masuk lapangan.'}
];
let myReports = [];
try { myReports = JSON.parse(sessionStorage.getItem('wero-demo-reports')) || []; } catch {}
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function community() {
  const items = communityTab === 'Saya' ? myReports : [...myReports,...demoReports];
  return `<div class="resident-community reports-page">
    <div class="community-heading"><h1>Komunitas</h1><p>${icon('pin')} Lereng Merapi, Sleman</p></div>
    <section class="report-board">
      <div class="report-board-copy"><h2>Laporan warga</h2><p>Bagikan kondisi jalan, posko, atau titik kumpul.</p><a class="posko-action" href="#buat-laporan">Buat laporan <span>${icon('arrow')}</span></a></div>
      <img class="community-guide" src="./atlas/tera-pandu.svg" alt="">
    </section>
    <section class="village-news" aria-labelledby="reports-title">
      <h2 id="reports-title">Kondisi di desa</h2>
      <div class="community-filters" role="group" aria-label="Saring laporan">${chips(['Semua','Saya'],communityTab,'community')}</div>
      ${items.length ? items.map(item=>`<article class="village-post"><p class="village-post-author">Laporan warga · ${myReports.includes(item)?'Simulasi lokal':'Contoh'}</p><h3>${escapeHTML(item.location)}</h3><p class="report-category">${escapeHTML(item.category)}</p><p class="village-post-body">${escapeHTML(item.note)}</p></article>`).join(''):'<p class="village-post-body">Belum ada laporan di sesi ini.</p>'}
    </section>
  </div>`;
}
function reportComposer() {
  return `<div class="profile-settings"><a class="back" href="#komunitas">${icon('back')}Komunitas</a>
    <h1>Buat laporan warga</h1><p class="profile-muted">Gunakan lokasi dan keterangan contoh. Laporan ini tampil di sesi simulasi.</p>
    <form id="community-report">
      <label for="report-category">Kategori</label><select id="report-category" required><option>Akses jalan</option><option>Posko</option><option>Titik kumpul</option></select>
      <label for="report-location">Lokasi atau patokan</label><input id="report-location" required maxlength="60" placeholder="Contoh: dekat balai desa">
      <label for="report-note">Kondisi yang terlihat</label><textarea id="report-note" rows="4" required maxlength="180"></textarea>
      <p data-form-result role="status"></p><button class="btn">Simpan laporan simulasi</button>
    </form></div>`;
}
const bmkgNews = 'https://www.bmkg.go.id/berita/bmkg-optimalkan-layanan-informasi-cuaca-untuk-keselamatan-transportasi-saat-nataru';
const bmkgEducation = 'https://www.bmkg.go.id/gempabumi/mitigasi/edukasi-gempabumi-tsunami';
const bmkgWarnings = 'https://www.bmkg.go.id/peringatan-dini';
function explore() {
  return `<div class="resident-community explore-page">
    <div class="community-heading"><h1>Explore</h1><p>Berita dan panduan resmi.</p></div>
    <a class="explore-feature" href="${bmkgNews}" target="_blank" rel="noopener">
      <img src="./atlas/dusun.svg" alt="">
      <span class="explore-copy"><small>Berita BMKG</small><strong>Layanan informasi cuaca untuk perjalanan Nataru</strong><span>Baca di situs BMKG ↗</span></span>
    </a>
    <section class="village-news" aria-labelledby="explore-title"><h2 id="explore-title">Dari sumber resmi</h2>
      ${row('bell','Peringatan dini BMKG','Buka informasi terkini',bmkgWarnings)}
      ${row('mountain','Edukasi gempa dan tsunami','Panduan kesiapsiagaan BMKG',bmkgEducation)}
      ${row('mountain','Arsip aktivitas Merapi','MAGMA / PVMBG','#laporan')}
    </section>
  </div>`;
}
function row(symbol,title,desc,href) {
  return '<a class="rowlink" href="'+href+'"><span class="tile">'+icon(symbol)+'</span><span><strong>'+title+'</strong><span class="small">'+desc+'</span></span><span class="end">'+icon('chevron')+'</span></a>';
}
const notificationOptions = [
  {id:'merapi', title:'Kabar Merapi', detail:'Pembaruan laporan gunung.'},
  {id:'bantuan', title:'Status bantuan', detail:'Perubahan pada permintaanmu.'},
  {id:'posko', title:'Pengumuman posko', detail:'Kabar dari posko desa.'}
];
const notificationKey = 'wero-preview-notif';
let notificationPrefs = {};
try { notificationPrefs = JSON.parse(localStorage.getItem(notificationKey)) || {}; } catch {}
const profileBack = '<a class="back" href="#profil">'+icon('back')+'Profil</a>';

function profile() {
  const entries = [
    ['map','Peta offline',saved?'Tersimpan di perangkat ini':'Belum diunduh','#peta'],
    ['help','Status bantuan',stage < 0?'Belum ada permintaan':steps[stage],'#status'],
    ['bell','Pengaturan notifikasi','Pilih kabar yang ingin diterima','#pengaturan-notif']
  ];
  return `<div class="resident-profile">
    <div class="profile-heading"><h1>Profil</h1><p>Warga Lereng Merapi</p></div>
    <a href="#wilayah-pantauan" class="profile-region">
      <div class="profile-terrain" aria-hidden="true"></div>
      <div class="profile-region-copy"><p>Wilayah pantauan</p><h2>Lereng Merapi</h2><span>Sleman, DI Yogyakarta</span></div>
      <img class="profile-tera" src="./atlas/tera.svg" alt="" width="120" height="120">
      <span class="profile-jump">${icon('arrow')}</span>
    </a>
    <section class="profile-shortcuts" aria-labelledby="profile-links">
      <h2 id="profile-links">Akses pribadi</h2>
      ${entries.map(([glyph,title,detail,href]) => `<a class="profile-link" href="${href}"><span class="profile-icon">${icon(glyph)}</span><span><strong>${title}</strong><small>${detail}</small></span>${icon('chevron')}</a>`).join('')}
    </section>
  </div>`;
}
function monitoredRegion() {
  return `<div class="profile-settings">${profileBack}
    <h1>Wilayah pantauan</h1>
    <section class="profile-setting-card"><p class="profile-muted">Wilayah aktif</p><h2>Lereng Merapi</h2><p>Sleman, DI Yogyakarta</p></section>
    <a class="profile-link" href="#laporan">${icon('mountain')}<span><strong>Buka laporan Merapi</strong><small>Lihat arsip MAGMA</small></span>${icon('chevron')}</a>
    <a class="profile-link" href="#peta">${icon('map')}<span><strong>Buka peta desa</strong><small>Lihat posko dan titik kumpul</small></span>${icon('chevron')}</a>
  </div>`;
}
function notificationSettings() {
  return `<div class="profile-settings">${profileBack}
    <h1>Pengaturan notifikasi</h1>
    <p class="profile-muted">Pilih jenis kabar yang ingin kamu terima.</p>
    <div class="profile-setting-card">
      ${notificationOptions.map(({id,title,detail}) => `<label class="notification-choice">
        <span><strong>${title}</strong><small>${detail}</small></span>
        <input type="checkbox" data-notification="${id}" ${notificationPrefs[id] === true?'checked':''}><span class="notification-switch" aria-hidden="true"></span>
      </label>`).join('')}
    </div>
    <p class="profile-muted">Simulasi. Pilihan tersimpan di browser ini.</p>
    <p class="profile-feedback" role="status"></p>
  </div>`;
}
function report() {
  return back+heading('Laporan Merapi','Arsip aktivitas · 6–12 Maret 2026')+'<div class="hero"><div class="hero-art"><p class="eyebrow">Status dalam laporan</p><h2>Merapi</h2><span class="tag">'+icon('mountain')+'Level III · Siaga</span></div></div><div class="box"><h3>Ringkasan laporan</h3><p>BPPTKG mencatat aktivitas erupsi efusif pada periode ini. Rincian potensi bahaya menurut sektor dan alur sungai tersedia di laporan sumber.</p><p class="small">MAGMA Indonesia, PVMBG · Arsip 13 Maret 2026</p><a class="textlink" href="'+source+'" target="_blank" rel="noopener">Baca laporan sumber ↗</a></div><a class="btn" href="'+caseRoute()+'">'+caseTitle()+'</a><p class="small space">Data historis untuk simulasi desain.</p>';
}
function requestForm() {
  return back+heading('Minta bantuan','Coba alur permintaan privat ke posko desa.')+'<form id="request"><label for="need">Apa yang dibutuhkan?</label><select id="need">'+needs.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select><label for="place">Patokan penjemputan</label><input id="place" required maxlength="120" value="Balai dusun (contoh)"><p class="small space">Gunakan patokan contoh. Permintaan simulasi hanya diproses di perangkat ini.</p><button class="btn">Kirim permintaan simulasi</button></form>';
}
function statusPage() {
  if(stage<0) return back+heading('Bantuan saya','Belum ada permintaan dalam sesi ini.')+'<a class="btn" href="#minta">Coba minta bantuan</a>';
  const actions=['Simulasikan tim menerima','Simulasikan tim berangkat','Simulasikan selesai','Ulangi simulasi'];
  return back+heading('Bantuan saya',need)+'<section class="box"><p class="eyebrow">Status simulasi</p><h2>'+steps[stage]+'</h2></section>'+steps.map((s,i)=>'<div class="statusline '+(i<=stage?'done':'')+'"><i></i>'+s+'</div>').join('')+'<button class="btn light" data-next>'+actions[stage]+'</button>';
}
const offlineDemo = new URLSearchParams(location.search).get('peta');
let offlineNotice = '';
let checkingConnection = false;
function disconnected() {
  const hasMap = saved && offlineDemo !== 'kosong';
  return '<article class="connection"><div class="connection-sky"><img class="connection-logo" src="./wordmark.webp" alt="Wero"><img class="quiet-ridge" src="./atlas/hening.svg" alt=""></div><section><h1>Koneksi lagi<br>terputus.</h1><p>Sambungkan internet untuk memperbarui kabar Merapi.</p><div class="map-note">'+icon('map')+'<div><strong>'+(hasMap?'Peta desa tersedia':'Belum ada peta tersimpan')+'</strong><small>'+(hasMap?'Lereng Merapi · Sleman':'Simpan peta saat kembali online.')+'</small></div></div><div class="connection-actions"><button data-reconnect '+(checkingConnection?'disabled':'')+'>'+ (checkingConnection?'Memeriksa…':'Coba lagi')+'</button>'+(hasMap?'<a href="#peta">Buka peta tersimpan</a>':'')+'</div><p role="status" class="retry-note">'+offlineNotice+'</p></section></article>';
}
async function reconnect() {
  if(checkingConnection) return;
  checkingConnection = true;
  offlineNotice = '';
  render();
  try {
    const response = await fetch('./wordmark.webp', {method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(!response.ok) throw new Error();
    if(route()==='koneksi' || !navigator.onLine) location.hash='beranda';
  } catch {
    offlineNotice = 'Masih terputus. Periksa jaringan, lalu coba lagi.';
  } finally {
    checkingConnection = false;
    render();
  }
}
let previousScreen;
function missingPage() {
  return '<article class="lost"><img class="lost-logo" src="./wordmark.webp" alt="Wero"><div class="lost-scene"><img src="./atlas/simpang.svg" alt=""><b aria-label="Error 404">404</b></div><div class="lost-copy"><h1>Sepertinya kita<br>salah belok.</h1><p>Halaman yang kamu cari belum ketemu.</p><div class="lost-actions"><a href="#beranda">Ke beranda <span aria-hidden="true">→</span></a><button data-lost-back>Kembali</button></div></div></article>';
}
const accountRoutes = ['masuk','daftar','reset-sandi'];
let authPending = false;
function account() {
  const page = route(), register = page==='daftar', reset = page==='reset-sandi';
  return `<div class="account-page">
    <a class="back" href="${page==='masuk'?'./splash-review/#wilayah':'#masuk'}">${icon('back')}${page==='masuk'?'Pilih wilayah':'Masuk'}</a>
    <div class="account-cover">
      <div><h1>${register?'Buat akun Wero':reset?'Atur ulang kata sandi':'Masuk ke Wero'}</h1>
      <p>${register?'Mulai dari wilayah yang kamu pantau.':reset?'Coba alur pemulihan akun.':'Kabar Merapi dan bantuan warga dalam satu tempat.'}</p></div>
      <img src="./atlas/${reset?'tera-tunggu':'tera-sapa'}.svg" alt="">
    </div>
    <form id="account-form" data-mode="${page}">
      ${register?'<label for="account-name">Nama</label><input id="account-name" required maxlength="60" autocomplete="off" placeholder="Nama contoh">':''}
      <label for="account-email">Email</label><input type="email" id="account-email" required autocomplete="off" placeholder="warga@example.com">
      ${reset?'':'<label for="account-password">Kata sandi</label><input type="password" id="account-password" required minlength="8" autocomplete="new-password" placeholder="Minimal 8 karakter">'}
      ${page==='masuk'?'<a class="auth-link" href="#reset-sandi">Lupa kata sandi?</a>':''}
      <p class="auth-info">Simulasi akun. Gunakan data contoh.</p>
      <div role="status" class="auth-result"></div>
      <button class="btn" type="submit">${register?'Daftar':reset?'Coba atur ulang':'Masuk'}</button>
    </form>
    ${reset?'':`<button type="button" class="btn auth-google" data-google><span aria-hidden="true">G</span> Lanjut dengan Google</button>
    <div class="account-footer"><a href="${register?'#masuk':'#daftar'}">${register?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'}</a><a href="#beranda">Lanjut sebagai tamu</a></div>`}
  </div>`;
}
async function submitAccount(form, google = false) {
  if(authPending) return;
  const mode = form.dataset.mode;
  const result = form.querySelector('.auth-result');
  const controls = [...main.querySelectorAll('#account-form button,[data-google]')];
  authPending = true;
  controls.forEach(button => {button.disabled = true;});
  result.innerHTML = '<img src="./atlas/tera-tunggu.svg" alt="">'+(google?'Menyiapkan simulasi Google…':'Memproses…');
  await new Promise(resolve => setTimeout(resolve,520));
  authPending = false;
  if(!form.isConnected) return;
  controls.forEach(button => {button.disabled = false;});
  const forceError = new URLSearchParams(location.search).get('uji') === 'gagal-masuk';
  if(!navigator.onLine || (forceError && !sessionStorage.getItem('wero-auth-retry'))) {
    if(forceError) sessionStorage.setItem('wero-auth-retry','1');
    result.textContent = mode==='reset-sandi' ? 'Pemulihan belum berhasil. Coba lagi saat terhubung.' : 'Masuk belum berhasil. Coba lagi saat terhubung.';
  } else if(mode==='reset-sandi') {
    result.textContent = 'Simulasi selesai. Kembali ke layar masuk untuk melanjutkan.';
  } else {
    form.reset();
    location.hash='beranda';
  }
}
const teraLauncher = document.querySelector('#tera-launcher');
const teraDialog = document.querySelector('#tera-dialog');
const teraLog = document.querySelector('#tera-log');
const teraInput = document.querySelector('#tera-question');

function closeTera() {
  if(teraDialog.open) teraDialog.close();
}
function answerTera(question, topic) {
  const user = document.createElement('p');
  user.className = 'tera-user';
  user.textContent = question;
  const reply = document.createElement('div');
  reply.className = 'tera-reply';
  const text = document.createElement('p');
  text.textContent = topic?.[1] || 'Aku bisa bantu cari peta offline, status Merapi, atau alur bantuan di Wero. Coba pilih salah satu topik di atas.';
  reply.append(text);
  if(topic){
    const shortcut = document.createElement('a');
    shortcut.href = topic[2];
    shortcut.textContent = topic[3]+' →';
    shortcut.addEventListener('click', closeTera);
    reply.append(shortcut);
  }
  teraLog.append(user,reply);
  while(teraLog.children.length>12){teraLog.firstElementChild.remove();teraLog.firstElementChild.remove();}
  reply.scrollIntoView({block:'nearest'});
}
teraLauncher.addEventListener('click',()=>teraDialog.showModal());
document.querySelector('#tera-close').addEventListener('click',closeTera);
teraDialog.addEventListener('click',event=>{
  if(event.target!==teraDialog) return;
  const rect=teraDialog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) closeTera();
});
document.querySelectorAll('[data-tera-topic]').forEach(button=>button.addEventListener('click',()=>{
  const topic=topics[Number(button.dataset.teraTopic)];
  answerTera(topic[0],topic);
}));
document.querySelector('#tera-form').addEventListener('submit',event=>{
  event.preventDefault();
  const question=teraInput.value.trim();
  if(!question) return;
  const q=question.toLocaleLowerCase('id');
  const topic = /peta|offline|unduh|posko|titik kumpul/.test(q) ? topics[0]
    : /bantu|evakuasi|relawan|sos/.test(q) ? topics[1]
    : /merapi|magma|siaga|laporan gunung/.test(q) ? topics[2] : null;
  answerTera(question,topic);
  teraInput.value='';
});
function render() {
  const page = route();
  main.dataset.screen = page;
  const screens = {koneksi:disconnected,beranda:home,peta:mapPage,chat,komunitas:community,'buat-laporan':reportComposer,explore,masuk:account,daftar:account,'reset-sandi':account,profil:profile,'wilayah-pantauan':monitoredRegion,'pengaturan-notif':notificationSettings,laporan:report,minta:stage<0?requestForm:statusPage,status:statusPage,
    notifikasi:()=>back+heading('Notifikasi','Riwayat contoh di perangkat ini.')+'<div class="box">'+row('bell','Laporan Merapi','Arsip · 13 Maret 2026',location.search==='?demo=404'?'#arsip-hilang':'#laporan')+'</div>'};
  document.querySelector('.phone').classList.toggle('is-account',accountRoutes.includes(page));
  const activeTab = {peta:'peta',explore:'explore',komunitas:'komunitas','buat-laporan':'komunitas',profil:'profil','wilayah-pantauan':'profil','pengaturan-notif':'profil'};
  const current = activeTab[page] || 'beranda';
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+current) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  const showOffline = page==='koneksi' || (!navigator.onLine && page==='beranda');
  teraLauncher.hidden = page!=='beranda' || showOffline;
  if(teraLauncher.hidden) closeTera();
  document.querySelector('.phone').classList.toggle('is-disconnected',showOffline);
  if(showOffline) { main.innerHTML=disconnected(); return; }
  const missing = !Object.hasOwn(screens, page);
  document.querySelector('.phone').classList.toggle('is-lost', missing);
  if (missing) { main.innerHTML = missingPage(); return; }
  previousScreen = page;
  main.innerHTML = (!navigator.onLine?'<p class="offline-note">Perangkat offline · Tampilan tersimpan</p>':'')+(screens[page]||home)();
  const detailArt = {minta:'tera-pandu',status:stage < 0?'tera-tunggu':'tera-pandu',notifikasi:'tera',chat:'tera-sapa','pengaturan-notif':'tera','buat-laporan':'tera-pandu','wilayah-pantauan':'tera-sapa'};
  if (detailArt[page]) {
    const title = main.querySelector('h1');
    const band = document.createElement('div');
    band.className = 'detail-band';
    title.before(band);
    band.append(title);
    const mascot = document.createElement('img');
    mascot.src = './atlas/'+detailArt[page]+'.svg';
    mascot.alt = '';
    band.append(mascot);
  }
  syncButtons();
}
function syncButtons() {
  document.querySelectorAll('[data-save]').forEach(b=>{const focused = b===document.activeElement;
    b.outerHTML=saveButton();
    if(focused){
      const next = document.querySelector('[data-save]');
      (next.disabled ? main : next).focus({preventScroll:true});
    }});
  document.querySelectorAll('[data-feedback]').forEach(p=>{p.textContent=saveMessage});
}
main.addEventListener('click', async event=>{
  const b=event.target.closest('button');
  if(!b) return;
  if(b.hasAttribute('data-google')) return submitAccount(main.querySelector('#account-form'),true);
  if(b.hasAttribute('data-reconnect')) return reconnect();
  if(b.hasAttribute('data-lost-back')) {
    if(previousScreen) location.replace('#'+previousScreen);
    else location.replace('#notifikasi');
    return;
  }
  if(b.hasAttribute('data-save')) return saveMap();
  if(b.dataset.zoom) mapZoom = Math.min(2,Math.max(0,mapZoom+Number(b.dataset.zoom)));
  else if(b.dataset.filter){
    filter=b.dataset.filter;
    const visible = points.filter(point => filter === 'Semua' || point.cat === filter);
    if(!visible.some(point => point.id === selected)) selected=visible[0].id;
  } else if(b.dataset.point){
    selected=b.dataset.point;
    const point=points.find(point => point.id === selected);
    if(filter !== 'Semua' && filter !== point.cat) filter=point.cat;
  }
  else if(b.dataset.topic!==undefined) chatTopic=Number(b.dataset.topic);
  else if(b.dataset.community) communityTab=b.dataset.community;
  else if(b.hasAttribute('data-next')){stage=stage===3?-1:stage+1;sessionStorage.setItem('wero-demo-stage',stage)}
  else return;
  render();
  const focusKey=['data-zoom','data-filter','data-topic','data-community','data-point','data-next'].find(k=>b.hasAttribute(k));
  const active=focusKey && [...main.querySelectorAll('['+focusKey+']')].find(el=>el.classList.contains('map-pin')===b.classList.contains('map-pin') && el.getAttribute(focusKey)===b.getAttribute(focusKey));
  active?.focus({preventScroll:true});
});
main.addEventListener('change', event => {
  const input = event.target;
  const id = input.dataset.notification;
  if(!notificationOptions.some(option => option.id === id)) return;
  notificationPrefs[id] = input.checked;
  const feedback = main.querySelector('.profile-feedback');
  try {
    localStorage.setItem(notificationKey, JSON.stringify(notificationPrefs));
    feedback.textContent = 'Pilihan tersimpan.';
  } catch {
    feedback.textContent = 'Pilihan berlaku selama halaman ini terbuka.';
  }
});
main.addEventListener('submit',event=>{
  event.preventDefault();
  if(event.target.id==='account-form') return submitAccount(event.target);
  if(event.target.id==='community-report'){
    const locationName = document.querySelector('#report-location').value.trim();
    const note = document.querySelector('#report-note').value.trim();
    if(!locationName || !note){event.target.querySelector('[data-form-result]').textContent='Isi lokasi dan kondisi sebelum menyimpan.';return;}
    myReports.unshift({category:document.querySelector('#report-category').value,location:locationName,note});
    try { sessionStorage.setItem('wero-demo-reports',JSON.stringify(myReports)); } catch {}
    communityTab='Saya';
    location.hash='komunitas';
    return;
  }
  const place=document.querySelector('#place');
  if(!place.value.trim()){place.setCustomValidity('Isi patokan contoh.');place.reportValidity();place.setCustomValidity('');return}
  const choice=document.querySelector('#need').value;
  need=needs[Number(choice)];stage=0;
  sessionStorage.setItem('wero-demo-need',choice);sessionStorage.setItem('wero-demo-stage',stage);
  location.hash='status';
});
window.addEventListener('hashchange',()=>{main.dataset.enter='';render();main.scrollTop=0;main.focus({preventScroll:true})});
window.addEventListener('online',render);window.addEventListener('offline',render);
function askWorker(action) {
  return new Promise((resolve,reject)=>{
    const pipe=new MessageChannel();
    const timer=setTimeout(()=>{pipe.port1.close();reject(new Error('timeout'))},20000);
    pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();resolve(e.data)};
    worker.postMessage(action,[pipe.port2]);
  });
}
async function readyWorker() {
  if(!('serviceWorker' in navigator)) throw new Error('unsupported');
  await navigator.serviceWorker.register('./offline.js');
  worker=(await navigator.serviceWorker.ready).active;
}
async function saveMap() {
  saving=true;saveMessage='';syncButtons();
  try {
    if(!worker) await readyWorker();
    saved=await askWorker('save');
    if(!saved) throw new Error('unavailable');
    saveMessage='Peta siap dibuka tanpa internet di browser ini.';
  } catch {
    saveMessage='Peta belum tersimpan. Buka melalui localhost atau HTTPS dan coba lagi saat terhubung.';
  } finally {saving=false;syncButtons()}
}
render();
readyWorker().then(()=>askWorker('status')).then(result=>{saved=result;if(route()==='koneksi' && offlineDemo==='unduh' && !saved) { saveMap().then(render); } else if(route()==='profil' || route()==='koneksi' || !navigator.onLine) render(); else syncButtons()}).catch(()=>{});
