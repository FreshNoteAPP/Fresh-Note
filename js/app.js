// ============================================================
// FreshNote — app.js  (versi diperbaiki)
// Perbaikan: RLS-aware, upgrade flow, fix label filter,
//            menu profil aktif, Google OAuth toggle,
//            service worker, katalog lengkap, notif warning
// ============================================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY, APP_NAME, FREE_ITEM_LIMIT, GOOGLE_OAUTH_ENABLED } from './config.js';
import { categories, freshItems, foodItems, promoItems, quickActions, profileMenus, areaOptions } from './data.js';

// ── DOM refs ─────────────────────────────────────────────────
const root       = document.getElementById('root');
const modalHost  = document.getElementById('modalHost');
const bottomNav  = document.getElementById('bottomNav');
const notifyBtn  = document.getElementById('notifyIconBtn');

// ── State ────────────────────────────────────────────────────
const state = {
  authMode:      'login',
  nav:           'home',
  view:          'auth',
  category:      'fresh',
  query:         '',
  catalogFilter: 'all',
  catalogSort:   'default',
  modal:         null,
  session:       null,
  profile:       null,
  items:         [],
  toastTimer:    null,
  formData:      null,
  editedId:      null,
  selectedArea:  'Area Unmul',
  rememberedEmail: localStorage.getItem('fn_email') || '',
  rememberMe:    true,
  notifiedKeys:  new Set(),
  setupMissing:  !SUPABASE_URL || SUPABASE_URL.includes('PASTE_') || !SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes('PASTE_'),
};

const supabase = state.setupMissing ? null : createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

// ── Helpers ──────────────────────────────────────────────────
function esc(str = '') {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(n) {
  const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + Number(n || 0));
  return d.toISOString().slice(0, 10);
}

function daysLeft(dateStr) {
  if (!dateStr) return 0;
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.round((new Date(`${dateStr}T00:00:00`) - now) / 86400000);
}

function fmtDate(dateStr) {
  if (!dateStr) return '-';
  return new Intl.DateTimeFormat('id-ID', { day:'2-digit', month:'short', year:'numeric' })
    .format(new Date(`${dateStr}T00:00:00`));
}

function statusOf(item) {
  const n = daysLeft(item.expiry_date);
  if (n < 0)  return { key:'expired', label:`Sudah expired ${Math.abs(n)} hari lalu`, tone:'danger' };
  if (n <= Number(item.reminder_days || 3)) return { key:'soon', label:`Mau habis ${n} hari lagi`, tone:'warn' };
  return { key:'safe', label:`Aman ${n} hari lagi`, tone:'success' };
}

function countByStatus(items) {
  return {
    all:     items.length,
    soon:    items.filter(x => statusOf(x).key === 'soon').length,
    expired: items.filter(x => statusOf(x).key === 'expired').length,
    safe:    items.filter(x => statusOf(x).key === 'safe').length,
  };
}

function avatarLetter(name='') { return String(name||'F').trim()[0].toUpperCase(); }

function itemEmoji(item) {
  const map = { fresh:'🌿', food:'🍗', 'Bahan Segar':'🌿', Makanan:'🍗', Minuman:'🥤',
    'Rumah Tangga':'🧽', Obat:'💊', Lainnya:'📦' };
  return item.icon || map[item.category] || '📦';
}

function getAllCatalog() {
  return [
    ...freshItems.map(x => ({ ...x, categoryKey:'fresh' })),
    ...foodItems.map(x  => ({ ...x, categoryKey:'food'  })),
  ];
}

function getCatalogByTab(tab) {
  if (tab === 'all')  return getAllCatalog();
  if (tab === 'food') return foodItems;
  return freshItems;
}

function filteredCatalog(query='', tab='fresh') {
  const data = getCatalogByTab(tab);
  const q = query.trim().toLowerCase();
  return data.filter(x => !q || `${x.name} ${x.desc} ${x.shelfLife}`.toLowerCase().includes(q));
}

function filteredSavedItems() {
  let list = [...state.items];
  if (state.query) {
    const q = state.query.toLowerCase();
    list = list.filter(x => `${x.title} ${x.category} ${x.notes||''}`.toLowerCase().includes(q));
  }
  if (state.catalogFilter === 'soon')    list = list.filter(x => statusOf(x).key === 'soon');
  if (state.catalogFilter === 'expired') list = list.filter(x => statusOf(x).key === 'expired');
  if (state.catalogFilter === 'safe')    list = list.filter(x => statusOf(x).key === 'safe');
  if (state.catalogSort === 'soonest') list.sort((a,b) => daysLeft(a.expiry_date) - daysLeft(b.expiry_date));
  if (state.catalogSort === 'newest')  list.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  if (state.catalogSort === 'oldest')  list.sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
  return list;
}

function canAddMore() {
  if (!state.profile || state.profile.plan === 'premium') return true;
  if (state.items.length < FREE_ITEM_LIMIT) return true;
  openUpgradeModal('limit');
  return false;
}

function isPremium() { return state.profile?.plan === 'premium'; }

// ── Toast ────────────────────────────────────────────────────
function showToast(title, message, type='') {
  clearTimeout(state.toastTimer);
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
  t.className = `toast ${type}`;
  t.style.display = 'block';
  t.innerHTML = `<strong>${esc(title)}</strong><span>${esc(message)}</span>`;
  state.toastTimer = setTimeout(() => t.style.display='none', 3000);
}

// ── Modal ────────────────────────────────────────────────────
function openModal(html, cls='') {
  modalHost.innerHTML = `
    <div class="modal-backdrop" data-close-modal>
      <div class="modal ${cls}" role="dialog" aria-modal="true" data-stop>
        ${html}
      </div>
    </div>`;
}

function closeModal() {
  modalHost.innerHTML = '';
  state.modal = state.formData = state.editedId = null;
}

