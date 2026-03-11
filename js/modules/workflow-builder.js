/**
 * SmartCRM — Workflow Builder UI (workflow-builder.js)
 */

const WorkflowBuilder = (() => {

  let selectedWfId = null;

  function render() {
    renderWorkflowList();
    renderLog();
  }

  function renderWorkflowList() {
    const list      = document.getElementById('workflow-list');
    const workflows = DB.workflows.all();
    updateBadge(workflows.filter(w => w.enabled).length);

    if (workflows.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">⚙️</div><p>No workflows yet</p></div>`;
      return;
    }

    list.innerHTML = workflows.map(wf => `
      <div class="workflow-rule-card ${selectedWfId === wf.id ? 'selected' : ''}" data-id="${wf.id}">
        <div class="wf-card-header">
          <div>
            <div class="wf-card-name">${wf.name}</div>
            <div class="wf-card-desc">${wf.description || ''}</div>
          </div>
          <div class="wf-card-actions">
            <label class="toggle-wrap" title="${wf.enabled ? 'Enabled' : 'Disabled'}">
              <input type="checkbox" class="toggle" data-wf-id="${wf.id}" ${wf.enabled ? 'checked' : ''}/>
            </label>
            <button class="btn-icon" data-action="edit-wf" data-id="${wf.id}" title="Edit">✏️</button>
            <button class="btn-icon" data-action="delete-wf" data-id="${wf.id}" title="Delete" style="color:var(--red)">🗑️</button>
          </div>
        </div>
        <div class="wf-card-flow">
          <span class="wf-chip trigger">${WorkflowEngine.getTriggerLabel(wf.trigger)}</span>
          <span class="wf-chip arrow">→</span>
          <span class="wf-chip condition">${WorkflowEngine.getConditionLabel(wf.condition)}</span>
          <span class="wf-chip arrow">→</span>
          <span class="wf-chip action">${WorkflowEngine.getActionLabel(wf.action)}</span>
        </div>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-top:6px">
          Runs: ${wf.runCount || 0} · ${wf.enabled ? '<span style="color:var(--green)">● Active</span>' : '<span style="color:var(--text-muted)">○ Inactive</span>'}
        </div>
      </div>
    `).join('');

    // Toggle enabled/disabled
    list.querySelectorAll('.toggle').forEach(toggle => {
      toggle.addEventListener('change', e => {
        e.stopPropagation();
        const id = toggle.dataset.wfId;
        DB.workflows.update(id, { enabled: toggle.checked });
        const wf = DB.workflows.get(id);
        App.showToast(`Workflow "${wf.name}" ${toggle.checked ? 'enabled' : 'disabled'}`, toggle.checked ? 'success' : 'info');
        renderWorkflowList();
      });
    });

    list.querySelectorAll('[data-action="edit-wf"]').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); openModal(btn.dataset.id); });
    });
    list.querySelectorAll('[data-action="delete-wf"]').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); deleteWorkflow(btn.dataset.id); });
    });
  }

  function renderLog() {
    const logList = document.getElementById('workflow-log-list');
    const logs    = DB.workflowLogs.all()
      .sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 30);

    if (logs.length === 0) {
      logList.innerHTML = `<div class="empty-state" style="padding:16px"><p>No executions yet</p></div>`;
      return;
    }

    logList.innerHTML = logs.map(log => `
      <div class="wf-log-item">
        <div class="wf-log-icon">${log.result === 'success' ? '✅' : '⏭️'}</div>
        <div class="wf-log-text">
          <div class="wf-log-name">${log.workflowName}</div>
          <div class="wf-log-result">${log.clientName || ''} — ${log.message}</div>
          <div class="wf-log-time">${new Date(log.timestamp).toLocaleString()}</div>
        </div>
        <span class="badge ${log.result === 'success' ? 'badge-green' : 'badge-muted'}" style="font-size:0.6rem">${log.result}</span>
      </div>
    `).join('');
  }

  function updateBadge(count) {
    const badge = document.getElementById('badge-workflows');
    if (badge) { badge.textContent = count > 0 ? count : ''; badge.style.display = count > 0 ? '' : 'none'; }
  }

  function openModal(id = null) {
    const overlay = document.getElementById('wf-modal-overlay');
    const title   = document.getElementById('wf-modal-title');
    const form    = document.getElementById('wf-form');
    form.reset();
    document.getElementById('wf-id').value = '';

    if (id) {
      const wf = DB.workflows.get(id);
      if (!wf) return;
      title.textContent = 'Edit Workflow';
      document.getElementById('wf-id').value              = wf.id;
      document.getElementById('wf-name').value            = wf.name;
      document.getElementById('wf-description').value     = wf.description || '';
      document.getElementById('wf-trigger').value         = wf.trigger;
      document.getElementById('wf-condition').value       = wf.condition || 'always';
      document.getElementById('wf-condition-value').value = wf.conditionValue || '';
      document.getElementById('wf-action').value          = wf.action;
      document.getElementById('wf-action-delay').value   = wf.actionDelay || 0;
      document.getElementById('wf-action-value').value   = wf.actionValue || '';
    } else {
      title.textContent = 'New Workflow';
    }

    updatePreview();
    overlay.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('wf-modal-overlay').classList.add('hidden');
  }

  function saveWorkflow() {
    const id   = document.getElementById('wf-id').value;
    const name = document.getElementById('wf-name').value.trim();
    const trigger = document.getElementById('wf-trigger').value;
    const action  = document.getElementById('wf-action').value;

    if (!name)    { App.showToast('Workflow name is required', 'error'); return; }
    if (!trigger) { App.showToast('Please select a trigger', 'error'); return; }
    if (!action)  { App.showToast('Please select an action', 'error'); return; }

    const data = {
      name,
      description:    document.getElementById('wf-description').value.trim(),
      trigger,
      condition:      document.getElementById('wf-condition').value || 'always',
      conditionValue: document.getElementById('wf-condition-value').value.trim(),
      action,
      actionDelay:    parseInt(document.getElementById('wf-action-delay').value) || 0,
      actionValue:    document.getElementById('wf-action-value').value.trim(),
      enabled:        true,
    };

    if (id) {
      DB.workflows.update(id, data);
      App.showToast(`Workflow "${name}" updated`, 'success');
    } else {
      DB.workflows.create({ ...data, runCount: 0 });
      App.showToast(`Workflow "${name}" created`, 'success');
    }

    closeModal();
    render();
  }

  function deleteWorkflow(id) {
    const wf = DB.workflows.get(id);
    if (!wf || !confirm(`Delete workflow "${wf.name}"?`)) return;
    DB.workflows.delete(id);
    if (selectedWfId === id) selectedWfId = null;
    App.showToast(`Workflow "${wf.name}" deleted`, 'info');
    render();
  }

  function updatePreview() {
    const trigger    = document.getElementById('wf-trigger').value;
    const condition  = document.getElementById('wf-condition').value;
    const action     = document.getElementById('wf-action').value;
    const delay      = document.getElementById('wf-action-delay').value;
    const val        = document.getElementById('wf-action-value').value;
    document.getElementById('wf-preview-text').innerHTML =
      WorkflowEngine.buildPreviewText(trigger, condition, action, delay, val);
  }

  function init() {
    // Workflow list page buttons
    document.getElementById('new-workflow-btn').addEventListener('click', () => openModal());
    document.getElementById('new-workflow-btn2').addEventListener('click', () => openModal());

    // Modal
    document.getElementById('wf-modal-save').addEventListener('click', saveWorkflow);
    document.getElementById('wf-modal-close').addEventListener('click', closeModal);
    document.getElementById('wf-modal-cancel').addEventListener('click', closeModal);

    // Live preview on form change
    ['wf-trigger','wf-condition','wf-action','wf-action-delay','wf-action-value'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', updatePreview);
      if (el) el.addEventListener('input', updatePreview);
    });
  }

  return { render, init, openModal, renderLog };
})();
