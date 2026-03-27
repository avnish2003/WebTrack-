/**
 * WebTrack AI Dashboard – script.js
 * Pure ES6+ JavaScript, no external libraries
 */

/* ============================================================
   SAMPLE DATA
   ============================================================ */
const SAMPLE_DATA = [
  {
    id: uid(), domain: 'shopnova.com', category: 'E-commerce',
    contact: 'alice.chen@shopnova.com', status: 'Completed',
    notes: 'Full redesign completed. Shopify migration done successfully.'
  },
  {
    id: uid(), domain: 'traveldiaries.io', category: 'Blog',
    contact: 'marco.rossi@gmail.com', status: 'In Progress',
    notes: 'Content migration 70% done. SEO audit pending.'
  },
  {
    id: uid(), domain: 'designfolio.me', category: 'Portfolio',
    contact: 'priya.kapoor@designfolio.me', status: 'Pending',
    notes: ''
  },
  {
    id: uid(), domain: 'launchpad.saas', category: 'SaaS',
    contact: 'dev@launchpad.saas', status: 'In Progress',
    notes: 'API integration and dashboard UI in final review.'
  },
  {
    id: uid(), domain: 'learnwithme.edu', category: 'Education',
    contact: 'tutor@learnwithme.edu', status: 'Completed',
    notes: 'LMS deployed. 500+ students onboarded.'
  },
  {
    id: uid(), domain: 'freshbasket.store', category: 'E-commerce',
    contact: 'ops@freshbasket.store', status: 'Pending',
    notes: 'Waiting for client assets and product images.'
  },
  {
    id: uid(), domain: 'codejournals.dev', category: 'Blog',
    contact: 'james.wright@codejournals.dev', status: 'Completed',
    notes: 'Migrated from WordPress to Next.js. All posts live.'
  },
  {
    id: uid(), domain: 'pixelcrafters.co', category: 'Portfolio',
    contact: 'hello@pixelcrafters.co', status: 'In Progress',
    notes: 'Animation effects being refined.'
  },
  {
    id: uid(), domain: 'streamlytics.app', category: 'SaaS',
    contact: 'tech@streamlytics.app', status: 'Pending',
    notes: 'Awaiting backend API documentation.'
  },
  {
    id: uid(), domain: 'skillhub.academy', category: 'Education',
    contact: 'admin@skillhub.academy', status: 'Completed',
    notes: 'Full platform live including payment gateway.'
  },
  {
    id: uid(), domain: 'urbantrends.fashion', category: 'E-commerce',
    contact: 'style@urbantrends.fashion', status: 'In Progress',
    notes: 'Product catalog import in progress.'
  },
  {
    id: uid(), domain: 'mindfulblog.life', category: 'Blog',
    contact: 'sara.jones@mindfulblog.life', status: 'Pending',
    notes: ''
  },
  {
    id: uid(), domain: 'folio.xyz', category: 'Portfolio',
    contact: 'contact@folio.xyz', status: 'Completed',
    notes: 'GSAP animations deployed. Client approved.'
  },
];

/* ============================================================
   STATE
   ============================================================ */
let websites = [];
let currentEditId = null;
let currentView = 'dashboard';

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */

