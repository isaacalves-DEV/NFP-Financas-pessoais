// ── NFP API Client ────────────────────────────────────────────────────────────

const API_BASE = 'http://localhost:3001/api';

function getToken() { return localStorage.getItem('nfp_token'); }
function setToken(t) { localStorage.setItem('nfp_token', t); }
function setUser(u)  { localStorage.setItem('nfp_user', JSON.stringify(u)); }
function getUser()   { try { return JSON.parse(localStorage.getItem('nfp_user') || 'null'); } catch { return null; } }
function logout()    { localStorage.removeItem('nfp_token'); localStorage.removeItem('nfp_user'); window.location.href = '/pages/login.html'; }

async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (res.status === 401) { logout(); return; }
  if (!json.success) throw new Error(json.error || 'Erro desconhecido');

  return json.data;
}

const api = {
  // Auth
  register: (body) => request('POST', '/auth/register', body),
  login:    (body) => request('POST', '/auth/login', body),
  me:       ()     => request('GET',  '/auth/me'),

 // ── Commitments (Compromissos) ──────────────────────────────────────────────
  createCommitment: (body) => request('POST', '/commitments', body),
  listCommitments:  ()     => request('GET',  '/commitments'),
  payCommitment:    (id)   => request('POST', `/commitments/${id}/pay`),
  deleteCommitment: (id)   => request('DELETE', `/commitments/${id}`),

  // Transactions
  createTransaction: (body) => request('POST',   '/transactions', body),
  listTransactions:  (q)    => request('GET',    '/transactions' + buildQuery(q)),
  deleteTransaction: (id)   => request('DELETE', `/transactions/${id}`),
  getBalance:        ()     => request('GET',    '/transactions/balance'),

  // Goals
  createGoal:  (body)        => request('POST',   '/goals', body),
  listGoals:   ()            => request('GET',    '/goals'),
  addSavings:  (id, amount)  => request('PATCH',  `/goals/${id}/savings`, { amount }),
  deleteGoal:  (id)          => request('DELETE', `/goals/${id}`),

  // Alerts
  listAlerts:    (unreadOnly) => request('GET',   '/alerts' + (unreadOnly ? '?unreadOnly=true' : '')),
  markRead:      (id)         => request('PATCH', `/alerts/${id}/read`),
  markAllRead:   ()           => request('PATCH', '/alerts/read-all'),
  generateAlerts:()           => request('POST',  '/alerts/generate'),

  // Crypto
  addCrypto:     (body) => request('POST',   '/crypto', body),
  listCrypto:    ()     => request('GET',    '/crypto'),
  updatePrice:   (id, currentPrice) => request('PATCH', `/crypto/${id}`, { currentPrice }),
  removeCrypto:  (id)   => request('DELETE', `/crypto/${id}`),

  // Simulator
  simulate: (body) => request('POST', '/simulator', body),

  // User
  getProfile:    ()     => request('GET',   '/users/profile'),
  updateProfile: (body) => request('PATCH', '/users/profile', body),
};

function buildQuery(params = {}) {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

// ── Helpers de UI ─────────────────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', warning: '⚠' };
  toast.innerHTML = `<span>${icons[type] || '•'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function fmt(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0);
}

function fmtDate(date) {
  return new Date(date).toLocaleDateString('pt-BR');
}

function requireAuth() {
  if (!getToken()) window.location.href = '/pages/login.html';
}

function initUser() {
  const user = getUser();
  const nameEl = document.getElementById('user-name');
  const emailEl = document.getElementById('user-email');
  const avatarEl = document.getElementById('user-avatar');
  if (nameEl && user)  nameEl.textContent  = user.name;
  if (emailEl && user) emailEl.textContent = user.email;
  if (avatarEl && user) avatarEl.textContent = user.name?.slice(0,2).toUpperCase();
}

function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
}

function setLoading(btn, loading) {
  if (!btn) return;
  btn.disabled = loading;
  btn.innerHTML = loading
    ? '<span class="loading-spinner"></span>'
    : btn.dataset.label || btn.textContent;
  if (btn.dataset.label === undefined) btn.dataset.label = btn.textContent;
}

