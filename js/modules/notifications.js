/**
 * SmartCRM — Notifications Module (notifications.js)
 */

const NotificationsModule = (() => {

  function render() {
    const list    = document.getElementById('notifications-list');
    const notifs  = DB.notifications.all().sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
    updateBadges();

    if (notifs.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔔</div><p>No notifications yet</p></div>`;
      return;
    }

    list.innerHTML = notifs.map(n => `
      <div class="notif-item ${n.read ? '' : 'unread'}" data-id="${n.id}">
        <div class="notif-icon">${n.icon || '🔔'}</div>
        <div class="notif-body">
          <div class="notif-message">${n.message}</div>
          <div class="notif-meta">${formatTime(n.timestamp)}</div>
        </div>
        ${!n.read ? '<div class="notif-unread-dot"></div>' : ''}
      </div>
    `).join('');

    list.querySelectorAll('.notif-item').forEach(el => {
      el.addEventListener('click', () => {
        DB.notifications.update(el.dataset.id, { read: true });
        render();
      });
    });
  }

  function updateBadges() {
    const unread = DB.getUnreadNotifications().length;
    const badge  = document.getElementById('badge-notifications');
    const count  = document.getElementById('notif-count');
    if (badge)  { badge.textContent  = unread > 0 ? unread : ''; badge.style.display = unread > 0 ? '' : 'none'; }
    if (count)  { count.textContent  = unread; count.style.display = unread > 0 ? '' : 'none'; }
  }

  function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    const diff = Math.floor((now - d) / 60000);
    if (diff < 1)  return 'Just now';
    if (diff < 60) return `${diff} min ago`;
    const hd = Math.floor(diff / 60);
    if (hd < 24)   return `${hd}h ago`;
    const dd = Math.floor(hd / 24);
    return `${dd} day${dd > 1 ? 's' : ''} ago`;
  }

  function init() {
    document.getElementById('mark-all-read-btn').addEventListener('click', () => {
      DB.notifications.all().forEach(n => DB.notifications.update(n.id, { read: true }));
      render();
      App.showToast('All notifications marked as read', 'success');
    });
    document.getElementById('clear-notifications-btn').addEventListener('click', () => {
      DB.notifications.clear();
      render();
      App.showToast('Notifications cleared', 'info');
    });
    document.getElementById('notif-btn').addEventListener('click', () => App.navigate('notifications'));
    updateBadges();
  }

  return { render, init, updateBadges };
})();
