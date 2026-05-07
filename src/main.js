// ===== STATE MANAGEMENT (LOCAL STORAGE) =====
const STORAGE_KEYS = {
  ITEMS: 'davy_items',
  TERIMA: 'davy_terima',
  KELUAR: 'davy_keluar',
  RETUR: 'davy_retur',
  CATS: 'davy_cats',
  SUPS: 'davy_sups'
};

function getLocalData(key, fallback) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
}

function setLocalData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Initial Data
const initialItems = [
  { kode:'BOLT-M10-50', nama:'Baut M10x50mm', kat:'Mekanik', sat:'Pcs', rak:'A-01-01', min:50, stok:183, status:'normal', sup:'PT. Sinar Teknik Utama' },
  { kode:'PUMP-HYD-001', nama:'Pompa Hidrolik 5HP', kat:'Hidrolik', sat:'Unit', rak:'B-02-01', min:2, stok:1, status:'kritis', sup:'CV. Maju Jaya Industri' },
  { kode:'VALVE-BALL-3/4', nama:'Valve Ball 3/4 inch', kat:'Mekanik', sat:'Pcs', rak:'A-03-02', min:10, stok:24, status:'normal', sup:'PT. Global Parts Indonesia' },
];

const initialCats = ['Mekanik', 'Elektrikal', 'Pneumatik', 'Hidrolik', 'Seal & Gasket', 'Alat Tangan', 'Consumable'];
const initialSups = ['PT. Sinar Teknik Utama', 'CV. Maju Jaya Industri', 'PT. Global Parts Indonesia', 'UD. Teknik Mandiri'];

let dataItems = getLocalData(STORAGE_KEYS.ITEMS, initialItems);
let dataTerima = getLocalData(STORAGE_KEYS.TERIMA, []);
let dataKeluar = getLocalData(STORAGE_KEYS.KELUAR, []);
let dataRetur = getLocalData(STORAGE_KEYS.RETUR, []);
let dataCats = getLocalData(STORAGE_KEYS.CATS, initialCats);
let dataSups = getLocalData(STORAGE_KEYS.SUPS, initialSups);

// ===== CHART INSTANCES =====
let mainChart = null;
let categoryChart = null;

