/**
 * SmartCRM — Documents Module (documents.js)
 */

const DocumentsModule = (() => {

  const DOC_ICONS = { identity:'🪪', contract:'📜', financial:'💰', legal:'⚖️', other:'📄' };
  const STATUS_BADGES = {
    pending:  '<span class="badge badge-yellow">Pending</span>',
    uploaded: '<span class="badge badge-blue">Uploaded</span>',
    verified: '<span class="badge badge-green">Verified</span>',
  };

  function render(clientFilter = '') {
    const grid    = document.getElementById('documents-grid');
    let docs      = DB.documents.all();
    if (clientFilter) docs = docs.filter(d => d.clientId === clientFilter);

    // Group by client
    const clients = DB.clients.all();
    const grouped = {};
    docs.forEach(d => {
      if (!grouped[d.clientId]) grouped[d.clientId] = [];
      grouped[d.clientId].push(d);
    });

    if (Object.keys(grouped).length === 0) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">📁</div><p>No documents found</p></div>`;
      return;
    }

    grid.innerHTML = Object.entries(grouped).map(([clientId, clientDocs]) => {
      const client    = DB.clients.get(clientId);
      const clientName = client ? client.name : 'Unknown Client';
      const missing   = clientDocs.filter(d => d.status === 'pending').length;

      return `
        <div class="doc-client-group">
          <div class="doc-client-group-header">
            <span>👤 ${clientName}</span>
            ${missing > 0 ? `<span class="badge badge-red">${missing} missing</span>` : '<span class="badge badge-green">Complete</span>'}
          </div>
          <div class="doc-grid">
            ${clientDocs.map(d => `
              <div class="doc-card">
                <div class="doc-icon">${DOC_ICONS[d.type] || '📄'}</div>
                <div class="doc-name">${d.name}</div>
                <div class="doc-type">${d.type}</div>
                <div class="doc-status">${STATUS_BADGES[d.status] || d.status}</div>
                <div class="doc-actions">
                  ${d.status === 'pending' ? `<button class="btn btn-sm btn-success" data-action="upload" data-id="${d.id}">Upload</button>` : ''}
                  ${d.status === 'uploaded' ? `<button class="btn btn-sm btn-primary" data-action="verify" data-id="${d.id}">Verify</button>` : ''}
                  <button class="btn-icon" data-action="delete-doc" data-id="${d.id}" style="color:var(--red)">🗑️</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-action="upload"]').forEach(btn => {
      btn.addEventListener('click', () => uploadDoc(btn.dataset.id));
    });
    grid.querySelectorAll('[data-action="verify"]').forEach(btn => {
      btn.addEventListener('click', () => verifyDoc(btn.dataset.id));
    });
    grid.querySelectorAll('[data-action="delete-doc"]').forEach(btn => {
      btn.addEventListener('click', () => deleteDoc(btn.dataset.id));
    });
  }

  function uploadDoc(id) {
    const doc = DB.documents.get(id);
    if (!doc) return;
    DB.documents.update(id, { status: 'uploaded' });
    DB.addTimelineEvent(doc.clientId, 'document', `Document uploaded: ${doc.name}`, '📄');
    App.showToast(`${doc.name} marked as uploaded`, 'success');
    WorkflowRunner.onDocumentUploaded({ ...doc, status: 'uploaded' });
    render(document.getElementById('doc-client-filter').value);
    NotificationsModule.updateBadges();
  }

  function verifyDoc(id) {
    const doc = DB.documents.get(id);
    if (!doc) return;
    DB.documents.update(id, { status: 'verified' });
    DB.addTimelineEvent(doc.clientId, 'document', `Document verified: ${doc.name}`, '✅');
    App.showToast(`${doc.name} verified`, 'success');
    WorkflowRunner.onDocumentUploaded({ ...doc, status: 'verified' });
    render(document.getElementById('doc-client-filter').value);
    NotificationsModule.updateBadges();
  }

  function deleteDoc(id) {
    const doc = DB.documents.get(id);
    if (!doc || !confirm(`Delete document "${doc.name}"?`)) return;
    DB.documents.delete(id);
    App.showToast('Document deleted', 'info');
    render(document.getElementById('doc-client-filter').value);
  }

  function openModal(clientId = '') {
    const overlay = document.getElementById('doc-modal-overlay');
    const clientSel = document.getElementById('doc-client-id');
    document.getElementById('doc-form').reset();
    document.getElementById('doc-id').value = '';
    populateClientSelect(clientSel, clientId);
    overlay.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('doc-modal-overlay').classList.add('hidden');
  }

  function saveDoc() {
    const clientId = document.getElementById('doc-client-id').value;
    const name     = document.getElementById('doc-name').value.trim();
    if (!clientId || !name) { App.showToast('Client and document name are required', 'error'); return; }

    const doc = DB.documents.create({
      clientId,
      name,
      type:   document.getElementById('doc-type').value,
      status: document.getElementById('doc-status').value,
    });
    DB.addTimelineEvent(clientId, 'document', `Document added: ${name}`, '📄');
    App.showToast(`${name} added`, 'success');
    if (doc.status === 'uploaded' || doc.status === 'verified') {
      WorkflowRunner.onDocumentUploaded(doc);
    }
    closeModal();
    render(document.getElementById('doc-client-filter').value);
    NotificationsModule.updateBadges();
  }

  function populateClientSelect(sel, selectedId = '') {
    const clients = DB.clients.all();
    sel.innerHTML = clients.map(c =>
      `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${c.name}</option>`
    ).join('');
  }

  function populateClientFilter() {
    const filter  = document.getElementById('doc-client-filter');
    const clients = DB.clients.all();
    filter.innerHTML = `<option value="">All Clients</option>` +
      clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  }

  function init() {
    document.getElementById('add-doc-btn').addEventListener('click', () => openModal());
    document.getElementById('doc-modal-save').addEventListener('click', saveDoc);
    document.getElementById('doc-modal-close').addEventListener('click', closeModal);
    document.getElementById('doc-modal-cancel').addEventListener('click', closeModal);
    document.getElementById('doc-client-filter').addEventListener('change', e => render(e.target.value));
    populateClientFilter();
  }

  return { render, init, openModal };
})();