// ── Render: Auth ─────────────────────────────────────────────
function renderAuth() {
  const reg = state.authMode === 'register';
  root.innerHTML = `
    <section class="auth-screen">
      <div class="auth-card">
        <img class="auth-logo" src="assets/logo.png" alt="FreshNote">
        <h1>FreshNote</h1>
        <p class="sub">Kelola bahan, pantau masa habis, dan simpan data per akun.</p>
        <div class="screen-card" style="padding:14px;text-align:left;">
          <div class="chip-row" style="margin-bottom:14px;">
            <button class="chip ${!reg?'active':''}" data-auth-tab="login">Masuk</button>
            <button class="chip ${reg?'active':''}"  data-auth-tab="register">Daftar</button>
          </div>
          <form id="authForm" class="auth-form">
            ${reg ? `<div class="field"><label>Nama</label><input class="input" name="full_name" placeholder="Nama kamu" required></div>` : ''}
            <div class="field"><label>Email</label><input class="input" type="email" name="email" placeholder="nama@email.com" value="${esc(state.rememberedEmail)}" required></div>
            <div class="field"><label>Password</label><input class="input" type="password" name="password" placeholder="Minimal 6 karakter" required></div>
            <label class="checkbox-row"><input type="checkbox" name="remember" ${state.rememberMe?'checked':''}> Remember me</label>
            <button class="btn primary full" type="submit">${reg ? 'Daftar' : 'Login'}</button>
          </form>
          ${GOOGLE_OAUTH_ENABLED ? `
          <div class="oauth-row" style="margin-top:12px;">
            <button class="oauth-btn" id="googleLoginBtn">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google">
              <span>Masuk dengan Google</span>
            </button>
          </div>` : ''}
          <div class="auth-toggle">
            ${reg ? 'Sudah punya akun?' : 'Belum punya akun?'}
            <button type="button" data-switch-auth>${reg ? 'Masuk sekarang' : 'Daftar sekarang'}</button>
          </div>
        </div>
        ${state.setupMissing ? `
        <div class="notice danger" style="margin-top:12px;text-align:left;">
          ⚠️ Koneksi Supabase belum diisi. Tempel URL dan anon key di <code>js/config.js</code>.
        </div>` : `
        <div class="notice warn" style="margin-top:12px;text-align:left;">
          Jika register membutuhkan verifikasi email, matikan <em>Confirm email</em> di Supabase Authentication.
        </div>`}
      </div>
    </section>`;
}

// ── Render: Home ─────────────────────────────────────────────
function renderHomePage() {
  const counts = countByStatus(state.items);
  const soon   = state.items.filter(x => statusOf(x).key === 'soon').slice(0,3);

  root.innerHTML = `
    <div class="view">
      <div class="search-row">
        <div class="search-box">
          <span class="search-ico">⌕</span>
          <input id="searchInput" placeholder="Cari bahan..." value="${esc(state.query)}">
        </div>
        <button class="search-filter" id="filterBtn" aria-label="Filter">☰</button>
      </div>

      <div class="screen-card hero-card">
        <div class="quick-row">
          <div class="quick-chip">🚚 Belanja Xpress</div>
          <button class="area-chip" id="areaBtn">${esc(state.selectedArea)} ↓</button>
        </div>
      </div>

      <div class="promo-banner">
        <img src="assets/promo1.png" alt="Promo FreshNote">
      </div>

      ${soon.length ? `
      <div class="notice warn" style="margin-top:10px;">
        ⚠️ <strong>${soon.length} bahan</strong> akan segera kadaluarsa:
        ${soon.map(x=>`<em>${esc(x.title)}</em> (${esc(statusOf(x).label)})`).join(', ')}.
        <button class="inline-link" data-open-saved style="margin-left:4px;">Lihat semua →</button>
      </div>` : ''}

      <div class="section">
        <div class="section-head">
          <div class="section-title"><span class="icon">🌿</span><span>Kategori Bahan-Bahan Segar</span></div>
          <button class="link-btn" data-open-catalog="fresh">Lihat Semua</button>
        </div>
        <div class="horizontal-list">
          <div class="food-card big-add-card" data-open-form="fresh"><div class="plus">+</div></div>
          ${freshItems.slice(0,6).map(renderCatalogThumb).join('')}
        </div>
      </div>

      <div class="section">
        <div class="section-head">
          <div class="section-title"><span class="icon">🍗</span><span>Kategori Bahan Makanan & Minuman</span></div>
          <button class="link-btn" data-open-catalog="food">Lihat Semua</button>
        </div>
        <div class="horizontal-list">
          <div class="food-card big-add-card" data-open-form="food"><div class="plus">+</div></div>
          ${foodItems.slice(0,6).map(renderCatalogThumb).join('')}
        </div>
      </div>

      <div class="section">
        <div class="section-head">
          <div class="section-title"><span class="icon">🔥</span><span>Promosi Minggu Ini</span></div>
          <button class="link-btn" data-open-promo>Lihat Semua</button>
        </div>
        <div class="horizontal-list" style="grid-auto-columns:132px;">
          ${promoItems.map(renderPromoCard).join('')}
        </div>
      </div>

      <div class="screen-card summary-card">
        <div class="section-title"><span class="icon">⌛</span><span>Ringkasan Pengingat</span></div>
        <div class="summary-grid">
          <div class="mini-stat"><strong>${counts.safe}</strong><span>Aman</span></div>
          <div class="mini-stat"><strong style="color:var(--warn)">${counts.soon}</strong><span>Mau habis</span></div>
          <div class="mini-stat"><strong style="color:var(--danger)">${counts.expired}</strong><span>Expired</span></div>
        </div>
        <div class="notice ${isPremium()?'':'warn'}" style="margin-top:12px;">
          ${isPremium()
            ? '⭐ Premium aktif. Item tak terbatas, notifikasi browser, dan export CSV tersedia.'
            : `🌿 Free plan aktif. Batas ${FREE_ITEM_LIMIT} item. <button class="inline-link" data-open-upgrade>Upgrade Premium →</button>`}
        </div>
        <div class="actions-bar">
          <button class="btn primary small" data-open-reminder>Tambah pengingat</button>
          <button class="btn secondary small" data-open-saved>Daftar saya</button>
        </div>
      </div>
    </div>`;
}

// ── Render: Saved ─────────────────────────────────────────────
function renderSaved() {
  const items  = filteredSavedItems();
  const counts = countByStatus(state.items);
  root.innerHTML = `
    <div class="view">
      <div class="page-title">
        <button class="back-btn" data-back="home">←</button>
        <div>
          <h2>Pengingat Saya</h2>
          <p>${isPremium() ? 'Unlimited reminder aktif ⭐' : `Free plan — ${state.items.length}/${FREE_ITEM_LIMIT} item terpakai`}</p>
        </div>
      </div>

      <div class="search-row" style="margin-bottom:8px;">
        <div class="search-box">
          <span class="search-ico">⌕</span>
          <input id="searchInput" placeholder="Cari item saya..." value="${esc(state.query)}">
        </div>
      </div>

      <div class="chip-row" style="margin-bottom:8px;">
        <button class="chip ${state.catalogFilter==='all'?'active':''}"     data-saved-filter="all">Semua (${counts.all})</button>
        <button class="chip ${state.catalogFilter==='safe'?'active':''}"    data-saved-filter="safe">Aman (${counts.safe})</button>
        <button class="chip ${state.catalogFilter==='soon'?'active':''}"    data-saved-filter="soon">Mau habis (${counts.soon})</button>
        <button class="chip ${state.catalogFilter==='expired'?'active':''}" data-saved-filter="expired">Expired (${counts.expired})</button>
      </div>

      ${!isPremium() ? `
      <div class="upgrade-bar" data-open-upgrade>
        <div>
          <strong>⭐ Upgrade ke Premium</strong>
          <p>Item tak terbatas, export CSV, notifikasi browser</p>
        </div>
        <button class="btn primary small">Upgrade</button>
      </div>` : ''}

      <div class="saved-list" style="margin-top:10px;">
        ${items.length
          ? items.map(renderSavedCard).join('')
          : `<div class="screen-card" style="padding:24px;text-align:center;color:var(--muted);">
               <div style="font-size:48px;margin-bottom:10px;">📭</div>
               Belum ada pengingat. Tambahkan dari tombol + atau dari katalog.
             </div>`}
      </div>

      <div style="margin-top:12px;">
        <button class="btn primary full" data-open-reminder>+ Tambah Pengingat Baru</button>
      </div>
    </div>`;
}