function initCharts() {
  const ctxMain = document.getElementById('mainChart');
  const ctxCat = document.getElementById('categoryChart');
  if (ctxMain) {
    if (mainChart) mainChart.destroy();
    mainChart = new Chart(ctxMain, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr'],
        datasets: [
          { label: 'Masuk', data: [1200, 1900, 1500, 2100], borderColor: '#F5C518', backgroundColor: 'rgba(245,197,24,0.1)', fill: true, tension: 0.4 },
          { label: 'Keluar', data: [900, 1300, 1100, 1700], borderColor: '#3AC97A', backgroundColor: 'rgba(58,201,122,0.1)', fill: true, tension: 0.4 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#8E95A2' } } } }
    });
  }
  if (ctxCat) {
    if (categoryChart) categoryChart.destroy();
    const cats = {};
    dataItems.forEach(i => cats[i.kat] = (cats[i.kat]||0) + i.stok);
    categoryChart = new Chart(ctxCat, {
      type: 'doughnut',
      data: { labels: Object.keys(cats), datasets: [{ data: Object.values(cats), backgroundColor: ['#F5C518', '#3AC97A', '#2DD4BF', '#E54848', '#8B5CF6'], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '70%' }
    });
  }
}

// ===== RENDER FUNCTIONS =====
function statusChip(s) {
  const m = { selesai:'chip-green', pending:'chip-yellow', retur:'chip-red', kritis:'chip-red', normal:'chip-green', overstock:'chip-cyan' };
  return `<span class="chip ${m[s]||'chip-gray'}"><span class="chip-dot"></span>${s.toUpperCase()}</span>`;
}

function renderMaster(items = dataItems) {
  const grid = document.getElementById('item-grid');
  const tb   = document.getElementById('tbl-master');
  
  if (grid) {
    grid.innerHTML = items.map(r => {
      const col = r.status==='kritis'?'var(--red)':r.status==='normal'?'var(--green)':'var(--cyan)';
      return `<div class="item-card">
        <button class="edit-card-btn" onclick="openEditModal('${r.kode}')"><i class="ph ph-pencil-simple"></i></button>
        <div class="item-code">${r.kode}</div>
        <div class="item-name">${r.nama}</div>
        <div class="item-cat">${r.kat} · Rak ${r.rak}</div>
        <div class="item-stock-row">
          <div>
            <div class="item-stock-num" style="color:${col}">${r.stok}</div>
            <div style="font-size:11px;color:var(--text3)">${r.sat} · Min: ${r.min}</div>
          </div>
          ${statusChip(r.status)}
        </div>
      </div>`;
    }).join('');
  }
  if (tb) {
    tb.innerHTML = items.map(r => `<tr>
      <td class="mono" style="color:var(--yellow);font-size:12px">${r.kode}</td>
      <td class="bold">${r.nama}</td>
      <td>${r.kat}</td>
      <td>${r.sat}</td>
      <td class="mono" style="font-size:12px;color:var(--text3)">${r.rak}</td>
      <td class="num">${r.min}</td>
      <td class="num bold" style="color:${r.status==='kritis'?'var(--red)':'var(--text1)'}">${r.stok}</td>
      <td>${statusChip(r.status)}</td>
      <td><button class="btn-secondary" style="padding:4px 8px" onclick="openEditModal('${r.kode}')"><i class="ph ph-pencil-simple"></i> Edit</button></td>
    </tr>`).join('');
  }
}

// ===== NAVIGATION =====
window.showPage = function(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const page = document.getElementById('page-'+id);
  if (page) page.classList.add('active');
  const btns = document.querySelectorAll('.nav-btn');
  const labels = {home:'Dashboard',terima:'Penerimaan',keluar:'Pengeluaran',retur:'Retur',laporan:'Laporan Stok',opname:'Stok Opname',master:'Master Barang'};
  btns.forEach(b => { if(b.textContent.trim()===labels[id]) b.classList.add('active'); });
  if(id==='home') updateHomeStats();
  if(id==='laporan') initCharts();
  renderMaster();
}

// ===== MANAGE CAT & SUP =====
let currentManageType = ''; 
window.openManageModal = function(type) {
  currentManageType = type;
  const title = type === 'cat' ? 'Kelola Kategori' : 'Kelola Supplier Utama';
  document.getElementById('manage-title').textContent = title;
  renderManageList();
  openModal('modal-manage');
}

function renderManageList() {
  const list = type === 'cat' ? dataCats : dataSups;
  const el = document.getElementById('manage-list');
  const data = currentManageType === 'cat' ? dataCats : dataSups;
  el.innerHTML = data.map((item, idx) => `
    <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg2); padding:10px 15px; border-radius:8px; border:1px solid var(--border)">
      <span style="color:var(--text1); font-weight:500">${item}</span>
      <button onclick="handleRemoveManageItem(${idx})" style="background:none; border:none; color:var(--red); cursor:pointer"><i class="ph ph-trash"></i></button>
    </div>
  `).join('');
  updateDropdowns();
}

window.handleAddItemToManage = function() {
  const val = document.getElementById('manage-input').value.trim();
  if (!val) return;
  if (currentManageType === 'cat') {
    if(!dataCats.includes(val)) dataCats.push(val);
    setLocalData(STORAGE_KEYS.CATS, dataCats);
  } else {
    if(!dataSups.includes(val)) dataSups.push(val);
    setLocalData(STORAGE_KEYS.SUPS, dataSups);
  }
  document.getElementById('manage-input').value = '';
  renderManageList();
  showToast('✓ Berhasil ditambahkan!', 'var(--green)');
}

window.handleRemoveManageItem = function(idx) {
  if (currentManageType === 'cat') {
    dataCats.splice(idx, 1);
    setLocalData(STORAGE_KEYS.CATS, dataCats);
  } else {
    dataSups.splice(idx, 1);
    setLocalData(STORAGE_KEYS.SUPS, dataSups);
  }
  renderManageList();
}

function updateDropdowns() {
  const catList = document.getElementById('list-cats');
  const supList = document.getElementById('list-sups');
  const itemNamesList = document.getElementById('list-items-names');
  const filterCat = document.getElementById('master-cat');

  if (catList) catList.innerHTML = dataCats.map(c => `<option value="${c}">`).join('');
  if (supList) supList.innerHTML = dataSups.map(s => `<option value="${s}">`).join('');
  if (itemNamesList) {
    itemNamesList.innerHTML = dataItems.map(i => `<option value="${i.nama}">`).join('');
  }
  
  if (filterCat) {
    const currentVal = filterCat.value;
    filterCat.innerHTML = '<option value="">Semua Kategori</option>' + dataCats.map(c => `<option value="${c}">${c}</option>`).join('');
    filterCat.value = currentVal;
  }
}

// ===== MODAL LOGIC =====
window.openModal = function(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
  updateDropdowns();
}
window.closeModal = function(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}

window.openEditModal = function(kode) {
  const item = dataItems.find(i => i.kode === kode);
  if (!item) return;
  updateDropdowns();
  openModal('modal-master');
  document.querySelector('#modal-master .modal-title').innerHTML = '<i class="ph ph-pencil-simple"></i> Edit Barang';
  document.getElementById('f-m-kode').value = item.kode;
  document.getElementById('f-m-nama').value = item.nama;
  document.getElementById('f-m-kat').value = item.kat;
  document.getElementById('f-m-sat').value = item.sat;
  document.getElementById('f-m-rak').value = item.rak;
  document.getElementById('f-m-min').value = item.min;
  document.getElementById('f-m-stok').value = item.stok;
  if(document.getElementById('f-m-sup')) document.getElementById('f-m-sup').value = item.sup || '';
}

window.saveAndClose = function(id) {
  if (id === 'modal-master') {
    const kat  = document.getElementById('f-m-kat').value.trim();
    const sup  = document.getElementById('f-m-sup').value.trim();
    
    // Auto-add new cat/sup to suggestions
    if (kat && !dataCats.includes(kat)) {
      dataCats.push(kat);
      setLocalData(STORAGE_KEYS.CATS, dataCats);
    }
    if (sup && !dataSups.includes(sup)) {
      dataSups.push(sup);
      setLocalData(STORAGE_KEYS.SUPS, dataSups);
    }

    const kode = document.getElementById('f-m-kode').value;
    const itemData = {
      kode,
      nama: document.getElementById('f-m-nama').value,
      kat: kat,
      sat: document.getElementById('f-m-sat').value,
      rak: document.getElementById('f-m-rak').value,
      min: parseInt(document.getElementById('f-m-min').value) || 0,
      stok: parseInt(document.getElementById('f-m-stok').value) || 0,
      sup: sup,
      status: (parseInt(document.getElementById('f-m-stok').value) || 0) <= (parseInt(document.getElementById('f-m-min').value) || 0) ? 'kritis' : 'normal'
    };
    const idx = dataItems.findIndex(i => i.kode === kode);
    if (idx > -1) dataItems[idx] = itemData;
    else dataItems.push(itemData);
    setLocalData(STORAGE_KEYS.ITEMS, dataItems);
    renderMaster();
    updateDropdowns();
  }
  closeModal(id);
  showToast('✓ Data berhasil disimpan!', 'var(--green)');
}

window.showToast = function(msg, bg) {
  const t = document.createElement('div');
  t.style.cssText = `position:fixed;bottom:48px;right:24px;background:${bg};color:#000;padding:12px 24px;border-radius:12px;font-family:var(--head);font-weight:700;font-size:15px;z-index:9999;box-shadow:0 10px 30px rgba(0,0,0,0.3);animation:toast-in 0.5s forwards`;
  t.innerHTML = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 500); }, 3000);
}

