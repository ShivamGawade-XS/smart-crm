/**
 * SmartCRM — Settings & Data Management Module (settings.js)
 */

const SettingsModule = (() => {

  function render() {
    const content = document.getElementById('settings-content');
    if (!content) return;

    const isLight = document.body.classList.contains('light-mode');
    const clientCount = DB.clients.all().length;
    const docCount = DB.documents.all().length;
    const fuCount = DB.followups.all().length;
    const wfCount = DB.workflows.all().length;
    const notifCount = DB.notifications.all().length;
    const tlCount = DB.timeline.all().length;
    const logCount = DB.workflowLogs.all().length;
    const totalRecords = clientCount + docCount + fuCount + wfCount + notifCount + tlCount + logCount;

    content.innerHTML = `
      <div class="settings-grid">

        <!-- Appearance -->
        <div class="settings-card">
          <div class="settings-card-header">
            <span class="settings-card-icon">🎨</span>
            <h3>Appearance</h3>
          </div>
          <div class="settings-card-body">
            <div class="setting-row">
              <div>
                <div class="setting-label">Theme</div>
                <div class="setting-desc">Switch between dark and light mode</div>
              </div>
              <label class="toggle-wrap">
                <input type="checkbox" class="toggle" id="theme-toggle" ${isLight ? 'checked' : ''}/>
                <span style="font-size:0.75rem;color:var(--text-secondary)">${isLight ? '☀️ Light' : '🌙 Dark'}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Data Overview -->
        <div class="settings-card">
          <div class="settings-card-header">
            <span class="settings-card-icon">📊</span>
            <h3>Data Overview</h3>
          </div>
          <div class="settings-card-body">
            <div class="data-stats-mini">
              <div class="data-stat"><span class="data-stat-val">${clientCount}</span><span class="data-stat-label">Clients</span></div>
              <div class="data-stat"><span class="data-stat-val">${docCount}</span><span class="data-stat-label">Documents</span></div>
              <div class="data-stat"><span class="data-stat-val">${fuCount}</span><span class="data-stat-label">Follow-ups</span></div>
              <div class="data-stat"><span class="data-stat-val">${wfCount}</span><span class="data-stat-label">Workflows</span></div>
              <div class="data-stat"><span class="data-stat-val">${tlCount}</span><span class="data-stat-label">Events</span></div>
              <div class="data-stat"><span class="data-stat-val">${notifCount}</span><span class="data-stat-label">Notifications</span></div>
            </div>
            <div style="text-align:center;margin-top:12px;font-size:0.78rem;color:var(--text-muted)">Total: ${totalRecords} records stored in browser</div>
          </div>
        </div>

        <!-- Export -->
        <div class="settings-card">
          <div class="settings-card-header">
            <span class="settings-card-icon">📤</span>
            <h3>Export Data</h3>
          </div>
          <div class="settings-card-body">
            <div class="setting-row">
              <div>
                <div class="setting-label">Export Clients as CSV</div>
                <div class="setting-desc">Download all client records as a spreadsheet</div>
              </div>
              <button class="btn btn-ghost btn-sm" id="export-csv-btn">📥 CSV</button>
            </div>
            <div class="setting-row">
              <div>
                <div class="setting-label">Export All Data as JSON</div>
                <div class="setting-desc">Full CRM data export for backup or migration</div>
              </div>
              <button class="btn btn-ghost btn-sm" id="export-json-btn">📦 JSON</button>
            </div>
          </div>
        </div>

        <!-- Backup & Restore -->
        <div class="settings-card">
          <div class="settings-card-header">
            <span class="settings-card-icon">💾</span>
            <h3>Backup & Restore</h3>
          </div>
          <div class="settings-card-body">
            <div class="setting-row">
              <div>
                <div class="setting-label">Download Full Backup</div>
                <div class="setting-desc">Save entire CRM state as a backup file</div>
              </div>
              <button class="btn btn-primary btn-sm" id="backup-btn">⬇️ Backup</button>
            </div>
            <div class="setting-row">
              <div>
                <div class="setting-label">Restore from Backup</div>
                <div class="setting-desc">Upload a previously saved backup file</div>
              </div>
              <input type="file" id="restore-file" accept=".json" style="display:none" />
              <button class="btn btn-ghost btn-sm" id="restore-btn">⬆️ Restore</button>
            </div>
          </div>
        </div>

        <!-- Danger Zone -->
        <div class="settings-card danger">
          <div class="settings-card-header">
            <span class="settings-card-icon">⚠️</span>
            <h3>Danger Zone</h3>
          </div>
          <div class="settings-card-body">
            <div class="setting-row">
              <div>
                <div class="setting-label">Reset to Demo Data</div>
                <div class="setting-desc">Clear all data and reload demo dataset</div>
              </div>
              <button class="btn btn-danger btn-sm" id="reset-data-btn">🔄 Reset</button>
            </div>
            <div class="setting-row">
              <div>
                <div class="setting-label">Clear All Data</div>
                <div class="setting-desc">Permanently delete everything from the CRM</div>
              </div>
              <button class="btn btn-danger btn-sm" id="clear-all-btn">🗑️ Clear</button>
            </div>
          </div>
        </div>

        <!-- Keyboard Shortcuts -->
        <div class="settings-card">
          <div class="settings-card-header">
            <span class="settings-card-icon">⌨️</span>
            <h3>Keyboard Shortcuts</h3>
          </div>
          <div class="settings-card-body">
            <div class="shortcut-list">
              <div class="shortcut-row"><kbd>?</kbd><span>Show shortcuts overlay</span></div>
              <div class="shortcut-row"><kbd>Ctrl+K</kbd><span>Open AI Assistant</span></div>
              <div class="shortcut-row"><kbd>G then D</kbd><span>Go to Dashboard</span></div>
              <div class="shortcut-row"><kbd>G then C</kbd><span>Go to Clients</span></div>
              <div class="shortcut-row"><kbd>G then W</kbd><span>Go to Workflows</span></div>
              <div class="shortcut-row"><kbd>G then S</kbd><span>Go to Settings</span></div>
              <div class="shortcut-row"><kbd>N</kbd><span>New Client</span></div>
              <div class="shortcut-row"><kbd>Esc</kbd><span>Close modals/panels</span></div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    document.getElementById('theme-toggle').addEventListener('change', toggleTheme);
    document.getElementById('export-csv-btn').addEventListener('click', exportCSV);
    document.getElementById('export-json-btn').addEventListener('click', exportJSON);
    document.getElementById('backup-btn').addEventListener('click', downloadBackup);
    document.getElementById('restore-btn').addEventListener('click', () => document.getElementById('restore-file').click());
    document.getElementById('restore-file').addEventListener('change', restoreBackup);
    document.getElementById('reset-data-btn').addEventListener('click', resetData);
    document.getElementById('clear-all-btn').addEventListener('click', clearAll);
  }

  function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('crm_theme', isLight ? 'light' : 'dark');
    App.showToast(`Switched to ${isLight ? 'light' : 'dark'} mode`, 'info');
    render();
  }

  function applyStoredTheme() {
    if (localStorage.getItem('crm_theme') === 'light') {
      document.body.classList.add('light-mode');
    }
  }

  function exportCSV() {
    const clients = DB.clients.all();
    if (clients.length === 0) { App.showToast('No clients to export', 'warning'); return; }

    const headers = ['Name', 'Email', 'Phone', 'Company', 'Status', 'Priority', 'Notes', 'Created'];
    const rows = clients.map(c => [
      `"${c.name}"`, `"${c.email || ''}"`, `"${c.phone || ''}"`, `"${c.company || ''}"`,
      c.status, c.priority, `"${(c.notes || '').replace(/"/g, '""')}"`, c.createdAt
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadFile(csv, 'smartcrm-clients.csv', 'text/csv');
    App.showToast(`Exported ${clients.length} clients as CSV`, 'success');
  }

  function exportJSON() {
    const data = gatherAllData();
    downloadFile(JSON.stringify(data, null, 2), 'smartcrm-data.json', 'application/json');
    App.showToast('Full CRM data exported as JSON', 'success');
  }

  function downloadBackup() {
    const data = gatherAllData();
    data._backup = { version: '1.0', timestamp: new Date().toISOString(), type: 'full-backup' };
    downloadFile(JSON.stringify(data, null, 2), `smartcrm-backup-${Date.now()}.json`, 'application/json');
    App.showToast('Backup downloaded successfully', 'success');
  }

  function restoreBackup(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!confirm('Restoring a backup will REPLACE all current data. Continue?')) { e.target.value = ''; return; }

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.clients) localStorage.setItem('crm_clients', JSON.stringify(data.clients));
        if (data.documents) localStorage.setItem('crm_documents', JSON.stringify(data.documents));
        if (data.followups) localStorage.setItem('crm_followups', JSON.stringify(data.followups));
        if (data.timeline) localStorage.setItem('crm_timeline', JSON.stringify(data.timeline));
        if (data.notifications) localStorage.setItem('crm_notifications', JSON.stringify(data.notifications));
        if (data.workflows) localStorage.setItem('crm_workflows', JSON.stringify(data.workflows));
        if (data.workflowLogs) localStorage.setItem('crm_workflow_logs', JSON.stringify(data.workflowLogs));
        App.showToast('Backup restored! Reloading...', 'success');
        setTimeout(() => window.location.reload(), 1000);
      } catch (err) {
        App.showToast('Invalid backup file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function resetData() {
    if (!confirm('Reset ALL data to demo defaults? This cannot be undone.')) return;
    clearStorageKeys();
    localStorage.removeItem('crm_seeded');
    App.showToast('Data reset! Reloading...', 'success');
    setTimeout(() => window.location.reload(), 1000);
  }

  function clearAll() {
    if (!confirm('DELETE ALL CRM DATA permanently? This cannot be undone.')) return;
    clearStorageKeys();
    App.showToast('All data cleared! Reloading...', 'info');
    setTimeout(() => window.location.reload(), 1000);
  }

  function clearStorageKeys() {
    ['crm_clients','crm_documents','crm_followups','crm_timeline','crm_notifications','crm_workflows','crm_workflow_logs'].forEach(k => localStorage.removeItem(k));
  }

  function gatherAllData() {
    return {
      clients: DB.clients.all(),
      documents: DB.documents.all(),
      followups: DB.followups.all(),
      timeline: DB.timeline.all(),
      notifications: DB.notifications.all(),
      workflows: DB.workflows.all(),
      workflowLogs: DB.workflowLogs.all(),
    };
  }

  function downloadFile(content, filename, contentType) {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return { render, applyStoredTheme, toggleTheme };
})();