// ── Render: Profile ──────────────────────────────────────────
function renderProfile() {
  const initials = avatarLetter(state.profile?.full_name || state.session?.user?.email || 'F');
  const plan     = state.profile?.plan || 'free';
  root.innerHTML = `
    <div class="view">
      <div class="page-title">
        <button class="back-btn" data-back="home">←</button>
        <div><h2>Profil Saya</h2><p>Atur akun dan status langganan.</p></div>
      </div>

      <div class="profile-card">
        <div class="profile-head">
          <div class="avatar">${esc(initials)}</div>
          <div>
            <p class="profile-name">${esc(state.profile?.full_name || 'Pengguna FreshNote')}</p>
            <div class="profile-email">${esc(state.session?.user?.email || '-')}</div>
          </div>
        </div>

        <div class="profile-section">
          <div class="section-title"><span class="icon">◉</span><span>Status Akun</span></div>
          <div class="saved-chip-row" style="margin-top:8px;">
            <span class="pill ${plan==='premium'?'success':'warn'}">${plan.toUpperCase()}</span>
            <span class="pill">${state.items.length}/${plan==='premium'?'∞':FREE_ITEM_LIMIT} item</span>
          </div>
          ${!isPremium() ? `
          <div class="upgrade-bar" data-open-upgrade style="margin-top:10px;">
            <div>
              <strong>⭐ Upgrade ke Premium</strong>
              <p>Item tak terbatas, export CSV, notifikasi browser</p>
            </div>
            <button class="btn primary small">Upgrade</button>
          </div>` : `
          <div class="notice" style="margin-top:10px;">
            ✅ Kamu pengguna Premium! Nikmati semua fitur tanpa batas.
          </div>`}
        </div>

        <div class="profile-section">
          <div class="section-title"><span class="icon">⚙</span><span>Pengaturan</span></div>
          <div class="profile-list">
            ${profileMenus.map(group => `
              <div>
                <div style="font-size:12px;font-weight:700;margin:8px 0 6px;color:var(--muted);">${esc(group.section)}</div>
                ${group.items.map(item => `
                  <div class="menu-row" data-profile-action="${esc(item.action)}" style="cursor:pointer;">
                    <div class="left">
                      <span class="ico">${esc(item.icon)}</span>
                      <span>${esc(item.label)}</span>
                    </div>
                    <span>›</span>
                  </div>`).join('')}
              </div>`).join('')}
          </div>
        </div>

        <div class="actions-bar">
          <button class="btn primary small" data-open-reminder>Tambah pengingat</button>
          <button class="btn secondary small" id="exportCsvBtn">Export CSV</button>
          <button class="btn ghost small" id="logoutBtn">Keluar</button>
        </div>
      </div>
    </div>`;
}

// ── Render: Catalog ──────────────────────────────────────────
function renderCatalogView() {
  const tab  = state.category;
  const list = filteredCatalog(state.query, tab);
  const catLabel = { fresh:'Bahan-Bahan Segar', food:'Makanan & Minuman', all:'Semua Kategori' };

  // Group by group key
  const groups = {};
  list.forEach(item => {
    const g = item.group || 'Lainnya';
    if (!groups[g]) groups[g] = [];
    groups[g].push(item);
  });

  root.innerHTML = `
    <div class="view">
      <div class="page-title">
        <button class="back-btn" data-back="home">←</button>
        <div>
          <h2>${esc(catLabel[tab] || 'Katalog')}</h2>
          <p>Klik kartu untuk detail atau tambah pengingat.</p>
        </div>
      </div>

      <div class="search-row" style="margin-bottom:8px;">
        <div class="search-box">
          <span class="search-ico">⌕</span>
          <input id="searchInput" placeholder="Cari bahan..." value="${esc(state.query)}">
        </div>
      </div>

      <div class="chip-row" style="margin-bottom:10px;">
        <button class="chip ${tab==='fresh'?'active':''}" data-category-tab="fresh">Bahan Segar</button>
        <button class="chip ${tab==='food'?'active':''}"  data-category-tab="food">Makanan & Minuman</button>
        <button class="chip ${tab==='all'?'active':''}"   data-category-tab="all">Semua</button>
      </div>

      ${Object.entries(groups).map(([grp, items]) => `
        <div class="section">
          <div class="section-head">
            <div class="section-title"><span>${esc(grp)}</span></div>
          </div>
          <div class="catalog-grid">${items.map(renderCatalogCard).join('')}</div>
        </div>`).join('')}

      ${list.length === 0 ? `<div class="screen-card" style="padding:24px;text-align:center;color:var(--muted);">
        Tidak ada bahan yang cocok dengan pencarian kamu.
      </div>` : ''}
    </div>`;
}

// ── Card renderers ───────────────────────────────────────────
function renderCatalogThumb(item) {
  return `
    <button class="food-card" data-open-detail="${esc(item.id)}" title="${esc(item.name)}">
      <div class="food-thumb">${esc(item.icon)}</div>
      <p class="food-title">${esc(item.name)}</p>
      <div class="food-sub">Masa berlaku</div>
      <div class="food-sub" style="font-weight:700;color:var(--text);margin-top:2px;">${esc(item.shelfLife)}</div>
      <div class="food-action">+</div>
    </button>`;
}

function renderPromoCard(item) {
  return `
    <div class="promo-card" data-open-promo-detail="${esc(item.id)}">
      <img class="promo-image" src="${esc(item.image)}" alt="${esc(item.title)}">
      <div class="promo-body">
        <div class="promo-badge">${esc(item.badge)}</div>
        <p class="promo-title">${esc(item.title)}</p>
        <p class="promo-sub">${esc(item.subtitle)}</p>
      </div>
    </div>`;
}