/** Generate a unique ID */
function uid() {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

/** Save websites array to localStorage */
function saveData() {
  localStorage.setItem('webtrack_websites', JSON.stringify(websites));
}

/** Load websites array from localStorage */
function loadData() {
  try {
    const raw = localStorage.getItem('webtrack_websites');
    if (raw) {
      websites = JSON.parse(raw);
    } else {
      websites = SAMPLE_DATA.map(w => ({ ...w }));
      saveData();
    }
  } catch {
    websites = SAMPLE_DATA.map(w => ({ ...w }));
  }
}

/** Get favicon initials from domain */
function getInitials(domain) {
  return domain.replace('www.', '').charAt(0).toUpperCase();
}

/** Map status string to CSS class suffix */
function statusClass(status) {
  if (status === 'Completed') return 'completed';
  if (status === 'In Progress') return 'progress';
  return 'pending';
}

/** Compute summary counts */
function computeStats() {
  return {
    total: websites.length,
    completed: websites.filter(w => w.status === 'Completed').length,
    pending: websites.filter(w => w.status === 'Pending').length,
    inprogress: websites.filter(w => w.status === 'In Progress').length,
  };
}

/** Animate a number from 0 to target */
function animateCount(el, target) {
  const dur = 600;
  const start = performance.now();
  const from = parseInt(el.textContent) || 0;

  function step(now) {
    const t = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(from + (target - from) * ease);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<div class="toast-dot"></div><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3200);
}

/* ============================================================
   RENDER FUNCTIONS
   ============================================================ */

/** Update summary stat cards */
function renderStats() {
  const s = computeStats();
  animateCount(document.getElementById('stat-total'), s.total);
  animateCount(document.getElementById('stat-completed'), s.completed);
  animateCount(document.getElementById('stat-pending'), s.pending);
  animateCount(document.getElementById('stat-inprogress'), s.inprogress);
}

/** Build a status <select> dropdown */
function buildStatusSelect(id, currentStatus) {
  const statuses = ['Pending', 'In Progress', 'Completed'];
  const opts = statuses
    .map(s => `<option value="${s}" ${s === currentStatus ? 'selected' : ''}>${s}</option>`)
    .join('');
  return `<select class="status-select" data-id="${id}" aria-label="Status">${opts}</select>`;
}

/** Build a status badge (read-only) */
function buildStatusBadge(status) {
  return `<span class="status-badge status-${statusClass(status)}">${status}</span>`;
}

/** Build action buttons for a row */
function buildActions(id) {
  return `
    <div class="action-group">
      <button class="btn-action btn-notes" data-id="${id}" title="Toggle notes">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>
        </svg>
      </button>
      <button class="btn-action btn-edit" data-id="${id}" title="Edit">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>
      <button class="btn-action btn-delete" data-id="${id}" title="Delete">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14H6L5 6"/>
          <path d="M10 11v6"/><path d="M14 11v6"/>
          <path d="M9 6V4h6v2"/>
        </svg>
      </button>
    </div>
  `;
}

/**
 * Render the main "All Websites" table
 * with search + filter applied
 */
function renderMainTable() {
  const tbody = document.getElementById('mainTbody');
  const emptyEl = document.getElementById('mainEmpty');
  const search = document.getElementById('searchInput').value.trim().toLowerCase();
  const filterStatus = document.getElementById('filterStatus').value;
  const filterCat = document.getElementById('filterCategory').value;

  let filtered = websites.filter(w => {
    const matchSearch = !search ||
      w.domain.toLowerCase().includes(search) ||
      w.contact.toLowerCase().includes(search);
    const matchStatus = !filterStatus || w.status === filterStatus;
    const matchCat = !filterCat || w.category === filterCat;
    return matchSearch && matchStatus && matchCat;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }

  emptyEl.style.display = 'none';

  tbody.innerHTML = filtered.map(w => `
    <tr data-id="${w.id}">
      <td data-label="Domain">
        <div class="domain-cell">
          <div class="domain-favicon">${getInitials(w.domain)}</div>
          <span class="domain-name">${w.domain}</span>
        </div>
      </td>
      <td data-label="Category"><span class="cat-badge">${w.category}</span></td>
      <td data-label="Contact"><span class="contact-cell">${w.contact}</span></td>
      <td data-label="Status">${buildStatusSelect(w.id, w.status)}</td>
      <td data-label="Actions">${buildActions(w.id)}</td>
    </tr>
    <tr class="notes-row" id="notes-${w.id}">
      <td colspan="5">
        <div class="notes-inner">
          <span class="notes-label">Notes:</span>
          <span>${w.notes || '<em style="opacity:0.5">No notes added</em>'}</span>
        </div>
      </td>
    </tr>
  `).join('');

  attachTableEvents(tbody);
}

/**
 * Render the dashboard preview table (last 5)
 */
function renderDashboardTable() {
  const tbody = document.getElementById('dashboardTbody');
  const emptyEl = document.getElementById('dashboardEmpty');

  const recent = websites.slice(-5).reverse();

  if (recent.length === 0) {
    tbody.innerHTML = '';
    emptyEl.style.display = 'flex';
    document.getElementById('dashboardTableCard').querySelector('.table-responsive').style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  document.getElementById('dashboardTableCard').querySelector('.table-responsive').style.display = '';

  tbody.innerHTML = recent.map(w => `
    <tr>
      <td data-label="Domain">
        <div class="domain-cell">
          <div class="domain-favicon">${getInitials(w.domain)}</div>
          <span class="domain-name">${w.domain}</span>
        </div>
      </td>
      <td data-label="Category"><span class="cat-badge">${w.category}</span></td>
      <td data-label="Contact"><span class="contact-cell">${w.contact}</span></td>
      <td data-label="Status">${buildStatusBadge(w.status)}</td>
    </tr>
  `).join('');
}

/**
 * Render the stats view (bar chart + donut + table)
 */
function renderStatsView() {
  renderBarChart();
  renderDonutChart();
  renderStatsTable();
}

function renderBarChart() {
  const categories = ['E-commerce', 'Blog', 'Portfolio', 'SaaS', 'Education'];
  const container = document.getElementById('categoryChart');
  const max = Math.max(...categories.map(c => websites.filter(w => w.category === c).length), 1);

  container.innerHTML = categories.map(cat => {
    const count = websites.filter(w => w.category === cat).length;
    const pct = Math.round((count / max) * 100);
    return `
      <div class="bar-row">
        <div class="bar-label">${cat}</div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%"></div>
        </div>
        <div class="bar-count">${count}</div>
      </div>
    `;
  }).join('');

  // Animate bars in
  setTimeout(() => {
    container.querySelectorAll('.bar-fill').forEach(el => el.classList.add('animate'));
  }, 60);
}

function renderDonutChart() {
  const s = computeStats();
  const total = s.total || 1;
  const segments = [
    { label: 'Completed',  value: s.completed,  color: '#22c55e' },
    { label: 'In Progress', value: s.inprogress, color: '#3b82f6' },
    { label: 'Pending',    value: s.pending,     color: '#f59e0b' },
  ];

  const cx = 100, cy = 100, r = 72, sw = 28;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  let paths = '';

  segments.forEach(seg => {
    const fraction = seg.value / total;
    const dash = fraction * circumference;
    const gap = circumference - dash;
    const rotate = (offset / total) * 360 - 90;

    paths += `
      <circle
        cx="${cx}" cy="${cy}" r="${r}"
        fill="none"
        stroke="${seg.color}"
        stroke-width="${sw}"
        stroke-dasharray="${dash} ${gap}"
        transform="rotate(${rotate} ${cx} ${cy})"
        stroke-linecap="butt"
      />
    `;
    offset += seg.value;
  });

  const svg = document.getElementById('donutChart');
  svg.innerHTML = `
    ${paths}
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="var(--text-primary)"
      font-family="Syne,sans-serif" font-size="28" font-weight="800">${total}</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--text-muted)"
      font-size="11" font-family="DM Sans,sans-serif">Total</text>
  `;

  const legend = document.getElementById('donutLegend');
  legend.innerHTML = segments.map(seg => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${seg.color}"></div>
      <div class="legend-name">${seg.label}</div>
      <div class="legend-val">${seg.value}</div>
    </div>
  `).join('');
}

function renderStatsTable() {
  const tbody = document.getElementById('statsTbody');

  if (websites.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--text-muted)">No data available</td></tr>';
    return;
  }

  tbody.innerHTML = websites.map((w, i) => `
    <tr>
      <td data-label="#">${i + 1}</td>
      <td data-label="Domain">
        <div class="domain-cell">
          <div class="domain-favicon">${getInitials(w.domain)}</div>
          <span class="domain-name">${w.domain}</span>
        </div>
      </td>
      <td data-label="Category"><span class="cat-badge">${w.category}</span></td>
      <td data-label="Contact"><span class="contact-cell">${w.contact}</span></td>
      <td data-label="Status">${buildStatusBadge(w.status)}</td>
      <td data-label="Notes"><span style="color:var(--text-muted);font-size:0.82rem">${w.notes || '—'}</span></td>
    </tr>
  `).join('');
}

/**
 * Attach event listeners to table rows (delegation)
 */
function attachTableEvents(tbody) {
  // Status change
  tbody.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', e => {
      const id = e.target.dataset.id;
      const newStatus = e.target.value;
      updateStatus(id, newStatus);
    });
  });

  // Delete
  tbody.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      deleteWebsite(id);
    });
  });

  // Edit
  tbody.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      openEditModal(id);
    });
  });

  // Notes toggle
  tbody.querySelectorAll('.btn-notes').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      const noteRow = document.getElementById(`notes-${id}`);
      if (noteRow) noteRow.classList.toggle('open');
    });
  });
}

/* ============================================================
   CRUD OPERATIONS
   ============================================================ */

/** Update website status */
function updateStatus(id, newStatus) {
  const idx = websites.findIndex(w => w.id === id);
  if (idx === -1) return;
  websites[idx].status = newStatus;
  saveData();
  renderStats();
  renderDashboardTable();
  if (currentView === 'stats') renderStatsView();
  showToast(`Status updated to "${newStatus}"`, 'success');
}

/** Delete a website */
function deleteWebsite(id) {
  const idx = websites.findIndex(w => w.id === id);
  if (idx === -1) return;
  const domain = websites[idx].domain;
  websites.splice(idx, 1);
  saveData();
  renderAll();
  showToast(`"${domain}" removed`, 'error');
}

/** Open modal for adding */
function openAddModal() {
  currentEditId = null;
  document.getElementById('modalTitle').textContent = 'Add Website';
  document.getElementById('modalSave').textContent = 'Save Website';
  clearForm();
  openModal();
}

/** Open modal for editing */
function openEditModal(id) {
  const w = websites.find(w => w.id === id);
  if (!w) return;
  currentEditId = id;
  document.getElementById('modalTitle').textContent = 'Edit Website';
  document.getElementById('modalSave').textContent = 'Update Website';
  document.getElementById('fDomain').value = w.domain;
  document.getElementById('fCategory').value = w.category;
  document.getElementById('fContact').value = w.contact;
  document.getElementById('fStatus').value = w.status;
  document.getElementById('fNotes').value = w.notes;
  openModal();
}

/** Save from modal (add or edit) */
function saveFromModal() {
  const domain = document.getElementById('fDomain').value.trim();
  const category = document.getElementById('fCategory').value;
  const contact = document.getElementById('fContact').value.trim();
  const status = document.getElementById('fStatus').value;
  const notes = document.getElementById('fNotes').value.trim();

  if (!domain || !category || !contact) {
    showToast('Please fill in all required fields', 'error');
    return;
  }

  if (currentEditId) {
    // Update existing
    const idx = websites.findIndex(w => w.id === currentEditId);
    if (idx !== -1) {
      websites[idx] = { ...websites[idx], domain, category, contact, status, notes };
      showToast(`"${domain}" updated successfully`, 'success');
    }
  } else {
    // Add new
    websites.unshift({ id: uid(), domain, category, contact, status, notes });
    showToast(`"${domain}" added successfully`, 'success');
  }

  saveData();
  renderAll();
  closeModal();
}

/* ============================================================
   MODAL CONTROLS
   ============================================================ */
function openModal() {
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function clearForm() {
  ['fDomain','fCategory','fContact','fStatus','fNotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el.tagName === 'SELECT') el.selectedIndex = 0;
    else el.value = '';
  });
}

/* ============================================================
   NAVIGATION / VIEWS
   ============================================================ */
function switchView(view) {
  currentView = view;

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });

  // Switch visible section
  document.querySelectorAll('.view').forEach(el => {
    el.classList.toggle('active', el.id === `view-${view}`);
  });

  // Update header title
  const titles = { dashboard: 'Dashboard', websites: 'All Websites', stats: 'Analytics' };
  document.getElementById('headerTitle').textContent = titles[view] || 'Dashboard';

  // Render content for the view
  if (view === 'stats') renderStatsView();
  if (view === 'websites') renderMainTable();
  if (view === 'dashboard') renderDashboardTable();

  // Close sidebar on mobile
  closeSidebar();
}

/* ============================================================
   EXPORT CSV
   ============================================================ */
function exportCSV() {
  if (websites.length === 0) {
    showToast('No data to export', 'info');
    return;
  }

  const headers = ['Domain', 'Category', 'Contact', 'Status', 'Notes'];
  const rows = websites.map(w => [
    w.domain, w.category, w.contact, w.status,
    `"${(w.notes || '').replace(/"/g, '""')}"`
  ]);

  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `webtrack-export-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('CSV exported successfully', 'success');
}

/* ============================================================
   DARK MODE
   ============================================================ */
function initTheme() {
  const saved = localStorage.getItem('webtrack_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('webtrack_theme', next);
  showToast(`${next === 'dark' ? 'Dark' : 'Light'} mode enabled`, 'info');
}

/* ============================================================
   SIDEBAR MOBILE
   ============================================================ */
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ============================================================
   MASTER RENDER
   ============================================================ */
function renderAll() {
  renderStats();
  renderDashboardTable();
  if (currentView === 'websites') renderMainTable();
  if (currentView === 'stats') renderStatsView();
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  initTheme();
  loadData();
  renderAll();

  // ── Sidebar navigation ──
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      switchView(el.dataset.view);
    });
  });

  // ── "View All" button on dashboard ──
  document.querySelector('[data-view="websites"]')?.addEventListener('click', function() {
    if (this.classList.contains('btn-ghost')) switchView('websites');
  });

  // ── Header "Add Website" button ──
  document.getElementById('addWebsiteBtn').addEventListener('click', openAddModal);

  // ── Modal controls ──
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('modalSave').addEventListener('click', saveFromModal);

  // Close modal on overlay click
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  // ── Search (live) ──
  document.getElementById('searchInput').addEventListener('input', () => {
    if (currentView !== 'websites') switchView('websites');
    else renderMainTable();
  });

  // ── Filters ──
  document.getElementById('filterStatus').addEventListener('change', renderMainTable);
  document.getElementById('filterCategory').addEventListener('change', renderMainTable);

  // ── Export ──
  document.getElementById('exportBtn').addEventListener('click', exportCSV);

  // ── Theme toggle ──
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // ── Mobile hamburger ──
  document.getElementById('hamburger').addEventListener('click', openSidebar);
  document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

  // ── Keyboard shortcut: Escape to close modal/sidebar ──
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      closeSidebar();
    }
  });

  // ── "View All" btn in section header (not nav) ──
  document.querySelector('.btn-ghost[data-view="websites"]')?.addEventListener('click', () => {
    switchView('websites');
  });
}

// Boot when DOM is ready
document.addEventListener('DOMContentLoaded', init);
