/**
 * SmartCRM — Workflow Engine (workflow-engine.js)
 * Core runtime that evaluates trigger → condition → action chains.
 */

const WorkflowEngine = (() => {

  /* ---- Human-readable labels ---- */
  const TRIGGER_LABELS = {
    client_created:          'Client Created',
    document_uploaded:       'Document Uploaded',
    followup_completed:      'Follow-up Completed',
    followup_overdue:        'Follow-up Overdue',
    client_inactive:         'Client Inactive (30+ days)',
    all_documents_uploaded:  'All Documents Uploaded',
  };
  const CONDITION_LABELS = {
    always:                'Always (no condition)',
    missing_documents:     'Has Missing Documents',
    priority_high:         'Client is High Priority',
    priority_not_high:     'Client is NOT High Priority',
    status_pending:        'Client Status is Pending',
    status_active:         'Client Status is Active',
    followup_overdue_3days:'Follow-up overdue by 3+ days',
  };
  const ACTION_LABELS = {
    create_reminder:        'Create Follow-up Reminder',
    change_status_completed:'Change Status → Completed',
    change_status_active:   'Change Status → Active',
    send_notification:      'Send Notification',
    mark_high_priority:     'Mark as High Priority',
    add_note:               'Add Automatic Note',
  };

  /* ---- Condition evaluator ---- */
  function checkCondition(condition, client, context) {
    if (!condition || condition === 'always') return true;
    switch (condition) {
      case 'missing_documents': {
        const missing = DB.getMissingDocuments(client.id);
        return missing.length > 0;
      }
      case 'priority_high':
        return client.priority === 'high';
      case 'priority_not_high':
        return client.priority !== 'high';
      case 'status_pending':
        return client.status === 'pending';
      case 'status_active':
        return client.status === 'active';
      case 'followup_overdue_3days': {
        const fu = context.followup;
        if (!fu) return false;
        const dueDate = new Date(fu.dueDate);
        const today   = new Date();
        const diff    = Math.floor((today - dueDate) / 86400000);
        return diff >= 3;
      }
      default:
        return true;
    }
  }

  /* ---- Action executor ---- */
  function executeAction(workflow, client, context) {
    const { action, actionDelay, actionValue } = workflow;
    const delayDays  = parseInt(actionDelay) || 0;
    const msg        = actionValue || `Workflow "${workflow.name}" executed for ${client.name}`;

    switch (action) {
      case 'create_reminder': {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + delayDays);
        const fu = DB.followups.create({
          clientId: client.id,
          dueDate:  dueDate.toISOString().split('T')[0],
          note:     msg,
          status:   'pending',
          priority: 'high',
          source:   'workflow',
        });
        DB.addTimelineEvent(client.id, 'workflow', `⚙️ Workflow "${workflow.name}": Follow-up reminder created`, '⚙️');
        return `Follow-up reminder created (due in ${delayDays} day${delayDays !== 1 ? 's' : ''})`;
      }
      case 'change_status_completed': {
        DB.clients.update(client.id, { status: 'completed' });
        DB.addTimelineEvent(client.id, 'status_change', `⚙️ Workflow "${workflow.name}": Status changed to Completed`, '✅');
        App.pushNotification(`✅ ${client.name} status automatically set to Completed (${workflow.name})`, 'success');
        return 'Client status changed to Completed';
      }
      case 'change_status_active': {
        DB.clients.update(client.id, { status: 'active' });
        DB.addTimelineEvent(client.id, 'status_change', `⚙️ Workflow "${workflow.name}": Status changed to Active`, '🔵');
        App.pushNotification(`🔵 ${client.name} status automatically set to Active (${workflow.name})`, 'info');
        return 'Client status changed to Active';
      }
      case 'send_notification': {
        DB.notifications.create({
          message: `⚙️ [${workflow.name}] ${msg} — Client: ${client.name}`,
          type: 'workflow',
          read: false,
          icon: '⚙️',
          timestamp: DB.now(),
        });
        App.pushNotification(`📢 Workflow "${workflow.name}" — ${client.name}: ${msg}`, 'workflow');
        return 'Notification sent to CRM manager';
      }
      case 'mark_high_priority': {
        DB.clients.update(client.id, { priority: 'high' });
        DB.addTimelineEvent(client.id, 'workflow', `⚙️ Workflow "${workflow.name}": Client marked as High Priority`, '🔴');
        DB.notifications.create({
          message: `🔴 [${workflow.name}] ${client.name} marked as High Priority`,
          type: 'warning',
          read: false,
          icon: '🔴',
          timestamp: DB.now(),
        });
        App.pushNotification(`🔴 ${client.name} escalated to HIGH priority by "${workflow.name}"`, 'warning');
        return 'Client marked as High Priority';
      }
      case 'add_note': {
        DB.addTimelineEvent(client.id, 'note', `📝 Auto-note (${workflow.name}): ${msg}`, '📝');
        return `Note added: "${msg}"`;
      }
      default:
        return 'Unknown action';
    }
  }

  /* ---- Public: evaluate all enabled workflows for a given trigger ---- */
  function evaluate(trigger, client, context = {}) {
    if (!client) return;
    const allWorkflows = DB.workflows.find(w => w.enabled && w.trigger === trigger);

    allWorkflows.forEach(workflow => {
      const conditionMet = checkCondition(workflow.condition, client, context);
      const result       = conditionMet ? 'success' : 'skipped';
      let actionResult   = conditionMet ? executeAction(workflow, client, context) : 'Condition not met — skipped';

      // Log execution
      DB.workflowLogs.create({
        workflowId:   workflow.id,
        workflowName: workflow.name,
        clientId:     client.id,
        clientName:   client.name,
        trigger,
        condition:    workflow.condition,
        action:       workflow.action,
        result,
        message:      actionResult,
        timestamp:    DB.now(),
      });

      // Increment run count
      DB.workflows.update(workflow.id, { runCount: (workflow.runCount || 0) + 1 });

      if (conditionMet) {
        console.log(`[Workflow] "${workflow.name}" executed for ${client.name} → ${actionResult}`);
      }
    });
  }

  /* ---- Public: get human-readable label helpers ---- */
  function getTriggerLabel(t)   { return TRIGGER_LABELS[t]   || t; }
  function getConditionLabel(c) { return CONDITION_LABELS[c] || c; }
  function getActionLabel(a)    { return ACTION_LABELS[a]    || a; }

  function buildPreviewText(trigger, condition, action, actionDelay, actionValue) {
    const t = getTriggerLabel(trigger) || '...';
    const c = condition && condition !== 'always' ? getConditionLabel(condition) : null;
    const a = getActionLabel(action) || '...';
    const delay = parseInt(actionDelay) > 0 ? ` (after ${actionDelay} day${actionDelay > 1 ? 's' : ''})` : '';
    const val   = actionValue ? ` — "${actionValue}"` : '';

    let text = `<strong>WHEN</strong> ${t}`;
    if (c) text += `<br><strong>IF</strong> ${c}`;
    text += `<br><strong>THEN</strong> ${a}${delay}${val}`;
    return text;
  }

  return {
    evaluate,
    getTriggerLabel,
    getConditionLabel,
    getActionLabel,
    buildPreviewText,
    TRIGGER_LABELS,
    CONDITION_LABELS,
    ACTION_LABELS,
  };
})();
