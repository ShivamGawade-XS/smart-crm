/**
 * SmartCRM — Smart Insights Module (insights.js)
 */

const InsightsModule = (() => {

  function getHealthColor(score) {
    if (score >= 75) return '#22c55e';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  }

  function getHealthLabel(score) {
    if (score >= 80) return '🟢 Excellent';
    if (score >= 60) return '🟡 Good';
    if (score >= 40) return '🟠 Needs Attention';
    return '🔴 Critical';
  }

  function generateRecommendations(client) {
    const recs = [];
    const missing  = DB.getMissingDocuments(client.id);
    const overdueF = DB.followups.find(f => f.clientId === client.id && f.status === 'overdue');

    if (missing.length > 0) {
      recs.push({ icon: '📄', text: `${missing.length} document${missing.length > 1 ? 's' : ''} still pending — request immediately` });
    }
    if (client.lastInteraction) {
      const days = Math.floor((Date.now() - new Date(client.lastInteraction)) / 86400000);
      if (days > 30) recs.push({ icon: '📞', text: `No interaction in ${days} days — schedule a re-engagement call` });
      else if (days > 14) recs.push({ icon: '💬', text: `${days} days since last interaction — consider a check-in` });
    } else {
      recs.push({ icon: '📞', text: 'No interaction recorded — initial outreach needed' });
    }
    if (overdueF.length > 0) {
      recs.push({ icon: '⏰', text: `${overdueF.length} overdue follow-up${overdueF.length > 1 ? 's' : ''} — action required` });
    }
    if (client.status === 'inactive') {
      recs.push({ icon: '🔁', text: 'Client is inactive — consider re-activating or archiving' });
    }
    if (client.priority !== 'high' && DB.computeHealthScore(client.id) < 40) {
      recs.push({ icon: '🚨', text: 'Health score below 40 — consider escalating to High Priority' });
    }
    if (recs.length === 0) {
      recs.push({ icon: '✅', text: 'All good! Client is healthy and up to date.' });
    }
    return recs;
  }

  function render() {
    const content = document.getElementById('insights-content');
    const clients = DB.clients.all();

    // Summary header
    const scores = clients.map(c => DB.computeHealthScore(c.id));
    const avg    = scores.length > 0 ? Math.round(scores.reduce((s,v) => s+v, 0) / scores.length) : 0;
    const critical = scores.filter(s => s < 40).length;
    const healthy  = scores.filter(s => s >= 75).length;

    content.innerHTML = `
      <div class="stats-grid" style="margin-bottom:var(--gap-xl)">
        <div class="stat-card green">
          <div class="stat-icon">💚</div>
          <div class="stat-value">${avg}</div>
          <div class="stat-label">Avg Health Score</div>
        </div>
        <div class="stat-card green">
          <div class="stat-icon">✅</div>
          <div class="stat-value">${healthy}</div>
          <div class="stat-label">Healthy Clients</div>
        </div>
        <div class="stat-card red">
          <div class="stat-icon">🚨</div>
          <div class="stat-value">${critical}</div>
          <div class="stat-label">Critical Clients</div>
        </div>
        <div class="stat-card yellow">
          <div class="stat-icon">⚠️</div>
          <div class="stat-value">${scores.filter(s => s >= 40 && s < 75).length}</div>
          <div class="stat-label">Need Attention</div>
        </div>
      </div>
      <div class="insights-grid">
        ${clients.sort((a,b) => DB.computeHealthScore(a.id) - DB.computeHealthScore(b.id))
          .map(c => {
            const score = DB.computeHealthScore(c.id);
            const color = getHealthColor(score);
            const recs  = generateRecommendations(c);
            return `
              <div class="insight-card">
                <div class="insight-client-name">${c.name}</div>
                <div class="insight-score-row">
                  <div class="insight-score" style="color:${color}">${score}</div>
                  <span style="font-size:0.78rem;color:var(--text-secondary)">${getHealthLabel(score)}</span>
                </div>
                <div class="health-bar-wrap" style="margin-bottom:var(--gap-md)">
                  <div class="health-bar-track" style="height:8px">
                    <div class="health-bar-fill" style="width:${score}%;background:${color}"></div>
                  </div>
                </div>
                <div class="insight-recs">
                  ${recs.map(r => `<div class="insight-rec"><span class="insight-rec-icon">${r.icon}</span>${r.text}</div>`).join('')}
                </div>
              </div>`;
          }).join('')}
      </div>
    `;
  }

  return { render };
})();
