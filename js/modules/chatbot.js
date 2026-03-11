/**
 * SmartCRM — AI Chatbot Assistant (chatbot.js)
 * Natural language search & querying engine tailored for the CRM domain.
 */

const ChatbotModule = (() => {

  let widget, launcher, closeBtn, msgContainer, input, sendBtn;

  // Keyword maps & intent parsing setup
  const INTENTS = {
    GREETING: ['hi', 'hello', 'hey', 'start', 'help'],
    CLIENT_SEARCH: ['find client', 'search client', 'who is', 'client named', 'show me client'],
    CLIENT_COUNT: ['how many clients', 'total clients', 'count clients'],
    MISSING_DOCS: ['missing docs', 'missing document', 'who needs document', 'pending document'],
    OPEN_FOLLOWUPS: ['overdue', 'followup', 'follow up', 'reminders'],
    ACTIVE_WORKFLOWS: ['workflows running', 'active workflow', 'what workflows'],
    HEALTH_RISK: ['health risk', 'low health', 'critical client', 'needs attention', 'at risk'],
  };

  function init() {
    widget = document.getElementById('ai-agent-overlay');
    launcher = document.getElementById('chatbot-launcher');
    closeBtn = document.getElementById('ai-agent-close');
    msgContainer = document.getElementById('chatbot-messages');
    input = document.getElementById('chatbot-input-field');
    sendBtn = document.getElementById('chatbot-send-btn');

    // Use event delegation for button clicks
    document.body.addEventListener('click', (e) => {
      // Launcher button click
      if (e.target.closest('#chatbot-launcher')) {
        toggleWidget();
      }
      
      // Close button click
      if (e.target.closest('#ai-agent-close')) {
        toggleWidget();
      }
      
      // Overlay background click (to close)
      if (e.target === widget) {
        toggleWidget();
      }
      
      // Send button click
      if (e.target.closest('#chatbot-send-btn')) {
        handleSend();
      }
    });

    // Ctrl+K / Cmd+K Shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        toggleWidget();
      }
      // Escape to close
      if (e.key === 'Escape' && widget.classList.contains('active')) {
        toggleWidget();
      }
    });

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });
  }

  function toggleWidget() {
    widget.classList.toggle('active');
    if (widget.classList.contains('active')) {
      setTimeout(() => input.focus(), 100);
    }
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

  function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    
    appendMessage(text, 'user');
    input.value = '';
    
    // Simulate thinking delay
    setTimeout(() => {
      const response = processQuery(text.toLowerCase());
      appendMessage(response.text, 'bot', response.isHtml);
    }, 600);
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
        return { text: "Hello! I'm trained to help you manage your CRM. You can ask me to find clients, check missing documents, list overdue follow-ups, or check health scores.", isHtml: false };
      
      case 'CLIENT_COUNT':
        const count = DB.clients.all().length;
        return { text: `You currently have **${count}** clients in your CRM.`, isHtml: true };

      case 'CLIENT_SEARCH':
        // Extract name roughly
        const nameMatch = text.replace(/find client|search client|who is|client named|show me client/g, '').trim();
        if (!nameMatch) return { text: "Who are you looking for? (e.g., 'find client Vikram')", isHtml: false };
        
        const clients = DB.clients.all().filter(c => c.name.toLowerCase().includes(nameMatch));
        if (clients.length === 0) return { text: `I couldn't find any clients matching "${nameMatch}".`, isHtml: false };
        
        const c = clients[0]; // Take first match
        const score = DB.computeHealthScore(c.id);
        const docs = DB.getClientDocuments(c.id).length;
        const missing = DB.getMissingDocuments(c.id).length;
        
        return {
          isHtml: true,
          text: `
            <strong>${c.name}</strong> (${c.status})<br>
            🏢 ${c.company || 'No company'}<br>
            📞 ${c.phone || 'No phone'}<br>
            Health Score: ${score}/100<br>
            Documents: ${docs - missing} / ${docs} uploaded
            <br><a href="#clients" style="color:var(--accent);font-size:0.8rem;text-decoration:underline;margin-top:4px;display:inline-block;" onclick="document.getElementById('chatbot-widget').classList.remove('active'); document.getElementById('global-search').value = '${c.name}'; setTimeout(() => document.getElementById('global-search').dispatchEvent(new Event('input')), 100);">View in Clients Table</a>
          `
        };

      case 'MISSING_DOCS':
        const missingClients = new Set();
        let missingTotal = 0;
        DB.clients.all().forEach(c => {
          const m = DB.getMissingDocuments(c.id);
          if (m.length > 0) {
            missingClients.add(c.name);
            missingTotal += m.length;
          }
        });
        
        if (missingTotal === 0) return { text: "Great news! No clients are missing required documents.", isHtml: false };
        return {
          isHtml: true,
          text: `There are <strong>${missingTotal}</strong> missing documents across your clients. <br><br>Clients pending docs:<br>• ${Array.from(missingClients).join('<br>• ')}`
        };

      case 'OPEN_FOLLOWUPS':
        const overdue = DB.followups.all().filter(f => f.status === 'overdue');
        if (overdue.length === 0) return { text: "You have no overdue follow-ups. You're all caught up!", isHtml: false };
        
        const fuList = overdue.map(f => {
          const c = DB.clients.get(f.clientId);
          return `• <strong>${c ? c.name : 'Unknown'}</strong>: ${f.note} (Due: ${f.dueDate})`;
        }).join('<br>');
        
        return { isHtml: true, text: `You have <strong>${overdue.length}</strong> overdue follow-ups:<br>${fuList}` };
        
      case 'ACTIVE_WORKFLOWS':
        const activeWfs = DB.workflows.all().filter(w => w.enabled);
        if (activeWfs.length === 0) return { text: "You don't have any active workflows running right now.", isHtml: false };
        
        return {
          isHtml: true,
          text: `You have <strong>${activeWfs.length}</strong> active workflows:<br>• ${activeWfs.map(w => w.name).join('<br>• ')}`
        };
        
      case 'HEALTH_RISK':
        const critical = DB.clients.all().filter(c => DB.computeHealthScore(c.id) < 40);
        if (critical.length === 0) return { text: "All your clients are currently healthy (score >= 40).", isHtml: false };
        
        return {
          isHtml: true,
          text: `Found <strong>${critical.length}</strong> clients at risk:<br>• ${critical.map(c => `${c.name} (${DB.computeHealthScore(c.id)}/100)`).join('<br>• ')}`
        };

      default:
        // Generic fallback with simulated intelligence capability
        return { 
          text: "I'm a specialized CRM assistant. Try asking me:\n- 'How many clients do I have?'\n- 'Who is missing documents?'\n- 'Show me overdue follow-ups'", 
          isHtml: false 
        };
    }
  }

  return { init, toggleWidget };
})();