function renderCatalogCard(item) {
  return `
    <article class="catalog-card" data-open-detail="${esc(item.id)}">
      <div class="catalog-hero">${esc(item.icon)}</div>
      <p class="catalog-name">${esc(item.name)}</p>
      <p class="catalog-sub">${esc(item.desc)}</p>
      <div class="catalog-footer">
        <div>
          <div class="catalog-sub" style="margin:0;">Masa berlaku</div>
          <div class="catalog-name" style="margin-top:2px;">${esc(item.shelfLife)}</div>
        </div>
        <button class="mini-plus" data-add-catalog="${esc(item.id)}">+</button>
      </div>
    </article>`;
}

function renderSavedCard(item) {
  const status = statusOf(item);
  const n      = daysLeft(item.expiry_date);
  const barPct = Math.max(0, Math.min(100, (n / 14) * 100));
  const barClr = status.key==='expired'?'var(--danger)':status.key==='soon'?'var(--warn)':'var(--success)';
  return `
    <div class="saved-card">
      <div class="saved-top">
        <div style="display:flex;gap:10px;align-items:flex-start;">
          <div class="food-thumb" style="width:52px;height:52px;margin:0;border-radius:14px;font-size:22px;flex-shrink:0;">
            ${item.image_data ? `<img src="${esc(item.image_data)}" alt="${esc(item.title)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">` : esc(itemEmoji(item))}
          </div>
          <div>
            <p class="saved-name">${esc(item.title)}</p>
            <div class="saved-meta">${esc(item.category)} · ${esc(item.quantity||1)} ${esc(item.unit||'pcs')}</div>
          </div>
        </div>
        <button class="mini-plus" data-toggle-fav="${esc(item.id)}" title="Favorit">${item.is_favorite?'★':'☆'}</button>
      </div>

      <div style="margin:10px 0 4px;height:5px;border-radius:99px;background:var(--line);overflow:hidden;">
        <div style="height:100%;width:${barPct}%;background:${barClr};border-radius:99px;transition:width .4s;"></div>
      </div>

      <div class="saved-chip-row">
        <span class="pill ${status.tone}">${esc(status.label)}</span>
        <span class="pill">Habis: ${esc(fmtDate(item.expiry_date))}</span>
        <span class="pill">⏰ H-${esc(item.reminder_days||3)}</span>
        ${item.is_favorite?'<span class="pill">★ Favorit</span>':''}
      </div>
      <div class="actions-bar">
        <button class="btn secondary small" data-edit-item="${esc(item.id)}">Ubah</button>
        <button class="btn ghost small"     data-open-detail="${esc(item.id)}">Detail</button>
        <button class="btn danger small"    data-delete-item="${esc(item.id)}">Hapus</button>
      </div>
    </div>`;
}

// ── Modals ───────────────────────────────────────────────────
function renderDetailModal(item, fromDb=false) {
  const status = fromDb ? statusOf(item) : null;
  openModal(`
    <div class="modal-inner">
      <div class="modal-head">
        <strong>${fromDb ? 'Detail Pengingat' : 'Detail Bahan'}</strong>
        <button class="icon-btn" data-close>✕</button>
      </div>
      <div class="detail-card">
        <div class="detail-hero" style="min-height:200px;">
          ${fromDb && item.image_data
            ? `<img src="${esc(item.image_data)}" alt="${esc(item.title)}" style="max-height:200px;object-fit:contain;">`
            : `<div class="emoji" style="font-size:90px;">${esc(item.icon || itemEmoji(item))}</div>`}
        </div>
        <div class="detail-body">
          <h3 class="detail-title">${esc(item.title || item.name)}</h3>
          <div class="detail-desc">${esc(item.desc || item.notes || 'Bahan ini bisa dipantau masa habisnya melalui FreshNote.')}</div>
          <div class="saved-chip-row" style="margin-top:12px;">
            ${fromDb
              ? `<span class="pill ${status.tone}">${esc(status.label)}</span>
                 <span class="pill">Habis: ${esc(fmtDate(item.expiry_date))}</span>
                 <span class="pill">⏰ H-${esc(item.reminder_days||3)}</span>`
              : `<span class="pill">Masa berlaku: ${esc(item.shelfLife)}</span>
                 ${item.group ? `<span class="pill">${esc(item.group)}</span>` : ''}`}
          </div>
          <div class="detail-meta">
            <div>
              <div class="meta-label">Kategori</div>
              <div class="meta-value">${esc(item.category || item.group || 'Umum')}</div>
            </div>
            <button class="round-plus" data-from-detail-add='${JSON.stringify({...item,fromDb}).replace(/'/g,"&#39;")}'>+</button>
          </div>
        </div>
      </div>
    </div>`);
}

function renderFormModal(item=null, presetCategory='fresh') {
  const isEdit = Boolean(item);
  state.editedId = isEdit ? item.id : null;
  state.formData = item ? {
    title:         item.title || item.name || '',
    category:      item.category || (presetCategory==='food'?'Makanan':'Bahan Segar'),
    quantity:      item.quantity || 1,
    unit:          item.unit || 'pcs',
    expiry_date:   item.expiry_date || addDaysISO(item.days || 3),
    reminder_days: item.reminder_days || 3,
    notes:         item.notes || item.desc || '',
    image_data:    item.image_data || '',
    is_favorite:   item.is_favorite ?? false,
  } : {
    title:'', category: presetCategory==='food'?'Makanan':'Bahan Segar',
    quantity:1, unit:'pcs', expiry_date: addDaysISO(3),
    reminder_days:3, notes:'', image_data:'', is_favorite:false,
  };

  const preview = state.formData.image_data
    ? `<img src="${esc(state.formData.image_data)}" alt="preview" style="max-height:160px;object-fit:contain;">`
    : `<div style="font-size:56px;">📷</div>`;

  openModal(`
    <div class="modal-inner">
      <div class="modal-head">
        <strong>${isEdit ? 'Ubah Pengingat' : 'Tambah Pengingat'}</strong>
        <button class="icon-btn" data-close>✕</button>
      </div>
      <form id="itemForm" class="auth-form">

        <div class="screen-card" style="padding:12px;text-align:center;margin-bottom:12px;">
          <div class="detail-hero" style="min-height:140px;border-radius:14px;background:#f2fff9;margin-bottom:8px;overflow:hidden;">
            ${preview}
          </div>
          ${isPremium()
            ? `<input class="input" type="file" id="imageInput" accept="image/*">
               <div style="font-size:11px;color:var(--muted);margin-top:6px;">Upload foto bahan (opsional)</div>`
            : `<div class="notice warn" style="margin-top:6px;font-size:11px;">
                 📷 Upload foto hanya untuk Premium.
                 <button type="button" class="inline-link" data-open-upgrade>Upgrade →</button>
               </div>`}
        </div>

        <div class="field">
          <label>Nama bahan *</label>
          <input class="input" name="title" value="${esc(state.formData.title)}" placeholder="Contoh: Mentimun" required>
        </div>
        <div class="field">
          <label>Kategori</label>
          <select class="input" name="category">
            <option ${state.formData.category==='Bahan Segar'?'selected':''}>Bahan Segar</option>
            <option ${state.formData.category==='Makanan'?'selected':''}>Makanan</option>
            <option ${state.formData.category==='Minuman'?'selected':''}>Minuman</option>
            <option ${state.formData.category==='Rumah Tangga'?'selected':''}>Rumah Tangga</option>
            <option ${state.formData.category==='Lainnya'?'selected':''}>Lainnya</option>
          </select>
        </div>
        <div class="filter-row">
          <div class="field">
            <label>Jumlah</label>
            <input class="input" name="quantity" type="number" min="1" value="${esc(state.formData.quantity)}" required>
          </div>
          <div class="field">
            <label>Satuan</label>
            <input class="input" name="unit" value="${esc(state.formData.unit)}" placeholder="pcs" required>
          </div>
        </div>
        <div class="filter-row">
          <div class="field">
            <label>Tanggal kadaluarsa *</label>
            <input class="input" name="expiry_date" type="date" value="${esc(state.formData.expiry_date)}" min="${todayISO()}" required>
          </div>
          <div class="field">
            <label>Ingatkan H- (hari)</label>
            <input class="input" name="reminder_days" type="number" min="1" max="30" value="${esc(state.formData.reminder_days)}" required>
          </div>
        </div>
        <div class="field">
          <label>Catatan</label>
          <textarea class="input textarea" name="notes" placeholder="Catatan tambahan...">${esc(state.formData.notes)}</textarea>
        </div>
        <label class="checkbox-row">
          <input type="checkbox" name="favorite" ${state.formData.is_favorite?'checked':''}> Tandai sebagai favorit ★
        </label>
        <button class="btn primary full" type="submit">${isEdit ? 'Simpan Perubahan' : 'Simpan Pengingat'}</button>
      </form>
    </div>`);
}

