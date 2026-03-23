/**
 * SmartCRM — Kanban Board Module (kanban.js)
 * Drag-and-drop pipeline view for clients.
 */

const KanbanModule = (() => {

  const COLUMNS = [
    { status: 'active',    label: 'Active',    color: 'var(--green)',      icon: '🟢' },
    { status: 'pending',   label: 'Pending',   color: 'var(--yellow)',     icon: '🟡' },
    { status: 'completed', label: 'Completed', color: 'var(--blue)',       icon: '🔵' },
    { status: 'inactive',  label: 'Inactive',  color: 'var(--text-muted)', icon: '⚪' },
  ];

  function getHealthColor(score) {
    if (score >= 75) return '#22c55e';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  }

  function render() {
    const container = document.getElementById('kanban-container');
    if (!container) return;

    const clients = DB.clients.all();

    container.innerHTML = `
      <div class="kanban-board">
        ${COLUMNS.map(col => {
          const colClients = clients.filter(c => c.status === col.status);
          return `
            <div class="kanban-column" data-status="${col.status}">
              <div class="kanban-column-header">
                <span class="kanban-col-icon">${col.icon}</span>
                <span class="kanban-col-title">${col.label}</span>
                <span class="kanban-col-count">${colClients.length}</span>
              </div>
              <div class="kanban-cards" data-status="${col.status}"
                   ondragover="event.preventDefault(); this.classList.add('drag-over')"
                   ondragleave="this.classList.remove('drag-over')"
                   ondrop="KanbanModule.handleDrop(event, '${col.status}')">
                ${colClients.map(c => renderCard(c)).join('')}
                ${colClients.length === 0 ? '<div class="kanban-empty">Drop clients here</div>' : ''}
              </div>
            </div>`;
        }).join('')}
      </div>`;

    // Attach drag start
    container.querySelectorAll('.kanban-card').forEach(card => {
      card.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', card.dataset.id);
        card.classList.add('dragging');
        setTimeout(() => card.style.opacity = '0.5', 0);
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        card.style.opacity = '1';
        document.querySelectorAll('.kanban-cards').forEach(z => z.classList.remove('drag-over'));
      });
      card.addEventListener('click', () => {
        // Open client detail on click
        if (typeof ClientsModule !== 'undefined') {
          ClientsModule.openModal(card.dataset.id);
        }
      });
    });
  }

  function renderCard(client) {
    const score = DB.computeHealthScore(client.id);
    const docs = DB.getClientDocuments(client.id);
    const missing = docs.filter(d => d.status === 'pending').length;
    const hColor = getHealthColor(score);

    return `
      <div class="kanban-card" draggable="true" data-id="${client.id}">
        <div class="kanban-card-top">
          <div class="kanban-card-avatar">${client.name.charAt(0)}</div>
          <div class="kanban-card-info">
            <div class="kanban-card-name">${client.name}</div>
            <div class="kanban-card-company">${client.company || client.email || '—'}</div>
          </div>
        </div>
        <div class="kanban-card-meta">
          <div class="kanban-card-health">
            <div class="health-bar-track" style="height:4px;flex:1">
              <div class="health-bar-fill" style="width:${score}%;background:${hColor}"></div>
            </div>
            <span style="font-size:0.68rem;font-weight:700;color:${hColor}">${score}</span>
          </div>
          <div class="kanban-card-badges">
            ${client.priority === 'high' ? '<span class="badge badge-red" style="font-size:0.6rem">High</span>' : ''}
            <span class="badge ${missing > 0 ? 'badge-yellow' : 'badge-green'}" style="font-size:0.6rem">📄 ${docs.length - missing}/${docs.length}</span>
          </div>
        </div>
      </div>`;
  }

  function handleDrop(e, newStatus) {
    e.preventDefault();
    const cards = e.currentTarget;
    cards.classList.remove('drag-over');

    const clientId = e.dataTransfer.getData('text/plain');
    if (!clientId) return;

    const client = DB.clients.get(clientId);
    if (!client || client.status === newStatus) return;

    const oldStatus = client.status;
    DB.clients.update(clientId, { status: newStatus, lastInteraction: DB.now() });
    DB.addTimelineEvent(clientId, 'status_change', `Status changed: ${oldStatus} → ${newStatus}`, '🔄');
    App.showToast(`${client.name} moved to ${newStatus}`, 'success');

    // Fire celebration if moved to completed
    if (newStatus === 'completed') {
      triggerCelebration();
    }

    // Re-render
    render();
    NotificationsModule.updateBadges();
  }

  function triggerCelebration() {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    const colors = ['#6c63ff', '#00d4aa', '#f59e0b', '#ef4444', '#3b82f6', '#a855f7'];
    for (let i = 0; i < 50; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = Math.random() * 0.5 + 's';
      piece.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
      container.appendChild(piece);
    }
    document.body.appendChild(container);
    setTimeout(() => container.remove(), 3000);
    App.showToast('🎉 Client completed! All milestones achieved!', 'success');
  }

  return { render, handleDrop, triggerCelebration };
})();
