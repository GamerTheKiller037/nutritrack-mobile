import { getSetting } from './settingsService';
import { setAnalyticsEnabled, track } from './analyticsService';
import { connectCloud, disconnectCloud } from './cloud/cloudAuth';
import { cancelAllReminders, setMealReminders, setWaterReminders } from './notificationService';

export async function onSignedIn(user, { password, event } = {}) {
  try {
    setAnalyticsEnabled((await getSetting(user.id, 'analytics_enabled', '1')) === '1');
  } catch (e) {}
  if (event) track(event, { method: 'email' });
  if (password) connectCloud(user.email, password, event === 'sign_up', user.name).catch(() => {});
  try {
    await setMealReminders((await getSetting(user.id, 'reminders_meals', '0')) === '1', true);
    await setWaterReminders((await getSetting(user.id, 'reminders_water', '0')) === '1', true);
  } catch (e) {}
}

export async function onSignedOut() {
  await disconnectCloud().catch(() => {});
  await cancelAllReminders().catch(() => {});
  setAnalyticsEnabled(true);
}