function renderFilterModal() {
  openModal(`
    <div class="modal-inner">
      <div class="modal-head"><strong>Filter & Urutan</strong><button class="icon-btn" data-close>✕</button></div>
      <div class="field">
        <label style="font-weight:700;font-size:13px;">Urutkan berdasarkan</label>
        <div class="chip-row" style="flex-wrap:wrap;margin-top:6px;">
          <button class="chip ${state.catalogSort==='default'?'active':''}"  data-set-sort="default">Default</button>
          <button class="chip ${state.catalogSort==='newest'?'active':''}"   data-set-sort="newest">Paling Baru</button>
          <button class="chip ${state.catalogSort==='oldest'?'active':''}"   data-set-sort="oldest">Paling Lama</button>
          <button class="chip ${state.catalogSort==='soonest'?'active':''}"  data-set-sort="soonest">Paling Cepat Habis</button>
        </div>
      </div>
      <div class="field" style="margin-top:12px;">
        <label style="font-weight:700;font-size:13px;">Filter status</label>
        <div class="chip-row" style="flex-wrap:wrap;margin-top:6px;">
          <button class="chip ${state.catalogFilter==='all'?'active':''}"     data-saved-filter="all">Semua</button>
          <button class="chip ${state.catalogFilter==='safe'?'active':''}"    data-saved-filter="safe">Aman</button>
          <button class="chip ${state.catalogFilter==='soon'?'active':''}"    data-saved-filter="soon">Mau Habis</button>
          <button class="chip ${state.catalogFilter==='expired'?'active':''}" data-saved-filter="expired">Sudah Expired</button>
        </div>
      </div>
    </div>`);
}

function renderAreaModal() {
  openModal(`
    <div class="modal-inner">
      <div class="modal-head"><strong>Pilih Area</strong><button class="icon-btn" data-close>✕</button></div>
      <div class="chip-row" style="flex-wrap:wrap;">
        ${areaOptions.map(a => `
          <button class="chip ${state.selectedArea===a?'active':''}" data-set-area="${esc(a)}">${esc(a)}</button>
        `).join('')}
      </div>
      <div class="notice" style="margin-top:12px;">
        Pilihan area ini digunakan untuk menampilkan promo lokal yang relevan.
      </div>
    </div>`);
}

function renderPromoModal(id) {
  const p = promoItems.find(x => x.id === id);
  if (!p) return;
  openModal(`
    <div class="modal-inner">
      <div class="modal-head"><strong>Detail Promo</strong><button class="icon-btn" data-close>✕</button></div>
      <div class="detail-card">
        <div class="detail-hero"><img src="${esc(p.image)}" alt="${esc(p.title)}" style="max-height:180px;object-fit:contain;"></div>
        <div class="detail-body">
          <h3 class="detail-title">${esc(p.title)}</h3>
          <div class="detail-desc">${esc(p.desc || p.subtitle)}</div>
          <div class="saved-chip-row" style="margin-top:12px;"><span class="pill warn">${esc(p.badge)}</span></div>
        </div>
      </div>
    </div>`);
}

function renderPromoListModal() {
  openModal(`
    <div class="modal-inner">
      <div class="modal-head"><strong>Semua Promosi</strong><button class="icon-btn" data-close>✕</button></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        ${promoItems.map(p => `
          <div class="promo-card" data-open-promo-detail="${esc(p.id)}" style="cursor:pointer;">
            <img class="promo-image" src="${esc(p.image)}" alt="${esc(p.title)}">
            <div class="promo-body">
              <div class="promo-badge">${esc(p.badge)}</div>
              <p class="promo-title">${esc(p.title)}</p>
              <p class="promo-sub">${esc(p.subtitle)}</p>
            </div>
          </div>`).join('')}
      </div>
    </div>`);
}

