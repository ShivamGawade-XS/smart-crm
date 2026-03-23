/**
 * SmartCRM — Main Application Router & Bootstrap (app.js)
 */

const App = (() => {

  const PAGES = {
    dashboard:     { title: 'Dashboard',       subtitle: 'Your business overview at a glance',          icon: '📊' },
    clients:       { title: 'Clients',         subtitle: 'Manage your client relationships',             icon: '👥' },
    documents:     { title: 'Document Vault',  subtitle: 'Track and manage client documents',            icon: '📁' },
    followups:     { title: 'Follow-ups',      subtitle: 'Track reminders and scheduled actions',        icon: '🔔' },
    insights:      { title: 'Smart Insights',  subtitle: 'AI-powered health scoring and recommendations',icon: '🧠' },
    timeline:      { title: 'Client Timeline', subtitle: 'Full chronological activity feed',             icon: '📅' },
    workflows:     { title: 'Workflow Engine', subtitle: 'Automate actions with trigger-condition-action rules', icon: '⚙️' },
    notifications: { title: 'Notifications',  subtitle: 'System alerts and workflow execution results',  icon: '🔔' },
    settings:      { title: 'Settings',        subtitle: 'Manage your preferences and data',             icon: '⚙️' },
  };

  let currentPage = 'dashboard';
  let currentView = 'table'; // table or kanban
  let pipelineChart = null;
  let followupChart = null;

  /* ---- Toast ---- */
  function showToast(message, type = 'info', duration = 3500) {
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️', workflow: '⚙️' };
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  /* ---- Notification push ---- */
  function pushNotification(message, type = 'info', icon = null) {
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️', workflow: '⚙️' };
    DB.notifications.create({
      message,
      type,
      read:      false,
      icon:      icon || icons[type] || '🔔',
      timestamp: DB.now(),
    });
    NotificationsModule.updateBadges();
    showToast(message, type);
  }

  /* ---- Navigate ---- */
  function navigate(page) {
    if (!PAGES[page]) return;
    currentPage = page;

    // Update page title
    document.getElementById('page-title').textContent    = PAGES[page].title;
    document.getElementById('page-subtitle').textContent = PAGES[page].subtitle;

    // Show/hide page divs
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    const el = document.getElementById('page-' + page);
    if (el) {
      el.classList.remove('hidden');
      el.style.animation = 'none';
      el.offsetHeight; // reflow
      el.style.animation = 'pageSlideIn 0.35s cubic-bezier(0.16,1,0.3,1) forwards';
    }

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.page === page);
    });

    // Render page content
    renderPage(page);

    // Update URL hash
    window.location.hash = page;
  }

  function renderPage(page) {
    switch(page) {
      case 'dashboard':
        renderDashboard();
        break;
      case 'clients':
        if (currentView === 'kanban') {
          KanbanModule.render();
        } else {
          ClientsModule.render(
            document.getElementById('filter-status').value,
            document.getElementById('filter-priority').value,
            document.getElementById('global-search').value
          );
        }
        break;
      case 'documents':
        DocumentsModule.render(document.getElementById('doc-client-filter').value);
        break;
      case 'followups':
        FollowupsModule.render(document.getElementById('fu-status-filter').value);
        break;
      case 'insights':
        InsightsModule.render();
        break;
      case 'timeline':
        TimelineModule.render(document.getElementById('timeline-client-filter').value);
        break;
      case 'workflows':
        WorkflowBuilder.render();
        break;
      case 'notifications':
        NotificationsModule.render();
        break;
      case 'settings':
        SettingsModule.render();
        break;
    }
  }

  /* ---- Dashboard ---- */
  function renderDashboard() {
    const clients   = DB.clients.all();
    const docs      = DB.documents.all();
    const fus       = DB.followups.all();
    const wflows    = DB.workflows.all();
    const notifs    = DB.notifications.all();

    DB.markFollowupStatuses();

    const overdue = fus.filter(f => f.status === 'overdue').length;
    const pending = fus.filter(f => f.status === 'pending').length;
    const missingDocs = docs.filter(d => d.status === 'pending').length;
    const activeWfs   = wflows.filter(w => w.enabled).length;
    const totalExecs  = DB.workflowLogs.all().length;

    // Stats with animated counters
    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card purple">
        <div class="stat-icon">👥</div>
        <div class="stat-value" data-count="${clients.length}">0</div>
        <div class="stat-label">Total Clients</div>
        <div class="stat-delta">↑ ${clients.filter(c=>c.status==='active').length} active</div>
      </div>
      <div class="stat-card yellow">
        <div class="stat-icon">🔔</div>
        <div class="stat-value" data-count="${pending + overdue}">0</div>
        <div class="stat-label">Open Follow-ups</div>
        <div class="stat-delta" style="color:${overdue > 0 ? 'var(--red)' : 'var(--green)'}">
          ${overdue > 0 ? `⚠️ ${overdue} overdue` : 'All on track'}
        </div>
      </div>
      <div class="stat-card red">
        <div class="stat-icon">📄</div>
        <div class="stat-value" data-count="${missingDocs}">0</div>
        <div class="stat-label">Missing Documents</div>
        <div class="stat-delta">${docs.filter(d=>d.status==='verified').length} verified</div>
      </div>
      <div class="stat-card teal">
        <div class="stat-icon">⚙️</div>
        <div class="stat-value" data-count="${activeWfs}">0</div>
        <div class="stat-label">Active Workflows</div>
        <div class="stat-delta">${totalExecs} total executions</div>
      </div>
      <div class="stat-card green">
        <div class="stat-icon">✅</div>
        <div class="stat-value" data-count="${clients.filter(c=>c.status==='completed').length}">0</div>
        <div class="stat-label">Completed Clients</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-icon">🔔</div>
        <div class="stat-value" data-count="${notifs.filter(n=>!n.read).length}">0</div>
        <div class="stat-label">Unread Alerts</div>
      </div>
    `;

    // Animate counters
    animateCounters();

    // Render Charts
    renderPipelineChart(clients);
    renderFollowupChart(fus);

    // Recent Clients
    const recent = [...clients].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    const statusColors = { active:'var(--green)', pending:'var(--yellow)', completed:'var(--blue)', inactive:'var(--text-muted)' };
    document.getElementById('recent-clients-list').innerHTML = recent.length === 0
      ? '<div class="empty-state"><p>No clients yet</p></div>'
      : recent.map(c => `
        <div class="recent-item" onclick="ClientsModule.openModal('${c.id}')">
          <div class="recent-avatar">${c.name.charAt(0)}</div>
          <div class="recent-info">
            <div class="recent-name">${c.name}</div>
            <div class="recent-sub">${c.company || c.email || '—'}</div>
          </div>
          <div class="recent-badge">
            <span style="width:8px;height:8px;background:${statusColors[c.status]||'gray'};border-radius:50%;display:inline-block;"></span>
          </div>
        </div>
      `).join('');

    // Upcoming follow-ups
    const upcoming = [...fus]
      .filter(f => f.status !== 'done')
      .sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
    document.getElementById('upcoming-followups-list').innerHTML = upcoming.length === 0
      ? '<div class="empty-state"><p>No upcoming follow-ups</p></div>'
      : upcoming.map(f => {
        const client = DB.clients.get(f.clientId);
        const isOverdue = f.status === 'overdue';
        return `
          <div class="recent-item">
            <div style="font-size:1.2rem">${isOverdue ? '⏰' : '🔔'}</div>
            <div class="recent-info">
              <div class="recent-name" style="color:${isOverdue ? 'var(--red)' : 'inherit'}">${client ? client.name : 'Unknown'}</div>
              <div class="recent-sub truncate">${f.note || 'Follow-up'}</div>
            </div>
            <div class="recent-badge">
              <span class="badge ${isOverdue ? 'badge-red' : 'badge-yellow'}" style="font-size:0.65rem">${f.dueDate}</span>
            </div>
          </div>`;
      }).join('');

    // Active workflows
    const activeWorkflows = wflows.filter(w => w.enabled).slice(0, 5);
    document.getElementById('active-workflows-list').innerHTML = activeWorkflows.length === 0
      ? '<div class="empty-state"><p>No active workflows</p></div>'
      : activeWorkflows.map(wf => `
        <div class="recent-item">
          <div style="font-size:1.2rem">⚙️</div>
          <div class="recent-info">
            <div class="recent-name">${wf.name}</div>
            <div class="recent-sub">${WorkflowEngine.getTriggerLabel(wf.trigger)} → ${WorkflowEngine.getActionLabel(wf.action)}</div>
          </div>
          <div class="recent-badge">
            <span class="badge badge-teal" style="font-size:0.65rem">${wf.runCount || 0} runs</span>
          </div>
        </div>
      `).join('');

    // Recent activity
    const recentActivity = DB.timeline.all()
      .sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 6);
    document.getElementById('recent-activity-list').innerHTML = recentActivity.length === 0
      ? '<div class="empty-state"><p>No activity yet</p></div>'
      : recentActivity.map(ev => {
        const client = DB.clients.get(ev.clientId);
        return `
          <div class="recent-item">
            <div style="font-size:1.1rem">${ev.icon || '📝'}</div>
            <div class="recent-info">
              <div class="recent-name" style="font-size:0.82rem">${ev.description}</div>
              <div class="recent-sub">${client ? client.name : ''} · ${new Date(ev.timestamp).toLocaleDateString()}</div>
            </div>
          </div>`;
      }).join('');
  }

  /* ---- Chart.js Rendering ---- */
  function renderPipelineChart(clients) {
    const ctx = document.getElementById('pipeline-chart');
    if (!ctx) return;

    if (pipelineChart) pipelineChart.destroy();

    const statusCounts = {
      active: clients.filter(c => c.status === 'active').length,
      pending: clients.filter(c => c.status === 'pending').length,
      completed: clients.filter(c => c.status === 'completed').length,
      inactive: clients.filter(c => c.status === 'inactive').length,
    };

    pipelineChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Pending', 'Completed', 'Inactive'],
        datasets: [{
          data: [statusCounts.active, statusCounts.pending, statusCounts.completed, statusCounts.inactive],
          backgroundColor: ['#22c55e', '#f59e0b', '#3b82f6', '#555d8a'],
          borderColor: 'transparent',
          borderWidth: 0,
          hoverOffset: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#8b92c0', font: { family: 'Inter', size: 12 }, padding: 16, usePointStyle: true, pointStyleWidth: 8 }
          }
        },
        animation: { animateRotate: true, duration: 1200, easing: 'easeOutQuart' }
      }
    });
  }

  function renderFollowupChart(fus) {
    const ctx = document.getElementById('followup-chart');
    if (!ctx) return;

    if (followupChart) followupChart.destroy();

    // Group by status
    const done = fus.filter(f => f.status === 'done').length;
    const pendingFu = fus.filter(f => f.status === 'pending').length;
    const overdueFu = fus.filter(f => f.status === 'overdue').length;

    followupChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Pending', 'Overdue', 'Done'],
        datasets: [{
          label: 'Follow-ups',
          data: [pendingFu, overdueFu, done],
          backgroundColor: ['rgba(245,158,11,0.7)', 'rgba(239,68,68,0.7)', 'rgba(34,197,94,0.7)'],
          borderColor: ['#f59e0b', '#ef4444', '#22c55e'],
          borderWidth: 1,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: '#8b92c0', font: { family: 'Inter', size: 11 }, stepSize: 1 },
            grid: { color: 'rgba(255,255,255,0.05)' }
          },
          x: {
            ticks: { color: '#8b92c0', font: { family: 'Inter', size: 12 } },
            grid: { display: false }
          }
        },
        animation: { duration: 1000, easing: 'easeOutQuart' }
      }
    });
  }

  /* ---- Animated counters ---- */
  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count) || 0;
      const duration = 800;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ---- View Toggle (Table/Kanban) ---- */
  function initViewToggle() {
    const toggle = document.getElementById('view-toggle');
    if (!toggle) return;

    toggle.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        toggle.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view;

        const tableCard = document.getElementById('clients-table-card');
        const kanbanDiv = document.getElementById('kanban-container');

        if (currentView === 'kanban') {
          if (tableCard) tableCard.classList.add('hidden');
          if (kanbanDiv) kanbanDiv.classList.remove('hidden');
          KanbanModule.render();
        } else {
          if (tableCard) tableCard.classList.remove('hidden');
          if (kanbanDiv) kanbanDiv.classList.add('hidden');
          ClientsModule.render(
            document.getElementById('filter-status').value,
            document.getElementById('filter-priority').value,
            document.getElementById('global-search').value
          );
        }
      });
    });
  }

  /* ---- Notification Drawer ---- */
  function initNotifDrawer() {
    const overlay = document.getElementById('notif-drawer-overlay');
    const closeBtn = document.getElementById('notif-drawer-close');

    // Bell button opens drawer instead of navigating
    const notifBtn = document.getElementById('notif-btn');
    if (notifBtn) {
      // Remove old event listener by cloning
      const newBtn = notifBtn.cloneNode(true);
      notifBtn.parentNode.replaceChild(newBtn, notifBtn);
      newBtn.addEventListener('click', () => toggleNotifDrawer());
    }

    if (closeBtn) closeBtn.addEventListener('click', () => toggleNotifDrawer(false));
    if (overlay) overlay.addEventListener('click', e => {
      if (e.target === overlay) toggleNotifDrawer(false);
    });

    const markRead = document.getElementById('drawer-mark-read');
    const clearAll = document.getElementById('drawer-clear');
    if (markRead) markRead.addEventListener('click', () => {
      DB.notifications.all().forEach(n => DB.notifications.update(n.id, { read: true }));
      renderNotifDrawer();
      NotificationsModule.updateBadges();
      showToast('All notifications marked as read', 'success');
    });
    if (clearAll) clearAll.addEventListener('click', () => {
      DB.notifications.clear();
      renderNotifDrawer();
      NotificationsModule.updateBadges();
      showToast('Notifications cleared', 'info');
    });
  }

  function toggleNotifDrawer(forceState) {
    const overlay = document.getElementById('notif-drawer-overlay');
    if (!overlay) return;
    const isOpen = overlay.classList.contains('active');
    const shouldOpen = forceState !== undefined ? forceState : !isOpen;

    if (shouldOpen) {
      overlay.classList.add('active');
      renderNotifDrawer();
    } else {
      overlay.classList.remove('active');
    }
  }

  function renderNotifDrawer() {
    const body = document.getElementById('notif-drawer-body');
    if (!body) return;
    const notifs = DB.notifications.all().sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (notifs.length === 0) {
      body.innerHTML = '<div class="empty-state" style="padding:32px"><div class="empty-icon">🔔</div><p>No notifications</p></div>';
      return;
    }

    // Group by date
    const groups = {};
    notifs.forEach(n => {
      const d = new Date(n.timestamp);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      let label;
      if (d.toDateString() === today.toDateString()) label = 'Today';
      else if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday';
      else label = 'Earlier';
      if (!groups[label]) groups[label] = [];
      groups[label].push(n);
    });

    body.innerHTML = Object.entries(groups).map(([label, items]) => `
      <div class="notif-group-label">${label}</div>
      ${items.map(n => `
        <div class="notif-item ${n.read ? '' : 'unread'}">
          <div class="notif-icon">${n.icon || '🔔'}</div>
          <div class="notif-body">
            <div class="notif-message">${n.message}</div>
            <div class="notif-meta">${formatTimeAgo(n.timestamp)}</div>
          </div>
          ${!n.read ? '<div class="notif-unread-dot"></div>' : ''}
        </div>
      `).join('')}
    `).join('');
  }

  function formatTimeAgo(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    const diff = Math.floor((now - d) / 60000);
    if (diff < 1)  return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    const hd = Math.floor(diff / 60);
    if (hd < 24)   return `${hd}h ago`;
    const dd = Math.floor(hd / 24);
    return `${dd}d ago`;
  }

  /* ---- Global search ---- */
  function initSearch() {
    document.getElementById('global-search').addEventListener('input', e => {
      if (currentPage === 'clients' && currentView === 'table') {
        ClientsModule.render(
          document.getElementById('filter-status').value,
          document.getElementById('filter-priority').value,
          e.target.value
        );
      }
    });
  }

  /* ---- Sidebar toggle ---- */
  function initSidebar() {
    document.getElementById('sidebar-toggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    });

    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        navigate(item.dataset.page);
      });
    });

    // Logout handling
    document.getElementById('logout-btn').addEventListener('click', () => {
      if (confirm('Are you sure you want to sign out?')) {
        localStorage.removeItem('smartcrm_auth');
        window.location.replace('login.html');
      }
    });
  }

  /* ---- Hash routing ---- */
  function initRouter() {
    const hash = window.location.hash.replace('#', '');
    if (hash && PAGES[hash]) navigate(hash);
    else navigate('dashboard');

    window.addEventListener('hashchange', () => {
      const p = window.location.hash.replace('#', '');
      if (p && PAGES[p] && p !== currentPage) navigate(p);
    });
  }

  /* ---- Bootstrap ---- */
  function boot() {
    // 0. Apply stored theme
    SettingsModule.applyStoredTheme();

    // 1. Seed database
    seedDatabase();

    // 2. Init all modules
    NotificationsModule.init();
    ClientsModule.init();
    DocumentsModule.init();
    FollowupsModule.init();
    TimelineModule.init();
    ChatbotModule.init();

    // 3. Init workflow engine & runner
    WorkflowBuilder.init();
    WorkflowRunner.start();

    // 4. Init global UI
    initSidebar();
    initSearch();
    initViewToggle();
    initNotifDrawer();
    KeyboardShortcuts.init();
    initRouter();

    console.log('[SmartCRM] Application started successfully ⚡');
  }

  document.addEventListener('DOMContentLoaded', boot);

  return { navigate, showToast, pushNotification, renderPage };
})();
