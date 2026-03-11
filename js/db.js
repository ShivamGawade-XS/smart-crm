/**
 * SmartCRM — LocalStorage Data Layer (db.js)
 * All data is persisted in browser localStorage with JSON serialization.
 */

const DB = (() => {
  const KEYS = {
    clients:       'crm_clients',
    documents:     'crm_documents',
    followups:     'crm_followups',
    timeline:      'crm_timeline',
    notifications: 'crm_notifications',
    workflows:     'crm_workflows',
    workflowLogs:  'crm_workflow_logs',
    settings:      'crm_settings',
  };

  /* ---- Core helpers ---- */
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch(e) { return []; }
  }
  function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
  }
  function now() { return new Date().toISOString(); }

  /* ---- Generic CRUD factory ---- */
  function collection(key) {
    return {
      all()        { return load(key); },
      get(id)      { return load(key).find(r => r.id === id) || null; },
      find(predFn) { return load(key).filter(predFn); },
      create(data) {
        const items = load(key);
        const item = { id: generateId(), createdAt: now(), ...data };
        items.push(item);
        save(key, items);
        return item;
      },
      update(id, data) {
        const items = load(key);
        const idx   = items.findIndex(r => r.id === id);
        if (idx === -1) return null;
        items[idx] = { ...items[idx], ...data, updatedAt: now() };
        save(key, items);
        return items[idx];
      },
      delete(id) {
        const items = load(key);
        const idx   = items.findIndex(r => r.id === id);
        if (idx === -1) return false;
        items.splice(idx, 1);
        save(key, items);
        return true;
      },
      count()       { return load(key).length; },
      clear()       { save(key, []); },
      seed(records) {
        const existing = load(key);
        if (existing.length === 0) {
          save(key, records.map(r => ({ id: generateId(), createdAt: now(), ...r })));
        }
      },
    };
  }

  /* ---- Named collections ---- */
  const clients       = collection(KEYS.clients);
  const documents     = collection(KEYS.documents);
  const followups     = collection(KEYS.followups);
  const timeline      = collection(KEYS.timeline);
  const notifications = collection(KEYS.notifications);
  const workflows     = collection(KEYS.workflows);
  const workflowLogs  = collection(KEYS.workflowLogs);

  /* ---- Helpers ---- */
  function getClientDocuments(clientId) {
    return documents.find(d => d.clientId === clientId);
  }
  function getClientFollowups(clientId) {
    return followups.find(f => f.clientId === clientId);
  }
  function getClientTimeline(clientId) {
    return timeline.find(t => t.clientId === clientId)
           .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }
  function getMissingDocuments(clientId) {
    return documents.find(d => d.clientId === clientId && d.status === 'pending');
  }
  function getOverdueFollowups() {
    const today = new Date();
    today.setHours(0,0,0,0);
    return followups.find(f => f.status === 'pending' && new Date(f.dueDate) < today);
  }
  function getUnreadNotifications() {
    return notifications.find(n => !n.read);
  }
  function addTimelineEvent(clientId, type, description, icon) {
    timeline.create({ clientId, type, description, icon: icon || '📝', timestamp: now() });
  }
  function markFollowupStatuses() {
    const today = new Date();
    today.setHours(0,0,0,0);
    const all = followups.all();
    all.forEach(f => {
      if (f.status === 'pending' && new Date(f.dueDate) < today) {
        followups.update(f.id, { status: 'overdue' });
      }
    });
  }
  function computeHealthScore(clientId) {
    const client  = clients.get(clientId);
    if (!client) return 0;
    let score = 100;
    // Deduct for missing docs
    const missing = getMissingDocuments(clientId).length;
    score -= missing * 12;
    // Deduct for last interaction age
    if (client.lastInteraction) {
      const daysSince = Math.floor((Date.now() - new Date(client.lastInteraction)) / 86400000);
      if (daysSince > 30) score -= 20;
      else if (daysSince > 14) score -= 10;
    } else { score -= 20; }
    // Deduct for overdue followups
    const overdue = followups.find(f => f.clientId === clientId && f.status === 'overdue').length;
    score -= overdue * 15;
    // Bonus for high priority
    if (client.priority === 'high') score += 5;
    // Cap
    return Math.max(0, Math.min(100, score));
  }
  function isSeeded() {
    return (localStorage.getItem('crm_seeded') === 'true');
  }
  function markSeeded() {
    localStorage.setItem('crm_seeded', 'true');
  }

  return {
    clients,
    documents,
    followups,
    timeline,
    notifications,
    workflows,
    workflowLogs,
    generateId,
    now,
    getClientDocuments,
    getClientFollowups,
    getClientTimeline,
    getMissingDocuments,
    getOverdueFollowups,
    getUnreadNotifications,
    addTimelineEvent,
    markFollowupStatuses,
    computeHealthScore,
    isSeeded,
    markSeeded,
  };
})();