// ── Upgrade Modal ─────────────────────────────────────────────
function openUpgradeModal(reason='') {
  const reasons = {
    limit:   '⚠️ Kamu sudah mencapai batas 8 item untuk akun gratis.',
    photo:   '📷 Upload foto bahan hanya tersedia untuk pengguna Premium.',
    notif:   '🔔 Notifikasi browser hanya tersedia untuk pengguna Premium.',
    export:  '📤 Export CSV hanya tersedia untuk pengguna Premium.',
  };
  openModal(`
    <div class="modal-inner">
      <div class="modal-head"><strong>Upgrade ke Premium</strong><button class="icon-btn" data-close>✕</button></div>

      ${reasons[reason] ? `<div class="notice warn" style="margin-bottom:12px;">${reasons[reason]}</div>` : ''}

      <div style="text-align:center;padding:10px 0 16px;">
        <div style="font-size:52px;">⭐</div>
        <h2 style="margin:8px 0 4px;">FreshNote Premium</h2>
        <p style="color:var(--muted);font-size:13px;margin:0;">Akses penuh tanpa batas, selamanya fleksibel.</p>
      </div>

      <div class="screen-card" style="padding:14px;margin-bottom:14px;">
        ${[
          ['✅','Item catatan tak terbatas','(Gratis: maks 8 item)'],
          ['✅','Pengingat H-1, H-3, H-7 custom',''],
          ['✅','Upload foto bahan sendiri',''],
          ['✅','Export data ke CSV',''],
          ['✅','Notifikasi browser real-time',''],
          ['✅','Urutkan berdasarkan masa habis',''],
        ].map(([ic,label,note]) => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);">
            <span style="font-size:16px;">${ic}</span>
            <div>
              <div style="font-size:13px;font-weight:600;">${label}</div>
              ${note?`<div style="font-size:11px;color:var(--muted);">${note}</div>`:''}
            </div>
          </div>`).join('')}
      </div>

      <div style="background:linear-gradient(135deg,#1bc993,#118AB2);border-radius:16px;padding:16px;text-align:center;color:white;margin-bottom:14px;">
        <div style="font-size:28px;font-weight:900;">Rp 15.000 <span style="font-size:14px;opacity:.85;">/bulan</span></div>
        <div style="font-size:12px;opacity:.85;margin-top:4px;">Batalkan kapan saja · Tidak ada biaya tersembunyi</div>
      </div>

      <div style="display:grid;gap:8px;">
        <button class="btn primary full" id="upgradeSimBtn">⭐ Aktifkan Premium (Simulasi)</button>
        <button class="btn secondary full" id="upgradeTransferBtn">🏦 Transfer Manual</button>
        <button class="btn ghost full" data-close style="margin-top:2px;">Nanti saja</button>
      </div>

      <div class="notice" style="margin-top:10px;font-size:11px;">
        Tombol "Aktifkan Premium (Simulasi)" langsung mengaktifkan premium untuk demo/testing.
        Untuk produksi, integrasikan dengan payment gateway (Midtrans/Xendit).
      </div>
    </div>`);
}

function renderTransferModal() {
  openModal(`
    <div class="modal-inner">
      <div class="modal-head"><strong>Upgrade via Transfer</strong><button class="icon-btn" data-close>✕</button></div>
      <div class="notice" style="margin-bottom:12px;">
        Transfer <strong>Rp 15.000</strong> ke rekening berikut, lalu hubungi kami untuk konfirmasi.
      </div>
      <div class="screen-card" style="padding:14px;">
        ${[
          ['Bank','BCA'],
          ['No. Rekening','1234 5678 9012'],
          ['Atas Nama','FreshNote Indonesia'],
          ['Nominal','Rp 15.000'],
        ].map(([k,v])=>`
          <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);font-size:13px;">
            <span style="color:var(--muted);">${k}</span>
            <strong>${v}</strong>
          </div>`).join('')}
      </div>
      <div class="notice warn" style="margin-top:12px;">
        Setelah transfer, kirim bukti ke <strong>support@freshnote.id</strong> atau hubungi WhatsApp.
        Akun akan diupgrade dalam 1×24 jam.
      </div>
      <div style="display:grid;gap:8px;margin-top:12px;">
        <button class="btn primary full" id="submitUpgradeReqBtn">✅ Saya Sudah Transfer</button>
        <button class="btn ghost full" data-close>Tutup</button>
      </div>
    </div>`);
}

// ── Data: Auth ────────────────────────────────────────────────
async function handleAuthSubmit(form) {
  if (state.setupMissing) return showToast('Setup belum lengkap','Isi URL dan anon key Supabase dulu.','warn');
  const fd = new FormData(form);
  const email    = String(fd.get('email')||'').trim();
  const password = String(fd.get('password')||'');
  const fullName = String(fd.get('full_name')||'').trim();
  state.rememberMe = fd.get('remember')==='on';
  state.rememberMe ? localStorage.setItem('fn_email',email) : localStorage.removeItem('fn_email');
  try {
    if (state.authMode === 'register') {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: fullName || email.split('@')[0] } },
      });
      if (error) throw error;
      showToast('Berhasil', data.session ? 'Akun dibuat, kamu sudah masuk.' : 'Cek email untuk verifikasi akun.', 'success');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showToast('Berhasil masuk', 'Selamat datang kembali!', 'success');
    }
  } catch (err) {
    showToast('Gagal', err?.message || 'Terjadi kesalahan.', 'error');
  }
}

async function googleLogin() {
  if (!GOOGLE_OAUTH_ENABLED) return showToast('Belum aktif','Google OAuth belum dikonfigurasi.');
  await supabase.auth.signInWithOAuth({ provider:'google', options:{ redirectTo: window.location.origin } });
}

async function logout() {
  if (supabase) await supabase.auth.signOut();
  state.session = state.profile = null;
  state.items = [];
  state.view = 'auth'; state.nav = 'home';
  render();
}

// ── Data: Items ───────────────────────────────────────────────
async function loadItems() {
  if (!supabase || !state.session) { state.items = []; return; }
  const { data, error } = await supabase.from('items').select('*')
    .eq('user_id', state.session.user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  state.items = data || [];
}

async function handleItemSubmit(form) {
  if (!state.session) return;
  if (!canAddMore() && !state.editedId) return;
  const fd = new FormData(form);
  const payload = {
    user_id:      state.session.user.id,
    title:        String(fd.get('title')||'').trim(),
    category:     String(fd.get('category')||'Lainnya'),
    quantity:     Number(fd.get('quantity')||1),
    unit:         String(fd.get('unit')||'pcs').trim(),
    expiry_date:  String(fd.get('expiry_date')||todayISO()),
    reminder_days:Number(fd.get('reminder_days')||3),
    notes:        String(fd.get('notes')||'').trim(),
    image_data:   state.formData?.image_data || '',
    is_favorite:  fd.get('favorite')==='on',
  };
  if (!payload.title)       return showToast('Validasi','Nama bahan wajib diisi.','warn');
  if (!payload.expiry_date) return showToast('Validasi','Tanggal kadaluarsa wajib diisi.','warn');
  try {
    if (state.editedId) {
      const { error } = await supabase.from('items').update(payload).eq('id',state.editedId).eq('user_id',state.session.user.id);
      if (error) throw error;
      showToast('Tersimpan','Pengingat berhasil diperbarui.','success');
    } else {
      const { error } = await supabase.from('items').insert(payload);
      if (error) throw error;
      showToast('Tersimpan','Pengingat baru ditambahkan.','success');
    }
    closeModal();
    await loadItems();
    render();
    checkSoonNotifications();
  } catch (err) {
    showToast('Gagal', err?.message || 'Tidak bisa menyimpan.','error');
  }
}

async function deleteItem(id) {
  if (!confirm('Hapus item ini?')) return;
  const { error } = await supabase.from('items').delete().eq('id',id).eq('user_id',state.session.user.id);
  if (error) return showToast('Gagal',error.message,'error');
  showToast('Terhapus','Item berhasil dihapus.');
  await loadItems(); render();
}

async function toggleFavorite(id) {
  const item = state.items.find(x=>x.id===id);
  if (!item) return;
  const { error } = await supabase.from('items').update({ is_favorite:!item.is_favorite }).eq('id',id).eq('user_id',state.session.user.id);
  if (error) return showToast('Gagal',error.message,'error');
  await loadItems(); render();
}

// ── Upgrade ───────────────────────────────────────────────────
async function activatePremiumSimulation() {
  if (!state.session) return;
  try {
    const { error } = await supabase.from('profiles').update({ plan:'premium' }).eq('id', state.session.user.id);
    if (error) throw error;
    state.profile = { ...state.profile, plan:'premium' };
    closeModal();
    showToast('🎉 Premium aktif!','Selamat! Semua fitur Premium sudah bisa digunakan.','success');
    render();
  } catch(err) {
    showToast('Gagal', err?.message || 'Tidak bisa mengaktifkan premium.','error');
  }
}

async function submitUpgradeRequest() {
  if (!state.session) return;
  try {
    const { error } = await supabase.from('upgrade_requests').insert({
      user_id: state.session.user.id, method:'transfer', status:'pending',
      notes: 'User mengklaim sudah transfer via modal.',
    });
    if (error) throw error;
    closeModal();
    showToast('Permintaan terkirim','Tim kami akan memproses dalam 1×24 jam. Terima kasih!','success');
  } catch(err) {
    showToast('Gagal',err?.message || 'Coba lagi nanti.','error');
  }
}

// ── Export CSV ────────────────────────────────────────────────
function exportCsv() {
  if (!isPremium()) return openUpgradeModal('export');
  const header = ['Nama','Kategori','Jumlah','Satuan','Tanggal Kadaluarsa','Ingatkan H-','Catatan','Status'];
  const rows = state.items.map(item => {
    const s = statusOf(item);
    return [item.title,item.category,item.quantity,item.unit,item.expiry_date,item.reminder_days,item.notes||'',s.label];
  });
  const csv = [header,...rows].map(r => r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv],{ type:'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `freshnote-${todayISO()}.csv`; a.click();
  URL.revokeObjectURL(url);
  showToast('Export berhasil','File CSV sudah diunduh.','success');
}

// ── Notifications ─────────────────────────────────────────────
function checkSoonNotifications() {
  if (!state.session || !isPremium()) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  state.items.filter(x => ['soon','expired'].includes(statusOf(x).key)).forEach(item => {
    const key = `${item.id}:${item.expiry_date}`;
    if (state.notifiedKeys.has(key)) return;
    state.notifiedKeys.add(key);
    new Notification(`${APP_NAME} ⏰`, { body:`${item.title} — ${statusOf(item).label}` });
  });
}

async function requestBrowserNotif() {
  if (!state.session) return showToast('Login dulu','Kamu harus login untuk mengaktifkan notifikasi.');
  if (!isPremium())   return openUpgradeModal('notif');
  if (!('Notification' in window)) return showToast('Tidak didukung','Browser ini tidak mendukung notifikasi.');
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    showToast('Notifikasi aktif','Kamu akan mendapat pengingat ketika bahan hampir kadaluarsa.','success');
    checkSoonNotifications();
  } else {
    showToast('Ditolak','Izin notifikasi belum diberikan di browser kamu.','warn');
  }
}

// ── Profile actions ───────────────────────────────────────────
function handleProfileAction(action) {
  const messages = {
    security: ['Keamanan Akun','Ubah password melalui email reset yang dikirim ke alamat emailmu.'],
    notif:    ['Pusat Notifikasi','Aktifkan notifikasi browser lewat tombol 🔔 di header atas.'],
    language: ['Bahasa','Bahasa Indonesia aktif. Dukungan bahasa lain segera hadir!'],
    help:     ['Bantuan & Saran','Hubungi kami di support@freshnote.id atau melalui WhatsApp.'],
    privacy:  ['Kebijakan Privasi','Data kamu disimpan aman di Supabase dengan enkripsi penuh. Tidak dijual ke pihak ketiga.'],
    rate:     ['Beri Rating','Terima kasih! Kirimkan feedback ke support@freshnote.id 😊'],
  };
  const [title, msg] = messages[action] || ['Info','Fitur ini segera hadir!'];
  showToast(title, msg);
}

// ── Render router ─────────────────────────────────────────────
function render() {
  [...bottomNav.querySelectorAll('.nav-item')].forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === state.nav);
  });
  if (state.view === 'auth')    renderAuth();
  else if (state.view === 'home')    renderHomePage();
  else if (state.view === 'saved')   renderSaved();
  else if (state.view === 'profile') renderProfile();
  else if (state.view === 'catalog') renderCatalogView();
}

// ── Event binding ─────────────────────────────────────────────
function bindEvents() {

  // Bottom nav
  bottomNav.addEventListener('click', e => {
    const btn = e.target.closest('[data-nav]');
    if (!btn) return;
    state.nav = btn.dataset.nav;
    state.view = state.session ? state.nav : 'auth';
    if (!state.session) state.nav = 'home';
    render();
  });

  // Bell icon → request notif
  notifyBtn.addEventListener('click', requestBrowserNotif);

  // Root delegated clicks
  root.addEventListener('click', async e => {
    const t = e.target.closest(`
      [data-auth-tab],[data-switch-auth],[data-open-catalog],[data-open-form],
      [data-open-reminder],[data-open-saved],[data-open-promo],[data-open-detail],
      [data-open-promo-detail],[data-back],[data-add-catalog],[data-edit-item],
      [data-delete-item],[data-toggle-fav],[data-saved-filter],[data-set-sort],
      [data-category-tab],[data-open-upgrade]
    `);
    if (!t) return;

    if (t.dataset.authTab)         { state.authMode = t.dataset.authTab; render(); return; }
    if (t.dataset.switchAuth)      { state.authMode = state.authMode==='login'?'register':'login'; render(); return; }
    if (t.dataset.back)            { state.view = t.dataset.back; state.nav = t.dataset.back; render(); return; }
    if ('openSaved' in t.dataset)  { state.nav='saved'; state.view='saved'; render(); return; }
    if ('openReminder' in t.dataset){ if (!state.session) return showToast('Login dulu',''); renderFormModal(null,state.category); return; }
    if ('openPromo' in t.dataset)  { renderPromoListModal(); return; }
    if (t.dataset.openPromoDetail) { renderPromoModal(t.dataset.openPromoDetail); return; }
    if (t.dataset.openUpgrade)     { openUpgradeModal(); return; }
    if (t.dataset.categoryTab)     { state.category=t.dataset.categoryTab; state.view='catalog'; render(); return; }
    if (t.dataset.openCatalog)     { state.category=t.dataset.openCatalog; state.view='catalog'; render(); return; }
    if (t.dataset.openForm)        { if (!state.session) return showToast('Login dulu',''); renderFormModal(null, t.dataset.openForm); return; }
    if (t.dataset.openDetail)      {
      const dbItem = state.items.find(x=>x.id===t.dataset.openDetail);
      if (dbItem) { renderDetailModal(dbItem,true); return; }
      const cat = getAllCatalog().find(x=>x.id===t.dataset.openDetail);
      if (cat)  { renderDetailModal(cat,false); return; }
      return;
    }
    if (t.dataset.addCatalog)  {
      if (!state.session) return showToast('Login dulu','Login untuk menyimpan pengingat.');
      if (!canAddMore()) return;
      const cat = getAllCatalog().find(x=>x.id===t.dataset.addCatalog);
      if (cat) renderFormModal({ ...cat, days: cat.days||3 }, cat.categoryKey||'fresh');
      return;
    }
    if (t.dataset.editItem)    { const item = state.items.find(x=>x.id===t.dataset.editItem); if (item) renderFormModal(item,item.category==='Makanan'?'food':'fresh'); return; }
    if (t.dataset.deleteItem)  { await deleteItem(t.dataset.deleteItem); return; }
    if (t.dataset.toggleFav)   { await toggleFavorite(t.dataset.toggleFav); return; }
    if (t.dataset.savedFilter) { state.catalogFilter=t.dataset.savedFilter; render(); return; }
    if (t.dataset.setSort)     { state.catalogSort=t.dataset.setSort; render(); return; }

    // Profile menu rows
    const profileRow = e.target.closest('[data-profile-action]');
    if (profileRow) { handleProfileAction(profileRow.dataset.profileAction); return; }
  });

  // Root input (search + image)
  root.addEventListener('input', e => {
    if (e.target.id === 'searchInput') { state.query = e.target.value; render(); }
    if (e.target.id === 'imageInput') {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!isPremium()) { openUpgradeModal('photo'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        state.formData = state.formData || {};
        state.formData.image_data = String(reader.result||'');
        const hero = modalHost.querySelector('.detail-hero');
        if (hero) hero.innerHTML = `<img src="${esc(state.formData.image_data)}" alt="preview" style="max-height:160px;object-fit:contain;">`;
      };
      reader.readAsDataURL(file);
    }
  });

  // Root forms
  root.addEventListener('submit', async e => {
    const form = e.target.closest('#authForm,#itemForm');
    if (!form) return;
    e.preventDefault();
    if (form.id==='authForm') return handleAuthSubmit(form);
    if (form.id==='itemForm') return handleItemSubmit(form);
  });

  // Modal delegated
  modalHost.addEventListener('click', async e => {
    if (e.target.matches('[data-close-modal]') || e.target.matches('[data-close]')) { closeModal(); return; }

    const t = e.target.closest('[data-from-detail-add],[data-set-sort],[data-saved-filter],[data-set-area],[data-open-promo-detail],[data-open-upgrade]');
    if (!t) return;

    if (t.dataset.fromDetailAdd) {
      try {
        const item = JSON.parse(t.dataset.fromDetailAdd.replace(/&#39;/g,"'"));
        closeModal();
        if (!state.session) return showToast('Login dulu','Login untuk menyimpan pengingat.');
        if (!canAddMore()) return;
        renderFormModal(item, item.categoryKey||'fresh');
      } catch { closeModal(); }
      return;
    }
    if (t.dataset.setSort)          { state.catalogSort=t.dataset.setSort; closeModal(); render(); return; }
    if (t.dataset.savedFilter)      { state.catalogFilter=t.dataset.savedFilter; closeModal(); render(); return; }
    if (t.dataset.setArea)          { state.selectedArea=t.dataset.setArea; closeModal(); render(); return; }
    if (t.dataset.openPromoDetail)  { renderPromoModal(t.dataset.openPromoDetail); return; }
    if ('openUpgrade' in t.dataset) { openUpgradeModal(); return; }
  });

  // Static buttons (outside root / modal)
  document.addEventListener('click', async e => {
    const btn = e.target.closest('#logoutBtn,#exportCsvBtn,#googleLoginBtn,#filterBtn,#areaBtn,#upgradeSimBtn,#upgradeTransferBtn,#submitUpgradeReqBtn');
    if (!btn) return;
    if (btn.id==='logoutBtn')           return logout();
    if (btn.id==='exportCsvBtn')        return exportCsv();
    if (btn.id==='googleLoginBtn')      return googleLogin();
    if (btn.id==='filterBtn')           return renderFilterModal();
    if (btn.id==='areaBtn')             return renderAreaModal();
    if (btn.id==='upgradeSimBtn')       return activatePremiumSimulation();
    if (btn.id==='upgradeTransferBtn')  { closeModal(); setTimeout(renderTransferModal, 50); return; }
    if (btn.id==='submitUpgradeReqBtn') return submitUpgradeRequest();
  });

  // modal form submit (inside modalHost)
  modalHost.addEventListener('submit', async e => {
    const form = e.target.closest('#itemForm');
    if (!form) return;
    e.preventDefault();
    await handleItemSubmit(form);
  });
}

// ── Bootstrap ─────────────────────────────────────────────────
async function loadSession() {
  if (state.setupMissing) { state.view='auth'; render(); return; }
  const { data } = await supabase.auth.getSession();
  state.session = data.session || null;
  if (state.session) {
    const { data: profile } = await supabase.from('profiles').select('*').eq('id',state.session.user.id).maybeSingle();
    state.profile = profile;
    await loadItems();
    state.view = state.nav;
  } else {
    state.view = 'auth';
  }
  render();
}

async function init() {
  bindEvents();

  if (!state.setupMissing) {
    supabase.auth.onAuthStateChange(async (_event, session) => {
      state.session = session;
      if (!session) { state.profile=null; state.items=[]; state.view='auth'; state.nav='home'; render(); return; }
      const { data:profile } = await supabase.from('profiles').select('*').eq('id',session.user.id).maybeSingle();
      state.profile = profile;
      await loadItems();
      state.view = state.nav;
      render();
      checkSoonNotifications();
    });
  }

  await loadSession();

  // Register service worker (PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
