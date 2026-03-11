/**
 * SmartCRM — AI Recommendation Assistant (ai-assistant.js)
 * Rule-based recommendations surfaced on the insights page and client detail.
 */

const AIAssistant = (() => {

  function getClientRecommendations(clientId) {
    const client = DB.clients.get(clientId);
    if (!client) return [];

    const recs = [];
    const missing = DB.getMissingDocuments(clientId);
    const overdueF = DB.followups.find(f => f.clientId === clientId && f.status === 'overdue');
    const score   = DB.computeHealthScore(clientId);
    const now     = Date.now();

    if (missing.length > 0) {
      recs.push({
        type: 'document', icon: '📄', priority: 'high',
        title: 'Missing Documents',
        detail: `Request ${missing.map(d=>d.name).join(', ')} as soon as possible`
      });
    }
    if (overdueF.length > 0) {
      recs.push({
        type: 'followup', icon: '⏰', priority: 'high',
        title: 'Overdue Follow-ups',
        detail: `${overdueF.length} follow-up${overdueF.length>1?'s are':' is'} overdue — take action today`
      });
    }
    if (client.lastInteraction) {
      const days = Math.floor((now - new Date(client.lastInteraction)) / 86400000);
      if (days > 30) recs.push({ type: 'interaction', icon: '📞', priority: 'high',
        title: 'Long Inactive', detail: `No contact for ${days} days — send a re-engagement message` });
    }
    if (client.status === 'pending' && missing.length === 0) {
      recs.push({ type: 'status', icon: '✅', priority: 'medium',
        title: 'Ready to Complete', detail: 'All documents received — consider marking this client as Completed' });
    }
    if (score < 40 && client.priority !== 'high') {
      recs.push({ type: 'priority', icon: '🔺', priority: 'high',
        title: 'Escalate Priority', detail: `Health score is ${score}/100 — elevate to High Priority` });
    }
    return recs;
  }

  return { getClientRecommendations };
})();
