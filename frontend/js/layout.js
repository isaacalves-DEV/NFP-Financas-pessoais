// Sidebar e layout compartilhado — injetado em todas as páginas autenticadas

function buildLayout(activePage) {
  const nav = [
    { page: 'dashboard',    href: 'dashboard.html',    label: 'Dashboard',    icon: svgHome() },
    { page: 'transactions', href: 'transacao.html', label: 'Transações',   icon: svgTx() },
    { page: 'distribuicao', href: 'distribuicao.html', label: 'Distribuição', icon: svgPie() }, // 🌟 NOVA ABA ADICIONADA AQUI
    { page: 'goals',        href: 'goals.html',        label: 'Metas',        icon: svgGoal() },
    { page: 'crypto',       href: 'crypto.html',       label: 'Cripto',       icon: svgCrypto() },
    { page: 'simulator',    href: 'simulator.html',    label: 'Simulador',    icon: svgSim() },
    { page: 'alerts',       href: 'alerts.html',       label: 'Alertas',      icon: svgAlert(), badge: true },
    { page: 'profile',      href: 'profile.html',      label: 'Perfil',       icon: svgUser() },
    { page: 'commitments',  href: 'compromissos.html', label: 'Compromissos', icon: svgCalendar() },
  ];

  const user = getUser() || {};

  const sidebarHtml = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <div class="logo-mark">
          <svg viewBox="0 0 28 28" fill="none" width="20" height="20">
            <path d="M6 24V9l8-5 8 5v15" stroke="#E1F5EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M10 24v-7h8v7" fill="#9FE1CB"/>
            <path d="M12 14h4M14 12v4" stroke="#E1F5EE" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div>
          <div class="logo-text">NFP</div>
          <div class="logo-sub">Não Fique Pobre</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section-label">Menu</div>
        ${nav.map(item => `
          <a href="${item.href}" class="nav-item ${activePage === item.page ? 'active' : ''}" data-page="${item.page}">
            <div class="nav-icon">${item.icon}</div>
            <span>${item.label}</span>
            ${item.badge ? `<span class="nav-badge" id="alert-badge" style="display:none">0</span>` : ''}
          </a>
        `).join('')}
      </nav>

      <div class="sidebar-user">
        <div class="user-avatar" id="user-avatar">${(user.name || 'U').slice(0,2).toUpperCase()}</div>
        <div>
          <div class="user-name"  id="user-name">${user.name  || ''}</div>
          <div class="user-email" id="user-email">${user.email || ''}</div>
        </div>
        <button class="logout-btn" onclick="logout()" title="Sair">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
        </button>
      </div>
    </aside>

    <div class="sidebar-overlay" id="sidebar-overlay" onclick="closeSidebar()" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:99;"></div>
  `;

  document.body.insertAdjacentHTML('afterbegin', sidebarHtml);

  // Carregar badge de alertas
  loadAlertBadge();
}

async function loadAlertBadge() {
  try {
    const data = await api.listAlerts({ unreadOnly: true }); // Atualizado para passar o parâmetro de forma segura
    const alerts = data?.alerts ?? data ?? [];
    const count = Array.isArray(alerts) ? alerts.length : 0;
    const badge = document.getElementById('alert-badge');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
  } catch {}
}

function openSidebar()  {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-overlay').style.display = 'block';
}
function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-overlay').style.display = 'none';
}

// SVG Icons
function svgCalendar() { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`; }
function svgHome()   { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12L12 3l9 9M5 10v10h4v-6h6v6h4V10"/></svg>`; }
function svgTx()     { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>`; }
function svgGoal()   { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`; }
function svgCrypto() { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 8h6a2 2 0 010 4H9v4h6a2 2 0 010 4M12 6v2m0 8v2"/></svg>`; }
function svgSim()    { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`; }
function svgAlert()  { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>`; }
function svgUser()   { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`; }
function svgPie()    { return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83M22 12A10 10 0 0 0 12 2v10z"/></svg>`; } // 🌟 ÍCONE DE GRÁFICO CRIADO