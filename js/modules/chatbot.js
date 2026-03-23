/**
 * SmartCRM — AI Chatbot Assistant (chatbot.js)
 * Natural language search, querying, and slash-command system.
 */

const ChatbotModule = (() => {

  let widget, launcher, closeBtn, msgContainer, input, sendBtn;
  let autocompleteEl = null;

  // Keyword maps & intent parsing
  const INTENTS = {
    GREETING: ['hi', 'hello', 'hey', 'start', 'help'],
    CLIENT_SEARCH: ['find client', 'search client', 'who is', 'client named', 'show me client'],
    CLIENT_COUNT: ['how many clients', 'total clients', 'count clients'],
    MISSING_DOCS: ['missing docs', 'missing document', 'who needs document', 'pending document'],
    OPEN_FOLLOWUPS: ['overdue', 'followup', 'follow up', 'reminders'],
    ACTIVE_WORKFLOWS: ['workflows running', 'active workflow', 'what workflows'],
    HEALTH_RISK: ['health risk', 'low health', 'critical client', 'needs attention', 'at risk'],
  };

  // Slash commands
  const SLASH_COMMANDS = [
    { cmd: '/help', desc: 'Show all available commands', icon: '❓' },
    { cmd: '/stats', desc: 'Show CRM dashboard stats', icon: '📊' },
    { cmd: '/clients', desc: 'List all clients summary', icon: '👥' },
    { cmd: '/add client', desc: 'Open new client form', icon: '➕' },
    { cmd: '/add followup', desc: 'Open new follow-up form', icon: '🔔' },
    { cmd: '/export', desc: 'Go to data export settings', icon: '📤' },
    { cmd: '/go dashboard', desc: 'Navigate to Dashboard', icon: '📊' },
    { cmd: '/go clients', desc: 'Navigate to Clients', icon: '👥' },
    { cmd: '/go workflows', desc: 'Navigate to Workflows', icon: '⚙️' },
    { cmd: '/go settings', desc: 'Navigate to Settings', icon: '⚙️' },
    { cmd: '/go insights', desc: 'Navigate to Insights', icon: '🧠' },
    { cmd: '/shortcuts', desc: 'Show keyboard shortcuts', icon: '⌨️' },
    { cmd: '/risk', desc: 'Show at-risk clients', icon: '🚨' },
    { cmd: '/missing', desc: 'Show missing documents', icon: '📄' },
  ];

  function init() {
    widget = document.getElementById('ai-agent-overlay');
    launcher = document.getElementById('chatbot-launcher');
    closeBtn = document.getElementById('ai-agent-close');
    msgContainer = document.getElementById('chatbot-messages');
    input = document.getElementById('chatbot-input-field');
    sendBtn = document.getElementById('chatbot-send-btn');

    // Event delegation for button clicks
    document.body.addEventListener('click', (e) => {
      if (e.target.closest('#chatbot-launcher')) toggleWidget();
      if (e.target.closest('#ai-agent-close')) toggleWidget();
      if (e.target === widget) toggleWidget();
      if (e.target.closest('#chatbot-send-btn')) handleSend();
    });

    // Ctrl+K / Cmd+K Shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        toggleWidget();
      }
      if (e.key === 'Escape' && widget.classList.contains('active')) {
        toggleWidget();
      }
    });

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });

    // Slash-command autocomplete
    input.addEventListener('input', () => {
      const val = input.value;
      if (val.startsWith('/')) {
        showAutocomplete(val);
      } else {
        hideAutocomplete();
      }
    });
  }

  function toggleWidget() {
    widget.classList.toggle('active');
    if (widget.classList.contains('active')) {
      setTimeout(() => input.focus(), 100);
    }
    hideAutocomplete();
  }

  function appendMessage(text, sender = 'bot', isHtml = false) {
    const el = document.createElement('div');
    el.className = `chat-message ${sender}`;
    if (isHtml) {
      el.innerHTML = text;
    } else {
      el.textContent = text;
    }
    msgContainer.appendChild(el);
    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function showTypingIndicator() {
    const el = document.createElement('div');
    el.className = 'chat-message bot typing-indicator';
    el.id = 'typing-indicator';
    el.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
    msgContainer.appendChild(el);
    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    hideAutocomplete();

    appendMessage(text, 'user');
    input.value = '';

    showTypingIndicator();

    setTimeout(() => {
      removeTypingIndicator();

      let response;
      if (text.startsWith('/')) {
        response = processSlashCommand(text);
      } else {
        response = processQuery(text.toLowerCase());
      }

      appendMessage(response.text, 'bot', response.isHtml);

      // Show suggestion chips
      if (response.suggestions) {
        const chipsEl = document.createElement('div');
        chipsEl.className = 'chat-suggestions';
        response.suggestions.forEach(s => {
          const chip = document.createElement('button');
          chip.className = 'suggestion-chip';
          chip.textContent = s;
          chip.addEventListener('click', () => {
            input.value = s;
            handleSend();
          });
          chipsEl.appendChild(chip);
        });
        msgContainer.appendChild(chipsEl);
        msgContainer.scrollTop = msgContainer.scrollHeight;
      }
    }, 700);
  }

  /* ---- Slash Command Autocomplete ---- */
  function showAutocomplete(query) {
    const matches = SLASH_COMMANDS.filter(c => c.cmd.startsWith(query.toLowerCase()));
    if (matches.length === 0) { hideAutocomplete(); return; }

    if (!autocompleteEl) {
      autocompleteEl = document.createElement('div');
      autocompleteEl.className = 'slash-autocomplete';
      input.parentElement.appendChild(autocompleteEl);
    }

    autocompleteEl.innerHTML = matches.map(m => `
      <div class="slash-option" data-cmd="${m.cmd}">
        <span class="slash-icon">${m.icon}</span>
        <div>
          <div class="slash-cmd">${m.cmd}</div>
          <div class="slash-desc">${m.desc}</div>
        </div>
      </div>
    `).join('');

    autocompleteEl.style.display = 'block';

    autocompleteEl.querySelectorAll('.slash-option').forEach(opt => {
      opt.addEventListener('click', () => {
        input.value = opt.dataset.cmd;
        hideAutocomplete();
        input.focus();
      });
    });
  }

  function hideAutocomplete() {
    if (autocompleteEl) autocompleteEl.style.display = 'none';
  }

  /* ---- Slash Command Processing ---- */
  function processSlashCommand(text) {
    const cmd = text.toLowerCase().trim();

    if (cmd === '/help') {
      return {
        isHtml: true,
        text: `<strong>⚡ Available Commands:</strong><br><br>${SLASH_COMMANDS.map(c =>
          `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">
            <span>${c.icon}</span>
            <code style="color:var(--accent);font-size:0.85rem">${c.cmd}</code>
            <span style="color:var(--text-secondary);font-size:0.8rem">— ${c.desc}</span>
          </div>`
        ).join('')}`,
        suggestions: ['/stats', '/risk', '/missing']
      };
    }

    if (cmd === '/stats') {
      const clients = DB.clients.all();
      const fus = DB.followups.all();
      const overdue = fus.filter(f => f.status === 'overdue').length;
      const wfs = DB.workflows.all().filter(w => w.enabled).length;
      const missing = DB.documents.all().filter(d => d.status === 'pending').length;
      return {
        isHtml: true,
        text: `
          <div class="chat-stats-card">
            <div class="chat-stat"><span class="chat-stat-val">${clients.length}</span><span>Clients</span></div>
            <div class="chat-stat"><span class="chat-stat-val">${overdue}</span><span>Overdue</span></div>
            <div class="chat-stat"><span class="chat-stat-val">${missing}</span><span>Missing Docs</span></div>
            <div class="chat-stat"><span class="chat-stat-val">${wfs}</span><span>Active Workflows</span></div>
          </div>`,
        suggestions: ['/clients', '/risk', '/go dashboard']
      };
    }

    if (cmd === '/clients') {
      const clients = DB.clients.all();
      if (clients.length === 0) return { text: 'No clients in the CRM yet.', isHtml: false };
      return {
        isHtml: true,
        text: `<strong>👥 ${clients.length} Clients:</strong><br>${clients.map(c => {
          const score = DB.computeHealthScore(c.id);
          return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.05)">
            <span>${c.name} <small style="color:var(--text-muted)">(${c.status})</small></span>
            <span style="font-size:0.75rem;font-weight:700;color:${score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--yellow)' : 'var(--red)'}">${score}</span>
          </div>`;
        }).join('')}`,
        suggestions: ['/add client', '/risk']
      };
    }

    if (cmd === '/add client') {
      setTimeout(() => { toggleWidget(); ClientsModule.openModal(); }, 300);
      return { text: '✅ Opening new client form...', isHtml: false };
    }

    if (cmd === '/add followup') {
      setTimeout(() => { toggleWidget(); FollowupsModule.openModal(); }, 300);
      return { text: '✅ Opening new follow-up form...', isHtml: false };
    }

    if (cmd === '/export') {
      setTimeout(() => { toggleWidget(); App.navigate('settings'); }, 300);
      return { text: '✅ Navigating to Settings for export...', isHtml: false };
    }

    if (cmd === '/shortcuts') {
      setTimeout(() => { toggleWidget(); KeyboardShortcuts.toggleOverlay(); }, 300);
      return { text: '⌨️ Opening keyboard shortcuts...', isHtml: false };
    }

    if (cmd === '/risk') {
      return processQuery('health risk');
    }

    if (cmd === '/missing') {
      return processQuery('missing docs');
    }

    // Navigation commands
    const navMatch = cmd.match(/^\/go\s+(\w+)$/);
    if (navMatch) {
      const page = navMatch[1];
      const pageMap = { dashboard: 'dashboard', clients: 'clients', workflows: 'workflows', settings: 'settings', insights: 'insights', timeline: 'timeline', documents: 'documents', followups: 'followups', notifications: 'notifications' };
      if (pageMap[page]) {
        setTimeout(() => { toggleWidget(); App.navigate(pageMap[page]); }, 300);
        return { text: `✅ Navigating to ${page}...`, isHtml: false };
      }
    }

    return { text: `Unknown command "${text}". Type /help for available commands.`, isHtml: false, suggestions: ['/help'] };
  }

  function mapIntent(text) {
    for (const [intent, keywords] of Object.entries(INTENTS)) {
      if (keywords.some(kw => text.includes(kw))) {
        return intent;
      }
    }
    return 'UNKNOWN';
  }

  function processQuery(text) {
    const intent = mapIntent(text);

    switch (intent) {
      case 'GREETING':
        return {
          text: "Hello! I'm your SmartCRM AI Assistant. You can ask me anything or use slash commands. Try typing <code>/help</code> to see what I can do!",
          isHtml: true,
          suggestions: ['/help', '/stats', 'Who is missing documents?']
        };

      case 'CLIENT_COUNT': {
        const count = DB.clients.all().length;
        return { text: `You currently have <strong>${count}</strong> clients in your CRM.`, isHtml: true, suggestions: ['/clients', '/risk'] };
      }

      case 'CLIENT_SEARCH': {
        const nameMatch = text.replace(/find client|search client|who is|client named|show me client/g, '').trim();
        if (!nameMatch) return { text: "Who are you looking for? (e.g., 'find client Vikram')", isHtml: false };

        const clients = DB.clients.all().filter(c => c.name.toLowerCase().includes(nameMatch));
        if (clients.length === 0) return { text: `I couldn't find any clients matching "${nameMatch}".`, isHtml: false };

        const c = clients[0];
        const score = DB.computeHealthScore(c.id);
        const docs = DB.getClientDocuments(c.id).length;
        const missing = DB.getMissingDocuments(c.id).length;

        return {
          isHtml: true,
          text: `
            <div class="chat-client-card">
              <div class="chat-client-header">
                <div class="chat-client-avatar">${c.name.charAt(0)}</div>
                <div>
                  <strong>${c.name}</strong>
                  <div style="font-size:0.75rem;color:var(--text-muted)">${c.company || 'No company'} · ${c.status}</div>
                </div>
              </div>
              <div class="chat-client-details">
                <div>📞 ${c.phone || 'N/A'}</div>
                <div>📧 ${c.email || 'N/A'}</div>
                <div>Health: <span style="color:${score >= 75 ? 'var(--green)' : 'var(--red)'}; font-weight:700">${score}/100</span></div>
                <div>Docs: ${docs - missing}/${docs} uploaded</div>
              </div>
            </div>`,
          suggestions: ['Show overdue follow-ups', '/stats']
        };
      }

      case 'MISSING_DOCS': {
        const missingClients = new Set();
        let missingTotal = 0;
        DB.clients.all().forEach(c => {
          const m = DB.getMissingDocuments(c.id);
          if (m.length > 0) { missingClients.add(c.name); missingTotal += m.length; }
        });

        if (missingTotal === 0) return { text: "Great news! No clients are missing required documents. ✅", isHtml: false, suggestions: ['/stats'] };
        return {
          isHtml: true,
          text: `There are <strong>${missingTotal}</strong> missing documents across your clients.<br><br>Clients pending docs:<br>• ${Array.from(missingClients).join('<br>• ')}`,
          suggestions: ['/go documents', '/risk']
        };
      }

      case 'OPEN_FOLLOWUPS': {
        const overdue = DB.followups.all().filter(f => f.status === 'overdue');
        if (overdue.length === 0) return { text: "You have no overdue follow-ups. You're all caught up! ✅", isHtml: false, suggestions: ['/stats'] };

        const fuList = overdue.map(f => {
          const c = DB.clients.get(f.clientId);
          return `• <strong>${c ? c.name : 'Unknown'}</strong>: ${f.note} (Due: ${f.dueDate})`;
        }).join('<br>');

        return { isHtml: true, text: `You have <strong>${overdue.length}</strong> overdue follow-ups:<br>${fuList}`, suggestions: ['/go followups'] };
      }

      case 'ACTIVE_WORKFLOWS': {
        const activeWfs = DB.workflows.all().filter(w => w.enabled);
        if (activeWfs.length === 0) return { text: "You don't have any active workflows.", isHtml: false, suggestions: ['/go workflows'] };
        return {
          isHtml: true,
          text: `You have <strong>${activeWfs.length}</strong> active workflows:<br>• ${activeWfs.map(w => w.name).join('<br>• ')}`,
          suggestions: ['/go workflows']
        };
      }

      case 'HEALTH_RISK': {
        const critical = DB.clients.all().filter(c => DB.computeHealthScore(c.id) < 40);
        if (critical.length === 0) return { text: "All your clients are currently healthy (score ≥ 40). ✅", isHtml: false, suggestions: ['/stats'] };

        return {
          isHtml: true,
          text: `Found <strong>${critical.length}</strong> clients at risk:<br>• ${critical.map(c => `${c.name} (${DB.computeHealthScore(c.id)}/100)`).join('<br>• ')}`,
          suggestions: ['/go insights', '/clients']
        };
      }

      default:
        return {
          isHtml: true,
          text: "I'm a specialized CRM assistant. Try asking me or use slash commands:<br><br>• \"How many clients do I have?\"<br>• \"Who is missing documents?\"<br>• Type <code>/help</code> for all commands",
          suggestions: ['/help', '/stats', '/risk']
        };
    }
  }

  return { init, toggleWidget };
})();
