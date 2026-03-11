/**
 * SmartCRM — Workflow Runner (workflow-runner.js)
 * Fires time-based triggers on an interval. Also called synchronously after user actions.
 */

const WorkflowRunner = (() => {

  function runInactiveClientCheck() {
    const clients = DB.clients.all();
    clients.forEach(client => {
      if (!client.lastInteraction) return;
      const daysSince = Math.floor((Date.now() - new Date(client.lastInteraction)) / 86400000);
      if (daysSince >= 30) {
        WorkflowEngine.evaluate('client_inactive', client, { daysSince });
      }
    });
  }

  function runOverdueFollowupCheck() {
    const today = new Date();
    today.setHours(0,0,0,0);
    const allFu = DB.followups.all();
    allFu.forEach(fu => {
      if (fu.status !== 'pending' && fu.status !== 'overdue') return;
      const dueDate = new Date(fu.dueDate);
      if (dueDate < today) {
        // Mark overdue
        DB.followups.update(fu.id, { status: 'overdue' });
        const client = DB.clients.get(fu.clientId);
        if (!client) return;
        WorkflowEngine.evaluate('followup_overdue', client, { followup: fu });
      }
    });
  }

  function onClientCreated(client) {
    WorkflowEngine.evaluate('client_created', client, {});
  }

  function onDocumentUploaded(doc) {
    const client = DB.clients.get(doc.clientId);
    if (!client) return;
    WorkflowEngine.evaluate('document_uploaded', client, { document: doc });

    // Check if ALL documents are now uploaded/verified
    const clientDocs   = DB.getClientDocuments(doc.clientId);
    const pendingDocs  = clientDocs.filter(d => d.status === 'pending');
    if (clientDocs.length > 0 && pendingDocs.length === 0) {
      WorkflowEngine.evaluate('all_documents_uploaded', client, {});
    }
  }

  function onFollowupCompleted(followup) {
    const client = DB.clients.get(followup.clientId);
    if (!client) return;
    WorkflowEngine.evaluate('followup_completed', client, { followup });
  }

  /* Run all time-based checks immediately and then every 60 seconds */
  function start() {
    runInactiveClientCheck();
    runOverdueFollowupCheck();
    setInterval(() => {
      runInactiveClientCheck();
      runOverdueFollowupCheck();
    }, 60000);
  }

  return {
    start,
    onClientCreated,
    onDocumentUploaded,
    onFollowupCompleted,
  };
})();
