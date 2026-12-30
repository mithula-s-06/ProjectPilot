export const PREFERENCES_UPDATED_EVENT = 'projectpilot:preferences-updated';

const DEFAULT_NOTIF_PREFS = {
  feedbackNotifications: true,
  reportDueAlerts: true,
  riskAlerts: true,
};

function resolveUserEmail(email) {
  if (email && typeof email === 'string') {
    return email.trim().toLowerCase() || 'default';
  }
  try {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    return (currentUser.email || 'default').trim().toLowerCase();
  } catch {
    return 'default';
  }
}

export function normalizeThemeValue(theme) {
  return String(theme || '').trim().toLowerCase() === 'dark' ? 'dark' : 'light';
}

export function isAdminUser(user) {
  if (!user) return false;
  const email = String(user.email || '').trim().toLowerCase();
  const role = String(user.role || '').trim().toUpperCase();
  return (
    email === 'admin@pp.edu' ||
    role === 'ADMIN' ||
    role === 'SYSTEM_ADMINISTRATOR' ||
    role === 'SYSTEM ADMINISTRATOR'
  );
}

export function getNotificationPrefs(email = null) {
  const key = `notifPrefs_${resolveUserEmail(email)}`;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '{}');
    return {
      feedbackNotifications:
        stored.feedbackNotifications !== undefined
          ? Boolean(stored.feedbackNotifications)
          : DEFAULT_NOTIF_PREFS.feedbackNotifications,
      reportDueAlerts:
        stored.reportDueAlerts !== undefined
          ? Boolean(stored.reportDueAlerts)
          : DEFAULT_NOTIF_PREFS.reportDueAlerts,
      riskAlerts:
        stored.riskAlerts !== undefined
          ? Boolean(stored.riskAlerts)
          : DEFAULT_NOTIF_PREFS.riskAlerts,
    };
  } catch {
    return { ...DEFAULT_NOTIF_PREFS };
  }
}

export function saveNotificationPrefsLocal(email, prefs) {
  const normalized = {
    feedbackNotifications:
      prefs?.feedbackNotifications !== undefined ? Boolean(prefs.feedbackNotifications) : true,
    reportDueAlerts:
      prefs?.reportDueAlerts !== undefined ? Boolean(prefs.reportDueAlerts) : true,
    riskAlerts:
      prefs?.riskAlerts !== undefined ? Boolean(prefs.riskAlerts) : true,
  };
  const key = `notifPrefs_${resolveUserEmail(email)}`;
  localStorage.setItem(key, JSON.stringify(normalized));
  localStorage.setItem('userNotificationPreferences', JSON.stringify(normalized));
  return normalized;
}

export function syncUserPreferencesToLocal(userRecord) {
  if (!userRecord) return;
  const email = userRecord.email;
  const notifPrefs = saveNotificationPrefsLocal(email, {
    feedbackNotifications: userRecord.feedbackNotifications,
    reportDueAlerts: userRecord.reportDueAlerts,
    riskAlerts: userRecord.riskAlerts,
  });

  let themePreference = null;
  if (userRecord.themePreference === 'light' || userRecord.themePreference === 'dark' ||
      String(userRecord.themePreference || '').toLowerCase() === 'light' ||
      String(userRecord.themePreference || '').toLowerCase() === 'dark') {
    themePreference = normalizeThemeValue(userRecord.themePreference);
    localStorage.setItem('userThemePreference', themePreference);
  }

  window.dispatchEvent(
    new CustomEvent(PREFERENCES_UPDATED_EVENT, {
      detail: { email, themePreference, ...notifPrefs },
    })
  );
}

export function filterNotificationsByPrefs(notifications, email = null) {
  const notifPrefs = getNotificationPrefs(email);
  return (notifications || []).filter((notif) => {
    if (!notif) return false;
    const titleLower = (notif.title || '').toLowerCase();
    const msgLower = (notif.message || '').toLowerCase();

    if (notifPrefs.feedbackNotifications === false) {
      if (
        titleLower.includes('feedback') ||
        titleLower.includes('review') ||
        titleLower.includes('comment') ||
        msgLower.includes('feedback') ||
        msgLower.includes('graded')
      ) {
        return false;
      }
    }

    if (notifPrefs.reportDueAlerts === false) {
      if (
        titleLower.includes('reminder') ||
        titleLower.includes('deadline') ||
        titleLower.includes('due') ||
        msgLower.includes('deadline') ||
        msgLower.includes('due')
      ) {
        return false;
      }
    }

    return true;
  });
}