function updateHomeStats() {
  const elY = document.querySelector('.stat-val.yellow');
  const elR = document.querySelector('.stat-val.red');
  if(elY) elY.textContent = dataItems.length;
  if(elR) elR.textContent = dataItems.filter(i => i.stok <= i.min).length;
}

window.handleLogin = function() {
  const btn = document.querySelector('.btn-login');
  btn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Memverifikasi...';
  setTimeout(() => {
    document.getElementById('page-login').style.display = 'none';
    showToast('👋 Selamat Datang, Admin!', 'var(--yellow)');
  }, 1000);
}

// ===== CLOCK & TICKER =====
function updateClock() {
  const el = document.getElementById('clock');
  if (el) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    el.textContent = `${dateStr} — ${timeStr}`;
  }
}
setInterval(updateClock, 1000);

const tickerItems = [
  {label:'STOK KRITIS', val:'Pompa Hidrolik 5HP — Sisa 1 unit'},
  {label:'PENERIMAAN', val:'TRB-2025-0401 · 200 Pcs Baut M10'},
  {label:'INFO', val:'Sistem Manajemen Gudang Davy Primatehnik Aktif'},
];
function buildTicker() {
  const inner = document.getElementById('ticker-inner');
  if (inner) {
    inner.innerHTML = [...tickerItems, ...tickerItems].map(i=>`<span class="ticker-item"><span>${i.label}</span>${i.val}</span>`).join('');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  buildTicker();
  updateDropdowns();
  showPage('home');
});
