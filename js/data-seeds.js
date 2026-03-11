/**
 * SmartCRM — Sample Data Seeds (data-seeds.js)
 * Seeds localStorage with demo data on first load.
 */

function seedDatabase() {
  if (DB.isSeeded()) return;

  // --- CLIENTS ---
  const t = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString();
  };
  const futureDate = (daysFromNow) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    return d.toISOString().split('T')[0];
  };
  const pastDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const clientsData = [
    { id: 'c1', name: 'Arjun Mehta', email: 'arjun.mehta@email.com', phone: '+91 98765 43210', company: 'Mehta Enterprises', status: 'active', priority: 'high', notes: 'Long-time client, handles bulk orders.', lastInteraction: t(2), healthScore: 88, createdAt: t(45) },
    { id: 'c2', name: 'Priya Sharma', email: 'priya.s@techventures.in', phone: '+91 99123 45678', company: 'TechVentures India', status: 'pending', priority: 'medium', notes: 'Awaiting contract documents.', lastInteraction: t(5), healthScore: 62, createdAt: t(30) },
    { id: 'c3', name: 'Rahul Gupta', email: 'rahul.g@globalcorp.com', phone: '+91 87654 32109', company: 'GlobalCorp', status: 'completed', priority: 'low', notes: 'All documents verified.', lastInteraction: t(10), healthScore: 95, createdAt: t(60) },
    { id: 'c4', name: 'Sunita Patel', email: 'sunita@realtyplus.co', phone: '+91 76543 21098', company: 'Realty Plus', status: 'inactive', priority: 'low', notes: 'No interaction in 35 days.', lastInteraction: t(35), healthScore: 30, createdAt: t(90) },
    { id: 'c5', name: 'Vikram Singh', email: 'v.singh@infrasolutions.com', phone: '+91 65432 10987', company: 'Infra Solutions', status: 'active', priority: 'high', notes: 'Key account, large infrastructure project.', lastInteraction: t(1), healthScore: 75, createdAt: t(20) },
    { id: 'c6', name: 'Deepika Rao', email: 'deepika.rao@startupx.io', phone: '+91 54321 09876', company: 'StartupX', status: 'pending', priority: 'medium', notes: 'New client, missing several documents.', lastInteraction: t(0), healthScore: 55, createdAt: t(3) },
  ];
  localStorage.setItem('crm_clients', JSON.stringify(clientsData));

  // --- DOCUMENTS ---
  const docsData = [
    { id: 'd1', clientId: 'c1', name: 'Passport', type: 'identity', status: 'verified', createdAt: t(40) },
    { id: 'd2', clientId: 'c1', name: 'Company Registration', type: 'legal', status: 'uploaded', createdAt: t(38) },
    { id: 'd3', clientId: 'c1', name: 'Bank Statement', type: 'financial', status: 'verified', createdAt: t(35) },
    { id: 'd4', clientId: 'c2', name: 'ID Proof', type: 'identity', status: 'uploaded', createdAt: t(28) },
    { id: 'd5', clientId: 'c2', name: 'Business Contract', type: 'contract', status: 'pending', createdAt: t(25) },
    { id: 'd6', clientId: 'c2', name: 'Tax Returns', type: 'financial', status: 'pending', createdAt: t(25) },
    { id: 'd7', clientId: 'c3', name: 'National ID', type: 'identity', status: 'verified', createdAt: t(55) },
    { id: 'd8', clientId: 'c3', name: 'Service Agreement', type: 'contract', status: 'verified', createdAt: t(50) },
    { id: 'd9', clientId: 'c3', name: 'Financial Report', type: 'financial', status: 'verified', createdAt: t(45) },
    { id: 'd10', clientId: 'c4', name: 'Property Papers', type: 'legal', status: 'pending', createdAt: t(80) },
    { id: 'd11', clientId: 'c5', name: 'Aadhaar Card', type: 'identity', status: 'verified', createdAt: t(18) },
    { id: 'd12', clientId: 'c5', name: 'Project Blueprint', type: 'contract', status: 'uploaded', createdAt: t(15) },
    { id: 'd13', clientId: 'c5', name: 'Insurance Certificate', type: 'legal', status: 'pending', createdAt: t(10) },
    { id: 'd14', clientId: 'c6', name: 'Founder ID', type: 'identity', status: 'pending', createdAt: t(2) },
    { id: 'd15', clientId: 'c6', name: 'Incorporation Certificate', type: 'legal', status: 'pending', createdAt: t(2) },
    { id: 'd16', clientId: 'c6', name: 'Pitch Deck', type: 'other', status: 'pending', createdAt: t(2) },
  ];
  localStorage.setItem('crm_documents', JSON.stringify(docsData));

  // --- FOLLOW-UPS ---
  const fus = [
    { id: 'f1', clientId: 'c1', dueDate: futureDate(3), note: 'Send updated proposal for Q2 contract renewal', status: 'pending', priority: 'high', createdAt: t(5), source: 'manual' },
    { id: 'f2', clientId: 'c2', dueDate: pastDate(2), note: 'Follow up on missing Business Contract document', status: 'overdue', priority: 'normal', createdAt: t(10), source: 'workflow' },
    { id: 'f3', clientId: 'c4', dueDate: futureDate(1), note: 'Client inactive — re-engagement call', status: 'pending', priority: 'high', createdAt: t(2), source: 'workflow' },
    { id: 'f4', clientId: 'c5', dueDate: futureDate(5), note: 'Review insurance certificate upload status', status: 'pending', priority: 'normal', createdAt: t(3), source: 'manual' },
    { id: 'f5', clientId: 'c6', dueDate: futureDate(2), note: 'New client — check missing documents (Workflow: Doc Reminder)', status: 'pending', priority: 'high', createdAt: t(0), source: 'workflow' },
  ];
  localStorage.setItem('crm_followups', JSON.stringify(fus));

  // --- TIMELINE ---
  const tl = [
    { id: 't1', clientId: 'c1', type: 'client_created', description: 'Client added to CRM', icon: '👤', timestamp: t(45) },
    { id: 't2', clientId: 'c1', type: 'document', description: 'Passport uploaded and verified', icon: '📄', timestamp: t(40) },
    { id: 't3', clientId: 'c1', type: 'document', description: 'Bank Statement verified', icon: '📄', timestamp: t(35) },
    { id: 't4', clientId: 'c1', type: 'followup', description: 'Follow-up scheduled: Q2 contract renewal', icon: '🔔', timestamp: t(5) },
    { id: 't5', clientId: 'c2', type: 'client_created', description: 'Client added to CRM', icon: '👤', timestamp: t(30) },
    { id: 't6', clientId: 'c2', type: 'workflow', description: '⚙️ Workflow triggered: Document Reminder — follow-up created', icon: '⚙️', timestamp: t(28) },
    { id: 't7', clientId: 'c2', type: 'document', description: 'ID Proof uploaded', icon: '📄', timestamp: t(28) },
    { id: 't8', clientId: 'c3', type: 'client_created', description: 'Client added to CRM', icon: '👤', timestamp: t(60) },
    { id: 't9', clientId: 'c3', type: 'status_change', description: 'Status changed: Pending → Completed', icon: '✅', timestamp: t(10) },
    { id: 't10', clientId: 'c3', type: 'workflow', description: '⚙️ Workflow triggered: All Docs Uploaded — status set to Completed', icon: '⚙️', timestamp: t(10) },
    { id: 't11', clientId: 'c4', type: 'client_created', description: 'Client added to CRM', icon: '👤', timestamp: t(90) },
    { id: 't12', clientId: 'c4', type: 'workflow', description: '⚙️ Workflow triggered: Inactive Client Alert — manager notified', icon: '⚙️', timestamp: t(5) },
    { id: 't13', clientId: 'c5', type: 'client_created', description: 'Client added to CRM', icon: '👤', timestamp: t(20) },
    { id: 't14', clientId: 'c5', type: 'document', description: 'Aadhaar Card verified', icon: '📄', timestamp: t(18) },
    { id: 't15', clientId: 'c6', type: 'client_created', description: 'Client added to CRM', icon: '👤', timestamp: t(3) },
    { id: 't16', clientId: 'c6', type: 'workflow', description: '⚙️ Workflow triggered: Document Reminder — 2-day reminder scheduled', icon: '⚙️', timestamp: t(3) },
    { id: 't17', clientId: 'c2', type: 'workflow', description: '⚙️ Workflow triggered: Follow-up Escalation — marked High Priority', icon: '⚙️', timestamp: t(0) },
  ];
  localStorage.setItem('crm_timeline', JSON.stringify(tl));

  // --- NOTIFICATIONS ---
  const notifs = [
    { id: 'n1', message: '⚙️ Workflow executed: "Document Reminder" for Deepika Rao — follow-up reminder created', type: 'workflow', read: false, timestamp: t(0), icon: '⚙️' },
    { id: 'n2', message: '🔴 Follow-up OVERDUE for Priya Sharma — Business Contract pending (2 days overdue)', type: 'warning', read: false, timestamp: t(0), icon: '⏰' },
    { id: 'n3', message: '⚙️ Workflow executed: "Inactive Client Alert" — Sunita Patel has had no interaction for 35 days', type: 'workflow', read: false, timestamp: t(5), icon: '⚙️' },
    { id: 'n4', message: '⚙️ Workflow executed: "Follow-up Escalation" — Priya Sharma marked High Priority (overdue 2 days)', type: 'workflow', read: true, timestamp: t(1), icon: '⚙️' },
    { id: 'n5', message: '✅ Workflow executed: "Client Completion" — Rahul Gupta status set to Completed (all docs submitted)', type: 'success', read: true, timestamp: t(10), icon: '✅' },
  ];
  localStorage.setItem('crm_notifications', JSON.stringify(notifs));

  // --- WORKFLOWS (4 default workflows from the spec) ---
  const wflows = [
    {
      id: 'wf1',
      name: 'Document Reminder',
      description: 'Automatically reminds manager when a new client is missing documents',
      trigger: 'client_created',
      condition: 'missing_documents',
      conditionValue: '',
      action: 'create_reminder',
      actionDelay: 2,
      actionValue: 'New client has missing documents — please follow up',
      enabled: true,
      runCount: 3,
      createdAt: t(60),
    },
    {
      id: 'wf2',
      name: 'Inactive Client Alert',
      description: 'Notifies CRM manager when a client has had no interaction for 30+ days',
      trigger: 'client_inactive',
      condition: 'status_active',
      conditionValue: '',
      action: 'send_notification',
      actionDelay: 0,
      actionValue: 'Client has been inactive for 30+ days — re-engagement required',
      enabled: true,
      runCount: 1,
      createdAt: t(60),
    },
    {
      id: 'wf3',
      name: 'Follow-up Escalation',
      description: 'Marks client as high priority when follow-up is overdue by more than 3 days',
      trigger: 'followup_overdue',
      condition: 'followup_overdue_3days',
      conditionValue: '3',
      action: 'mark_high_priority',
      actionDelay: 0,
      actionValue: '',
      enabled: true,
      runCount: 2,
      createdAt: t(60),
    },
    {
      id: 'wf4',
      name: 'Client Completion',
      description: 'Automatically changes client status to Completed when all documents are uploaded',
      trigger: 'all_documents_uploaded',
      condition: 'status_pending',
      conditionValue: '',
      action: 'change_status_completed',
      actionDelay: 0,
      actionValue: 'All documents received — client marked as Completed',
      enabled: true,
      runCount: 1,
      createdAt: t(60),
    },
  ];
  localStorage.setItem('crm_workflows', JSON.stringify(wflows));

  // --- WORKFLOW LOGS ---
  const wlogs = [
    { id: 'wl1', workflowId: 'wf1', workflowName: 'Document Reminder', clientId: 'c6', clientName: 'Deepika Rao', result: 'success', message: 'Follow-up reminder created for 2 days from now', timestamp: t(0) },
    { id: 'wl2', workflowId: 'wf2', workflowName: 'Inactive Client Alert', clientId: 'c4', clientName: 'Sunita Patel', result: 'success', message: 'Notification sent — client inactive 35 days', timestamp: t(5) },
    { id: 'wl3', workflowId: 'wf3', workflowName: 'Follow-up Escalation', clientId: 'c2', clientName: 'Priya Sharma', result: 'success', message: 'Client marked as High Priority', timestamp: t(1) },
    { id: 'wl4', workflowId: 'wf4', workflowName: 'Client Completion', clientId: 'c3', clientName: 'Rahul Gupta', result: 'success', message: 'Status changed to Completed', timestamp: t(10) },
    { id: 'wl5', workflowId: 'wf1', workflowName: 'Document Reminder', clientId: 'c2', clientName: 'Priya Sharma', result: 'success', message: 'Follow-up reminder created for 2 days from now', timestamp: t(30) },
  ];
  localStorage.setItem('crm_workflow_logs', JSON.stringify(wlogs));

  DB.markSeeded();
  console.log('[SmartCRM] Database seeded successfully.');
}
