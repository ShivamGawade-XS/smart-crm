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
  };

  let currentPage = 'dashboard';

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
    if (el) el.classList.remove('hidden');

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
        ClientsModule.render(
          document.getElementById('filter-status').value,
          document.getElementById('filter-priority').value,
          document.getElementById('global-search').value
        );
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

    // Stats
    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card purple">
        <div class="stat-icon">👥</div>
        <div class="stat-value">${clients.length}</div>
        <div class="stat-label">Total Clients</div>
        <div class="stat-delta">↑ ${clients.filter(c=>c.status==='active').length} active</div>
      </div>
      <div class="stat-card yellow">
        <div class="stat-icon">🔔</div>
        <div class="stat-value">${pending + overdue}</div>
        <div class="stat-label">Open Follow-ups</div>
        <div class="stat-delta" style="color:${overdue > 0 ? 'var(--red)' : 'var(--green)'}">
          ${overdue > 0 ? `⚠️ ${overdue} overdue` : 'All on track'}
        </div>
      </div>
      <div class="stat-card red">
        <div class="stat-icon">📄</div>
        <div class="stat-value">${missingDocs}</div>
        <div class="stat-label">Missing Documents</div>
        <div class="stat-delta">${docs.filter(d=>d.status==='verified').length} verified</div>
      </div>
      <div class="stat-card teal">
        <div class="stat-icon">⚙️</div>
        <div class="stat-value">${activeWfs}</div>
        <div class="stat-label">Active Workflows</div>
        <div class="stat-delta">${totalExecs} total executions</div>
      </div>
      <div class="stat-card green">
        <div class="stat-icon">✅</div>
        <div class="stat-value">${clients.filter(c=>c.status==='completed').length}</div>
        <div class="stat-label">Completed Clients</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-icon">🔔</div>
        <div class="stat-value">${notifs.filter(n=>!n.read).length}</div>
        <div class="stat-label">Unread Alerts</div>
      </div>
    `;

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

    // Recent activity (latest timeline events)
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

  /* ---- Global search ---- */
  function initSearch() {
    document.getElementById('global-search').addEventListener('input', e => {
      if (currentPage === 'clients') {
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
    initRouter();

    console.log('[SmartCRM] Application started successfully ⚡');
  }

  document.addEventListener('DOMContentLoaded', boot);

  return { navigate, showToast, pushNotification, renderPage };
})();
