/**
 * SmartCRM — Follow-ups Module (followups.js)
 */

const FollowupsModule = (() => {

  function render(statusFilter = '') {
    const list = document.getElementById('followups-list');
    DB.markFollowupStatuses(); // update overdue statuses

    let fus = DB.followups.all().sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
    if (statusFilter) fus = fus.filter(f => f.status === statusFilter);

    updateBadge();

    if (fus.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔔</div><p>No follow-ups found</p></div>`;
      return;
    }

    list.innerHTML = fus.map(f => {
      const client   = DB.clients.get(f.clientId);
      const clientName = client ? client.name : 'Unknown Client';
      const statusBadge = f.status === 'done'
        ? '<span class="badge badge-green">Done</span>'
        : f.status === 'overdue'
        ? '<span class="badge badge-red">Overdue</span>'
        : '<span class="badge badge-yellow">Pending</span>';
      const sourceTag = f.source === 'workflow'
        ? '<span class="badge badge-purple" style="font-size:0.6rem">⚙️ Auto</span>'
        : '';

      return `
        <div class="fu-item" data-id="${f.id}">
          <div style="flex-shrink:0;font-size:1.2rem">${f.status === 'done' ? '✅' : f.status === 'overdue' ? '⏰' : '🔔'}</div>
          <div class="fu-meta">
            <div class="fu-client">${clientName} ${sourceTag}</div>
            <div class="fu-note">${f.note || 'No note'}</div>
            <div class="fu-due">Due: <strong>${f.dueDate}</strong> · Priority: ${f.priority || 'normal'}</div>
          </div>
          ${statusBadge}
          <div class="fu-actions">
            ${f.status !== 'done' ? `<button class="btn btn-sm btn-success" data-action="done" data-id="${f.id}">✓ Done</button>` : ''}
            <button class="btn-icon" data-action="delete-fu" data-id="${f.id}" style="color:var(--red)">🗑️</button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-action="done"]').forEach(btn => {
      btn.addEventListener('click', () => markDone(btn.dataset.id));
    });
    list.querySelectorAll('[data-action="delete-fu"]').forEach(btn => {
      btn.addEventListener('click', () => deleteFu(btn.dataset.id));
    });
  }

  function updateBadge() {
    const overdue = DB.getOverdueFollowups().length +
                    DB.followups.find(f => f.status === 'pending').length;
    const badge = document.getElementById('badge-followups');
    if (badge) { badge.textContent = overdue > 0 ? overdue : ''; badge.style.display = overdue > 0 ? '' : 'none'; }
  }

  function markDone(id) {
    const fu = DB.followups.get(id);
    if (!fu) return;
    DB.followups.update(id, { status: 'done' });
    DB.addTimelineEvent(fu.clientId, 'followup', `Follow-up completed: ${fu.note || ''}`, '✅');
    App.showToast('Follow-up marked as done', 'success');
    WorkflowRunner.onFollowupCompleted(fu);
    render(document.getElementById('fu-status-filter').value);
    NotificationsModule.updateBadges();
  }

  function deleteFu(id) {
    if (!confirm('Delete this follow-up?')) return;
    DB.followups.delete(id);
    App.showToast('Follow-up deleted', 'info');
    render(document.getElementById('fu-status-filter').value);
    updateBadge();
  }

  function openModal(clientId = '') {
    const overlay = document.getElementById('fu-modal-overlay');
    document.getElementById('fu-form').reset();
    document.getElementById('fu-id').value = '';
    populateClientSelect(document.getElementById('fu-client-id'), clientId);

    // Default due date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('fu-due-date').value = tomorrow.toISOString().split('T')[0];
    overlay.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('fu-modal-overlay').classList.add('hidden');
  }

  function saveFu() {
    const clientId = document.getElementById('fu-client-id').value;
    const dueDate  = document.getElementById('fu-due-date').value;
    if (!clientId || !dueDate) { App.showToast('Client and due date are required', 'error'); return; }

    DB.followups.create({
      clientId,
      dueDate,
      note:     document.getElementById('fu-note').value.trim(),
      priority: document.getElementById('fu-priority').value,
      status:   'pending',
      source:   'manual',
    });

    const client = DB.clients.get(clientId);
    DB.addTimelineEvent(clientId, 'followup', `Follow-up scheduled for ${dueDate}`, '🔔');
    App.showToast(`Follow-up created for ${client ? client.name : ''}`, 'success');
    closeModal();
    render(document.getElementById('fu-status-filter').value);
    updateBadge();
  }

  function populateClientSelect(sel, selectedId = '') {
    const clients = DB.clients.all();
    sel.innerHTML = clients.map(c =>
      `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${c.name}</option>`
    ).join('');
  }

  function init() {
    document.getElementById('add-followup-btn').addEventListener('click', () => openModal());
    document.getElementById('fu-modal-save').addEventListener('click', saveFu);
    document.getElementById('fu-modal-close').addEventListener('click', closeModal);
    document.getElementById('fu-modal-cancel').addEventListener('click', closeModal);
    document.getElementById('fu-status-filter').addEventListener('change', e => render(e.target.value));
  }

  return { render, init, openModal };
})();
