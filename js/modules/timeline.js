/**
 * SmartCRM — Timeline Module (timeline.js)
 */

const TimelineModule = (() => {

  const TYPE_ICONS = {
    client_created: '👤', document: '📄', followup: '🔔',
    status_change: '🔄', workflow: '⚙️', note: '📝', update: '✏️', default: '📌'
  };
  const TYPE_COLORS = {
    client_created: '#6c63ff', document: '#3b82f6', followup: '#f59e0b',
    status_change: '#22c55e', workflow: '#a855f7', note: '#00d4aa', update: '#6c63ff'
  };

  function render(clientFilter = '') {
    populateClientFilter();
    const content = document.getElementById('timeline-content');
    let events = DB.timeline.all();
    if (clientFilter) events = events.filter(e => e.clientId === clientFilter);
    events.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (events.length === 0) {
      content.innerHTML = `<div class="card"><div class="empty-state"><div class="empty-icon">📅</div><p>No timeline events yet</p></div></div>`;
      return;
    }

    content.innerHTML = `<div class="card"><div class="timeline-list">
      ${events.map(ev => {
        const client = DB.clients.get(ev.clientId);
        const clientName = client ? client.name : 'Unknown';
        const color = TYPE_COLORS[ev.type] || '#6c63ff';
        return `
          <div class="timeline-item">
            <div class="timeline-dot" style="border-color:${color};color:${color}">${ev.icon || TYPE_ICONS[ev.type] || '📌'}</div>
            <div class="timeline-content">
              <div class="timeline-title">${ev.description}</div>
              <div class="timeline-meta">
                <span style="color:var(--accent-light);font-weight:600">${clientName}</span>
                · ${new Date(ev.timestamp).toLocaleString()}
              </div>
            </div>
          </div>`;
      }).join('')}
    </div></div>`;
  }

  function populateClientFilter() {
    const filter  = document.getElementById('timeline-client-filter');
    const current = filter.value;
    const clients = DB.clients.all();
    filter.innerHTML = `<option value="">All Clients</option>` +
      clients.map(c => `<option value="${c.id}" ${c.id === current ? 'selected' : ''}>${c.name}</option>`).join('');
  }

  function init() {
    document.getElementById('timeline-client-filter').addEventListener('change', e => render(e.target.value));
  }

  return { render, init };
})();
