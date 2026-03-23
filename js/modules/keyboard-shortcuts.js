/**
 * SmartCRM — Keyboard Shortcuts Manager (keyboard-shortcuts.js)
 */

const KeyboardShortcuts = (() => {

  let waitingForSecondKey = false;
  let firstKey = null;
  let timeout = null;

  const NAV_MAP = {
    d: 'dashboard',
    c: 'clients',
    f: 'followups',
    w: 'workflows',
    s: 'settings',
    t: 'timeline',
    i: 'insights',
    n: 'notifications',
    o: 'documents',
  };

  const SHORTCUTS = [
    { keys: '?', desc: 'Show this shortcuts panel' },
    { keys: 'Ctrl+K', desc: 'Open AI Assistant' },
    { keys: 'G → D', desc: 'Go to Dashboard' },
    { keys: 'G → C', desc: 'Go to Clients' },
    { keys: 'G → F', desc: 'Go to Follow-ups' },
    { keys: 'G → W', desc: 'Go to Workflows' },
    { keys: 'G → S', desc: 'Go to Settings' },
    { keys: 'G → T', desc: 'Go to Timeline' },
    { keys: 'G → I', desc: 'Go to Insights' },
    { keys: 'G → O', desc: 'Go to Documents' },
    { keys: 'G → N', desc: 'Go to Notifications' },
    { keys: 'N', desc: 'New Client' },
    { keys: 'Esc', desc: 'Close modals / panels' },
  ];

  function init() {
    document.addEventListener('keydown', handleKeydown);
  }

  function handleKeydown(e) {
    // Don't trigger shortcuts when typing in inputs
    const tag = e.target.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    // Ctrl+K handled by chatbot module
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') return;

    if (e.key === 'Escape') {
      closeOverlay();
      return;
    }

    if (e.key === '?') {
      e.preventDefault();
      toggleOverlay();
      return;
    }

    // Two-key combo: G then letter
    if (waitingForSecondKey && firstKey === 'g') {
      const page = NAV_MAP[e.key.toLowerCase()];
      if (page) {
        e.preventDefault();
        App.navigate(page);
      }
      waitingForSecondKey = false;
      firstKey = null;
      clearTimeout(timeout);
      return;
    }

    if (e.key.toLowerCase() === 'g') {
      waitingForSecondKey = true;
      firstKey = 'g';
      clearTimeout(timeout);
      timeout = setTimeout(() => { waitingForSecondKey = false; firstKey = null; }, 1000);
      return;
    }

    // N = new client
    if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      ClientsModule.openModal();
      return;
    }
  }

  function toggleOverlay() {
    let overlay = document.getElementById('shortcuts-overlay');
    if (overlay) {
      overlay.remove();
      return;
    }
    overlay = document.createElement('div');
    overlay.id = 'shortcuts-overlay';
    overlay.className = 'shortcuts-overlay';
    overlay.innerHTML = `
      <div class="shortcuts-modal">
        <div class="shortcuts-header">
          <h2>⌨️ Keyboard Shortcuts</h2>
          <button class="modal-close" onclick="document.getElementById('shortcuts-overlay').remove()">✕</button>
        </div>
        <div class="shortcuts-body">
          ${SHORTCUTS.map(s => `
            <div class="shortcut-item">
              <div class="shortcut-keys">${s.keys.split('+').map(k => `<kbd>${k.trim()}</kbd>`).join('+')}</div>
              <div class="shortcut-desc">${s.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  }

  function closeOverlay() {
    const o = document.getElementById('shortcuts-overlay');
    if (o) o.remove();
  }

  return { init, toggleOverlay };
})();
