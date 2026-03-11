/**
 * SmartCRM — Clients Module (clients.js)
 */

const ClientsModule = (() => {

  const STATUS_BADGES = {
    active:    '<span class="badge badge-green">Active</span>',
    pending:   '<span class="badge badge-yellow">Pending</span>',
    completed: '<span class="badge badge-blue">Completed</span>',
    inactive:  '<span class="badge badge-muted">Inactive</span>',
  };
  const PRIORITY_BADGES = {
    high:   '<span class="badge badge-red">High</span>',
    medium: '<span class="badge badge-yellow">Medium</span>',
    low:    '<span class="badge badge-muted">Low</span>',
  };

  function getHealthColor(score) {
    if (score >= 75) return '#22c55e';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  }

  function render(filterStatus = '', filterPriority = '', search = '') {
    const container = document.getElementById('clients-table-container');
    let clients = DB.clients.all();

    if (filterStatus)   clients = clients.filter(c => c.status === filterStatus);
    if (filterPriority) clients = clients.filter(c => c.priority === filterPriority);
    if (search) {
      const q = search.toLowerCase();
      clients = clients.filter(c =>
        c.name.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.company || '').toLowerCase().includes(q)
      );
    }

    updateBadge(clients.length);

    if (clients.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">👥</div><p>No clients found</p></div>`;
      return;
    }

    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Client</th>
            <th>Company</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Health</th>
            <th>Docs</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${clients.map(c => {
            const score   = DB.computeHealthScore(c.id);
            const missing = DB.getMissingDocuments(c.id).length;
            const totalDocs = DB.getClientDocuments(c.id).length;
            return `
            <tr data-id="${c.id}">
              <td>
                <div class="flex items-center gap-sm">
                  <div class="recent-avatar" style="width:32px;height:32px;font-size:0.78rem;">${c.name.charAt(0)}</div>
                  <div>
                    <div style="font-weight:600">${c.name}</div>
                    <div class="text-muted text-sm">${c.email || ''}</div>
                  </div>
                </div>
              </td>
              <td class="text-sm text-muted">${c.company || '—'}</td>
              <td>${STATUS_BADGES[c.status] || c.status}</td>
              <td>${PRIORITY_BADGES[c.priority] || c.priority}</td>
              <td>
                <div class="health-bar-wrap">
                  <div class="health-bar-track">
                    <div class="health-bar-fill" style="width:${score}%;background:${getHealthColor(score)}"></div>
                  </div>
                  <span class="health-score-text" style="color:${getHealthColor(score)}">${score}</span>
                </div>
              </td>
              <td>
                <span class="badge ${missing > 0 ? 'badge-red' : 'badge-green'}">${totalDocs - missing}/${totalDocs}</span>
              </td>
              <td>
                <div class="flex gap-sm">
                  <button class="btn-icon" data-action="view" data-id="${c.id}" title="View Details">👁️</button>
                  <button class="btn-icon" data-action="edit" data-id="${c.id}" title="Edit">✏️</button>
                  <button class="btn-icon" data-action="delete" data-id="${c.id}" title="Delete" style="color:var(--red)">🗑️</button>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    `;

    container.querySelectorAll('[data-action="view"]').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); showClientDetail(btn.dataset.id); });
    });
    container.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); openModal(btn.dataset.id); });
    });
    container.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); deleteClient(btn.dataset.id); });
    });
    container.querySelectorAll('tr[data-id]').forEach(row => {
      row.addEventListener('click', () => showClientDetail(row.dataset.id));
    });
  }

  function updateBadge(count) {
    const badge = document.getElementById('badge-clients');
    if (badge) { badge.textContent = count; badge.style.display = count > 0 ? '' : 'none'; }
  }

  function openModal(id = null) {
    const modal    = document.getElementById('client-modal-overlay');
    const title    = document.getElementById('client-modal-title');
    const form     = document.getElementById('client-form');
    form.reset();
    document.getElementById('client-id').value = '';

    if (id) {
      const c = DB.clients.get(id);
      if (!c) return;
      title.textContent = 'Edit Client';
      document.getElementById('client-id').value     = c.id;
      document.getElementById('client-name').value   = c.name || '';
      document.getElementById('client-email').value  = c.email || '';
      document.getElementById('client-phone').value  = c.phone || '';
      document.getElementById('client-company').value = c.company || '';
      document.getElementById('client-status').value  = c.status || 'active';
      document.getElementById('client-priority').value = c.priority || 'medium';
      document.getElementById('client-notes').value   = c.notes || '';
    } else {
      title.textContent = 'Add New Client';
    }
    modal.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('client-modal-overlay').classList.add('hidden');
  }

  function saveClient() {
    const id      = document.getElementById('client-id').value;
    const name    = document.getElementById('client-name').value.trim();
    if (!name) { App.showToast('Client name is required', 'error'); return; }

    const data = {
      name,
      email:    document.getElementById('client-email').value.trim(),
      phone:    document.getElementById('client-phone').value.trim(),
      company:  document.getElementById('client-company').value.trim(),
      status:   document.getElementById('client-status').value,
      priority: document.getElementById('client-priority').value,
      notes:    document.getElementById('client-notes').value.trim(),
      lastInteraction: DB.now(),
    };

    if (id) {
      DB.clients.update(id, data);
      DB.addTimelineEvent(id, 'update', `Client information updated`, '✏️');
      App.showToast(`${name} updated successfully`, 'success');
    } else {
      const newClient = DB.clients.create(data);
      DB.addTimelineEvent(newClient.id, 'client_created', 'Client added to CRM', '👤');
      App.showToast(`${name} added to CRM`, 'success');
      // Fire workflow trigger
      WorkflowRunner.onClientCreated(newClient);
    }

    closeModal();
    render(
      document.getElementById('filter-status').value,
      document.getElementById('filter-priority').value,
      document.getElementById('global-search').value
    );
    NotificationsModule.updateBadges();
  }

  function deleteClient(id) {
    const c = DB.clients.get(id);
    if (!c) return;
    if (!confirm(`Delete client "${c.name}"? This cannot be undone.`)) return;
    DB.clients.delete(id);
    // Also clean up related data
    DB.getClientDocuments(id).forEach(d => DB.documents.delete(d.id));
    DB.getClientFollowups(id).forEach(f => DB.followups.delete(f.id));
    App.showToast(`${c.name} deleted`, 'info');
    render(
      document.getElementById('filter-status').value,
      document.getElementById('filter-priority').value
    );
  }

  function showClientDetail(id) {
    const client  = DB.clients.get(id);
    if (!client) return;
    const overlay = document.getElementById('client-detail-overlay');
    const title   = document.getElementById('detail-client-name');
    const body    = document.getElementById('client-detail-body');
    title.textContent = client.name;

    const docs    = DB.getClientDocuments(id);
    const fus     = DB.getClientFollowups(id);
    const tl      = DB.getClientTimeline(id);
    const score   = DB.computeHealthScore(id);
    const healthColor = getHealthColor(score);

    body.innerHTML = `
      <div class="client-detail-tabs">
        <button class="detail-tab active" data-tab="info">🧑 Info</button>
        <button class="detail-tab" data-tab="docs">📁 Documents (${docs.length})</button>
        <button class="detail-tab" data-tab="followups">🔔 Follow-ups (${fus.length})</button>
        <button class="detail-tab" data-tab="timeline">📅 Timeline</button>
      </div>
      <div class="detail-tab-content active" id="detail-info">
        <div class="client-info-grid">
          <div class="info-row"><span class="info-label">Status</span><span class="info-value">${STATUS_BADGES[client.status] || client.status}</span></div>
          <div class="info-row"><span class="info-label">Priority</span><span class="info-value">${PRIORITY_BADGES[client.priority] || client.priority}</span></div>
          <div class="info-row"><span class="info-label">Email</span><span class="info-value">${client.email || '—'}</span></div>
          <div class="info-row"><span class="info-label">Phone</span><span class="info-value">${client.phone || '—'}</span></div>
          <div class="info-row"><span class="info-label">Company</span><span class="info-value">${client.company || '—'}</span></div>
          <div class="info-row"><span class="info-label">Health Score</span>
            <span class="info-value" style="color:${healthColor};font-weight:700">${score}/100</span>
          </div>
        </div>
        ${client.notes ? `<div style="margin-top:16px;padding:12px;background:var(--bg-elevated);border-radius:8px;font-size:0.85rem;color:var(--text-secondary)">${client.notes}</div>` : ''}
      </div>
      <div class="detail-tab-content hidden" id="detail-docs">
        ${docs.length === 0 ? '<div class="empty-state"><div class="empty-icon">📁</div><p>No documents</p></div>' :
          docs.map(d => `
            <div class="fu-item">
              <div class="fu-meta">
                <div class="fu-client">${d.name}</div>
                <div class="fu-note">${d.type}</div>
              </div>
              <span class="badge ${d.status === 'verified' ? 'badge-green' : d.status === 'uploaded' ? 'badge-blue' : 'badge-yellow'}">${d.status}</span>
            </div>
          `).join('')
        }
      </div>
      <div class="detail-tab-content hidden" id="detail-followups">
        ${fus.length === 0 ? '<div class="empty-state"><div class="empty-icon">🔔</div><p>No follow-ups</p></div>' :
          fus.map(f => `
            <div class="fu-item">
              <div class="fu-meta">
                <div class="fu-client">${f.note || 'Follow-up'}</div>
                <div class="fu-due">Due: ${f.dueDate}</div>
              </div>
              <span class="badge ${f.status === 'done' ? 'badge-green' : f.status === 'overdue' ? 'badge-red' : 'badge-yellow'}">${f.status}</span>
            </div>
          `).join('')
        }
      </div>
      <div class="detail-tab-content hidden" id="detail-timeline">
        <div class="timeline-list">
          ${tl.length === 0 ? '<div class="empty-state"><p>No timeline events</p></div>' :
            tl.map(ev => `
              <div class="timeline-item">
                <div class="timeline-dot">${ev.icon || '📝'}</div>
                <div class="timeline-content">
                  <div class="timeline-title">${ev.description}</div>
                  <div class="timeline-meta">${new Date(ev.timestamp).toLocaleString()}</div>
                </div>
              </div>
            `).join('')
          }
        </div>
      </div>
    `;

    // Tab switching
    body.querySelectorAll('.detail-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        body.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
        body.querySelectorAll('.detail-tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('detail-' + tab.dataset.tab).classList.add('active');
      });
    });

    overlay.classList.remove('hidden');
  }

  function handleCSVImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n').map(l => l.trim()).filter(l => l);
      if (lines.length < 2) {
        App.showToast('CSV file is empty or missing data', 'error');
        return;
      }

      let importedCount = 0;
      for (let i = 1; i < lines.length; i++) {
        // Simple CSV parse handling quotes roughly
        const values = lines[i].split(',').map(v => v.replace(/^"|"$/g, '').trim());
        if (values.length < 1 || !values[0]) continue; // Skip if no name

        const data = {
          name: values[0] || '',
          email: values[1] || '',
          phone: values[2] || '',
          company: values[3] || '',
          status: (values[4] && ['active', 'pending', 'completed', 'inactive'].includes(values[4].toLowerCase())) ? values[4].toLowerCase() : 'active',
          priority: (values[5] && ['high', 'medium', 'low'].includes(values[5].toLowerCase())) ? values[5].toLowerCase() : 'medium',
          notes: values[6] || '',
          lastInteraction: DB.now()
        };

        const newClient = DB.clients.create(data);
        DB.addTimelineEvent(newClient.id, 'client_created', 'Client imported from CSV', '👤');
        WorkflowRunner.onClientCreated(newClient);
        importedCount++;
      }

      App.showToast(`Successfully imported ${importedCount} clients`, 'success');
      render(
        document.getElementById('filter-status').value,
        document.getElementById('filter-priority').value,
        document.getElementById('global-search').value
      );
      NotificationsModule.updateBadges();
      
      e.target.value = ''; // Reset input
    };
    reader.onerror = () => App.showToast('Error reading file', 'error');
    reader.readAsText(file);
  }

  function init() {
    document.getElementById('import-csv-btn').addEventListener('click', () => {
      document.getElementById('import-csv-file').click();
    });
    document.getElementById('import-csv-file').addEventListener('change', handleCSVImport);
    document.getElementById('add-client-btn').addEventListener('click', () => openModal());
    document.getElementById('client-modal-save').addEventListener('click', saveClient);
    document.getElementById('client-modal-close').addEventListener('click', closeModal);
    document.getElementById('client-modal-cancel').addEventListener('click', closeModal);
    document.getElementById('client-detail-close').addEventListener('click', () => {
      document.getElementById('client-detail-overlay').classList.add('hidden');
    });
    document.getElementById('filter-status').addEventListener('change', () => render(
      document.getElementById('filter-status').value,
      document.getElementById('filter-priority').value,
      document.getElementById('global-search').value
    ));
    document.getElementById('filter-priority').addEventListener('change', () => render(
      document.getElementById('filter-status').value,
      document.getElementById('filter-priority').value,
      document.getElementById('global-search').value
    ));
  }

  return { render, init, openModal };
})();
